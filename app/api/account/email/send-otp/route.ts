import { NextResponse } from 'next/server';
import { getCurrentSession, requireAuth } from '@/lib/auth';
import { readDb } from '@/lib/db';
import { getSupabaseConfig, requestEmailChange } from '@/lib/supabase';
import { isValidEmail } from '@/lib/security';
import { checkRateLimit, recordFailure } from '@/lib/ratelimit';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const { user, error } = await requireAuth();
  if (error) return error;

  try {
    const body = await req.json();
    const newEmail = String(body.newEmail || '').trim().toLowerCase();

    if (!newEmail || !isValidEmail(newEmail)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }
    if (newEmail === user.email.toLowerCase()) {
      return NextResponse.json({ error: 'That is already your current email address.' }, { status: 400 });
    }

    const db = await readDb();
    if (db.users.some((u) => u.id !== user.id && u.email.toLowerCase() === newEmail)) {
      return NextResponse.json({ error: 'That email address is already used by another account.' }, { status: 409 });
    }

    // Rate limit email-change code requests per user + target address.
    const rlKey = `email-change:${user.id}:${newEmail}`;
    if (await checkRateLimit(rlKey)) {
      return NextResponse.json(
        { error: 'Too many code requests. Please wait a few minutes and try again.' },
        { status: 429 }
      );
    }

    const supabase = await getSupabaseConfig();
    if (!supabase.configured) {
      return NextResponse.json(
        { error: 'Supabase Auth is not configured, so verified email changes are unavailable.' },
        { status: 400 }
      );
    }

    const current = await getCurrentSession();
    if (!current?.session.supabaseAccessToken) {
      return NextResponse.json(
        { error: 'Please log in again to verify your identity before changing your email.' },
        { status: 401 }
      );
    }

    const result = await requestEmailChange({
      accessToken: current.session.supabaseAccessToken,
      newEmail,
    });
    if (!result.ok) {
      recordFailure(rlKey);
      return NextResponse.json({ error: result.error || 'Could not send the verification email.' }, { status: 502 });
    }

    return NextResponse.json({
      ok: true,
      email: newEmail,
      message: `We sent a verification code to ${newEmail}. Enter it to confirm your new email address.`,
    });
  } catch (err) {
    console.error('Email change request error:', err);
    return NextResponse.json({ error: 'Could not start the email change. Please try again.' }, { status: 500 });
  }
}
