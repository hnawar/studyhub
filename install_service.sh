#!/usr/bin/env bash
# ============================================================================
# install_service.sh — Configure Malak's Year 8 Revision Hub to start at boot
# ============================================================================
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SERVICE_NAME="malak-hub.service"

echo "========================================================================"
echo "🦒 Installing Malak's Year 8 Revision Hub Auto-Start Service (Port 3344)"
echo "========================================================================"

# 1. Install and enable User-level systemd service
USER_SYSTEMD_DIR="$HOME/.config/systemd/user"
mkdir -p "$USER_SYSTEMD_DIR"
cp "$DIR/$SERVICE_NAME" "$USER_SYSTEMD_DIR/$SERVICE_NAME"

systemctl --user daemon-reload
systemctl --user enable "$SERVICE_NAME"
systemctl --user restart "$SERVICE_NAME"

echo "✅ User systemd service enabled & started: $USER_SYSTEMD_DIR/$SERVICE_NAME"

# 2. Try enabling linger so the user service starts at boot even before GUI login
if loginctl show-user "$USER" 2>/dev/null | grep -q "Linger=yes"; then
  echo "✅ User lingering is already enabled (starts at boot without login)."
else
  echo "ℹ️  Enabling user lingering (or system-wide service) so it runs at boot before login..."
  if sudo -n true 2>/dev/null; then
    sudo loginctl enable-linger "$USER"
    echo "✅ Linger enabled for $USER!"
  else
    echo "💡 Optional: To start at boot even before any user logs in, run:"
    echo "   sudo loginctl enable-linger $USER"
  fi
fi

echo ""
echo "📊 Current Service Status:"
systemctl --user --no-pager status "$SERVICE_NAME" || true
