# PROMPT MESTRE — FOTOMATCH PRO NOVA VERSÃO

Quero que você desenvolva uma nova versão completa, profissional e funcional do meu sistema chamado **FotoMatch Pro**.

O FotoMatch Pro é uma plataforma para fotógrafos, principalmente fotógrafos esportivos, criarem eventos, enviarem fotos, disponibilizarem galerias para clientes, receberem seleções de fotos e organizarem pedidos.

Quero uma evolução completa do projeto atual. Não quero apenas uma interface ilustrativa. Todas as telas, botões, menus, modais, formulários, filtros e fluxos implementados devem funcionar.

## REGRA PRINCIPAL DESTA SOLICITAÇÃO

**IMPLEMENTE TUDO DE UMA VEZ.**

Não quero Fase 1, Fase 2, Fase 3, Fase 4, MVP parcial, protótipo incompleto ou recursos deixados para depois.

Todos os requisitos descritos neste documento pertencem à **mesma versão final**.

A resposta não deve ser apenas um plano. Quero o projeto completo, com código, estrutura, dependências, arquivos de configuração, banco, backend, frontend, modo local, modo produção, documentação e scripts necessários para executar.

Não use frases como:

- “vamos fazer primeiro...”
- “isso fica para a próxima fase...”
- “podemos adicionar depois...”
- “por enquanto deixei como placeholder...”
- “essa função está apenas preparada...”

Se algo aparece na interface, precisa funcionar.
Se algo está listado como recurso, precisa estar implementado e integrado.


---

# 1. OBJETIVO DO SISTEMA

O fotógrafo cria um evento, adiciona centenas de fotografias e gera um link para os clientes.

O cliente acessa a galeria, visualiza as fotos com marca d'água, escolhe um pacote, seleciona suas fotos e envia o pedido.

O fotógrafo recebe no painel exatamente:

- cliente;
- telefone/WhatsApp;
- Instagram opcional;
- evento;
- pacote;
- valor;
- quantidade;
- nomes originais dos arquivos selecionados;
- data;
- status do pedido.

O pagamento pode ser combinado diretamente com o fotógrafo e o sistema também deve implementar suporte a Pix, incluindo chave, copia e cola, QR Code e status de pagamento, tudo nesta mesma versão.

---

# 2. IDENTIDADE VISUAL

Nome:

**FotoMatch Pro**

Visual:

- moderno;
- premium;
- esportivo;
- profissional;
- rápido;
- responsivo;
- excelente no celular.

Cores principais:

- azul;
- vermelho;
- branco;
- tons escuros para contraste.

Quero uma identidade visual própria, sem parecer template genérico.

Criar:

- logo FotoMatch Pro;
- ícone FM;
- favicon;
- loading animado;
- transições suaves;
- cards modernos;
- ícones consistentes;
- microanimações;
- sombras discretas;
- excelente hierarquia visual.

Adicionar:

- modo claro;
- modo escuro.

---

# 3. PAINEL DO FOTÓGRAFO

Menu lateral:

- Dashboard
- Eventos
- Pedidos
- Clientes
- Relatórios
- Cupons
- Armazenamento
- Configurações

No topo:

- pesquisa global;
- notificações;
- botão “Novo evento”;
- perfil;
- botão “Ver como cliente”.

---

# 4. DASHBOARD

Mostrar:

- vendas hoje;
- vendas no mês;
- vendas totais;
- pedidos hoje;
- pedidos no mês;
- número de clientes;
- fotos vendidas;
- ticket médio;
- conversão;
- eventos ativos;
- armazenamento utilizado.

Adicionar gráficos:

- vendas nos últimos 7 dias;
- vendas mensais;
- pedidos por dia;
- pedidos por evento;
- pacotes mais vendidos;
- origem dos clientes.

Mostrar atividade recente:

- novo pedido;
- pagamento confirmado;
- evento criado;
- upload finalizado;
- cliente novo;
- evento expirando.

---

# 5. EVENTOS

Permitir:

