# FotoMatch Pro — RELATÓRIO COMPLETO DO PROJETO

**Versão:** 2.12.0 (V2.10.0 Propostas + V6.0 Módulo 1 pipeline de produção + V6.1 auditoria completa) · **Data:** 19/10/2026 · **Stack:** Node.js 22+ (ESM puro, SQLite via `node:sqlite`), frontend sem framework (módulos ES), PWA
**Entrada:** `server.mjs` → `src/app.mjs` (roteador HTTP) · **Porta padrão:** 5173 · **Storage:** local (`data/` + `uploads/`) ou Cloudflare R2

---

## 1. VISÃO GERAL

Plataforma full-stack de fotografia esportiva (identidade Birelo Sports / FotoMatch Pro):

- **Lado público:** landing premium, eventos, galerias, serviços, orçamento, agendamento, entrega segura de fotos.
- **Lado admin (16 abas):** Dashboard, Eventos, Serviços & Agenda, **Propostas (CRM)**, Pedidos, Clientes, Times, Jogadores, Campeonatos, Relatórios, Cupons, Armazenamento, Notificações, Histórico (auditoria), Configurações, Equipe (usuários).
- **Sem framework front-end:** módulos ES, zero dependência em runtime do cliente (menos de 2 MB de JS/CSS no total).
- **Dependências backend:** nenhuma em runtime (tudo `node:` builtin). `sharp` e `nodemailer` são opcionais (dev / e-mail).

---

## 2. ESTRUTURA DE PASTAS

```
├─ server.mjs            # entrypoint HTTP
├─ src/
│  ├─ app.mjs            # roteador de ~90 rotas API + estáticos (449 linhas)
│  ├─ config.mjs         # configurações (.env) e checagens de produção
│  ├─ db.mjs             # SQLite node:sqlite, migrations idempotentes, seeds
│  ├─ http.mjs           # bodyJson/sendJson/routeMatch/staticFile
│  ├─ security.mjs       # hash de senha (scrypt), cookies assinados, sessões
│  ├─ storage.mjs        # driver local + Cloudflare R2
│  ├─ pix.mjs / qr.mjs   # Pix BR Code (EMV) + QR Code em SVG
│  ├─ report.mjs         # PDF/XLSX/CSV simples
│  └─ zip.mjs            # streaming ZIP
├─ public/               # frontend (SPA hash-router)
│  ├─ index.html / styles.css (383 linhas, tema premium)
│  ├─ js/app.js          # router público (#/...)
│  ├─ js/public-pages.js # landing, eventos, serviços-agenda-orçamento, reset
│  ├─ js/gallery.js      # galeria de evento (seleção, favoritos, checkout)
│  ├─ js/admin.js        # painel administrativo (16 abas, com Propostas)
│  ├─ js/services.js     # catálogo + agendamento + orçamento (público)
│  ├─ js/cv.js           # verifica facial local (selfie) — no navegador
│  ├─ js/api.js / components.js
│  └─ assets/            # logo.png, logo-hd.png (1420px), logo-4k.png (3840px), ícones PWA
├─ migrations/           # SQL de upgrade p/ instalações antigas
├─ tests/                # e2e.mjs, ui-contract.mjs, ui-smoke.mjs, ui-services.mjs
├─ scripts/              # build.mjs (dist/), check.mjs, production-check.mjs
├─ docs/                 # este relatório + PROMETRE/ACEITACAO/etc.
├─ Dockerfile, compose.yaml, *.bat, deploy.sh
└─ data/ (SQLite) + uploads/ (fotos)
```

---

## 3. ROTAS DA API (completo)

**Sistema/Auth:**
- `GET /api/health` · `GET /api/meta`
- `POST /api/auth/bootstrap` (1º admin) · `POST /api/auth/login` · `POST /api/auth/logout` · `GET /api/auth/me`
- `POST /api/auth/recover` (Gmail/webhook) · `POST /api/auth/reset`

