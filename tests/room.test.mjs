// 같이 놀기 방(park-room.js) 점검 — 가짜 io 로 Cloudflare 없이 돌린다.  node tests/room.test.mjs
import assert from 'node:assert/strict';
import { RoomCore, ROOM_SIZE, FLUSH, NEAR, LIMIT } from '../park-room.js';

let T = 1000, fails = 0;
const test = (name, fn) => { try { fn(); console.log('ok  ', name); } catch (e) { fails++; console.log('FAIL', name, '\n    ', e.message); } };
function room() {
  const socks = new Set();
  const io = { list: () => [...socks], alive: ws => !ws.closed, att: ws => ws.att, put: (ws, o) => { ws.att = o; }, send: (ws, s) => ws.got.push(JSON.parse(s)),
    close: (ws, c, w) => { ws.closed = [c, w]; socks.delete(ws); }, now: () => T };
  const R = new RoomCore(io);
  R.join = (pid, hi) => { const ws = { got: [], att: null, closed: null }; socks.add(ws); const why = R.canJoin(pid); if (why !== 'ok') return { ws, why }; R.add(ws, pid); if (hi !== false) R.msg(ws, JSON.stringify({ t: 'hi', ...(hi || {}) })); return { ws, why }; };
  R.tx = (ws, o) => R.msg(ws, JSON.stringify(o));
  return R;
}
const last = (ws, t) => ws.got.filter(m => m.t === t).pop();

test('입장권 없는 연결은 거절', () => { const R = room(); assert.equal(R.join('').why, 'nopass'); assert.equal(R.join(null).why, 'nopass'); });

test('들어오면 hello(나 · 명단)를 받고, 먼저 온 사람은 join 을 받는다', () => {
  const R = room(), A = R.join('pa', { nick: '솔잎' }).ws, B = R.join('pb', { nick: '구름' }).ws;
  const h = last(B, 'hello'); assert.equal(h.nick, '구름'); assert.deepEqual(h.roster.map(x => x.nick), ['솔잎']);
  assert.equal(last(A, 'join').nick, '구름');
});

test('100명까지만, 101번째는 full', () => {
  const R = room(); for (let i = 0; i < ROOM_SIZE; i++) assert.equal(R.join('p' + i).why, 'ok');
  assert.equal(R.join('extra').why, 'full');
  assert.equal(R.canJoin('p5'), 'ok', '이미 있는 사람이 다시 들어오는 것은 자리를 차지하지 않는다');
});

test('같은 pid 가 다시 들어오면 앞 연결을 닫는다(한 사람 한 캐릭터)', () => {
  const R = room(), A = R.join('pa').ws, O = R.join('po').ws, A2 = R.join('pa').ws;
  assert.deepEqual(A.closed, [4000, 'replaced']); assert.equal(R.conns().length, 2); assert.ok(last(O, 'bye'));
  assert.ok(A2.att && A2.att.pid === 'pa');
});

test('위치는 0.5초 묶음으로만 나간다(타이머 없음)', () => {
  const R = room(), A = R.join('pa').ws, B = R.join('pb').ws; R.last = T;
  R.tx(A, { t: 'p', p: [1, 2, 0.5] }); assert.equal(B.got.filter(m => m.t === 'ps').length, 0, '0.5초 전에는 안 보냄');
  T += FLUSH; R.tx(A, { t: 'p', p: [1.234, 2, 0.5] }); const ps = last(B, 'ps'); assert.deepEqual(ps.a, [[A.att.id, 1.2, 2, 0.5]]);
});

test('공원 밖 · 모양이 틀린 위치는 버린다', () => {
  const R = room(), A = R.join('pa').ws; R.tx(A, { t: 'p', p: [999, 0, 0] }); R.tx(A, { t: 'p', p: [1, 'x', 0] }); R.tx(A, { t: 'p', p: [1, 2] });
  assert.equal(R.pos.size, 0);
});

