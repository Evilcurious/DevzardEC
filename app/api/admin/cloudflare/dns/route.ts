import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import {
  cloudflareUpsertDnsRecord,
  cloudflareListDnsRecords,
  cloudflareProvisionStoreDns,
  getCloudflareConfig,
  isCloudflareConfigured,
} from '@/lib/cloudflare';
import { getEffectiveSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

/**
 * Manage Cloudflare DNS records for store subdomains.
 *
 * POST /api/admin/cloudflare/dns
 *   { action: 'list' | 'upsert' | 'provision', name?, type?, content?, proxied?, zoneId?, subdomain? }
 *
 * - list:       returns DNS records for a zone (optionally filtered by name).
 * - upsert:     creates or updates a record (used to provision `*.domain` wildcard
 *               or per-store subdomains pointing at the Devzard server).
 * - provision:  auto-provisions a per-store subdomain A record. Detects the
 *               server's public IP and creates the DNS record for
 *               `<subdomain>.<zone>` automatically (Pterodactyl-style).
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

  if (action === 'provision') {
    const subdomain = String(body.subdomain || '').trim().toLowerCase();
    if (!subdomain) {
      return NextResponse.json({ error: 'A subdomain is required to provision DNS.' }, { status: 400 });
    }
    const zoneName = String(body.zoneName || cfg.zoneName || '').trim().toLowerCase();
    if (!zoneName) {
      return NextResponse.json(
        { error: 'No zone name found. Run the Cloudflare verification to select a zone.' },
        { status: 400 }
      );
    }
    const serverIp = body.serverIp ? String(body.serverIp).trim() : undefined;
    const result = await cloudflareProvisionStoreDns({
      zoneId,
      zoneName,
      subdomain,
      serverIp,
    });
    if (!result.ok) {
      return NextResponse.json({ error: result.error || 'Could not provision DNS record.' }, { status: 502 });
    }
    return NextResponse.json({
      ok: true,
      record: result.record,
      serverIp: result.ip,
      message: `DNS record provisioned for ${subdomain}.${zoneName} → ${result.ip}`,
    });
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

  return NextResponse.json({ error: 'Unknown action. Use "list", "upsert", or "provision".' }, { status: 400 });
}