- criar;
- editar;
- duplicar;
- arquivar;
- restaurar;
- excluir;
- pausar;
- publicar;
- colocar em rascunho.

Campos:

- nome;
- tipo;
- campeonato;
- data;
- horário;
- local;
- descrição;
- capa;
- esporte;
- temporada;
- time A;
- time B;
- escudo A;
- escudo B;
- placar opcional;
- patrocinadores;
- data de expiração;
- senha opcional.

Status:

- rascunho;
- ativo;
- pausado;
- encerrado;
- arquivado.

---

# 6. MODO JOGO

Criar um modo especial para fotografia esportiva.

Exemplo:

**Estiva Gerbi x Campano**

Exibir:

- escudos;
- nome dos times;
- campeonato;
- data;
- horário;
- local;
- placar;
- capa esportiva.

Categorias possíveis:

- Todas
- Destaques
- Jogadores
- Goleiros
- Gols
- Comemorações
- Torcida
- Comissão
- Bastidores

---

# 7. CAPAS DOS EVENTOS

Permitir:

- enviar capa manual;
- escolher uma foto da galeria;
- gerar uma capa automaticamente.

Criar templates:

- futebol;
- futsal;
- clássico;
- premium;
- minimalista;
- campeonato.

A capa pode usar:

- foto;
- escudos;
- nomes;
- competição;
- data.

---

# 8. GALERIA DO CLIENTE

Essa tela precisa receber atenção máxima.

Layout premium, rápido e responsivo.

Permitir:

- grid adaptável;
- abrir foto em tela cheia;
- zoom;
- deslizar entre imagens;
- selecionar;
- favoritar;
- retirar seleção;
- navegar pelo teclado no computador.

Mostrar:

- contador de fotos;
- quantidade selecionada;
- limite do pacote;
- preço;
- código da foto.

Exemplo:

**Foto #142**
**IMG\_8293.JPG**

---

# 9. FAVORITOS

O cliente pode favoritar fotos antes mesmo de escolher o pacote.

Criar seção:

**Meus favoritos**

Permitir depois escolher quais favoritos realmente comprar.

Salvar favoritos automaticamente no navegador.

---

# 10. SELEÇÃO PERSISTENTE

Se o cliente fechar a página e voltar:

- manter favoritos;
- manter seleção;
- manter pacote;
- restaurar progresso.

Usar armazenamento local e, futuramente, sessão persistente no servidor.

---

# 11. PACOTES

Pacotes padrão:

- Foto avulsa
- Até 5 fotos
- Até 10 fotos
- Todas as fotos

Valores editáveis pelo fotógrafo.

Nesta versão, nenhum pacote configurado deve ultrapassar:

**R$ 10,00**

Permitir também criar pacotes personalizados.

---

# 12. PACOTE INTELIGENTE

Se o cliente selecionar determinada quantidade, sugerir automaticamente o melhor pacote.

Exemplo:

Cliente selecionou 8 fotos.

Mostrar:

**“O pacote de 10 fotos é o melhor custo-benefício para você.”**

Se selecionar fotos além do pacote:

- sugerir upgrade;
- ou cobrar foto extra, se o fotógrafo ativar essa opção.

---

# 13. FOTO EXTRA

Configuração opcional.

Exemplo:

Pacote de 10 fotos.

Cliente seleciona 12.

O fotógrafo pode configurar:

**R$ X por foto adicional**

O sistema recalcula automaticamente.

---

# 14. COMPARADOR DE PACOTES

Mostrar comparação clara entre:

- quantidade;
- preço;
- economia;
- preço médio por foto.

Destacar:

**Mais escolhido**

e

**Melhor custo-benefício**

---

# 15. PROMOÇÕES

Permitir:

- preço promocional;
- preço anterior riscado;
- desconto por quantidade;
- promoção por evento;
- validade da promoção;
- contador regressivo.

---

# 16. CUPONS

Criar cupons como:

JOAO10

UNIAO10

VOLTE5

Configurações:

- porcentagem;
- valor fixo;
- evento específico;
- time específico;
- validade;
- quantidade máxima de usos;
- primeiros X clientes.

