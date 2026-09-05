# Deploy de produção — FotoMatch Pro v2.0

## Arquitetura recomendada

- Aplicação: Node.js 22+ em processo/container persistente.
- Banco: SQLite em volume persistente para uma instância.
- Fotos: Cloudflare R2 (`STORAGE_DRIVER=r2`).
- HTTPS: reverse proxy/plataforma na frente da porta 5173.
- Recuperação: webhook HTTPS que recebe `to`, `name`, `subject` e `resetUrl` e envia o e-mail.
- IA semântica: endpoint HTTPS configurado em `AI_VISION_ENDPOINT`.

O frontend e a API são servidos pelo mesmo processo. Não publique somente `public/` se quiser pedidos, login, banco, upload e entrega.

## 1. Preparar variáveis

Copie `.env.production.example` para `.env`. Preencha:

- `APP_URL` com o domínio HTTPS final;
- `APP_SECRET` com uma chave aleatória longa e permanente;
- credenciais do R2;
- `RECOVERY_WEBHOOK_URL`/token;
- `AI_VISION_ENDPOINT`/token quando `AI_VISION_REQUIRED=true`;
- `PIX_WEBHOOK_SECRET` se um provedor de pagamentos confirmar Pix automaticamente.

Não coloque segredos no JavaScript do navegador nem faça commit do `.env`.

## 2. Validar antes de iniciar

No Windows: `VALIDAR_PRODUCAO.bat`.

Linux/container:

```bash
node scripts/production-check.mjs
```

A validação testa modo production, URL/segredo, SQLite, diretório persistente e acesso ao armazenamento configurado. O servidor também recusa iniciar em `PRODUCTION_STRICT=true` quando falta configuração obrigatória.

## 3. Docker Compose

```bash
docker compose up -d --build
```

O `compose.yaml` cria volumes para banco e uploads locais. Com R2, o volume de uploads é apenas contingência; os objetos principais ficam no bucket.

## 4. Reverse proxy / HTTPS

Encaminhe o domínio HTTPS para `127.0.0.1:5173`. Preserve `Host` e `X-Forwarded-Proto`. Use `TRUST_PROXY=true` somente atrás de proxy confiável.

## 5. Backup

Faça backup periódico do volume `/app/data` (arquivo `fotomatch.sqlite`). O R2 deve ter política de retenção/backup adequada. Teste restauração, não apenas criação do backup.

## 6. Atualização

1. backup do banco;
2. substitua os arquivos da aplicação;
3. mantenha o mesmo `.env`, `APP_SECRET` e volume de dados;
4. reinicie o processo;
5. execute `/api/health` e o fluxo de aceite.

As migrações idempotentes de `src/db.mjs` são executadas na inicialização.

## Contrato do endpoint de IA

O FotoMatch envia POST JSON ao `AI_VISION_ENDPOINT` com `task: "sports-photo-tagging"`, `event_id`, thumbnails em base64, jogadores e times cadastrados e um `output_schema` esperado.

O endpoint deve responder, no mínimo:

```json
{
  "provider": "meu-provedor",
  "suggestions": [
    {
      "id": "ph_xxx",
      "category": "Jogadores",
      "jersey": "10",
      "player_id": "pl_xxx",
      "tags": ["jogador", "destaque"],
      "featured": true,
      "sequence_key": "seq_27",
      "confidence": 0.91
    }
  ]
}
```

As sugestões aparecem para revisão no painel e somente são gravadas quando o fotógrafo confirma.

## Contrato do webhook de recuperação

POST JSON:

```json
{
  "to": "cliente@exemplo.com",
  "name": "Nome",
  "subject": "Recuperação de acesso FotoMatch Pro",
  "resetUrl": "https://.../#/reset?token=..."
}
```

O token expira em 30 minutos e redefinir a senha revoga as sessões existentes.
