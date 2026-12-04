// 포물선 점프 코스를 체험관 화면에서 끝까지 해 보기(e2e.local.mjs 와 같은 준비) + 사진.
// NODE_PATH=$(npm root -g) PARK_KEY=… node tests/obby.ui.local.mjs <사진 폴더> ../02
import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = path.resolve(process.argv[2] || '.'), P02 = path.resolve(process.argv[3] || '../02'); process.env.PARK_URL = process.env.PARK_URL || 'http://127.0.0.1:8787';
const { call: api } = await import(path.join(P02, 'tests/_mock.mjs'));
const AT = (await api('login', { role: 'admin', code: process.env.ADMIN_CODE })).token; await api('teacherSave', { name: '점프선생' }, AT);
const t0 = (await api('login', { role: 'teacher', id: '점프선생', pw: '123456' })).token, TT = (await api('changePw', { old: '123456', pw: 'jump12345' }, t0)).token;
let fails = 0; const ok = (c, n, x) => { console.log(c ? 'ok  ' : 'FAIL', n, c ? '' : JSON.stringify(x ?? '')); if (!c) fails++; };
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await br.newContext({ viewport: { width: 1280, height: 760 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto((await api('parkPass', {}, TT)).url); await p.waitForFunction(() => window.__park && __park.NET.id > 0, null, { timeout: 60000 });
// 수학관 카드 → 3D 코스로
await p.evaluate(() => { const h = __park.HALLS.find(h => h.id === 'math'); const m = __park.me; m.holder.position.set(h.fx * .95, 0, h.fz * .95); m.tx = h.fx; m.tz = h.fz; });
await p.waitForTimeout(2500); const btn = p.locator('#cR button', { hasText: '포물선 점프 코스' }); ok(await btn.count() === 1, '수학관 카드에 중3 포물선 점프 코스(3D) 단추');
await btn.click(); await p.waitForTimeout(2500); ok(await p.locator('#cR button', { hasText: '코스 1' }).count() === 1, '코스 입구 카드에 코스 고르기');
await p.screenshot({ path: path.join(OUT, 'ob-pad.png') });
await p.locator('#cR button', { hasText: '코스 1' }).click(); await p.waitForTimeout(800);
ok(await p.isVisible('#ob') && !(await p.isVisible('.bar')), '코스 화면으로 바뀜(아래 대화 막대는 숨김)');
await p.screenshot({ path: path.join(OUT, 'ob-start.png') });
// 틀린 점프 → 물에 빠져 처음으로
await p.evaluate(() => { const s = __park.OB.state(); s.p = .5; s.q = .5; __park.OB.jump(); }); await p.waitForTimeout(4000);
ok(await p.evaluate(() => __park.OB.state().falls === 1 && __park.OB.state().at === 0), '모자란 점프는 물에 빠져 처음 발판으로');
// 정답으로 끝까지
const res = await p.evaluate(async () => { const { flight } = await import('./obby.js'); const S = __park.OB.state(); const n = S.C.gaps.length;
  for (let i = 0; i < n; i++) { const g = S.C.gaps[i]; let best = null; for (let P = .5; P <= 6 && !best; P += .5) for (let Q = .5; Q <= 6 && !best; Q += .5) if (flight(P, Q, g).ok) best = [P, Q];
    S.p = best[0]; S.q = best[1]; __park.OB.jump(); await new Promise(r => { const w = () => (!__park.OB.state().jump ? r() : setTimeout(w, 100)); setTimeout(w, 300); }); if (i === 2) document.title = 'mid'; }
  return { done: __park.OB.state().done, at: __park.OB.state().at, rec: __park.OB.rec() }; });
ok(res.done && res.at === 6, '코스 1 완주', res);
await p.waitForTimeout(600); ok(await p.isVisible('#obD'), '완주 창(시간 · 빠진 횟수 · 별 · 최고 기록)'); ok(!!res.rec.c0, '기록은 이 브라우저에 저장', res.rec);
await p.screenshot({ path: path.join(OUT, 'ob-done.png') });
await p.click('#obDN'); await p.waitForTimeout(2500); await p.evaluate(() => { const s = __park.OB.state(); s.p = 2.5; s.q = 3; }); await p.waitForTimeout(1500); await p.screenshot({ path: path.join(OUT, 'ob-c2.png') });
await p.click('#obX'); await p.waitForTimeout(800); ok(!(await p.isVisible('#ob')) && await p.isVisible('.bar'), '나가기 → 체험관으로');
ok(!errs.length, '화면 오류 없음', errs);
await br.close(); console.log(fails ? `\n${fails}개 실패` : '\n모두 통과'); process.exit(fails ? 1 : 0);
