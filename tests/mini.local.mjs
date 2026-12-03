// 낚시터 · 투호 점검(선생님 한 명): 카드가 뜨는지, 낚시 한 판(던지기 → 낚아채기 → 감기)과 투호 열 개가 끝까지 도는지, 기록이 이 기기에만 남는지.
// NODE_PATH=$(npm root -g) PARK_KEY=… node tests/mini.local.mjs [사진 폴더] ../02   (wrangler dev --port 8787 이 떠 있어야 함)
import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = process.argv[2] ? path.resolve(process.argv[2]) : null, P02 = path.resolve(process.argv[3] || '../02'), PARK = 'http://127.0.0.1:8787';
process.env.PARK_URL = PARK; const { call: api } = await import(path.join(P02, 'tests/_mock.mjs'));
let fails = 0; const ok = (c, n, x) => { console.log(c ? 'ok  ' : 'FAIL', n, c ? '' : JSON.stringify(x ?? '')); if (!c) fails++; };
const AT = (await api('login', { role: 'admin', code: process.env.ADMIN_CODE })).token, n = '낚시선생가';
await api('teacherSave', { name: n }, AT); const t0 = (await api('login', { role: 'teacher', id: n, pw: '123456' })).token; const tok = (await api('changePw', { old: '123456', pw: 'fish123456' }, t0)).token;
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await br.newContext({ viewport: { width: 1100, height: 700 }, deviceScaleFactor: 1 })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto((await api('parkPass', {}, tok)).url); await p.waitForFunction(() => window.__park && __park.NET.id > 0, null, { timeout: 60000 });
const put = (x, z) => p.evaluate(([x, z]) => { const m = __park.me; m.holder.position.set(x, 0, z); m.tx = x; m.tz = z; }, [x, z]);
const card = () => p.evaluate(() => document.getElementById('cT').textContent);
/* 낚시 */
await put(-3.5, -61.6); await p.waitForTimeout(800); ok(/낚시터/.test(await card()), '연못 나무 다리에서 낚시터 카드가 뜬다', await card());
await p.evaluate(() => __park.MG.fish()); await p.waitForTimeout(300); ok(await p.evaluate(() => !document.getElementById('mg').hidden), '낚시 조작판이 열린다');
let got = 0;
for (let k = 0; k < 6 && !got; k++) {
  await p.waitForFunction(() => __park.MG.on.k === 'aim' && __park.MG.on.w > .8, null, { timeout: 20000 }); await p.evaluate(() => __park.MG.act());
  await p.waitForFunction(() => __park.MG.on.k === 'bite' || __park.MG.on.k === 'aim', null, { timeout: 30000 });
  if (await p.evaluate(() => __park.MG.on.k) !== 'bite') continue; await p.evaluate(() => __park.MG.act());
  if (k === 0 && OUT) await p.screenshot({ path: path.join(OUT, 'm-fish.png') });
  /* 감기: 줄이 0.7을 넘으면 떼고 0.45 아래면 누른다 */
  for (let i = 0; i < 400; i++) { const s = await p.evaluate(() => { const F = __park.MG.on; return F && [F.k, F.x]; }); if (!s || s[0] !== 'reel') break; await p.evaluate(v => { __park.MG.hold.on = v; }, s[1] < .55); await p.waitForTimeout(40); }
  got = await p.evaluate(() => __park.MG.on.caught);
}
ok(got > 0, '낚시: 던지기 → 낚아채기 → 감기로 물고기를 낚았다');
const rec = await p.evaluate(() => JSON.parse(localStorage.getItem('park-fish') || '{}')); ok(Object.keys(rec).length > 0, '잡은 기록은 이 기기(localStorage)에만', rec);
if (OUT) await p.screenshot({ path: path.join(OUT, 'm-fish-done.png') });
await p.evaluate(() => __park.MG.exit()); await p.waitForTimeout(300); ok(await p.evaluate(() => !__park.MG.on && document.getElementById('mg').hidden), '그만하기로 나온다');
/* 투호: 막대를 가운데 · 알맞은 힘에서 멈춘다 */
await put(-87, -35.6); await p.waitForTimeout(800); ok(/투호/.test(await card()), '운동장에서 투호 카드가 뜬다', await card());
await p.evaluate(() => __park.MG.tuho());
for (let i = 0; i < 10; i++) {
  await p.waitForFunction(() => __park.MG.on.k === 'aimX' && Math.abs(__park.MG.on.w - .5) < .06, null, { timeout: 20000 }); await p.evaluate(() => __park.MG.act());
  await p.waitForFunction(i => i % 2 ? __park.MG.on.k === 'aimW' && __park.MG.on.w > .95 : __park.MG.on.k === 'aimW' && Math.abs(__park.MG.on.w - .5) < .05, i, { timeout: 20000 }); await p.evaluate(() => __park.MG.act());
  if (i === 2 && OUT) { await p.waitForTimeout(250); await p.screenshot({ path: path.join(OUT, 'm-tuho-fly.png') }); }
  await p.waitForFunction(() => ['show', 'over'].includes(__park.MG.on.k), null, { timeout: 15000 });
}
await p.waitForFunction(() => __park.MG.on.k === 'over', null, { timeout: 15000 });
const sc = await p.evaluate(() => __park.MG.on.score); ok(sc >= 3 && sc <= 5, '투호: 가운데 · 알맞은 힘이면 들어가고 힘이 세면 넘어간다(열 개 중 다섯 개쯤)', sc);
if (OUT) await p.screenshot({ path: path.join(OUT, 'm-tuho.png') });
ok(await p.evaluate(() => JSON.parse(localStorage.getItem('park-tuho')).best) === sc, '투호 최고 기록은 이 기기에만');
await p.evaluate(() => __park.MG.exit());
/* 연못은 걸어서 못 들어가고, 점프는 뛰었다가 내려온다 */
await put(0, -58); await p.evaluate(() => { __park.me.tx = 0; __park.me.tz = -72; }); await p.waitForTimeout(5000);
const pz = await p.evaluate(() => __park.me.holder.position.z); ok(pz > -63.6, '연못 앞에서 멈춘다(물로 걸어 들어가지 않음)', pz);
await p.keyboard.press('Space'); await p.waitForTimeout(200); const jy = await p.evaluate(() => __park.me.holder.position.y); await p.waitForTimeout(2500);
ok(jy > .3 && await p.evaluate(() => __park.me.holder.position.y === 0), '스페이스로 점프했다가 내려온다', jy);
/* 과목관 게임은 그 과목관 앞 칠판 위에 열린다(체험관이 둘레에 보임) */
await p.evaluate(() => { const h = __park.HALLS.find(h => h.games.some(g => g.dir)); const m = __park.me; m.holder.position.set(h.fx, 0, h.fz); m.tx = h.fx; m.tz = h.fz; }); await p.waitForTimeout(1200);
await p.evaluate(() => document.querySelector('#cR button').click()); await p.waitForFunction(() => document.getElementById('rF').classList.contains('on'), null, { timeout: 30000 });
const fr = await p.evaluate(() => { const r = document.getElementById('rF').getBoundingClientRect(); return [r.width / innerWidth, r.height / innerHeight]; }); ok(fr[0] > .5 && fr[0] < .8 && fr[1] > .5, '게임 창이 칠판 크기로 겹쳐지고 둘레에 체험관이 보인다', fr);
await p.click('#rBack'); await p.waitForTimeout(800); ok(await p.evaluate(() => !document.querySelector('.bar').hidden && document.getElementById('ride').hidden), '[← 체험관으로]로 돌아온다');
ok(!errs.length, '화면 오류 없음', errs);
await br.close(); console.log(fails ? `\n${fails}개 실패` : '\n모두 통과'); process.exit(fails ? 1 : 0);
