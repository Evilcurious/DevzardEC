import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { mutateDb, readDb } from '@/lib/db';
import { isSafeHexColor, sanitizeSubdomain, sanitizeUrl } from '@/lib/security';
import fs from 'fs';
import path from 'path';
import type { TemplateRecord } from '@/lib/types';

export const dynamic = 'force-dynamic';

/**
 * Launches a previously-uploaded, auto-built code site as a template.
 * Reads the built index.html, stores it as the template's htmlContent (rendered
 * in a sandboxed iframe storefront), and creates a `code`-kind TemplateRecord.
 */
export async function POST(req: Request) {
  const { user, error } = await requireAuth();
  if (error) return error;
  if (user.role !== 'admin' && !user.templateMaker) {
    return NextResponse.json(
      { error: 'Only Devzard admins and template makers can launch templates.' },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const buildId = String(body.buildId || '').trim();
    if (!buildId) {
      return NextResponse.json({ error: 'buildId is required.' }, { status: 400 });
    }

    const db = await readDb();
    const build = (db.templateBuilds || []).find((b) => b.id === buildId);
    if (!build) {
      return NextResponse.json({ error: 'Build not found.' }, { status: 404 });
    }
    if (user.role !== 'admin' && build.ownerId !== user.id) {
      return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    }

    // Read the built entry HTML.
    const entryPath = path.join(build.buildDir, build.entryHtml);
    if (!build.buildDir || !fs.existsSync(entryPath)) {
      return NextResponse.json(
        { error: 'Built files are no longer available. Re-upload the code.' },
        { status: 410 }
      );
    }
    const htmlContent = fs.readFileSync(entryPath, 'utf8').slice(0, 200000);

    const name = sanitizeSubdomain(String(body.name || build.name || 'Code Template')).slice(0, 60);
    if (name.length < 2) {
      return NextResponse.json({ error: 'Template name is required.' }, { status: 400 });
    }

    let id = sanitizeSubdomain(String(body.id || name)).slice(0, 32);
    if (id.length < 2) id = `code-${buildId.slice(-6)}`;
    if (db.templates.some((t) => t.id === id)) {
      id = `${id}-${buildId.slice(-4)}`;
    }

    const featuresRaw = Array.isArray(body.features)
      ? body.features
      : typeof body.features === 'string'
        ? body.features.split('\n').map((s: string) => s.trim()).filter(Boolean)
        : [];
    const features = featuresRaw.map((f: unknown) => String(f).trim().slice(0, 80)).filter(Boolean).slice(0, 12);

    const now = new Date().toISOString();
    const record: TemplateRecord = {
      id,
      name,
      badge: String(body.badge || 'CODE').trim().slice(0, 20).toUpperCase(),
      tagline: String(body.tagline || 'Uploaded & auto-built code template').trim().slice(0, 140),
      description: String(body.description || 'A website code template uploaded and auto-built on Devzard. Fully responsive and rendered in a sandboxed storefront iframe.').trim().slice(0, 600),
      features: features.length > 0 ? features : ['Auto-built from uploaded code', 'Responsive layout', 'Sandboxed iframe rendering', 'Live merchant data placeholders'],
      kind: 'code',
      baseTemplate: 'dijla',
      defaultThemeMode: body.defaultThemeMode === 'dark' ? 'dark' : 'light',
      defaultThemeColor: isSafeHexColor(body.defaultThemeColor, '#18181b'),
      defaultAccentColor: isSafeHexColor(body.defaultAccentColor, '#0ea5e9'),
      defaultFontStyle: body.defaultFontStyle === 'serif' || body.defaultFontStyle === 'mono' ? body.defaultFontStyle : 'sans',
      previewGradient: String(body.previewGradient || 'from-black via-zinc-900 to-sky-900').trim(),
      previewImage: sanitizeUrl(String(body.previewImage || '')),
      htmlContent,
      isFlagship: false,
      isBuiltIn: false,
      isHidden: Boolean(body.isHidden),
      author: String(body.author || user.username || 'Template Maker').trim().slice(0, 50),
      version: String(body.version || '1.0.0').trim().slice(0, 20),
      createdAt: now,
      updatedAt: now,
    };

    await mutateDb((d) => {
      d.templates.push(record);
    });

    return NextResponse.json({ template: record }, { status: 201 });
  } catch (err) {
    console.error('Launch template error:', err);
    return NextResponse.json({ error: 'Failed to launch template.' }, { status: 500 });
  }
}
