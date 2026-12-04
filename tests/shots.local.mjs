// 화면 사진 찍기(디자인 점검용) — e2e.local.mjs 와 같은 준비. 사진은 첫 번째 값의 폴더에 저장.
// NODE_PATH=$(npm root -g) PARK_KEY=… node tests/shots.local.mjs <저장 폴더> ../02
import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = path.resolve(process.argv[2] || '.'), P02 = path.resolve(process.argv[3] || '../02'), PARK = process.env.PARK_URL || 'http://127.0.0.1:8787';
process.env.PARK_URL = PARK; const { call: api } = await import(path.join(P02, 'tests/_mock.mjs'));
const AT = (await api('login', { role: 'admin', code: process.env.ADMIN_CODE })).token; await api('teacherSave', { name: '사진선생' }, AT);
const t0 = (await api('login', { role: 'teacher', id: '사진선생', pw: '123456' })).token, TT = (await api('changePw', { old: '123456', pw: 'shot12345' }, t0)).token;
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const shoot = async (vp, list) => { const p = await (await br.newContext({ viewport: vp, deviceScaleFactor: 1 })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto((await api('parkPass', {}, TT)).url); await p.waitForFunction(() => window.__park && __park.NET.id > 0, null, { timeout: 60000 });
  for (const [name, fn, wait] of list) { await p.evaluate(fn); await p.waitForTimeout(wait || 3500); await p.screenshot({ path: path.join(OUT, name + '.png') }); }
  console.log(vp.width, 'errors', JSON.stringify(errs)); };
const go = (x, z) => `(() => { const m = __park.me; m.holder.position.set(${x}, 0, ${z}); m.tx = ${x}; m.tz = ${z}; })()`;
const at = id => `(() => { const h = __park.HALLS.find(h => h.id === '${id}'); const m = __park.me; m.holder.position.set(h.fx * .93, 0, h.fz * .93); m.tx = h.fx; m.tz = h.fz; })()`;
await shoot({ width: 1280, height: 760 }, [
  ['w-plaza', go(0, 14)], ['w-ring', go(-20, 24)], ['w-math', at('math')], ['w-math-open', `document.querySelector('#cR button').click()`, 4000],
  ['w-back', `document.getElementById('rBack').click()`, 600], ['w-kor', at('kor')], ['w-his', at('his')], ['w-sci', at('sci')], ['w-rest', go(0, -52)]]);
await shoot({ width: 390, height: 760 }, [['m-plaza', go(0, 12)], ['m-hall', at('info')]]);
await br.close(); process.exit(0);
