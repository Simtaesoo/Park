/* 과학관 중1 · 알짜힘 썰매 레이스 (3D) — 2022 개정 [9과02] 힘의 작용(알짜힘 · 힘의 평형 · 마찰력)
   - 내 캐릭터가 프로펠러 썰매를 타고 눈 계곡 60 m 코스를 달려, 깃발 사이 주차 칸(52~56 m)에 1초 동안 멈춰 서면 도착. 로봇 썰매와 실시간 경주.
   - 힘(모형 값, 질량 1): 프로펠러 앞 3 N / 뒤 3 N(누르는 동안), 운동 마찰력 눈 2 N · 얼음 0.2 N(운동 반대 방향), 바람 1.5 N.
     멈춰 있을 때 마찰력은 밖의 힘과 평형(최대 크기까지). 알짜힘 = 모든 힘의 합 → 속도 변화(a = F/m, m = 1).
   - 썰매 위에 힘 화살표(빨강 추진력 · 보라 마찰력 · 파랑 바람 · 검정 알짜힘)가 실시간으로 늘었다 줄었다 한다(원리 = 규칙).
   - 모형의 한계: 마찰력 크기를 일정하게 둔 단순 모형, 공기 저항은 바람 구간에만. 수치는 놀이용 값. */
import { hud, stage, label, arrow3, rec, flyover, tex } from './kit.js';
const L = 60, BOX = [52, 56], PUSH = 3, SNOW = 2, ICE = .2, WIND = 1.5;
export const COURSES = [
  { name: '❄️ 눈길', tip: '마찰력이 큰 눈길만 — 밀지 않으면 곧 멈춰요', z: [[0, 60, 'snow', 0]], star: [16, 21] },
  { name: '🧊 얼음 · 눈', tip: '얼음 위에서는 마찰력이 아주 작아 미끄러져요 — 미리 뒤로 밀어 멈추기', z: [[0, 14, 'snow', 0], [14, 40, 'ice', 0], [40, 60, 'snow', 0]], star: [17, 22] },
  { name: '🌬️ 바람 골짜기', tip: '맞바람 · 뒷바람 구간까지 — 힘 세 개의 합을 생각해요', z: [[0, 10, 'snow', 0], [10, 26, 'ice', -WIND], [26, 38, 'snow', WIND], [38, 50, 'ice', 0], [50, 60, 'snow', 0]], star: [19, 24] },
];
export function physics(course) {
  const zone = x => course.z.find(z => x >= z[0] && x < z[1]) || course.z[course.z.length - 1];
  function forces(s, push) { const z = zone(s.x), mu = z[2] === 'ice' ? ICE : SNOW, wind = z[3], ext = push + wind; let fr;
    if (Math.abs(s.v) > .02) fr = -Math.sign(s.v) * mu; else fr = Math.abs(ext) <= mu ? -ext : -Math.sign(ext) * mu;
    return { push, wind, fr, net: push + wind + fr, mu, ground: z[2] }; }
  function step(s, push, dt, t) { const F = forces(s, push), v0 = s.v; s.v += F.net * dt; if (Math.abs(v0) > .02 && Math.sign(s.v) !== Math.sign(v0) && Math.abs(push + F.wind) <= F.mu) s.v = 0;
    s.x = Math.max(0, Math.min(L + 3, s.x + s.v * dt)); s.F = F; const inBox = s.x >= BOX[0] && s.x <= BOX[1] && Math.abs(s.v) < .15; s.park = inBox ? (s.park || 0) + dt : 0; if (s.park >= 1 && !s.done) s.done = t; return F; }
  function aiPush(s) { const target = (BOX[0] + BOX[1]) / 2, d = target - s.x, vWant = Math.sign(d) * Math.min(4.2, Math.sqrt(2 * 1.6 * Math.abs(d))) * .92, e = vWant - s.v;
    return Math.abs(e) < .25 ? (zone(s.x)[2] === 'ice' ? 0 : Math.sign(d) * (Math.abs(d) > .8 ? PUSH : 0)) : Math.sign(e) * PUSH; }
  return { zone, forces, step, aiPush };
}
const LANE = [-1.7, 1.7], Z = x => -x * 1;   // 코스 x(m) → 장면 z

