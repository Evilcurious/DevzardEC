# Devzard — Free Online Store Platform & Merchant Builder

Devzard is a self-hosted multi-tenant e-commerce platform built with **Next.js 14 (App Router)**, **TypeScript**, and **Tailwind CSS**. Visitors land on the **Explore Dashboard** to browse, search, like, and bookmark stores hosted on Devzard. Any user can upgrade their account to a **Merchant** to unlock **1 free store slot**, **1 free `*.devzard.online` subdomain**, and the **Bewelz E-commerce Template** with a **private split-screen Live Store Editor**. Devzard platform admins have a dedicated control panel to manage websites, add/remove stores, manage users, and publish ads across the platform and merchant storefronts.

> **Important Note on the Bewelz Template:** When building this project, the GitHub repository `https://github.com/itxzabdulhadi-hue/Bewelz-admin-1` returned `404 Not Found` (it is likely private or renamed). A full custom **Bewelz E-commerce Storefront + Private Bewelz Admin Editor** was built directly into Devzard, along with **Minimal Luxe** and **Tech Nova Grid** templates. You can easily tweak or swap any template styling inside `components/storefront/StorefrontRenderer.tsx` and `lib/templates.ts`.

---

## Features

- **Explore Dashboard (`/`)** — Browse hosted stores, search, filter by category, sort by Trending / Most Liked / Most Bookmarked / Most Viewed / Newest, Featured spotlight, like & bookmark stores, and see active Devzard ads.
- **Authentication (`/register`, `/login`)** — Supabase open-source auth for **email sign-up / sign-in with OTP verification** (a 6-digit code emailed to the user for email sign-up and for changing the account email), with a local email/password fallback for the seeded demo accounts. **Plus a generic OAuth 2.0 / OIDC engine** supporting **Google, GitHub, Apple, Microsoft, Discord, Slack, GitLab, Bitbucket, Facebook, Twitter**, and any open-source identity provider (**Keycloak, Authentik, Zitadel, custom OIDC**) — all configured with Client ID/Secret + endpoints in the Admin Panel. PKCE-secured, `HttpOnly` sessions, scrypt password hashing.
- **Account Management (`/account`)** — Edit username, email, bio, and profile picture (upload or URL); change password; switch platform theme (**White, Silver, Black, OLED**); view bookmarked & liked stores; one-click **Become a Merchant** free upgrade.
- **Templates Gallery (`/templates`) & Template Maker Guide (`/template-maker` / [`TEMPLATE_MAKER.md`](./TEMPLATE_MAKER.md))** — Preview and launch dynamic templates (built-in **Bewelz E-commerce**, **Minimal Luxe**, **Tech Nova Grid**, plus any admin-uploaded preset or custom HTML/CSS templates). Full developer guide with placeholders reference, downloadable starter HTML/JSON files, and security checklist.
- **Private Merchant Admin Dashboard (`/merchant`)** — Strictly restricted to the store owner (or Devzard admin):
  - **Overview Analytics**: Views, likes, bookmarks, revenue, orders count, and ad plan status.
  - **Live Split-Screen Store Editor**: Edit store name, tagline, description, template, dark/light mode, primary & accent colors, quick color palettes, font style, announcement bar, hero headline/subtitle/image, logo, currency, and contact details with instant **Desktop / Mobile live preview**.
  - **Products Manager**: Add, edit, and delete products — change product image (file upload or URL), name, price, compare-at price, stock, category, badge (`HOT`, `NEW`, `SALE`, `BESTSELLER`), and description.
  - **Orders Manager**: Customer Cash-on-Delivery orders placed from the storefront appear here with status controls (`pending`, `processing`, `shipped`, `delivered`, `cancelled`).
  - **Domain & Launch**: Real-time subdomain availability checker (`example.devzard.online`), toggle **Live / Draft**, copy shareable link, or delete store.
- **Public Storefront (`/store/[subdomain]` & wildcard `https://store.devzard.online`)** — Full shopping experience with announcement bar, search, category pills, quick-view modal, slide-out cart drawer, Cash-on-Delivery checkout, like/bookmark/share buttons, and Devzard ad placements.
- **Devzard Platform Admin Panel (`/admin`)** — Strictly restricted to `role === 'admin'`:
  - Platform-wide KPI overview (users, merchants, stores, products, orders, GMV, views, likes, bookmarks, ad clicks/impressions).
  - **Manage Websites**: View all stores, add new websites directly, toggle **Ads ON/OFF per store**, **Featured**, **Verified**, **Suspended/Active**, jump into any store's editor, or remove stores.
  - **Templates Manager**: Upload new **Preset** or **Custom HTML/CSS** templates (via form or `.json`/`.html` import), edit metadata & HTML source, **hide/show** templates from merchants without breaking existing stores, or **delete** unused/old templates (reassigning orphaned stores safely to Bewelz).
  - **Ads Manager**: Create, edit, pause/activate, and delete sponsored banners. Target **Explore only**, **Storefronts only**, **Both**, or a **specific merchant store**. Tracks impressions & clicks.
  - **Users Manager**: Search users, grant/revoke merchant status, promote/demote admins, suspend or delete users.
