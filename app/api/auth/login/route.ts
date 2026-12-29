import { NextResponse } from 'next/server';
import { readDb, toSafeUser } from '@/lib/db';
import { attachSessionCookie, createSession } from '@/lib/auth';
import { verifyPassword } from '@/lib/security';
import { getSupabaseConfig, signInWithPassword, upsertLocalUser } from '@/lib/supabase';
import { checkRateLimit, clearRateLimit, recordFailure } from '@/lib/ratelimit';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      return NextResponse.json({ error: 'Please enter both email and password.' }, { status: 400 });
    }

    const db = await readDb();
    const localUser = db.users.find((u) => u.email.toLowerCase() === email);
    const supabase = await getSupabaseConfig();

    // Brute-force protection: lock out repeated failed attempts per email.
    const rlKey = `login:${email}`;
    if (await checkRateLimit(rlKey)) {
      return NextResponse.json(
        { error: 'Too many failed attempts. Please wait a few minutes and try again.' },
        { status: 429 }
      );
    }

    const fail = (code: number, message: string) => {
      const { locked } = recordFailure(rlKey);
      if (locked) {
        return NextResponse.json(
          { error: 'Too many failed attempts. Please wait a few minutes and try again.' },
          { status: 429 }
        );
      }
      return NextResponse.json({ error: message }, { status: code });
    };

    // Seeded / locally-created password accounts keep working (demo + fallback).
    if (localUser && localUser.passwordHash) {
      if (localUser.isSuspended) {
        return NextResponse.json(
          { error: 'This account has been suspended by an administrator.' },
          { status: 403 }
        );
      }
      const ok = verifyPassword(password, localUser.passwordHash, localUser.salt);
      if (!ok) return fail(401, 'Invalid email or password.');
      clearRateLimit(rlKey);
      const token = await createSession(localUser.id, { provider: localUser.authProvider });
      const res = NextResponse.json({ user: toSafeUser(localUser) });
      attachSessionCookie(res, token);
      return res;
    }

    if (!supabase.configured) {
      return fail(401, 'Invalid email or password.');
    }

    const result = await signInWithPassword({ email, password });
    if (!result.session) {
      return fail(result.code || 401, result.error || 'Invalid email or password.');
    }
    clearRateLimit(rlKey);

    const session = result.session;
    const user = await upsertLocalUser({
      supabaseId: session.user.id,
      email: session.user.email,
      username: (session.user.metadata.username as string) || undefined,
      avatarUrl: session.user.avatarUrl,
      provider: session.user.providers.join(' ').toLowerCase().includes('github') ? 'github' : 'otp',
      emailVerified: Boolean(session.user.emailConfirmedAt),
    });
    if (!user) {
      return NextResponse.json(
        { error: 'This account has been suspended by an administrator.' },
        { status: 403 }
      );
    }

    const token = await createSession(user.id, {
      provider: user.authProvider,
      supabaseAccessToken: session.accessToken,
      supabaseRefreshToken: session.refreshToken,
    });
    const res = NextResponse.json({ user });
    attachSessionCookie(res, token);
    return res;
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Login failed. Please try again.' }, { status: 500 });
  }
}
