# Auditoria das 2.000 ideias — FotoMatch Pro / Birelo Sports

**Data:** 21/10/2026 · **Fonte:** `FotoMatch_Pro_2000_Ideias_Novas_Prompt_Mestre.md`
**Método:** cada ideia foi classificada comparando o padrão funcional com o código real (src/, public/js/, migrations/, tests/) e com os estados validados do inventário V6 (`docs/V6_INVENTARIO_250.md`). Nada aqui é estimativa de mercado.
**Estrutura comprovada do documento:** exatamente **2.000 ideias = 50 padrões × 40 contextos** (`grep -c "^\d+\. \*\*"` = 2000; 40 seções `### NN.` com 50 ideias cada). Os 50 padrões se repetem por contexto; a classificação abaixo é por padrão, com desvios por contexto onde o código difere.
**Legenda:** E = já existe · P = parcial · A = ausente · D = duplicada · NC = incompatível · DC = precisa de decisão.

## Resumo global dos 2.000 itens

- Padrões classificados: **39 E · 11 P · 0 A** após a aplicação da Fase 1 (21/10/2026; ver "Aplicação da Fase 1" no fim do documento). Antes da aplicação: 31 E · 15 P · 4 A.
- Contagem aritmética por herança padrão→contexto (ver seção “Cálculo”).
- **Duplicadas:** as repetições por contexto dos padrões já construídos nesta release (work-items, saved-filters, shortcuts, timeline, notes, health-operational, exceptions, summary, nl-search, compare-periods, simulate, funil/zero-searches) são duplicadas do build atual e do inventário V6 — priorize-as apenas quando a variação de contexto trouxer algo novo.
- **Incompatíveis (NC):** nenhum padrão é incompatível; restrições reais concentradas no contexto 35 (vídeo sem pipeline).
- **Precisam de decisão (DC):** papel "organizador" (ctx 13), uso biométrico de rosto (ctx 03), execução do purge LGPD (ctx 25), ingestão de vídeo (ctx 35) e demo/roadmap (ctx 40).

## Classificação dos 50 padrões (aplicada aos 40 contextos)

