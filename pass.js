/* 입장권 · 세션 (Web Crypto — Cloudflare Worker 와 Node 둘 다에서 돈다)
   입장권(02가 만듦, 5분):  base64url(JSON {p, n, exp}) + '.' + base64url(HMAC-SHA256(PARK_KEY, 'pass|' + 앞부분))
     p = 가명 id(02가 HMAC(PARK_KEY, 'park|' + 교사 id) 앞 16자로 만듦) · n = 한 번만 쓰는 무작위 값
   세션(공원이 만듦, 12시간 쿠키): base64url(JSON {p, exp}) + '.' + base64url(HMAC-SHA256(PARK_KEY, 'sess|' + 앞부분))
   어느 쪽에도 이름 · 교사 id 는 없다. 02 의 같은 형식은 api/perf.js 의 parkPass 에 있다(바꾸면 둘 다 바꾼다). */
const enc = new TextEncoder();
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64u = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return atob(s); };
const keys = new Map();
async function hmac(key, msg) {
  let k = keys.get(key); if (!k) { k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); keys.set(key, k); }
  return b64u(await crypto.subtle.sign('HMAC', k, enc.encode(msg)));
}
function same(a, b) { if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
const PID = /^[A-Za-z0-9_-]{16}$/, NONCE = /^[A-Za-z0-9_-]{16,64}$/;

async function make(key, kind, obj) { const b = b64u(enc.encode(JSON.stringify(obj))); return b + '.' + await hmac(key, kind + '|' + b); }
async function open(key, kind, tok, now) {
  if (!key || typeof tok !== 'string' || tok.length > 600) return null;
  const [b, s, extra] = tok.split('.'); if (!b || !s || extra !== undefined) return null;
  if (!same(s, await hmac(key, kind + '|' + b))) return null;
  let o; try { o = JSON.parse(fromB64u(b)); } catch (e) { return null; }
  if (!o || typeof o.exp !== 'number' || o.exp <= now || !PID.test(o.p || '')) return null;
  return o;
}
export const PASS_MS = 5 * 60e3, SESS_MS = 12 * 3600e3;
/* 입장권 확인 → {p, n, exp} 또는 null. 5분보다 길게 잡힌 입장권도 거절(02 쪽 실수 막기) */
export async function openPass(key, tok, now = Date.now()) { const o = await open(key, 'pass', tok, now); return o && NONCE.test(o.n || '') && o.exp - now <= PASS_MS + 5e3 ? o : null; }
export const makeSession = (key, p, now = Date.now()) => make(key, 'sess', { p, exp: now + SESS_MS });
export const openSession = (key, tok, now = Date.now()) => open(key, 'sess', tok, now);
/* 점검용: 02 와 같은 방법으로 입장권 만들기 */
export const makePass = (key, p, n, exp) => make(key, 'pass', { p, n, exp });