---

# 17. BUSCA POR FOTO

Permitir pesquisar:

- código;
- número;
- nome original do arquivo.

Exemplo:

IMG\_8293

ou

Foto #142

---

# 18. BUSCA POR CAMISA

Permitir pesquisar:

**Camisa 10**

e mostrar fotos marcadas com aquele número.

---

# 19. PERFIL DO JOGADOR

Permitir criar jogadores com:

- nome;
- foto;
- camisa;
- posição;
- time;
- temporada.

Página do jogador:

- todas as fotos;
- jogos;
- favoritos;
- comprar fotos desse jogador.

---

# 20. QR CODE DO JOGADOR

Gerar QR Code específico.

Exemplo:

fotomatch.com/jogador/10

Ao abrir, mostrar diretamente fotos daquele jogador.

---

# 21. QR CODE DO EVENTO

Gerar automaticamente QR Code.

Uso:

- Instagram;
- cartaz;
- banner;
- campo;
- stories;
- impressão.

---

# 22. CÓDIGO DO EVENTO

Além do link, permitir código curto.

Exemplo:

**GERBI10**

Na página principal do FotoMatch, o cliente digita esse código e abre a galeria.

---

# 23. PÁGINA DO FOTÓGRAFO

Página pública contendo:

- logo;
- nome;
- cidade;
- Instagram;
- WhatsApp;
- portfólio;
- eventos recentes;
- avaliações;
- botão de contato.

---

# 24. PÁGINA DE EVENTOS

Exibir os eventos em cards com capas.

Filtros:

- esporte;
- time;
- campeonato;
- data;
- temporada.

Pesquisa por nome.

---

# 25. PÁGINA DO TIME

Exemplo:

**União dos Crias**

Mostrar:

- logo;
- jogadores;
- jogos;
- galerias;
- fotos;
- temporadas.

---

# 26. CAMPEONATOS

Criar estrutura:

Campeonato Municipal 2026

Dentro:

- Rodada 1
- Rodada 2
- Quartas
- Semifinal
- Final

Mostrar todos os eventos ligados ao campeonato.

---

# 27. TEMPORADAS

Organizar:

- 2026
- 2027
- 2028

---

# 28. TAGS

Cada foto pode receber tags como:

- jogador;
- camisa;
- time;
- goleiro;
- comemoração;
- gol;
- torcida;
- destaque;
- comissão.

Permitir aplicar tags em lote.

---

# 29. ORGANIZAÇÃO EM LOTE

Selecionar várias fotos e executar:

- adicionar categoria;
- adicionar jogador;
- adicionar camisa;
- ocultar;
- destacar;
- mover;
- remover;
- adicionar tags.

---

# 30. MODO SEQUÊNCIA

Detectar ou permitir criar grupos de fotos tiradas em sequência.

Exemplo:

**Jogada #27 — 8 fotos**

Mostrar inicialmente uma imagem principal.

Cliente pode clicar:

**Ver sequência completa**

---

# 31. FOTOS PARECIDAS

Detectar possíveis imagens muito semelhantes.

Mostrar:

**“Encontramos 6 fotos parecidas.”**

Não apagar automaticamente.

O fotógrafo decide.

---

# 32. CONTROLE DE QUALIDADE

Identificar possíveis:

- fotos borradas;
- muito escuras;
- muito claras;
- duplicadas;
- fora de foco.

A IA apenas sugere.

Nunca excluir automaticamente.

---

# 33. DESTAQUES

Fotógrafo pode marcar:

⭐ Escolha do fotógrafo

Criar seção:

**Destaques do jogo**

---

# 34. FOTOS MAIS SELECIONADAS

Dashboard deve mostrar ranking:

- mais visualizadas;
- mais favoritadas;
- mais compradas.

---

# 35. RECONHECIMENTO FACIAL

Funcionalidade opcional.

Cliente envia selfie.

O sistema procura fotos visualmente semelhantes.

Mostrar:

**“Encontramos fotos que podem ser suas.”**

Requisitos:

