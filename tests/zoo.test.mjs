// 동물원: 모형의 실제 높이가 진짜 동물 크기(SIZES, m)와 맞는지 잰다 — 브라우저 없이
import assert from 'node:assert/strict';
import * as T from '../public/vendor/three.module.min.js';
import { makeAnimal, SIZES, M, PERSON } from '../public/animals.js';
const ctx = {}, box = new T.Box3(), rows = [];
for (const [k, s] of Object.entries(SIZES)) {
  const a = makeAnimal(T, k, ctx); a.g.updateMatrixWorld(true);
  const top = s.top === 'sh' ? box.setFromObject(a.body).max.y : box.setFromObject(a.g).max.y, all = box.setFromObject(a.g);
  rows.push([k, s.h, +top.toFixed(2), +(all.max.z - all.min.z).toFixed(2)]);
  if (process.env.SHOW) continue;
  assert.ok(Math.abs(top - s.h) / s.h < .12, `${k}: 모형 ${top.toFixed(2)} m · 실제 ${s.h} m`);
  assert.ok(all.min.y > -.08, `${k}: 땅 밑으로 ${all.min.y.toFixed(2)} m`);
}
console.table(rows.map(([k, h, top, len]) => ({ 종: k, 실제_m: h, 모형_m: top, 앞뒤_m: len, 세계단위: +(top * M).toFixed(2), 사람의_배: +(h / PERSON).toFixed(2) })));
assert.ok(Math.abs(M * PERSON - 2.0) < 1e-9, '사람 1.65 m = 캐릭터 2.0 단위');
console.log('ok   동물 13종(14모형) 높이가 실제 크기의 ±12% 안\n\n모두 통과');
