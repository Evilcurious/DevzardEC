import fs from 'fs';
import path from 'path';
import type { DatabaseSchema, SafeUser, User } from './types';
import { buildSeedData, buildBewelzDemo } from './seed';
import { TEMPLATES } from './templates';

const DATA_DIR = path.resolve(process.cwd(), process.env.DATA_DIR || './data');
const DB_FILE = path.join(DATA_DIR, 'devzard.json');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

/**
 * Data layer.
 *
 * On Vercel (serverless, ephemeral filesystem) the local JSON file is not
 * shared across function instances, so we persist the entire DatabaseSchema as
 * a single JSON document in Supabase Postgres (`devzard_state` table). When
 * Supabase is not configured (local dev) we fall back to the local fs file.
 *
 * `readDb`/`mutateDb` are async because Postgres access is async. All call
 * sites must `await` them.
 */

function getPgConfig(): { url: string; key: string } | null {
  const url = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  return url && key ? { url, key } : null;
}

function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

async function pgRequest(
  cfg: { url: string; key: string },
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  path: string,
  body?: unknown,
  prefer?: string
): Promise<{ ok: boolean; status: number; data: unknown }> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    apikey: cfg.key,
    Authorization: `Bearer ${cfg.key}`,
  };
  if (prefer) headers.Prefer = prefer;
  const res = await fetch(`${cfg.url}/rest/v1${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: 'no-store',
  });
  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }
  }
  return { ok: res.ok, status: res.status, data };
}

async function pgLoadState(cfg: { url: string; key: string }): Promise<DatabaseSchema | null> {
  const res = await pgRequest(cfg, 'GET', `/${'devzard_state'}?select=data&id=eq.main`);
  if (!res.ok) return null;
  const rows = res.data as Array<{ data: DatabaseSchema }> | null;
  if (!Array.isArray(rows) || rows.length === 0) return null;
  return rows[0].data as DatabaseSchema;
}

async function pgSaveState(cfg: { url: string; key: string }, data: DatabaseSchema): Promise<void> {
  const res = await pgRequest(
    cfg,
    'POST',
    `/devzard_state?on_conflict=id`,
    [{ id: 'main', data, updated_at: new Date().toISOString() }],
    'return=representation,resolution=merge-duplicates'
  );
  if (!res.ok) {
    throw new Error(`Failed to save state to Supabase: ${res.status}`);
  }
}

/** Backfill / migrate a raw DB object so newly added collections never break. */
function normalizeDb(parsed: Partial<DatabaseSchema>): DatabaseSchema {
  const db = parsed as DatabaseSchema;
  db.users = db.users || [];
  db.sessions = db.sessions || [];
  db.stores = db.stores || [];
  db.products = db.products || [];
  db.orders = db.orders || [];
  db.bookmarks = db.bookmarks || [];
  db.likes = db.likes || [];
  db.ads = db.ads || [];
  db.templateBuilds = db.templateBuilds || [];
  db.templates =
    Array.isArray(db.templates) && db.templates.length > 0
      ? db.templates
      : TEMPLATES.map((t) => ({ ...t }));

  // Auto-migrate the removed 'techgrid' template (bewelz is now a supported template)
  const hadRemoved = db.templates.some((t) => t.id === 'techgrid');
  if (hadRemoved) {
    db.templates = db.templates.filter((t) => t.id !== 'techgrid');
  }
  // Purge the 11 Atelier-family built-in templates that were reverted, keeping
  // only the original Dijla + Minimal. Also drop their demo stores + products.
  const REMOVED_TEMPLATE_IDS = [
    'noir', 'velvet', 'sahara', 'pulse', 'bloom', 'orbit',
    'terra', 'golden', 'wave', 'mono', 'imperial',
  ];
  const REMOVED_DEMO_SUBDOMAINS = new Set([
    'noir-atelier', 'velvet-rose', 'sahara-sand', 'pulse-tech', 'bloom-market',
    'orbit-digital', 'terra-home', 'golden-hour', 'wave-athletics', 'mono-studio',
    'imperial-court',
  ]);
  if (db.templates.some((t) => REMOVED_TEMPLATE_IDS.includes(t.id))) {
    db.templates = db.templates.filter((t) => !REMOVED_TEMPLATE_IDS.includes(t.id));
  }
  const dijlaSeed = TEMPLATES.find((t) => t.id === 'dijla');
  if (dijlaSeed && !db.templates.some((t) => t.id === 'dijla')) {
    db.templates.unshift({ ...dijlaSeed });
  }
  // Backfill any other built-in templates that are missing from this DB
  // (e.g. the newly added 'bewelz') so they appear without a manual reseed.
  const existingTemplateIds = new Set(db.templates.map((t) => t.id));
  for (const t of TEMPLATES) {
    if (!existingTemplateIds.has(t.id)) {
      db.templates.push({ ...t });
      existingTemplateIds.add(t.id);
    }
  }
  // Backfill the Bewelz demo store + products into existing DBs that were
  // seeded before the Bewelz template existed.
  const bewelzDemo = buildBewelzDemo(new Date().toISOString());
  const hasBewelzStore = db.stores.some((s) => s.subdomain.toLowerCase() === 'bewelz-jewels');
  if (!hasBewelzStore) {
    db.stores.push(...bewelzDemo.stores);
    db.products.push(...bewelzDemo.products);
  }
  const removedStoreIds = new Set(
    db.stores
      .filter((s) => REMOVED_DEMO_SUBDOMAINS.has(s.subdomain.toLowerCase()))
      .map((s) => s.id)
  );
  db.stores = db.stores.filter((s) => !removedStoreIds.has(s.id));
  db.products = db.products.filter((p) => !removedStoreIds.has(p.storeId));
  for (const st of db.stores) {
    if (
      st.template === 'techgrid' ||
      REMOVED_TEMPLATE_IDS.includes(st.template)
    ) {
      st.template = 'dijla';
    }
    // Backfill Pterodactyl-style ports for stores created before ports existed.
    if (typeof st.port !== 'number' || !Number.isInteger(st.port) || st.port < 1 || st.port > 65535) {
      st.port = 0; // 0 = unassigned; store-creation/update flow assigns a real port
    }
  }
  if (db.templates.length === 0) {
    db.templates = TEMPLATES.map((t) => ({ ...t }));
  }
  return db;
}

function loadDbFromDisk(): DatabaseSchema {
  ensureDirs();
  if (!fs.existsSync(DB_FILE)) {
    const seeded = normalizeDb(buildSeedData());
    const tmpFile = `${DB_FILE}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(seeded, null, 2), 'utf-8');
    fs.renameSync(tmpFile, DB_FILE);
    return seeded;
  }
  const raw = fs.readFileSync(DB_FILE, 'utf-8');
  const parsed = JSON.parse(raw) as DatabaseSchema;
  return normalizeDb(parsed);
}

