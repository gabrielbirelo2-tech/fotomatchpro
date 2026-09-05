-- Upgrade reference for installations created before v2.0.
-- The application performs these idempotently through src/db.mjs.
ALTER TABLE photos ADD COLUMN photo_number INTEGER DEFAULT 0;
ALTER TABLE orders ADD COLUMN purchase_counted INTEGER DEFAULT 0;
ALTER TABLE orders ADD COLUMN client_spend_counted INTEGER DEFAULT 0;
ALTER TABLE orders ADD COLUMN delivery_expires_at TEXT DEFAULT '';
ALTER TABLE events ADD COLUMN auto_archive INTEGER DEFAULT 0;
ALTER TABLE events ADD COLUMN promotion_json TEXT DEFAULT '{}';
CREATE TABLE IF NOT EXISTS audit_logs (id TEXT PRIMARY KEY, user_id TEXT, action TEXT NOT NULL, entity_type TEXT NOT NULL, entity_id TEXT DEFAULT '', details_json TEXT DEFAULT '{}', created_at TEXT NOT NULL, FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at);
CREATE TABLE IF NOT EXISTS event_templates (id TEXT PRIMARY KEY, name TEXT NOT NULL, type TEXT DEFAULT 'jogo', sport TEXT DEFAULT '', settings_json TEXT DEFAULT '{}', created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS maintenance_runs (id TEXT PRIMARY KEY, kind TEXT NOT NULL, details_json TEXT DEFAULT '{}', created_at TEXT NOT NULL);
