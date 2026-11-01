# Birelo Sports / FotoMatch Pro — Relatório Completo do Site

**Versão:** 2.14.0 • **Data:** 20/10/2026 • **Stack:** Node.js 22+ (ESM puro, você mesmo processa a validação), SQLite (`node:sqlite` nativo), `sharp` (dev) e `qrcode` — frontend em JS vanilla SPA, sem frameworks.

---

## 1. Visão geral

Plataforma **full-stack de fotografia esportiva** na qual o fotógrafo publica galerias de eventos (jogos, campeonatos, temporadas) e o cliente busca, favorita, seleciona e compra fotos via Pix/dinheiro, recebendo as originais sem marca d'água por link privado. Inclui painel administrativo completo, com venda de serviços, agendamento de cobertura, propostas comerciais, relatórios e auditoria.

---

## 2. Arquitetura e camadas

| Camada | Onde roda | Onde está |
|---|---|---|
| Front-end SPA | Navegador (PWA instalável) | [public/](../public) — `index.html`, `styles.css`, `js/` |
| Servidor HTTP + rotas API | Backend Node | [server.mjs](../server.mjs), [src/app.mjs](../src/app.mjs) (485 linhas, ~104 rotas) |
| Banco de dados | SQLite em `data/` | [src/db.mjs](../src/db.mjs), [migrations/](../migrations) |
| Armazenamento de fotos | Disco local ou Cloudflare R2 | [src/storage.mjs](../src/storage.mjs) (`STORAGE_DRIVER`) |
| Pix (payload EMV + CRC16) | Backend | [src/pix.mjs](../src/pix.mjs) (CPMF válido com CPF/telefone/e-mail aleatório) |
| QR Code (SVG) | Backend | [src/qr.mjs](../src/qr.mjs) (usa `qrcode` se instalada; gerador local de fallback) |
| ZIP de entrega | Backend | [src/zip.mjs](../src/zip.mjs) |
| Segurança (sessões, cookies assinados, timingSafe) | Backend | [src/security.mjs](../src/security.mjs) |
| Front público / painel | Navegador | `js/gallery.js`, `js/public-pages.js`, `js/services.js`, `js/admin.js`, `js/cv.js` |
| Deploy Netlify | CDN + função proxy | [netlify/functions/api.mjs](../netlify/functions/api.mjs), [scripts/build-netlify.mjs](../scripts/build-netlify.mjs) |
| Deploy VPS | Docker/manual | [Dockerfile](../Dockerfile), [compose.yaml](../compose.yaml), [scripts/](../scripts) |

**Arquitetura no Netlify:** front-end estático no CDN (`netlify-upload/`) + função proxy que repassa `/api/*`, `/media/*`, `/cover/*` ao backend em VPS (sem disco persistente no Netlify).

---

## 3. Funcionalidades — lado do cliente (público)

### 3.1 Descoberta e navegação
- **Landing page** com hero, estatísticas ao vivo, eventos recentes, campeonatos, temporadas, serviços em destaque, "como funciona", recursos, avaliações de clientes, CTA, FAQ e rodapé.
- **Código do evento**: campo de busca na home que abre a galeria direto pelo código curto (ex. `UNIAO25`) — via `/api/public/code/:code`.
- **Lista de eventos** com filtros combináveis (texto, esporte, time, campeonato, temporada, data) via query string em `#/eventos`.
- **Páginas de campeonato** (`#/campeonato/:id`) e **temporada** (`#/temporada/:season`).
- **Página do jogador** (`#/j/:id`) com fotos vinculadas e **QR Code compartilhável** gerado no servidor.
- **Página do time** (`#/t/:id`) com elenco, jogos e fotos do time.
- Share de favoritos por token (`#/favoritos/:token`).

