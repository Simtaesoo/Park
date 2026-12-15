// 길찾기 계산: 열린 땅 · 벽 우회 · 갇힌 목표 · 속도
import assert from 'node:assert/strict';
import { makeGrid, findPath, pathLength, freeNear } from '../public/nav.js';
const t = (name, fn) => { fn(); console.log('ok  ', name); };
const open = () => false;
const wall = (x, z, rr) => Math.abs(x) < 2 + rr && Math.abs(z) < 30 + rr;

t('열린 땅: 두 점이면 되고 길이 ≈ 100', () => {
  const p = findPath(makeGrid(open, 100, 50), { x: -50, z: 0 }, { x: 50, z: 0 });
  assert.equal(p.length, 2); assert.ok(Math.abs(pathLength(p) - 100) < .5);
});
t('벽: 돌아가되 막힌 칸을 지나지 않음', () => {
  const p = findPath(makeGrid(wall, 100, 60), { x: -20, z: 0 }, { x: 20, z: 0 }), L = pathLength(p);
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1], b = p[i], n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / .5);
    for (let s = 0; s <= n; s++) assert.ok(!wall(a.x + (b.x - a.x) * s / n, a.z + (b.z - a.z) * s / n, 0));
  }
  assert.ok(L > 40 && L < 110, L);
});
t('목표가 벽 속이면 가까운 빈 곳으로, 완전히 갇히면 null', () => {
  const G = makeGrid(wall, 100, 60), p = findPath(G, { x: -20, z: 0 }, { x: 0, z: 0 });
  assert.ok(p); const e = p[p.length - 1]; assert.ok(!wall(e.x, e.z, 0)); assert.ok(freeNear(G, 0, 0));
  const ring = (x, z) => { const r = Math.hypot(x, z); return r > 8 && r < 12; };
  assert.equal(findPath(makeGrid(ring, 60, 60), { x: 30, z: 0 }, { x: 0, z: 0 }), null);
});
t('속도: 190×100 · 상자 40개 · 20회 각 < 50ms', () => {
  let sd = 7; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const bs = Array.from({ length: 40 }, () => ({ x: (R() - .5) * 360, z: (R() - .5) * 180, w: 3 + R() * 10, d: 3 + R() * 10 }));
  const solid = (x, z, rr) => bs.some(b => Math.abs(x - b.x) < b.w + rr && Math.abs(z - b.z) < b.d + rr);
  const G = makeGrid(solid, 190, 100); let mx = 0, n = 0;
  while (n < 20) {
    const a = freeNear(G, (R() - .5) * 360, (R() - .5) * 180), b = freeNear(G, (R() - .5) * 360, (R() - .5) * 180);
    const t0 = performance.now(); findPath(G, a, b); const dt = performance.now() - t0; mx = Math.max(mx, dt); n++;
    assert.ok(dt < 50, dt);
  }
  console.log(`     최대 ${mx.toFixed(1)}ms`);
});
console.log('\n모두 통과');
