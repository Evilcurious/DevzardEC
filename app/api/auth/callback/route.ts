import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import {
  exchangeOAuthCode as supabaseExchangeOAuthCode,
  getSupabaseConfig,
  providerFromSupabaseUser,
  upsertLocalUser,
} from '@/lib/supabase';
import {
  exchangeOAuthCode,
  fetchOAuthProfile,
  getOAuthProviders,
  isProviderConfigured,
} from '@/lib/oauth';
import { attachSessionCookie, createSession, isSecureRequest } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const error = url.searchParams.get('error');
  const cfg = await getSupabaseConfig();

  const fail = (key: string) => NextResponse.redirect(new URL(`/login?error=${key}`, req.url));

  if (error) return fail('oauth_failed');
  if (!code) return fail('oauth_no_code');

  const codeVerifier = cookies().get('devzard_pkce_verifier')?.value;
  const kind = cookies().get('devzard_oauth_kind')?.value;
  const providerId = cookies().get('devzard_oauth_provider')?.value;

  const clearPkce = (res: NextResponse) => {
    res.cookies.set('devzard_pkce_verifier', '', {
      httpOnly: true,
      sameSite: 'lax',
      secure: isSecureRequest(),
      path: '/',
      maxAge: 0,
    });
    res.cookies.set('devzard_oauth_state', '', {
      httpOnly: true,
      sameSite: 'lax',
      secure: isSecureRequest(),
      path: '/',
      maxAge: 0,
    });
    res.cookies.set('devzard_oauth_kind', '', {
      httpOnly: true,
      sameSite: 'lax',
      secure: isSecureRequest(),
      path: '/',
      maxAge: 0,
    });
    res.cookies.set('devzard_oauth_provider', '', {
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
  };

  // ---- Generic OAuth / OIDC flow (credentials managed in Devzard) ----
  if (kind === 'generic' && providerId) {
    const providers = await getOAuthProviders();
    const provider = providers.find((p) => p.id === providerId);
    if (!provider || !isProviderConfigured(provider)) return fail('invalid_provider');

    try {
      const baseUrl = cfg.baseUrl;
      const result = await exchangeOAuthCode(provider, code, codeVerifier || '', baseUrl);
      if (!result.session) return fail('oauth_failed');

      const profile = await fetchOAuthProfile(provider, result.session);
      if (!profile.email) return fail('oauth_no_email');

      const user = await upsertLocalUser({
        supabaseId: undefined,
        email: profile.email,
        username: profile.name,
        avatarUrl: profile.avatarUrl,
        provider: provider.id as never,
        emailVerified: true,
      });
      if (!user) return fail('account_suspended');

      const token = await createSession(user.id, { provider: provider.id as never });

      const nextCookie = cookies().get('devzard_auth_next')?.value;
      let destination = '/account';
      if (user.role === 'admin') destination = '/admin';
      else if (user.isMerchant) destination = '/merchant';
      if (nextCookie && nextCookie.startsWith('/') && !nextCookie.startsWith('//')) {
        destination = nextCookie;
      }

      const res = NextResponse.redirect(new URL(destination, req.url));
      attachSessionCookie(res, token);
      clearPkce(res);
      return res;
    } catch (err) {
      console.error('Generic OAuth callback error:', err);
      return fail('oauth_failed');
    }
  }

  // ---- Supabase OAuth flow (Google / GitHub via Supabase Auth) ----
  if (!cfg.configured) return fail('supabase_not_configured');

  try {
    const result = await supabaseExchangeOAuthCode(code, codeVerifier);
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
    clearPkce(res);
    return res;
  } catch (err) {
    console.error('Supabase OAuth callback error:', err);
    return fail('oauth_failed');
  }
}
