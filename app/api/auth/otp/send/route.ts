import { NextResponse } from 'next/server';
import { getSupabaseConfig, sendEmailOtp } from '@/lib/supabase';
import { isValidEmail } from '@/lib/security';
import { getEffectiveSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const supabase = getSupabaseConfig();
    if (!supabase.configured || !supabase.otpEnabled) {
      return NextResponse.json(
        { error: 'Email OTP sign-in is not enabled. A Devzard admin can enable it in Admin Panel → Platform Setup.' },
        { status: 400 }
      );
    }

    const settings = getEffectiveSettings();
    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    const shouldCreateUser = body.shouldCreateUser !== false;

    if (!email || !isValidEmail(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }
    if (shouldCreateUser && !settings.registrationEnabled) {
      return NextResponse.json(
        { error: 'New account registrations are currently paused by the platform administrator.' },
        { status: 403 }
      );
    }

    const result = await sendEmailOtp({ email, shouldCreateUser });
    if (!result.ok) {
      return NextResponse.json({ error: result.error || 'Could not send the verification email.' }, { status: 502 });
    }

    return NextResponse.json({
      ok: true,
      email,
      message: `We sent a 6-digit verification code to ${email}. It expires in 15 minutes.`,
    });
  } catch (err) {
    console.error('OTP send error:', err);
    return NextResponse.json({ error: 'Could not send the verification email.' }, { status: 500 });
  }
}
