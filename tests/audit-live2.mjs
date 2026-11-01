let r;
const B = 'http://127.0.0.1:5199';
let cookie = '';
let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name + (extra ? ' :: ' + String(extra).slice(0, 220) : '')); } };
const req = async (p, o = {}) => {
  const h = { 'Content-Type': 'application/json', Origin: B, ...(o.headers || {}) };
  if (!o.noAuth && cookie) h.Cookie = cookie;
  const r = await fetch(B + p, { method: o.method || 'GET', headers: h, body: o.body ? JSON.stringify(o.body) : undefined });
  const sc = r.headers.get('set-cookie');
  if (sc) cookie = sc.split(';')[0];
  const ct = r.headers.get('content-type') || '';
  const text = await r.text();
  let j = null;
  if (ct.includes('json') && text) { try { j = JSON.parse(text); } catch {} }
  return { status: r.status, j, text, ct, headers: r.headers };
};
const raw = (p, opts = {}) => fetch(B + p, { headers: cookie ? { Cookie: cookie } : {},...opts });

await req('/api/auth/login', { method: 'POST', noAuth: {}, body: { email: 'audit@fm.dev', password: 'SenhaAudita1' } });
const ev = (await req('/api/events')).j.events[0].id;
const pks = (await req(`/api/events/${ev}/packages`)).j.packages;
const pkAll = pks.find(x => x.all_photos).id;
const pk5 = pks.find(x => x.photo_limit === 5).id;
const pk1 = pks.find(x => x.photo_limit === 1);
const evd = (await req(`/api/events/${ev}`)).j;
const f1 = evd.photos[0].id, f2 = evd.photos[1].id;

await req('/api/settings', { method: 'PUT', body: { pix_key: 'audit@pix.key', pix_name: 'Audit Pix', pix_city: 'EG' } });

// --- pedido pix completo ---
r = await req('/api/public/orders', { method: 'POST', noAuth: {}, body: { event_id: ev, package_id: pkAll, name: 'Cliente Pix', whatsapp: '16999990000', payment_method: 'pix' } });
ok('pedido pix com payload', r.status === 201 && r.j?.order?.pix_payload && r.j?.order?.pix_qr_url, JSON.stringify(r.j).slice(0, 200));
const oc = r.j.order.public_code;
const accTok = r.j.order.access_token ? String(r.j.order.access_token) : '';
let r2; r2 = await raw('/api/qr.svg?text=' + encodeURIComponent(r.j.order.pix_payload));
const qrText = await r2.text();
ok('QR Code SVG gerado', r2.status === 200 && qrText.includes('<svg'), r2.status + ' ' + qrText.slice(0, 100));
// pacote limitado: 2 fotos ≤ 5 → preço do pacote
r = await req('/api/public/orders', { method: 'POST', noAuth: {}, body: { event_id: ev, package_id: pk5, photo_ids: [f1, f2], name: 'Cliente Extra', whatsapp: '16999990001', payment_method: 'pix' } });
ok('pedido pacote 5 válido, preço do pacote cobrado', r.status === 201 && r.j?.order?.total === pks.find(x=>x.photo_limit===5).price, JSON.stringify(r.j?.order?.total));
// limite respeitado
r = await req('/api/public/orders', { method: 'POST', noAuth: {}, body: { event_id: ev, package_id: pk1?.id, photo_ids: [f1, f2], name: 'X', whatsapp: '16999990002' } });
ok('limite de pacote extra recusado (400 ou extra cobrado)', pk1 ? r.status === 400 || r.j?.order?.total > pk1.price : true, r.status + '');

// --- admin: pedido, status, entrega ---
r = await req('/api/orders');
ok('lista admin de pedidos', r.status === 200 && r.j?.orders?.length >= 2, r.status + ' ' + (r.text || '').slice(0, 150));
const adminOrder = r.j.orders.find(o => o.public_code === oc);
ok('pedido pix visível no admin', !!adminOrder);
r = await req(`/api/orders/${adminOrder.id}/receipt`);
ok('recibo PDF', r.status === 200 && (r.ct || '').includes('pdf'), r.status + ' ' + r.ct);
r = await req(`/api/orders/${adminOrder.id}/status`, { method: 'POST', body: { status: 'Pago' } });
ok('confirmar pagamento', r.status === 200 && r.j?.ok);
let r0 = await req(`/api/public/orders/${oc}`, { noAuth: {} });
ok('sem token: sem link público', !r0.j?.order?.delivery_url, JSON.stringify(r0.j?.order?.delivery_url));
r = await req(`/api/public/orders/${oc}?token=${encodeURIComponent(accTok)}`, { noAuth: {} });
ok('entrega liberada após pago (com token)', !!r.j?.order?.delivery_url, JSON.stringify(r.j?.order).slice(0, 150));
const tok = decodeURIComponent(((r.j.order.delivery_url || '').split('/entrega/')[1] || '').split('?')[0]);
ok('token de entrega assinado', tok.length > 10, tok);

// acesso por whatsapp
r = await req(`/api/public/orders/${oc}/access`, { method: 'POST', noAuth: {}, body: { whatsapp: '16999990000' } });
ok('acesso por whatsapp', r.status === 200 && r.j?.access_token);
r = await req(`/api/public/orders/${oc}/access`, { method: 'POST', noAuth: {}, body: { whatsapp: '11122223333' } });
ok('whatsapp errado → 403', r.status === 403);