### 3.2 Galeria de fotos (`#/g/:slug`)
- Grade responsiva com lazy loading de miniaturas, contagem total e paginação (offset/limit).
- **Marca d'água** sobreposta nas prévias (`watermark-overlay` no CSS + servidor via `/media/preview/:id`).
- Filtros por **texto, número de camisa, jogador, categoria, coleção** e pedido.
- **Favoritar** e **selecionar** múltiplas fotos → carrinho fixo na parte inferior.
- Quiz de "selo" / skin (chips de categorias esportivas), compra rápida no card (estilo Fotto).
- **Busca por selfie** — visão computacional **100% no navegador** (sem dependência): extrai dHash/perceptual hash da selfie da tela e compara as fotos por similaridade (Hamming), tudo em JS puro [js/cv.js](../public/js/cv.js). Index de faces construído sob demanda por evento (`/api/public/events/:slug/face-index`).
- **Lightbox** com navegação por teclado, gestos, zoom, favoritos, seleção, previsto no mobile.
- Walkthrough de "sugestão de pacote" inteligente (calcula melhor preço pela faixa de compra em `/api/ai/suggest`, que usa análise local de visão computacional se `AI_VISION_ENDPOINT` não estiver configurada).

### 3.3 Compra e pagamento
- **Pacotes com teto de R$ 10** (regra de negócio própria), "compra flexível" por faixas (ex.: 1–5 fotos = X, 6–10 = Y) e opção **"Todas as fotos"** (oferecida, nunca imposta).
- **Cupom de desconto** validado no servidor (`/api/public/coupon/:code`).
- **Pix instantâneo** com payload EMV/CRC16 real, QR SVG e "copia e cola" gerados na hora (`/api/qr.svg?text=...`).
- **Formas de pagamento:** Pix, Dinheiro (fica como "Aguardando pagamento" até confirmação da equipe) e "Combinar com fotógrafo".
- **Pedido online** com página de status (`#/pedido/:code`) e liberação de entrega após confirmação.
- **Entrega segura** (`#/entrega/:token`): originais **sem marca d'água** em alta resolução, download individual ou ZIP completo; acessível por token único com confirmação opcional por WhatsApp. Expira em 30 dias (`delivery_expires_at`).
- **Avaliação do atendimento** após entrega (resenhas com estrelas, comentário, aprovação manual do fotógrafo).
- **Canal WhatsApp** embutido em vários fluxos (status do pedido, envio de comprovante, orçamento) com URLs `wa.me` geradas client-side.
- **Referral** (`/api/public/referral/:code`) e **preorders** (`/api/public/preorders`) — captação de espera e recompenso por indicação.

### 3.4 Serviços, orçamento e agendamento (`#/servicos`, `#/orcamento`, `#/agendar`)
- Catálogo de serviços do fotógrafo com preços (ou "sob consulta"), inclusões e detalhes.
- Formulário de **orçamento征求** com dados do evento breve.
- **Agendamento de cobertura** com escolha de data/horário (checa `availability` no servidor), ingresso em `/api/public/bookings`.
- **Propostas comerciais** — link interno da proposta (`#/proposta/:code`) com decisão aceitar/recusar (status ENVIADA → ACEITA → CONTRATADA / RECUSADA / VENCIDA) e sinal de entrada (`deposit`).

### 3.5 PWA e experiência
- **PWA instalável** com manifest, ícones, service worker com cache de app-shell (`birelo-sports-v2-14-0`) — funciona off-line parcial.
- Tema dark/light com switch persistente (`fm_theme`).
- Totalmente responsivo: painel com sidebar, modo hamburger no mobile, tabelas com scroll horizontal hint.
- Micro-interações: skeletons de carregamento, reveal on scroll, toasts, topbar translúcida com blur.
- Momentos de sucesso (confirmação de pedido/entrega) com hero visual e inclui mensagens "smart-tip".

---

## 4. Funcionalidades — painel do fotógrafo

### 4.1 Autenticação e acesso
- **Bootstrap** na primeira execução: cria o primeiro usuário (proprietário), senha com **hash scrypt** (`hashPassword`/`verifyPassword`).
- Login por e-mail/senha com sessão em **cookie HttpOnly assinado HMAC** (`signValue`/`verifySigned`), validade `SESSION_DAYS` (default 14 dias).
- **Rate limiting** em login (12/5min), recuperação (8/5min), webhook Pix (60/min), funil/referral.
- **Perfis de acesso:** `proprietario` (tudo), `fotografo` (eventos, fotos, pedidos, clientes, relatórios, times, jogadores, cupons, agenda, leitura de configurações), `editor` (leitura de eventos, fotos, times, jogadores), `funcionario` (leitura de eventos + pedidos/clientes). Enforcing centralizado via `requireUser(scope)`.
- **Recuperação de senha** por token (`recovery_tokens`, expiração, uso único), com entrega por e-mail Gmail SMTP (`RECOVERY_GMAIL_*`) ou webhook (`RECOVERY_WEBHOOK_URL`) e captura de `dev_reset_url` em dev.
- **Auditoria completa** em `audit_logs` (ação, entidade, detalhes, IP no log interno) — exposta ao painel em `/api/audit`.

