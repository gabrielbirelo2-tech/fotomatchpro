// QR Code: usa a biblioteca `qrcode` quando instalada (payloads reais do Pix, qualquer versão);
// cai para o gerador local (Model 2, v4-L, modo byte — 78 bytes) em instâncias sem node_modules.
let imported = null;
async function getLib() {
  if (imported !== null) return imported;
  imported = false;
  try { const m = await import('qrcode'); imported = m.default || m || false; } catch {}
  return imported;
}
export async function qrSvg(text) {
  const lib = await getLib();
  if (lib && typeof lib.toString === 'function') {
    try {
      const svg = await lib.toString(String(text), { type: 'svg', errorCorrectionLevel: 'M', margin: 4, scale: 8 });
      if (typeof svg === 'string' && svg.startsWith('<svg')) return svg;
    } catch {}
  }
  return localSvg(text);
}
export function qrMatrix(text) {
  const bytesArr = [...new TextEncoder().encode(String(text))]; if (bytesArr.length > 78) throw new Error('Gerador local suporta no máximo 78 bytes (instale a dependência qrcode para payloads maiores).');
  const bits = (n, len) => { const a = []; for (let i = len - 1; i >= 0; i--) a.push((n >>> i) & 1); return a; };
  const gfMul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); if ((y >>> i) & 1) z ^= x; } return z & 255; };
  function rsDivisor(degree) { let r = new Uint8Array(degree); r[degree - 1] = 1; let root = 1; for (let i = 0; i < degree; i++) { for (let j = 0; j < degree; j++) { r[j] = gfMul(r[j], root); if (j + 1 < degree) r[j] ^= r[j + 1]; } root = gfMul(root, 2); } return r; }
  function rsRemainder(data, div) { const r = new Uint8Array(div.length); for (const b of data) { const factor = b ^ r[0]; r.copyWithin(0, 1); r[r.length - 1] = 0; for (let i = 0; i < r.length; i++) r[i] ^= gfMul(div[i], factor); } return [...r]; }
  const bchFormat = (data) => { let rem = data; for (let i = 0; i < 10; i++) rem = (rem << 1) ^ (((rem >>> 9) & 1) * 0x537); return ((data << 10) | rem) ^ 0x5412; };
  let b = [0, 1, 0, 0, ...bits(bytesArr.length, 8)]; for (const x of bytesArr) b.push(...bits(x, 8));
  const cap = 80 * 8; b.push(...bits(0, Math.min(4, cap - b.length))); while (b.length % 8) b.push(0);
  const data = []; for (let i = 0; i < b.length; i += 8) data.push(parseInt(b.slice(i, i + 8).join(''), 2)); let pad = 0;
  while (data.length < 80) data.push((pad++ % 2) ? 0x11 : 0xec);
  const code = [...data, ...rsRemainder(data, rsDivisor(20))], dataBits = code.flatMap(x => bits(x, 8));
  const size = 33, m = Array.from({ length: size }, () => Array(size).fill(false)), fn = Array.from({ length: size }, () => Array(size).fill(false));
  const set = (x, y, v = true, f = true) => { if (x >= 0 && y >= 0 && x < size && y < size) { m[y][x] = !!v; if (f) fn[y][x] = true; } };
  const finder = (cx, cy) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)); set(cx + dx, cy + dy, d !== 2 && d !== 4, true); } };
  finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
  for (let i = 0; i < size; i++) { if (!fn[6][i]) set(i, 6, i % 2 === 0, true); if (!fn[i][6]) set(6, i, i % 2 === 0, true); }
  const align = (cx, cy) => { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1, true); };
  align(26, 26);
  for (let i = 0; i < 9; i++) { if (!fn[8][i]) set(i, 8, false, true); if (!fn[i][8]) set(8, i, false, true); } for (let i = size - 8; i < size; i++) { set(i, 8, false, true); set(8, i, false, true); } set(8, size - 8, true, true);
  let k = 0, upward = true; for (let right = size - 1; right >= 1; right -= 2) { if (right === 6) right--; for (let vert = 0; vert < size; vert++) { const y = upward ? size - 1 - vert : vert; for (let j = 0; j < 2; j++) { const x = right - j; if (!fn[y][x]) { const bit = k < dataBits.length ? dataBits[k++] : 0; m[y][x] = !!(bit ^ (((x + y) & 1) === 0)); } } } upward = !upward; }
  const fmt = bchFormat((1 << 3) | 0); const fb = bits(fmt, 15).reverse();
  for (let i = 0; i <= 5; i++) set(8, i, fb[i], true); set(8, 7, fb[6], true); set(8, 8, fb[7], true); set(7, 8, fb[8], true); for (let i = 9; i < 15; i++) set(14 - i, 8, fb[i], true);
  for (let i = 0; i < 8; i++) set(size - 1 - i, 8, fb[i], true); for (let i = 8; i < 15; i++) set(8, size - 15 + i, fb[i], true); set(8, size - 8, true, true);
  return m;
}
function localSvg(text, scale = 8, border = 4) { const m = qrMatrix(text), n = m.length, s = (n + border * 2) * scale; let p = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (m[y][x]) p += `M${(x + border) * scale},${(y + border) * scale}h${scale}v${scale}h-${scale}z`; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" width="${s}" height="${s}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path d="${p}" fill="black"/></svg>`; }
