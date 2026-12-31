# Deploying Devzard on a VPS

Devzard is a Next.js 14 app that runs anywhere Node runs. This guide covers
deploying to a bare VPS (Ubuntu/Debian) with Docker, plus reverse-proxy
setup for wildcard merchant subdomains (`*.yourdomain.com`) and HTTPS.

## Quick start (one command)

```bash
sudo bash deploy/setup-vps.sh
```

The script installs Docker, creates `.env`, builds & starts the container, and
offers to install Caddy (automatic HTTPS) or nginx (Certbot).

## Manual steps

### 1. Provision the VPS

A 1 vCPU / 1 GB RAM / 20 GB disk VPS is enough for a starter install.

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y git curl
```

### 2. Install Docker

```bash
curl -fsSL https://get.docker.com | sh
sudo systemctl enable --now docker
```

### 3. Clone & configure

```bash
git clone https://github.com/Evilcurious/DevzardEC.git
cd DevzardEC
cp .env.example .env
$EDITOR .env
```

In `.env`, set at minimum:

| Var | Example | Notes |
|-----|---------|-------|
| `NEXT_PUBLIC_ROOT_DOMAIN` | `devzard.online` | Base domain for store subdomains |
| `NEXT_PUBLIC_APP_URL` | `https://devzard.online` | Public URL — used for OAuth callbacks |
| `AUTH_SECRET` | `openssl rand -hex 32` | Session/OAuth signing secret |
| `DATA_DIR` | `./data` | Persisted JSON DB + uploads |
| `COOKIE_SECURE` | `true` | When behind HTTPS |
| `SUPABASE_URL` / `SUPABASE_ANON_KEY` | … | Open-source auth (email/OTP + optional OAuth) |
| `RESEND_API_KEY` | `re_xxxxx` | Resend transactional email (recommended) |
| `RESEND_FROM_EMAIL` | `noreply@devzard.online` | Resend sender address |
| `STORE_PORT_RANGE_START` / `STORE_PORT_RANGE_END` | `40000` / `49999` | Pterodactyl-style per-website port range |

### 4. Build & run

```bash
docker compose up -d --build
docker compose logs -f
```

Devzard listens on `http://127.0.0.1:3000`. Verify:

```bash
curl http://127.0.0.1:3000/api/health
```

### 5. Reverse proxy + wildcard HTTPS

Merchant stores resolve as `*.yourdomain.com`. The Next.js middleware reads
the `Host` header to route subdomains, so the proxy must **preserve the Host
header** and forward `X-Forwarded-Proto`.

**Caddy (recommended — automatic HTTPS):**

```bash
sudo cp deploy/Caddyfile /etc/caddy/Caddyfile
# Edit Caddyfile to set your domain, then:
sudo caddy run --config /etc/caddy/Caddyfile --adapter caddyfile
```

The included Caddyfile uses Cloudflare DNS for the wildcard TLS challenge.
Set `CLOUDFLARE_API_TOKEN` in the environment (or `.env`) for the DNS plugin.

**nginx (Certbot):**

```bash
sudo cp deploy/nginx.conf /etc/nginx/sites-available/yourdomain.com
sudo ln -s /etc/nginx/sites-available/yourdomain.com /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d yourdomain.com -d '*.yourdomain.com' --dns-cloudflare
```

### 6. DNS

At your registrar / Cloudflare, point the root domain to the VPS:

- `A` record: `@` → VPS public IP (Cloudflare proxy = orange cloud)
- `A` record: `www` → VPS public IP

Devzard's Admin Panel → **Platform Setup → Cloudflare** can also create the
`*.domain` wildcard and per-store subdomain records automatically once you
paste a Cloudflare API token (Zone:Edit permission).

### 6b. Per-website ports (Pterodactyl-style)

Each store is automatically assigned a **unique TCP port** (from the
`STORE_PORT_RANGE_START`–`STORE_PORT_RANGE_END` range, default `40000`–`49999`).
This works like a Pterodactyl panel: every website gets its own port so a
reverse proxy can route its subdomain to the correct worker.

- The port is stored on the store and shown in **Merchant → Domain & Launch**.
- When **Cloudflare** is configured, Devzard **auto-creates the DNS A record**
  for `<subdomain>.<domain>` → server public IP at store-creation time (no
  manual DNS needed).
- You can also provision DNS for an existing store from **Admin → Platform
  Setup → Cloudflare → Provision Store DNS**.
- The Caddyfile / nginx config routes all `*.domain` subdomains to the Devzard
  app; the assigned port is metadata for multi-worker setups and per-store
  reverse-proxy rules.

### 7. Configure auth & integrations

Log in to the Admin Panel (`/admin`, using the seeded admin from `.env`),
open **Platform Setup**, and:

- **Supabase Auth** — paste your Supabase URL + anon key; run *Verify Setup*.
- **OAuth Providers** — enable Google, GitHub, Apple, Microsoft, Discord,
  Slack, GitLab, Bitbucket, Facebook, Twitter, or any OIDC IdP (Keycloak,
  Authentik, Zitadel, custom). Add each provider's Client ID / Secret and the
  redirect URI `{NEXT_PUBLIC_APP_URL}/api/auth/callback`.
- **Resend Email** — paste a Resend API key + from email (recommended for
  transactional mail). Click **Send Test Email** to verify.
- **Cloudflare** — paste a DNS API token, verify, pick the zone, and create
  the wildcard subdomain. Per-store DNS is auto-created on store creation.
- **Run All Verification Tests** to confirm everything is wired up.

### 8. Updates

```bash
cd DevzardEC
git pull
docker compose up -d --build
```

Data in `./data` (DB + uploads) is preserved across updates via the volume.