export function create(ctx) {
  const { T, chibi, look, randLook, animChibi } = ctx;
  const W = stage(T, { sky: ['#6fa8e0', '#eaf4fb'], ground: '#f4f8fb', fog: [50, 190] }), { S, cam, add, lam } = W;
  const H = hud({ title: '🛷 알짜힘 썰매 레이스', exit: () => ctx.exit() });
  /* ── 배경: 먼 산 · 소나무 · 눈사람 · 구경꾼 ── */
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, r = rnd(160, 230), h = rnd(40, 90), m = add(new T.ConeGeometry(h * .9, h, 6), new T.MeshLambertMaterial({ color: '#c9d6e4' }), Math.cos(a) * r, h / 2 - 3, Math.sin(a) * r - 30, S, false);
    add(new T.ConeGeometry(h * .32, h * .36, 6), '#ffffff', 0, h * .33, 0, m, false); }
  const trunk = new T.CylinderGeometry(.18, .22, 1, 6), leaf = new T.ConeGeometry(1, 2.2, 7);
  const nTree = 140, it = new T.InstancedMesh(trunk, lam('#6a4a2a'), nTree), il = new T.InstancedMesh(leaf, lam('#3d6b4f'), nTree), is = new T.InstancedMesh(new T.ConeGeometry(.75, .9, 7), lam('#ffffff'), nTree);
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), SC = new T.Vector3();
  for (let i = 0; i < nTree; i++) { const side = i % 2 ? 1 : -1, x = side * rnd(7, 34), z = rnd(-L - 30, 18), s = rnd(.9, 2.1);
    M4.compose(V.set(x, .5 * s, z), Q, SC.set(s, s, s)); it.setMatrixAt(i, M4); M4.compose(V.set(x, 2 * s, z), Q, SC.set(s, s, s)); il.setMatrixAt(i, M4); M4.compose(V.set(x, 2.8 * s, z), Q, SC.set(s, s, s)); is.setMatrixAt(i, M4); }
  for (const m of [it, il, is]) { m.castShadow = true; S.add(m); }
  { const g = new T.Group(); g.position.set(-5.5, 0, -8); S.add(g); add(new T.SphereGeometry(.7, 16, 12), '#ffffff', 0, .7, 0, g); add(new T.SphereGeometry(.5, 16, 12), '#ffffff', 0, 1.65, 0, g); add(new T.SphereGeometry(.36, 16, 12), '#ffffff', 0, 2.35, 0, g);
    add(new T.ConeGeometry(.07, .4, 8), '#ff8a3a', 0, 2.35, .45, g).rotation.x = Math.PI / 2; for (const s of [-1, 1]) add(new T.SphereGeometry(.05, 8, 6), '#1d2a3a', s * .13, 2.45, .31, g); add(new T.CylinderGeometry(.26, .26, .35, 14), '#1d2a3a', 0, 2.75, 0, g); }
  const fans = []; for (let i = 0; i < 10; i++) { const c = chibi(randLook()), side = i % 2 ? 1 : -1; c.position.set(side * rnd(5.2, 6.6), 0, -BOX[0] - rnd(-3, 7)); c.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2; c.scale.setScalar(.95); S.add(c); fans.push(c); }
  for (const s of [-1, 1]) for (let z = -40; z > -L - 6; z -= 2.4) add(new T.BoxGeometry(.1, .9, 2.4), '#c98a3a', s * 4.6, .45, z);   // 구경꾼 울타리
  /* ── 코스 바닥(구간) · 주차 칸 · 거리 팻말 ── */
  const course = new T.Group(); S.add(course); let windFx = [];
  const iceM = new T.MeshPhongMaterial({ color: '#bfe6f8', shininess: 120, specular: '#ffffff' }), snowM = lam('#ffffff');
  function build(ci) { while (course.children.length) course.remove(course.children[0]); windFx = [];
    for (const z of COURSES[ci].z) { const len = z[1] - z[0] + (z[1] === 60 ? 6 : 0), m = add(new T.BoxGeometry(7.6, .12, len), z[2] === 'ice' ? iceM : snowM, 0, .06, Z(z[0]) - len / 2, course, false); m.receiveShadow = true;
      if (z[2] === 'ice') { const s = label(T, [['🧊 얼음 — 마찰력 작아요', 40, '#1d5a8a']], 520, 90, 'rgba(255,255,255,.9)', .9); s.position.set(-5.6, 2.6, Z(z[0]) - 1); course.add(s); }
      if (z[3]) { const s = label(T, [[z[3] > 0 ? '🌬️ 뒷바람 1.5 N (앞쪽으로)' : '🌬️ 맞바람 1.5 N (뒤쪽으로)', 40, '#1a6aa8']], 560, 90, 'rgba(255,255,255,.9)', .9); s.position.set(5.6, 2.6, Z(z[0]) - 1); course.add(s);
        const pts = new Float32Array(240 * 3); for (let i = 0; i < 240; i++) { pts[i * 3] = rnd(-4, 4); pts[i * 3 + 1] = rnd(.2, 3); pts[i * 3 + 2] = rnd(Z(z[1]), Z(z[0])); }
        const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pts, 3)); const p = new T.Points(geo, new T.PointsMaterial({ color: '#ffffff', size: .14 })); course.add(p); windFx.push({ p, z0: Z(z[1]), z1: Z(z[0]), dir: z[3] > 0 ? -1 : 1 }); } }
    for (let m = 0; m <= L; m += 10) { const s = label(T, [[m + ' m', 46]], 200, 80, 'rgba(255,255,255,.9)', .55); s.position.set(-4.4, .9, Z(m)); course.add(s); add(new T.BoxGeometry(7.6, .02, .08), '#9fb8cc', 0, .13, Z(m), course, false); }
    const box = add(new T.BoxGeometry(7.6, .03, BOX[1] - BOX[0]), new T.MeshBasicMaterial({ color: '#ffe58a', transparent: true, opacity: .55 }), 0, .14, Z((BOX[0] + BOX[1]) / 2), course, false);
    for (const b of BOX) for (const x of [-3.9, 0, 3.9]) { add(new T.CylinderGeometry(.05, .05, 2.2, 6), '#5a3a22', x, 1.1, Z(b), course); const f = add(new T.PlaneGeometry(.7, .45), new T.MeshLambertMaterial({ color: '#e2503a', side: T.DoubleSide }), x + .36, 1.95, Z(b), course); f.rotation.y = Math.PI / 2; }
    const arch = label(T, [['🅿️ 주차 칸 — 여기서 멈춰요!', 46, '#7a4a00']], 640, 100, 'rgba(255,229,138,.95)', 1); arch.position.set(0, 4, Z(BOX[0]) - .2); course.add(arch);
    for (const s of [-1, 1]) add(new T.CylinderGeometry(.14, .14, 4.2, 8), '#e0a43a', s * 3.9, 2.1, Z(BOX[0]) - .2, course); return box; }
  /* ── 썰매 두 대 ── */
  function sled(col, rider) { const g = new T.Group(); for (const s of [-1, 1]) { const r = new T.Mesh(new T.TorusGeometry(.3, .045, 6, 16, Math.PI * .7), lam('#5a3a22')); r.position.set(s * .42, .3, .7); r.rotation.y = Math.PI / 2; r.rotation.z = -.2; g.add(r); add(new T.BoxGeometry(.06, .06, 1.7), '#5a3a22', s * .42, .05, -.05, g); for (const z of [-.6, .3]) add(new T.BoxGeometry(.05, .3, .05), '#5a3a22', s * .42, .2, z, g); }
    add(new T.BoxGeometry(1.0, .14, 1.5), col, 0, .38, -.05, g); add(new T.BoxGeometry(1.0, .45, .12), col, 0, .6, -.8, g);
    const fan = new T.Group(); fan.position.set(0, .95, -1.05); g.add(fan); add(new T.TorusGeometry(.42, .05, 8, 24), '#3a4a5a', 0, 0, 0, fan); add(new T.CylinderGeometry(.05, .05, .5, 6), '#3a4a5a', 0, -.3, .1, fan);
    const blades = new T.Group(); fan.add(blades); for (let i = 0; i < 3; i++) { const b = add(new T.BoxGeometry(.08, .36, .02), '#9fb0c0', 0, 0, 0, blades); b.geometry.translate(0, .18, 0); b.rotation.z = i * Math.PI * 2 / 3; }
    rider.position.set(0, .42, -.15); rider.scale.setScalar(.9); g.add(rider); const av = rider.userData.av; if (av) { av.legs[0].rotation.x = av.legs[1].rotation.x = -1.4; av.arms[0].rotation.x = av.arms[1].rotation.x = -.9; }
    g.rotation.y = Math.PI; S.add(g); return { g, blades, rider }; }   // 앞(+z 모형)을 코스 쪽(−z)으로
  let me = null, bot = null;
  /* ── 힘 화살표(내 썰매 위) ── */
  const AR = { push: arrow3(T, '#e2503a'), fr: arrow3(T, '#7a4ad6'), wind: arrow3(T, '#2a9ad6'), net: arrow3(T, '#16324a') }; Object.values(AR).forEach(a => S.add(a));
  const FWD = new T.Vector3(0, 0, -1), K = .55;
  let st = null, ci = 0, P = physics(COURSES[0]), mode = 'idle', stopIntro = null;
  const showStart = () => { mode = 'menu'; const R = rec.get('sci-sled'); H.start({ sub: '프로펠러 썰매로 달려 주차 칸에 <b>먼저 멈춰 서면</b> 이겨요 · 로봇 썰매와 실시간 경주',
    how: ['<b>↑ / W</b>(또는 [▶ 앞으로])를 누르는 동안 프로펠러가 앞으로 <b>3 N</b>, <b>↓ / S</b>([◀ 뒤로])는 뒤로 3 N.', '알짜힘이 0(힘의 평형)이면 속력이 그대로, 알짜힘이 있으면 그 방향으로 속력이 변해요.', '썰매 위 화살표: <b style="color:#e2503a">추진력</b> · <b style="color:#7a4ad6">마찰력</b> · <b style="color:#2a9ad6">바람</b> · <b>알짜힘</b>(가장 굵은 것).', '깃발 사이 노란 <b>주차 칸</b>에서 1초 동안 멈춰 있으면 도착!'],
    modes: COURSES.map((c, i) => ({ name: c.name + (R['l' + i] ? ` · 내 최고 ${R['l' + i]}초` : ''), tip: c.tip, go: () => begin(i) })), intro: cb => intro(cb) }); };
  function intro(cb) { mode = 'intro'; build(ci); stopIntro = flyover(T, cam, H, [
    { from: [8, 6, 10], to: [-6, 4, 2], look: [0, 1, -10], t: 2.6, cap: '눈 계곡 썰매장에 온 걸 환영해요!' },
    { from: [-6, 5, -12], to: [6, 5, -34], look: [0, 0, -30], t: 3, cap: '얼음 위는 마찰력이 아주 작아 잘 미끄러져요' },
    { from: [6, 7, -40], to: [-3, 4, -50], look: [0, 0, -54], t: 2.8, cap: '깃발 사이 주차 칸에 1초 동안 멈춰 서야 도착!' }], () => { stopIntro = null; cb(); }); }
  function begin(i) { ci = i; P = physics(COURSES[i]); build(i); if (me) S.remove(me.g); if (bot) S.remove(bot.g);
    me = sled('#ff8a6a', chibi(look())); bot = sled('#7aa7c7', chibi(randLook())); me.g.position.set(LANE[0], 0, Z(1)); bot.g.position.set(LANE[1], 0, Z(1));
    const bl = label(T, [['로봇 썰매', 40]], 260, 70, 'rgba(255,251,242,.9)', .5); bl.position.set(0, 2.5, 0); bot.g.add(bl);
    st = { t: 0, me: { x: 1, v: 0 }, ai: { x: 1, v: 0 } }; mode = 'ready'; H.set('a', '⏱ 0.0초'); H.set('b', '0.0 m/s'); H.set('c', `남은 ${BOX[0] - 1} m`); H.set('d', COURSES[i].name);
    H.count(() => { mode = 'run'; }); }
  function end() { mode = 'over'; const mine = st.me.done, ai = st.ai.done, win = mine && (!ai || mine < ai), R = rec.get('sci-sled'), k = 'l' + ci, old = R[k], best = mine && (!old || mine < old);
    if (best) { R[k] = Math.round(mine * 10) / 10; rec.set('sci-sled', R); } const C = COURSES[ci], stars = !mine ? 0 : mine <= C.star[0] ? 3 : mine <= C.star[1] ? 2 : 1;
    if (win) fans.forEach(f => ctx.actChibi(f, 'wave', 3));
    H.end({ head: !mine ? '⏰ 시간이 다 됐어요' : win ? '🏆 먼저 멈춰 섰어요!' : '🤖 로봇 썰매가 먼저 들어왔어요', lines: [mine ? `${mine.toFixed(1)}초 · ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} (로봇 ${ai ? ai.toFixed(1) + '초' : '아직'})` : '', best ? '🎉 내 최고 기록! (이 기기에만)' : old ? `내 최고 ${old}초` : ''],
      learn: ['힘의 평형(알짜힘 0)이면 움직이던 썰매는 속력이 그대로 — 얼음 위에서 미끄러지는 까닭', '멈추려면 움직이는 반대쪽으로 알짜힘이 생기게(◀ 뒤로)', '마찰력은 늘 운동을 방해하는 쪽, 눈(2 N)이 얼음(0.2 N)보다 커요', '모형의 한계: 마찰력을 일정한 크기로 둔 단순 모형 · 수치는 놀이용'],
      again: () => begin(ci), modes: showStart }); }
  const sideTxt = F => { const n = Math.round(F.net * 10) / 10, v = st.me.v, sv = Math.abs(v) < .02, d = x => x > 0 ? '앞' : '뒤', f = x => Math.abs(Math.round(x * 10) / 10);
    return `<b style="color:#e2503a">추진력</b> ${F.push ? f(F.push) + ' N ' + d(F.push) : '0 N'}<br><b style="color:#7a4ad6">마찰력</b> ${Math.abs(F.fr) > .04 ? f(F.fr) + ' N ' + d(F.fr) : '0 N'} <small>(${F.ground === 'ice' ? '얼음' : '눈'})</small>${F.wind ? `<br><b style="color:#2a9ad6">바람</b> ${f(F.wind)} N ${d(F.wind)}` : ''}<br><b>알짜힘 ${Math.abs(n) < .05 ? '0 N — 힘의 평형' : f(n) + ' N ' + d(n)}</b><br>→ ${Math.abs(n) < .05 ? (sv ? '멈춘 상태 그대로' : '속력 그대로') : sv ? '움직이기 시작' : (n > 0) === (v > 0) ? '빨라져요' : '느려져요'}`; };
  const CV = new T.Vector3(), LK = new T.Vector3();
  const G = {
    S, cam, H,
    enter() { H.show(true); H.clearPad(); H.btn('l', '◀<br>뒤로', 'arrowdown'); H.btn('r', '▶<br>앞으로', 'arrowup', { big: 1 }); ci = 0; build(0); cam.position.set(8, 6, 10); cam.lookAt(0, 1, -10); showStart(); },
    exit() { if (stopIntro) stopIntro(); H.hideCards(); H.show(false); mode = 'idle'; },
    tick(dt) { const t = performance.now() / 1000; fans.forEach((f, i) => { animChibi(f, dt, 0, false, mode === 'run' && Math.abs(st.me.x - BOX[0]) < 14 && i % 3 === 0); });
      for (const w of windFx) { const a = w.p.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let z = a.getZ(i) + w.dir * 6 * dt; if (z < w.z0) z = w.z1; if (z > w.z1) z = w.z0; a.setZ(i, z); } a.needsUpdate = true; }
      if (!me) return; if (mode === 'intro' || mode === 'menu') { Object.values(AR).forEach(a => a.visible = false); return; }
      const push = mode === 'run' ? ((H.keys.has('arrowup') || H.keys.has('w') ? 1 : 0) - (H.keys.has('arrowdown') || H.keys.has('s') ? 1 : 0)) * PUSH : 0;
      if (mode === 'run') { st.t += dt; P.step(st.me, push, dt, st.t); if (!st.ai.done) P.step(st.ai, P.aiPush(st.ai), dt, st.t); else P.step(st.ai, 0, dt, st.t);
        H.set('a', `⏱ ${st.t.toFixed(1)}초`); H.set('b', `${Math.abs(st.me.v).toFixed(1)} m/s`); H.set('c', st.me.x < BOX[0] ? `남은 ${Math.max(0, BOX[0] - st.me.x).toFixed(0)} m` : st.me.x > BOX[1] ? '지나쳤어요! ◀ 뒤로' : `주차 칸 안 · ${st.me.park ? (1 - st.me.park).toFixed(1) + '초만 더!' : '멈춰요'}`);
        H.side(sideTxt(st.me.F)); if (st.me.done || st.t > 120) end(); }
      for (const [o, s, ps] of [[me, st.me, push], [bot, st.ai, st.ai.F ? st.ai.F.push : 0]]) { o.g.position.z = Z(s.x); o.blades.rotation.z += (ps || 0) * dt * 6; o.g.rotation.x = Math.sin(t * 9) * .01 * Math.min(1, Math.abs(s.v)); animChibi(o.rider, dt, 0); const av = o.rider.userData.av; if (av) { av.legs[0].rotation.x = av.legs[1].rotation.x = -1.4; av.arms[0].rotation.x = av.arms[1].rotation.x = -.9; } }
      const F = st.me.F, p = me.g.position; if (F && mode !== 'ready') { const base = [p.x, 2.6, p.z]; AR.push.position.set(base[0], 3.3, p.z); AR.push.set(F.push * K, FWD); AR.fr.position.set(base[0], 2.85, p.z); AR.fr.set(F.fr * K, FWD); AR.wind.position.set(base[0], 3.75, p.z); AR.wind.set(F.wind * K, FWD); AR.net.position.set(base[0], 2.3, p.z); AR.net.set(F.net * K, FWD); AR.net.scale.set(1.6, 1, 1.6); }
      else Object.values(AR).forEach(a => a.visible = false);
      CV.set(p.x + 6.2, 3.9, p.z + 4.4); cam.position.lerp(CV, Math.min(1, dt * 5)); LK.set(p.x - .4, 1.7, p.z - 5.5); cam.lookAt(LK); W.follow(p); },
    test: { st: () => st, mode: () => mode, begin, P: () => P },
  };
  return G;
}
function rnd(a, b) { return a + Math.random() * (b - a); }
