import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import {
  exchangeOAuthCode,
  getSupabaseConfig,
  providerFromSupabaseUser,
  upsertLocalUser,
} from '@/lib/supabase';
import { attachSessionCookie, createSession, isSecureRequest } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const error = url.searchParams.get('error');
  const errorDescription = url.searchParams.get('error_description');
  const cfg = await getSupabaseConfig();

  const fail = (key: string) => NextResponse.redirect(new URL(`/login?error=${key}`, req.url));

  if (!cfg.configured) return fail('supabase_not_configured');
  if (error) return fail('oauth_failed');
  if (!code) return fail('oauth_no_code');

  // PKCE: the code_verifier generated when the authorize URL was built is
  // persisted in a cookie by the /api/auth/oauth route and required here.
  const codeVerifier = cookies().get('devzard_pkce_verifier')?.value;

  try {
    const result = await exchangeOAuthCode(code, codeVerifier);
    if (!result.session || !result.session.accessToken) {
      return fail('oauth_failed');
    }

    const sbUser = result.session.user;
    if (!sbUser.email) return fail('oauth_no_email');

    const provider = providerFromSupabaseUser(sbUser);
    const metadataUsername =
      (sbUser.metadata.username as string) ||
      (sbUser.metadata.full_name as string) ||
      (sbUser.metadata.name as string) ||
      sbUser.email.split('@')[0];

    const user = await upsertLocalUser({
      supabaseId: sbUser.id,
      email: sbUser.email,
      username: String(metadataUsername),
      avatarUrl: sbUser.avatarUrl,
      provider,
      emailVerified: Boolean(sbUser.emailConfirmedAt),
    });

    if (!user) return fail('account_suspended');

    const token = await createSession(user.id, {
      provider,
      supabaseAccessToken: result.session.accessToken,
      supabaseRefreshToken: result.session.refreshToken,
    });

    const nextCookie = cookies().get('devzard_auth_next')?.value;
    let destination = '/account';
    if (user.role === 'admin') destination = '/admin';
    else if (user.isMerchant) destination = '/merchant';
    if (nextCookie && nextCookie.startsWith('/') && !nextCookie.startsWith('//')) {
      destination = nextCookie;
    }

    const res = NextResponse.redirect(new URL(destination, req.url));
    attachSessionCookie(res, token);
    res.cookies.set('devzard_pkce_verifier', '', {
      httpOnly: true,
      sameSite: 'lax',
      secure: isSecureRequest(),
      path: '/',
      maxAge: 0,
    });
    res.cookies.set('devzard_auth_next', '', {
      httpOnly: true,
      sameSite: 'lax',
      secure: isSecureRequest(),
      path: '/',
      maxAge: 0,
    });
    return res;
  } catch (err) {
    console.error('Supabase OAuth callback error:', err);
    return fail('oauth_failed');
  }
}
