import { NextResponse } from 'next/server';
import { getSupabaseConfig, supabaseOAuthAuthorizeUrl } from '@/lib/supabase';
import { isSecureRequest } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const ALLOWED = new Set(['google', 'github']);

export async function GET(req: Request) {
  const url = new URL(req.url);
  const provider = (url.searchParams.get('provider') || '').toLowerCase();

  const cfg = await getSupabaseConfig();
  if (!cfg.configured) {
    return NextResponse.redirect(new URL('/login?error=supabase_not_configured', req.url));
  }
  if (!ALLOWED.has(provider)) {
    return NextResponse.redirect(new URL('/login?error=invalid_provider', req.url));
  }
  if (provider === 'google' && !cfg.googleEnabled) {
    return NextResponse.redirect(new URL('/login?error=google_disabled', req.url));
  }
  if (provider === 'github' && !cfg.githubEnabled) {
    return NextResponse.redirect(new URL('/login?error=github_disabled', req.url));
  }

  const authorize = await supabaseOAuthAuthorizeUrl(provider as 'google' | 'github');
  if (!authorize) {
    return NextResponse.redirect(new URL('/login?error=supabase_not_configured', req.url));
  }

  const res = NextResponse.redirect(authorize.authorizeUrl);
  // Persist the PKCE code_verifier so the callback route can complete the
  // grant_type=pkce exchange. httpOnly + sameSite=lax + short TTL.
  res.cookies.set('devzard_pkce_verifier', authorize.codeVerifier, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureRequest(),
    path: '/',
    maxAge: 600,
  });
  const next = url.searchParams.get('next');
  if (next && next.startsWith('/') && !next.startsWith('//')) {
    res.cookies.set('devzard_auth_next', next, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isSecureRequest(),
      path: '/',
      maxAge: 600,
    });
  }
  return res;
}
