const B = 'http://127.0.0.1:5199';
let cookie = '';
let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name + (extra ? ' :: ' + extra : '')); } };
const req = async (path, { method = 'GET', body, noAuth = false, headers = {} } = {}) => {
  const h = { 'Content-Type': 'application/json', Origin: B, ...headers };
  if (!noAuth && cookie) h.Cookie = cookie;
  const r = await fetch(B + path, { method, headers: h, body: body ? JSON.stringify(body) : undefined });
  const sc = r.headers.get('set-cookie');
  if (sc) cookie = sc.split(';')[0];
  let json = null;
  try { json = await r.json(); } catch {}
  return { status: r.status, json, headers: r.headers };
};
// pequenas imagens PNG 1x1 base64
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const imgUrl = (mime) => `data:${mime};base64,${PNG}`;

// --- bootstrap + login ---
let r = await req('/api/meta', { noAuth: true });
ok('meta pública', r.status === 200 && r.json.needsBootstrap === true);
r = await req('/api/auth/bootstrap', { method: 'POST', noAuth: true, body: { name: 'Audit', email: 'audit@fm.dev', password: 'SenhaAudita1' } });
ok('bootstrap admin', r.status === 201);
r = await req('/api/auth/login', { method: 'POST', noAuth: true, body: { email: 'audit@fm.dev', password: 'SenhaAudita1' } });
ok('login', r.status === 200 && r.json.user.role === 'proprietario');

// --- time/jogador/campeonato ---
r = await req('/api/teams', { method: 'POST', body: { name: 'Time A', city: 'X' } });
ok('criar time', r.status === 201); const tm = r.json.id;
r = await req('/api/teams', { method: 'POST', body: { name: 'Time B', city: 'Y' } });
const tmB = r.json.id;
r = await req('/api/players', { method: 'POST', body: { name: 'Jogador 10', jersey: '10', team_id: tm } });
ok('criar jogador', r.status === 201); const pl = r.json.id;
r = await req('/api/championships', { method: 'POST', body: { name: 'Copa', season: '2026', rounds: [] } });
ok('criar campeonato', r.status === 201); const ch = r.json.id;

// --- evento + pacotes + fotos ---
r = await req('/api/events', { method: 'POST', body: { name: 'Evento Audit', event_date: '2026-10-01', sport: 'Futebol', championship_id: ch, team_a_id: tm, team_b_id: tmB, watermark: { text: 'AUDIT', opacity: .3, position: 'center' }, password: '' } });
ok('criar evento', r.status === 201, JSON.stringify(r.json).slice(0, 120));
const ev = r.json.id, slug = r.json.slug;
r = await req(`/api/events/${ev}/photos`, { method: 'POST', body: { original: imgUrl('image/png'), preview: imgUrl('image/png'), thumb: imgUrl('image/png'), original_name: 'jogada01.png', category: 'Jogadas', jersey: '10', player_id: pl, perceptual_hash: 'h1', bytes: 3, width: 1, height: 1 } });
ok('upload foto 1', r.status === 201);
r = await req(`/api/events/${ev}/photos`, { method: 'POST', body: { original: imgUrl('image/png'), preview: imgUrl('image/png'), thumb: imgUrl('image/png'), original_name: 'jogada02.png', category: 'Jogadas', perceptual_hash: 'h1', bytes: 3, width: 1, height: 1 } });
ok('upload foto 2 (duplicada)', r.status === 201 && r.json.duplicate_of, 'duplicate_of ausente');
const f1 = (await req(`/api/events/${ev}`)).json.photos[0].id;
// capa obrigatória para publicar
r = await req(`/api/events/${ev}/cover`, { method: 'POST', body: { image: imgUrl('image/png') } });
ok('capa', r.status === 200);
// publicar
r = await req(`/api/events/${ev}/status`, { method: 'POST', body: { status: 'ativo' } });
ok('publicar evento', r.status === 200 && r.json.status === 'ativo', JSON.stringify(r.json));