function saveDbToDisk(db: DatabaseSchema): void {
  ensureDirs();
  const tmpFile = `${DB_FILE}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2)}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DB_FILE);
}

let cachedDb: DatabaseSchema | null = null;
let writeQueue: Promise<void> = Promise.resolve();

export async function readDb(): Promise<DatabaseSchema> {
  const cfg = getPgConfig();
  if (cfg) {
    try {
      const db = await pgLoadState(cfg);
      if (db) {
        cachedDb = normalizeDb(db);
        return cachedDb;
      }
      // First run on Supabase — seed and persist
      const seeded = normalizeDb(buildSeedData());
      cachedDb = seeded;
      await pgSaveState(cfg, seeded);
      return seeded;
    } catch (err) {
      console.error('readDb: Supabase load failed, falling back to seed:', err);
      cachedDb = normalizeDb(buildSeedData());
      return cachedDb;
    }
  }
  // Local fs fallback (dev)
  if (cachedDb && process.env.NODE_ENV === 'production') {
    return cachedDb;
  }
  cachedDb = loadDbFromDisk();
  return cachedDb;
}

export async function mutateDb<T>(fn: (db: DatabaseSchema) => T | Promise<T>): Promise<T> {
  let result!: T;
  const run = async () => {
    const cfg = getPgConfig();
    let db: DatabaseSchema;
    if (cfg) {
      try {
        const loaded = await pgLoadState(cfg);
        db = loaded ? normalizeDb(loaded) : normalizeDb(buildSeedData());
      } catch (err) {
        console.error('mutateDb: Supabase load failed, using seed:', err);
        db = normalizeDb(buildSeedData());
      }
    } else {
      db = loadDbFromDisk();
    }
    result = await fn(db);
    cachedDb = db;
    if (cfg) {
      try {
        await pgSaveState(cfg, db);
      } catch (err) {
        console.error('mutateDb: Supabase save failed:', err);
      }
    } else {
      saveDbToDisk(db);
    }
  };

  writeQueue = writeQueue.then(run, run);
  await writeQueue;
  return result;
}

/**
 * Upload storage. On Vercel (Supabase configured) files are stored as base64
 * in the `devzard_uploads` Postgres table; otherwise they go to the local fs
 * uploads directory (dev fallback).
 */
export interface SavedUpload {
  url: string;
  storage: 'supabase' | 'fs';
}

export async function saveUploadToStorage(
  filename: string,
  buffer: Buffer,
  contentType: string
): Promise<SavedUpload> {
  const cfg = getPgConfig();
  if (cfg) {
    const base64 = buffer.toString('base64');
    const res = await pgRequest(
      cfg,
      'POST',
      `/devzard_uploads?on_conflict=id`,
      [{ id: filename, content_type: contentType, data: base64, size: buffer.length }],
      'return=representation,resolution=merge-duplicates'
    );
    if (!res.ok) {
      throw new Error(`Failed to save upload to Supabase: ${res.status}`);
    }
    return { url: `/api/uploads/${filename}`, storage: 'supabase' };
  }
  // fs fallback
  ensureDirs();
  fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer);
  return { url: `/api/uploads/${filename}`, storage: 'fs' };
}

export async function readUploadFromStorage(
  filename: string
): Promise<{ buffer: Buffer; contentType: string } | null> {
  const cfg = getPgConfig();
  if (cfg) {
    const res = await pgRequest(cfg, 'GET', `/devzard_uploads?select=data,content_type&id=eq.${encodeURIComponent(filename)}`);
    if (!res.ok) return null;
    const rows = res.data as Array<{ data: string; content_type: string }> | null;
    if (!Array.isArray(rows) || rows.length === 0) return null;
    return { buffer: Buffer.from(rows[0].data, 'base64'), contentType: rows[0].content_type };
  }
  const filePath = path.join(UPLOADS_DIR, filename);
  if (!fs.existsSync(filePath)) return null;
  const MIME: Record<string, string> = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
  };
  const ext = path.extname(filename).toLowerCase();
  return { buffer: fs.readFileSync(filePath), contentType: MIME[ext] || 'application/octet-stream' };
}

export function toSafeUser(user: User): SafeUser {
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      authProvider: user.authProvider,
      supabaseId: user.supabaseId,
      emailVerified: user.emailVerified,
      avatarUrl: user.avatarUrl || '',
      bio: user.bio || '',
      role: user.role,
      isMerchant: Boolean(user.isMerchant),
      templateMaker: Boolean(user.templateMaker),
      isSuspended: Boolean(user.isSuspended),
      preferredTheme: user.preferredTheme || 'white',
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
}
