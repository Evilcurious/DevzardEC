import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { mutateDb, readDb, toSafeUser } from '@/lib/db';
import { attachSessionCookie, createSession } from '@/lib/auth';
import { hashPassword, isValidEmail } from '@/lib/security';
import { getEffectiveSettings } from '@/lib/settings';
import { getSupabaseConfig, signUpWithEmail, upsertLocalUser } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const settings = await getEffectiveSettings();
    if (!settings.registrationEnabled) {
      return NextResponse.json(
        { error: 'New account registrations are currently paused by the platform administrator.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const repeatPassword = String(body.repeatPassword ?? body.confirmPassword ?? '');
    let username = String(body.username || '').trim();

    if (!email || !isValidEmail(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }
    if (password && password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters.' }, { status: 400 });
    }
    if (password !== repeatPassword) {
      return NextResponse.json({ error: 'Passwords do not match.' }, { status: 400 });
    }

    const supabase = await getSupabaseConfig();

    // ── Supabase Auth: email sign-up + OTP verification ──────────────────────
    if (supabase.configured && supabase.signupEnabled) {
      if (!supabase.otpEnabled && !password) {
        return NextResponse.json(
          { error: 'Please choose a password or enable email OTP in Platform Setup.' },
          { status: 400 }
        );
      }

      const result = await signUpWithEmail({ email, password: password || undefined, username });
      if (result.status === 'error') {
        return NextResponse.json({ error: result.error }, { status: result.code || 502 });
      }

      if (result.status === 'verification_required') {
        return NextResponse.json(
          {
            status: 'verification_required',
            email,
            message:
              'Account created! We sent a verification code to your email — enter it below to finish signing up.',
          },
          { status: 201 }
        );
      }

      const session = result.session;
      const user = await upsertLocalUser({
        supabaseId: session.user.id,
        email: session.user.email,
        username: username || (session.user.metadata.username as string) || undefined,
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

      const token = await createSession(user.id, {
        provider: 'otp',
        supabaseAccessToken: session.accessToken,
        supabaseRefreshToken: session.refreshToken,
      });
      const res = NextResponse.json({ user, status: 'verified' }, { status: 201 });
      attachSessionCookie(res, token);
      return res;
    }

    // ── Local fallback (Supabase not configured) ─────────────────────────────
    if (!username) {
      username = email
        .split('@')[0]
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, '_')
        .slice(0, 20);
      if (username.length < 3) username = `user_${crypto.randomBytes(2).toString('hex')}`;
    } else {
      username = username.replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 24);
      if (username.length < 3) {
        return NextResponse.json({ error: 'Username must be at least 3 characters.' }, { status: 400 });
      }
    }

    const db = await readDb();
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
    }
    if (db.users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
      if (!body.username) {
        username = `${username}_${crypto.randomBytes(2).toString('hex')}`;
      } else {
        return NextResponse.json({ error: 'That username is already taken.' }, { status: 409 });
      }
    }

    const { hash, salt } = hashPassword(password);
    const now = new Date().toISOString();
    const newUser = {
      id: `user-${crypto.randomUUID()}`,
      username,
      email,
      passwordHash: hash,
      salt,
      authProvider: 'local' as const,
      emailVerified: false,
      avatarUrl: '',
      bio: '',
      role: 'user' as const,
      isMerchant: false,
      isSuspended: false,
      createdAt: now,
      updatedAt: now,
    };

    await mutateDb((d) => {
      d.users.push(newUser);
    });

    const token = await createSession(newUser.id);
    const res = NextResponse.json({ user: toSafeUser(newUser), status: 'verified' }, { status: 201 });
    attachSessionCookie(res, token);
    return res;
  } catch (err) {
    console.error('Register error:', err);
    return NextResponse.json({ error: 'Could not register account. Please try again.' }, { status: 500 });
  }
}