- **Zero External Database Required** — Stores data atomically in `./data/devzard.json` and uploaded images in `./data/uploads/` (served securely via `/api/uploads/[filename]`). Works identically locally, on a VPS, or inside Docker!

---

## 1. Quick Start (Run Locally)

**Requirements:** Node.js **18+** (20 or 22 recommended)

```bash
# 1. Install dependencies
npm install

# 2. Create your local environment file
cp .env.example .env.local

# 3. Start the dev server
npm run dev
```

Open **`http://localhost:3000`** in your browser!

### Local Subdomain Testing
Next.js middleware automatically routes `*.localhost:3000` subdomains to the matching store:
- Main Explore Dashboard: `http://localhost:3000`
- Bewelz Fashion Store: `http://bewelz-fashion.localhost:3000` (or `http://localhost:3000/store/bewelz-fashion`)
- TechNova Store: `http://technova.localhost:3000` (or `http://localhost:3000/store/technova`)

### Default Seeded Accounts
On first startup, Devzard automatically seeds `./data/devzard.json` with sample stores and two accounts (customizable via `.env` before first run):

| Role | Email | Password |
| :--- | :--- | :--- |
| **Devzard Admin** | `admin@devzard.online` | `Admin@12345` |
| **Demo Merchant** | `demo@devzard.online` | `Demo@12345` |

> **Security Tip:** Always change `ADMIN_PASSWORD` in `.env` before deploying publicly, or log in and change your password immediately under `/account` → **Password & Security**.

---

## 2. How to Host on a VPS (Ubuntu + PM2 + Nginx)

> **Fastest path:** run the automated setup script — it installs Docker, creates
> `.env`, builds & starts the container, and offers Caddy or nginx with HTTPS:
>
> ```bash
> sudo bash deploy/setup-vps.sh
> ```
>
> Full step-by-step (Docker, reverse proxy, wildcard HTTPS, DNS, updates) is in
> **[`deploy/README.md`](./deploy/README.md)**. The container is hardened
> (non-root user, healthcheck at `/api/health`, persistent `./data` volume).

### Step A — Prepare the Server
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y git nginx curl certbot python3-certbot-nginx

# Install Node.js 22 LTS
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 to keep Devzard running 24/7
sudo npm install -g pm2
```

### Step B — Clone, Configure & Build
```bash
git clone <your-repo-url> /var/www/devzard
cd /var/www/devzard

cp .env.example .env
nano .env
```

Set these production values inside `.env`:
```env
NEXT_PUBLIC_ROOT_DOMAIN=devzard.online
NEXT_PUBLIC_APP_URL=https://devzard.online
COOKIE_SECURE=true
AUTH_SECRET=replace-with-output-of-openssl-rand-hex-32
DATA_DIR=./data

ADMIN_EMAIL=admin@devzard.online
ADMIN_USERNAME=devzard_admin
ADMIN_PASSWORD=YourStrongAdminPasswordHere
```

Build and launch with PM2:
```bash
npm install
npm run build
pm2 start npm --name "devzard" -- start
pm2 save
pm2 startup
```

### Alternative: Run with Docker Compose
```bash
cp .env.example .env
# Edit .env with your production values
docker compose up -d --build
```
Your database and uploaded images persist inside `./data/` on the host machine.

---

## 3. How to Connect Your Domain (`devzard.online`) & Wildcard Subdomains

To give every merchant their own automatic free address like `mystore.devzard.online`, you need **two DNS records** pointing to your VPS IP address.

### Step A — Add DNS Records (Namecheap / GoDaddy / Cloudflare / Hostinger)
Log in to your domain registrar (or Cloudflare DNS dashboard) for **`devzard.online`** and add:

| Type | Host / Name | Value / Target | TTL |
| :--- | :--- | :--- | :--- |
| **`A`** | `@` | `YOUR_VPS_PUBLIC_IP` | Auto / 300 |
| **`A`** | `*` | `YOUR_VPS_PUBLIC_IP` | Auto / 300 |

- `@` routes `devzard.online` to your VPS.
- `*` (wildcard) routes **every** merchant subdomain (`bewelz-fashion.devzard.online`, `example.devzard.online`, etc.) to the **same VPS** — no manual DNS edits ever needed when a new user creates a store!

Wait 2–15 minutes for DNS propagation and verify:
```bash
ping devzard.online
ping anything.devzard.online
```
Both should resolve to `YOUR_VPS_PUBLIC_IP`.

### Step B — Issue Wildcard SSL Certificate (HTTPS for all subdomains)
A wildcard certificate (`*.devzard.online`) uses a DNS-01 challenge:

**Option 1 — Using Cloudflare (Easiest & Free):**
1. Add `devzard.online` to Cloudflare and update your registrar's nameservers to Cloudflare's.
2. Create an API Token in Cloudflare (`Zone → DNS → Edit` for `devzard.online`).
3. On your VPS:
```bash
sudo apt install -y python3-certbot-dns-cloudflare
sudo nano /root/.secrets/cloudflare.ini
# Add line: dns_cloudflare_api_token = YOUR_CLOUDFLARE_TOKEN
sudo chmod 600 /root/.secrets/cloudflare.ini