- consentimento explícito;
- explicar a finalidade;
- permitir evento sem reconhecimento facial;
- apagar selfie após processamento quando possível;
- proteger dados biométricos;
- cumprir legislação aplicável de proteção de dados.

---

# 36. IA PARA ESPORTES

Implementar recursos de IA para:

- detectar jogadores;
- tentar identificar número da camisa;
- agrupar jogadores;
- sugerir tags;
- encontrar sequências;
- detectar comemorações;
- sugerir capa;
- selecionar melhores imagens.

Tudo deve permitir revisão manual.

---

# 37. UPLOAD

Permitir:

- múltiplas fotos;
- arrastar e soltar;
- fila;
- progresso individual;
- progresso geral;
- tentativas automáticas;
- pausar;
- continuar;
- mostrar erros;
- reenviar somente arquivos que falharam.

---

# 38. OTIMIZAÇÃO DE IMAGEM

Nunca entregar a imagem original diretamente na galeria pública.

Gerar:

- thumbnail;
- preview;
- WebP ou AVIF quando adequado;
- versão otimizada.

Original deve permanecer protegido.

---

# 39. MARCA D'ÁGUA

Aplicar automaticamente nas prévias.

Configuração:

- texto;
- logo;
- tamanho;
- transparência;
- posição;
- repetição;
- diagonal;
- central.

Exemplo:

**FOTOMATCH PRO • PRÉVIA**

Permitir marca d'água diferente por fotógrafo e por evento.

---

# 40. ARMAZENAMENTO

Não quero novamente centenas de fotos pesadas sendo servidas diretamente pelo Netlify.

Arquitetura recomendada:

Frontend:
Netlify ou plataforma equivalente.

Fotos:
Cloudflare R2 ou armazenamento de objetos semelhante.

Banco:
usar solução persistente adequada.

O Netlify deve hospedar principalmente frontend/functions, não todas as fotos originais.

A versão completa deve separar claramente:

- originais;
- previews;
- thumbnails;
- metadados;
- pedidos;
- usuários;
- sessões.

Implementar URLs protegidas/assinadas quando necessário, políticas de acesso, cache adequado e limpeza de arquivos órfãos.

A aplicação não pode depender de `localStorage` para dados de produção. `localStorage` ou IndexedDB podem ser usados apenas para cache, preferências, favoritos temporários e modo local.


---

# 41. MEDIDOR DE ARMAZENAMENTO

Dashboard:

**4,3 GB / 10 GB utilizados**

Mostrar:

- fotos;
- previews;
- eventos;
- espaço restante.

---

# 42. ESTIMATIVA ANTES DO UPLOAD

Exemplo:

Você selecionou 400 fotos.

Mostrar:

**“As prévias devem ocupar aproximadamente 180 MB.”**

---

# 43. PEDIDOS

Cada pedido recebe ID.

Exemplo:

**FM-1028**

Mostrar:

- cliente;
- WhatsApp;
- Instagram;
- evento;
- pacote;
- quantidade;
- valor;
- arquivos;
- observação;
- data;
- status.

---

# 44. STATUS

Utilizar:

- Recebido
- Aguardando pagamento
- Pago
- Em preparação
- Entregue
- Cancelado

---

# 45. LISTA DOS ARQUIVOS

Essa função é muito importante.

Mostrar exatamente:

IMG\_8293.JPG
IMG\_8294.JPG
IMG\_8310.JPG

Permitir:

- copiar nomes;
- baixar TXT;
- exportar CSV.

---

# 46. PESQUISA DE PEDIDOS

Pesquisar:

- cliente;
- telefone;
- Instagram;
- número;
- evento.

Filtros:

- status;
- data;
- evento;
- valor.

---

# 47. WHATSAPP

Adicionar integração simples.

Botões:

- chamar cliente;
- compartilhar evento;
- confirmar pedido;
- avisar pagamento;
- avisar entrega.

Gerar mensagens prontas.

Exemplo:

“Olá João! Seu pedido FM-1028 do FotoMatch Pro foi recebido.”

---

# 48. COMPARTILHAR FOTO

