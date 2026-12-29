import { NextResponse } from 'next/server';
import { attachSessionCookie, createSession } from '@/lib/auth';
import { getSupabaseConfig, upsertLocalUser, verifyEmailOtp } from '@/lib/supabase';
import { isValidEmail } from '@/lib/security';
import { recordFailure } from '@/lib/ratelimit';

export const dynamic = 'force-dynamic';

const ALLOWED_TYPES = new Set(['signup', 'email', 'email_change', 'magiclink']);

export async function POST(req: Request) {
  try {
    const supabase = await getSupabaseConfig();
    if (!supabase.configured) {
      return NextResponse.json(
        { error: 'Email OTP sign-in is not enabled. A Devzard admin can enable it in Admin Panel → Platform Setup.' },
        { status: 400 }
      );
    }

    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    const token = String(body.token || '').trim();
    const type = ALLOWED_TYPES.has(String(body.type)) ? String(body.type) : 'email';

    if (!email || !isValidEmail(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }
    if (!token) {
      return NextResponse.json({ error: 'Please enter the verification code from your email.' }, { status: 400 });
    }

    const result = await verifyEmailOtp({ email, token, type: type as 'signup' | 'email' | 'email_change' | 'magiclink' });
    if (!result.session) {
      // Brute-force protection against guessing the verification code.
      const rlKey = `otp-verify:${type}:${email}`;
      const { locked } = recordFailure(rlKey);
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
    const user = await upsertLocalUser({
      supabaseId: session.user.id,
      email: session.user.email,
      username: (session.user.metadata.username as string) || undefined,
      avatarUrl: session.user.avatarUrl,
      provider: 'otp',
      emailVerified: Boolean(session.user.emailConfirmedAt),
    });
    if (!user) {
      return NextResponse.json(
        { error: 'This account has been suspended by an administrator.' },
        { status: 403 }
      );
    }

    const localToken = await createSession(user.id, {
      provider: 'otp',
      supabaseAccessToken: session.accessToken,
      supabaseRefreshToken: session.refreshToken,
    });
    const res = NextResponse.json({ user, status: 'verified' });
    attachSessionCookie(res, localToken);
    return res;
  } catch (err) {
    console.error('OTP verify error:', err);
    return NextResponse.json({ error: 'Could not verify the code. Please try again.' }, { status: 500 });
  }
}
