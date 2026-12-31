#!/usr/bin/env bash
#
# Devzard VPS setup helper.
#
# Automates the common VPS provisioning steps so Devzard is production-ready:
#   1. Install Docker + Docker Compose (if missing).
#   2. Copy .env.example -> .env and let you edit it.
#   3. Build & start the Devzard container (docker compose up -d --build).
#   4. Install + configure a reverse proxy (nginx or Caddy) for wildcard
#      subdomains + HTTPS.
#
# Usage:
#   sudo bash deploy/setup-vps.sh            # full setup
#   sudo bash deploy/setup-vps.sh --no-proxy # skip reverse-proxy install
#
set -euo pipefail

ROOT_DOMAIN="${ROOT_DOMAIN:-devzard.online}"
APP_PORT="${APP_PORT:-3000}"
NO_PROXY=0
for arg in "$@"; do
  case "$arg" in
    --no-proxy) NO_PROXY=1 ;;
    --domain=*) ROOT_DOMAIN="${arg#--domain=}" ;;
  esac
done

echo "=============================================="
echo " Devzard VPS setup"
echo "   Domain: $ROOT_DOMAIN   App port: $APP_PORT"
echo "=============================================="

# --- 1. Docker ---------------------------------------------------------------
if ! command -v docker >/dev/null 2>&1; then
  echo "[1/4] Installing Docker..."
  curl -fsSL https://get.docker.com | sh
  systemctl enable --now docker
else
  echo "[1/4] Docker already installed."
fi

if ! docker compose version >/dev/null 2>&1; then
  echo "[1/4] Installing Docker Compose plugin..."
  sudo apt-get update -qq && sudo apt-get install -y -qq docker-compose-plugin
fi

# --- 2. Environment ----------------------------------------------------------
cd "$(dirname "$0")/.."
if [ ! -f .env ]; then
  echo "[2/4] Creating .env from .env.example..."
  cp .env.example .env
  echo "      Edit .env now and set NEXT_PUBLIC_APP_URL, AUTH_SECRET, Supabase, etc."
  ${EDITOR:-vi} .env
else
  echo "[2/4] .env already exists — skipping."
fi

# --- 3. Build & run ----------------------------------------------------------
echo "[3/4] Building and starting Devzard..."
docker compose up -d --build
echo "      Devzard is running on http://127.0.0.1:$APP_PORT"

# --- 4. Reverse proxy --------------------------------------------------------
if [ "$NO_PROXY" -eq 1 ]; then
  echo "[4/4] Skipping reverse proxy (--no-proxy)."
  echo "      Done. Configure your own proxy / DNS as needed."
  exit 0
fi

echo "[4/4] Choosing reverse proxy..."
echo
echo "Select a reverse proxy for wildcard subdomains + HTTPS:"
echo "  1) Caddy  (recommended — automatic HTTPS via Cloudflare or Let's Encrypt)"
echo "  2) nginx  (manual Certbot setup)"
read -rp "Choice [1]: " proxy_choice
proxy_choice="${proxy_choice:-1}"

if [ "$proxy_choice" = "1" ]; then
  echo "Installing Caddy..."
  if ! command -v caddy >/dev/null 2>&1; then
    sudo apt-get update -qq
    sudo apt-get install -y -qq debian-keyring debian-archive-keyring apt-transport-https curl
    curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
    curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
    sudo apt-get update -qq
    sudo apt-get install -y -qq caddy
  fi
  sudo cp deploy/Caddyfile /etc/caddy/Caddyfile
  # Export the Cloudflare token for Caddy's DNS challenge if available.
  if grep -q '^CLOUDFLARE_API_TOKEN=' .env; then
    sudo CLOUDFLARE_API_TOKEN="$(grep '^CLOUDFLARE_API_TOKEN=' .env | cut -d= -f2-)" caddy run --config /etc/caddy/Caddyfile --adapter caddyfile
  else
    sudo caddy run --config /etc/caddy/Caddyfile --adapter caddyfile
  fi
  echo "Caddy is serving https://$ROOT_DOMAIN and *.$ROOT_DOMAIN -> :$APP_PORT"
else
  echo "Installing nginx..."
  sudo apt-get update -qq
  sudo apt-get install -y -qq nginx certbot python3-certbot-dns-cloudflare
  sudo cp deploy/nginx.conf "/etc/nginx/sites-available/$ROOT_DOMAIN"
  sudo ln -sf "/etc/nginx/sites-available/$ROOT_DOMAIN" "/etc/nginx/sites-enabled/$ROOT_DOMAIN"
  sudo nginx -t
  sudo systemctl reload nginx
  echo "nginx configured. Run Certbot to issue the wildcard certificate:"
  echo "  sudo certbot --nginx -d $ROOT_DOMAIN -d *.$ROOT_DOMAIN --dns-cloudflare"
fi

echo
echo "=============================================="
echo " Devzard is deployed on your VPS."
echo "   Admin Panel: https://$ROOT_DOMAIN/admin
echo "   Health:      http://127.0.0.1:$APP_PORT/api/health
echo "   Logs:        docker compose logs -f
echo "=============================================="
