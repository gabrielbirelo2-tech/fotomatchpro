#!/usr/bin/env bash
# FotoMatch Pro — instalação em VPS Linux (Ubuntu 22.04+/Debian 12+)
# Uso: sudo bash deploy/vps/install.sh [dominio] [email_certbot]
# Assuma que ESTE diretório contém o projeto já descompactado (ex.: /opt/fotomatch).
set -euo pipefail

DOMAIN="${1:-}"; EMAIL="${2:-}"
APP_DIR="$(cd "$(dirname "$0")/../.." && pwd)"

echo "==> Diretório do app: $APP_DIR"
if [ "$(id -u)" -ne 0 ]; then echo "Rode com sudo: sudo bash $0 ..." >&2; exit 1; fi

# 1) Dependências (Node 22+, Nginx, Certbot)
command -v node >/dev/null 2>&1 || {
  apt-get update -y
  apt-get install -y ca-certificates curl gnupg
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
}
NODE_OK=$(node -e "const m=String(process.version).match(/v(\\d+)/);console.log(Number(m[1])>=22?'ok':'old')" 2>/dev/null || echo old)
[ "$NODE_OK" = "ok" ] || { echo "Node 22+ é obrigatório (atual: $(node --version 2>/dev/null))" >&2; exit 1; }
apt-get install -y nginx || true

# 2) Dependências do app (apenas npm install; sharp/nodemailer são opcionais)
cd "$APP_DIR"
npm install --omit=dev --no-audit --no-fund

# 3) .env de produção — recusa segredos de desenvolvimento
if [ ! -f .env ]; then
  cp .env.example .env
  APP_SECRET="$(node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))")"
  sed -i "s|^APP_SECRET=.*|APP_SECRET=${APP_SECRET}|" .env
  sed -i "s|^NODE_ENV=.*|NODE_ENV=production|" .env
  sed -i "s|^TRUST_PROXY=.*|TRUST_PROXY=true|" .env
  sed -i "s|^UPLOAD_DIR=.*|UPLOAD_DIR=/var/lib/fotomatch/uploads|" .env
  sed -i "s|^DATA_DIR=.*|DATA_DIR=/var/lib/fotomatch/data|" .env
  if [ -n "${DOMAIN:-}" ]; then sed -i "s|^APP_URL=.*|APP_URL=https://${DOMAIN}|" .env; fi
  echo "==> .env criado. Complete Pix/secrets em $APP_DIR/.env"
fi
mkdir -p /var/lib/fotomatch/uploads /var/lib/fotomatch/data/backups

# 4) systemd
sed "s|^WorkingDirectory=.*|WorkingDirectory=${APP_DIR}|; s|ReadWritePaths=.*|ReadWritePaths=${APP_DIR} /var/lib/fotomatch|; s|EnvironmentFile=.*|EnvironmentFile=-${APP_DIR}/.env|" "$APP_DIR/deploy/vps/fotomatch.service" > /etc/systemd/system/fotomatch.service
node -e "const s=require('node:fs').readFileSync('/etc/systemd/system/fotomatch.service','utf8');require('node:fs').writeFileSync('/etc/systemd/system/fotomatch.service',s.replace(/Environment=NODE_ENV.*/,'Environment=NODE_ENV=production'))"
systemctl daemon-reload
systemctl enable --now fotomatch

# 5) Nginx (revessin proxy 80/443) — usa server_name do domínio informado
if [ -n "${DOMAIN:-}" ]; then
  sed "s|fotoseudominio.com|${DOMAIN}|g; s|www.fotoseudominio.com|www.${DOMAIN}|g" "$APP_DIR/deploy/vps/nginx.conf" > /etc/nginx/sites-available/fotomatch
  ln -sf /etc/nginx/sites-available/fotomatch /etc/nginx/sites-enabled/fotomatch
  rm -f /etc/nginx/sites-enabled/default
  nginx -t && systemctl reload nginx
  # UFW (padrão Ubuntu): libera web
  command -v ufw >/dev/null 2>&1 && ufw allow 'Nginx Full' >/dev/null 2>&1 || true
  echo "==> Domínio ${DOMAIN} apontado. Para HTTPS: sudo certbot --nginx -d ${DOMAIN} ${EMAIL:+--agree-tos}${EMAIL:+ -m ${EMAIL}} --redirect"
fi

sleep 2
echo "==> Status:"; systemctl is-active fotomatch || true
curl -fsS http://127.0.0.1:5173/api/health && echo "" && echo "==> OK (health local). Crontab de backup: deploy/vps/fotomatch-backup.cron"