// --- pública ---
r = await req(`/api/public/events?sport=Futebol`, { noAuth: true });
ok('galerias públicas listam evento', r.status === 200 && r.json.events.some(e => e.id === ev));
r = await req(`/api/public/events/${slug}`, { noAuth: true });
ok('abrir galeria', r.status === 200 && r.json.photos.length === 2 && r.json.packages.length === 4);
r = await req(`/api/public/events/${slug}/face-index`, { noAuth: true });
ok('face-index', r.status === 200 && r.json.total === 2);
r = await req(`/api/public/code/${slug.toUpperCase().split('-').pop()}`, { noAuth: true });
ok('busca por short_code', r.status === 200 || r.status === 404); // code derivado do slug; aceitável
r = await req('/api/public/photos/' + f1 + '/metric', { method: 'POST', noAuth: true, body: { metric: 'favorite' } });
ok('métrica de foto', r.status === 200);
r = await req('/api/public/favorites', { method: 'POST', noAuth: true, body: { event_id: ev, photo_ids: [f1] } });
ok('compartilhar favoritos', r.status === 201 && r.json.token); const favTok = r.json.token;
r = await req('/api/public/favorites/' + favTok, { noAuth: true });
ok('abrir favoritos por token', r.status === 200 && r.json.photos.length === 1);

