// B급 하늘: UFO · 유니콘 자리는 시각만으로 정해진다(모든 화면이 같게)
import assert from 'node:assert/strict';
import { ufoAt, unicornAt, UFO_SPOTS, UFO_STAY, UFO_MOVE } from '../public/sky.js';
const t = (name, fn) => { fn(); console.log('ok  ', name); };
t('UFO: 40초 머물고 18초 날아 다음 곳으로, 한 바퀴 돌면 처음 자리', () => {
  const C = UFO_STAY + UFO_MOVE, a = ufoAt(10); assert.equal(a.stay, true); assert.deepEqual([a.x, a.z], [UFO_SPOTS[0].x, UFO_SPOTS[0].z]);
  assert.equal(ufoAt(UFO_STAY + 1).stay, false); const b = ufoAt(C + 1); assert.deepEqual([b.x, b.z], [UFO_SPOTS[1].x, UFO_SPOTS[1].z]);
  const c = ufoAt(C * UFO_SPOTS.length + 5); assert.deepEqual([c.x, c.z], [a.x, a.z]); assert.equal(ufoAt(1e9 + .5).x, ufoAt(1e9 + .5).x);
});
t('유니콘: 늘 하늘(높이 ≥ 4)이고 같은 시각이면 같은 자리', () => {
  for (let i = 0; i < 3; i++) for (let s = 0; s < 400; s += .37) { const p = unicornAt(i, 1.8e9 + s); assert.ok(p.y >= 4, `유니콘 ${i} 높이 ${p.y}`); }
  assert.deepEqual(unicornAt(1, 123.4), unicornAt(1, 123.4));
});
console.log('\n모두 통과');
