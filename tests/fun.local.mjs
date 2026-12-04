// 놀이공원 점검: 선생님 둘(A · B). A가 코스터 · 자이로드롭 · 바이킹 · 회전 그네 · 관람차 · 회전목마를 타면 B 화면에도 A가 그 자리에 보이는지, 기구가 두 화면에서 같은 자리인지.
// NODE_PATH=$(npm root -g) PARK_KEY=… node tests/fun.local.mjs [사진 폴더] ../02   (wrangler dev --port 8787 이 떠 있어야 함 — 다른 포트면 PARK_URL=http://127.0.0.1:8789)
import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = process.argv[2] ? path.resolve(process.argv[2]) : null, P02 = path.resolve(process.argv[3] || '../02'), PARK = process.env.PARK_URL || 'http://127.0.0.1:8787';
process.env.PARK_URL = PARK; const { call: api } = await import(path.join(P02, 'tests/_mock.mjs'));
let fails = 0; const ok = (c, n, x) => { console.log(c ? 'ok  ' : 'FAIL', n, c ? '' : JSON.stringify(x ?? '')); if (!c) fails++; };
const AT = (await api('login', { role: 'admin', code: process.env.ADMIN_CODE })).token; const tok = {};
for (const n of ['놀이선생가', '놀이선생나']) { await api('teacherSave', { name: n }, AT); const t0 = (await api('login', { role: 'teacher', id: n, pw: '123456' })).token; tok[n] = (await api('changePw', { old: '123456', pw: 'fun123456' }, t0)).token; }
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const open = async n => { const p = await (await br.newContext({ viewport: { width: 1100, height: 700 }, deviceScaleFactor: 1 })).newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.goto((await api('parkPass', {}, tok[n])).url); await p.waitForFunction(() => window.__park && __park.NET.id > 0, null, { timeout: 60000 }); return p; };
const A = await open('놀이선생가'), B = await open('놀이선생나');
const put = (p, x, z) => p.evaluate(([x, z]) => { const m = __park.me; m.holder.position.set(x, 0, z); m.tx = x; m.tz = z; }, [x, z]);
await put(A, 74, 9); await put(B, 56, 4); await A.waitForTimeout(1500);
const st = await A.evaluate(() => { const c = __park.RD.coaster, sp = (a, b) => Math.min(...Array.from({ length: b - a }, (_, i) => c.speedAt(a + i - c.OFF))); return { minY: c.minY, top: c.top, len: c.len, inv: c.inv, drop: c.dropDeg, ride: c.RIDE, cyc: c.CYCLE, vmax: Math.max(...c.P.map((_, k) => c.speedAt(k))), loopMin: sp(c.loop.i0, c.loop.i1), corkMin: sp(c.cork.i0, c.cork.i1), end: c.speedAt(c.N) }; });
ok(st.minY > 1.4 && st.top > 40 && st.top < 56 && st.len > 400 && st.ride > 30 && st.ride < 90 && st.vmax < 30, '코스터: 길이 땅 위 · 꼭대기 40~55 m · 길이 400 m 넘음 · 한 바퀴 30~90초 · 가장 빠를 때 30 m/s 아래', st);
ok(st.inv === 2 && st.drop >= 74 && st.drop <= 82, '코스터: 뒤집는 곳 2번(루프 · 코르크스크루) · 첫 낙하 74~82°', st);
ok(st.loopMin > 12 && st.corkMin > 12 && Math.abs(st.end - 2.5) < .3, '코스터: 루프 꼭대기 · 코르크스크루에서도 멈추지 않고(12 m/s 넘음) 승강장에서는 천천히 선다', st);
const conv = await A.evaluate(() => { const c = __park.RD.coaster, mx = Math.min(...c.P.slice(0, c.N).map((p, i) => { const q = c.P[(i + 1) % c.N]; return p.distanceTo(q); })), mxj = Math.max(...c.P.slice(0, c.N).map((p, i) => p.distanceTo(c.P[(i + 1) % c.N]))); return { mx, mxj }; });
ok(conv.mxj < 1, '코스터: 길이 끊김 없음(이웃 점 1 m 이내, 한 바퀴가 닫힘)', conv);
/* 기다렸다가 탈 수 있을 때 A가 탄다 */
await A.waitForFunction(() => __park.RD.coastOpen(__park.NOW()).ok, null, { timeout: 70000 });
await A.evaluate(() => __park.board('coaster')); await A.waitForTimeout(1500);
const seen = await B.evaluate(() => { const a = __park.bots[0]; return a && a.ride && a.ride.k; }); ok(seen === 'coaster', 'B 화면에서 A가 코스터에 탔다', seen);
if (OUT) await A.screenshot({ path: path.join(OUT, 'f-board.png') });
await A.waitForFunction(() => { const r = __park.me.ride; return r && __park.NOW() > r.until - (__park.RD.coaster.RIDE * .6); }, null, { timeout: 40000 });
const pa = await A.evaluate(() => [__park.me.holder.position.x, __park.me.holder.position.y, __park.me.holder.position.z]), pb = await B.evaluate(() => { const p = __park.bots[0].holder.position; return [p.x, p.y, p.z]; });
ok(Math.hypot(pa[0] - pb[0], pa[1] - pb[1], pa[2] - pb[2]) < 2.5 && pa[1] > 1.2, '달리는 동안 두 화면의 A 자리가 같다(벽시계)', { pa, pb });
if (OUT) { await A.screenshot({ path: path.join(OUT, 'f-ride-a.png') }); await B.evaluate(() => { const m = __park.me; m.holder.position.set(70, 0, 0); m.tx = 70; m.tz = 0; }); await B.waitForTimeout(1200); await B.screenshot({ path: path.join(OUT, 'f-ride-b.png') }); }
await A.waitForFunction(() => !__park.me.ride, null, { timeout: 60000 }); await A.waitForTimeout(1200);
ok(await B.evaluate(() => !__park.bots[0].ride && __park.bots[0].holder.position.y === 0), '다 돌면 A가 내리고 B 화면에서도 내렸다');
/* 새 기구: 자이로드롭 · 바이킹 · 회전 그네 — A가 타면 B 화면에도 같은 자리에 타고 있다 */
const GATE = { gyro: [132, 55.5], viking: [104, 46], swing: [113, 61] };
for (const k of ['gyro', 'viking', 'swing']) {
  await put(A, ...GATE[k]); await A.waitForTimeout(800); await A.waitForFunction(k => __park.RD.open(k, __park.NOW()).ok, k, { timeout: 70000, polling: 200 });
  await A.evaluate(k => __park.board(k), k); await A.waitForTimeout(1500);
  const rb = await B.evaluate(() => { const a = __park.bots[0]; return a && a.ride && { k: a.ride.k, seat: a.ride.seat, until: a.ride.until }; }), ra = await A.evaluate(() => { const r = __park.me.ride; return r && { k: r.k, seat: r.seat, until: r.until }; });
  ok(rb && rb.k === k && ra && ra.seat === rb.seat && Math.abs(ra.until - rb.until) < .01, `B 화면: A가 ${k}에 탔다(같은 자리 · 같은 끝 시각)`, [ra, rb]);
  await A.waitForFunction(k => { const c = __park.CYC[k], p = __park.NOW() % c.C; return p > c.load + 6 && p < c.end - 2; }, k, { timeout: 40000, polling: 100 });
  const pa = await A.evaluate(() => { const p = __park.me.holder.position; return [p.x, p.y, p.z]; }), pb = await B.evaluate(() => { const p = __park.bots[0].holder.position; return [p.x, p.y, p.z]; });
  ok(Math.hypot(pa[0] - pb[0], pa[1] - pb[1], pa[2] - pb[2]) < 2.5, `${k}: 달리는 동안 두 화면의 A 자리가 같다(벽시계)`, { pa, pb });
  if (OUT) await A.screenshot({ path: path.join(OUT, `f-${k}.png`) });
  await A.evaluate(() => __park.getOff(true)); await A.waitForTimeout(1200);
  ok(await B.evaluate(() => !__park.bots[0].ride && __park.bots[0].holder.position.y === 0), `${k}: 내리면 B 화면에서도 내렸다`);
  ok(await B.evaluate(() => { const q = __park.bots[0].holder.quaternion; return Math.abs(q.x) + Math.abs(q.y) + Math.abs(q.z) < 1e-6; }), `${k}: 내린 사람의 몸 기울기가 풀렸다`);
}
/* 관람차 · 회전목마 */
await put(A, 86, -5.5); await A.waitForTimeout(800); await A.evaluate(() => __park.board('wheel')); await A.waitForTimeout(1500);
ok(await B.evaluate(() => __park.bots[0].ride && __park.bots[0].ride.k === 'wheel'), 'B 화면: A가 관람차에 탔다');
const g2 = await Promise.all([A.evaluate(() => __park.me.ride.g), B.evaluate(() => __park.bots[0].ride.g)]); ok(g2[0] === g2[1], '두 화면이 같은 곤돌라', g2);
await A.waitForTimeout(6000); if (OUT) await A.screenshot({ path: path.join(OUT, 'f-wheel.png') });
await A.evaluate(() => __park.getOff(true)); await A.waitForTimeout(1000); ok(await B.evaluate(() => !__park.bots[0].ride), '내리기를 누르면 B 화면에서도 내렸다');
await put(A, 62, -5); await A.waitForTimeout(800); await A.evaluate(() => __park.board('caro')); await A.waitForTimeout(1500);
const h2 = await Promise.all([A.evaluate(() => __park.me.ride.h), B.evaluate(() => __park.bots[0].ride && __park.bots[0].ride.h)]); ok(h2[0] === h2[1], '회전목마: 두 화면이 같은 말', h2);
await A.waitForTimeout(3000); if (OUT) { await A.screenshot({ path: path.join(OUT, 'f-caro.png') }); await put(B, 52, 0); await B.waitForTimeout(2500); await B.screenshot({ path: path.join(OUT, 'f-gate.png') }); }
ok(!A.errs.length && !B.errs.length, '두 화면 오류 없음', [A.errs, B.errs]);
await br.close(); console.log(fails ? `\n${fails}개 실패` : '\n모두 통과'); process.exit(fails ? 1 : 0);
