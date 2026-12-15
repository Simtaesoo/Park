/* 길찾기: 걸을 수 있는 격자 + A* + 직선 시야 다듬기 — 화면과 떨어진 순수 계산만(시험하기 쉽게)
   - 장애물은 solid(x,z,rr)로만 물어본다. 격자는 한 번 굽고 계속 쓴다. */
export function makeGrid(solid, bx, bz, cell = 1.5, rr = .45) {
  const nx = Math.ceil(2 * bx / cell), nz = Math.ceil(2 * bz / cell), block = new Uint8Array(nx * nz);
  for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) block[k * nx + i] = solid(-bx + (i + .5) * cell, -bz + (k + .5) * cell, rr) ? 1 : 0;
  return { cell, bx, bz, nx, nz, block };
}
const cx = (G, i) => -G.bx + (i + .5) * G.cell, cz = (G, k) => -G.bz + (k + .5) * G.cell;
const ci = (G, x) => Math.floor((x + G.bx) / G.cell), ck = (G, z) => Math.floor((z + G.bz) / G.cell);
const inb = (G, i, k) => i >= 0 && k >= 0 && i < G.nx && k < G.nz;
const free = (G, i, k) => inb(G, i, k) && !G.block[k * G.nx + i];
const isFree = (G, x, z) => free(G, ci(G, x), ck(G, z));
/* 막힌 칸이면 가장 가까운 빈 칸(고리 모양으로 넓혀 가며) — 순간이동 착지·시작/끝 보정 */
function snap(G, i, k, R = 12) {
  i = Math.min(G.nx - 1, Math.max(0, i)); k = Math.min(G.nz - 1, Math.max(0, k));
  if (free(G, i, k)) return [i, k];
  for (let r = 1; r <= R; r++) {
    let best = null, bd = 1e9;
    for (let dk = -r; dk <= r; dk++) for (let di = -r; di <= r; di++) {
      if (Math.max(Math.abs(di), Math.abs(dk)) !== r || !free(G, i + di, k + dk)) continue;
      const d = di * di + dk * dk; if (d < bd) { bd = d; best = [i + di, k + dk]; }
    }
    if (best) return best;
  }
  return null;
}
export function freeNear(G, x, z) {
  if (isFree(G, x, z)) return { x, z };
  const s = snap(G, ci(G, x), ck(G, z)); return s ? { x: cx(G, s[0]), z: cz(G, s[1]) } : null;
}
/* 작은 이진 힙(비용 f 기준) */
class Heap {
  constructor() { this.a = []; this.f = []; }
  get size() { return this.a.length; }
  push(v, f) {
    const a = this.a, F = this.f; let i = a.length; a.push(v); F.push(f);
    while (i > 0) { const p = (i - 1) >> 1; if (F[p] <= f) break; a[i] = a[p]; F[i] = F[p]; i = p; }
    a[i] = v; F[i] = f;
  }
  pop() {
    const a = this.a, F = this.f, top = a[0], v = a.pop(), f = F.pop(), n = a.length;
    if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && F[c + 1] < F[c]) c++; if (F[c] >= f) break; a[i] = a[c]; F[i] = F[c]; i = c; } a[i] = v; F[i] = f; }
    return top;
  }
}
const SQ = Math.SQRT2, MAXEXP = 60000;
const D8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, SQ], [1, -1, SQ], [-1, 1, SQ], [-1, -1, SQ]];
/* 두 점 사이 직선이 전부 빈 칸인가(cell/2마다 찍어 본다) */
function clear(G, a, b) {
  const L = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(L / (G.cell / 2)));
  for (let s = 0; s <= n; s++) { const t = s / n; if (!isFree(G, a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t)) return false; }
  return true;
}
export function findPath(G, from, to, solid) {
  const s = snap(G, ci(G, from.x), ck(G, from.z)), g = snap(G, ci(G, to.x), ck(G, to.z)); if (!s || !g) return null;
  const { nx } = G, S = s[1] * nx + s[0], T = g[1] * nx + g[0], N = nx * G.nz;
  const gs = new Float32Array(N).fill(Infinity), par = new Int32Array(N).fill(-1), done = new Uint8Array(N);
  const h = (i, k) => { const dx = Math.abs(i - g[0]), dz = Math.abs(k - g[1]); return (dx + dz) + (SQ - 2) * Math.min(dx, dz); };
  const open = new Heap(); gs[S] = 0; open.push(S, h(s[0], s[1])); let ex = 0, hit = false;
  while (open.size) {
    const c = open.pop(); if (done[c]) continue; done[c] = 1;
    if (c === T) { hit = true; break; } if (++ex > MAXEXP) return null;
    const ci_ = c % nx, ck_ = (c - ci_) / nx;
    for (const [di, dk, w] of D8) {
      const ni = ci_ + di, nk = ck_ + dk; if (!free(G, ni, nk)) continue;
      if (di && dk && (!free(G, ci_ + di, ck_) || !free(G, ci_, ck_ + dk))) continue;   // 모서리 가로지르기 금지
      const n = nk * nx + ni, ng = gs[c] + w; if (ng >= gs[n]) continue;
      gs[n] = ng; par[n] = c; open.push(n, ng + h(ni, nk));
    }
  }
  if (!hit) return null;
  let raw = []; for (let c = T; c >= 0; c = par[c]) raw.push({ x: cx(G, c % nx), z: cz(G, (c / nx) | 0) }); raw.reverse();
  // 끝은 목표 칸이 비었으면 목표 그대로, 시작도 칸이 비었으면 출발점 그대로
  if (isFree(G, to.x, to.z) && g[0] === ci(G, to.x) && g[1] === ck(G, to.z)) raw[raw.length - 1] = { x: to.x, z: to.z };
  if (isFree(G, from.x, from.z)) raw[0] = { x: from.x, z: from.z };
  const out = [raw[0]]; let a = 0;
  while (a < raw.length - 1) {   // 직선으로 갈 수 있는 가장 먼 점으로 건너뛰기(끈 당기기)
    let b = raw.length - 1; while (b > a + 1 && !clear(G, raw[a], raw[b])) b--;
    out.push(raw[b]); a = b;
  }
  return out;
}
export const pathLength = pts => { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z); return L; };