test('모르는 메시지 · 깨진 글 · 너무 긴 글은 무시', () => {
  const R = room(), A = R.join('pa').ws, B = R.join('pb').ws, n = A.got.length;
  R.msg(B, '{깨짐'); R.tx(B, { t: 'admin', x: 1 }); R.msg(B, JSON.stringify({ t: 'emo', pad: 'x'.repeat(3000) }));
  assert.equal(A.got.length, n);
});

test('놀이기구 번호(emo 9 자이로드롭 · 10 바이킹 · 11 회전 그네 · 12)는 그대로 전달하고 그보다 큰 값은 12 로 줄인다', () => {
  const R = room(), A = R.join('pa').ws, B = R.join('pb').ws;
  for (const i of [4, 9, 10, 11, 12]) { T += 2000; R.tx(B, { t: 'emo', i }); assert.equal(last(A, 'emo').i, i, `emo ${i}`); }
  T += 2000; R.tx(B, { t: 'emo', i: 99 }); assert.equal(last(A, 'emo').i, 12); T += 2000; R.tx(B, { t: 'emo', i: -3 }); assert.equal(last(A, 'emo').i, 0);
});

test('1초에 20번 넘게 보내면 무시, 60번 넘으면 내보냄', () => {
  const R = room(), A = R.join('pa').ws, B = R.join('pb').ws; T += 2000; const n = A.got.length;
  for (let i = 0; i < 25; i++) R.tx(B, { t: 'emo', i: 1 }); assert.equal(A.got.length - n, 20);
  for (let i = 0; i < 40; i++) R.tx(B, { t: 'emo', i: 1 }); assert.deepEqual(B.closed, [4005, 'flood']);
});

test('꾸미기 값은 표에 맞게 고쳐서 퍼뜨린다(남이 보낸 이상한 값 차단)', () => {
  const R = room(), A = R.join('pa').ws, B = R.join('pb', { look: { h: 999, outfit: '<script>', color: 'red', skin: '#AABBCC', glasses: 'yes', evil: 1 } }).ws;
  const L = last(A, 'join').look; assert.equal(L.h, 165); assert.equal(L.outfit, 'tee'); assert.equal(L.color, '#2e6fe0'); assert.equal(L.skin, '#aabbcc'); assert.equal(L.glasses, false); assert.equal('evil' in L, false);
  R.tx(B, { t: 'look', look: { h: 190, outfit: 'suit' }, nick: '<b>바람</b>' }); const lk = last(A, 'look'); assert.equal(lk.look.h, 190); assert.equal(lk.look.outfit, 'suit'); assert.equal(lk.nick, 'b바람/b');
});

test('별명이 겹치면 숫자를 붙이고, 비면 자연 낱말로', () => {
  const R = room(); R.join('pa', { nick: '구름' }); const B = R.join('pb', { nick: '구름' }).ws, C = R.join('pc', { nick: '   ' }).ws;
  assert.equal(last(B, 'hello').nick, '구름2'); assert.ok(last(C, 'hello').nick.length > 0);
});

test('hi 전에는 아무것도 퍼뜨리지 않는다', () => {
  const R = room(), A = R.join('pa').ws, B = R.join('pb', false).ws, n = A.got.length; T += 2000;
  R.tx(B, { t: 'emo', i: 1 }); R.tx(B, { t: 'p', p: [1, 1, 0] }); assert.equal(A.got.length, n); assert.equal(R.pos.size, 0);
});

test('나가면 bye, 저장하는 것은 없다', () => {
  const R = room(), A = R.join('pa').ws, B = R.join('pb').ws; R.drop(B); assert.equal(last(A, 'bye').id, 2); assert.equal(R.conns().length, 1);
});

