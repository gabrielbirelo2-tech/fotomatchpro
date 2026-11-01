import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cfg } from './config.mjs';

export async function bodyJson(req, max=cfg.maxJsonMb*1024*1024){
  let size=0; const chunks=[]; for await(const c of req){size+=c.length;if(size>max)throw Object.assign(new Error('Corpo da requisição muito grande.'),{status:413});chunks.push(c);} const raw=Buffer.concat(chunks).toString('utf8'); if(!raw)return{}; try{return JSON.parse(raw)}catch{throw Object.assign(new Error('JSON inválido.'),{status:400})}
}
export function sendJson(res,status,data,headers={}){const b=Buffer.from(JSON.stringify(data));res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Content-Length':b.length,'Cache-Control':'no-store',...headers});res.end(b)}
export function sendText(res,status,text,type='text/plain; charset=utf-8',headers={}){const b=Buffer.from(String(text));res.writeHead(status,{'Content-Type':type,'Content-Length':b.length,...headers});res.end(b)}
export function routeMatch(pathname,pattern){const a=pathname.split('/').filter(Boolean),b=pattern.split('/').filter(Boolean);if(a.length!==b.length)return null;const p={};for(let i=0;i<a.length;i++){if(b[i].startsWith(':'))p[b[i].slice(1)]=decodeURIComponent(a[i]);else if(a[i]!==b[i])return null;}return p}
import crypto from 'node:crypto';
export function staticFile(res,root,pathname,req){
  let rel=pathname==='/'?'index.html':pathname.replace(/^\//,''); rel=rel.replace(/\.\./g,''); let file=path.join(root,rel);
  // Trava de travessia: o arquivo resolvido precisa estar dentro da raiz pública.
  const resolved=path.resolve(file);
  if(!(resolved===path.resolve(root)||resolved.startsWith(path.resolve(root)+path.sep)))file=path.join(root,'index.html');
  else if(!fs.existsSync(file)||fs.statSync(file).isDirectory())file=path.join(root,'index.html');
  const ext=path.extname(file).toLowerCase(); const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json','.json':'application/json'};
  const b=fs.readFileSync(file); const etag=`W/"${crypto.createHash('sha1').update(b).digest('hex').slice(0,16)}"`;
  if(req&&req.headers['if-none-match']===etag){res.writeHead(304,{ETag:etag});return res.end()}
  res.writeHead(200,{'Content-Type':types[ext]||'application/octet-stream','Content-Length':b.length,'ETag':etag,'Cache-Control':'no-cache'});res.end(b);
}