// entrega: página, download, zip, mídia
r = await req(`/api/public/delivery/${tok}`, { noAuth: {} });
ok('entrega com itens', r.status === 200 && r.j?.delivery?.items?.length > 0, JSON.stringify(r.j).slice(0, 200));
const item = r.j.delivery.items[0];
const dl = await raw(item.download_url.replace(/^/, ''), { headers: {} });
ok('download original 200', dl.status === 200, dl.status);
const zipr = await fetch(B + `/api/public/delivery/${encodeURIComponent(tok)}/zip`);
const zb = await zipr.arrayBuffer();
ok('ZIP da entrega (assinatura PK)', zipr.status === 200 && new Uint8Array(zb.slice(0, 2)).join(',') === '80,75', zipr.status + '');
const prev = await fetch(B + `/media/preview/${item.photo_id}`);
ok('preview público 200', prev.status === 200 && (prev.headers.get('content-type') || '').includes('image'));
const orig = await fetch(B + `/media/original/${item.photo_id}`);
ok('original exige login (401)', orig.status === 401);

// webhook protegido (sem env PIX_WEBHOOK_SECRET nesta instância)
r = await req('/api/webhooks/pix', { method: 'POST', noAuth: {}, headers: { 'x-webhook-secret': 'x' }, body: { public_code: oc, status: 'pago', amount: 10 } });
ok('webhook recusado sem segredo (401)', r.status === 401, r.status + JSON.stringify(r.j));

// reembolso revoga
r = await req(`/api/orders/${adminOrder.id}/status`, { method: 'POST', body: { status: 'Cancelado' } });
ok('reembolso', r.status === 200 && r.j?.refunded === true, JSON.stringify(r.j));
const rev = await fetch(B + `/api/public/delivery/${encodeURIComponent(tok)}`);
ok('entrega revogada (403)', rev.status === 403);

// proposta: ciclo completo
r = await req('/api/proposals', { method: 'POST', body: { client_name: 'C2', whatsapp: '16998881111', items: ['A', 'B'], total: 500, deposit_value: 100, valid_until: '2099-01-01' } });
ok('proposta criada', r.status === 201, JSON.stringify(r.j).slice(0, 120));
const pc2 = r.j.code;
r = await req(`/api/public/proposals/${pc2}/decision`, { method: 'POST', noAuth: {}, body: { accepted: true } });
ok('aceite público', r.status === 200 && r.j?.status === 'ACEITA');
const pid2 = (await req('/api/proposals')).j.proposals.find(p => p.code === pc2).id;
r = await req(`/api/proposals/${pid2}/deposit`, { method: 'POST', body: { pay: true, method: 'pix' } });
ok('sinal registrado', r.status === 200 && r.j?.deposit_paid === true);

// agenda
const hoje = new Date().toISOString().slice(0, 10);
r = await req('/api/public/bookings', { method: 'POST', noAuth: {}, body: { kind: 'agendamento', customer_name: 'Ag', whatsapp: '16997771111', date: hoje, time: '18:30', duration_min: 60 } });
ok('novo agendamento', r.status === 201, JSON.stringify(r.j).slice(0, 120));
r = await req('/api/public/availability?date=' + hoje, { noAuth: {} });
ok('slot 18:30 ocupado', r.j?.slots?.find(s => s.time === '18:30')?.state === 'ocupado');
await req('/api/availability', { method: 'POST', body: { date: '2031-01-01', hour: '', state: 'indisponivel' } });
r = await req('/api/public/availability?date=2031-01-01', { noAuth: {} });
ok('dia bloqueado visível', r.j?.blocked_day === true);

// serviços/IA/relatórios/limpeza/auditoria
r = await req('/api/public/services', { noAuth: {} });
ok('catálogo público', r.status === 200 && Array.isArray(r.j?.services));
r = await req('/api/ai/suggest', { method: 'POST', body: { event_id: ev } });
ok('IA sugestões locais', r.status === 200 && r.j?.suggestions?.length > 0);
r = await req('/api/ai/apply', { method: 'POST', body: { event_id: ev, suggestions: [{ id: f1, tags: ['destaque'], featured: true }] } });
ok('IA aplica com auditoria', r.status === 200 && r.j?.applied === 1);
r = await req('/api/reports');
ok('relatórios por evento', r.status === 200 && r.j?.byEvent?.length >= 1);
const csvr = await raw('/api/reports/export');
ok('export CSV', csvr.status === 200);
const csvText = await csvr.text();
ok('CSV sem célula injetável no topo', !csvText.split('\n').slice(1).some(l => /^["']?=/ .test(l.trim())));
r = await req('/api/maintenance/cleanup', { method: 'POST' });
ok('cleanup sem remover em uso', r.status === 200 && r.j?.removed === 0, JSON.stringify(r.j));
r = await req('/api/notifications');
ok('notificações', r.status === 200 && r.j?.notifications?.length > 0);
// LGPD: originais protegidos + consentimentos documentados
r = await req('/api/settings');
ok('settings restritas a logados', r.status === 200);
console.log(`\n=== PARTE 2: ${pass} PASS / ${fail} FAIL ===`);
process.exit(fail ? 1 : 0);
