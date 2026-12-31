import { NextResponse } from 'next/server';
import { clearSessionCookie, destroySession, getCurrentSession, getSessionTokenFromCookies } from '@/lib/auth';
import { signOutSupabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function POST() {
  const current = await getCurrentSession();
  const token = getSessionTokenFromCookies();

  if (current?.session.supabaseAccessToken) {
    await signOutSupabase(current.session.supabaseAccessToken);
  }

  await destroySession(token);
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}
