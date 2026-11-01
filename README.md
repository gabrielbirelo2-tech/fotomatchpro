# FotoMatch Pro v2.2 — release full-stack

Sistema para fotógrafos esportivos criarem eventos, processarem centenas de fotos, publicarem galerias protegidas, receberem pedidos e entregarem somente os originais comprados após o pagamento.

## Abrir localmente no Windows

1. Instale Node.js 22.5 ou superior.
2. Execute `INSTALAR.bat`.
3. Execute `ABRIR_LOCAL.bat`.
4. O endereço com o IP da máquina será aberto e copiado automaticamente. Envie esse link pelo WhatsApp para os aparelhos conectados à mesma rede Wi-Fi.
5. Crie o primeiro proprietário na tela inicial.

Se o Firewall do Windows pedir autorização, permita o Node.js em **Redes privadas**.

Não é necessário `npm install`. O projeto utiliza APIs nativas do Node.js, inclusive `node:sqlite`.

Dados locais: `data/fotomatch.sqlite`. Arquivos locais: `uploads/`.

## O que está integrado

- autenticação, sessão HttpOnly, logout, recuperação e permissões por função;
- dashboard com dados reais, conversão, atividade e ranking;
- eventos: criar, editar, duplicar, rascunho, publicar, pausar, encerrar, arquivar, restaurar, senha e expiração;
- modo jogo, times, jogadores, campeonatos, temporadas e busca por camisa;
- capa manual, capa por foto da galeria e seis geradores automáticos distintos;
- presets padrão e presets personalizados;
- upload múltiplo com fila, progresso, pausa/continuação, falhas/reenvio;
- original, preview WebP e thumbnail separados; preview/thumbnail recebem marca d'água;
- galeria responsiva, lazy loading, paginação, lightbox, teclado, favoritos e seleção persistente;
- pacotes, pacote inteligente, extras, promoções, comparador e teto de R$ 10,00;
- cupons por evento/time, validade, limite e primeiros X clientes;
- tags e organização em lote, mover/excluir/ocultar/destacar;
- análise de qualidade, hash perceptual, semelhantes e sequências;
- busca visual por selfie processada no navegador com consentimento, sem armazenar a selfie;
- adaptador de IA esportiva com revisão manual antes de gravar sugestões;
- pedidos, busca/filtros, nomes originais exatos, TXT/CSV;
- Pix Copia e Cola + QR Code e webhook autenticado para confirmação de pagamento;
- WhatsApp e compartilhamento de evento/foto/favoritos;
- entrega pós-pagamento por link assinado, original individual e ZIP;
- clientes, histórico, selo de recorrência e avaliações;
- relatórios CSV, XLSX OOXML real e PDF;
- origem, conversão, notificações, som e auditoria;
- armazenamento local ou Cloudflare R2 via SigV4, medição e limpeza de órfãos;
- página pública do fotógrafo, eventos, jogador, time, campeonato e temporada;
- PWA com ícones 192/512, service worker e instalação;
- Docker, Compose, scripts Windows, `.env` e validação de produção.

## Testes

Execute `TESTAR.bat` ou:

```bash
npm run check          # sintaxe de todos os .mjs/.js
npm test               # E2E completo (43 testes)
npm run test:contract  # contrato da UI (40 recursos)
npm run test:ui        # smoke visual headless (requer Chromium/Edge)
npm run test:services  # serviços/agenda visual (requer Chromium/Edge)
npm run build          # gera release/
```

No Windows, os testes visuais usem o Edge automaticamente via `CHROMIUM_PATH`, por exemplo:
`CHROMIUM_PATH="C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" npm run test:ui`

O E2E usa banco/arquivos temporários e não altera seu banco principal. O teste de contrato verifica recursos e imports da interface.

## Backup e restauração (v2.9)

```bash
node scripts/backup.mjs              # snapshot consistente (VACUUM INTO) em data/backups
node scripts/backup.mjs D:/bk        # destino personalizado
node scripts/restore.mjs data/backups/arquivo.sqlite   # restaura em DATA_DIR
node scripts/restore.mjs bk.sqlite --overwrite         # sobrescreve banco existente (pede confirmacao)
```

