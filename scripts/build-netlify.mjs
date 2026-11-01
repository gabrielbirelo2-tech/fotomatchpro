// Gera a pasta `netlify-upload/` pronta para ser enviada ao Netlify:
//  - todo o front estático (raiz)
//  - netlify/functions/api.mjs (proxy da API para o backend em API_ORIGIN)
//  - netlify.toml + _redirects + _headers
// Uso: node scripts/build-netlify.mjs
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dist = path.join(root, 'dist');
const out = path.join(root, 'netlify-upload');

if (!fs.existsSync(dist)) {
  console.error('dist/ não encontrada — rode `npm run build` antes.');
  process.exit(1);
}

fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(dist, out, { recursive: true });

fs.mkdirSync(path.join(out, 'netlify', 'functions'), { recursive: true });
fs.copyFileSync(
  path.join(root, 'netlify', 'functions', 'api.mjs'),
  path.join(out, 'netlify', 'functions', 'api.mjs'),
);

// _redirects funciona em drag&drop; netlify.toml cobre deploys por Git/CLI.
// (não copy netlify.toml para a pasta de upload - ele define functions dir relativo ao repo)
fs.writeFileSync(
  path.join(out, '_redirects'),
  [
    '/api/*    /.netlify/functions/api    200',
    '/media/*  /.netlify/functions/api    200',
    '/cover/*  /.netlify/functions/api    200',
    '/*        /index.html                200',
    '',
  ].join('\n'),
);

fs.writeFileSync(
  path.join(out, '_headers'),
  [
    '/*',
    '  X-Frame-Options: DENY',
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '',
    '/assets/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '',
  ].join('\n'),
);

const files = [];
(function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else files.push(path.relative(out, p).split(path.sep).join('/'));
  }
})(out);
console.log(`Pasta pronta: netlify-upload/ (${files.length} arquivos - arraste a pasta inteira em app.netlify.com/drop)`);
