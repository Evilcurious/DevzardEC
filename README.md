# Bewelz Admin + Storefront

Next.js storefront and admin panel for Bewelz artificial jewellery.

## Run locally

```bash
npm ci
npm run db:setup   # creates tables (needs DATABASE_URL)
npm run dev
```

## Environment variables

Required:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Postgres connection string (Neon on Vercel: Storage → Connect Database) |
| `ADMIN_EMAIL` | Admin login email |
| `ADMIN_PASSWORD` | Admin login password |
| `ADMIN_SESSION_SECRET` | Random 32+ character secret used to sign admin sessions |

### Admin login email alerts

Every successful admin login sends an alert mail (account, time in Pakistan
timezone, IP address, device/browser) to `ADMIN_ALERT_EMAIL`, or to
`ADMIN_EMAIL` when that is not set. If no provider below is configured, the
alert is skipped with a warning in the server log and login works as usual.
A failed alert never blocks login.

Option 1 — Resend (https://resend.com):

| Variable | Purpose |
| --- | --- |
| `RESEND_API_KEY` | API key from the Resend dashboard |
| `MAIL_FROM` | Sender, e.g. `Bewelz Admin <alerts@yourdomain.com>` (needs a verified domain in Resend) |

Option 2 — any SMTP server (Gmail, Outlook, Brevo, …):

| Variable | Purpose |
| --- | --- |
| `SMTP_HOST` | e.g. `smtp.gmail.com` |
| `SMTP_PORT` | e.g. `587` (default), `465` for implicit TLS |
| `SMTP_USER` | SMTP username / sending mailbox |
| `SMTP_PASS` | SMTP password (for Gmail use an App Password, not your account password) |
| `SMTP_SECURE` | Optional `true` to force implicit TLS |
| `MAIL_FROM` | Optional sender address (defaults to `SMTP_USER`) |
| `ADMIN_ALERT_EMAIL` | Optional different recipient for alerts |

After adding variables on Vercel, redeploy so they take effect.
