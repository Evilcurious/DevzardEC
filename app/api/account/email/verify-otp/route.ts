import { NextResponse } from 'next/server';
import { getCurrentSession, requireAuth } from '@/lib/auth';
import { mutateDb, readDb } from '@/lib/db';
import { getSupabaseConfig, upsertLocalUser, verifyEmailOtp } from '@/lib/supabase';
import { isValidEmail } from '@/lib/security';
import { recordFailure } from '@/lib/ratelimit';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const { user, error } = await requireAuth();
  if (error) return error;

  try {
    const body = await req.json();
    const newEmail = String(body.newEmail || '').trim().toLowerCase();
    const token = String(body.token || '').trim();

    if (!newEmail || !isValidEmail(newEmail)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }
    if (!token) {
      return NextResponse.json({ error: 'Please enter the verification code from your email.' }, { status: 400 });
    }

    const db = await readDb();
    if (db.users.some((u) => u.id !== user.id && u.email.toLowerCase() === newEmail)) {
      return NextResponse.json({ error: 'That email address is already used by another account.' }, { status: 409 });
    }

    const supabase = await getSupabaseConfig();
    if (!supabase.configured) {
      return NextResponse.json(
        { error: 'Supabase Auth is not configured, so verified email changes are unavailable.' },
        { status: 400 }
      );
    }

    const result = await verifyEmailOtp({ email: newEmail, token, type: 'email_change' });
    if (!result.session) {
      // Brute-force protection against guessing the verification code.
      const { locked } = recordFailure(`email-change-verify:${user.id}:${newEmail}`);
      return NextResponse.json(
        {
          error: locked
            ? 'Too many failed attempts. Please request a new code and try again.'
            : result.error || 'That verification code is invalid or has expired.',
        },
        { status: locked ? 429 : result.code || 401 }
      );
    }

    const session = result.session;
    const updated = await upsertLocalUser({
      supabaseId: session.user.id,
      email: session.user.email,
      avatarUrl: session.user.avatarUrl,
      provider: user.authProvider,
      emailVerified: true,
    });
    if (!updated) {
      return NextResponse.json(
        { error: 'This account has been suspended by an administrator.' },
        { status: 403 }
      );
    }

    const current = await getCurrentSession();
    if (current) {
      await mutateDb((d) => {
        const s = d.sessions.find((x) => x.token === current.session.token);
        if (s) {
          s.supabaseAccessToken = session.accessToken;
          s.supabaseRefreshToken = session.refreshToken;
        }
      });
    }

    return NextResponse.json({
      user: updated,
      email: updated.email,
      message: 'Your email address has been verified and updated.',
    });
  } catch (err) {
    console.error('Email change verify error:', err);
    return NextResponse.json({ error: 'Could not verify the email change. Please try again.' }, { status: 500 });
  }
}
