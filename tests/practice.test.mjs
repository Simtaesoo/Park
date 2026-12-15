// 산사 수행 계산: 정각 범종 · 108배 판정 · 염주
import assert from 'node:assert/strict';
import { hourlyStrike, judgeBow, bowDone, malaNext, BOW_LEAD } from '../public/practice.js';
const t = (name, fn) => { fn(); console.log('ok  ', name); };

t('정각 범종: 0분 0 · 9 · 18초에 세 번, 그 밖엔 없음', () => {
  const at = (m, s) => hourlyStrike(new Date(2026, 11, 15, 14, m, s));
  assert.equal(at(0, 0).k, 0); assert.equal(at(0, 9).k, 1); assert.equal(at(0, 19).k, 2); assert.equal(at(0, 18).hour, 14);
  assert.equal(at(0, 5), null); assert.equal(at(0, 27), null); assert.equal(at(1, 0), null);
  assert.notEqual(at(0, 0).key, at(0, 9).key);
});
t('108배: 박자에 맞으면 딱/좋아요, 같은 박자 두 번 · 범위 밖은 miss', () => {
  const P = 2, n = 5, used = new Set();
  const a = judgeBow(BOW_LEAD + .05, P, n, used); assert.equal(a.grade, 'p'); assert.equal(a.i, 0); used.add(a.i);
  assert.equal(judgeBow(BOW_LEAD + .1, P, n, used).grade, 'm');
  assert.equal(judgeBow(BOW_LEAD + P + .3, P, n, used).grade, 'g');
  assert.equal(judgeBow(BOW_LEAD + 2 * P + .6, P, n, used).grade, 'm');
  assert.equal(judgeBow(0, P, n, used).i, -1); assert.equal(judgeBow(BOW_LEAD + 9 * P, P, n, used).i, -1);
  assert.equal(bowDone(BOW_LEAD + 4 * P, P, n), false); assert.equal(bowDone(BOW_LEAD + 4 * P + 1, P, n), true);
});
t('염주: 27알마다 울림, 108알이면 한 바퀴 돌고 0으로', () => {
  assert.deepEqual(malaNext(0), { count: 1, round: false, chime: false });
  assert.equal(malaNext(26).chime, true); const r = malaNext(107); assert.equal(r.round, true); assert.equal(r.count, 0); assert.equal(r.chime, true);
});
console.log('\n모두 통과');
