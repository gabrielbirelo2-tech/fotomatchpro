# Produção v3 — execução, VPS, backup, rollback e custos

Versão de referência: v2.9.1 (Fases 1–7 do plano V3.0) · atualizada em 2.11.0 (aba Propostas + página pública de decisão). Este documento diferencia sempre **implementado e testado** de **preparado / dependente de terceiros**.

## 1. Execução local (Windows)

1. Node.js ≥ 22.5 (usa `node:sqlite` nativo — não é necessário `npm install`).
2. `INSTALAR.bat` → `ABRIR_LOCAL.bat` (ou `node server.mjs`).
3. Primeiro acesso cria o proprietário em `/#/login` (bootstrap único).
4. Dados em `data/fotomatch.sqlite`; arquivos em `uploads/` (criados automaticamente).
5. Testes locais: `TESTAR.bat` ou `npm run check && npm test`.

## 2. Implantação em VPS Linux

Requisitos: Ubuntu 22.04+/Debian 12, 1 vCPU/2 GB mínimo com uploads locais (recomendado 2 vCPU/4 GB), Node.js 22 LTS:

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | bash - && apt-get install -y nodejs
```

Passos:

```bash
cd /opt/fotomatch
cp .env.production.example .env   # preencher APP_URL, APP_SECRET (>=32 chars), etc.
node scripts/production-check.mjs # validação obrigatória antes de subir
(node server.mjs &)               # ou systemd (unidade abaixo)
```

Unidade systemd `/etc/systemd/system/fotomatch.service`:

```ini
[Unit]
Description=FotoMatch Pro
After=network.target

[Service]
Type=simple
WorkingDirectory=/opt/fotomatch
ExecStart=/usr/bin/node server.mjs
Restart=on-failure
RestartSec=3
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

Reverse proxy (Nginx/Caddy) para `http://127.0.0.1:5173` com HTTPS real (Let's Encrypt) e `client_max_body_size 64m` (os headers de segurança já saem do Node).

Alternativa: `docker compose up -d --build` (compose.yaml incluído; usa volume `./data:/app/data` + `./uploads:/app/uploads`, `STORAGE_DRIVER=local`).

### Recomendação de armazenamento em produção pública

Para galerias grandes, `STORAGE_DRIVER=r2` (Cloudflare R2 via SigV4, já implementado) evita disk IO e backup manual dos originais. Com `local`, os uploads ficam em `uploads/` na VPS e exigem espaço + backup.

## 3. Backup e restauração (implementado em scripts/)

Backup copia o banco SQLite com `VACUUM INTO` (consistente durante execução) e a pasta de uploads:

```bash
node scripts/backup.mjs                 # data/backups/fm-backup-<ts>.sqlite + fm-uploads-<ts>.tar.gz, keep 7
node scripts/backup.mjs /var/bkp        # destino personalizado
BACKUP_KEEP=30 node scripts/backup.mjs  # retenção maior
```

Restauração em local separado:

```bash
node scripts/restore.mjs data/backups/fm-backup-<ts>.sqlite            # restaura para DATA_DIR
node scripts/restore.mjs bk.sqlite --overwrite                          # sobrescreve o banco atual (pede confirmação)
```

E2E testa backup+restore real (F1).

**Agenda na VPS (cron diário):**

```
15 4 * * * cd /opt/fotomatch && node scripts/backup.mjs >> data/backup.log 2>&1
```

Copie os snapshots para outro disco/off-site (rsync, rclone) — o próprio script mantém `BACKUP_KEEP` cópias rotativas locais.

## 4. Atualização e rollback

O `APP_SECRET` não deve mudar após o deploy em produção (todos os links assinados de entrega/pedido são invalidados).

1. `git pull` ou nova release; **fazer backup (scripts/backup.mjs)** antes.
2. Migrações rodam automaticamente na inicialização (idempotentes, `ensureColumn`/`CREATE TABLE IF NOT EXISTS` — não excluem dados).
3. Reiniciar: `systemctl restart fotomatch`.
4. **Rollback:** parar o serviço, `node scripts/restore.mjs data/backups/fm-backup-<ts>.sqlite --overwrite`, restaurar pasta uploads do `.tar.gz` correspondente, reimplantar a versão anterior do código (ex.: `git checkout v2.x`), subir novamente.
5. Verificação pós-restore: `GET /api/health` deve responder `200 {ok:true}` e login funciona.

## 5. Variáveis de ambiente (resumo)

| Chave | Uso | Obrigatório em produção |
|---|---|---|
| `APP_URL` | Domínio HTTPS usado nos links de entrega/pedido | sim (https) |
| `APP_SECRET` | Assinatura HMAC de entrega/order-token; mínimo 32 chars | sim |
| `PORT`, `DATA_DIR`, `UPLOAD_DIR` | Porta e pastas persistentes | recomendado |
| `STORAGE_DRIVER` | `local` ou `r2` | sim (r2 em nuvem) |
| `R2_*` | Credenciais e bucket Cloudflare | se `r2` |
| `PIX_WEBHOOK_SECRET` | Confirmação automática do Pix | opcional (manual no painel ok) |
| `RECOVERY_WEBHOOK_URL` (+ `TOKEN`) | E-mail de recuperação | sim se `RECOVERY_REQUIRED=true` |
| `AI_VISION_ENDPOINT` / `TOKEN` | Provedor opcional de IA | opcional (IA local sempre funciona) |
| `NODE_ENV=production`, `PRODUCTION_STRICT` | Modo de produção e validação rígida | sim / recomendado |

## 6. Custos recorrentes (estimativa, fora o tempo do fotógrafo)

| Item | Custo |
|---|---|
| VPS (2 vCPU / 4 GB / 40 GB) | ~US$ 5–12/mês (Hetzner/DigitalOcean/Contabo) |
| Domínio | ~R$ 40/ano |
| HTTPS em VPS (Let's Encrypt) | GRÁTIS |
| Cloudflare R2 | 10 GB + ~R$ 0,02/GB/mês de armazenamento extra; saídas não cobradas (egress free) |
| Banco/Aplicações (SQLite local) | GRÁTIS (não há banco externo a pagar) |
| E-mail de recuperação (webhook/SMTP) | GRÁTIS com Gmail SMTP (senão webhook próprio) |
| IA externa (opcional) | depende da escolha; IA local não tem custo |
| Provedor Pix | GRATUITO via Pix manual; gateway automático (ex.: Mercado Pago SMS/realizado) caso desejado |

**Perfil mínimo viável: ~R$ 35–70/mês** (VPS + domínio). Tudo o mais depende do volume de fotos (R2) e de serviços opcionais.

## 7. Implementado vs. preparado

- Implementado e testado (e2e/visual): servidor único Node, sessão, permissões, galerias, pacotes com teto, Pix estático + webhook autenticado com idempotência, entrega assinada com expiração, propostas/sinal (API), backup/restore, reembolso, auditoria, escopo por atribuição, headers de segurança, logs JSON.
- Preparado mas depende de terceiros/credenciais: R2, SMTP/webhook de recuperação, gateway automático Pix (QR estático funciona sem gateway), provedor de IA externa.
- Pendências documentadas: tela dedicada de Propostas no painel (API pronta), migração de fotos existentes para R2 (uploads novos já vão direto), relatório de performance sob carga.
