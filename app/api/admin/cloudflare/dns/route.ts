import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import {
  cloudflareUpsertDnsRecord,
  cloudflareListDnsRecords,
  getCloudflareConfig,
  isCloudflareConfigured,
} from '@/lib/cloudflare';
import { getEffectiveSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

/**
 * Manage Cloudflare DNS records for store subdomains.
 *
 * POST /api/admin/cloudflare/dns
 *   { action: 'list' | 'upsert', name?, type?, content?, proxied?, zoneId? }
 *
 * - list:    returns DNS records for a zone (optionally filtered by name).
 * - upsert:  creates or updates a record (used to provision `*.domain` wildcard
 *            or per-store subdomains pointing at the Devzard server).
 */
export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const cfg = await getCloudflareConfig();
  if (!isCloudflareConfigured(cfg)) {
    return NextResponse.json({ error: 'Cloudflare is not configured.' }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const action = String(body.action || 'list');
  const zoneId = String(body.zoneId || cfg.zoneId || '').trim();

  if (!zoneId) {
    return NextResponse.json(
      { error: 'No Cloudflare zone selected. Run the Cloudflare verification to pick a zone.' },
      { status: 400 }
    );
  }

  if (action === 'list') {
    const name = body.name ? String(body.name) : undefined;
    const result = await cloudflareListDnsRecords(zoneId, name);
    if (!result.ok) {
      return NextResponse.json({ error: result.error || 'Could not list DNS records.' }, { status: 502 });
    }
    return NextResponse.json({ ok: true, records: result.records });
  }

  if (action === 'upsert') {
    const name = String(body.name || '').trim();
    const type = (String(body.type || 'CNAME').toUpperCase() as 'A' | 'CNAME' | 'TXT');
    const content = String(body.content || '').trim();
    const proxied = Boolean(body.proxied);

    if (!name || !content) {
      return NextResponse.json(
        { error: 'Record name and content are required.' },
        { status: 400 }
      );
    }

    // Default content to the platform's public app hostname when omitted.
    let finalContent = content;
    if (!finalContent) {
      const s = await getEffectiveSettings();
      try {
        const u = new URL(s.publicAppUrl || 'https://devzard.online');
        finalContent = u.hostname;
      } catch {
        finalContent = '';
      }
    }

    const result = await cloudflareUpsertDnsRecord({
      zoneId,
      name,
      type,
      content: finalContent,
      proxied,
    });
    if (!result.ok) {
      return NextResponse.json({ error: result.error || 'Could not create DNS record.' }, { status: 502 });
    }
    return NextResponse.json({ ok: true, record: result.record });
  }

  return NextResponse.json({ error: 'Unknown action. Use "list" or "upsert".' }, { status: 400 });
}
