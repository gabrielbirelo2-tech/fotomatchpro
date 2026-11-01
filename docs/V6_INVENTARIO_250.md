# FotoMatch Pro — Inventário das 250 funcionalidades (Prompt Mestre V6.0)

**Versão de referência:** 2.12.0 (baseline V6.0 em 2.11.0) · **Data:** 19/10/2026
**Estados:** `JEV` já existente e validado · `MC` novo e concluído (com testes) · `MV` melhorado e validado · `P` parcial · `B` bloqueado · `NI` não iniciado · `NA` não aplicável.
Cada item foi comparado com o código real (src/app.mjs, src/db.mjs, public/js/*, tests/*). Nada aqui é estimativa de mercado.

## Módulo 1 — Produção fotográfica (1–10)
1. Pipeline visual de produção — **MC** (estados importada→selecionada→em edição→revisão→aprovada→publicada/rejeitada; colunas `production_status/updated_at/note`; API `POST /api/events/:id/photos/batch{action:'production'}`; 3 testes e2e novos)
2. Seleção rápida por teclado — **MC** (teclas 1–6 movem lote selecionado; 0 limpa; ignorado em inputs/selects)
3. Comparação lado a lado de semelhantes — **P** (grupos por hash perceptual já renderizados em “Organização & IA”; sem comparador dedicado)
4. Marcações favoritas/rejeitadas/pendentes — **MV** (rejeitada novo no pipeline; destaque e oclusão já existiam)
5. Sequências de jogada — **JEV** (agrupamento por `sequence_key` no painel)
6. Detecção de desfoque/exposição/semelhança — **JEV** (flags de qualidade locais no navegador)
7. Presets de edição/classificação por tipo — **P** (presets de capa/marca d’água por template; classificação não)
8. Fila com prioridade e recuperação de falhas — **JEV** (3 workers, retry 3×, pausar/reenviar falhas; prioridade por usuário não configurável)
9. Histórico por fotografia — **P** (`audit_logs` registra lotes; sem histórico dedicado por foto)
10. Relatório de produtividade por lote — **MC** (`GET /api/events/:id/production` com totais por estado e pendentes)

## Módulo 2 — Ingestão e arquivos (11–20)
11. Importação de pastas inteiras — **NI**
12. Duplicatas por hash/nome repetido — **P** (hash perceptual com aviso por item; nomes repetidos apenas avisados)
13. Manifesto do lote — **MC** (CSV auditado com estado/nota/datas + JSON no relatório)
14. Pausa/retomada/reenvio seletivo — **JEV**
15. Verificação de integridade pós-cópia — **NI** (sem checksum)
16. Previews/miniaturas/entrega configuráveis — **JEV** (original/preview WebP com marca d’água/thumb)
17. Conversão de formatos — **B** (exigiria `sharp` obrigatório; hoje é devDependency opcional)
18. Órfãos/corrompidos/ausentes — **P** (`/api/maintenance/cleanup` remove órfãos; corruptos/ausentes não detectados)
19. Organização por evento/data/equipe/sessão — **P** (existente; “partida” mapeada a evento)
20. Migração local↔R2 com rollback — **B** (sem credenciais R2 validadas nesta máquina; ferramenta não implementada)

## Módulo 3 — IA esportiva (21–30)
21. Classificação por modalidade — **P** (categoria manual + template; assistiva ausente)
22. Momentos (comemoração/disputa) — **P** (heurística destaque/sequência; sem classificação semântica sem provedor)
23. Desfoque assistido — **JEV** (flags locais)
24. Sequências visuais semelhantes — **JEV** (hash perceptual)
25. Sugestões de tags/descrições — **P** (`/api/ai/suggest` local + provedor opcional, sempre com revisão humana)
26. Identificação de camisa assistida — **P** (camisa manual; OCR/DNN não implementado)
27. Pesquisa por características visuais não sensíveis — **JEV** (selfie indexado localmente, assinatura não enviada ao servidor)
28. Priorização para revisão editorial — **P** (flags guiam; sem fila priorizada)
29. Sugestão de capas — **JEV** (capa automática por template + escolha da galeria)
30. Painel de custo/precisão/limitações de IA — **P** (nota e provedor exibidos; sem métricas de custo/precisão agregadas)

## Módulo 4 — Busca avançada (31–40)
31. Busca por nome/equipe/campeonato/data/categoria — **JEV**
32. Busca por número de camisa — **JEV**
33. Filtros combinados — **JEV** (página de eventos pública: q/esporte/time/campeonato/temporada/data)
34. Busca por tags — **P** (tags ficam no painel; galeria filtra categoria/camisa/jogador)
35. Histórico de pesquisas do cliente — **NI**
36. Pesquisa por selfie com controles — **JEV** (consentimento obrigatório + docs LGPD)
37. Semelhantes à foto selecionada (público) — **P** (apenas no painel)
38. Filtros favoritas/destaques/recém-publicadas — **P** (favoritas/destaque existem; recém-publicadas sem filtro)
39. Pesquisa administrativa por identificador/arquivo — **P** (pesquisa global inclui pedidos/eventos/clientes; nome original só na lista)
40. Diagnóstico de buscas sem resultado — **MC** (tabela `search_logs` + `GET /api/reports/zero-searches` + card no dashboard; registra eventos e galerias com 0 resultados; teste e2e)

## Módulo 5 — Experiência das galerias (41–50)
41. Layout configurável por evento — **NI** (grid único)
42. Modo compacto — **JEV** (grade densa + lazy loading)
43. Visualização ampliada acessível — **JEV** (lightbox zoom/pinch)
44. Seleção múltipla otimizada para celular — **JEV** (bottom-cart, chips)
45. Favoritos por link seguro — **JEV** (token público scrim)
46. Coleções pessoais persistidas — **NI**
47. Salvamento de progresso de seleção — **P** (favoritos salvos no servidor; seleção do carrinho parcial)
48. Navegação por equipe/jogador/categoria — **JEV**
49. Capas/destaques editoriais — **P** (capa e destaque existem; seção configurável não)
50. Estados de carregamento/erro/indisponível — **JEV**

## Módulo 6 — Loja e checkout (51–60)
51. Pacotes por evento — **JEV**
52. Avulsas + coleções + extras — **P** (extras com preço/teto; combinações limitadas ao pacote)
53. Comparação de pacotes com economia — **P** (upgrade automático ao melhor custo; comparação visual não)
54. Carrinho persistente — **P** (favoritos persistem; carrinho completo resiste por sessão local)
55. Validação de preço/disponibilidade no servidor — **JEV** (preço recalculado no servidor; teto R$10)
56. Cupons por evento/campanha/grupo — **JEV** (evento/time/primeiros X/expiração/usos)
57. Promoções com regras/validade/limites — **JEV** (por evento com validade)
58. Recuperação de carrinho abandonado — **NI**
59. Checkout mobile — **JEV** (testes visuais coverem)
60. Relatório de abandono por etapa — **MC** (funil instrumentado no servidor: `POST /api/public/funnel` com estágios seleção→checkout→pedidos, card no dashboard; exibição por etapa no painel; teste e2e)

## Módulo 7 — Vendas (61–70)
61. Ofertas complementares no checkout — **NI**
62. Sugestão de pacote melhor — **JEV** (upgrade automático no carrinho)
63. Campanhas para baixa conversão — **NI**
64. Relatórios por evento/equipe/pacote/período — **JEV** (byEvent/monthly/coupons/campaigns)
65. Preço médio por pedido — **JEV** (ticket médio no dashboard)
66. Comparação entre pacotes — **JEV** (“Pacotes mais vendidos”)
67. Cupons de recompra elegíveis — **NI**
68. Campanhas de lançamento de galerias — **NI**
69. Lista de opt-in para novidades — **NI**
70. Testes A/B controlados — **NI**

## Módulo 8 — Pagamentos/entrega (71–80)
71. Histórico financeiro por pedido — **P** (`payment_*`, audit, recibo PDF; timeline dedicada não)
72. Conciliação com provedor — **P** (webhook com idempotência/referência; conciliador real exige gateway)
73. Webhooks duplicados/fora de ordem — **JEV** (409 valor errado; idempotência testada)
74. Painel de pendentes — **JEV** (filtro “A receber” + pagamento manual)
75. Confirmação manual auditável — **JEV** (status + audit_log)
76. Expiração de links de entrega — **JEV** (`delivery_expires_at` validado no servidor)
77. Revogação após reembolso — **JEV** (403 testado)
78. Relatório de falhas de download — **NI** (sem instrumentação)
79. Reenvio seguro de links — **P** (página do pedido como fonte de verdade; clamar entrega exige WhatsApp)
80. Reconciliação pedidos↔itens↔arquivos — **P** (rollback de contadores no reembolso; relatório formal não)

## Módulo 9 — Serviços/videomaker (81–90)
81. Catálogo completo foto+vídeo — **JEV** (4 seeds com vídeo)
82. Pacotes com duração/entregáveis/equipe — **JEV** (includes/duration/lead_time)
83. Adicionais (edição/extra/prioridade) — **NI**
84. Orçamento composto (data/local/duração) — **NI** (orçamento é solicitação manual)
85. Deslocamento configurável — **NI**
86. Sinal, saldo e vencimentos — **P** (sinal com estado em propostas; saldo/vencimentos não)
87. Propostas com itens e modelos — **JEV** (propostas + catálogo; modelos reutilizáveis não)
88. Aceite + histórico de versões — **P** (aceite com mensagem e data; versões não)
89. Checklist por trabalho — **P** (checklist de publicação de galerias; de cobertura não)
90. Pós-venda (entrega/avaliação/retorno) — **P** (avaliação pós-entrega; fluxo de retorno não)

## Módulo 10 — Agenda (91–100)
91. Calendário mensal/semanal/diário — **NI** (lista por data)
92. Disponibilidade por tipo de serviço — **P** (config única)
93. Bloqueios — **JEV**
94. Buffer de deslocamento/preparação — **NI**
95. Alertas de conflito — **JEV** (409 em reserva/conirmação/reagendamento)
96. Reagendamento com histórico — **JEV** (PUT + audit)
97. Confirmação/cancelamento com regras — **JEV**
98. Lista de espera — **NI**
99. Lembretes configuráveis — **NI**
100. Visão operacional (futuros/atrasados/concluídos) — **MV** (`operational` em `/api/bookings` com futuras/hoje/atrasadas/concluídas + flag `atrasada` por reserva; teste e2e)

## Módulo 11 — CRM (101–110)
101. Perfil comercial completo — **P** (nome/WhatsApp/instagram/histórico)
102. Histórico de compras/orçamentos — **JEV** (pedidos por cliente + eventos)
103. Linha do tempo de interações — **NI**
104. Segmentação com consentimento — **NI**
105. Registro de problemas — **NI**
106. Tarefas de acompanhamento — **NI**
107. Lembretes de propostas sem resposta — **MV** (resumo `awaitingReply`/`awaitingDays` na API com dias em aberto; envio automático de mensagem permanece ausente)
108. Clientes recorrentes — **JEV** (flag frequente + métricas)
109. Avaliações/feedback — **JEV**
110. Painel de retenção/recompra — **P** (flag frequente; taxa de recompra não calculada)

## Módulo 12 — Marketing (111–120)
111. Campanhas por origem — **JEV** (visitas/pedidos/vendas por canal)
112. Links rastreáveis — **P** (`utm_source` capturado; construtor de links não)
113. QR por campanha — **P** (QR por evento/jogador/time; por campanha não)
114. Páginas de divulgação — **JEV**
115. Modelos de WhatsApp — **P** (links pré-preenchidos em pedidos/agenda/proposta; biblioteca não)
116. Modelos para redes sociais — **NI**
117. Calendário editorial — **NI**
118. Relatório por origem — **JEV**
119. Biblioteca de materiais — **NI**
120. Consentimento/descadastro — **P** (privacy_text; lista de opt-out não)

## Módulo 13 — Equipes/atletas/campeonatos (121–130)
121. Página pública do time — **JEV**
122. Perfil do atleta — **JEV**
123. Histórico de partidas/galerias — **JEV**
124. Temporadas — **JEV**
125. Calendário de campeonatos — **P** (rodadas listadas; sem calendário)
126. Associação partida/equipe/galeria — **JEV**
127. Pesquisa por camisa — **JEV**
128. Links compartilháveis + QR — **JEV**
129. Vendas por equipe — **P** (por canal; por equipe via relatório separado não)
130. Importação de tabelas esportivas — **NI**

## Módulo 14 — Portal do organizador (131–140)
131–140 — **NI** (exigiria novo papel `organizador` + área isolada; área admin atual serve o próprio estúdio; parcial em 134 pois relatórios por evento já existem para a equipe interna)

## Módulo 15 — Financeiro (141–150)
141. Despesas por cobertura — **NI**
142. Deslocamento/hospedagem/alimentação — **NI**
143. Custos de edição/colaboradores — **NI**
144. Receita bruta por período — **JEV** (hoje/mês/total)
145. Descontos/reembolsos/taxas — **P** (desconto e reembolsos registrados; taxas de provedor não)
146. Resultado operacional por trabalho — **NI**
147. Valores a receber — **P** (sinais pendentes; ficha de recebíveis não)
148. Pagamentos a colaboradores — **NI**
149. Comparativo de rentabilidade — **NI**
150. Exportação financeira com trilha — **P** (exportação de pedidos auditável; financeiro propriamente dito não — não se apresentam estimativas como lucro contábil)

## Módulo 16 — Contratos (151–160)
151–160 — **NI** (documentos/assinatura; assinatura simples nunca seria divulgada como eletrônica qualificada)

## Módulo 17 — Equipe e tarefas (161–170)
161–163,165,166,168,169 — **NI** (distribuição de tarefas; agenda compartilhada por permissões parcial via roles)
164. Checklist por tipo de evento — **P** (checklist de publicação)
167. Comentários internos — **NI**
170. Histórico por usuário — **JEV** (`audit_logs` com user_name)

## Módulo 18 — Vídeo (171–180)
171–172,174–180 — **NI** (projetos/entrega de vídeo)
173. Pipeline edição/revisão/aprovação — **P** (pipeline de fotos implementado nesta versão; vídeo não — sem promessa de transcodificação/streaming)
176. Pacotes de vídeo — **P** (catálogo com `video_delivery`, preço sob consulta)

## Módulo 19 — Produtos físicos (181–190)
181–190 — **NI** (pedidos atualmente só digitais; exigiria overlay de itens físicos + estados de produção)

## Módulo 20 — BI (191–200)
191. Indicadores verificáveis — **JEV**
192. Funil visitas→checkout→pedidos — **MV** (visitas + conversão + funil seleção/checkout/pedidos instrumentado e exibido no dashboard)
193. Comparativo de períodos — **NI**
194. Receita por evento — **JEV**
195. Conversão por canal — **JEV**
196. Desempenho por pacote — **JEV**
197. Taxa de recompra — **MV** (percentual no dashboard e na lista de clientes; teste e2e)
198. Tempo médio compra→entrega — **MC** (coluna `paid_at` com idempotência no webhook Pix e confirmação manual; métrica `avgPaidDays` pedido→confirmação no dashboard; teste e2e)
199. Alertas de queda — **NI**
200. Exportações com definições de métricas — **P** (CSV/PDF/XLSX; dicionário de métricas em docs parciais)

## Módulo 21 — Automação (201–210)
201. Publicar galerias aprovadas automaticamente — **P** (checklist manual de publicação)
202. Arquivamento por critérios — **JEV** (`auto_archive`)
203. Lembretes de trabalhos futuros — **P** (notificações internas; lembretes automáticos não)
204. Notificação de upload concluído — **P** (aviso a cada 25; conclusão final silenciosa via UI)
205. Alertas de falhas de processamento — **P** (toast por upload; agregado não)
206. Verificação programada de integridade — **NI**
207. Relatórios automáticos de fechamento — **NI**
208. Lote com pré-visualização/confirmação para destrutivos — **JEV** (`confirmModal` para exclusões)
209. Reprocessamento seletivo de erros — **JEV** (reenviar falhas/itens)
210. Painel de execuções/falhas de automação — **NI**

## Módulo 22 — Segurança (211–220)
211. Revisão de permissões por rota — **P** (roles por rotas existentes; revisão formal pendente)
212. Expiração/revogação de sessões — **P** (TTL por sessão; revogação na troca de senha; revogação administrativa individual ausente)
213. Controle extra para ações críticas — **NI**
214. Limites de requisições — **P** (login/recover/bookings/decisão; limites configuráveis não)
215. Auditoria de exportações/sensíveis — **MV** (manifesto CSV agora audita exportação; logs de webhooks/refunds existentes)
216. Política de retenção — **P** (`data_retention_days` configurável; execução de purge não)
217. Acesso/correção/exclusão LGPD — **P** (documentado em IA_E_CONSENTIMENTO; rotinas operacionais não)
218. Proteção de arquivos/URLs temporárias — **JEV** (originais 401 sem login; links HMAC com expiração/revogação)
219. Segredos e rotação — **P** (.env fora do repositório; rotação manual)
220. Relatório de segurança/incidentes — **NI**

## Módulo 23 — Infraestrutura (221–230)
221. Saúde — **JEV** (`/api/health`)
222. Disco/capacidade — **JEV** (readiness com statfs e limite)
223. Alertas de falha de backup — **P** (backup manual/cron; alerta de falha não)
224. Testes periódicos de restauração — **P** (restore testado em e2e; agendamento isolado não)
225. Jobs em andamento/falhas — **P** (fila de upload no cliente; fila server-side não)
226. Métricas de latência/erros — **P** (logs JSON estruturados; métricas agregadas não)
227. Recuperação após interrupção — **P** (runbook rollback em PRODUCAO_V3)
228. Migrações verificáveis — **JEV** (idempotentes no boot)
229. Validação de configuração — **JEV** (`production-check`)
230. Relatório de prontidão — **JEV** (`/api/system/readiness`)

## Módulo 24 — Personalização/UX (231–240)
231. Identidade personalizada — **P** (nome/logo/cidade/whatsapp editáveis; cores por CSS var fixas em dark/light)
232. Editor de landing — **P** (hero/destaque/CTA editáveis; seções/FAQ fixos)
233. Temas — **JEV**
234. Preferências por usuário admin — **NI**
235. Navegação por teclado — **MV** (atalhos do pipeline novo; base de focus já existente)
236. Acessibilidade — **JEV** (focus-visible, reduced-motion, aria)
237. Estados vazios orientados — **JEV**
238. Ajuda contextual — **NI**
239. Tour inicial — **NI**
240. Preferências de notificação — **P** (som ligável/desligável; granular não)

## Módulo 25 — Crescimento (241–250)
241–248 — **NI** (parceiros/afiliados; API pública documentada; webhooks externos; calendários; importadores; migração; demo)
249. Relatório de maturidade — **MC** (este inventário + RELATORIO_COMPLETO)
250. Painel de roadmap — **NI** (este documento é a fonte; painel visual não)

## Resumo executável
- **Novos e concluídos (MC/MV):** itens 1, 2, 4, 10, 13, 40, 60, 198 (MC) e 100, 107, 192, 197, 215, 235, 249 (MV/MC anteriores) — totais: **15 MC/MV · 71 JEV · 63 P · 2 B · 99 NI = 250** — Módulo 1 completo no recorte end-to-end (dados + API + escopo + UI + teclado + relatório + manifesto + testes).
- **Correções de defeitos reais nesta versão (18/10/2026):** QR Code do Pix quebrado para payloads reais (gerador limitado a 78 bytes → reimplementado com a biblioteca `qrcode` + fallback local; 2 testes e2e); export CSV de relatórios retornando 500 (`csvSafe` não definido → corrigido); ambos corrigidos, testados e comprovados em instância isolada.
- **Bloqueados:** 17, 20 (exigem `sharp`/credenciais R2); **NI com dependência externa:** 84/85/131–140/151–160/181–190/241–248.
