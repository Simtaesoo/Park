// 확인 1 — 02(로컬 메모리 서버)에서 입장권을 받아 공원(wrangler dev)에 들어가 두 선생님이 서로 보이는지.
// 먼저: (park) .dev.vars 에 PARK_KEY=… 를 적고 `npx wrangler dev --port 8787` 를 띄운다.
// 실행: NODE_PATH=$(npm root -g) PARK_KEY=같은값 node tests/e2e.local.mjs ../02     (두 번째 값 = 02 저장소 경로)
// 실제 Redis · Cloudflare 계정 · 인터넷이 필요 없다. 전체 점검(npm test)에는 넣지 않는다(서버 두 개가 필요).
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');   // 미리 깔린 playwright (NODE_PATH)

const P02 = path.resolve(process.argv[2] || '../02'), PARK = process.env.PARK_URL || process.env.PARK_URL_LOCAL || 'http://127.0.0.1:8787';
process.env.PARK_URL = PARK; if (!process.env.PARK_KEY) throw new Error('PARK_KEY 를 .dev.vars 와 같은 값으로 주세요');
const { start } = await import(path.join(P02, 'tests/serve.mjs'));
const { srv, port } = await start(0);
const { call: api } = await import(path.join(P02, 'tests/_mock.mjs'));   // 02 서버를 같은 프로세스에서 바로 부름(_mock 이 바깥 fetch 를 막음)
let fails = 0; const ok = (c, name, x) => { console.log(c ? 'ok  ' : 'FAIL', name, c ? '' : JSON.stringify(x ?? '')); if (!c) fails++; };

const AT = (await api('login', { role: 'admin', code: process.env.ADMIN_CODE })).token;
const tok = {};
for (const [nm, pw] of [['가선생', 'parkA1234'], ['나선생', 'parkB1234']]) { await api('teacherSave', { name: nm }, AT); const t = (await api('login', { role: 'teacher', id: nm, pw: '123456' })).token; tok[nm] = (await api('changePw', { old: '123456', pw }, t)).token; }
const urlA = (await api('parkPass', {}, tok['가선생'])).url, urlB = (await api('parkPass', {}, tok['나선생'])).url;
ok(urlA && urlA.startsWith(PARK + '/#pass='), '02 가 체험관 주소 + 입장권을 준다', urlA);

const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const A = await (await br.newContext()).newPage(), B = await (await br.newContext()).newPage(), C = await (await br.newContext()).newPage();
const errs = []; for (const p of [A, B]) p.on('pageerror', e => errs.push(e.message));
await A.goto(urlA); await B.goto(urlB);
const until = async (p, fn, arg, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await p.evaluate(fn, arg).catch(() => false)) return true; await p.waitForTimeout(200); } return false; };
ok(await until(A, () => __park.NET.id > 0), 'A 가 방에 들어감');
ok(await until(B, () => __park.NET.id > 0), 'B 가 방에 들어감');
ok(!(await A.evaluate(() => location.hash)), '입장권은 주소창에서 바로 지운다');
ok(await until(A, () => __park.peers.size === 1), 'A 화면에 B 가 보임');
ok(await until(B, () => __park.peers.size === 1), 'B 화면에 A 가 보임');
// 움직임
await A.evaluate(() => { __park.me.holder.position.set(6, 0, 6); __park.me.tx = 6; __park.me.tz = 6; });   // 점검 브라우저(그래픽 없음)는 느려서 걷기 대신 옮겨 놓음
ok(await until(B, () => { const a = [...__park.peers.values()][0]; return a && Math.hypot(a.tx - 6, a.tz - 6) < .3; }), 'A 가 움직이면 B 화면에서도 그 자리로 감');
// 말 (가까이 모아 두고)
await B.evaluate(() => { __park.me.holder.position.set(6.5, 0, 6); __park.me.tx = 6.5; __park.me.tz = 6; });
await B.waitForTimeout(1500);
await A.fill('#msg', '커피 한 잔 하실 분'); await A.click('#bSend');
ok(await until(B, () => [...__park.peers.values()][0].say === '커피 한 잔 하실 분'), '가까이 있으면 B 가 A 의 말을 본다');
// 꾸미기
await A.evaluate(() => { __park.me.L.outfit = 'suit'; __park.me.L.h = 190; }); await A.click('#bDress'); await A.click('#bClose');
ok(await until(B, () => { const a = [...__park.peers.values()][0]; return a.L.outfit === 'suit' && a.L.h === 190; }), '꾸미기를 바꾸면 B 에게도 보인다');
// 다시 쓴 입장권 · 입장권 없음
await C.goto(urlA); ok(await until(C, () => !document.getElementById('gate').hidden && /이미 쓴/.test(document.getElementById('gateMsg').textContent), null, 45000), '한 번 쓴 입장권은 다시 못 쓴다');
await C.goto(PARK + '/'); ok(await until(C, () => !document.getElementById('gate').hidden && /02 교사 화면/.test(document.getElementById('gateMsg').textContent), null, 45000), '입장권 없이 오면 02 에서 들어오라고 안내');
const ws = await C.evaluate(() => new Promise(r => { const w = new WebSocket('ws://' + location.host + '/ws'); w.onopen = () => r('open'); w.onclose = e => r('closed'); w.onerror = () => r('error'); }));
ok(ws !== 'open', '세션 없이 같이 놀기 방에 바로 붙을 수 없다', ws);
// 나가기
await B.close(); ok(await until(A, () => __park.peers.size === 0), 'B 가 나가면 A 화면에서 사라짐');
ok(!errs.length, '화면 오류 없음', errs);
await br.close(); srv.close();
console.log(fails ? `\n${fails}개 실패` : '\n모두 통과'); process.exit(fails ? 1 : 0);
