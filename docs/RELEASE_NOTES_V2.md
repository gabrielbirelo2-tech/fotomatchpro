# FotoMatch Pro v2.13 — Compra livre de fotos + implantação no Netlify e VPS

- **Compra livre (flexível):** o cliente compra 1, 2, 5, 10 ou **qualquer quantidade** de fotos — sem ser obrigado a pacote fechado ou coleção completa. A opção **Todas as fotos** continua disponível como escolha do cliente, nunca obrigatória.
- **Faixas de preço por evento, configuradas no painel** (aba Pacotes → “Compra livre (flexível)”): “1 foto = R$ X”, “2 a 4 = R$ Y”, “5 ou mais = R$ Z” e preço opcional da coleção completa. **Nenhum preço fixo no código** — o padrão vem das configurações globais (`pkg_price_*`) e o admin edita por evento.
- O cálculo é **sempre no servidor**: seleção alterada, desmarcar fotos e quantidade mudam de faixa automaticamente; o cliente revisa quantidade e valor antes de pagar.
- Segurança reforçada da seleção: seleção com fotos repetidas agora é **rejeitada com 400** (antes era deduplicada em silêncio, o que poderia deixar valor e contagem divergentes).
- Liberação continua blindada e testada: só as fotos do pedido liberam download; cancelamento antes do pagamento nunca libera nada; reembolso revoga entrega.
- **Netlify:** `netlify.toml` + função proxy `netlify/functions/api.mjs` (`/api/*`, `/media/*`, `/cover/*` → backend via `API_ORIGIN`) + guia [deploy](DEPLOY_NETLIFY.md).
- **VPS Linux:** `deploy/vps/` com `install.sh` (Node 22 + systemd + Nginx + `.env` de produção), serviço `fotomatch.service` com reinício automático, `nginx.conf` para HTTPS/Let's Encrypt e cron de **backup diário** com retenção de 30 dias; guia [deploy](DEPLOY_VPS_LINUX.md).
- **LGPD/segurança:** `.env.example` revisado sem nenhum segredo real; consentimento explícito de selfie mantido e a comparação facial continua **100% no navegador** — o servidor nunca recebe a imagem biométrica, apenas verificações pré-processadas.
- Testes: **59/59** no e2e completo, incluindo 7 novos cenários de compra flexível (1 foto, 3, faixa aberta 5+, quantidade sem faixa → 400, coleção opcional, cancelamento pré-pagamento, liberação pós-pagamento).
- `APP_SECRET`, `PIX_WEBHOOK_SECRET`, `RECOVERY_*` e credenciais R2 continuam fora do código e do ZIP; em produção o servidor recusa segredos de desenvolvimento.

# FotoMatch Pro v2.12 — Auditória completa V6.1

- Bug real corrigido: **QR Code Pix** para payloads EMV reais (>78 bytes) — reimplementado com biblioteca `qrcode` 1.5.4 + fallback local; `/api/qr.svg` nunca mais 500.
- Bug real corrigido: **exportação CSV** de relatórios (`csvSafe is not defined`).
- Novos recursos: diagnóstico de **buscas sem resultado**, **funil de carrinho** (seleção/checkout) no dashboard com evento nos cards da galeria, **visão operacional da agenda** (futuras/hoje/atrasadas/concluídas), **propostas aguardando resposta** (+dias), **taxa de recompra** e **tempo médio até pagamento**.
- Auditoria de 250 requisitos (203 obrigatórios + 47 MC/MV): 224 aprovados, 12 corrigidos e testados, 0 pendentes, 14 bloqueados por dependência externa claramente identificada (ver `docs/RELATORIO_COMPLETO.md`).

# FotoMatch Pro v2.11 — Pipeline de produção (V6.0)

- Pipeline visual de produção por foto: importada → selecionada → em edição → revisão → aprovada → publicada / rejeitada, com notas e relatório de produtividade + manifesto CSV do lote.
- Upload em lote com fila paralela, retry automático, detecção de duplicadas por hash perceptual.
- Arquivamento/restauração de eventos, limpeza de storage órfão e SAP dados usados por pedidos (protegido pelo e2e).

# FotoMatch Pro v2.14 — Área de Operações no painel

- Nova área **Operações** no painel: fila de trabalho adaptativa (reordenável por prazo, impacto, esforço ou mais recente, com score que prioriza atrasados), resumo executivo automático, painel de saúde operacional (pedidos aguardando, entregas vencidas, itens atrasados) e painel de exceções (fotos com camisa sem jogador, pedidos sem itens, eventos ativos sem capa ou pacotes).
- Aba **Registro & notas** no editor de evento: linha do tempo com tipos (nota, publicação, pagamento, upload, decisão) e notas internas visíveis só para a equipe, com fixar no topo.
- **Filtros salvos** na página de Pedidos: salve combinações de filtros (cliente, forma de pagamento, status, evento, datas, valores) com nome e reutilize com um clique.
- Atalhos configuráveis por usuário (`/api/shortcuts`) disponíveis na API do painel.
- Correção: ordenação da fila por prazo/impacto/esforço (SQL inválido e score invertido) e contagem de eventos desatualizados na saúde operacional.
- Suíte de aceitação ampliada: **64 testes** (5 novos cobrindo fila, notas, timeline, filtros salvos, atalhos, saúde, exceções e resumo).

