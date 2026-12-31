import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getEffectiveSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const s = await getEffectiveSettings();
  const url = (s.supabaseUrl || '').replace(/\/+$/, '');
  const baseUrl = (s.publicAppUrl || 'http://localhost:3000').replace(/\/+$/, '');
  const redirectUri = `${baseUrl}/api/auth/callback`;

  const checks = [
    {
      label: 'Supabase Auth Toggle',
      ok: Boolean(s.supabaseEnabled),
      detail: s.supabaseEnabled
        ? 'Enabled in Platform Setup — Google, GitHub, email and OTP buttons are live.'
        : 'Currently turned OFF. Turn it on to activate Supabase sign-in.',
    },
    {
      label: 'Supabase Project URL',
      ok: /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url),
      detail: url
        ? url.endsWith('.supabase.co')
          ? `${url} looks like a valid Supabase project URL.`
          : 'Provided, though Supabase project URLs normally end with .supabase.co.'
        : 'Missing project URL (https://<ref>.supabase.co).',
    },
    {
      label: 'Supabase Anon / Publishable Key',
      ok: s.supabaseAnonKey.length > 20,
      detail: s.supabaseAnonKey ? 'Saved securely on the server.' : 'Missing anon key — auth requests cannot be made.',
    },
    {
      label: 'Service Role Key (optional)',
      ok: true,
      detail: s.supabaseServiceRoleKey
        ? 'Saved. Used for privileged server-side lookups.'
        : 'Not required for sign-in, sign-up, OTP or email verification.',
    },
    {
      label: 'OAuth Redirect URI',
      ok: redirectUri.startsWith('http'),
      detail: `Add this exact callback to Supabase → Authentication → URL Configuration: ${redirectUri}`,
    },
    {
      label: 'Email OTP',
      ok: Boolean(s.supabaseEmailOtpEnabled),
      detail: s.supabaseEmailOtpEnabled
        ? 'Sign-up and email changes require a verification code.'
        : 'OTP is off — email sign-ups will use passwords only.',
    },
  ];

  // Live reachability probe (informational — local sandboxes may block supabase.co).
  let live: { ok: boolean; status: number | null; detail: string };
  try {
    const res = await fetch(`${url}/auth/v1/settings`, {
      headers: { apikey: s.supabaseAnonKey, Authorization: `Bearer ${s.supabaseAnonKey}` },
      cache: 'no-store',
    });
    const body = await res.text();
    live = {
      ok: res.ok,
      status: res.status,
      detail: res.ok
        ? 'Supabase Auth API responded successfully.'
        : `Supabase responded with HTTP ${res.status}${
            body ? ` — ${body.slice(0, 160)}` : ''
          }`,
    };
  } catch (err) {
    live = {
      ok: false,
      status: null,
      detail:
        'Could not reach Supabase from this server. This is expected inside the Arena sandbox — the live site (Vercel) can reach supabase.co.',
    };
  }

  return NextResponse.json({
    ok: checks.every((c) => c.ok),
    redirectUri,
    checks,
    live,
  });
}
