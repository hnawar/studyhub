#!/usr/bin/env bash
# ============================================================================
# setup_https.sh — 100% Free Let's Encrypt HTTPS Setup Helper
# For Malak's Year 8 Revision Hub (Fixed IP + Custom Domain)
# ============================================================================
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CERTS_DIR="$DIR/certs"
mkdir -p "$CERTS_DIR"

echo "========================================================================"
echo "🔒 Malak's Year 8 Hub — Free HTTPS Setup (Let's Encrypt)"
echo "========================================================================"
echo "Because you have a fixed IP and your own domain name, you can get a"
echo "100% free, browser-trusted TLS certificate with zero warnings."
echo ""
echo "Choose your preferred free setup method:"
echo "  1) Certbot Standalone (HTTP-01) — Uses port 80 briefly to verify domain"
echo "  2) Certbot Manual DNS (DNS-01)  — No port 80 router forwarding needed!"
echo "                                    Works even on private LAN via Split-DNS"
echo "  3) Copy existing Let's Encrypt certs from /etc/letsencrypt/live/<domain>"
echo "========================================================================"
read -rp "Enter your domain name [default: home.nawar.biz]: " DOMAIN
DOMAIN="${DOMAIN:-home.nawar.biz}"

read -rp "Select option [1/2/3]: " OPT

case "$OPT" in
  1)
    echo "📦 Installing certbot (if not already installed)..."
    sudo apt-get update && sudo apt-get install -y certbot
    echo "🔐 Requesting free Let's Encrypt certificate via HTTP-01..."
    sudo certbot certonly --standalone -d "$DOMAIN"
    sudo cp "/etc/letsencrypt/live/$DOMAIN/fullchain.pem" "$CERTS_DIR/fullchain.pem"
    sudo cp "/etc/letsencrypt/live/$DOMAIN/privkey.pem" "$CERTS_DIR/privkey.pem"
    sudo chown "$USER:$USER" "$CERTS_DIR/fullchain.pem" "$CERTS_DIR/privkey.pem"
    chmod 600 "$CERTS_DIR/privkey.pem"
    ;;
  2)
    echo "📦 Installing certbot (if not already installed)..."
    sudo apt-get update && sudo apt-get install -y certbot
    echo "🔐 Requesting free Let's Encrypt certificate via DNS-01..."
    echo "Follow the prompt to add the _acme-challenge TXT record in your DNS provider:"
    sudo certbot certonly --manual --preferred-challenges dns -d "$DOMAIN"
    sudo cp "/etc/letsencrypt/live/$DOMAIN/fullchain.pem" "$CERTS_DIR/fullchain.pem"
    sudo cp "/etc/letsencrypt/live/$DOMAIN/privkey.pem" "$CERTS_DIR/privkey.pem"
    sudo chown "$USER:$USER" "$CERTS_DIR/fullchain.pem" "$CERTS_DIR/privkey.pem"
    chmod 600 "$CERTS_DIR/privkey.pem"
    ;;
  3)
    sudo cp "/etc/letsencrypt/live/$DOMAIN/fullchain.pem" "$CERTS_DIR/fullchain.pem"
    sudo cp "/etc/letsencrypt/live/$DOMAIN/privkey.pem" "$CERTS_DIR/privkey.pem"
    sudo chown "$USER:$USER" "$CERTS_DIR/fullchain.pem" "$CERTS_DIR/privkey.pem"
    chmod 600 "$CERTS_DIR/privkey.pem"
    ;;
  *)
    echo "❌ Invalid option."
    exit 1
    ;;
esac

echo ""
echo "✅ Certificates installed into: $CERTS_DIR"
echo "🚀 Next time you run ./start.sh (or python3 server.py), it will automatically"
echo "   detect certs/fullchain.pem & certs/privkey.pem and serve over HTTPS!"
echo "   (For port 443 without root, run: sudo setcap 'cap_net_bind_service=+ep' \$(readlink -f \$(which python3)))"