Permitir compartilhar uma foto específica usando link.

Sempre com preview protegida e marca d'água.

---

# 49. COMPARTILHAR FAVORITOS

Cliente pode gerar link contendo uma coleção de favoritos.

Útil para enviar para família ou amigos escolherem juntos.

---

# 50. CLIENTES

Criar cadastro automático.

Campos:

- nome;
- WhatsApp;
- Instagram;
- pedidos;
- total gasto;
- última compra.

---

# 51. CLIENTE RECORRENTE

Selo:

**Cliente frequente**

quando atingir número configurável de pedidos.

---

# 52. HISTÓRICO

Cliente:

- eventos vistos;
- últimos pedidos;
- favoritos.

Fotógrafo:

- alterações;
- pedidos;
- eventos;
- status.

---

# 53. AVALIAÇÕES

Depois da entrega:

⭐⭐⭐⭐⭐

Cliente pode deixar comentário.

Melhores avaliações podem aparecer na página pública.

---

# 54. RELATÓRIOS

Criar:

- vendas por evento;
- vendas mensais;
- fotos vendidas;
- quantidade de clientes;
- conversão;
- pacotes;
- cupons;
- origem dos clientes.

Exportações:

- CSV;
- Excel;
- PDF.

---

# 55. ORIGEM DOS CLIENTES

Identificar links como:

?origem=instagram

?origem=whatsapp

?origem=qrcode

Dashboard mostra:

- Instagram;
- WhatsApp;
- QR Code;
- direto.

---

# 56. CONVERSÃO

Mostrar:

345 visitantes

48 pedidos

13,9% de conversão

---

# 57. NOTIFICAÇÕES

Central 🔔.

Avisar:

- pedido novo;
- pagamento;
- upload terminado;
- armazenamento alto;
- evento expirando;
- erro de upload.

---

# 58. SOM DE NOVO PEDIDO

Configuração opcional para tocar som quando chegar nova venda.

---

# 59. RASCUNHO

Eventos novos começam opcionalmente como:

**Rascunho**

O fotógrafo prepara:

- capa;
- fotos;
- pacotes;
- marca d'água;
- informações.

Depois clica:

**PUBLICAR EVENTO**

---

# 60. CHECKLIST ANTES DE PUBLICAR

Mostrar:

✅ Capa
✅ Pacotes
✅ Fotos
✅ Marca d'água
✅ Link
✅ Informações

---

# 61. VER COMO CLIENTE

Em qualquer evento, botão:

**👁 Ver como cliente**

Abrir exatamente a interface que o comprador verá.

Esse recurso deve funcionar de verdade.

---

# 62. DUPLICAR EVENTO

Duplicar configurações do jogo anterior.

Copiar:

- pacotes;
- marca d'água;
- campeonato;
- time;
- configurações.

Não duplicar fotos por padrão.

---

# 63. TEMPLATES DE EVENTOS

Salvar presets:

- Futebol
- Futsal
- Aniversário
- Formatura
- Ensaio

---

# 64. ARQUIVAMENTO

Evento encerrado pode ser arquivado automaticamente ou manualmente.

Não apagar seus dados.

---

# 65. DATA DE EXPIRAÇÃO

O fotógrafo escolhe uma data.

Depois dela:

**“Esta galeria foi encerrada.”**

---

# 66. EVENTO PROTEGIDO

Permitir senha opcional para uma galeria.

---

# 67. SEGURANÇA DO PAINEL

Implementar:

- autenticação;
- senha segura;
- sessão;
- logout;
- recuperação de acesso;
- proteção de rotas;
- validações;
- rate limiting quando aplicável.

Nunca deixar senha diretamente exposta no frontend.

---

# 68. EQUIPE

Implementar estrutura de contas e permissões para:

- proprietário;
- administrador;
- fotógrafo;
- editor;
- funcionário.

Permissões diferentes.

---

# 69. PWA

Preparar para instalar no celular.

Adicionar:

- manifest;
- ícones;
- splash;
- instalação;
- modo standalone.

---

