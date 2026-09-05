import crypto from 'node:crypto';
import { cfg } from './config.mjs';

export function id(prefix = '') { return prefix + crypto.randomUUID(); }
export function token(bytes = 32) { return crypto.randomBytes(bytes).toString('base64url'); }
export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  if (typeof password !== 'string' || password.length < 8) throw new Error('A senha precisa ter pelo menos 8 caracteres.');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}
export function verifyPassword(password, stored = '') {
  try {
    const [salt, expectedHex] = stored.split(':');
    const actual = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    return expected.length === actual.length && crypto.timingSafeEqual(actual, expected);
  } catch { return false; }
}
export function sha256(value) { return crypto.createHash('sha256').update(String(value)).digest('hex'); }
export function hmac(value) { return crypto.createHmac('sha256', cfg.appSecret).update(String(value)).digest('base64url'); }
export function signValue(value) { return `${value}.${hmac(value)}`; }
export function verifySigned(signed = '') {
  const i = signed.lastIndexOf('.'); if (i < 0) return null;
  const value = signed.slice(0, i), sig = signed.slice(i + 1), expected = hmac(value);
  try { return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected)) ? value : null; } catch { return null; }
}
export function parseCookies(header = '') {
  const out = {};
  for (const part of header.split(';')) { const i = part.indexOf('='); if (i > 0) out[decodeURIComponent(part.slice(0,i).trim())] = decodeURIComponent(part.slice(i+1).trim()); }
  return out;
}
export function sessionCookie(value, maxAgeSeconds) {
  const secure = cfg.nodeEnv === 'production' ? '; Secure' : '';
  return `fm_session=${encodeURIComponent(value)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAgeSeconds}${secure}`;
}
export const clearSessionCookie = () => `fm_session=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${cfg.nodeEnv === 'production' ? '; Secure' : ''}`;
export function sanitizeFilename(name = 'arquivo') {
  return String(name).normalize('NFKD').replace(/[^a-zA-Z0-9._-]/g, '_').replace(/_+/g,'_').slice(0,180) || 'arquivo';
}
export function safeEqual(a,b) { try { const A=Buffer.from(String(a)), B=Buffer.from(String(b)); return A.length===B.length && crypto.timingSafeEqual(A,B);} catch{return false;} }