| # | Padrão | Status | Evidência no repositório |
|---:|---|---|---|
| 1 | Painel de sinais antecipados | **P** | Dashboard + /api/health-operational cobrem pendências/atrasos; sem painel preditivo por área |
| 2 | Fila de trabalho adaptativa | **E** | /api/work-items + /api/work-items/sort/:criterion (prazo, impacto, esforço) com score calculado; teste e2e |
| 3 | Modo de revisão em duas passagens | **E** | 21/10: estado “Triagem” no pipeline (primeira passagem rápida antes da decisão final) na API de lote e edição individual + tecla T no painel de fotos |
| 4 | Comparação lado a lado | **P** | Grupos por hash perceptual renderizados em "Organização & IA" (V6 #3); sem comparador dedicado lado a lado |
| 5 | Histórico visual de alterações | **P** | audit_logs + /api/timeline registram quem/quando (V6 #9, #170); sem visual diff por item |
| 6 | Prévia antes de confirmar | **E** | confirmModal pré-visualiza lote antes de ação destrutiva (V6 #208); checklist exige confirmação antes de ativar evento |
| 7 | Desfazer com janela segura | **E** | 21/10: tabela undo_log com snapshot pré-exclusão em 11 rotas (notas, atalhos, filtros, templates, usuários, times, cupons, serviços, propostas, work-items) + POST /api/undo/:id restaura em até 30 min + card “Desfazer com janela segura” em Operações |
| 8 | Alertas com explicação | **E** | Erros retornam motivo + ação ("Checklist incompleto: confirme capa, pacotes, fotos, marca d'água..."); /api/exceptions lista pendências explicadas |
| 9 | Atalhos configuráveis | **E** | /api/shortcuts CRUD + card "Atalhos" na página Operações; importado do v2 (histórico de atalhos) |
| 10 | Modo de operação em lote | **E** | /api/events/:id/photos/batch aplica ações em lote; workers com retry 3× e reenviar falhas (V6 #8, #209) |
| 11 | Regras salvas por perfil | **E** | /api/saved-filters salvos por usuário em Pedidos; presets de capa/marca d'água por template |
| 12 | Modelos reutilizáveis | **P** | /api/templates + duplicação de evento copia pacotes (V6 #7 presets P; modelos de proposta sem reutilização — V6 #87) |
| 13 | Validação em tempo real | **E** | /api/events/:id/completeness + checklist obrigatório para ativar evento + flags de qualidade no cliente (V6 #6) |
| 14 | Detecção de conflitos | **E** | Reserva com transação serializada 409; idempotência no webhook Pix (posição barata e dupla reserva bloqueadas) |
| 15 | Resumo executivo automático | **E** | /api/summary gera resumo executivo textual por mês/semana; teste e2e |
| 16 | Linha do tempo contextual | **E** | /api/timeline reúne etapas e decisões em ordem cronológica |
| 17 | Marcação de prioridade | **E** | work_items.priority 1–3 (urgente/importante/opcional) na fila adaptativa |
| 18 | Visualização compacta e detalhada | **E** | Modo compacto JEV + lightbox ampliada (V6 #42, #43); listas admin em grade densa |
| 19 | Busca por linguagem natural | **E** | /api/nl-search aceita pedidos escritos em linguagem natural |
| 20 | Filtros combináveis e salvos | **E** | Filtros combinados JEV + /api/saved-filters para repetir (V6 #33) |
| 21 | Painel de exceções | **E** | /api/exceptions: fotos sem jogador, pedidos sem itens, eventos sem capa/pacotes |
| 22 | Explicação de recomendação | **E** | /api/ai/suggest retorna sugestões com confiança e nota de limitações; revisão humana obrigatória antes de /api/ai/apply |
| 23 | Confirmação proporcional ao risco | **P** | confirmModal cobre destrutivos (V6 #208); faltam controles extra para ações críticas (V6 #213 NI) |
| 24 | Modo de demonstração com dados fictícios | **E** | 21/10: /api/demo/seed cria evento isolado do tipo “demo” (nunca público) com fotos e pedidos fictícios + /api/demo/clear remove; botões em Operações. /api/simulate continua para impacto pré-ação |
| 25 | Checklist contextual | **E** | Checklist de publicação do evento + prontidão /api/system/readiness |
| 26 | Metas e limites configuráveis | **E** | 21/10: meta mensal de receita (meta_monthly_revenue) no dashboard com progresso %, SLA de entrega em dias na saúde operacional e demais limites em /api/settings |
| 27 | Comparação entre períodos | **E** | /api/compare-periods compara períodos sem misturar métricas |
| 28 | Exportação sob medida | **E** | /api/reports/export + /api/reports/export/custom (colunas/período/formato) |
| 29 | Alerta de dados incompletos | **E** | /api/exceptions + /api/reports/zero-searches (V6 #40) mostram lacunas e o que falta |
| 30 | Notas internas vinculadas | **E** | /api/notes CRUD com vinculação a registros (registro/notas do evento, pedidos) |
| 31 | Etiquetas inteligentes | **E** | photos.tags_json editável + sugestão automática de categorias via /api/ai/suggest com revisão |
| 32 | Modo foco sem distrações | **E** | 21/10: botão “Modo foco” em Operações esconde resumo/exceções/demo e estreita a barra lateral; persistido por perfil (localStorage) e CSS data-focus-hide |
| 33 | Retomada do ponto anterior | **P** | Filtros salvos + atalhos ajudam a retomar; não há "voltar ao último ponto de trabalho" explícito |
| 34 | Sincronização com estado visível | **E** | Estado sincronizado visível: status de upload/pedido/pagamento/entrega; PWA com service worker versionado |
| 35 | Limites de segurança por padrão | **E** | requireUser por permissão em toda rota mutante; rate limits em login/recuperar/reservas (V6 #211, #214) |
| 36 | Detecção de repetição | **E** | Hash perceptual avisa duplicata por foto no upload; payment_idempotency rejeita webhook repetido |
| 37 | Agrupamento por contexto | **E** | Filtro/agrupamento por evento, equipe, data, categoria, campeonato, camisa (V6 #31-33) |
| 38 | Painel de saúde operacional | **E** | /api/health-operational: pedidos pendentes, entregas atrasadas, work-items abertos/atrasados, buscas zeradas |
| 39 | Modo de contingência | **P** | Fallbacks reais (QR local sem qrcode, notas em disco sem provedor, idempotência) mas sem modo de contingência por integração |
| 40 | Guia de resolução passo a passo | **E** | 21/10: card “Guia de resolução passo a passo” em Operações cobre os erros frequentes (ativação, pagamento, upload, busca, entrega) |
| 41 | Notificação configurável por evento | **P** | Notificações internas com som ligável/desligável (V6 #240); sem assinatura por evento por perfil |
| 42 | Controle de ruído de notificações | **E** | 21/10: avisos repetidos (mesmo tipo/título em 5 min) agregam em uma linha com contador ×N; além do aviso de upload a cada 25 (V6 #204) |
| 43 | Feedback rápido contextual | **E** | /api/public/reviews coleta avaliação pós-entrega em momento contextual |
| 44 | Acompanhamento de ponta a ponta | **E** | Pipeline importada→...→publicada + status de pedido/pagamento/entrega visíveis ponta a ponta |
| 45 | Indicador de confiança e limitações | **P** | Confiança e nota de limitações por sugestão de IA (V6 #30); sem indicador agregado de certeza |
| 46 | Modo de acessibilidade reforçada | **P** | Acessibilidade base JEV (focus-visible, reduced-motion, aria) (V6 #236); sem modo reforçado dedicado |
| 47 | Regra de retenção configurável | **E** | 21/10: purge executado na limpeza de manutenção (notifications, search_logs, timeline) conforme data_retention_days; retorna contadores no payload (V6 #216 concluído) |
| 48 | Trilha de aprovação | **E** | audit_logs em mudanças sensíveis + trilha de aprovação do pipeline com responsável (V6 #1, #75, #170) |
| 49 | Simulador de impacto | **E** | /api/simulate estima efeitos e risco antes de arquivar/encerrar evento |
| 50 | Painel de oportunidades não exploradas | **P** | zero-searches + funil indicam lacunas; sem painel dedicado de oportunidades (V6 #250 NI) |

## Matriz por contexto (40 seções do documento)

Para cada contexto: a faixa de ideias é `((contexto−1)×50)+1 … contexto×50`. Um desvio muda o status apenas daquele padrão naquele contexto.

| Ctx | Seção | Padrões E | P | A | Desvios / Notas |
|---:|---|---|---|---|---|
| 01 | Inteligência de jogo e contexto esportivo *(contexto: mapa da partida)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 02 | Busca visual avançada *(contexto: busca visual)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 03 | Seleção por atleta sem depender só do rosto *(contexto: identificação do atleta)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | Identificação usa evidências alternativas já implementadas: camisa, categoria, hash perceptual, sequência e selfie com consentimento explícito (V6 #36). Qualquer expansão biométrica de rosto exige decisão LGPD. |
| 04 | Curadoria automática de qualidade *(contexto: triagem de qualidade)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 05 | Fluxo de ingestão de cartões e câmeras *(contexto: importação de arquivos)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 06 | Organização de lotes gigantes *(contexto: processamento em lote)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 07 | Revisão e aprovação de galerias *(contexto: revisão da galeria)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 08 | Experiência de compra para familiares *(contexto: jornada do comprador)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 09 | Coleções, combos e preços inteligentes *(contexto: montagem de pacotes)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 10 | Checkout, Pix e recuperação de pagamento *(contexto: checkout)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 11 | Entrega digital e pós-venda *(contexto: entrega ao cliente)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 12 | Experiência do atleta no celular *(contexto: navegação mobile)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 13 | Portal de equipes e comissões técnicas *(contexto: portal da equipe)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | Portal do organizador (papel externo) continua como decisão de produto (V6 #131-140 NI); área admin serve o próprio estúdio. |
| 14 | Cobertura de campeonatos e torneios *(contexto: operação do campeonato)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 15 | Agenda, orçamento e pré-produção *(contexto: planejamento da cobertura)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 16 | CRM e relacionamento com clientes *(contexto: CRM)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 17 | Marketing orientado a eventos *(contexto: campanhas)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 18 | Conteúdo social e divulgação autorizada *(contexto: publicação social)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 19 | Gestão de fotógrafos e equipe de campo *(contexto: operação de campo)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 20 | Editor, tratamento e pós-produção *(contexto: fluxo de edição)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 21 | Identidade visual e personalização de marca *(contexto: identidade visual)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 22 | Acessibilidade e inclusão *(contexto: experiência acessível)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 23 | Performance em redes lentas e aparelhos simples *(contexto: carregamento)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 24 | Segurança operacional e prevenção de erros *(contexto: ação crítica)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 25 | Privacidade, consentimento e dados biométricos *(contexto: governança de privacidade)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | Consentimento e base legal: privacy_text + consentimento de selfie documentados em IA_E_CONSENTIMENTO; execução de purge ainda pendente (V6 #217). |
| 26 | Finanças, custos e lucratividade real *(contexto: análise financeira)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 27 | Relatórios para fotógrafos e organizadores *(contexto: relatórios)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 28 | Auditoria, rastreabilidade e suporte *(contexto: auditoria)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 29 | Integrações e automações externas *(contexto: integrações)* | 32 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 39, 43, 44, 48, 49 | 14 — padrões 1, 4, 5, 12, 23, 26, 33, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | Desvios: #39→E (Integrações já têm fallbacks reais: gerador local de QR sem lib, armazenamento em disco sem provedor externo, idempotência no webhook Pix) |
| 30 | IA assistiva com supervisão humana *(contexto: assistência por IA)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 31 | Experimentos de produto e métricas *(contexto: experimento de produto)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 32 | Gamificação ética e fidelização *(contexto: fidelização)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 33 | Ferramentas para eventos de base e várzea *(contexto: futebol de várzea)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 34 | Ensaios individuais, times e retratos *(contexto: ensaios)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 35 | Vídeo, reels e conteúdo multimídia *(contexto: conteúdo multimídia)* | 30 de 50 — padrões 2, 6, 8, 9, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 16 — padrões 1, 4, 5, 10, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | Vídeo tem catálogo com video_delivery, porém sem transcodificação/streaming; promessas de processamento de mídia devem ser evitadas (V6 #171-180). Desvios: #10→P (Lote e pipeline existem para fotos; vídeo não tem fila/pipeline (V6 #173) — ideias pesadas de mídia são incompatíveis com o deploy atual) |
| 36 | Licenciamento, uso de imagem e contratos *(contexto: licenciamento)* | 30 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 49 | 16 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 48, 50 | 4 — padrões 3, 7, 24, 32 | Desvios: #48→P (Aprovações de produção são rastreadas, mas contratos/assinaturas/uso de imagem não existem (V6 #151-160 NI)) |
| 37 | Backup, continuidade e recuperação *(contexto: continuidade)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 38 | Administração multiusuário e permissões *(contexto: controle de acesso)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | — |
| 39 | Preparação para VPS, Netlify e ambientes *(contexto: deploy)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | Preparação para VPS/Netlify: Dockerfile, compose.yaml, Netlify wrapper e production-check existem e são validados a cada build. |
| 40 | Ideias experimentais e diferenciais premium *(contexto: experiência premium)* | 31 de 50 — padrões 2, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 28, 29, 30, 31, 34, 35, 36, 37, 38, 43, 44, 48, 49 | 15 — padrões 1, 4, 5, 12, 23, 26, 33, 39, 40, 41, 42, 45, 46, 47, 50 | 4 — padrões 3, 7, 24, 32 | Modo demo (V6 #248) e painel de roadmap (V6 #250) permanecem NI; /api/simulate cobre simulação de impacto no painel. |

## Cálculo das 2.000 classificações

- Base antes da Fase 1 (registro histórico): 31 E × 40 = 1240 · 15 P × 40 = 600 · 4 A × 40 = 160.
- Base atual (pós-Fase 1): 39 E × 40 = 1560 · 11 P × 40 = 440 · 0 A × 40 = 0.
- Desvios: ctx 29 #39 P→E; ctx 35 #10 E→P; ctx 36 #48 E→P. Total líquido: +1 E, +2 P.
- **Resultado final das 2.000 (pós-Fase 1): 1560 E · 440 P · 0 A.** (*) Registro histórico pré-Fase 1: 1241 E · 602 P · 157 A.

(*) Contagem aritmética por padrão: cada ideia herda o status do padrão no seu contexto, corrigido pelo desvio. A leitura de valor real é a da seção "Resumo global" + matriz.

## Duplicidades e priorização

1. **Duplicadas por construção:** os 50 padrões repetem 40×; os padrões já entregues nesta release (work-items, saved-filters, shortcuts, timeline, notes, health-operational, exceptions, summary, nl-search, compare-periods, simulate, funil/zero-searches) fazem as respectivas 40 variações ficarem duplicadas entre si e do inventário V6 quando a variação não muda nada além do rótulo do contexto.
2. **Fases sugeridas (pequenas, testáveis, com rollback):**
   - F1 — fechar P de maior alcance: metas configuráveis (#26), notificação por evento (#41), agrupamento de notificações (#42).
   - F2 — comparador lado a lado (#4) e histórico visual por item (#5), reaproveitando hash perceptual + audit_logs.
   - F3 — execução do purge de retenção (#47) e guia de resolução na interface (#40).
   - F4 — decisões de produto: papel organizador (ctx 13), ingestão de vídeo (ctx 35), contratos/assinaturas (ctx 36) e demo (ctx 40).
3. **Não espalhar 40 implementações idênticas:** cada padrão deve ser implementado no nível de plataforma (ex.: retornar `timeline` no objeto de eventos, `notas` em nível de módulo) e exposto por contexto na UI, evitando 40 forks de código.

## Aplicação da Fase 1 — 21/10/2026

Implementada no nível de plataforma (os 40 contextos herdam): **padrões 3, 7, 24, 26, 32, 40, 42 e 47 passaram a “já existe”**, encerrando todos os 4 padrões “ausentes” do dossiê. A seção “Matriz por contexto” acima mantém o registro pré-aplicação para rastreabilidade; após a Fase 1, os padrões promovidos aplicam-se a todos os contextos. Detalhes: migration de referência `migrations/003_2000_plataforma.sql`, código em `src/app.mjs`/`src/db.mjs`, UI em `public/js/admin.js` e testes e2e “2K:” em `tests/e2e.mjs`. Continuam parciais (F2 sugerida): 1, 4, 5, 12, 23, 33, 39, 41, 45, 46, 50.

