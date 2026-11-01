# FOTOMATCH PRO — FASE 0: INVENTÁRIO E PLANO POR FASES (espec. V3.0)

**Data:** 15/10/2026 · **Versão de referência:** `birelo-sports@2.11.0` (pacote) / `2.3.0` (health API)
**Natureza deste documento:** fase de ESPECIFICAÇÃO. Nenhum código foi alterado nesta fase, exceto o reparo de regressão already-on-disk da V2.0 (import de `tx`), documentado em §1.3.

---

## 1. DIAGNÓSTICO DO ESTADO ATUAL (inventário real)

### 1.1 Evidências de qualidade executadas nesta sessão

| Verificação | Resultado |
|---|---|
| `npm run check` (sintaxe, 26 arq.) | ✅ PASSOU |
| `npm test` (e2e de aceitação) | ✅ **34/34** |
| `npm run test:contract` (contrato de UI) | ✅ 40 recursos + imports |
| `tests/ui-services.mjs` (Edge headless CDP) | ✅ **11/11** |
| `tests/ui-smoke.mjs` (Edge headless CDP) | ✅ 4/4 |
| `npm run build` (dist/) | ✅ OK |

### 1.2 Correções V2.0 já aplicadas e agora validadas por regressão

1. **Idempotência e validação do webhook Pix** (`/api/webhooks/pix`): valida valor (tolerância 1 centavo → 409), grava `payment_provider/reference/idempotency`, `delivery_expires_at` (+30 dias), eventos duplicados retornam `duplicate:true` sem reprocessar; transação `BEGIN IMMEDIATE`.
2. **Expiração da entrega**: `deliveryOrder()` agora rejeita links com `delivery_expires_at` passado → 403.
3. **Reserva de agenda em transação**: check de conflito + INSERT atômicos via `tx()` → elimina dupla reserva por corrida; confirmação e reagendamento revalidam conflito (já existentes) agora protegidos da mesma concorrência.
4. **Colunas novas** em `orders`: `payment_provider`, `payment_reference`, `payment_idempotency` (migração idempotente `ensureColumn`).
5. **Rate limit de bookings** públicos: 20/5min (ajustado de 6 — bloqueava uso legítimo em rede compartilhada).

### 1.3 O que funciona comprovadamente

- **Autenticação/autorização server-side**: scrypt+salt, sessões HMAC (14d), 5 papéis com `requireUser(req,perm)` em toda rota admin, `sameOriginGuard` para escritas, revogação de sessões no reset de senha.
- **Vendas completas**: eventos→pacotes (4 automáticos: R$2,50/5,90/8,50/10)→fotos (3 tamanhos, watermark)→carrinho→cupom (validação server)→Pix EMV+QR→webhook autenticado→entrega por token HMAC (individual/ZIP, streaming)→avaliação pós-entrega.
- **Galerias**: busca por código/slug, senha opcional, favoritos, multiplica métricas, busca por selfie local (cv.js no navegador) + face-index por evento, pré-venda de jogador.
- **Agenda/serviços**: catálogo CRUD, slots 07–22h/30min, estados livre/ocupado/indisponível, bloqueios, orçamento sem data, notificações + sino (poll 15s).
- **Admin (15 abas)**: dashboard com métricas reais, relatórios CSV/PDF/XLSX, cupons, auditoria, armazenamento + limpeza que preserva arquivos referenciados, templates, usuários.
- **PWA/ops**: manifest, sw shell, Docker + healthcheck, .bat's, `.env.example`, produção estrita por env.
- **Texto da landing editável** pelo admin (hero, destaque, CTA) — persistido em `settings`.

### 1.4 Lacunas frente à V3.0 (análise, não implementação)

| Área V3.0 | Estado atual | Gap real |
|---|---|---|
| Money em centavos | REAL (reais) | Divergência documentada: converter exigiria migração de dados de pedidos históricos; risco médio, plano na Fase 1 |
| Valores de pacote configuráveis | Hard-coded no INSERT de criação de evento | Fase 1: mover para `settings` |
| Recuperação de pagamento/estornos | Sem rota de reembolso | Fase 3: status `Reembolsado` + liberação/reversão |
| Propostas comerciais (CRM) | Só orçamentos PENDENTE | Fase 6: tabela `proposals` (versão/valor/validade) |
| Sinal/saldo de serviços | Ausente | Fase 6 |
| Contratos/autorizações | Ausente | Fase 6 |
| Upload retomável/retry seletivo | Fila com pausa/retomada e progresso existe; retry por item parcial | Fase 2: repetir item individual falho |
| Duplicatas no upload | `perceptual_hash` armazenado; uso deteção | Fase 2: aviso ativo de duplicata |
| IA > verificação | `/api/ai/suggest` com provedor externo opcional + local | Fase 5 conforme §11 |
| Marketing (indicação/combos/campanhas) | Cupons por evento/time existem; QR por evento existe | Fase 7: indicação, combo, rastreio de campanha |
| Escopo por fotógrafo | Permissão por papel, não por evento atribuído | Fase 1: `event_assignments` |
| Backups automáticos | Scripts manuais existem | Fase 1: rotina + teste de restauração |
| Monitoramento/logs estruturados | console.log; audit_logs de admin | Fase 1: log estruturado JSON + alertas de espaço |
| Lixeira | Não | Fase 6 (soft-delete em eventos/serviços) |
| LGPD facial | Limites presentes (processa no navegador, sem storage de selfie) | Fase 5: aviso de consentimento + políticas |

