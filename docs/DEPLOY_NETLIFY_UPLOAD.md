# Birelo Sports — Deploy no Netlify (pacote pronto para upload)

## O que é a pasta `netlify-upload/`

É o site **front-end completo** (galerias, eventos, serviços, orçamento, painel de login) já embalado para o Netlify:

```
netlify-upload/
├── index.html            ← SPA (landing, eventos, galerias, painel)
├── styles.css / js/      ← app (cache-busted v2.14.0)
├── assets/               ← logo, ícones PWA
├── sw.js                 ← service worker (PWA instalável)
├── _redirects            ← /api/*, /media/*, /cover/* → função proxy; resto → SPA
├── _headers              ← segurança + cache imutável de assets
└── netlify/functions/api.mjs ← proxy para o seu backend Node
```

## Arquitetura (o que roda onde)

| Camada | Netlify | Backend (VPS/host próprio) |
|---|---|---|
| Front-end estático | ✅ CDN | — |
| API `/api/*` | função proxy `api.mjs` → `API_ORIGIN` | ✅ `server.mjs` (SQLite + uploads) |
| Fotos `/media/*`, `/cover/*` | via proxy | ✅ disco ou R2 |

> O Netlify não tem disco persistente, então o backend (login, Pix, upload de fotos, relatórios) continua rodando em VPS/host próprio com HTTPS. O front no CDN chama a API pelo proxy — nenhuma funcionalidade é perdida.

## Opção A — Drag & drop (sem Git)

1. Tenha o backend rodando com HTTPS (ex.: `https://api.seudominio.com`).
2. Abra **https://app.netlify.com/drop** e **arraste a pasta `netlify-upload/` inteira** (não o ZIP).
3. No site criado: **Site configuration → Environment variables** → adicione:
   - `API_ORIGIN` = `https://api.seudominio.com` (obrigatório)
4. **Deploys → Trigger deploy** (a variável só vale no próximo deploy).
5. Abra `https://SEUSITE.netlify.app/api/health` → deve responder `{"ok":true...}`.

> Com drag & drop, a função proxy sobe junto (está dentro da pasta). A cada nova versão, rode `npm run build:netlify` e arraste a pasta de novo.

## Opção B — Deploy por Git/CLI

1. Suba este projeto no GitHub.
2. Netlify → **Add new site → Import from Git**. O `netlify.toml` já define:
   - build: `npm install --no-audit --no-fund && npm run build`
   - publish: `dist`
   - functions: `netlify/functions`
3. Configure `API_ORIGIN` nas variáveis de ambiente.

## Configuração do backend (VPS)

- `APP_URL` = domínio do **Netlify** (ex.: `https://seusite.netlify.app`) — usado em links de Pix/entrega e validação de origem.
- `TRUST_PROXY=true` (o proxy é HTTPS).
- Webhook Pix (se usar confirmação automática) aponte para `https://seusite.netlify.app/api/webhooks/pix` com header `X-Webhook-Secret` igual ao `PIX_WEBHOOK_SECRET` do backend.

## Checklist pós-publicação

- [ ] `GET /` abre a landing no CDN.
- [ ] `GET /api/health` no domínio Netlify responde `200` com `{"ok":true}`.
- [ ] Login no painel funciona (cookie HttpOnly chegou ao backend via proxy).
- [ ] Galeria pública lista fotos e finaliza pedido Pix de teste (QR real).
- [ ] Upload de 1 foto pelo painel.

## Atualizar a versão publicada

```bash
npm run build:netlify   # reconstrói dist/ e regenera netlify-upload/
```

Depois: arraste a pasta de novo (drag & drop) ou push no Git. O cache-bust já está no `index.html` (`?v=2.14.0`) e no service worker (`birelo-sports-v2-14-0`), então todos os clientes recebem a versão nova na primeira recarga.

## Problemas comuns

| Sintoma | Causa provável |
|---|---|
| `/api/health` → 503 | `API_ORIGIN` não configurada no site |
| `/api/health` → 502 | backend fora do ar ou HTTPS inválido em `API_ORIGIN` |
| Login redireciona mas não entra | backend com `APP_URL` apontando para outro domínio |
| Fotos não aparecem | rota `/media/*` não coberta (confira `_redirects`/função) |
