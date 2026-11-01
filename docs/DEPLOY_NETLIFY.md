# FotoMatch Pro — Deploy no Netlify

## Arquitetura (o que roda onde)

| Camada | Netlify | Backend (VPS/host próprio) |
|---|---|---|
| Front-end estático (landing, galerias, painel) | ✅ CDN (`dist`) | — |
| API `/api/*` | função [netlify/functions/api.mjs](../netlify/functions/api.mjs) encaminha ao backend | ✅ `server.mjs` (SQLite + Redis? não — SQLite local) |
| Arquivos de fotos `/media/*`, `/cover/*` | via proxy | ✅ grava em disco ou Cloudflare R2 |
| Bancos de dados, sessões, Pix, relatórios | — | ✅ |

**Diferença entre Netlify e VPS (documentada):** as funções do Netlify não têm disco persistente, e o FotoMatch Pro usa SQLite + pasta de uploads. Por isso o backend completo roda fora (ex.: VPS com HTTPS) e o Netlify entrega o front comInfra de CDN + proxy. Isso preserva 100% dos recursos (login, Pix, uploads, relatórios) sem reescrever a aplicação para modelos serverless.

## Passo a passo

1. **Backend rodando e alcançável por HTTPS** (ex.: VPS própria com Nginx + Let's Encrypt — ver `docs/DEPLOY_VPS_LINUX.md`). Anote a URL, ex.: `https://api.seudominio.com`.
2. **Repositório no GitHub** com este projeto (Netlify deploys a partir de Git ou CLI).
3. **Criar site no Netlify** (Netlify UI → Add new site → Import from Git):
   - Build command: `npm install --no-audit --no-fund && npm run build` (já em `netlify.toml`).
   - Publish directory: `dist` (já em `netlify.toml`).
4. **Variáveis de ambiente do site** (Netlify UI → Site configuration → Environment variables):
   - `API_ORIGIN=https://api.seudominio.com` (obrigatório — função proxy).
5. **Deploy**: o `netlify.toml` publica `dist` e a função assume as rotas `/api/*`, `/media/*`, `/cover/*` (config embutida `export const config`).
6. **App URL / CORS / HTTPS**: no backend configure `APP_URL` para o domínio **Netlify** (ex.: `https://seusite.netlify.app`) e `TRUST_PROXY=true` (o proxy é HTTPS). O `appUrl` é usado em links Pix/entrega e em `Same-OriginGuard`.
7. **Webhook Pix** (se usar provedor de confirmação automática): aponte a URL do provedor para `https://seusite.netlify.app/api/webhooks/pix` com o header `X-Webhook-Secret` igual ao `PIX_WEBHOOK_SECRET` do backend. Um caminho via proxy funciona (chamada HTTP POST do provedor chega ao backend).
8. **Verificar saúde após deploy**: abra `https://seusite.netlify.app/api/health` → `{"ok":true,...}` (chamou o backend pelo proxy).

## Limites e cuidados

- Uploads são validados (JPEG/PNG/WebP/AVIF) e dependem do limite do backend (`MAX_JSON_MB`). Uploads muito grandes passam pelo proxy — se falhar, aumentar `MAX_JSON_MB` no backend ou subir o limite de payload do plano.
- A função proxy encaminha cookies (painel/sessões) e `X-Event-Password` (galerias protegidas) intactos.
- E-mail de recuperação (`RECOVERY_WEBHOOK_URL`) e `RECOVERY_GMAIL_*` ficam no **backend**, não no Netlify.

## Checklist pós-publicação

- [ ] `GET /` abre a landing no CDN.
- [ ] `GET /api/health` via domínio Netlify responde `200` com `{"ok":true}`.
- [ ] Login no painel funciona (cookie HttpOnly atingiu o backend).
- [ ] Galeria pública lista fotos e finaliza pedido Pix de teste (QR do payload real).
- [ ] Upload de 1 foto qualquer pelo painel.
