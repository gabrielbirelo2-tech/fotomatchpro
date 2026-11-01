// FotoMatch Pro — proxy da API no Netlify.
// Encaminha /api/*, /media/* e /cover/* para o backend Node em API_ORIGIN
// preservando cookies, headers de segurança e streaming de respostas (fotos/ZIP).
// Sem API_ORIGIN configurada, responde 503 com orientação clara (nada de simulação).

const STRIP_REQ = new Set(['host', 'connection', 'content-length', 'transfer-encoding', 'keep-alive', 'upgrade']);
const STRIP_RES = new Set(['connection', 'transfer-encoding', 'content-encoding', 'content-length', 'keep-alive']);
const ROUTES = ['/api/', '/media/', '/cover/'];

export default async (req, context) => {
  const origin = (process.env.API_ORIGIN || '').replace(/\/$/, '');
  if (!origin) {
    return new Response(JSON.stringify({ error: 'API_ORIGIN não configurada no Netlify. Aponte para o backend Node (HTTPS). Veja docs/DEPLOY_NETLIFY.md.' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }
  const u = new URL(req.url);
  let p = u.pathname;
  const fx = p.indexOf('/.netlify/functions/api');
  if (fx === 0) p = p.slice('/.netlify/functions/api'.length) || '/';
  if (!ROUTES.some(r => p.startsWith(r))) p = (fx >= 0 ? '' : p) || p; // path configurado preserva a rota original
  const target = origin + p + u.search;

  const headers = new Headers();
  for (const [k, v] of req.headers.entries()) {
    if (!STRIP_REQ.has(k)) headers.set(k, v);
  }
  headers.set('x-forwarded-host', u.host);
  if (!headers.has('x-forwarded-proto')) headers.set('x-forwarded-proto', 'https');

  let body;
  if (!['GET', 'HEAD'].includes(req.method)) body = req.body;

  let res;
  try {
    res = await fetch(target, { method: req.method, headers, body, duplex: 'half', redirect: 'manual' });
  } catch (err) {
    return new Response(JSON.stringify({ error: `Backend inacessível em API_ORIGIN: ${String(err && err.message || err).slice(0, 200)}` }), {
      status: 502,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }

  const out = new Headers();
  for (const [k, v] of res.headers.entries()) {
    const key = k.toLowerCase();
    if (STRIP_RES.has(key) || key.startsWith('x-netlify-')) continue;
    out.set(k, v);
  }
  out.set('Cache-Control', 'no-store');
  return new Response(res.body, { status: res.status, headers: out });
};

// Rotas atendidas por esta função (Netlify Functions v2).
// media/cover são estáticos-para-o-CDN? Não: dependem do SQLite do backend, então vão ao proxy.
export const config = { path: ['/api/*', '/media/*', '/cover/*'] };
