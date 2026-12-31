import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getEffectiveSettings } from '@/lib/settings';
import { getSupabaseConfig } from '@/lib/supabase';
import { getOAuthProviders, isProviderConfigured } from '@/lib/oauth';
import { getCloudflareConfig, isCloudflareConfigured, cloudflareListZones } from '@/lib/cloudflare';
import { getResendConfig, isResendConfigured } from '@/lib/resend';

export const dynamic = 'force-dynamic';

interface Check {
  group: string;
  label: string;
  ok: boolean;
  detail: string;
}

/**
 * Runs every platform configuration verification in one pass:
 * Supabase Auth, each OAuth provider, Cloudflare, SMTP, domain/redirect URLs.
 * Returns a structured result the Platform Setup UI renders as a diagnostic.
 */
export async function POST() {
  const { error } = await requireAdmin();
  if (error) return error;

  const s = await getEffectiveSettings();
  const checks: Check[] = [];

  const baseUrl = (s.publicAppUrl || 'http://localhost:3000').replace(/\/+$/, '');
  const redirectUri = `${baseUrl}/api/auth/callback`;

  // ---- Domain & URLs ----
  checks.push({
    group: 'Domain',
    label: 'Public App URL',
    ok: /^https?:\/\//.test(baseUrl),
    detail: baseUrl
      ? `Set to ${baseUrl}. OAuth callback: ${redirectUri}`
      : 'Missing public app URL.',
  });
  checks.push({
    group: 'Domain',
    label: 'Root Domain',
    ok: Boolean(s.rootDomain),
    detail: s.rootDomain ? `Merchant subdomains resolve under *.${s.rootDomain}` : 'Root domain not set.',
  });

  // ---- Supabase Auth ----
  const sb = await getSupabaseConfig();
  checks.push({
    group: 'Supabase Auth',
    label: 'Supabase Enabled',
    ok: Boolean(sb.configured && s.supabaseEnabled),
    detail: sb.configured
      ? s.supabaseEnabled
        ? 'Supabase Auth is active.'
        : 'Supabase Auth is configured but the master toggle is OFF.'
      : 'Supabase Auth not configured (email/OTP sign-in unavailable).',
  });
  checks.push({
    group: 'Supabase Auth',
    label: 'Supabase Project URL',
    ok: /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(sb.url),
    detail: sb.url ? sb.url : 'Missing project URL.',
  });
  checks.push({
    group: 'Supabase Auth',
    label: 'Anon / Publishable Key',
    ok: sb.anonKey.length > 20,
    detail: sb.anonKey ? 'Anon key saved.' : 'Missing anon key.',
  });
  checks.push({
    group: 'Supabase Auth',
    label: 'OAuth Redirect URI',
    ok: redirectUri.startsWith('http'),
    detail: `Add to Supabase → Authentication → URL Configuration: ${redirectUri}`,
  });

  // ---- Generic OAuth providers ----
  const providers = await getOAuthProviders();
  const enabledGeneric = providers.filter((p) => p.enabled);
  if (enabledGeneric.length === 0) {
    checks.push({
      group: 'OAuth Providers',
      label: 'OAuth Providers',
      ok: true,
      detail: 'No generic OAuth providers enabled. Google/GitHub can still sign in via Supabase Auth.',
    });
  }
  for (const p of enabledGeneric) {
    const ok = isProviderConfigured(p);
    let detail: string;
    if (ok) {
      detail = 'Enabled — authorize + token endpoints configured.';
    } else if (p.clientId) {
      detail = `Enabled but missing authorize/token endpoint URLs (required for ${p.kind} providers).`;
    } else {
      detail = 'Enabled but missing Client ID. Add the OAuth app credentials from the provider.';
    }
    checks.push({
      group: 'OAuth Providers',
      label: `${p.label} (${p.id})`,
      ok,
      detail,
    });
  }

  // ---- Cloudflare ----
  const cf = await getCloudflareConfig();
  checks.push({
    group: 'Cloudflare',
    label: 'Cloudflare Integration',
    ok: isCloudflareConfigured(cf),
    detail: isCloudflareConfigured(cf)
      ? cf.zoneName
        ? `Connected — zone ${cf.zoneName}.`
        : 'Connected — pick a zone to manage subdomains.'
      : 'Not configured. Add a Cloudflare API token to manage DNS/subdomains.',
  });
  if (isCloudflareConfigured(cf)) {
    const zones = await cloudflareListZones();
    checks.push({
      group: 'Cloudflare',
      label: 'Cloudflare API Reachability',
      ok: zones.ok,
      detail: zones.ok
        ? `Authenticated — ${zones.zones.length} zone(s) visible.`
        : (zones.error || 'Could not reach the Cloudflare API.'),
    });
  }

  // ---- Resend Email ----
  const rs = await getResendConfig();
  checks.push({
    group: 'Resend Email',
    label: 'Resend Integration',
    ok: isResendConfigured(rs),
    detail: isResendConfigured(rs)
      ? `Connected — sending from ${rs.fromName} <${rs.fromEmail}>.`
      : 'Not configured. Add a Resend API key + from email for transactional mail.',
  });

  // ---- SMTP ----
  checks.push({
    group: 'SMTP',
    label: 'SMTP Email',
    ok: Boolean(s.smtpEnabled && s.smtpHost && s.smtpUser && s.smtpPassword),
    detail: s.smtpEnabled
      ? s.smtpHost
        ? `Configured (${s.smtpHost}:${s.smtpPort}).`
        : 'Enabled but missing SMTP host.'
      : 'SMTP is optional — off by default.',
  });

  const ok = checks.every((c) => c.ok);
  const groups = Array.from(new Set(checks.map((c) => c.group)));

  return NextResponse.json({ ok, groups, checks, redirectUri, baseUrl });
}