### 4.2 Gestão de eventos
- CRUD completo de eventos com: nome, slug, date, esporte, temporada, campeonato, times A/B, placar, capa (`cover_key`), marca d'água (texto personalizado), promoções (pacote destacado, desconto por tempo) e auto-arquivamento.
- **Checklist de publicação** inteligente (`status='ativo'`): exige capa, pacotes, fotos, marca d'água, nome e slug → bloqueia erros de publicação sem conteúdo/segurança.
- **Duplicação de evento** (`/duplicate`) — replica estrutura para próxima rodada.
- **Templates de evento** (`event_templates`) — configuração reutilizável de jogo, torneio, etc.
- Multi-times/jogadores com gerenciamento modal (logo do clube, cidade).

### 4.3 Upload e produção de fotos
- **Upload em massa** client-side com compressão WebP/JPEG gerada no navegador (thumbnails 3 tamanhos: thumb, preview com marca d'água, original).

  > Fluxo: no cliente as imagens são redimensionadas em `<canvas>` e enviadas como base64; o servidor grava via `storage.put` no driver (disco ou R2) em 3 pastas (originals/previews/thumbs).
- **Fila visual** com progresso e taxa de entrega, aviso a cada 25 uploads (colaboração).
- **Detecção de duplicadas por hash perceptual** no servidor (`perceptual_hash` + resposta `duplicate_of`).
- **Edição avançada em lote** (`/photos/batch`): categoria, jogador, camisa, times, tags, ocultar, destacar, ordenar, excluir.
- **IA local (visão computacional no servidor)** `/api/ai/suggest` + `/api/ai/apply`: agrupamento por similaridade (dHash, nitidez, luminosidade) para sugerir/renomear categorias automaticamente — usa provedor externo (`AI_VISION_ENDPOINT`) se configurado.
- Métricas por foto (views, favorites, purchases) incrementadas no público (`/api/public/photos/:id/metric`).

### 4.4 Venda e pós-venda
- **Pacotes de preços** com promoção (selo "Mais escolhido", preço antigo, validade) e **compra flexível com faixas de quantidade**.
- **Pedidos**: visual completo com filtro por evento, status de entrega, recibo PDF (`simplePdf` gerado no servidor), **CSV/Excel/PDF** para exportação.
- Confirmar pagamento (inclusive envio de comprovante por Pix/WhatsApp do cliente), entregar (gera `delivery_url`), revogar, reembolsar.
- **WhatsApp do cliente nos fluxos** com mensagens prontas.
- **Clientes CRM**: histórico de compras e gasto acumulado, recompenso de indicação (`ref_code`) e cupom post-compra.
- **Cupons** CRUD com regras de percentual/valor fixo.
- **Notificações internas** do painel (novos pedidos, uploads, entregas) com badge-dot no topbar.

### 4.5 Relatórios e inteligência
- Dashboard com **KPIs**: vendas de hoje/mês, pedidos, entregas pendentes, avaliações recentes, upload em fila.
- **Gráfico de linha** de vendas diárias, funil de visitantes (visits → seleção → pedido), ranking de eventos, buscaefetuar buscas sem resultado (`zero-searches`).
- **Exportação** CSV/Excel/PDF de todos os pedidos.
- **Funil público** (`/api/public/funnel`) para medir a jornada do cliente.
- Leitura de **visitas por origem** (UTM) e busca interna logada.

### 4.6 Configurações e produção
- Identidade (nome, logo, cidade, WhatsApp, Instagram, textos do hero/CTA/privacidade, tema).
- **Pix key validada** (CPF/tel/e-mail aleat.) na configuração e webhook Pix com segredo compartilhado.
- **Recuperação de acesso** (Gmail ou webhook).
- **Modo de armazenamento** com indicação do driver e limpeza de órfãos (`/api/maintenance/cleanup` com lista de referências atuais).
- `readiness` do sistema (`/api/system/readiness`) — config segura para produção.
- **Backup/restore** do banco (scripts dedicados `npm run backup` / `restore`).

---

## 5. API — resumo das rotas (104 pontos de entrada)

### Pública (sem login)
`/api/meta`, `/api/public/profile`, `/api/public/services`, `/api/public/events` (+`/:slug` via código), `/api/public/code/:code`, `/api/public/championships/:id`, `/api/public/seasons/:season`, `/api/public/teams/:id`, `/api/public/players/:id`, `/api/public/favorites/:token`, `/api/public/coupon/:code`, `/api/public/orders/:code` (+`/access`, `/metrics`), `/api/public/delivery/:token` (+`/zip`, `/photo/:photoId`), `/api/public/proposals/:code` (+`/decision`), `/api/public/reviews`, `/api/public/availability`, `/api/public/bookings`, `/api/public/preorders`, `/api/public/funnel`, `/api/public/referral/:code`, `/api/public/photos/:id/metric`, `/api/qr.svg`, `/media/*`, `/cover/*`.

### Autenticação e contas
`/api/auth/bootstrap`, `/login`, `/logout`, `/me`, `/recover`, `/reset`.

### Painel (requer sessão + escopo)
Eventos (CRUD + `cover`, `status`, `duplicate`, `packages`, `photos` (+`batch`), `production`),
pacotes (`/api/packages/:id`),
fotos (`/api/photos/:id`),
times/jogadores (CRUD),
campeonatos, templates, clientes, cupons, pedidos (+`receipt`, `files`, `status`),
serviços, propostas (+`deposit`), reservas (`/api/bookings` + status),
relatórios (`/api/reports`, `/zero-searches`, `/export`),
funil, auditoria, usuários (`/api/users`, admin), configurações (+recovery-gmail), armazenamento, manutenção (`/cleanup`), leitura para IA (`/api/ai/suggest`, `/api/ai/apply`),иметrica (`/api/availability`), webhooks Pix, readiness, meta.

---

## 6. Modelo de dados (SQLite — 23 tabelas + índices)

`users`, `sessions`, `recovery_tokens`, `settings`, `teams`, `championships`, `players`, `events`, `packages`, `photos`, `coupons`, `clients`, `orders`, `order_items`, `notifications`, `reviews`, `visits`, `favorite_shares`, `preorders`, `audit_logs`, `event_templates`, `maintenance_runs`, `proposals`.

**Índices:** fotos por evento, pedidos por evento/data, visitas por evento, auditoria por data.
**Colunas pós-v2:** `photo_number`, `purchase_counted`, `client_spend_counted`, `delivery_expires_at` (expiração da entrega), `auto_archive`, `promotion_json`, `ref_code`.

---

## 7. Segurança

- Senhas com **scrypt + salt aleatório**; nunca trafegadas em claro.
- Sessões como **cookie HttpOnly assinado HMAC** (não forjável sem APP_SECRET).
- **CSRF por Same-OriginGuard** (validação de origem nas mutações) e `X-Event-Password` para galerias protegidas.
- **Rate limits** nas superfícies sensíveis (login, recovery, pix webhook, funnel, referral).
- **Webhook Pix autenticado** com `X-Webhook-Secret` compartilhado + rate limit.
- Tokens de entrega **únicos e opacos** (32 bytes base64url), com expiração.
- Auditoria de escritas em `audit_logs` e proteção contra path traversal no static server (trava de travessia em [src/http.mjs](../src/http.mjs)).
- ETag/304 no estático, `Cache-Control: no-cache` para HTML/JS, `no-store` na API.
- Uploads validados por MIME (JPEG/PNG/WebP/AVIF) e tamanho (`MAX_JSON_MB`).

---

## 8. Desempenho

- SQLite embutido (sem rede) → latência mínima por consulta; índices cobrem as rotas principais.
- Front otimizado: lazy loading nos grids, `object-fit`, thumbnails de 3 tamanhos, service worker cacheando shell + logo (`immutable` p/ assets), srcset da logo (HD/4K), CSS único mínimo (variáveis consolidadas, sem blocos duplicados).
- Sem framework JS → payload de JS de ~100 KB descompactado total.
- Compressão de imagens no cliente (não ocupa CPU do servidor no upload).
- Estático com ETag/304 (não rebaixa HTML/JS sem mudança).

---

## 9. Testes e qualidade

- **59 testes e2e de aceitação** [tests/e2e.mjs](../tests/e2e.mjs) — cobrem autenticação, eventos, upload, pacotes, pedidos Pix/dinheiro, entrega pós-pagamento, revogação, propostas, cupons, relatórios, limpeza e liberação seletiva por item pago.
- **Testes de UI** por contrato (`ui-contract`, `ui-smoke`, `ui-services`, `ui-proposals`) — smoke + services + proposta.
- **Validação de produção** (`npm run check:production`) — checa env/segurança/requisitos antes do deploy.
- Sintaxe garantida em 33 arquivos JS a cada `npm run build` (`scripts/check.mjs`).

---

## 10. Deploy e operação

### Local (Windows)
`INSTALAR.bat` → `npm install`; `ABRIR_LOCAL.bat` → abre com IP da rede + copia link WhatsApp.

### VPS / Docker
`Dockerfile` + `compose.yaml` (instala, builda e sobe com volume para `data/` e `uploads/`); `deploy.sh` e `scripts/` de backup/restore; docs em [docs/DEPLOY_PRODUCAO.md](../docs/DEPLOY_PRODUCAO.md) e [docs/DEPLOY_VPS_LINUX.md](../docs/DEPLOY_VPS_LINUX.md).

### Netlify
Pasta `netlify-upload/` (drag & drop) ou Git CI — proxy para backend próprio. Docs em [docs/DEPLOY_NETLIFY_UPLOAD.md](../docs/DEPLOY_NETLIFY_UPLOAD.md).

### Pacotes entregues
- `fotomatchpro-v2.13.1.zip` — full-stack (3 MB/85 arquivos) para VPS/hospedagem própria.
- `birelo-sports-netlify-v2.14.0.zip` — front para Netlify (2,84 MB/22 arquivos).

---

## 11. Estado atual (v2.14.0)

**Recém-implementado (esta versão):**
- Identidade visual atualizada: nova logo **BS Birelo Sports** em todas as telas (boot, sidebar, rodapé, auth, lightbox), variantes HD/4K/favicon/apple-touch, srcset, `og:image` e `twitter:card` para compartilhamento bonito.
- Título da aba dinâmico por rota (`Eventos — Birelo Sports`, etc.).
- CSS consolidado (variáveis duplicadas removidas), cache-bust global (`?v=2.14.0`, SW `birelo-sports-v2-14-0`).
- Pacote Netlify autocontido com proxy, `_redirects` e `_headers`.

**Funcional, testado e estável:** todo o fluxo de venda (galeria → seleção → pacote/cupom → Pix → entrega), painel completo, PWA, propostas, relatórios, busca por selfie, upload em massa com dedupe, multi-perfil de acesso.

**Limitações conhecidas:**
- O Netlify não executa SQLite/upload persistente — sempre precisa de backend em VPS/host próprio (proxy).
- `AI_VISION_ENDPOINT` externo é opcional; sem ele, usa análise local embutida (heurística de pixels, sem modelo de ML).
- Limite do plano do Netlify para upload grande via proxy (aumenta `MAX_JSON_MB`).

---

## 12. Sugestões de próximos passos

1. **Fila de geração de ZIP em background** para entregas com centenas de fotos (hoje é síncrono na rota).
2. **Notificação por push/e-mail** para o cliente quando pagamento for confirmado.
3. **Galeria virtualizada** (windowing) para eventos com 5.000+ fotos.
4. **Painel offline-first** (cache de leitura no SW) para conferir vendas sem internet no campo.
5. **Prova d'água configurável por evento com posição/opacity** (hoje é texto central rotacionado).
6. **Testes de regressão visual** (screenshot diff) nas telas principais.
7. **Multi-idioma** (pt-BR hoje; en/es abre mercado internacional).
