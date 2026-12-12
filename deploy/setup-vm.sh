#!/bin/bash
# Jalankan sekali di VM Ubuntu baru: sudo bash setup-vm.sh
set -euo pipefail

# Swap 2 GB agar MySQL + PHP tidak kehabisan RAM
if ! swapon --show | grep -q /swapfile; then
  fallocate -l 2G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

# Docker + compose plugin
if ! command -v docker >/dev/null; then
  curl -fsSL https://get.docker.com | sh
fi
usermod -aG docker "${SUDO_USER:-$USER}"

# Firewall: SSH, HTTP, HTTPS
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

echo "Selesai. Keluar-masuk SSH sekali agar grup docker aktif."
