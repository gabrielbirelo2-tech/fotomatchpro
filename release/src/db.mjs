import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { cfg } from './config.mjs';

const dbPath = path.join(cfg.dataDir, 'fotomatch.sqlite');
export const db = new DatabaseSync(dbPath);
db.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;');

export function migrate() {
  db.exec(`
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
  CREATE TABLE IF NOT EXISTS teams (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, logo TEXT DEFAULT '', city TEXT DEFAULT '', created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS championships (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, season TEXT DEFAULT '', rounds_json TEXT DEFAULT '[]', created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS players (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, photo TEXT DEFAULT '', jersey TEXT DEFAULT '', position TEXT DEFAULT '',
    team_id TEXT, season TEXT DEFAULT '', created_at TEXT NOT NULL,
    FOREIGN KEY(team_id) REFERENCES teams(id) ON DELETE SET NULL
  );
  CREATE TABLE IF NOT EXISTS events (
    id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, short_code TEXT UNIQUE NOT NULL, name TEXT NOT NULL, type TEXT DEFAULT 'jogo',
    championship_id TEXT, championship TEXT DEFAULT '', round TEXT DEFAULT '', event_date TEXT DEFAULT '', event_time TEXT DEFAULT '', location TEXT DEFAULT '',
    description TEXT DEFAULT '', cover_key TEXT DEFAULT '', sport TEXT DEFAULT 'Futebol', season TEXT DEFAULT '', team_a_id TEXT, team_b_id TEXT,
    score TEXT DEFAULT '', sponsors TEXT DEFAULT '', expires_at TEXT DEFAULT '', password_hash TEXT DEFAULT '', status TEXT DEFAULT 'rascunho',
    watermark_json TEXT DEFAULT '{}', template TEXT DEFAULT 'futebol', extra_price REAL DEFAULT 0, allow_extras INTEGER DEFAULT 0,
    created_by TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
    FOREIGN KEY(championship_id) REFERENCES championships(id) ON DELETE SET NULL,
    FOREIGN KEY(team_a_id) REFERENCES teams(id) ON DELETE SET NULL, FOREIGN KEY(team_b_id) REFERENCES teams(id) ON DELETE SET NULL,
    FOREIGN KEY(created_by) REFERENCES users(id) ON DELETE SET NULL
  );
  CREATE TABLE IF NOT EXISTS packages (
    id TEXT PRIMARY KEY, event_id TEXT NOT NULL, name TEXT NOT NULL, photo_limit INTEGER, all_photos INTEGER DEFAULT 0,
    price REAL NOT NULL, old_price REAL, promo_until TEXT DEFAULT '', badge TEXT DEFAULT '', sort_order INTEGER DEFAULT 0,
    FOREIGN KEY(event_id) REFERENCES events(id) ON DELETE CASCADE
  );
  CREATE TABLE IF NOT EXISTS photos (
    id TEXT PRIMARY KEY, event_id TEXT NOT NULL, original_name TEXT NOT NULL, original_key TEXT NOT NULL, preview_key TEXT NOT NULL, thumb_key TEXT NOT NULL,
    mime TEXT DEFAULT 'image/jpeg', bytes INTEGER DEFAULT 0, width INTEGER DEFAULT 0, height INTEGER DEFAULT 0,
    category TEXT DEFAULT 'Todas', jersey TEXT DEFAULT '', player_id TEXT, team_id TEXT, tags_json TEXT DEFAULT '[]', sequence_key TEXT DEFAULT '',
    quality_json TEXT DEFAULT '{}', perceptual_hash TEXT DEFAULT '', hidden INTEGER DEFAULT 0, featured INTEGER DEFAULT 0,
    views INTEGER DEFAULT 0, favorites INTEGER DEFAULT 0, purchases INTEGER DEFAULT 0, created_at TEXT NOT NULL,
    FOREIGN KEY(event_id) REFERENCES events(id) ON DELETE CASCADE, FOREIGN KEY(player_id) REFERENCES players(id) ON DELETE SET NULL,
    FOREIGN KEY(team_id) REFERENCES teams(id) ON DELETE SET NULL
  );
  CREATE TABLE IF NOT EXISTS coupons (
    id TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL, type TEXT NOT NULL, amount REAL NOT NULL, event_id TEXT, team_id TEXT,
    valid_until TEXT DEFAULT '', max_uses INTEGER DEFAULT 0, first_x INTEGER DEFAULT 0, uses INTEGER DEFAULT 0, active INTEGER DEFAULT 1,
    created_at TEXT NOT NULL, FOREIGN KEY(event_id) REFERENCES events(id) ON DELETE CASCADE, FOREIGN KEY(team_id) REFERENCES teams(id) ON DELETE SET NULL
  );
  CREATE TABLE IF NOT EXISTS clients (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, whatsapp TEXT NOT NULL, instagram TEXT DEFAULT '', orders_count INTEGER DEFAULT 0,
    total_spent REAL DEFAULT 0, last_purchase TEXT DEFAULT '', created_at TEXT NOT NULL, UNIQUE(whatsapp)
  );
  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY, public_code TEXT UNIQUE NOT NULL, client_id TEXT, event_id TEXT NOT NULL, package_id TEXT, package_name TEXT NOT NULL,
    customer_name TEXT NOT NULL, whatsapp TEXT NOT NULL, instagram TEXT DEFAULT '', quantity INTEGER NOT NULL, subtotal REAL NOT NULL,
    discount REAL DEFAULT 0, total REAL NOT NULL, coupon_code TEXT DEFAULT '', note TEXT DEFAULT '', status TEXT DEFAULT 'Recebido',
    payment_method TEXT DEFAULT 'combinar', payment_status TEXT DEFAULT 'pendente', pix_payload TEXT DEFAULT '', origin TEXT DEFAULT 'direto',
    created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
    FOREIGN KEY(client_id) REFERENCES clients(id) ON DELETE SET NULL, FOREIGN KEY(event_id) REFERENCES events(id) ON DELETE CASCADE,
    FOREIGN KEY(package_id) REFERENCES packages(id) ON DELETE SET NULL
  );
  CREATE TABLE IF NOT EXISTS order_items (
    order_id TEXT NOT NULL, photo_id TEXT NOT NULL, original_name TEXT NOT NULL,
    PRIMARY KEY(order_id,photo_id), FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE, FOREIGN KEY(photo_id) REFERENCES photos(id) ON DELETE CASCADE
  );
  CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY, type TEXT NOT NULL, title TEXT NOT NULL, body TEXT DEFAULT '', read INTEGER DEFAULT 0, created_at TEXT NOT NULL
  );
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
  CREATE TABLE IF NOT EXISTS services (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, description TEXT DEFAULT '', includes_json TEXT DEFAULT '[]',
    photo_qty TEXT DEFAULT '', duration TEXT DEFAULT '', video_delivery TEXT DEFAULT '', lead_time TEXT DEFAULT '',
    price REAL, price_on_request INTEGER DEFAULT 1, badge TEXT DEFAULT '', sort_order INTEGER DEFAULT 0, active INTEGER DEFAULT 1,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_services_active ON services(active, sort_order);
  CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY, kind TEXT NOT NULL DEFAULT 'agendamento', service_id TEXT, service_name TEXT DEFAULT '',
    customer_name TEXT NOT NULL, whatsapp TEXT NOT NULL, email TEXT DEFAULT '', location TEXT DEFAULT '', notes TEXT DEFAULT '',
    date TEXT DEFAULT '', time TEXT DEFAULT '', duration_min INTEGER DEFAULT 120, status TEXT NOT NULL DEFAULT 'PENDENTE',
    options_json TEXT DEFAULT '{}', created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
    FOREIGN KEY(service_id) REFERENCES services(id) ON DELETE SET NULL
  );
  CREATE INDEX IF NOT EXISTS idx_bookings_date ON bookings(date, status);
  CREATE TABLE IF NOT EXISTS availability_blocks (
    id TEXT PRIMARY KEY, date TEXT NOT NULL, hour TEXT DEFAULT '', state TEXT NOT NULL DEFAULT 'indisponivel',
    reason TEXT DEFAULT '', created_at TEXT NOT NULL, UNIQUE(date, hour)
  );
  CREATE TABLE IF NOT EXISTS event_assignments (
    user_id TEXT NOT NULL, event_id TEXT NOT NULL, role TEXT DEFAULT 'fotografo', created_at TEXT NOT NULL,
    PRIMARY KEY(user_id, event_id),
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE, FOREIGN KEY(event_id) REFERENCES events(id) ON DELETE CASCADE
  );
  CREATE INDEX IF NOT EXISTS idx_event_assign_user ON event_assignments(user_id);
  CREATE TABLE IF NOT EXISTS proposals (
    id TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL, client_name TEXT NOT NULL, whatsapp TEXT NOT NULL,
    service_id TEXT, service_name TEXT DEFAULT '', event_label TEXT DEFAULT '', items_json TEXT DEFAULT '[]',
    notes TEXT DEFAULT '', total REAL NOT NULL DEFAULT 0, deposit_value REAL NOT NULL DEFAULT 0, deposit_paid INTEGER DEFAULT 0,
    deposit_method TEXT DEFAULT '', status TEXT NOT NULL DEFAULT 'ENVIADA', valid_until TEXT DEFAULT '', booking_id TEXT,
    decision_notes TEXT DEFAULT '', created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
    FOREIGN KEY(service_id) REFERENCES services(id) ON DELETE SET NULL
  );
  CREATE INDEX IF NOT EXISTS idx_proposals_status ON proposals(status);
  `);
  const ensureColumn=(table,name,definition)=>{const cols=db.prepare(`PRAGMA table_info(${table})`).all().map(x=>x.name);if(!cols.includes(name))db.exec(`ALTER TABLE ${table} ADD COLUMN ${name} ${definition}`);};
  ensureColumn('photos','photo_number','INTEGER DEFAULT 0');
  ensureColumn('orders','purchase_counted','INTEGER DEFAULT 0');
  ensureColumn('orders','client_spend_counted','INTEGER DEFAULT 0');
  ensureColumn('orders','delivery_expires_at',"TEXT DEFAULT ''");
  ensureColumn('orders','payment_provider',"TEXT DEFAULT ''");
  ensureColumn('orders','payment_reference',"TEXT DEFAULT ''");
  ensureColumn('orders','payment_idempotency',"TEXT DEFAULT ''");
  ensureColumn('photos','production_status',"TEXT DEFAULT 'importada'");
  ensureColumn('photos','production_updated_at',"TEXT DEFAULT ''");
  ensureColumn('photos','production_note',"TEXT DEFAULT ''");
  ensureColumn('events','auto_archive','INTEGER DEFAULT 0');
  ensureColumn('events','promotion_json',"TEXT DEFAULT '{}'");
  ensureColumn('clients','ref_code',"TEXT DEFAULT ''");
  ensureColumn('orders','paid_at',"TEXT DEFAULT ''");
  ensureColumn('events','flexible_json',"TEXT DEFAULT '{}'");
  // Padrão 7 (auditoria 2.000) — desfazer com janela segura: snapshot pré-exclusão + restauro até 30 min.
  db.exec(`CREATE TABLE IF NOT EXISTS undo_log(
    id TEXT PRIMARY KEY, user_id TEXT, kind TEXT NOT NULL DEFAULT 'delete', ref_id TEXT NOT NULL,
    table_name TEXT NOT NULL, payload_json TEXT NOT NULL, created_at TEXT NOT NULL, expires_at TEXT NOT NULL
  )`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_undo_expires ON undo_log(expires_at)`);
  // Padrão 42 — agrupamento de avisos repetidos (mesmo tipo/título em janela de 5 min vira um só, com contador).
  ensureColumn('notifications','group_key',"TEXT DEFAULT ''");
  ensureColumn('notifications','group_count','INTEGER DEFAULT 1');
  // Padrão 41 — preferências de notificação por perfil (tipos silenciados, aplicados na leitura do feed).
  ensureColumn('users','notify_muted_json',"TEXT DEFAULT '[]'");
  db.exec(`CREATE TABLE IF NOT EXISTS timeline_entries(
    id TEXT PRIMARY KEY, entity_type TEXT NOT NULL DEFAULT 'event', entity_id TEXT NOT NULL DEFAULT '',
    kind TEXT DEFAULT 'nota', label TEXT NOT NULL, occurred_at TEXT NOT NULL, meta_json TEXT DEFAULT '{}', created_at TEXT NOT NULL
  )`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_timeline_entity ON timeline_entries(entity_type, entity_id)`);
  db.exec(`CREATE TABLE IF NOT EXISTS shortcuts(
    id TEXT PRIMARY KEY, user_id TEXT, scope TEXT NOT NULL DEFAULT 'global', label TEXT NOT NULL,
    action_json TEXT NOT NULL, position INTEGER DEFAULT 0, created_at TEXT NOT NULL
  )`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_shortcut_scope ON shortcuts(scope, user_id)`);
  db.exec(`CREATE TABLE IF NOT EXISTS funnel_events(id TEXT PRIMARY KEY,event_id TEXT NOT NULL,stage TEXT NOT NULL,visitor TEXT DEFAULT '',created_at TEXT NOT NULL)`);
  db.exec(`CREATE TABLE IF NOT EXISTS search_logs(id TEXT PRIMARY KEY,term TEXT NOT NULL,results INTEGER NOT NULL,scope TEXT NOT NULL,created_at TEXT NOT NULL)`);
  // Fila adaptativa (manufature): fila de trabalho reobjetações por prazo/impacto/esforço.
  db.exec(`CREATE TABLE IF NOT EXISTS work_items(
    id TEXT PRIMARY KEY, module TEXT NOT NULL DEFAULT 'geral', ref_type TEXT DEFAULT '', ref_id TEXT DEFAULT '',
    title TEXT NOT NULL, detail TEXT DEFAULT '', priority INTEGER DEFAULT 2, impact INTEGER DEFAULT 2, effort INTEGER DEFAULT 2,
    status TEXT NOT NULL DEFAULT 'aberto', due_at TEXT DEFAULT '', assignee TEXT DEFAULT '', created_by TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  )`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_workitem_status ON work_items(status, priority)`);
  // Notas internas vinculadas a qualquer entidade (eventos, fotos, pedidos, clientes...).
  db.exec(`CREATE TABLE IF NOT EXISTS internal_notes(
    id TEXT PRIMARY KEY, entity_type TEXT NOT NULL, entity_id TEXT NOT NULL,
    author TEXT NOT NULL DEFAULT '', body TEXT NOT NULL, pinned INTEGER DEFAULT 0, created_at TEXT NOT NULL
  )`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_note_entity ON internal_notes(entity_type, entity_id)`);
  // Filtros combináveis e salvos por página/petições (por página/ perpage).
  db.exec(`CREATE TABLE IF NOT EXISTS saved_filters(
    id TEXT PRIMARY KEY, user_id TEXT, page TEXT NOT NULL, name TEXT NOT NULL, query_json TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_savedfilter_page ON saved_filters(page, user_id)`);
  const defaults = {
    photographer_name: 'FotoMatch Pro', city: 'Estiva Gerbi - SP', instagram: '', whatsapp: '', portfolio: '',
    theme: 'dark', frequent_client_orders: 3, pix_key: '', pix_name: 'FOTOMATCH PRO', pix_city: 'ESTIVA GERBI',
    sound_new_order: true, storage_limit_gb: 10, photographer_logo: '', timezone: 'America/Sao_Paulo',
    delivery_message: 'Seu pagamento foi confirmado. Suas fotos estão liberadas no link privado abaixo.',
    privacy_text: 'As prévias são protegidas e os originais são liberados somente após a confirmação do pagamento.',
    data_retention_days: 365,
    meta_monthly_revenue: 0, sla_delivery_days: 3,
    pkg_price_single: 2.5, pkg_price_5: 5.9, pkg_price_10: 8.5, pkg_price_all: 10
  };
  const ins = db.prepare('INSERT OR IGNORE INTO settings(key,value) VALUES (?,?)');
  for (const [k,v] of Object.entries(defaults)) ins.run(k, JSON.stringify(v));
  // Catálogo inicial de serviços (preço "sob consulta" — editável no painel; nada de valores inventados)
  const serviceCount = db.prepare('SELECT COUNT(*) c FROM services').get()?.c || 0;
  if (!serviceCount) {
    const svc = db.prepare('INSERT INTO services(id,name,description,includes_json,photo_qty,duration,video_delivery,lead_time,price,price_on_request,badge,sort_order,active,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)');
    const seeds = [
      ['svc_cobertura', 'Cobertura esportiva', 'Cobertura fotográfica completa do jogo ou evento esportivo, com entrega por galeria on-line.', ['Fotógrafo na quadra/campo', 'Galeria on-line com senha', 'Prévias protegidas por marca d\'água', 'Seleção e favoritos pelo cliente'], 'a combinar', 'a combinar', '', 'A combinar conforme agenda', null, 1, 'Mais escolhido', 1],
      ['svc_videomaker', 'Vídeo e aftermovie', 'Cobertura em vídeo do evento, com edição e entrega digital.', ['Gravação em vídeo', 'Edição e trilha', 'Entrega digital (link)'], '', 'a combinar', 'sim', 'a combinar', null, 1, '', 2],
      ['svc_ensaio', 'Ensaio fotográfico', 'Ensaio individual ou de equipe (atleta, time, comissão).', ['Direção de pose', 'Galeria privada de seleção', 'Arquivos em alta resolução'], '', 'a combinar', '', 'a combinar', null, 1, '', 3],
      ['svc_evento_social', 'Eventos sociais', 'Aniversários, formaturas e eventos com cobertura fotográfica.', ['Cobertura do evento', 'Galeria on-line', 'Álbuns digitais'], '', 'a combinar', 'opcional', 'a combinar', null, 1, '', 4]
    ];
    // seeds: [id,name,desc,includes(array),photo_qty,duration,video,lead,price,onreq,badge,sort] + active + created_at
    for (const s of seeds) svc.run(s[0],s[1],s[2],JSON.stringify(s[3]||[]),s[4],s[5],s[6],s[7],s[8]===undefined?null:s[8],s[9],s[10]||'',s[11]||0,1,new Date().toISOString());
  }
  const tmpl=db.prepare('INSERT OR IGNORE INTO event_templates(id,name,type,sport,settings_json,created_at) VALUES(?,?,?,?,?,?)');
  const templateDefaults=[
    ['tpl_futebol','Futebol','jogo','Futebol',{template:'futebol',watermark:{text:'FOTOMATCH PRO • PRÉVIA',opacity:.30,repeat:true,diagonal:true}}],
    ['tpl_futsal','Futsal','jogo','Futsal',{template:'futsal',watermark:{text:'FOTOMATCH PRO • PRÉVIA',opacity:.30,repeat:true,diagonal:true}}],
    ['tpl_aniversario','Aniversário','aniversario','',{template:'premium',watermark:{text:'PRÉVIA',opacity:.25,repeat:false,diagonal:false}}],
    ['tpl_formatura','Formatura','formatura','',{template:'clássico',watermark:{text:'PRÉVIA',opacity:.25,repeat:true,diagonal:true}}],
    ['tpl_ensaio','Ensaio','ensaio','',{template:'minimalista',watermark:{text:'PRÉVIA',opacity:.22,repeat:false,diagonal:false}}]
  ];
  for(const t of templateDefaults) tmpl.run(t[0],t[1],t[2],t[3],JSON.stringify(t[4]),new Date().toISOString());
}
migrate();

export const now = () => new Date().toISOString();
export function all(sql, ...params) { return db.prepare(sql).all(...params); }
export function get(sql, ...params) { return db.prepare(sql).get(...params); }
export function run(sql, ...params) { return db.prepare(sql).run(...params); }
// Transação serializada: BEGIN IMMEDIATE bloqueia escritas concorrentes (dupla reserva, webhook duplicado).
export function tx(fn) {
  db.exec('BEGIN IMMEDIATE');
  try { const out = fn(); db.exec('COMMIT'); return out; }
  catch (e) { try { db.exec('ROLLBACK'); } catch {} throw e; }
}
export function settingsObject() { const out={}; for (const r of all('SELECT key,value FROM settings')) { try{out[r.key]=JSON.parse(r.value)}catch{out[r.key]=r.value;} } return out; }
export function setSetting(key,value){ run('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value', key, JSON.stringify(value)); }
export function json(v, fallback={}) { try{return JSON.parse(v ?? '')}catch{return fallback;} }