sudo certbot certonly \
  --dns-cloudflare \
  --dns-cloudflare-credentials /root/.secrets/cloudflare.ini \
  -d devzard.online \
  -d '*.devzard.online'
```

**Option 2 — Manual DNS TXT Challenge (Any Registrar):**
```bash
sudo certbot certonly --manual --preferred-challenges dns \
  -d devzard.online -d '*.devzard.online'
```
Add the `_acme-challenge` TXT record(s) Certbot shows into your DNS panel, wait 60 seconds, and press Enter.

### Step C — Enable Nginx Reverse Proxy
```bash
sudo cp /var/www/devzard/deploy/nginx.conf /etc/nginx/sites-available/devzard.online
sudo ln -s /etc/nginx/sites-available/devzard.online /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

(If you prefer **Caddy**, see `deploy/Caddyfile`.)

### How Subdomain Routing Works Inside Devzard
Look at `middleware.ts`:
- Incoming request arrives with `Host: mystore.devzard.online`.
- Nginx forwards `proxy_set_header Host $host;`.
- Devzard middleware extracts `mystore` and silently rewrites the page to `/store/mystore`.
- The merchant's storefront loads instantly at `https://mystore.devzard.online`!

> **Giving someone else (or a developer/server) access to your domain safely:**
> Never share your registrar password! Instead:
> - On **Cloudflare**: go to **Manage Account → Members → Invite** and invite them with the *DNS Editor* role, OR add only the two `A` records (`@` and `*`) yourself pointing to the VPS IP.
> - On **Namecheap / GoDaddy**: use **Sharing & Transfer → Share Access / Delegate Access** for DNS only.

---

## 4. How to Connect Supabase Auth (Google, GitHub, Email + OTP)

Devzard uses Supabase Auth for all sign-in, sign-up and email verification. The complete backend routes are included:
- `GET /api/auth/oauth?provider=google|github` — redirects to Supabase for the chosen provider
- `GET /api/auth/callback` — exchanges the OAuth code, mirrors the Supabase identity into Devzard, sets the session cookie
- `POST /api/auth/otp/send` / `POST /api/auth/otp/verify` — email-code sign-in and email sign-up verification
- `POST /api/account/email/send-otp` / `POST /api/account/email/verify-otp` — verified email changes

Follow these steps to turn it on:

