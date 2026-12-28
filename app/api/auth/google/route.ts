import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { APP_URL } from '@/lib/constants';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    const loginUrl = new URL('/login?error=google_not_configured', req.url);
    return NextResponse.redirect(loginUrl);
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || APP_URL || new URL(req.url).origin;
  const redirectUri = `${baseUrl.replace(/\/$/, '')}/api/auth/google/callback`;
  const state = crypto.randomBytes(16).toString('hex');

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    prompt: 'select_account',
  });

  const res = NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
  res.cookies.set('devzard_oauth_state', state, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    path: '/',
    maxAge: 600,
  });
  return res;
}
