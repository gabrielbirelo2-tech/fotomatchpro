# IA do FotoMatch Pro — governança, avaliação e consentimento facial

Referência de versão: v2.4 (Fase 5 do plano V3.0). Este documento descreve o que a IA faz de fato no produto, o que é manual, e as regras de consentimento e privacidade aplicadas.

## 1. Onde a IA atua (e onde não atua)

O sistema tem dois modos de análise de imagem, ambos com revisão humana obrigatória:

1. **Análise local (`/api/ai/suggest`, provedor `local-computer-vision`)**
   - Roda no servidor durante o upload (módulo de visão computacional do próprio backend, sem dependência externa).
   - Calcula, por foto: luminosidade, nitidez, metadados de sequência, hash perceptual (base para detecção de duplicatas) e assinatura de rosto quando detectável.
   - Gera *sugestões* de categoria e marcação (ex.: `destaque`) — nada é aplicado sem o fotógrafo revisar e clicar em “Aplicar sugestões marcadas”.

2. **Adaptador externo (`AI_VISION_ENDPOINT`) — opcional**
   - Se configurado, o servidor envia miniaturas (thumbs) já processadas para um provedor de visão configurável por `AI_VISION_ENDPOINT` + `AI_VISION_TOKEN` e recebe sugestões no schema definido no payload (`sports-photo-tagging`).
   - Resposta filtrada por allowlist de IDs de fotos do evento; nada é gravado automaticamente.
   - **Em nenhuma hipótese a IA publica, exclui ou altera fotos sem o passo manual “aplicar”.**

O que a IA **não** faz por decisão de projeto: publisso automático de eventos, formatação de preços, decisões de reembolso, mensagens com o cliente.

## 2. Reconhecimento facial — onde acontece

A busca por selfie (`Encontrar minhas fotos`) é feita **100% no navegador do cliente**:
- O módulo roda no próprio dispositivo (`public/js/gallery.js` + `cv.js`); a selfie **nunca** é enviada a `upload/`, ao servidor, a terceiros ou à API de IA.
- São extraídos descritores faciais apenas em memória no navegador, comparados com a assinatura de rosto armazenada junto das fotos do evento.
- Nada de identificável é persistido pelo fluxo da selfie: apenas o *resultado da tela* (quais fotos podem ser do usuário, com aviso de possível erro).

## 3. Consentimento

Antes de qualquer processamento facial, o cliente vê o termo com a caixa obrigatória:

> “Autorizo o processamento desta selfie apenas para localizar fotos deste evento.”

Regras aplicadas no código:

- Sem a caixa **marcada**, o botão de busca permanece inativo: não existe “pular” o consentimento.
- O texto informa o escopo (apenas este evento, apenas localizar fotos) e que a comparação é local.
- A foto da selfie não sai do aparelho; se o cliente cancelar, nada restou.

Para a assinatura facial das fotos (lado do fotógrafo):
- Assinaturas servem **somente** para casar selfies client-side a candidatas; **não** são exportadas por nenhum endpoint público e **não** podam fotos.
- A verificação sem IA externa está sempre disponível; o provedor externo de visão é opcional.

## 4. Privacidade e LGPD em resumo

| Item | Tratamento |
|---|---|
| Selfie | Processada e descartada no navegador; nada é armazenado |
| Assinatura facial das fotos | Armazenada junto ao registro da foto, usada apenas internamente |
| Dados do cliente (nome, WhatsApp, Instagram) | Armazenados no banco local do estúdio; não há uso publicitário automático |
| Uploads de prévia | Marcados com marca d'água; originais só ficam acessíveis nos links de entrega |
| Retenção | Configurável por `data_retention_days` (padrão 365) e ajustável em Configurações |
| Direitos do titular | O estúdio (controlador) pode corrigir/eliminar registros pelo próprio painel |

## 5. Critérios de aceitação da avaliação de IA

Uma sugestão de IA é considerada *pronta para uso* quando:

1. A revisão humana a aceita (mão no teclado em “Aplicar”).
2. Os campos de Categoria/Camisa/Tags compatíveis com o evento permanecem coerentes.
3. Não há marcação extra de dado pessoal que não esteja no elenco do evento.

Sugestões reprovadas: qualquer id fora do allowlist é descartada no servidor antes da resposta.

## 6. Como habilitar o provedor externo (opcional)

No arquivo `.env` do projeto:

```
AI_VISION_ENDPOINT=https://seu-provedor.exemplo/viaisao
AI_VISION_TOKEN=SEU_TOKEN_AQUI
AI_VISION_REQUIRED=false   # true só se você quer impedir upload sem IA (não recomendado)
```

- O painel mostra a situação em **Armazenamento → Prontidão de produção**.
- Sem `AI_VISION_ENDPOINT` configurado, o sistema segue 100% no modo local.

## 7. Limitações honestas

- A IA não acerta 100%: confusões com entre categorias próximas (comemoração x gol) dependem de revisão.
- Filtro “Encontrar minhas fotos” é **aproximado**; o aviso na interface lembra isso ao cliente.
- Não há processamento de imagem em Nuvem nesta build: tudo roda no servidor da VPS/instância local.