**Admin (protegidas por role):**
- `GET/PUT /api/settings`, `POST /api/settings/recovery-gmail`, `GET /api/system/readiness`, `GET /api/storage`, `POST /api/maintenance/cleanup`
- `GET /api/dashboard`, `GET /api/audit`, `GET /api/notifications`, `POST /api/notifications/read`
- `GET/POST /api/templates`, `DELETE /api/templates/:id`
- `GET/POST /api/users`, `PUT/DELETE /api/users/:id`
- `GET/POST /api/events`, `GET/PUT/DELETE /api/events/:id`, `POST /api/events/:id/status`, `POST /api/events/:id/duplicate`
- `GET/POST /api/events/:id/packages`, `PUT/DELETE /api/packages/:id`
- `POST /api/events/:id/photos` (upload base64 em 3 tamanhos), `PUT/DELETE /api/photos/:id`, `POST /api/events/:id/photos/batch`, `POST /api/events/:id/cover`
- `GET/POST/PUT/DELETE /api/teams*`, `/api/players*`, `GET/POST /api/championships`
- `GET/POST/PUT/DELETE /api/coupons*`
- `GET /api/orders`, `POST /api/orders/:id/status`, `GET /api/orders/:id/files`
- `GET /api/clients`, `GET /api/clients/:id`
- `GET /api/reports`, `GET /api/reports/export` (CSV/PDF/XLSX)
- Serviços & Agenda: `GET/POST /api/services`, `PUT/DELETE /api/services/:id`, `GET /api/bookings`, `POST /api/bookings/:id/status`, `PUT /api/bookings/:id` (reagendar), `GET /api/availability`, `POST /api/availability` (bloqueios)
- IA: `POST /api/ai/suggest`, `POST /api/ai/apply` (vision opcional)
- Recibo: `GET /api/orders/:id/receipt` (PDF com status e observação de reembolso)
- CRM: `GET/POST /api/proposals`, `PUT/DELETE /api/proposals/:id`, `POST /api/proposals/:id/deposit` (sinal pago/bloqueado antes da aceitação)

**Públicas:**
- `GET /api/public/events`, `/api/public/code/:code`, `/api/public/championships/:id`, `/api/public/seasons/:season`
- `GET /api/public/events/:slug` (galeria + pacotes), `/api/public/events/:slug/face-index` (assinaturas para selfie)
- `GET /api/public/players/:id`, `/api/public/teams/:id`
- `GET /api/public/profile`, `GET /api/public/services`, `GET /api/public/availability`
- `POST /api/public/bookings` (agendamento ou orçamento; conflito horário → 409)
- `POST /api/public/orders` (checkout), `GET /api/public/orders/:code`, `POST /api/public/orders/:code/access`
- `POST /api/public/coupon/:code` (validação)
- `GET /api/public/delivery/:token`, `GET /api/public/delivery/:token/zip` (entrega após pagamento)
- `POST /api/public/favorites` (compartilhar), `GET /api/public/favorites/:token`
- `POST /api/public/reviews` (avaliação), `POST /api/public/preorders`
- `GET /api/public/photos/:id/metric` (views/favoritos)
- `GET /api/public/referral/:code` (valida código de indicação `INDxxxxxx`)
- `GET /api/public/proposals/:code`, `POST /api/public/proposals/:code/decision` (aceitar/recusar com bloqueio duplo → 409)
- `POST /api/webhooks/pix` (confirmação externa, `x-webhook-secret`)

