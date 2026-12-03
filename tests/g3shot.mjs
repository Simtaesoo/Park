// 과목관 3D 게임 사진 찍기 + 오류 보기(시험대 tests/g3play.html). park 폴더에서 python3 -m http.server 8790 을 띄운 뒤:
// NODE_PATH=$(npm root -g) node tests/g3shot.mjs <게임 이름> <사진 폴더> [너비] [높이] [누를 키들(쉼표)] [누르고 있을 초]
// 찍는 것: 1 시작 카드 · 2 첫 모드 누른 뒤 4초 · 3 키를 누르고 있은 뒤 · G3.test.auto 가 있으면 끝까지 돌려 4 끝 화면
import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [id, outD, W = 1100, Hh = 700, keys = 'arrowup', hold = 6] = process.argv.slice(2), out = n => path.resolve(outD, `${id}-${W}-${n}.png`);
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await br.newContext({ viewport: { width: +W, height: +Hh } })).newPage(); const errs = [];
p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
await p.goto(`http://127.0.0.1:8790/tests/g3play.html?g=${id}`); await p.waitForFunction(() => window.G3, null, { timeout: 30000 }); await p.waitForTimeout(2500);
await p.screenshot({ path: out(1) });
await p.click('#g3 .modes button'); await p.waitForTimeout(4000); await p.screenshot({ path: out(2) });
for (const k of keys.split(',')) await p.evaluate(k => G3.H.keys.add(k), k);
await p.waitForTimeout(hold * 1000);
for (const k of keys.split(',')) await p.evaluate(k => G3.H.keys.delete(k), k);
await p.screenshot({ path: out(3) });
if (await p.evaluate(() => !!(G3.test && G3.test.auto))) {
  await p.evaluate(() => G3.test.auto());
  try { await p.waitForFunction(() => G3.test.mode() === 'over', null, { timeout: 240000, polling: 500 }); console.log('끝까지 감(auto)'); }
  catch { console.log('FAIL auto 로 끝나지 않음', await p.evaluate(() => G3.test.mode())); }
  await p.screenshot({ path: out(4) });
}
console.log(errs.length ? 'FAIL 오류 ' + JSON.stringify(errs.slice(0, 5)) : '오류 없음'); await br.close(); process.exit(errs.length ? 1 : 0);
