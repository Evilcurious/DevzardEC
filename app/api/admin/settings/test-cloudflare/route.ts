import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { cloudflareListZones, isCloudflareConfigured } from '@/lib/cloudflare';

export const dynamic = 'force-dynamic';

/**
 * Verify the Cloudflare API token by listing zones. Returns the available
 * zones so the admin can select the correct one for subdomain management.
 */
export async function POST() {
  const { error } = await requireAdmin();
  if (error) return error;

  const cfg = await import('@/lib/cloudflare').then((m) => m.getCloudflareConfig());
  const configured = isCloudflareConfigured(cfg);

  const checks = [
    {
      label: 'Cloudflare Enabled',
      ok: configured,
      detail: configured
        ? 'Cloudflare integration is active in Platform Setup.'
        : 'Turn on Cloudflare and save an API token to enable subdomain management.',
    },
    {
      label: 'Cloudflare API Token',
      ok: configured && cfg.apiToken.length > 20,
      detail: cfg.apiToken
        ? 'A token is saved on the server.'
        : 'Missing API token. Create one at Cloudflare → My Profile → API Tokens with Zone:Edit and Account:Read permissions.',
    },
  ];

  if (!configured) {
    return NextResponse.json({
      ok: false,
      configured: false,
      checks,
      zones: [],
      error: 'Cloudflare is not configured.',
    });
  }

  const result = await cloudflareListZones();
  if (!result.ok) {
    checks.push({
      label: 'Cloudflare API Reachability',
      ok: false,
      detail: result.error || 'Could not reach the Cloudflare API.',
    });
    return NextResponse.json({
      ok: false,
      configured: true,
      checks,
      zones: [],
      error: result.error,
    });
  }

  checks.push({
    label: 'Cloudflare API Reachability',
    ok: true,
    detail: `Authenticated successfully — ${result.zones.length} zone(s) visible.`,
  });

  return NextResponse.json({
    ok: checks.every((c) => c.ok),
    configured: true,
    checks,
    zones: result.zones,
    error: undefined,
  });
}