# 70. RESPONSIVIDADE

Prioridade alta.

Testar em:

- desktop;
- notebook;
- tablet;
- Android;
- iPhone.

A galeria do cliente deve ser especialmente boa no celular.

---

# 71. PERFORMANCE

A galeria poderá possuir 300, 400, 500 ou mais fotos.

Implementar:

- lazy loading;
- thumbnails;
- paginação/infinite scroll;
- cache;
- compressão;
- carregamento progressivo.

Não carregar centenas de imagens grandes ao mesmo tempo.

---

# 72. PREVIEW LOCAL PARA DESENVOLVIMENTO

O mesmo projeto completo deve conseguir executar localmente e também possuir configuração de produção.

Preciso de um modo demo/local totalmente funcional.

Não quero uma maquete onde metade dos botões não abre.

No modo local quero conseguir:

- entrar no painel;
- criar evento;
- editar evento;
- adicionar fotos;
- visualizar fotos;
- abrir “Ver como cliente”;
- selecionar pacote;
- selecionar fotos;
- favoritar;
- finalizar;
- criar pedido;
- voltar ao painel;
- enxergar o pedido criado;
- mudar status;
- testar configurações.

No modo local sem credenciais externas, pode utilizar LocalStorage/IndexedDB como fallback de teste. Em produção, os dados devem usar backend e banco persistentes.

---

# 73. FLUXO PRINCIPAL DE TESTE

Fluxo obrigatório:

1. Abrir painel.
2. Criar evento.
3. Adicionar fotos.
4. Configurar pacotes.
5. Publicar.
6. Clicar “Ver como cliente”.
7. Escolher pacote.
8. Favoritar fotos.
9. Selecionar fotos.
10. Finalizar.
11. Digitar nome e WhatsApp.
12. Enviar pedido.
13. Mostrar pedido recebido.
14. Voltar ao painel.
15. Abrir Pedidos.
16. Encontrar o pedido recém-criado.
17. Abrir os nomes dos arquivos.
18. Marcar como pago.
19. Marcar como entregue.

Todo esse fluxo precisa funcionar.

---

# 74. PRÉ-VENDA DE JOGADOR

Implementar também:

Antes do jogo, cliente informa:

- nome;
- jogador;
- camisa;
- time.

O fotógrafo consegue saber antecipadamente quais atletas têm interessados em fotos.

Essa função deve fazer parte da mesma versão completa e funcional.

---

# 75. “QUERO FOTOS DESSE JOGADOR”

Cliente escolhe jogador ou camisa.

O sistema leva diretamente para as imagens dele.

Pode gerar link específico e QR Code.

---

# 76. RECURSOS QUE NÃO QUERO

Não implementar:

- galeria sendo atualizada em tempo real durante o jogo como recurso principal;
- sistema de assinatura mensal de atleta.

Essas ideias foram descartadas.

---

# 77. EXPERIÊNCIA DO USUÁRIO

Não quero páginas que parecem painel técnico antigo.

Quero sensação de produto profissional moderno, semelhante a uma plataforma SaaS premium.

Características:

- simples;
- rápida;
- organizada;
- visual;
- intuitiva;
- poucos cliques.

Cliente precisa entender sozinho como comprar.

Fotógrafo precisa conseguir administrar centenas de fotos sem confusão.

---

# 78. PREÇOS DA DEMONSTRAÇÃO

Pode iniciar com:

Foto avulsa — R$ 2,50

Até 5 fotos — R$ 5,90

Até 10 fotos — R$ 8,50

Todas as fotos — R$ 10,00

Todos editáveis no painel, mantendo teto atual de R$ 10,00.

---

# 79. DADOS DE DEMONSTRAÇÃO

Pode incluir eventos fictícios para testar:

Estiva Gerbi x Campano

União dos Crias x Ipê

Estiva x Guaçuano

Utilize dados apenas como demonstração.

---

# 80. ORGANIZAÇÃO DO CÓDIGO

Quero projeto organizado e fácil de evoluir.

Separar:

