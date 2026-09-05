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
