import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { readDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
};

/**
 * Serves the built static site for a template build so the user can preview a
 * live demo. Path param `id` is the build id; `*` catches asset requests.
 */
export async function GET(
  _req: Request,
  { params }: { params: { id: string; '*'?: string } }
) {
  const db = await readDb();
  const build = (db.templateBuilds || []).find((b) => b.id === params.id);
  if (!build) {
    return NextResponse.json({ error: 'Build not found.' }, { status: 404 });
  }

  const buildDir = build.buildDir;
  if (!buildDir || !fs.existsSync(buildDir)) {
    return NextResponse.json({ error: 'Build files are no longer available.' }, { status: 410 });
  }

  // Default to the entry HTML when no asset path is given.
  const rel = (params['*'] || build.entryHtml || 'index.html').replace(/^\/+/, '');
  const safeRel = rel.split(path.sep).filter((p) => p && p !== '..' && p !== '.').join('/');
  const filePath = path.join(buildDir, safeRel);

  // Prevent path traversal outside the build directory.
  if (!filePath.startsWith(buildDir)) {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  }

  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    return NextResponse.json({ error: 'File not found in build.' }, { status: 404 });
  }

  const ext = path.extname(filePath).toLowerCase();
  const body = fs.readFileSync(filePath);
  return new NextResponse(body, {
    headers: {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    },
  });
}