# FotoMatch Pro v2.2 — Pagamento em dinheiro

- Visual v2.3.0: identidade “arena esportiva premium” aplicada ao painel, login, eventos, galeria, carrinho e pagamento, com melhor destaque no celular.
- Melhoria v2.2.2: o inicializador do Windows identifica o IP da máquina, abre o sistema pelo endereço da rede e copia automaticamente o link para compartilhamento no WhatsApp.
- Correção v2.2.1: o cache da PWA agora é renovado automaticamente para exibir a nova opção.
- O checkout agora oferece **Dinheiro** junto de Pix e “Combinar com fotógrafo”.
- Pedidos em dinheiro ficam como **Aguardando pagamento** até a equipe confirmar o recebimento.
- O painel mostra a forma de pagamento em uma coluna própria.
- Novo filtro **Pagamento em dinheiro** para localizar rapidamente quem escolheu essa opção.
- Ao confirmar o pedido como **Pago**, a entrega das fotos é liberada pelo fluxo seguro já existente.

# FotoMatch Pro v2.1 — Correção de entrega ao cliente

- A tela pública do pedido agora exibe **BAIXAR MINHAS FOTOS** quando o pagamento estiver confirmado.
- Pedidos novos recebem um token privado de acesso ao consultar o pedido.
- Pedidos antigos continuam funcionando: o cliente confirma o mesmo WhatsApp usado no pedido e recebe o link privado de entrega.
- O link de entrega continua liberando somente as fotos compradas, sem marca d’água, com download individual e ZIP.
- O número do pedido sozinho não libera os arquivos originais.

# FotoMatch Pro 2.0 — Release de produção

## Estado desta release

Esta release reúne o modo local e a configuração de produção no mesmo projeto. O servidor usa Node.js 22+, SQLite para metadados e sessões, e oferece armazenamento local ou Cloudflare R2 para objetos.

O modo `PRODUCTION_STRICT=true` impede a inicialização quando uma integração marcada como obrigatória está sem configuração. Credenciais reais nunca são incluídas no código ou no ZIP.

## Validações executadas

- 34 testes de aceitação ponta a ponta do backend/API;
- 40 contratos de interface e imports principais;
- verificação de sintaxe dos arquivos JavaScript;
- build da interface;
- teste do validador de produção com banco e armazenamento graváveis.

O smoke test visual por Chromium não pôde ser concluído neste ambiente porque a política do navegador bloqueia acesso a `127.0.0.1`. Por isso, a release inclui `TESTAR.bat` e `docs/ACEITACAO.md` para a última conferência visual no computador/servidor de destino.

## Integrações externas que exigem credenciais do proprietário

- Cloudflare R2: conta, access key, secret e bucket;
- recuperação por e-mail: endpoint/webhook do provedor escolhido;
- IA semântica esportiva: endpoint compatível com o contrato documentado;
- confirmação Pix automática: segredo do webhook e configuração no provedor Pix.

Sem essas credenciais não é seguro inventar valores. A aplicação continua testável localmente; no perfil de produção de exemplo, R2, recuperação e IA são marcados como obrigatórios e o servidor bloqueia a subida se estiverem ausentes.

## Entrega pós-pagamento

Pedidos pagos recebem link privado de entrega. O cliente pode baixar individualmente ou em ZIP apenas os originais pertencentes ao pedido. Antes do pagamento, o download é bloqueado; fotos não compradas permanecem inacessíveis pelo token do pedido.

## v2.15 — Aplicação da Fase 1 das 2.000 ideias
- **Desfazer**: exclusões (notas, atalhos, filtros, templates, usuários, times, cupons, serviços, propostas, itens da fila) ficam restauráveis por 30 minutos na página Operações.
- **Pipeline de produção**: novo estado **Triagem** para revisão em duas passagens (tecla T).
- **Modo demo**: evento isolado com fotos e pedidos 100% fictícios, criado/removível em Operações — nada público é afetado.
- **Metas**: meta mensal de receita com progresso no Dashboard e SLA de entrega na Saúde operacional.
- **Notificações**: preferências por perfil (silenciar tipos) e agrupamento de avisos repetidos (×N).
- **Retenção**: limpeza de manutenção agora executa o purge conforme a configuração.
- **Modo foco**: esconde painéis secundários para tarefas longas; e **Guia de resolução** com passos para os erros frequentes.
