import nodemailer from "nodemailer";

/**
 * Admin login email alerts.
 *
 * Sends to ADMIN_ALERT_EMAIL, falling back to ADMIN_EMAIL.
 * Provider, in order:
 *   1. Resend — set RESEND_API_KEY (and MAIL_FROM to a verified sender).
 *   2. SMTP   — set SMTP_HOST, SMTP_USER and SMTP_PASS
 *      (SMTP_PORT defaults to 587, SMTP_SECURE=true forces implicit TLS).
 * With neither configured the alert is skipped with a warning and login
 * carries on as normal. This function never throws.
 */

type LoginAlert = {
  email: string;
  ip: string;
  userAgent: string;
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);
}

function compose({ email, ip, userAgent }: LoginAlert) {
  const when = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Karachi",
    dateStyle: "medium",
    timeStyle: "medium",
  }).format(new Date());
  const subject = "New admin login to Bewelz";
  const text = [
    "Someone just signed in to the Bewelz admin panel.",
    "",
    `Account: ${email}`,
    `Time (Pakistan): ${when}`,
    `IP address: ${ip}`,
    `Device / browser: ${userAgent}`,
    "",
    "If this wasn't you, change your admin password right away.",
  ].join("\n");
  const html = [
    "<p><strong>Someone just signed in to the Bewelz admin panel.</strong></p>",
    "<table>",
    `<tr><td style="padding:4px 16px 4px 0;color:#666">Account</td><td style="padding:4px 0">${escapeHtml(email)}</td></tr>`,
    `<tr><td style="padding:4px 16px 4px 0;color:#666">Time (Pakistan)</td><td style="padding:4px 0">${escapeHtml(when)}</td></tr>`,
    `<tr><td style="padding:4px 16px 4px 0;color:#666">IP address</td><td style="padding:4px 0">${escapeHtml(ip)}</td></tr>`,
    `<tr><td style="padding:4px 16px 4px 0;color:#666">Device / browser</td><td style="padding:4px 0">${escapeHtml(userAgent)}</td></tr>`,
    "</table>",
    "<p>If this wasn&rsquo;t you, change your admin password right away.</p>",
  ].join("\n");
  return { subject, text, html };
}

async function send(to: string, subject: string, text: string, html: string): Promise<void> {
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.MAIL_FROM || "Bewelz Admin <onboarding@resend.dev>",
        to: [to],
        subject,
        text,
        html,
      }),
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) {
      throw new Error(`Resend responded ${res.status}: ${await res.text()}`);
    }
    return;
  }

  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) {
    console.warn(
      "[mail] No mail provider configured (set RESEND_API_KEY or SMTP_HOST/SMTP_USER/SMTP_PASS); skipping admin login alert.",
    );
    return;
  }
  const port = Number(process.env.SMTP_PORT || 587);
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: process.env.SMTP_SECURE === "true" || port === 465,
    auth: { user, pass },
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 6000,
  });
  await transporter.sendMail({ from: process.env.MAIL_FROM || user, to, subject, text, html });
}

export async function sendAdminLoginAlert(alert: LoginAlert): Promise<void> {
  const to = process.env.ADMIN_ALERT_EMAIL || process.env.ADMIN_EMAIL;
  if (!to) {
    console.warn("[mail] ADMIN_EMAIL is not set; skipping admin login alert.");
    return;
  }
  const { subject, text, html } = compose(alert);
  try {
    await send(to, subject, text, html);
  } catch (error) {
    // A failed alert must never break the login itself.
    console.error("[mail] Failed to send admin login alert:", error);
  }
}
