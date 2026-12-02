// 입장권 · 세션(pass.js) 점검.  node tests/pass.test.mjs
// 02 의 parkPass 는 Node crypto 로 같은 형식을 만든다 — 아래 node02() 가 그 방식 그대로이고, 공원 쪽(Web Crypto)이 열 수 있어야 한다.
import assert from 'node:assert/strict';
import { createHmac, randomBytes } from 'node:crypto';
import { openPass, makePass, makeSession, openSession, PASS_MS } from '../pass.js';

const KEY = 'test-key-0123456789abcdef', NOW = 1_800_000_000_000;
let fails = 0; const test = async (name, fn) => { try { await fn(); console.log('ok  ', name); } catch (e) { fails++; console.log('FAIL', name, '\n    ', e.message); } };
const pidOf = id => createHmac('sha256', KEY).update('park|' + id).digest('base64url').slice(0, 16);
function node02(id, now = NOW, key = KEY) {   // 02(api/perf.js parkPass)와 같은 만들기
  const b = Buffer.from(JSON.stringify({ p: pidOf(id), n: randomBytes(12).toString('base64url'), exp: now + PASS_MS })).toString('base64url');
  return b + '.' + createHmac('sha256', key).update('pass|' + b).digest('base64url');
}

await test('02 가 만든 입장권을 공원이 연다 · 가명 id 만 들어 있다', async () => {
  const o = await openPass(KEY, node02('t-kim'), NOW); assert.ok(o); assert.equal(o.p, pidOf('t-kim')); assert.deepEqual(Object.keys(o).sort(), ['exp', 'n', 'p']);
  assert.ok(!JSON.stringify(o).includes('t-kim'));
});
await test('같은 교사는 늘 같은 가명 id, 다른 교사는 다른 id', async () => { assert.equal(pidOf('a'), pidOf('a')); assert.notEqual(pidOf('a'), pidOf('b')); });
await test('5분 지난 입장권은 거절', async () => { assert.equal(await openPass(KEY, node02('t'), NOW + PASS_MS + 1), null); });
await test('다른 비밀 값으로 만든 입장권은 거절', async () => { assert.equal(await openPass(KEY, node02('t', NOW, 'other-key'), NOW), null); });
await test('내용을 바꾼 입장권은 거절', async () => {
  const [b, s] = node02('t').split('.'); const o = JSON.parse(Buffer.from(b, 'base64url')); o.p = pidOf('someone-else');
  assert.equal(await openPass(KEY, Buffer.from(JSON.stringify(o)).toString('base64url') + '.' + s, NOW), null);
});
await test('기한이 5분보다 길게 잡힌 입장권은 거절', async () => { assert.equal(await openPass(KEY, await makePass(KEY, pidOf('t'), 'nonce-nonce-nonce1', NOW + 3600e3), NOW), null); });
await test('빈 값 · 이상한 값 · 비밀 값 없음은 거절', async () => {
  for (const t of [undefined, null, '', 'a.b', 'a.b.c', 'x'.repeat(700), 42]) assert.equal(await openPass(KEY, t, NOW), null);
  assert.equal(await openPass('', node02('t'), NOW), null);
});
await test('세션은 입장권으로 쓸 수 없고, 입장권은 세션으로 쓸 수 없다', async () => {
  const s = await makeSession(KEY, pidOf('t'), NOW); assert.ok(await openSession(KEY, s, NOW)); assert.equal(await openPass(KEY, s, NOW), null);
  assert.equal(await openSession(KEY, node02('t'), NOW), null);
});
await test('세션은 12시간 뒤 끝난다', async () => { const s = await makeSession(KEY, pidOf('t'), NOW); assert.equal(await openSession(KEY, s, NOW + 12 * 3600e3 + 1), null); });

console.log(fails ? `\n${fails}개 실패` : '\n모두 통과'); process.exit(fails ? 1 : 0);
