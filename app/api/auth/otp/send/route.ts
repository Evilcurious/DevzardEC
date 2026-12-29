import { NextResponse } from 'next/server';
import { getSupabaseConfig, sendEmailOtp } from '@/lib/supabase';
import { isValidEmail } from '@/lib/security';
import { getEffectiveSettings } from '@/lib/settings';
import { checkRateLimit, recordFailure } from '@/lib/ratelimit';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const supabase = await getSupabaseConfig();
    if (!supabase.configured || !supabase.otpEnabled) {
      return NextResponse.json(
        { error: 'Email OTP sign-in is not enabled. A Devzard admin can enable it in Admin Panel → Platform Setup.' },
        { status: 400 }
      );
    }

    const settings = await getEffectiveSettings();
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

    // Rate limit OTP requests per email AND per IP to prevent email bombing.
    const forwarded = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim();
    const ip = forwarded || 'unknown';
    const rlEmailKey = `otp-send:${email}`;
    const rlIpKey = `otp-send:ip:${ip}`;
    if ((await checkRateLimit(rlEmailKey)) || (await checkRateLimit(rlIpKey))) {
      return NextResponse.json(
        { error: 'Too many code requests. Please wait a few minutes and try again.' },
        { status: 429 }
      );
    }

    const result = await sendEmailOtp({ email, shouldCreateUser });
    if (!result.ok) {
      recordFailure(rlEmailKey);
      return NextResponse.json({ error: result.error || 'Could not send the verification email.' }, { status: 502 });
    }

    return NextResponse.json({
      ok: true,
      email,
      message: `We sent a verification code to ${email}. It expires in 15 minutes.`,
    });
  } catch (err) {
    console.error('OTP send error:', err);
    return NextResponse.json({ error: 'Could not send the verification email.' }, { status: 500 });
  }
}