- frontend;
- componentes;
- páginas;
- serviços;
- autenticação;
- banco;
- armazenamento;
- API;
- configurações.

Evitar arquivo gigantesco contendo o sistema inteiro.

---

# 81. DOCUMENTAÇÃO

Criar:

README.md

Explicar:

- instalar;
- iniciar;
- rodar localmente;
- configurar variáveis;
- fazer build;
- publicar;
- configurar armazenamento;
- configurar banco;
- recuperar senha;
- criar primeiro administrador.

---

# 82. INSTALADOR WINDOWS

Criar arquivos como:

INSTALAR.bat

ABRIR\_LOCAL.bat

PUBLICAR\_NETLIFY.bat

Eles devem:

- verificar dependências;
- mostrar erros;
- nunca fechar imediatamente quando ocorrer erro;
- manter console aberto;
- explicar exatamente o que deu errado.

---

# 83. IMPLEMENTAÇÃO OBRIGATÓRIA — TUDO EM UMA ÚNICA ENTREGA

Não dividir o desenvolvimento em fases, versões parciais, etapas futuras ou entregas incompletas.

Quero que **todos os requisitos deste documento sejam implementados na mesma versão completa do FotoMatch Pro**.

A entrega deve integrar de verdade:

- interface premium;
- painel do fotógrafo;
- modo cliente;
- eventos;
- modo jogo;
- capas;
- upload;
- otimização de imagens;
- thumbnails e previews;
- marca d'água;
- armazenamento externo;
- Cloudflare R2 ou solução equivalente;
- backend persistente;
- banco de dados;
- autenticação;
- segurança;
- sessões;
- recuperação de acesso;
- galeria;
- favoritos;
- seleção persistente;
- pacotes;
- pacote inteligente;
- foto extra;
- comparador de pacotes;
- promoções;
- cupons;
- busca por foto;
- busca por camisa;
- jogadores;
- QR Code de jogador;
- QR Code de evento;
- código curto de evento;
- página pública do fotógrafo;
- página de eventos;
- times;
- campeonatos;
- temporadas;
- tags;
- organização em lote;
- sequências;
- detecção de fotos parecidas;
- controle de qualidade;
- destaques;
- ranking de fotos;
- reconhecimento facial;
- IA para esportes;
- pedidos;
- status;
- lista exata de arquivos;
- pesquisa de pedidos;
- WhatsApp;
- compartilhamento;
- clientes;
- histórico;
- avaliações;
- relatórios;
- origem dos clientes;
- conversão;
- notificações;
- som de novo pedido;
- rascunhos;
- checklist de publicação;
- duplicação de eventos;
- templates;
- arquivamento;
- expiração;
- eventos protegidos;
- equipe e permissões;
- PWA;
- responsividade;
- performance;
- modo local;
- modo produção;
- documentação;
- instaladores Windows;
- publicação.

### NÃO ACEITO COMO ENTREGA

Não considerar concluído se houver:

- botão sem função;
- tela apenas ilustrativa;
- modal que não abre;
- link quebrado;
- dado fictício sendo usado como se fosse persistente;
- recurso marcado como “em breve”;
- função deixada para “próxima versão”;
- página sem integração com o restante do sistema;
- formulário que não salva;
- fluxo de checkout incompleto;
- pedido que não aparece no painel;
- upload apenas visual;
- autenticação falsa no frontend;
- senha exposta;
- armazenamento de centenas de originais diretamente no frontend;
- QR Code decorativo sem destino real;
- relatório com números inventados em produção;
- IA apresentada como funcional sem processamento real.

Se alguma biblioteca, serviço ou tecnologia inicialmente escolhida impedir um requisito, escolha outra solução técnica adequada e continue a implementação.

### REGRA DE AUTONOMIA

Não interromper o desenvolvimento por decisões técnicas pequenas.

Quando houver mais de uma solução válida:

1. escolha a opção mais estável;
2. priorize baixo custo operacional;
3. priorize segurança;
4. priorize facilidade de manutenção;
5. documente a decisão no README;
6. continue o desenvolvimento.

