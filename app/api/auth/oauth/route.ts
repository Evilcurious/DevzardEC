import { NextResponse } from 'next/server';
import { getOAuthProviders, buildOAuthAuthorizeUrl, isProviderConfigured } from '@/lib/oauth';
import { getSupabaseConfig, supabaseOAuthAuthorizeUrl } from '@/lib/supabase';
import { isSecureRequest } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const PKCE_COOKIE = 'devzard_pkce_verifier';
const STATE_COOKIE = 'devzard_oauth_state';
const KIND_COOKIE = 'devzard_oauth_kind';
const PROVIDER_COOKIE = 'devzard_oauth_provider';

function setAuthCookie(
  res: NextResponse,
  name: string,
  value: string,
  maxAge = 600
) {
  res.cookies.set(name, value, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureRequest(),
    path: '/',
    maxAge,
  });
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const providerId = (url.searchParams.get('provider') || '').toLowerCase().trim();
  if (!providerId) {
    return NextResponse.redirect(new URL('/login?error=invalid_provider', req.url));
  }

  // Resolve the generic provider config (if any).
  const providers = await getOAuthProviders();
  const generic = providers.find((p) => p.id === providerId);

  // 1) Generic OAuth / OIDC flow — admin configured client credentials in Devzard.
  if (generic && isProviderConfigured(generic)) {
    const cfg = await getSupabaseConfig();
    const baseUrl = cfg.baseUrl;
    const authorize = await buildOAuthAuthorizeUrl(generic, baseUrl);
    if (!authorize) {
      return NextResponse.redirect(new URL('/login?error=oauth_failed', req.url));
    }
    const res = NextResponse.redirect(authorize.authorizeUrl);
    setAuthCookie(res, PKCE_COOKIE, authorize.codeVerifier);
    setAuthCookie(res, STATE_COOKIE, authorize.state);
    setAuthCookie(res, KIND_COOKIE, 'generic');
    setAuthCookie(res, PROVIDER_COOKIE, generic.id);

    const next = url.searchParams.get('next');
    if (next && next.startsWith('/') && !next.startsWith('//')) {
      setAuthCookie(res, 'devzard_auth_next', next);
    }
    return res;
  }

  // 2) Supabase fallback for Google / GitHub (existing setups where the admin
  //    enabled the provider in Supabase's dashboard instead of Devzard).
  if (providerId === 'google' || providerId === 'github') {
    const cfg = await getSupabaseConfig();
    if (!cfg.configured) {
      return NextResponse.redirect(new URL('/login?error=supabase_not_configured', req.url));
    }
    if (providerId === 'google' && !cfg.googleEnabled) {
      return NextResponse.redirect(new URL('/login?error=google_disabled', req.url));
    }
    if (providerId === 'github' && !cfg.githubEnabled) {
      return NextResponse.redirect(new URL('/login?error=github_disabled', req.url));
    }
    const authorize = await supabaseOAuthAuthorizeUrl(providerId as 'google' | 'github');
    if (!authorize) {
      return NextResponse.redirect(new URL('/login?error=supabase_not_configured', req.url));
    }
    const res = NextResponse.redirect(authorize.authorizeUrl);
    setAuthCookie(res, PKCE_COOKIE, authorize.codeVerifier);
    setAuthCookie(res, KIND_COOKIE, 'supabase');
    setAuthCookie(res, PROVIDER_COOKIE, providerId);
    const next = url.searchParams.get('next');
    if (next && next.startsWith('/') && !next.startsWith('//')) {
      setAuthCookie(res, 'devzard_auth_next', next);
    }
    return res;
  }

  // 3) Unknown / unconfigured provider.
  return NextResponse.redirect(new URL('/login?error=invalid_provider', req.url));
}