1. Create a project at **[supabase.com/dashboard](https://supabase.com/dashboard)**.
2. Go to **Project Settings → API** and copy:
   - **Project URL** (e.g. `https://your-ref.supabase.co`)
   - **anon** / publishable key
   - **service_role** key (optional)
3. **Authentication → URL Configuration:**
   - **Site URL:** your public Devzard URL (local: `http://localhost:3000`)
   - **Redirect URLs:** `http://localhost:3000/api/auth/callback` and `https://devzard.online/api/auth/callback`
4. **Authentication → Providers:** enable **Google** and/or **GitHub**, then create OAuth apps with those providers and paste the client ID/secret (Google: Google Cloud Console OAuth client as a *Web application*; GitHub: GitHub OAuth App with `http://localhost:3000/api/auth/callback` and the production callback as the authorization callback URL).
5. **Authentication → Email:** disable **Magic Link** so a numeric OTP code is emailed for email sign-up and email changes.
6. Add the credentials to your `.env` (or `.env.local`):
   ```env
   SUPABASE_URL=https://your-ref.supabase.co
   SUPABASE_ANON_KEY=your_anon_publishable_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   NEXT_PUBLIC_APP_URL=https://devzard.online
   ```
7. **Or skip step 6**: open **Admin Panel → Platform Setup → Supabase Auth** and paste the URL + keys — changes apply live, no restart needed. Click **Verify Setup** to run diagnostics.

The **"Setup Needed"** badge disappears automatically and Google, GitHub, and email-with-OTP sign-in / sign-up go live. Demo (local password) accounts keep working for the seeded admin and merchant accounts.

### Beyond Supabase — Generic OAuth & Cloudflare (Admin Panel → Platform Setup)

Devzard also ships a **generic OAuth 2.0 / OIDC engine** so you can add **any**
identity provider without touching code, all from **Admin Panel → Platform
Setup**:

- **OAuth Providers** — toggle and configure **Google, GitHub, Apple, Microsoft,
  Discord, Slack, GitLab, Bitbucket, Facebook, Twitter**, plus open-source
  **Keycloak, Authentik, Zitadel** and **Custom OIDC**. For each, paste the
  OAuth app **Client ID / Client Secret** (and the **Authorize / Token / UserInfo
  URLs** for OIDC providers), set scopes, and it appears on `/login` & `/register`
  instantly. Google/GitHub also fall back to Supabase-hosted OAuth when no Client
  ID is set, so existing setups keep working.
- **Cloudflare DNS & Subdomains** — paste a Cloudflare API token (Zone:Edit),
  verify the connection, pick your zone, and Devzard can create the wildcard
  (`*.domain`) and per-store subdomain records that power multi-tenant stores —
  no manual DNS edits.
- **Run All Verification Tests** — one click runs Supabase, every OAuth provider,
  Cloudflare, SMTP, and domain/redirect checks and reports exactly what needs attention.

Every secret (Supabase keys, OAuth client secrets, Cloudflare token, SMTP
password) is masked on all reads and stored only server-side.

---

## 5. Backups & Maintenance

Everything Devzard stores (users, sessions, stores, products, orders, bookmarks, likes, ads, and uploaded images) lives inside the **`./data/`** folder.

- **Backup:**
  ```bash
  tar -czf devzard-backup-$(date +%F).tar.gz ./data .env
  ```
- **Restore:**
  ```bash
  tar -xzf devzard-backup-YYYY-MM-DD.tar.gz
  pm2 restart devzard
  ```
- **Reset database to fresh demo seed:** Stop the server, delete `./data/devzard.json`, and restart.

---

## 6. Project Structure

```
├── app/
│   ├── page.tsx                 # Explore Dashboard (stores, filters, ads, bookmark/like)
│   ├── login/page.tsx           # Email/Password/OTP + Google & GitHub Sign-In
│   ├── register/page.tsx        # Email/Password/OTP Sign-Up + Google & GitHub Sign-Up
│   ├── account/page.tsx         # Profile pic, username, email, password, Become Merchant, Saved
│   ├── templates/page.tsx       # Bewelz & starter templates gallery
│   ├── merchant/page.tsx        # PRIVATE Merchant Admin Dashboard & Live Split-Screen Editor
│   ├── admin/page.tsx           # PRIVATE Devzard Platform Admin (Websites, Ads, Users)
│   ├── store/[subdomain]/       # Public Storefront (also served at *.devzard.online)
│   └── api/                     # All REST API routes (auth, account, stores, products, orders, ads, admin, upload)
├── components/
│   ├── storefront/StorefrontRenderer.tsx   # Bewelz, Minimal Luxe & Tech Nova Grid renderers
│   ├── merchant/StoreSetupWizard.tsx       # First-time store creation & domain picker
│   └── ...                                 # Navbar, Footer, StoreCard, AdBanner, ImageUploadInput, etc.
├── lib/                         # db.ts, auth.ts, security.ts, seed.ts, templates.ts, constants.ts, types.ts
├── deploy/                      # nginx.conf & Caddyfile for wildcard HTTPS VPS hosting
├── middleware.ts                # Automatic *.devzard.online & *.localhost subdomain routing
├── Dockerfile
└── docker-compose.yml
```

## 7. Production Security Checklist

- [ ] Set a strong random `AUTH_SECRET` (`openssl rand -hex 32`)
- [ ] Change `ADMIN_PASSWORD` before first launch (and/or inside `/account`)
- [ ] Enable HTTPS (`COOKIE_SECURE=true`) behind Nginx or Cloudflare
- [ ] Keep `.env` and `./data/` out of Git (already listed in `.gitignore`)
- [ ] Schedule automated daily backups of `./data/`
- [ ] Optional future upgrade: swap `lib/db.ts` for PostgreSQL / Supabase if you scale beyond thousands of concurrent merchants.