Backup copia o banco (consistente mesmo com o servidor rodando) e a pasta de uploads. Mantém os últimos `BACKUP_KEEP` (padrão 7) conjuntos. Documentado em detalhe em `docs/PRODUCAO_V3.md`.

## CRM e marketing (v2.9)

- **Propostas** com itens, validade e **sinal (entrada)**: fluxo ENVIADA → ACEITA/RECUSADA → CONTRATADA, com decisão e consulta disponível pela API pública (endpoint `/api/public/proposals/<código>`); a tela dedicada do painel segue como pendência documentada.
- **Indicação**: todo cliente recebe código `INDxxxxxx`; link `/#/g/<slug>?ind=INDxxxxxx` pré-aplica o cupom de indicação no checkout.
- **Campanhas**: relatório de origem (instagram, whatsapp, direto, utm_source) com visitas, pedidos e vendas por canal.
- **Reembolso**: cancelar pedido pago registra `reembolsado`, revoga o link de entrega e desfaz contadores; recibo em PDF em Pedidos → Recibo.

## Produção

A aplicação completa precisa de um processo Node persistente. Um deploy estático puro no Netlify não executa banco, sessão, API, upload e entrega.

1. Copie `.env.production.example` para `.env`.
2. Preencha domínio, segredo e credenciais externas.
3. Execute `VALIDAR_PRODUCAO.bat` ou `node scripts/production-check.mjs`.
4. Execute `PUBLICAR_PRODUCAO.bat` para gerar `release/`, ou use `docker compose up -d --build`.
5. Em servidor Windows, depois de configurar `.env`, `INICIAR_PRODUCAO.bat` valida e inicia o processo.
5. Configure HTTPS/reverse proxy para a porta 5173.

A configuração de produção de exemplo usa R2 e marca recuperação/IA semântica como obrigatórias. Com `PRODUCTION_STRICT=true`, o servidor recusa inicializar se uma exigência marcada como obrigatória estiver sem configuração. Isso evita colocar no ar uma tela que promete um recurso externo sem o serviço correspondente.

### Credenciais externas

Nenhum ZIP pode conter suas chaves privadas reais. Para ativar no seu domínio:

- R2: `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`;
- recuperação por e-mail: `RECOVERY_WEBHOOK_URL` e, se usado, token;
- IA semântica: `AI_VISION_ENDPOINT` e token;
- confirmação Pix automática: `PIX_WEBHOOK_SECRET` mais o provedor configurado para chamar o webhook.

O Pix também pode ser confirmado manualmente no painel; o QR/Copia e Cola é gerado pelo próprio FotoMatch.

## Entrega das fotos

O cliente nunca recebe o original pela galeria pública. Após o pedido ficar **Pago**, o painel libera um link assinado específico daquele pedido. O cliente pode baixar somente os itens comprados, individualmente ou em ZIP. Uma foto do mesmo evento fora do pedido continua bloqueada.

## Estrutura

- `public/` — frontend/PWA;
- `public/js/` — painel, galeria, páginas públicas e visão computacional;
- `src/` — API, banco, autenticação, armazenamento, Pix, QR, relatórios e segurança;
- `migrations/` — esquema e referência de upgrade;
- `tests/` — aceite/contrato/smoke;
- `scripts/` — check, build e prontidão de produção;
- `docs/DEPLOY_PRODUCAO.md` — implantação;
- `docs/ACEITACAO.md` — checklist manual completo.

## Segurança operacional

Mantenha `APP_SECRET` forte e permanente, `.env` fora do repositório, SQLite em volume persistente e backups testados. Use HTTPS. Os originais são servidos apenas para usuários autorizados ou por entrega assinada de pedido pago.

## Entrega ao cliente após o pagamento (v2.1)

Quando o pedido estiver com pagamento `pago`, a página **Consultar pedido** mostra o botão **BAIXAR MINHAS FOTOS**.

- Pedidos novos guardam um token privado no navegador e abrem a entrega diretamente.
- Em pedidos antigos, o cliente confirma o mesmo WhatsApp informado no checkout.
- A entrega mostra apenas os arquivos comprados, sem marca d’água.
- Há download individual e **Baixar todas em ZIP**.
- O número do pedido sozinho não dá acesso aos originais.
