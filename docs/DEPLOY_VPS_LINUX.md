# FotoMatch Pro — Implantação em VPS Linux (produção)

Público-alvo: Ubuntu 22.04+ / Debian 12+, 2 GB RAM. O pacote `fotomatchpro-*.zip` contém tudo o que é citado aqui.

## O que o pacote traz para a VPS

- `server.mjs`, `src/`, `public/` — aplicação (Node ≥ 22, sem deps obrigatórias de runtime; `qrcode` entra via bundle local do QR? não — `npm install` cuida).
- `deploy/vps/install.sh` — instala Node 22, dependências, cria `.env` de produção, registra serviço **systemd** (`deploy/vps/fotomatch.service`) e Nginx (`deploy/vps/nginx.conf`).
- `deploy/vps/fotomatch-backup.cron` — backup diário automático com retenção de 30 dias.
- `scripts/backup.mjs` / `scripts/restore.mjs` — ferramentas de backup/restauração (testados no e2e).

## Instalação (atos principais, ~10 minutos)

1. **Enviar o ZIP** e extrair:
   ```bash
   sudo mkdir -p /opt/fotomatch
   unzip fotomatchpro-*.zip -d /opt/fotomatch && cd /opt/fotomatch
   ```
2. **Instalar e montar serviço** (Node + systemd + Nginx + `.env` de produção com `APP_SECRET` aleatório):
   ```bash
   sudo bash deploy/vps/install.sh fotos.marcos.com.br voce@email.com
   ```
3. **HTTPS (Let's Encrypt)**:
   ```bash
   sudo certbot --nginx -d fotos.marcos.com.br --redirect -m voce@email.com --agree-tos
   ```
4. **Preencher o `.env`** (`/opt/fotomatch/.env`) e reciclar:
   - `PIX_WEBHOOK_SECRET=<segredo>` (se usar webhook Pix),
   - `RECOVERY_WEBHOOK_URL`/`RECOVERY_GMAIL_*` (e-mails),
   - `R2_*` **recomendado strong em produção com muitas fotos** (o `STORAGE_DRIVER=local` exige volume persistente — `/var/lib/fotomatch/uploads` já é criado com volume próprio; para um servidor único sem R2 funciona, contanto que o disco seja monitorado pela aba Armazenamento),
   - `MAX_JSON_MB=40` (uploads come em JSON base64).
   ```bash
   sudo systemctl restart fotomatch
   ```
5. **Backup automático**:
   ```bash
   sudo cp deploy/vps/fotomatch-backup.cron /etc/cron.d/fotomatch-backup
   ```
6. **Privacidade/LGPD**: política de privacidade visível ao cliente fica em Configurações → `privacy_text`; consentimento de uso da selfie é exibido e a comparação facial é **100% no navegador do cliente** (`public/js/cv.js`), sem enviar fotos biométricas ao servidor (verificação no endpoint face-index: só retorna assinaturas pré-processadas, nunca a imagem original).

## Reciclar/atualizar de versão

```bash
cd /opt/fotomatch
sudo systemctl stop fotomatch
unzip -o fotomatchpro-novo.zip -d /opt/fotomatch   # dados/ e uploads/ ficam em /var/lib/fotomatch (não são sobrescritos)
npm install --omit=dev --no-audit --no-fund
sudo systemctl start fotomatch
```

## Restaurar backup

```bash
sudo systemctl stop fotomatch
node scripts/restore.mjs /var/lib/fotomatch/data/backups/backup-20260101.sqlite --overwrite
sudo systemctl start fotomatch
```

## Verificações rápidas pós-deploy

- `systemctl status fotomatch` → `active (running)`
- `curl -fs http://127.0.0.1:5173/api/health | head -c 100` → `{"ok":true...`
- `curl -fs https://seusite.com.br/api/health | head -c 100` → `{"ok":true...`
- Painel: `https://seusite.com.br/#/admin` criar admin bootstrap no primeiro acesso.
- Log: `journalctl -u fotomatch -f`
