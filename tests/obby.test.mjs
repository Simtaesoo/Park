// 포물선 점프 코스 규칙 점검(브라우저 없이).  node tests/obby.test.mjs
// 단계마다 단추로 닿는 꼭짓점(p, q: 0.5 간격, 0.5~6) 가운데 착지가 되는 것이 있는지 전부 따져 본다.
import assert from 'node:assert/strict';
import { COURSES, flight } from '../public/obby.js';
let fails = 0; const test = (n, f) => { try { f(); console.log('ok  ', n); } catch (e) { fails++; console.log('FAIL', n, '\n    ', e.message); } };
const grid = []; for (let p = .5; p <= 6; p += .5) for (let q = .5; q <= 6; q += .5) grid.push([p, q]);
COURSES.forEach((C, ci) => test(`${C.name}: 모든 틈에 착지하는 꼭짓점이 있다`, () => {
  C.gaps.forEach((g, i) => {
    const ok = C.move ? [0, .4, .8, 1.2, 1.6, 2, 2.4, 2.8].some(t0 => grid.some(([p, q]) => flight(p, q, g, dt => Math.sin((t0 + dt) * Math.PI * 2 / C.period) * C.move).ok))
      : grid.some(([p, q]) => flight(p, q, g).ok);
    assert.ok(ok, `틈 ${i + 1} (앞으로 ${g.d}, 높이 ${g.h || 0}) 에 답이 없음`);
  });
}));
test('같은 높이: 착지점은 2p (대칭)', () => { const r = flight(3, 2, { d: 6 }); assert.ok(r.ok); assert.ok(Math.abs(r.land - 6) < 1e-9); assert.ok(!flight(2.5, 2, { d: 6 }).ok, '2p = 5 는 모자람'); });
test('허들 · 천장 · 꼭짓점이 낮음 은 실패 이유를 알려 준다', () => {
  assert.match(flight(3, 1, { d: 6, hurdle: 1.5 }).why, /허들/); assert.match(flight(3, 4, { d: 6, cap: 3 }).why, /천장/); assert.match(flight(3, 1, { d: 5, h: 1.5 }).why, /높아야/); });
test('높이가 다른 발판: 착지점 = p + p√(1 − h/q)', () => { const r = flight(3, 4, { d: 4.5, h: 3 }); assert.ok(Math.abs(r.land - 4.5) < 1e-9 && r.ok); });
console.log(fails ? `\n${fails}개 실패` : '\n모두 통과'); process.exit(fails ? 1 : 0);
