import { NextResponse } from 'next/server';
import { getEffectiveSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

/**
 * Simple liveness/readiness probe for the container HEALTHCHECK and load
 * balancers. No auth, no DB writes. Reports basic platform state so an admin
 * can confirm the instance is up and which auth/storage modes are active.
 */
export async function GET() {
  const s = await getEffectiveSettings();
  return NextResponse.json({
    status: 'ok',
    uptime: Math.round(process.uptime()),
    node: process.version,
    supabaseConfigured: Boolean(s.supabaseUrl && s.supabaseAnonKey),
    oauthProviders: (s.oauthProviders || []).filter(
      (p) => p.enabled && p.clientId && p.authorizeUrl && p.tokenUrl
    ).length,
    cloudflareConfigured: Boolean(s.cloudflareEnabled && s.cloudflareApiToken),
  });
}