### 1.5 Divergências da stack (§3 — autorização implícita já existente)

- `sharp` (devDependency, opcional em runtime) — usada para gerar logo 4K; se usada futuramente em upload, sai de "zero dependências": **depende de decisão na Fase 2**.
- `node:sqlite` exige Node ≥22.5 (engines já fixa `>=22.5.0`); testado em Node 24.19. Compatível com VPS padrão.

---

## 2. PLANO POR FASES (escopo proposto)

> Regra: nenhuma fase inicia sem aprovação do usuário. Cada fase tem reversão (git tag) e critérios de aceite.

### Fase 1 — Segurança e confiabilidade (prioridade máxima)
1. Pacotes padrão movidos para `settings` (`pkg_price_*`) — valores V3.0 como defaults.
2. Migração de dinheiro para centavos (INTEGER) com `orders/packages/coupons` atualizados em transação + teste de conversão; opção: manter REAL e normalizar arredondamento (`money()` já faz) — decisão após estimativa.
3. Escopo por evento atribuído (tabela `event_assignments` + filtro em rotas de fotógrafo/editor).
4. Rotina de backup automático (`scripts/backup.mjs`, agendável no VPS via cron/systemd timer) + script de restauração + teste de restauração no e2e.
5. Logs estruturados (JSON) com níveis; nunca segredos; alerta de espaço em `/api/system/readiness` e no dashboard.
6. Headers de segurança HTTP (`X-Frame-Options`,`X-Content-Type-Options` já na entrega; adicionar CSP mínima, HSTS quando HTTPS).
7. Testes novos: webhook valor errado→409, duplicado→idempotente, entrega expirada→403, duplicata de reserva sob concorrência.

**Reversão:** tag git `pre-fase1`; migrações idempotentes (down não destrói dados).

### Fase 2 — Operação fotográfica
- Retry seletivo por item de fila; aviso de duplicata no upload (`perceptual_hash`); decisão sobre `sharp` para geração de thumbs server-side; recortes da Fila (reprocessamento é re-upload seguro, sem criar duplicatas — `photo_number` só na criação).

### Fase 3 — Vendas e entrega
- Status `Reembolsado` com revogação de entrega; reconciliação (página de relatório dif webhooks x pedidos); recibo em PDF.

### Fase 5 — IA
- Doc de avaliação (local cv.js vs `AI_VISION_ENDPOINT`): custo/precisão/latência LGPD; consentimento na busca por selfie; exclusão/reindexação.

### Fase 6 — CRM
- `proposals` (versão, valor, validade, status), sinal em bookings (campo `deposit_paid`), soft-delete (lixeira), lembretes.

### Fase 7 — Marketing
- Rastreio de campanha (`visits.origin` já existe), indicação (cupom de indicação), combos.

### Fase 8 — Escala
- Fila de processamento separada só se carga justificar (doc de métricas primeiro).

---

## 3. RISCOS/DEPENDÊNCIAS EXTERNAS (não inventar preços)

- **Provedor Pix** (ex.: Mercado Pago, PagSeguro, Efí): taxas variam — consultar condições vigentes antes de integrar; estrutura de webhook já pronta e genérica.
- **Reconhecimento facial externo**: só via `AI_VISION_ENDPOINT` — custo do provedor a definir na decisão da Fase 5.
- **R2/objeto**: já suportado; ativar apenas com volume real.
- **E-mail (Gmail SMTP)**: já implementado; exige Senha de App.

---

## 4. CRITÉRIOS DE ACEITE GERAIS (por fase)

1. `npm run check` OK · 2. `npm test` (≥34 verde + novos) · 3. `test:contract` OK · 4.UI-tests do escopo OK · 5. Migração aplicada+reversível · 6. Docs atualizadas (`docs/RELATORIO_COMPLETO.md` §conformidade) · 7. `.env.example` refletido · 8. Limitações listadas nesta página · 9. Regressão verde (e2e+ui-smoke+ui-services) após cada mudança.

---

## 5. INSTRUÇÃO DE EXECUÇÃO CONTINUADA

Para autorizar uma fase: *"aprovo a Fase N"* → implemento somente o escopo daquela fase, com testes, docs e rollback. Nada é alterado fora do escopo aprovado.