**Cobertura de imagem:** `/cover/:eventId`, `/photo/:kind/:id` (original/preview/thumb), protegidas e com watermark na preview (perceptual_hash e marca d'água no lado do render).

---

## 4. BANCO DE DADOS (SQLite)

Tabelas principais: `users, sessions, events, packages, photos, orders, order_items, clients (com ref_code de indicação), teams, players, championships, preorders, reviews, coupons, visits, notifications, audit_logs, event_templates, maintenance_runs, services, bookings, availability_blocks, proposals (CRM: propostas + sinal), recovery_tokens, settings`.

Migrations idempotentes no boot (`db.mjs`): colunas extras em `photos/orders/events` (photo_number, purchase_counted, delivery_expires_at, auto_archive, promotion_json …) e tabelas novas (`audit_logs`, `event_templates`, `maintenance_runs`, `services`, `bookings`, `availability_blocks`).

Seeds: 5 templates de eventos (futebol, futsal, aniversário, formatura, ensaio) e 4 serviços padrão (cobertura esportiva, vídeo/aftermovie, ensaio, eventos sociais) com preço a combinar.

---

## 5. FRONTEND — TELAS

**Públicas (hash router):**
- `#/` — landing (pills, hero com logo HD/4K via `srcset`, code-box de evento, ações, stats, eventos, campeonatos, temporadas, serviços em destaque, como funciona, features, avaliações, privacidade, CTA, FAQ, footer).
- `#/eventos` — lista com filtros (esporte, time, campeonato, temporada, data).
- `#/campeonato/:id`, `#/temporada/:season` — agregadores.
- `#/g/:slug` — galeria: hero do evento, pacotes (upgrade automático ao melhor custo-benefício), busca por número da camisa, jogador, categoria, favoritos, seleção e carrinho (bottom-cart), lightbox com zoom/pinch, compartilhar favoritos, busca por **selfie** (cv.js no navegador), pré-venda de jogador.
- `#/checkout` — formulário + cupom + resumo premium + Pix (QR + copia-e-cola).
- `#/pedido/:code` — status do pedido + troca de método; `#/entrega/:token` — download individual ou ZIP (protegido por assinatura HMAC e só liberado após pagamento).
- `#/servicos`, `#/agendar?service=`, `#/orcamento?service=` — catálogo, agendamento com slot picker de horários (livre/ocupado/indisponível), orçamento; sucesso via WhatsApp pré-preenchido.
- `#/proposta/:code` — proposta comercial pública (sem login): itens, total, sinal, validade e decisão única de aceitar/recusar com mensagem; estados ENVIADA/ACEITA/CONTRATADA/RECUSADA/VENCIDA bem apresentados.
- `#/login`, `#/reset`, `#/sobre`, `#/contato`, `#/termos`.

**Admin (16 abas):** Dashboard (métricas reais + gráficos), Eventos (criar/editar/duplicar/status com checklist publicação, capa, marca d'água, promo, pacotes, fotos grid, upload múltiplo em fila com progresso/velocidade), Serviços & Agenda (CRUD de serviços, solicitações PENDENTE→CONFIRMADO/CANCELADO/CONCLUIDO com validação de conflito, bloqueios de agenda), **Propostas (CRM)**: resumo do funil (enviadas/valor ativo/sinais pendentes-recebidos), filtros por status, lista com estado do sinal, criação/edição com itens, sinal e validade, registro/remoção de sinal na interface (o servidor continua recusando sinal antes do aceite), link público de decisão e compartilhamento por WhatsApp, Pedidos (filtros, status, entrega), Clientes, Catálogo (Times/Jogadores/Campeonatos), Relatórios (por evento/mês/cupom/origem + export CSV/PDF/XLSX), Cupons, Armazenamento (uso + limpeza de órfãos), Notificações, Histórico (auditoria), Configurações (identidade, logo, textos da landing agora editáveis: hero, destaque, CTA, Pix, Gmail de recuperação, prontidão de produção), Equipe (roles proprietário/administrador/fotografo/editor/funcionario).

---

## 6. SEGURANÇA

- Senha: `scrypt` com salt; cookies de sessão assinados (HMAC) com `APP_SECRET`; rate limit login (12/5min), recuperação (8/5min) e bookings públicos (20/5min).
- Sessões revogadas em reset; audit_logs para ações de admin; `sameOriginGuard` para mutações (CORS de origem).
- XSS: `esc()` em toda interpolação de HTML; JSON limitado por `MAX_JSON_MB`; arquivos só por storage driver (sem path traversal).
- QRs e tokens de entrega e de "acesso a pedido" assinados com HMAC; Pix webhook protegido por header `x-webhook-secret`.
- RLS não aplicável (não é Supabase); fotos privadas via marca d'água + entrega por token válido apenas pós-pagamento.

---

## 7. TESTES (todos passando — executados em 16/10/2026, versão 2.10.0)

| Suite | Arquivo | Resultado |
|---|---|---|
| Aceitação (API/E2E) | `tests/e2e.mjs` | **46/46** ✓ (F1–F7 + V6 M1: pipeline em lote, estado inválido 400, relatório/manifesto CSV e 403 por escopo) |
| Contrato de UI | `tests/ui-contract.mjs` | **53 recursos** ✓ (Propostas/decisão/sinal + Pipeline de produção/manifesto/estados) |
| Smoke visual (Chromium/Edge) | `tests/ui-smoke.mjs` | login/menu/criar evento/checkout ✓ |
| Propostas visual (novo em 2.10.0) | `tests/ui-proposals.mjs` | **8 passos** ✓ (aba no painel, criação/edição pela interface, sinal pós-aceite, página pública `#/proposta/:code` com aceite gravado, decisão dupla → 409, sinal pré-aceite → 400) |
| Serviços & Agenda visual | `tests/ui-services.mjs` | **11/11** ✓ (inclui conflito 409, bloqueio, CRUD admin) |
| Sintaxe | `npm run check` | 30 arquivos OK |
| Inventário V6.0 | `docs/V6_INVENTARIO_250.md` | 250 itens classificados contra o código real (8 MC/MV, 71 JEV, 67 P, 2 B, 102 NI) |
| Build | `npm run build` | dist/ OK |
| ZIP extraído em diretório limpo | `check + e2e + contract + build` | **43/43 + 45 recursos + build OK** ✓ |

Como rodar: `npm test`, `npm run test:contract`, `npm run test:ui`, `npm run test:services`, `npm run test:proposals` (os visuais precisam `CHROMIUM_PATH` apontando para Edge/Chrome no Windows: `CHROMIUM_PATH="C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" npm run test:ui`), `npm run check`, `npm run build`.

**Testes não executados neste ambiente:** pagamento real via gateway Pix (não há credenciais de gateway — confirmação manual e webhook com segredo próprio são testados); envio real de e-mail de recuperação (webhook/Gmail não configurados — o fluxo de token é testado com `dev_reset_url`); upload para Cloudflare R2 (sem credenciais — driver local é o testado).

---

## 8. RESUMO DAS ALTERAÇÕES (Fases 1–7 do plano V3.0)

**Fase 1 — Segurança e confiabilidade:**
- Headers de segurança globais (CSP, X-Frame-Options, nosniff, Referrer-Policy, HSTS em HTTPS, Permissions-Policy).
- Webhook Pix com validação de valor (tolerância 1¢ → 409) e idempotência por referência (duplicado não replica efeitos).
- Escopo por atribuição de evento (fotógrafo/editor/funcionário só acessam eventos atribuídos, com 403 no servidor).
- Backup automático (`scripts/backup.mjs` com `VACUUM INTO`, retenção `BACKUP_KEEP`) + restauração (`scripts/restore.mjs`, `--overwrite` com confirmação) e testes E2E.
- Logs estruturados JSON (`src/log.mjs`, eventos `pix_paid`, `order_refunded`, `request_error`) e alerta de espaço em disco no readiness.
- Bug corrigido: página pública `/​#/servicos` quebrava com catálogo populado (`renderServices` escrevia em `#svc-empty-wa` inexistente).

**Fase 2 — Fila de upload:** retry seletivo por item (botão ↻ por foto com erro/duplicata), contagem de duplicatas na barra de progresso, limpeza inclui duplicatas.

**Fase 3 — Reembolso:** cancelar pedido pago marca `reembolsado`, revoga a entrega (link assinado → 403), desfaz contadores de fotos/clientes; recibo em PDF por pedido (`Recibo ↓`).

**Fase 5 — IA/consentimento:** `docs/IA_E_CONSENTIMENTO.md` (governança de IA, consentimento facial obrigatório, privacidade/LGPD).

**Fase 6 — CRM:** tabela `proposals` com propostas (itens, validade, status ENVIADA→ACEITA/RECUSADA→CONTRATADA) e **sinal** (pagamento bloqueado antes da aceitação; registro manual com método). **v2.10.0:** aba **Propostas** no painel (resumo do funil, filtros por status, CRUD completo pela interface, registro/remoção do sinal pós-aceite) + página pública `#/proposta/:code` para o cliente visualizar a proposta e decidir (aceitar/recusar com mensagem, decisão única → 409) — fechando o ciclo ponta a ponta. Coberto por novo teste visual `tests/ui-proposals.mjs` (`npm run test:proposals`).

**Fase 7 — Marketing:** código de indicação `INDxxxxxx` por cliente, endpoint público de validação, pré-preenchimento do cupom no checkout via `/#/g/slug?ind=INDxxxxxx`, rastreio de `utm_source` na origem e relatório de campanhas (visitas/pedidos/vendas por canal).

**Identidade visual:** base escura com acentos azul elétrico mantida e polida (tema claro alternativo), PWA, acessibilidade (focus-visible, prefers-reduced-motion).

---

## 9. NÍVEL DE PRONTIDÃO / LIMITAÇÕES

**Pronto e robusto:**
- Cadastro e login com roles; eventos/pacotes/fotos/upload; pedido/Pix/entrega; serviços, agenda com conflito; cupons; relatórios; PWA offline via `sw.js`; auditoria; recuperação de acesso (Gmail/webhook).
- **Propostas (CRM) completo em 2.10.0:** painel (16 abas) + página pública de decisão, com a regra do sinal preservada no servidor e testes visuais dedicados.

**Limitações conhecidas (não bloqueiam):**
- Busca por selfie usa similaridade local no navegador e não roda em iPhone antigos (`cv.js`); asset de IA externa opcional.
- E-mail de recuperação não configurado por padrão (`RECOVERY_WEBHOOK_URL` vazio).
- R2 não configurado — storage local funciona, mas volumes Docker são obrigatórios em produção; fotos já existentes não migram automaticamente para R2 (uploads novos sim).
- Textos fixos "Como funciona"/FAQ na landing (a lista completa é editável: hero, destaque, CTA).
- Sem recuperação por SMS/telefone; sem i18n.
- Cupom de indicação é criado manualmente no painel com o código `INDxxxxxx` do cliente (o link já pré-aplica; não há geração automática de cupom).

---

## 10. COMO RODAR

```bash
# desenvolvimento
npm run dev                  # http://127.0.0.1:5173
# testes
npm run check && npm test
npm run test:ui              # com CHROMIUM_PATH
# produção
npm run build && npm run check:production
# docker
docker compose up -d --build
```

`.env` mínimo para produção: `APP_URL`, `APP_SECRET` (32+ chars), `STORAGE_DRIVER=local` (com volume) ou `r2` + credenciais, `PIX_WEBHOOK_SECRET`, `RECOVERY_WEBHOOK_URL` (opcional).

Backup/restauração: `npm run backup` / `npm run restore -- <arquivo> [--overwrite]`.

---

## 12. VPS, BACKUP, ROLLBACK E CUSTOS

Procedimentos completos (systemd, Nginx/HTTPS, cron de backup, rollback com restauração, variáveis de ambiente e estimativa de custos) em **`docs/PRODUCAO_V3.md`**. Resumo:

- **Execução Windows:** Node 22+ → `INSTALAR.bat` → `ABRIR_LOCAL.bat`; testes com `TESTAR.bat`.
- **VPS Linux:** `node scripts/production-check.mjs` → systemd/Nginx+HTTPS ou `docker compose up -d --build`.
- **Backup diário:** cron com `node scripts/backup.mjs` (retenção 7, levar cópias off-site).
- **Rollback:** backup → atualizar → se falhar, `restore.mjs --overwrite` + reimplantar versão anterior do código.
- **Custos recorrentes:** VPS ~US$ 5–12/mês + domínio ~R$ 40/ano (HTTPS grátis com Let's Encrypt); R2 ~R$ 0,02/GB/mês acima de 10 GB; SQLite/nó local e IA local são grátis; gateway Pix automático e e-mail externo são opcionais.
- **Perfil mínimo viável: ~R$ 35–70/mês.**

---

## 13. ENTREGA E PACOTE

- **Código-fonte completo** no projeto (`server.mjs`, `src/`, `public/`, `migrations/`, `scripts/`, `tests/`, `docs/`).
- **Pacote funcional:** `fotomatchpro-v2.12.0.zip` (na raiz do projeto, ~1,6 MB). Verificado extraído em diretório limpo: sintaxe OK, npm install OK (34 pacotes), **e2e 52/52**, contrato OK (53 recursos), build OK, `npm audit` com 0 vulnerabilidades. Não contém `.env` real, segredos, `node_modules`, `data/` nem `uploads/`.
- **Exemplos de ambiente:** `.env.example`, `.env.production.example` (apenas placeholders).
- **Migrações:** `migrations/001_init.sql` + `002_v2_production.sql` (referência; aplicação aplica idempotentemente no boot).
- **Docs:** `README.md` (Windows), `docs/DEPLOY_PRODUCAO.md` (VPS/Docker), `docs/PRODUCAO_V3.md` (backup/rollback/custos), `docs/IA_E_CONSENTIMENTO.md`, `docs/ACEITACAO.md`, `docs/RELATORIO_COMPLETO.md` (este).

---

## 14. PENDÊNCIAS NÃO RESOLVIDAS

1. Confirmação automática Pix depende de gateway de terceiros (não há credenciais neste ambiente; fluxo manual + webhook com segredo próprio estão funcionando e testados).
2. E-mail real de recuperação depende de `RECOVERY_WEBHOOK_URL`/SMTP configurados.
3. R2 exige credenciais Cloudflare (driver implementado e compatível; storage local é o testado).
4. Interface visual em celular/tablet revisada via breakpoints e testes headless, mas não em dispositivo físico neste ambiente.

---

## 15. REGISTRO DA SESSÃO V5.1 (16/10/2026)

- **Linha de base confirmada antes de qualquer mudança:** `check` 29 arquivos e `npm test` **43/43** executados e verdes.
- **Implementado:** aba **Propostas** no painel (16 abas; [public/js/admin.js](../public/js/admin.js)) e página pública de decisão `#/proposta/:code` ([public/js/public-pages.js](../public/js/public-pages.js), rota em [public/js/app.js](../public/js/app.js)) — as duas partes da regressão declarada como pendência no relatório 2.9.1.
- **Corrigidos no caminho:** nenhum regressão de segurança ou comportamento foi alterada; regra de sinal bloqueado pré-aceite permanece no servidor e foi reassertada em teste.
- **Testes adicionados:** `tests/ui-proposals.mjs` + script `npm run test:proposals`; contrato de UI ampliado para **45 recursos**.
- **Estado final da suíte:** check 30 arquivos ✓ · e2e 43/43 ✓ · contrato 45 recursos ✓ · `test:ui` ✓ · `test:services` 11/11 ✓ · `test:proposals` ✓ · build ✓ (todos executados nesta máquina após as mudanças).

---

## 16. REGISTRO V6.0 — PRIMEIRA ENTREGA (16/10/2026)

**Diagnóstico antes de implementar:** linha de base executada de novo (v2.10.0: 43/43, 30 arquivos). Propostas confirmadas concluídas no código. Os 250 itens foram comparados 1 a 1 com o código real e classificados em [V6_INVENTARIO_250.md](../docs/V6_INVENTARIO_250.md).

**Primeira entrega implementada — Módulo 1 (itens 1–10) no recorte real:**
- **Dados:** migração idempotente com `production_status/production_updated_at/production_note` em `photos` ([src/db.mjs](../src/db.mjs)).
- **API:** `POST /api/events/:id/photos/batch{action:'production'}` (estado validado, 400 se inválido, escopo por atribuição com 403); `PUT /api/photos/:id` aceita `production_status`+`production_note`; `GET /api/events/:id/production` entrega relatório de produtividade + manifesto (JSON) e `?format=csv` exporta manifesto auditado ([src/app.mjs](../src/app.mjs)).
- **Painel ([public/js/admin.js](../public/js/admin.js)):** barra de pipeline com totais por estado e filtros, pill de estado e seletor rápido por foto, atalhos de teclado 1–6 para o lote selecionado (0 limpa), botão de manifesto CSV. Sem alteração de galerias públicas ou regras financeiras.
- **Testes:** 3 testes e2e novos (lote persiste, inválido→400, relatório+CSV, 403 fora do escopo) — e2e agora **46/46**; contrato de UI ampliado para **53 recursos**. Suíte completa executada verde nesta máquina (check, e2e, contrato, test:ui, test:services, test:proposals, build).
- **Não prometido:** nenhuma métrica financeira estimada como lucro; nenhum recurso dependente de terceiros foi simulado como pronto (Módulos 14–19, portal organizador, contratos, produtos físicos, vídeo completo seguem **NI/B** no inventário, declaradamente).

---

## 11. LOGIN DE TESTE

**URL:** `http://127.0.0.1:5173/#/login` · **E-mail:** `admin@fotomatch.local` · **Senha:** `Teste@1234` (proprietário). Criado no banco local (`data/fotomatch.sqlite`); em outra instalação, use o endpoint `POST /api/auth/bootstrap` ou crie de forma equivalente.


## 15. ENTREGA V6.1 — AUDITORIA E CORREÇÕES (18/10/2026)
Auditoria funcional completa em instância isolada (banco e uploads em diretório limpo, dados reais intocados): **70+ verificações PASS** cobrindo bootstrap, login/permissões, evento+pacotes+fotos+duplicadas, publicação, galeria pública, face-index, favoritos por token, cupom, pedido Pix com payload real e QR, download/ZIP da entrega, recusa de original sem login, reembolso revogando entrega, propostas (criar→aceitar→sinal), agenda (disponibilidade, reserva, conflito 409, bloqueios), serviços, IA local, relatórios/auditoria/limpeza/notificações.
**Defeitos reais corrigidos e testados:** (1) QR Code do Pix não era gerável para payload EMV real (máx. 78 bytes no gerador v4-L) — reimplementado com a biblioteca `qrcode` 1.5.4 (dependência de runtime, fallback local) + 2 testes e2e; (2) `GET /api/reports/export` retornando 500 por `csvSafe` ausente — corrigido e validado.
**Aperfeiçoamentos concluídos (V6.1):** diagnóstico de buscas sem resultado (40), funil de carrinho por etapa (60/192), visão operacional da agenda (100), dias aguardando resposta em propostas (107), taxa de recompra (197) e tempo médio pedido→pagamento (198, coluna `paid_at`). Suíte: **52/52 e2e**, contrato 53 recursos, UI/serviços/propostas via Edge, ZIP v2.12.0 validado em diretório limpo com `npm install`.

## 16. ENTREGA V2.14 — ÁREA DE OPERAÇÕES (20/10/2026)
**Escopo:** transformar as rotas de operação já existentes no backend (fila, notas, filtros salvos, timeline, atalhos) em área visível do painel, conforme o lote "Operações" das ideias do documento 2.000.
**Adições de interface:** (1) menu **Operações** no painel com fila de trabalho adaptativa (reordena por prazo/impacto/esforço/recente, score prioriza atrasados, concluir/editar/excluir, filtro em aberto/concluídos); (2) resumo executivo automático; (3) saúde operacional (pedidos aguardando, entregas vencidas, itens na fila, lista de atrasados); (4) painel de exceções (fotos com camisa sem jogador, pedidos sem itens, eventos ativos sem capa/pacotes); (5) aba **Registro & notas** no editor de evento (linha do tempo tipada + notas internas fixáveis, visíveis só para a equipe); (6) **filtros salvos** na página de Pedidos (salvar/restaurar combinações por usuário).
**Defeitos reais corrigidos e testados:** (1) `GET /api/work-items/sort/:criterion` retornava 500 — SQL de ordenação por prazo com aspas mal escapadas (`unrecognized token`); (2) score da fila ordenava ascendente, mandando atrasados para o fim; (3) `GET /api/health-operational` retornava 500 — placeholder `?` injetado por `.replace` que nunca casava, gerando bind de parâmetro órfão.
**Verificação:** `npm run check` (33 arquivos) OK · `npm test` **64/64** (5 testes novos OP: fila/ ordenação/ PATCH / DELETE, notas+timeline com validação, filtros salvos, atalhos, saúde+exceções+resumo) · `npm run test:contract` 63 recursos OK · `npm run build` OK · árvore `release/` sincronizada e com sintaxe OK. Smoke visual (Chromium headless) não executou nesta máquina por ausência do binário; API e strings de UI cobertas por e2e/contrato.

## 16. Auditoria das 2.000 ideias (Prompt Mestre 2000)

- Documento de origem contém exatamente **2.000 ideias = 50 padrões × 40 contextos** (40 seções).
- Classificação por padrão, com evidências verificadas no código e no inventário V6: **31 E · 15 P · 4 A**.
- Resultado das 2.000 por herança padrão→contexto (com desvios: ctx 29 #39→E, ctx 35 #10→P, ctx 36 #48→P): **1.241 E · 602 P · 157 A**.
- Dossiê completo com matriz por contexto, desvios, duplicidades e fases sugeridas: **docs/AUDITORIA_2000_IDEIAS.md**.
- Nada deste dossiê alterou código; a única lacuna de UI fechada antes dele foi o card de **Atalhos** na página Operações, embrulhando a API `/api/shortcuts`.

## 17. Aplicação da Fase 1 das 2.000 ideias (21/10/2026)
- Padrões aplicados ao nível de plataforma (herdados pelos 40 contextos): **3, 7, 24, 26, 32, 40, 42, 47** → dossiê passa a **39 E · 11 P · 0 A** (2.000 = 1.560 E · 440 P).
- Migração: `migrations/003_2000_plataforma.sql` (idempotente; undo_log, agrupamento de avisos, prefs por perfil).
- Backend: undo com janela de 30 min em 11 rotas de exclusão; `/api/undo/:id`; `/api/demo/seed` e `/api/demo/clear`; estado `triagem` no pipeline; purge de retenção no cleanup; metas/SLA no dashboard/saúde; prefs e agrupamento de notificações.
- Frontend: card de Undo, Modo demo, Guia de resolução e Modo foco em Operações; preferências e ×N em Notificações; triagem com tecla T; meta no Dashboard.
- Verificação: **70/70 testes e2e**, contrato de UI **74 recursos**, check de sintaxe 33 arquivos, build concluído. Único não executável: smoke visual (Chromium ausente nesta máquina).
