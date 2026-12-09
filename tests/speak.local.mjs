// 말하기 도로(영어관 eng-speak · 중국어관 chn-speak) 화면 점검 — 로그인 없이 시험대(tests/g3play.html)로 게임만 연다.
// 마이크 대신 test.auto 로 «알아들은 말»을 넣는다. 판정 함수(judge)도 따로 본다.
// python3 -m http.server 8790 (park 폴더) 를 띄운 뒤: NODE_PATH=$(npm root -g) node tests/speak.local.mjs [사진 폴더]
import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = process.argv[2] ? path.resolve(process.argv[2]) : null, BASE = process.env.G3_URL || 'http://127.0.0.1:8790/tests/g3play.html';
let fails = 0; const ok = (c, n, x) => { console.log(c ? 'ok  ' : 'FAIL', n, c ? '' : JSON.stringify(x ?? '')); if (!c) fails++; };
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const id of ['eng-speak', 'chn-speak']) {
  const p = await (await br.newContext({ viewport: { width: 1100, height: 700 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(`${BASE}?g=${id}`); await p.waitForFunction(() => window.G3 && !document.querySelector('#g3 [data-c=s]').hidden, null, { timeout: 30000 });
  ok(await p.evaluate(() => document.querySelectorAll('#g3 .modes button').length === 3 && /말하기 도로/.test(document.querySelector('#g3').textContent)), `${id}: 시작 카드 · 모드 3개`);
  if (OUT) await p.screenshot({ path: path.join(OUT, `${id}-start.png`) });
  /* 판정: 느슨하게는 후보 중 하나 · 원어민 도전은 첫 후보 + 확신도 */
  const w = await p.evaluate(() => G3.test.walls()[0].wd);
  const j = await p.evaluate(w => [G3.test.judge(w, [{ t: 'zzz', c: .9 }, { t: w.w, c: 0 }], false).ok, G3.test.judge(w, [{ t: 'zzz', c: .9 }, { t: w.w, c: 0 }], true).ok, G3.test.judge(w, [{ t: w.w, c: .3 }], true).ok, G3.test.judge(w, [{ t: w.w, c: .95 }], true).ok], w);
  ok(JSON.stringify(j) === '[true,false,false,true]', `${id}: 판정 — 연습은 후보 중 하나, 원어민 도전은 첫 후보와 확신도`, j);
  /* 1) 맞게 말하기: 모두 통과하고 결승 */
  await p.evaluate(() => G3.test.auto({ right: true, after: 3 })); await p.click('#g3 .modes button');
  await p.waitForFunction(() => G3.test.mode() === 'speak', null, { timeout: 20000 }); await p.waitForTimeout(150);
  ok(await p.evaluate(() => !document.querySelector('#g3 .sr .q').hidden && document.querySelector('#g3 .sr .q i').textContent.length > 0), `${id}: 벽 앞에서 멈추고 그림 · 낱말이 위에 뜬다`);
  if (OUT) await p.screenshot({ path: path.join(OUT, `${id}-wall.png`) });
  await p.waitForFunction(() => G3.test.mode() === 'over', null, { timeout: 120000, polling: 300 });
  const s1 = await p.evaluate(() => ({ ok: G3.test.st().ok, miss: G3.test.st().miss, end: document.querySelector('#g3 [data-c=e]').textContent }));
  ok(s1.ok === 12 && s1.miss === 0 && /통과 12\/12/.test(s1.end), `${id}: 맞게 말하면 12개 벽을 모두 부수고 결승`, s1);
  if (OUT) await p.screenshot({ path: path.join(OUT, `${id}-end.png`) });
  /* 2) 원어민 도전에서 다른 말: 시간이 다 되면 정답을 보여 주고 넘어간다 */
  await p.evaluate(() => G3.test.auto({ right: false, after: .3, wrongTxt: 'zzz' })); await p.click('#g3 [data-c=e] [data-m]'); await p.waitForTimeout(200);
  await p.click('#g3 .modes button:nth-child(3)'); await p.waitForFunction(() => G3.test.mode() === 'show', null, { timeout: 30000 });
  ok(await p.evaluate(() => /정답은/.test(document.querySelector('#g3 .sr .h').textContent) && G3.test.st().miss === 1), `${id}: 틀리게 말하면 시간이 다 된 뒤 정답을 보여 준다`);
  await p.waitForFunction(() => G3.test.mode() === 'over', null, { timeout: 200000, polling: 500 });
  ok(await p.evaluate(() => G3.test.st().miss === 12 && /다시 말해 볼 낱말/.test(document.querySelector('#g3 [data-c=e]').textContent)), `${id}: 끝 카드에 다시 말해 볼 낱말`);
  await p.click('#g3 [data-c=e] [data-q]'); await p.waitForTimeout(200); ok(await p.evaluate(() => window.__exited === 1), `${id}: [나가기]`);
  ok(!errs.length, `${id}: 화면 오류 없음`, errs); await p.close();
}
await br.close(); console.log(fails ? `\n${fails}개 실패` : '\n모두 통과'); process.exit(fails ? 1 : 0);