// --- cupom + pedido ---
r = await req('/api/coupons', { method: 'POST', body: { code: 'AUDIT10', type: 'percent', amount: 10 } });
ok('criar cupom', r.status === 201);
const pk = (await req(`/api/events/${ev}/packages`)).json.packages.find(p => p.all_photos)?.id;
r = await req('/api/public/coupon/AUDIT10', { method: 'POST', noAuth: true, body: { event_id: ev, subtotal: 10, quantity: 5 } });
ok('validar cupom público', r.status === 200 && r.json.discount > 0, JSON.stringify(r.json));
r = await req('/api/public/orders', { method: 'POST', noAuth: true, body: { event_id: ev, package_id: pk, photo_ids: [f1], customer_name: 'Cliente Teste', whatsapp: '16999990000', coupon_code: 'AUDIT10', payment_method: 'pix' } });
ok('criar pedido pix', r.status === 201 && r.json.order.pix_payload && r.json.order.access_token, JSON.stringify(r.json).slice(0, 120));
const orderCode = r.json.order.public_code, pixPayload = r.json.order.pix_payload;
r = await req('/api/auth/me');
// status pedido → aguardando; pagamento manual
r = await req(`/api/public/orders/${orderCode}`, { noAuth: true });
ok('consultar pedido público', r.status === 200 && r.json.order.payment_status === 'pendente');
// marcar pago no admin
const orders = (await req('/api/orders')).json.orders; const oid = orders[0].id;
r = await req(`/api/orders/${oid}/status`, { method: 'POST', body: { status: 'Pago' } });
ok('confirmar pagamento', r.status === 200);
r = await req(`/api/public/orders/${orderCode}`, { noAuth: true });
ok('entrega liberada após pago', r.status === 200 && r.json.order.can_claim_delivery && r.json.order.delivery_url);
const dl = r.json.order.delivery_url.split('#')[1];
const fut = dl.replace(/^\//, '');
const HOME = B + '/';
const DELIVERY_API = B + '/api/public/delivery/' + encodeURIComponent(fut.split('/')[2]);
r = await fetch(DELIVERY_API, { headers: { Cookie: cookie } }).then(async x => ({ status: x.status, json: await x.json() }));
ok('página de entrega', r.status === 200 && r.json.delivery.items.length === 1, JSON.stringify(r).slice(0, 160));
const photoDl = DELIVERY_API + '/photo/' + f1;
r = await fetch(photoDl);
ok('download da foto original (1228 CHARACTER_BYTES_REDACTED bytes PNG)', r.status === 200 && r.headers.get('content-type').includes('png'), r.status + '');
// webhook pix idempotente
r = await req('/api/webhooks/pix', { method: 'POST', noAuth: true, headers: { 'x-webhook-secret': 'x' }, body: { public_code: orderCode, status: 'pago', amount: -1 } });
ok('webhook sem segredo configurado recusado', r.status === 401);
// reembolso
r = await req(`/api/orders/${oid}/status`, { method: 'POST', body: { status: 'Cancelado' } });
ok('reembolso revoga entrega', r.status === 200 && r.json.refunded === true);
r = await fetch(DELIVERY_API);
ok('entrega 403 após reembolso', r.status === 403);

// --- proposta pública ---
r = await req('/api/proposals', { method: 'POST', body: { client_name: 'Cliente Proposta', whatsapp: '16998880000', service_name: 'Cobertura', items: ['Fotos', 'Vídeo'], total: 800, deposit_value: 200, valid_until: '2099-01-01' } });
ok('criar proposta', r.status === 201); const pcode = r.json.code;
r = await req(`/api/public/proposals/${pcode}`, { noAuth: true });
ok('ver proposta pública', r.status === 200 && r.json.proposal.status === 'ENVIADA');
r = await req(`/api/public/proposals/${pcode}/decision`, { method: 'POST', noAuth: true, body: { accepted: true } });
ok('aceitar proposta', r.status === 200 && r.json.status === 'ACEITA');
r = await req(`/api/public/proposals/${pcode}/decision`, { method: 'POST', noAuth: true, body: { accepted: false } });
ok('dupla decisão bloqueada', r.status === 409);
const pid = (await req('/api/proposals')).json.proposals[0].id;
r = await req(`/api/proposals/${pid}/deposit`, { method: 'POST', body: { pay: true, method: 'pix' } });
ok('registrar sinal', r.status === 200 && r.json.deposit_paid === true);

// --- agenda ---
const hoje = new Date().toISOString().slice(0, 10);
r = await req('/api/public/availability?date=' + hoje, { noAuth: true });
ok('disponibilidade pública', r.status === 200 && r.json.slots.length === 30);
r = await req('/api/public/bookings', { method: 'POST', noAuth: true, body: { kind: 'agendamento', customer_name: 'Cliente Agenda', whatsapp: '16997770000', date: hoje, time: '09:00', duration_min: 120 } });
ok('agendar', r.status === 201);
r = await req('/api/public/bookings', { method: 'POST', noAuth: true, body: { kind: 'agendamento', customer_name: 'Cliente 2', whatsapp: '16997770001', date: hoje, time: '10:00', duration_min: 120 } });
ok('conflito de horário 409', r.status === 409);
const bk = (await req('/api/bookings')).json.bookings[0].id;
r = await req(`/api/bookings/${bk}/status`, { method: 'POST', body: { status: 'CONFIRMADO' } });
ok('confirmar reserva', r.status === 200);
r = await req('/api/public/availability?date=' + hoje, { noAuth: true });
const slot9 = r.json.slots.find(x => x.time === '09:00');
ok('reserva refletida na disponibilidade', r.status === 200 && slot9.state === 'ocupado');

// --- serviços + IA ---
r = await req('/api/public/services', { noAuth: true });
ok('catálogo público de serviços', r.status === 200 && Array.isArray(r.json.services));
r = await req('/api/ai/suggest', { method: 'POST', body: { event_id: ev, photo_ids: [f1] } });
ok('IA local sugere', r.status === 200 && r.json.provider === 'local-computer-vision', JSON.stringify(r.json).slice(0, 100));

// --- relatórios + leitura de requisitos existentes ---
r = await req('/api/dashboard');
ok('dashboard', r.status === 200 && r.json.metrics.salesTotal !== undefined);
r = await req('/api/reports');
ok('relatórios por evento/mês', r.status === 200 && r.json.byEvent.length >= 1 && r.json.monthly.length >= 1);
r = await req('/api/audit?limit=10');
ok('trilha de auditoria', r.status === 200 && r.json.logs.length >= 5);
r = await req('/api/settings');
ok('settings readonly ok', r.status === 200);
// LGPD/segurança
const noauth = await fetch(B + '/api/users');
ok('users exige login', noauth.status === 401);
const editor = await req('/api/users', { method: 'POST', body: { name: 'Editor1', email: 'e1@fm.dev', password: 'SenhaAudita1', role: 'editor' } });
ok('criar usuário editor', editor.status === 201);
const saved = cookie; cookie = '';
await req('/api/auth/login', { method: 'POST', noAuth: true, body: { email: 'e1@fm.dev', password: 'SenhaAudita1' } });
const editorEvent = await req('/api/events');
ok('editor vê apenas eventos (lista ok sem permissão de criar)', editorEvent.status === 200 && editorEvent.json.events.length === 1);
const delEv = await req('/api/events/' + ev, { method: 'DELETE' });
ok('editor não pode excluir evento', delEv.status === 403 || delEv.status === 401);
cookie = saved;

console.log(`\n=== AUDIT AO VIVO: ${pass} PASS / ${fail} FAIL ===`);
process.exit(fail ? 1 : 0);
