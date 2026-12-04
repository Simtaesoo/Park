// 과목관 3D 게임 화면 점검(선생님 한 명): 과학관 카드 → [▶ 알짜힘 썰매 레이스 (3D)] → 시작 카드 → 코스 고르기 → 자동 운전으로 주차 칸에 멈춤 → 끝 카드 → 나가기.
// NODE_PATH=$(npm root -g) PARK_KEY=… node tests/g3.local.mjs [사진 폴더] ../02   (wrangler dev --port 8787 이 떠 있어야 함)
import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = process.argv[2] ? path.resolve(process.argv[2]) : null, P02 = path.resolve(process.argv[3] || '../02'), PARK = process.env.PARK_URL || 'http://127.0.0.1:8787';
process.env.PARK_URL = PARK; const { call: api } = await import(path.join(P02, 'tests/_mock.mjs'));
let fails = 0; const ok = (c, n, x) => { console.log(c ? 'ok  ' : 'FAIL', n, c ? '' : JSON.stringify(x ?? '')); if (!c) fails++; };
const AT = (await api('login', { role: 'admin', code: process.env.ADMIN_CODE })).token, n = '썰매선생가';
await api('teacherSave', { name: n }, AT); const t0 = (await api('login', { role: 'teacher', id: n, pw: '123456' })).token; const tok = (await api('changePw', { old: '123456', pw: 'sled123456' }, t0)).token;
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await br.newContext({ viewport: { width: 1100, height: 700 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto((await api('parkPass', {}, tok)).url); await p.waitForFunction(() => window.__park && __park.NET.id > 0, null, { timeout: 60000 });
await p.evaluate(() => { const h = __park.HALLS.find(h => h.id === 'sci'); const m = __park.me; m.holder.position.set(h.fx, 0, h.fz); m.tx = h.fx; m.tz = h.fz; }); await p.waitForTimeout(1200);
await p.evaluate(() => [...document.querySelectorAll('#cR button')].find(b => /썰매/.test(b.textContent)).click());
await p.waitForFunction(() => __park.G3 && !document.querySelector('#g3 [data-c=s]').hidden, null, { timeout: 20000 });
ok(await p.evaluate(() => document.querySelector('.bar').hidden && /3 N/.test(document.querySelector('#g3').textContent)), '과학관 카드에서 고르면 3D 썰매 무대와 시작 카드');
if (OUT) await p.screenshot({ path: path.join(OUT, 's-start.png') });
await p.click('#g3 .modes button'); await p.waitForFunction(() => __park.G3.test.mode() === 'run', null, { timeout: 20000 });
/* 자동 운전: 남은 거리로 멈출 수 있는 속력보다 빠르면 ◀, 느리면 ▶ */
await p.evaluate(() => { const G = __park.G3, K = G.H.keys; window.__drv = setInterval(() => { const s = G.test.st(); if (!s) return; const left = 53.5 - s.me.x, want = left > 0 ? Math.max(.4, Math.sqrt(2 * 1.2 * left)) : -.5; K.delete('arrowup'); K.delete('arrowdown'); if (Math.abs(left) < .6 && Math.abs(s.me.v) < .3) return; if (s.me.v < want) K.add('arrowup'); else K.add('arrowdown'); }, 30); });
await p.waitForTimeout(5000); if (OUT) await p.screenshot({ path: path.join(OUT, 's-run.png') });
ok(await p.evaluate(() => __park.G3.test.st().me.x > 1.5 && /알짜힘/.test(document.querySelector('#g3').textContent)), '▶ 로 썰매가 나아가고 옆 칸에 알짜힘이 보인다');
await p.waitForFunction(() => __park.G3.test.mode() === 'over', null, { timeout: 240000, polling: 500 });
ok(await p.evaluate(() => __park.G3.test.st().me.done > 0), '주차 칸에 멈춰 도착', await p.evaluate(() => __park.G3.test.st().me));
if (OUT) await p.screenshot({ path: path.join(OUT, 's-end.png') });
await p.evaluate(() => clearInterval(__drv)); await p.click('#g3 [data-c=e] [data-q]'); await p.waitForTimeout(600);
ok(await p.evaluate(() => !__park.G3 && !document.querySelector('.bar').hidden && document.getElementById('g3').hidden), '[나가기]로 체험관으로 돌아온다');
/* 모든 과목관 3D 게임: 카드 단추로 열려 시작 카드가 뜨고 [나가기]로 돌아온다 */
for (const [hid, title] of await p.evaluate(() => __park.HALLS.flatMap(h => h.games.filter(g => g.g3).map(g => [h.id, g.title])))) {
  await p.evaluate(([hid, title]) => { const h = __park.HALLS.find(h => h.id === hid); __park.openG3(h, h.games.find(g => g.title === title)); }, [hid, title]);
  const opened = await p.waitForFunction(() => __park.G3 && [...document.querySelectorAll('#g3 [data-c=s]')].some(c => !c.hidden), null, { timeout: 30000 }).then(() => true, () => false);
  if (OUT) await p.screenshot({ path: path.join(OUT, `all-${hid}.png`) });
  await p.evaluate(() => __park.closeG3()); await p.waitForTimeout(300);
  ok(opened && await p.evaluate(() => !__park.G3 && !document.querySelector('.bar').hidden), `${title}: 열리고 돌아온다`);
}
/* 서쪽 퀴즈 파티 쇼 무대: 입구 카드 → 쇼 들어가기 → 시작 카드 → 나가기 */
await p.evaluate(() => { const m = __park.me; m.holder.position.set(-50, 0, 0); m.tx = -50; m.tz = 0; }); await p.waitForTimeout(1200);
ok(/퀴즈 파티 쇼/.test(await p.evaluate(() => document.getElementById('cT').textContent)), '서쪽 무대 앞에 퀴즈 파티 쇼 카드');
if (OUT) await p.screenshot({ path: path.join(OUT, 'party-gate.png') });
await p.evaluate(() => document.querySelector('#cR button').click());
ok(await p.waitForFunction(() => __park.G3 && [...document.querySelectorAll('#g3 [data-c=s]')].some(c => !c.hidden), null, { timeout: 30000 }).then(() => true, () => false), '쇼에 들어가면 시작 카드');
await p.click('#g3:not([hidden]) .modes button'); await p.waitForTimeout(6000); if (OUT) await p.screenshot({ path: path.join(OUT, 'party-run.png') });
await p.evaluate(() => __park.closeG3()); await p.waitForTimeout(300); ok(await p.evaluate(() => !__park.G3), '쇼에서 나온다');
ok(!errs.length, '화면 오류 없음', errs);
await br.close(); console.log(fails ? `\n${fails}개 실패` : '\n모두 통과'); process.exit(fails ? 1 : 0);
