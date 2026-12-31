import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { UPLOADS_DIR, mutateDb, readDb } from '@/lib/db';
import { sanitizeSubdomain } from '@/lib/security';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { Readable } from 'stream';

const execFileP = promisify(execFile);

export const dynamic = 'force-dynamic';

// Template builds live in a dedicated directory so large extracted sites
// (potentially hundreds of MB) never collide with image uploads.
const BUILD_DIR = path.join(UPLOADS_DIR, 'template-builds');
const MAX_UPLOAD_BYTES = 600 * 1024 * 1024; // 600 MB hard cap
const BUILD_TIMEOUT_MS = 240 * 1000; // 4 minutes for npm install + build

function ensureBuildDir() {
  if (!fs.existsSync(BUILD_DIR)) {
    fs.mkdirSync(BUILD_DIR, { recursive: true });
  }
}

function dirSize(dir: string): number {
  let total = 0;
  try {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) total += dirSize(full);
      else total += fs.statSync(full).size;
    }
  } catch {
    /* ignore */
  }
  return total;
}

function countFiles(dir: string): number {
  let n = 0;
  try {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) n += countFiles(path.join(dir, entry.name));
      else n += 1;
    }
  } catch {
    /* ignore */
  }
  return n;
}

/** Detect the built entry point from a static site or build output dir. */
function findEntryHtml(dir: string): string | null {
  const candidates = ['index.html', 'dist/index.html', 'build/index.html', 'out/index.html'];
  for (const c of candidates) {
    const p = path.join(dir, c);
    if (fs.existsSync(p)) return c;
  }
  return null;
}

/** Recursively remove a directory tree (used to clean failed builds). */
function rmrf(dir: string) {
  try {
    fs.rmSync(dir, { recursive: true, force: true });
  } catch {
    /* ignore */
  }
}

export async function POST(req: Request) {
  const { user, error } = await requireAuth();
  if (error) return error;
  // Template code upload = Devzard admins + template makers only.
  if (user.role !== 'admin' && !user.templateMaker) {
    return NextResponse.json(
      { error: 'Only Devzard admins and template makers can upload template code.' },
      { status: 403 }
    );
  }

  ensureBuildDir();

  const nameParam = new URL(req.url).searchParams.get('name') || '';
  const name = sanitizeSubdomain(String(nameParam).trim()).slice(0, 60);

  // Read the raw zip body as a stream and write to a temp file (supports >100MB).
  const contentType = req.headers.get('content-type') || '';
  if (!contentType.includes('application/zip') && !contentType.includes('application/octet-stream')) {
    return NextResponse.json(
      { error: 'Send the zip file as raw body with Content-Type: application/zip.' },
      { status: 400 }
    );
  }

  const buildId = `bld-${crypto.randomBytes(6).toString('hex')}`;
  const workDir = path.join(BUILD_DIR, buildId);
  const zipPath = path.join(workDir, 'source.zip');
  fs.mkdirSync(workDir, { recursive: true });

  try {
    const total = await new Promise<number>((resolve, reject) => {
      const ws = fs.createWriteStream(zipPath);
      const reader = (req.body as any) as AsyncIterable<Uint8Array>;
      let received = 0;
      ws.on('finish', () => resolve(received));
      ws.on('error', reject);
      (async () => {
        try {
          for await (const chunk of reader) {
            received += chunk.length;
            if (received > MAX_UPLOAD_BYTES) {
              reject(new Error('Upload exceeds 600MB limit.'));
              ws.destroy();
              return;
            }
            ws.write(chunk);
          }
          ws.end();
        } catch (e) {
          reject(e);
          ws.destroy();
        }
      })();
    });

    if (total === 0) {
      rmrf(workDir);
      return NextResponse.json({ error: 'Empty upload received.' }, { status: 400 });
    }

    // 1. Extract the zip using the system `unzip` (fast, no npm dep needed).
    try {
      await execFileP('unzip', ['-o', '-q', zipPath, '-d', workDir], { timeout: BUILD_TIMEOUT_MS });
    } catch (unzipErr: any) {
      rmrf(workDir);
      return NextResponse.json(
        { error: `Could not unzip the uploaded file: ${unzipErr.message || 'invalid or corrupt zip.'}` },
        { status: 400 }
      );
    }

    // 2. Determine whether the extracted project needs a build step.
    const pkgPath = path.join(workDir, 'package.json');
    let needsBuild = false;
    if (fs.existsSync(pkgPath)) {
      try {
        const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
        if (pkg.scripts && pkg.scripts.build) {
          needsBuild = true;
        }
      } catch {
        /* malformed package.json — treat as static */
      }
    }

    if (needsBuild) {
      // Build-tool project — run install + build. Best-effort with timeout.
      try {
        await execFileP('sh', ['-c', 'npm install --no-audit --no-fund && npm run build'], {
          cwd: workDir,
          timeout: BUILD_TIMEOUT_MS,
          maxBuffer: 1024 * 1024 * 8,
        });
      } catch (buildErr: any) {
        rmrf(workDir);
        return NextResponse.json(
          {
            error: `Auto-build failed: ${buildErr.message?.slice(0, 300) || 'build step errored.'}`,
          },
          { status: 422 }
        );
      }
    }

    // 3. Locate the entry HTML.
    const entryHtml = findEntryHtml(workDir);
    if (!entryHtml) {
      rmrf(workDir);
      return NextResponse.json(
        {
          error:
            'No index.html found after build. Upload a site with an index.html (root or in dist/build/out), or a project with a working build script.',
        },
        { status: 422 }
      );
    }

    const files = countFiles(workDir);
    const size = dirSize(workDir);

    // 4. Persist a build record (not a full template yet — that happens on launch).
    await mutateDb((d) => {
      d.templateBuilds = d.templateBuilds || [];
      d.templateBuilds.push({
        id: buildId,
        name: name || buildId,
        ownerId: user.id,
        ownerRole: user.role,
        status: 'built',
        entryHtml,
        files,
        sizeBytes: size,
        uploadedBytes: total,
        needsBuild: needsBuild,
        buildDir: workDir,
        createdAt: new Date().toISOString(),
      });
    });

    return NextResponse.json(
      {
        ok: true,
        buildId,
        name: name || buildId,
        status: 'built',
        demoUrl: `/api/templates/demo/${buildId}`,
        files,
        sizeBytes: size,
        needsBuild: needsBuild,
        message: 'Code uploaded and auto-built successfully. Preview the demo, then launch it as a template.',
      },
      { status: 201 }
    );
  } catch (err: any) {
    rmrf(workDir);
    console.error('Template code upload error:', err);
    return NextResponse.json(
      { error: `Upload failed: ${err.message || 'unknown error'}` },
      { status: 500 }
    );
  }
}

/** List recent template builds for the current user (admins see all). */
export async function GET(req: Request) {
  const { user, error } = await requireAuth();
  if (error) return error;
  if (user.role !== 'admin' && !user.templateMaker) {
    return NextResponse.json(
      { error: 'Only Devzard admins and template makers can view template builds.' },
      { status: 403 }
    );
  }

  const db = await readDb();
  const builds = (db.templateBuilds || [])
    .filter((b) => user.role === 'admin' || b.ownerId === user.id)
    .map((b) => ({ ...b, buildDir: undefined }))
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  return NextResponse.json({ builds });
}
