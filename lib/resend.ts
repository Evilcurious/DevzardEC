import { getEffectiveSettings } from './settings';

/**
 * Resend Email — modern transactional email API.
 *
 * Resend is the recommended email provider for Devzard (simpler than SMTP:
 * just an API key + from address, no host/port/credentials). Emails are sent
 * via Resend's REST API at https://api.resend.com with no extra dependencies.
 *
 * Create an API key at https://resend.com/api-keys and grant it full access
 * (or "Sending access"). Then set the key + from address in Admin Panel →
 * Platform Setup, or via the RESEND_API_KEY / RESEND_FROM_EMAIL env vars.
 */

const RESEND_API = 'https://api.resend.com';

export interface ResendConfig {
  enabled: boolean;
  apiKey: string;
  fromEmail: string;
  fromName: string;
}

export async function getResendConfig(): Promise<ResendConfig> {
  const s = await getEffectiveSettings();
  return {
    enabled: Boolean(s.resendEnabled),
    apiKey: (s.resendApiKey || process.env.RESEND_API_KEY || '').trim(),
    fromEmail: (s.resendFromEmail || process.env.RESEND_FROM_EMAIL || '').trim(),
    fromName: (s.resendFromName || process.env.RESEND_FROM_NAME || 'Devzard').trim(),
  };
}

export function isResendConfigured(c: ResendConfig): boolean {
  return Boolean(c.enabled && c.apiKey && c.fromEmail);
}

export interface SendEmailInput {
  to: string | string[];
  subject: string;
  text?: string;
  html?: string;
  from?: string;
  replyTo?: string;
}

export interface SendEmailResult {
  ok: boolean;
  id?: string;
  error?: string;
}

/**
 * Send a transactional email through Resend. Returns a structured result so
 * callers never throw — a missing/invalid config or a Resend API error is
 * surfaced as `{ ok: false, error }`.
 */
export async function sendEmailViaResend(input: SendEmailInput): Promise<SendEmailResult> {
  const cfg = await getResendConfig();
  if (!isResendConfigured(cfg)) {
    return { ok: false, error: 'Resend is not configured. Add an API key + from email in Platform Setup.' };
  }
  if (!input.to || (!input.subject && !input.html && !input.text)) {
    return { ok: false, error: 'A recipient and subject/body are required.' };
  }

  const from = input.from || `${cfg.fromName} <${cfg.fromEmail}>`;
  const body: Record<string, unknown> = {
    from,
    to: input.to,
    subject: input.subject,
  };
  if (input.text) body.text = input.text;
  if (input.html) body.html = input.html;
  if (input.replyTo) body.reply_to = input.replyTo;

  try {
    const res = await fetch(`${RESEND_API}/emails`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cfg.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      cache: 'no-store',
    });

    const text = await res.text();
    let data: Record<string, unknown> = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      return { ok: false, error: `Resend returned a non-JSON response (HTTP ${res.status}).` };
    }

    if (!res.ok) {
      const msg =
        (data.message as string) ||
        (data.error as string) ||
        `Resend API returned HTTP ${res.status}.`;
      return { ok: false, error: msg };
    }

    return { ok: true, id: (data.id as string) || undefined };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Network error reaching Resend.';
    return { ok: false, error: msg };
  }
}

/**
 * High-level email sender used across the app. Prefers Resend when configured;
 * falls back to a clear "not configured" message otherwise. This is the single
 * entry point the rest of the app should call for transactional mail.
 */
export async function sendTransactionalEmail(input: SendEmailInput): Promise<SendEmailResult> {
  return sendEmailViaResend(input);
}
