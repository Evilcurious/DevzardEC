import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { sendEmailViaResend } from '@/lib/resend';

export const dynamic = 'force-dynamic';

/**
 * Test the Resend email provider by sending a verification email to the
 * configured (or provided) address. Used from Admin → Platform Setup.
 */
export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json().catch(() => ({}));
    const to = String(body.to || '').trim();
    if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      return NextResponse.json(
        { error: 'Please provide a valid recipient email address.' },
        { status: 400 }
      );
    }

    const result = await sendEmailViaResend({
      to,
      subject: 'Devzard — Resend email test',
      text: `This is a test email from Devzard sent via Resend.\n\nIf you received this, your Resend configuration is working.`,
      html: `<div style="font-family: sans-serif; max-width: 480px; margin: auto;">
  <h2 style="color: #0ea5e9;">Devzard × Resend</h2>
  <p>This is a test email sent from your Devzard platform via <strong>Resend</strong>.</p>
  <p>If you received this, your Resend email configuration is working correctly. 🎉</p>
  <p style="color: #6b7280; font-size: 13px;">— The Devzard Platform</p>
</div>`,
    });

    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: 502 });
    }
    return NextResponse.json({ ok: true, messageId: result.id, message: 'Test email sent successfully!' });
  } catch (err) {
    console.error('Resend test error:', err);
    return NextResponse.json({ ok: false, error: 'Could not send test email.' }, { status: 500 });
  }
}
