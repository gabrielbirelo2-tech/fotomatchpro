-- Upgrade reference for installations created before the "2.000 ideias" platform build.
-- The application performs these idempotently through src/db.mjs (ensureColumn + CREATE TABLE IF NOT EXISTS).

-- ==== 2.000 ideias (aplica os padrões ausentes/parciais no nível de plataforma) ====

-- Padrão 7 — desfazer com janela segura (snapshot pré-exclusão, restauro em até 30 minutos):
CREATE TABLE IF NOT EXISTS undo_log (
  id TEXT PRIMARY KEY, user_id TEXT, kind TEXT NOT NULL DEFAULT 'delete', ref_id TEXT NOT NULL,
  table_name TEXT NOT NULL, payload_json TEXT NOT NULL, created_at TEXT NOT NULL, expires_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_undo_expires ON undo_log(expires_at);

-- Padrão 42 — agrupamento de avisos repetidos (mesmo tipo/título em 5 min vira um só):
ALTER TABLE notifications ADD COLUMN group_key TEXT DEFAULT '';
ALTER TABLE notifications ADD COLUMN group_count INTEGER DEFAULT 1;

-- Padrão 41 — preferências de notificação por perfil:
ALTER TABLE users ADD COLUMN notify_muted_json TEXT DEFAULT '[]';

-- Padrões 26/47 — metas de operação (configuradas via settings; defaults idempotentes no src/db.mjs):
--   meta_monthly_revenue (R$) e sla_delivery_days (dias); purge de retenção roda na limpeza de manutenção.
-- Padrão 3 — revisão em duas passagens: estado novo 'triagem' no pipeline de produção (somente lista PROD_STATUS em src/app.mjs).
