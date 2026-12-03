// 물풍선 배틀 섬 점검: 학년별 문제의 정답이 맞고(따로 계산해 대조), 보기가 4개 · 겹치지 않고 · 정답을 품는지, 글에 '+ 0' 같은 어색한 식이 없는지. 던지기 포물선이 목표에 닿는지.
import assert from 'node:assert/strict';
import { QUIZ, makeQ, launch, G } from '../public/arena.js';
const sup = s => s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c));
const N = s => Number(s.replace(/−/g, '-'));
/* 문제 글을 다시 읽어 답을 따로 구한다 */
function solve(q) { let m;
  if ((m = q.match(/^\(−(\d+)\) \+ (\d+) = \?$/))) return -m[1] + +m[2];
  if ((m = q.match(/^(\d+) − \(−(\d+)\) = \?$/))) return +m[1] + +m[2];
  if ((m = q.match(/^\(−(\d+)\) × \(−(\d+)\) = \?$/))) return m[1] * m[2];
  if ((m = q.match(/^x = (−?\d+) 일 때, (\d+)x ([+−]) (\d+) 의 값은\?$/))) return m[2] * N(m[1]) + (m[3] === '+' ? 1 : -1) * m[4];
  if ((m = q.match(/^일차방정식 (\d+)x \+ (\d+) = (−?\d+) 의 해 x = \?$/))) return (N(m[3]) - m[2]) / m[1];
  if ((m = sup(q).match(/^a(\d+) × a(\d+) = a□/))) return +m[1] + +m[2];
  if ((m = sup(q).match(/^\(a(\d+)\)(\d+) = a□/))) return m[1] * m[2];
  if ((m = q.match(/^연립방정식 x \+ y = (−?\d+), x − y = (−?\d+) 에서 x = \?$/))) return (N(m[1]) + N(m[2])) / 2;
  if ((m = q.match(/^일차함수 y = (−?\d*)x ([+−]) (\d+) 에서 x = (−?\d+) 일 때 y = \?$/))) { const a = m[1] === '' ? 1 : m[1] === '−' ? -1 : N(m[1]); return a * N(m[4]) + (m[2] === '+' ? 1 : -1) * m[3]; }
  if ((m = q.match(/^두 점 \((−?\d+), (−?\d+)\), \((−?\d+), (−?\d+)\) 를 지나는/))) return (N(m[4]) - N(m[2])) / (N(m[3]) - N(m[1]));
  if ((m = q.match(/^√(\d+) 의 값은\?$/))) return Math.sqrt(+m[1]);
  if ((m = q.match(/^√(\d+) × √(\d+) = \?$/))) return Math.sqrt(m[1] * m[2]);
  if ((m = q.match(/^x² ([+−]) (\d*)x − (\d+) = \(x \+ (\d+)\)\(x − □\)/))) { const s = (m[1] === "+" ? 1 : -1) * (m[2] === "" ? 1 : +m[2]), p = -m[3], a = +m[4]; assert.equal(a * (s - a), p, '인수분해 식이 맞아야 함: ' + q); return a - s; }
  if ((m = q.match(/^이차방정식 \(x ([+−]) (\d+)\)\(x ([+−]) (\d+)\) = 0 의 두 해 중 큰 것은\?$/))) return Math.max((m[1] === '−' ? 1 : -1) * m[2], (m[3] === '−' ? 1 : -1) * m[4]);
  if ((m = q.match(/^이차함수 y = .*\(x ([+−]) (\d+)\)² [+−] \d+ 의 꼭짓점의 x좌표는\?$/))) return (m[1] === '−' ? 1 : -1) * m[2];
  throw new Error('모르는 문제 꼴: ' + q); }
let n = 0;
for (const gr of Object.keys(QUIZ)) for (let i = 0; i < 3000; i++) { const q = makeQ(gr);
  assert.equal(q.opts.length, 4, q.q); assert.equal(new Set(q.opts).size, 4, q.q + ' 보기 겹침 ' + q.opts); assert.ok(q.opts.includes(q.ans), q.q);
  assert.ok(!/NaN|undefined|Infinity|[+−] 0\b|\(x [+−] 0\)|\b1x|  /.test(q.q + q.opts.join() + q.e), '어색한 글: ' + q.q + ' | ' + q.e);
  assert.ok(q.opts.every(o => Number.isInteger(+o)), '보기는 정수: ' + q.opts);
  assert.equal(+q.ans, solve(q.q), '정답 대조: ' + q.q); n++; }
console.log(`ok   학년별 문제 ${n}개: 정답 대조 · 보기 4개 · 어색한 식 없음`);
/* 던지기: 처음 속도로 t 초 날면 목표 자리에 닿는다 */
const from = { x: 0, y: 1.5, z: 0 }, to = { x: 6, y: .9, z: -4 }, t = .8, v = launch(from, to, t);
assert.ok(Math.abs(from.x + v.vx * t - to.x) < 1e-9 && Math.abs(from.y + v.vy * t - G * t * t / 2 - to.y) < 1e-9 && Math.abs(from.z + v.vz * t - to.z) < 1e-9);
console.log('ok   물풍선 포물선이 목표에 닿는다(중력 9.8)'); console.log('\n모두 통과');
