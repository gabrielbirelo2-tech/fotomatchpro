PRAGMA journal_mode=WAL;
PRAGMA foreign_keys=ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'fotografo', active INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires_at TEXT NOT NULL, created_at TEXT NOT NULL,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS recovery_tokens (
  token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires_at TEXT NOT NULL, used INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS teams (id TEXT PRIMARY KEY, name TEXT NOT NULL, logo TEXT DEFAULT '', city TEXT DEFAULT '', created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS championships (id TEXT PRIMARY KEY, name TEXT NOT NULL, season TEXT DEFAULT '', rounds_json TEXT DEFAULT '[]', created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS players (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, photo TEXT DEFAULT '', jersey TEXT DEFAULT '', position TEXT DEFAULT '', team_id TEXT,
  season TEXT DEFAULT '', created_at TEXT NOT NULL, FOREIGN KEY(team_id) REFERENCES teams(id) ON DELETE SET NULL
);
CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, short_code TEXT UNIQUE NOT NULL, name TEXT NOT NULL, type TEXT DEFAULT 'jogo',
  championship_id TEXT, championship TEXT DEFAULT '', round TEXT DEFAULT '', event_date TEXT DEFAULT '', event_time TEXT DEFAULT '', location TEXT DEFAULT '',
  description TEXT DEFAULT '', cover_key TEXT DEFAULT '', sport TEXT DEFAULT 'Futebol', season TEXT DEFAULT '', team_a_id TEXT, team_b_id TEXT,
  score TEXT DEFAULT '', sponsors TEXT DEFAULT '', expires_at TEXT DEFAULT '', password_hash TEXT DEFAULT '', status TEXT DEFAULT 'rascunho',
  watermark_json TEXT DEFAULT '{}', template TEXT DEFAULT 'futebol', extra_price REAL DEFAULT 0, allow_extras INTEGER DEFAULT 0, auto_archive INTEGER DEFAULT 0, promotion_json TEXT DEFAULT '{}',
  created_by TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
  FOREIGN KEY(championship_id) REFERENCES championships(id) ON DELETE SET NULL,
  FOREIGN KEY(team_a_id) REFERENCES teams(id) ON DELETE SET NULL,
  FOREIGN KEY(team_b_id) REFERENCES teams(id) ON DELETE SET NULL,
  FOREIGN KEY(created_by) REFERENCES users(id) ON DELETE SET NULL
);
CREATE TABLE IF NOT EXISTS packages (
  id TEXT PRIMARY KEY, event_id TEXT NOT NULL, name TEXT NOT NULL, photo_limit INTEGER, all_photos INTEGER DEFAULT 0,
  price REAL NOT NULL, old_price REAL, promo_until TEXT DEFAULT '', badge TEXT DEFAULT '', sort_order INTEGER DEFAULT 0,
  FOREIGN KEY(event_id) REFERENCES events(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS photos (
  id TEXT PRIMARY KEY, event_id TEXT NOT NULL, original_name TEXT NOT NULL, original_key TEXT NOT NULL, preview_key TEXT NOT NULL, thumb_key TEXT NOT NULL,
  mime TEXT DEFAULT 'image/jpeg', bytes INTEGER DEFAULT 0, width INTEGER DEFAULT 0, height INTEGER DEFAULT 0, category TEXT DEFAULT 'Todas', jersey TEXT DEFAULT '',
  player_id TEXT, team_id TEXT, tags_json TEXT DEFAULT '[]', sequence_key TEXT DEFAULT '', quality_json TEXT DEFAULT '{}', perceptual_hash TEXT DEFAULT '',
  photo_number INTEGER DEFAULT 0, hidden INTEGER DEFAULT 0, featured INTEGER DEFAULT 0, views INTEGER DEFAULT 0, favorites INTEGER DEFAULT 0, purchases INTEGER DEFAULT 0, created_at TEXT NOT NULL,
  FOREIGN KEY(event_id) REFERENCES events(id) ON DELETE CASCADE, FOREIGN KEY(player_id) REFERENCES players(id) ON DELETE SET NULL,
  FOREIGN KEY(team_id) REFERENCES teams(id) ON DELETE SET NULL
);
CREATE TABLE IF NOT EXISTS coupons (
  id TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL, type TEXT NOT NULL, amount REAL NOT NULL, event_id TEXT, team_id TEXT, valid_until TEXT DEFAULT '',
  max_uses INTEGER DEFAULT 0, first_x INTEGER DEFAULT 0, uses INTEGER DEFAULT 0, active INTEGER DEFAULT 1, created_at TEXT NOT NULL,
  FOREIGN KEY(event_id) REFERENCES events(id) ON DELETE CASCADE, FOREIGN KEY(team_id) REFERENCES teams(id) ON DELETE SET NULL
);
CREATE TABLE IF NOT EXISTS clients (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, whatsapp TEXT NOT NULL, instagram TEXT DEFAULT '', orders_count INTEGER DEFAULT 0,
  total_spent REAL DEFAULT 0, last_purchase TEXT DEFAULT '', created_at TEXT NOT NULL, UNIQUE(whatsapp)
);
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY, public_code TEXT UNIQUE NOT NULL, client_id TEXT, event_id TEXT NOT NULL, package_id TEXT, package_name TEXT NOT NULL,
  customer_name TEXT NOT NULL, whatsapp TEXT NOT NULL, instagram TEXT DEFAULT '', quantity INTEGER NOT NULL, subtotal REAL NOT NULL,
  discount REAL DEFAULT 0, total REAL NOT NULL, coupon_code TEXT DEFAULT '', note TEXT DEFAULT '', status TEXT DEFAULT 'Recebido', payment_method TEXT DEFAULT 'combinar',
  payment_status TEXT DEFAULT 'pendente', pix_payload TEXT DEFAULT '', origin TEXT DEFAULT 'direto', purchase_counted INTEGER DEFAULT 0, client_spend_counted INTEGER DEFAULT 0, delivery_expires_at TEXT DEFAULT '', created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
  FOREIGN KEY(client_id) REFERENCES clients(id) ON DELETE SET NULL, FOREIGN KEY(event_id) REFERENCES events(id) ON DELETE CASCADE,
  FOREIGN KEY(package_id) REFERENCES packages(id) ON DELETE SET NULL
);
CREATE TABLE IF NOT EXISTS order_items (
  order_id TEXT NOT NULL, photo_id TEXT NOT NULL, original_name TEXT NOT NULL, PRIMARY KEY(order_id,photo_id),
  FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE, FOREIGN KEY(photo_id) REFERENCES photos(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS notifications (id TEXT PRIMARY KEY, type TEXT NOT NULL, title TEXT NOT NULL, body TEXT DEFAULT '', read INTEGER DEFAULT 0, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY, order_id TEXT UNIQUE NOT NULL, rating INTEGER NOT NULL, comment TEXT DEFAULT '', approved INTEGER DEFAULT 1, created_at TEXT NOT NULL,
  FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS visits (
  id TEXT PRIMARY KEY, event_id TEXT, origin TEXT DEFAULT 'direto', visitor_key TEXT DEFAULT '', created_at TEXT NOT NULL,
  FOREIGN KEY(event_id) REFERENCES events(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS favorite_shares (
  token TEXT PRIMARY KEY, event_id TEXT NOT NULL, photo_ids_json TEXT NOT NULL, created_at TEXT NOT NULL,
  FOREIGN KEY(event_id) REFERENCES events(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS preorders (
  id TEXT PRIMARY KEY, event_id TEXT NOT NULL, name TEXT NOT NULL, player_id TEXT, jersey TEXT DEFAULT '', team_id TEXT, whatsapp TEXT DEFAULT '', created_at TEXT NOT NULL,
  FOREIGN KEY(event_id) REFERENCES events(id) ON DELETE CASCADE, FOREIGN KEY(player_id) REFERENCES players(id) ON DELETE SET NULL,
  FOREIGN KEY(team_id) REFERENCES teams(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS idx_photos_event ON photos(event_id);
CREATE INDEX IF NOT EXISTS idx_orders_event ON orders(event_id);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);
CREATE INDEX IF NOT EXISTS idx_visits_event ON visits(event_id);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY, user_id TEXT, action TEXT NOT NULL, entity_type TEXT NOT NULL, entity_id TEXT DEFAULT '', details_json TEXT DEFAULT '{}', created_at TEXT NOT NULL,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at);
CREATE TABLE IF NOT EXISTS event_templates (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, type TEXT DEFAULT 'jogo', sport TEXT DEFAULT '', settings_json TEXT DEFAULT '{}', created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS maintenance_runs (
  id TEXT PRIMARY KEY, kind TEXT NOT NULL, details_json TEXT DEFAULT '{}', created_at TEXT NOT NULL
);
