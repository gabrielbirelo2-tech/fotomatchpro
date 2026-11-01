# PROMPT MESTRE — FOTOMATCH PRO (recriação/reconstrução integral)

> Use este prompt (em uma nova conversa ou com outra IA) para recriar o projeto completo do zero ou dar continuidade sem perder contexto. Ele contém TODA a especificação: identidade, arquitetura, modelagem, rotas, telas, regras de negócio, testes e operação.

---

## 1. IDENTIDADE

**Nome do produto:** FotoMatch Pro · **Marca pública:** Birelo Sports — Fotografia & Videomaker Esportiva.
**Objetivo:** plataforma full-stack para fotógrafo esportivo vender fotos, gerenciar galerias por evento, agendar coberturas e receber orçamentos — com painel admin completo.

**Direção visual (identidade premium):**
- Fundo preto/grafite (#04060f), painéis #0d1224→#131a33, linhas #243056.
- Azul elétrico #2e62f4 como destaque primário, vermelho #e8283f secundário, verde #20cf83 sucesso, âmbar #ffc857 destaque.
- Gradiente radial fixo de fundo + grade sutil transparente.
- Cards com borda 1px linha, raio 18-20px, sombra 0 20px 60px, hover translateY(-2 a -4px) + glow azul.
- Tipografia Inter; títulos com letter-spacing negativo; gradiente texto no h1 do hero (azul→branco→vermelho).
- Logo HD (1420px) e 4K (3840px) com `srcset`; boot screen com logo e barra de progresso.
- Luz no mobile: menu hamburger, tabelas com swipe, botões ≥44px, inputs 16px (anti-zoom iOS), `prefers-reduced-motion`.

---

## 2. STACK (obrigatória neste projeto)

- **Backend:** Node.js ≥22.5 ESM, sem framework — `http.createServer`. SQLite via `node:sqlite` (builtin). Zero dependências de runtime.
- **Frontend:** SPA sem framework, módulos ES, hash-router `#/`, `sw.js` (PWA offline de shell), estilos em `styles.css` único.
- **Arquivos:** upload via base64 em JSON (original/preview/thumb), storage local (`uploads/` em árvore de pastas) ou Cloudflare R2 (SDK via env).
- **Imagens:** watermark desenhado na prévia no lado servidor (ou overlay CSS no cliente). Deteção facial opcional via IA externa (env `AI_VISION_ENDPOINT`); busca por selfie processa no navegador (`cv.js`, similaridade de assinatura).
- **Pix:** gerar BR Code EMV (payload copia-e-cola + QR SVG) no próprio servidor; webhook `POST /api/webhooks/pix` com `x-webhook-secret`.

Estrutura de pastas (ver docs/RELATORIO_COMPLETO.md §2) — server.mjs; src/{app,config,db,http,security,storage,pix,qr,report,zip}.mjs; public/{index.html,styles.css,sw.js}; public/js/{app,public-pages,gallery,admin,services,cv,api,components}.js; assets com logo-hd/logo-4k; tests/{e2e,ui-contract,ui-smoke,ui-services}.mjs; scripts/{build,check,production-check}.mjs; Dockerfile, compose.yaml.

---

## 3. BANCO DE DADOS (SQLite)

Tabelas (todos com id TEXT, created_at):

1. **users** — name, email (único e case-insensitive), password_hash (scrypt), role (proprietario|administrador|fotografo|editor|funcionario), active.
2. **sessions** — token_hash (sha256 de token aleatório), user_id, expires_at (14 dias).
3. **recovery_tokens** — token_hash, user_id, expires_at (30min), used.
4. **teams** — name, logo, city.
5. **players** — name, photo, jersey, position, team_id, season.
6. **championships** — name, season, rounds_json.
7. **events** — slug, short_code (ex.: UNIAO25), name, type, championship_id, championship, round, event_date/time, location, description, sport, season, team_a_id/team_b_id, score, sponsors, expires_at, password_hash (galeria com senha), status (rascunho|ativo|pausado|encerrado|arquivado), watermark_json, template, extra_price, allow_extras, auto_archive, promotion_json (old_price/promo_until), cover_key, created_by.
8. **packages** — event_id, name, photo_limit, all_photos (bool), price (≤ R$10 por regra de negócio), old_price, promo_until, badge, sort_order.
9. **photos** — event_id, photo_number, original_name, original_key/preview_key/thumb_key, mime, bytes, width/height, category, jersey, player_id, team_id, tags_json, sequence_key, quality_json (brightness, sharpness, faceSignature, faceConfidence), perceptual_hash, hidden, featured.
10. **orders** — public_code (FM-XXXX), event_id, client_id, customer_name, whatsapp, instagram, package_name, photo_limit, quantity, total, discount, coupon_code, payment_method, payment_status (pendente|pago|cancelado), status (Recebido|Aguardando pagamento|Pago|Em preparação|Entregue|Cancelado), polygon… delivery_expires_at, purchase_counted, client_spend_counted.
11. **order_items** — order_id, photo_id, original_name.
12. **clients** — por whatsapp único; name, instagram, orders_count, total_spent, last_purchase.
13. **preorders** — event_id, player_id, team_id, customer_name, whatsapp.
14. **reviews** — order_id, rating 1-5, comment, approved.
15. **coupons** — code, type (percent|fixed), amount, event_id/team_id, valid_until, max_uses, first_x, uses, active.
16. **visits** — relevante p/ analytics: origin, event_id, created_at.
17. **notifications** — type, title, body, read.
18. **audit_logs** — user_id, action, entity_type, entity_id, details_json.
19. **event_templates** — name, type, sport, settings_json (marca d'água padrão).
20. **maintenance_runs** — kind (cleanup), details_json.
21. **services** — name, description, includes_json (array), photo_qty, duration, video_delivery, lead_time, price, price_on_request, badge, sort_order, active.
22. **bookings** — kind (agendamento|orcamento), service_id, service_name, customer_name, whatsapp, email, location, notes, date, time, duration_min (30-480), status (PENDENTE|CONFIRMADO|CANCELADO|CONCLUIDO), options_json.
23. **availability_blocks** — date, hour ('' =dia inteiro), state (indisponivel), reason; UNIQUE(date,hour).
24. **settings** — key/value (JSON).

Seeds obrigatórios: 5 templates (futebol, futsal, aniversário, formatura, ensaio com watermark "BIRELO SPORTS • PRÉVIA" opacity .30) e 4 serviços (Cobertura esportiva [badge "Mais escolhido"], Vídeo e aftermovie, Ensaio fotográfico, Eventos sociais — todos "a combinar" em preco).

Ao criar evento: inserir automaticamente 4 pacotes — Foto avulsa R$2,50 · Até 5 fotos R$5,90 (badge "Mais escolhido") · Até 10 fotos R$8,50 (badge "Melhor custo-benefício") · Todas as fotos R$10 (all_photos).

---

## 4. SEGURANÇA (regras强)

1. Senha: scrypt com salt aleatório; nunca armazenar senha plain.
2. Sessão: cookie HttpOnly SameSite=Lax, valor `tokenaillesessions` assinado com HMAC(AppSecret) → guarda hash no banco; expira 14d.
3. Roles e permissões: proprietario/administrador → tudo; fotografo → events/photos/orders/clients/reports/teams/players/coupons/agenda; editor → leitura eventos+photos/teams/players; funcionario → orders/clients/teams/players.
4. `requireUser(req, perm)` no início de TODAS as rotas de admin (permissão verificada no servidor, esconder botão não basta).
5. `sameOriginGuard` para POST/PUT/DELETE (compara `Origin` com `Host`).
6. Rate limit: login 12/5min; recuperação 8/5min; bookings públicos 20/5min; webhook pix 60/min.
7. `esc()` em TODA interpolação de HTML. JSON body limitado por MAX_JSON_MB (40). rateLimit + sanitize + MIME com Zone identifiers limpos.
8. validate o Pix webhook por header secreto; entregar fotos apenas por token HMAC válido + status `pago` + `status!=Cancelado`.
9. Comportamento de status do evento: `ativo` exige checklist (capa, ≥1 pkg, ≥1 foto, watermark, nome, slug). Lifecycle automático roda a cada health: expira `expires_at` → encerrado; `auto_archive=1` → arquivado.
10. Sessões revogadas quando senha muda; audit logs para ações admin.

---

## 5. REGRAS DE NEGÓCIO

**Pacotes e carrinho (galeria):**
- Cliente entra pelo short_code ou slug; pode favoritar ♥ e selecionar ☑ fotos.
- Carrinho = pacote selecionado; o sistema sugere upgrade para o pacote mais vantajoso (menor custo absoluto por foto lógica).
- Cupom: valida (data, usos, evento/time); desconto percentual ou valor; aplica no checkout.
- Pagamento Pix: gera EMV payload + QR; clicando em "Já paguei" → status "Aguardando pagamento"; webhook externo marca `pago` liberando entrega.
- Entrega: link `#/entrega/:token` (HMAC de delivery:{id}:{code}) baixa fotos individuais em alta sem watermark ou ZIP completo; originais só exibidos por esse token.
- Ordem de rastreio: FM-1028+count.

**Serviços & agendamento:**
- Catálogo público de serviços (editável no admin): preço fixo ou "a combinar"; badge opcional.
- Agendar: escolhe serviço (ou "sem serviço específico"), data futura, horário 07h–22h, duração 30–480 min (120 padrão); slots derivados de grade de 30min com estados livre/ocupado (reserva ativa PENDENTE+CONFIRMADO) /indisponível (bloqueio do admin).
- CONFLITO: verifica sobreposição real em minutos [t1, t1+duração) × [t2, t2+duração) → 409 com mensagem amigável. Confirmação pela atenção bloqueia-se se houver outra reserva PENDENTE/CONFIRMADO naquele horário.
- Orçamento: sem data; status PENDENTE; mensagem padrão "O fotógrafo entrará em contato pelo WhatsApp".
- Admin: 4 abas (Catálogo, Solicitações, Agenda de bloqueios, ...); ações: confirmar/recusar/reagendar (reagendar revalida conflito).
- Painel emite notificação a cada nova solicitação; badge de sino sempre atualizado (polling 15s).

**Landing (editável via Configurações):** hero_title (ex. "Encontre suas") + hero_title_sub (parte colorida "melhores fotos.") · cta_title/cta_sub · portfolio · privacy_text · instagram/whatsapp · photographer_logo (URL) · pix_key/name/city · frequent_client_orders (selo cliente frequente) · storage_limit_gb.

**Estados de reserva:** pendente → confirmado/cancelado/concluido (transições pelo admin); nunca auto-confirmation por WhatsApp (integração à parte se houver).

---

## 6. ROTAS (resumo completo — implementar similar)

Ver §3 de docs/RELATORIO_COMPLETO.md (lista idêntica às 80 rotas usadas, ex.: `/api/public/events/:slug`, `/api/public/bookings`, `/api/bookings/:id/status`, `/api/events/:id/photos/batch`, `/api/public/delivery/:token`, `/api/webhooks/pix`, `/api/ai/suggest`, etc.)

**Public pages (hash router):** #/ · #/eventos · #/campeonato/:id · #/temporada/:season · #/g/:slug · #/checkout · #/pedido/:code · #/entrega/:token · #/servicos · #/agendar · #/orcamento · #/login · #/reset · #/sobre · #/contato · #/termos.
**Admin pages (15 abas):** dashboard, events, services, orders, clients | teams, players, championships | reports, coupons, storage, notifications, audit | settings, users.

---

## 7. TESTES E QUALIDADE (implementar equivalentes)

- **e2e.mjs** (34 testes): bootstrap/login/roles; CRUD de eventos; upload e pacotes; pedido completo com cupom; Pix payload; entrega por token/tentativa sem pagamento; galeria protegida por senha; busca por rosto (bater com face-index); players/teams públicos; recuperação revoga sessões; auditoria; limpeza mantém arquivos usados; arquivamento e restauração.
- **ui-contract.mjs:** parse dos arquivos front-end e valida presença de ~40 identificadores (ids de formulários, botões, rotas), imports resolvidos.
- **ui-smoke.mjs / ui-services.mjs:** Chromium headless via CDP — login pela UI, navegação em 13 áreas sem erro JS, criar evento pela UI, checkout completo pela galeria, criar agendamento pela UI com slot livre, orçamento pela UI, CRUD de serviços pela UI, confirmar/cancelar solicitação (conflito → 409).
- **check.mjs:** node --check em todos os .mjs/.js.
- **build.mjs:** copia public/ para dist/ (sem src); production-check valida env production.
- Meta: toque tudo teste antes de "pronto"; versionamento em `package.json` @ `2.3.0+`.

---

## 8. PWA / OPERAÇÃO

- `sw.js` com precache de shell: index, styles.css, app.js, api.js, components.js, cv.js, admin.js, gallery.js, public-pages.js, logo-hd.png, ícones 192/512, favicon.
- Manifest: name "Birelo Sports", theme '#05060c', ícones apple-touch-icon.
- Docker: node:22-slim, EXPOSE 5173, HEALTHCHECK em /api/health; compose com volumes fotomatch_data/uploads e rede externa web-public.
- Windows .bat: INSTALAR (npm i + patch npm), TESTAR (check+e2e), ABRIR_LOCAL (start msedge http://localhost:5173), INICIAR_PRODUCAO, PUBLICAR_PRODUCAO, VALIDAR_PRODUCAO, SUBIR_GITHUB, MIGRAR_DADOS_DA_V2.0.

Env mínimo (dev): `PORT=5173 APP_URL=http://127.0.0.1:5173 APP_SECRET=... NODE_ENV=development`.
Env produção: `APP_URL https… APP_SECRET(32+) STORAGE_DRIVER (local com volume | r2+R2_*) PIX_WEBHOOK_SECRET RECOVERY_WEBHOOK_URL(+TOKEN) [PRODUCTION_STRICT=true] RECOVERY_GMAIL_USER/APP_PASSWORD [AI_VISION_*] [TRUST_PROXY=true atrás de proxy]`.

---

## 9. LOGIN DE TESTE (para demonstração)

```
URL:      http://127.0.0.1:5173/#/login
E-mail:   admin@fotomatch.local
Senha:    Teste@1234
Role:     proprietario (acesso total)
```

Do outro lado (cliente): abrir `#/#/g/<slug>`, favoritar/selecionar, `#/checkout`, pagar (Simulador Pix ou webhook), `#/entrega/:token` para baixar.

---

## 10. CRITÉRIOS DE ACEITAÇÃO (o projeto "está pronto" quando…)

1. `npm run check` OK (26 arquivos) e `npm test` 34/34.
2. Fluxo completo pela UI do Chromium: login → criar evento (checklist) → publicar → open gallery → seleção/favoritos → cupom → checkout → pedido → (simular pagamento) → entrega ZIP.
3. Agendamento: slot livre marcado, conflito rejeitado com 409 e mensagem, admin confirma/reagenda.
4. Landing renderiza com logo-hd/4K nitida e textos vindos de settings (hero/CTA editáveis no admin).
5. Mobile 360px navegável sem overflow horizontal no público; menu hamburger abre/fecha; tabelas admin com swipe.
6. `POST /api/webhooks/pix` sem header secreto → 401; entrega sem caro → 403.
7. PWA instalação funciona (manifest + SW shell offline).

---

*Este documento + docs/RELATORIO_COMPLETO.md formam a referência unificada do projeto. Atualize-os ao evoluir o sistema (regra: código sempre reflete estes documentos).*