Só solicitar informação adicional se for impossível continuar sem um dado externo realmente obrigatório, como credencial secreta de um serviço. Nesse caso, deixar `.env.example`, instruções e fallback local configurados, sem abandonar o restante do projeto.

---

# 84. REGRA IMPORTANTE

Não quero que você simplesmente gere uma tela bonita e diga que está pronto.

Antes de considerar qualquer versão concluída:

TESTE TODOS OS BOTÕES E ROTAS.

Verifique:

- navegação;
- formulários;
- modais;
- criação;
- edição;
- seleção;
- checkout;
- pedidos;
- cliente;
- fotógrafo;
- persistência;
- responsividade.

Se uma função estiver listada neste documento, ela deve ser funcional na entrega final.

O modo local pode usar serviços simulados ou armazenamento local somente quando isso for necessário para permitir testes sem credenciais externas, mas o projeto também deve conter a implementação real de produção e a forma documentada de ativá-la.

---

# 84.1. ARQUIVOS E ENTREGA TÉCNICA OBRIGATÓRIA

Entregar o projeto completo com, no mínimo:

- `README.md`;
- `.env.example`;
- arquivo de dependências;
- frontend;
- backend/API;
- esquema/migrations do banco;
- camada de autenticação;
- camada de autorização/permissões;
- integração de armazenamento;
- configuração do Cloudflare R2 ou equivalente;
- componentes e páginas;
- validação de formulários;
- tratamento de erros;
- logs;
- scripts de desenvolvimento;
- script de build;
- script de produção;
- testes essenciais;
- PWA/manifest;
- `INSTALAR.bat`;
- `ABRIR_LOCAL.bat`;
- `PUBLICAR_NETLIFY.bat` ou script equivalente de deploy;
- instruções de deploy;
- instruções de criação do primeiro administrador.

O modo local deve subir com o mínimo de passos possível.

O modo produção deve ser ativável por variáveis de ambiente, sem editar o código-fonte para inserir senhas ou segredos.

## TESTE DE ACEITAÇÃO OBRIGATÓRIO

Antes de declarar que terminou, execute um teste ponta a ponta:

### Fotógrafo

1. criar/entrar na conta;
2. criar evento;
3. configurar informações;
4. criar times/jogadores;
5. configurar pacotes;
6. configurar marca d'água;
7. enviar fotos;
8. gerar previews;
9. organizar/taguear fotos;
10. publicar;
11. gerar link;
12. gerar QR Code;
13. abrir “Ver como cliente”.

### Cliente

14. abrir evento;
15. pesquisar;
16. filtrar;
17. favoritar;
18. escolher pacote;
19. selecionar fotos;
20. aplicar cupom;
21. preencher dados;
22. finalizar pedido;
23. receber confirmação;
24. consultar pedido.

### Fotógrafo novamente

25. receber o pedido;
26. abrir os nomes exatos dos arquivos;
27. copiar/exportar lista;
28. entrar em contato pelo WhatsApp;
29. marcar pagamento;
30. mudar para “Em preparação”;
31. marcar como entregue;
32. conferir atualização de dashboard e relatório.

Também testar:

- atualização da página;
- persistência;
- logout/login;
- recuperação de sessão;
- links públicos;
- evento protegido por senha;
- expiração;
- mobile;
- desktop;
- upload interrompido;
- repetição de upload;
- busca;
- filtros;
- cupons;
- permissões;
- erros;
- armazenamento;
- centenas de fotos;
- lazy loading;
- performance.

Nenhum erro crítico pode ser ignorado.

---

# 85. RESULTADO ESPERADO

Quero transformar o FotoMatch Pro em uma plataforma profissional para fotógrafos esportivos, capaz de organizar centenas de fotos por evento, facilitar a compra pelo cliente e simplificar todo o trabalho do fotógrafo.

O sistema deve ser bonito o suficiente para apresentar comercialmente, mas principalmente precisa funcionar de ponta a ponta.

Desenvolva a **versão completa do FotoMatch Pro em uma única entrega**, incluindo modo local funcional e configuração de produção no mesmo projeto.