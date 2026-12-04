// 물풍선 배틀 섬 화면 점검(선생님 한 명): 다리 앞 카드 → 섬 들어가기 → 중2 시작 → 상자 문제 맞히기(풍선 +4 · 우산) → 던지기 → 로봇끼리도 싸워 누군가 젖는다 → 나가기.
// NODE_PATH=$(npm root -g) PARK_KEY=… node tests/arena.local.mjs [사진 폴더] ../02   (wrangler dev --port 8787 이 떠 있어야 함)
import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = process.argv[2] ? path.resolve(process.argv[2]) : null, P02 = path.resolve(process.argv[3] || '../02'), PARK = process.env.PARK_URL || 'http://127.0.0.1:8787';
process.env.PARK_URL = PARK; const { call: api } = await import(path.join(P02, 'tests/_mock.mjs'));
let fails = 0; const ok = (c, n, x) => { console.log(c ? 'ok  ' : 'FAIL', n, c ? '' : JSON.stringify(x ?? '')); if (!c) fails++; };
const AT = (await api('login', { role: 'admin', code: process.env.ADMIN_CODE })).token, n = '풍선선생가';
await api('teacherSave', { name: n }, AT); const t0 = (await api('login', { role: 'teacher', id: n, pw: '123456' })).token; const tok = (await api('changePw', { old: '123456', pw: 'arena123456' }, t0)).token;
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await br.newContext({ viewport: { width: 1100, height: 700 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto((await api('parkPass', {}, tok)).url); await p.waitForFunction(() => window.__park && __park.NET.id > 0, null, { timeout: 60000 });
/* 수학관 카드에서 [▶ 중1~3 물풍선 배틀 섬] → 다리 앞 */
await p.evaluate(() => { const h = __park.HALLS.find(h => h.id === 'math'); const m = __park.me; m.holder.position.set(h.fx, 0, h.fz); m.tx = h.fx; m.tz = h.fz; }); await p.waitForTimeout(1200);
await p.evaluate(() => [...document.querySelectorAll('#cR button')].find(b => /물풍선/.test(b.textContent)).click()); await p.waitForTimeout(1500);
ok(/물풍선 배틀 섬/.test(await p.evaluate(() => document.getElementById('cT').textContent)), '수학관에서 고르면 섬 다리 앞으로 가고 카드가 뜬다');
if (OUT) await p.screenshot({ path: path.join(OUT, 'a-gate.png') });
await p.evaluate(() => document.querySelector('#cR button').click()); await p.waitForTimeout(500);
ok(await p.evaluate(() => !document.getElementById('arS').hidden && document.querySelector('.bar').hidden), '섬에 들어가면 학년 고르기 화면');
await p.click('#arG button:nth-child(2)'); await p.waitForTimeout(2500);
ok(await p.evaluate(() => __park.AR.P.length === 8 && __park.AR.crates.length >= 6), '8명 · 보급 상자가 놓인다');
if (OUT) await p.screenshot({ path: path.join(OUT, 'a-start.png') });
/* 가장 가까운 상자로 옮겨 문제 → 정답 누르기 */
await p.evaluate(() => { const c = __park.AR.crates[0], m = __park.me; m.holder.position.x = c.x; m.holder.position.z = c.z; });
await p.waitForFunction(() => !document.getElementById('arQ').hidden, null, { timeout: 10000 });
if (OUT) await p.screenshot({ path: path.join(OUT, 'a-quiz.png') });
const before = await p.evaluate(() => __park.AR.state().me.ammo);
await p.evaluate(() => { const q = __park.AR.state().q; __park.AR.answer(q.opts.indexOf(q.ans)); });
const after = await p.evaluate(() => [__park.AR.state().me.ammo, __park.AR.state().me.shT > 0]); ok(after[0] === before + 4 && after[1], '정답이면 풍선 4개 + 우산', [before, after]);
/* 앞으로 달리기(W) · 던지기(F) */
const z0 = await p.evaluate(() => [__park.me.holder.position.x, __park.me.holder.position.z]); await p.keyboard.down('w'); await p.waitForTimeout(1200); await p.keyboard.up('w');
const z1 = await p.evaluate(() => [__park.me.holder.position.x, __park.me.holder.position.z]); ok(Math.hypot(z1[0] - z0[0], z1[1] - z0[1]) > 1, 'W 로 달린다', [z0, z1]);
const a0 = await p.evaluate(() => __park.AR.state().me.ammo); await p.keyboard.press('f'); await p.waitForTimeout(300); ok(await p.evaluate(() => __park.AR.state().me.ammo) === a0 - 1, 'F 로 물풍선을 던진다');
/* 로봇끼리도 싸운다: 젖는 사람이 생긴다 (나는 우산을 계속 씌워 둠) */
await p.waitForFunction(() => { const s = __park.AR.state(); s.me.shT = 6; return __park.AR.P.some(o => o.bot && o.hp < 3); }, null, { timeout: 90000, polling: 500 });
ok(true, '로봇끼리 물풍선을 던져 맞힌다'); if (OUT) await p.screenshot({ path: path.join(OUT, 'a-fight.png') });
await p.click('#arX'); await p.waitForTimeout(600); ok(await p.evaluate(() => !__park.AR.on && !document.querySelector('.bar').hidden && __park.AR.P.length === 0), '[나가기]로 체험관으로 돌아오고 경기가 치워진다');
ok(!errs.length, '화면 오류 없음', errs);
await br.close(); console.log(fails ? `\n${fails}개 실패` : '\n모두 통과'); process.exit(fails ? 1 : 0);
