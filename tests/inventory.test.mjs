import assert from 'node:assert/strict';
import { play, digest } from '../inventory.js';
import { nodes, locker, roaming } from '../public/grove.js';

const rows = new Map();
const db = { get: (k) => structuredClone(rows.get(k)), put: (k, v) => rows.set(k, structuredClone(v)) };
let now = 100000,
  s = { v: 0 };
async function run(op, args = {}, pin = '1234') {
  now += 2000;
  const a = { ...locker, v: s.v, op, ...args };
  s = await play(db, 'A', a, await digest('test', 'A', a.i, pin), now);
  return s;
}
for (const i of [0, 1, 4, 5, 7, 8]) await run('gather', { ...nodes[i], i });
assert.deepEqual(s.bag, { twig: 3, stone: 3 });
await run('craft', { k: 'axe' });
assert.deepEqual(s.bag, { axe: 1 });
for (const i of [2, 6]) for (let j = 0; j < 4; j++) await run('gather', { ...nodes[i], i });
assert.equal(s.bag.wood, 10);
await run('craft', { k: 'bench' });
await run('gather', { ...nodes[0], i: 0 });
await run('gather', { ...nodes[1], i: 1 });
await run('gather', { ...nodes[5], i: 5 });
await run('craft', { k: 'knife' });
assert.equal(s.bag.knife, 1);
await run('unlock', { i: 7 });
assert.ok(s.token);
await run('deposit', { token: s.token, k: 'axe', n: 1 });
assert.equal(s.box.axe, 1);
await run('close', { token: s.token });
assert.equal(s.box, undefined);
assert.equal((await play(db, 'B', { op: 'unlock', i: 7, v: 0, ...locker }, 'hash', now)).token, undefined);
await run('unlock', { i: 7 }, '5678');
assert.equal(s.token, undefined);
await run('equip', { k: 'knife' });
assert.equal(s.equipped, 'knife');
for (let j = 0; j < 5; j++) await run('hunt', { ...roaming(1, now + 2000), angle: 0, k: 'knife' });
assert.equal(s.bag.food, 1);
for (let j = 0; j < 5; j++) await run('hit', { ...roaming(2, now + 2000), i: 2 });
assert.ok(s.dead);
assert.deepEqual(s.bag, {});
await run('read');
const { id, x, z } = s.drops[0];
await run('recover', { i: id, x, z });
assert.equal(s.bag.bench, 1);
assert.equal(s.drops.length, 0);
await run('recover', { i: id, x, z });
assert.equal(s.bag.bench, 1);
await run('unlock', { i: 7 });
await run('withdraw', { token: s.token, k: 'axe', n: 1 });
assert.equal(s.bag.axe, 1);
const row = rows.get('bag:A');
row.bag.twig = 100;
await run('gather', { ...nodes[0], i: 0 });
assert.equal(s.bag.twig, 100);
assert.match(s.msg, /가득/);
console.log('가방 · 제작 · 사물함 · 사냥 · 부활 · 회수 통과');

assert.equal(s.equipped, null);
const player = rows.get('bag:A');
player.bag.arrow = 1;
player.bag.stone = 1;
await run('craft', { k: 'tip' });
assert.equal(s.bag.tip, 2);
assert.equal(s.bag.stone, undefined);
const shoot = (angle) => run('hunt', { x: 10, z: -86, angle, k: 'arrow' });
await shoot(0);
assert.equal(s.tipLeft, 5);
await run('equip', { k: 'arrow' });
await shoot(0);
assert.equal(s.bag.arrow, 1);
assert.match(s.msg, /빗나/);
const target = roaming(0, now + 2000);
await run('hunt', { x: target.x, z: target.z + 3, angle: Math.PI, k: 'arrow' });
assert.equal(s.progress.a0, 25);
assert.equal(s.tipLeft, 3);
await run('unlock', { i: 7 });
await run('deposit', { k: 'tip', token: s.token, n: 2 });
assert.equal(s.tipLeft, 0);
await run('withdraw', { k: 'tip', token: s.token, n: 2 });
assert.equal(s.tipLeft, 3);
for (let j = 0; j < 3; j++) await shoot(0);
assert.equal(s.tipLeft, 5);
assert.equal(s.bag.tip, 1);
for (let j = 0; j < 5; j++) await shoot(0);
assert.equal(s.tipLeft, 0);
assert.equal(s.equipped, 'arrow');
await shoot(0);
assert.match(s.msg, /화살촉/);
assert.equal(s.bag.arrow, 1);
await run('equip', { k: 'knife' });
await run('unlock', { i: 7 });
await run('deposit', { k: 'knife', token: s.token, n: 1 });
assert.equal(s.equipped, null);
console.log('무기 장착, 빗나감, 명중, 소진 및 보관 자동 해제 통과');
rows.get('bag:A').bag.stone = 1;
await run('craft', { k: 'tip' });
await run('equip', { k: 'arrow' });
await shoot(0);
for (let j = 0; j < 5; j++) await run('hit', { ...roaming(2, now + 2000), i: 2 });
assert.ok(s.dead);
assert.equal(s.equipped, null);
const lost = s.drops[0];
await run('recover', { i: lost.id, x: lost.x, z: lost.z });
assert.equal(s.tipLeft, 4);
assert.equal(s.bag.arrow, 1);
assert.equal(s.bag.tip, 2);
console.log('회수 후 화살과 화살촉 내구도 유지 통과');

for (const [animal, required] of [
  [0, 2],
  [1, 5],
  [2, 8],
]) {
  const pid = 'hunter' + animal;
  rows.set('bag:' + pid, {
    v: 0,
    hp: 100,
    bag: { arrow: 1, tip: 2 },
    equipped: 'arrow',
    tips: [5, 5],
    cool: {},
    progress: {},
    drops: [],
    box: {},
  });
  let r = { v: 0 };
  for (let h = 1; h <= required; h++) {
    now += 1000;
    const pos = roaming(animal, now);
    r = await play(
      db,
      pid,
      { op: 'hunt', k: 'arrow', v: r.v, x: pos.x, z: pos.z + 1, angle: Math.PI },
      null,
      now,
    );
    assert.equal(r.drops.length, h === required ? 1 : 0);
    assert.equal(r.progress['a' + animal], h === required ? 0 : 25 * h);
  }
  const loot = r.drops[0];
  assert.equal(loot.kind, 'tip');
  const before = r.bag.tip || 0;
  const pickup = { op: 'recover', i: loot.id, x: loot.x, z: loot.z };
  r = await play(db, pid, { ...pickup, v: r.v }, null, now);
  assert.equal(r.drops.length, 0);
  assert.equal(r.bag.tip, before + Math.ceil(required / 5));
  const repeat = await play(db, pid, { ...pickup, v: r.v }, null, now);
  assert.deepEqual(repeat.bag, r.bag);
}
console.log('닭 2회 · 멧돼지 5회 · 곰 8회 · 화살촉 회수 및 중복 방지 통과');