test('말은 근처(NEAR) 사람에게만 · 나에게도 돌아온다', () => {
  const R = room(), A = R.join('pa', { p: [0, 0, 0] }).ws, B = R.join('pb', { p: [NEAR - 1, 0, 0] }).ws, C = R.join('pc', { p: [NEAR + 5, 0, 0] }).ws; T += 2000;
  R.tx(A, { t: 'say', s: '  커피 한 잔\n하실 분  ' }); assert.equal(last(B, 'say').s, '커피 한 잔 하실 분'); assert.equal(last(A, 'say').f, A.att.id); assert.equal(last(C, 'say'), undefined);
});
test('말은 80자까지 · 1초에 한 번 · 빈 말은 무시', () => {
  const R = room(), A = R.join('pa', { p: [0, 0, 0] }).ws, B = R.join('pb', { p: [1, 0, 0] }).ws; T += 2000;
  R.tx(A, { t: 'say', s: '가'.repeat(200) }); assert.equal([...last(B, 'say').s].length, 80);
  const n = B.got.length; R.tx(A, { t: 'say', s: '또' }); assert.equal(B.got.length, n, '1초 안에 또 말하면 무시');
  T += 1000; R.tx(A, { t: 'say', s: '   ' }); R.tx(A, { t: 'say', s: 5 }); assert.equal(B.got.length, n);
  R.tx(A, { t: 'say', s: '이제 돼요' }); assert.equal(last(B, 'say').s, '이제 돼요');
});
test('말은 어디에도 저장하지 않는다(메모에 글이 남지 않음)', () => {
  const R = room(), A = R.join('pa', { p: [0, 0, 0] }).ws; T += 2000; R.tx(A, { t: 'say', s: '비밀 이야기' });
  assert.ok(!JSON.stringify(A.att).includes('비밀'));
});

test('사용량 지킴이: 하루 한도의 20%를 넘으면 새 입장만 막고, 들어와 있는 사람은 그대로 · 다음 날(UTC 0시) 다시 열림', () => {
  T = Date.UTC(2026, 11, 3, 3); const R = room(); let saved = null; R.io.save = u => { saved = u; }; const A = R.join('pa', { p: [0, 0, 0] }).ws;
  R.use.req = LIMIT.req; assert.equal(R.join('pb').why, 'rest'); assert.ok(R.status().rest);
  T += 2000; R.tx(A, { t: 'p', p: [1, 1, 0] }); assert.ok(!A.closed, '들어와 있던 사람은 그대로'); assert.ok(saved && saved.req >= LIMIT.req, '사용량을 저장');
  T = Date.UTC(2026, 11, 4, 0, 1); assert.equal(R.join('pc').why, 'ok', '다음 날은 다시 열림');
  const R2 = room(); R2.load(saved); T = Date.UTC(2026, 11, 3, 5); assert.equal(R2.join('pd').why, 'ok', '저장된 값이 어제 것이면 막지 않음');
  T = Date.UTC(2026, 11, 3, 4); const R3 = room(); R3.load({ day: '2026-12-03', req: 0, sec: LIMIT.sec, at: T }); assert.equal(R3.join('pe').why, 'rest', '깨어 있던 시간이 넘어도 막음');
  T = 1000;
});
test('사용량: 메시지 20개 = 요청 1개, 깨어 있는 시간은 메시지 사이 10초까지만 센다', () => {
  T = Date.UTC(2026, 11, 3, 3); const R = room(), A = R.join('pa', { p: [0, 0, 0] }).ws, r0 = R.use.req, s0 = R.use.sec;
  for (let i = 0; i < 40; i++) { T += 100; R.tx(A, { t: 'p', p: [i * .1, 0, 0] }); } assert.ok(Math.abs(R.use.req - r0 - 2) < 1e-9, R.use.req - r0);
  const s1 = R.use.sec; assert.ok(Math.abs(s1 - s0 - 4) < 1e-6, s1 - s0); T += 3600e3; R.tx(A, { t: 'p', p: [0, 0, 0] }); assert.ok(Math.abs(R.use.sec - s1 - 10) < 1e-6, '오래 조용했으면 10초만');
  T = 1000;
});

console.log(fails ? `\n${fails}개 실패` : '\n모두 통과'); process.exit(fails ? 1 : 0);
