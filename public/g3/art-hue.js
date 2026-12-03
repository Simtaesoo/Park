/* 미술관 · 색 정원 복원 (3D) — 2022 개정 미술 [조형 요소 · 색의 3요소: 색상 · 명도 · 채도]
   - 옛 games/art-hue 의 판정을 그대로 쓴다: 단계(LV) 자료(판 크기 · 네 귀퉁이 색 HSL · 고정 방식 · 제한 시간 · 풀이 글), 색 그러데이션 식(color: 네 귀퉁이 사이를 HSL 로 선형 보간, 색상은 각도 그대로),
     고정 타일(fixed), 뒤섞기(고정이 아닌 타일끼리, 처음과 같은 배열은 피함), 두 타일 자리 바꾸기, 같은 색이면 제자리로 치는 완성 판정, 별(옮김 ≤ 칸수의 75% ★★★, ≤ 칸수 ★★).
   - 3D 정원 화단 위에서 내 캐릭터가 걸어가 타일을 집어(E 또는 [집기/놓기]) 다른 자리에서 놓아 바꾼다(놓은 자리의 타일은 집었던 자리로). 맞는 자리에는 새싹, 한 줄이 모두 맞으면 꽃이 피고 줄 끝 나무가 그 색으로 물든다.
   - 로봇 정원사는 옆 화단(같은 판)에서 틀린 타일을 제자리로 옮겨 시간 경쟁. 모드: 명도 · 채도 · 색상.
   - 모형의 한계: 화면의 색은 모니터 색(HSL 값)으로 만든 근사이고, 실제 물감의 색 섞임과는 달라요. */
import { hud, stage, label, rec, flyover } from './kit.js';
export const LV = [
  { n: '명도', w: 4, h: 5, c: [[200, 70, 92], [232, 70, 90], [200, 70, 18], [232, 70, 20]], fix: 'rows', t: 60, a: '명도: 색의 밝고 어두운 정도. 위에서 아래로 갈수록 어두워져요(흰색이 섞일수록 밝고, 검은색이 섞일수록 어두움). 옆으로는 파랑 쪽으로 조금씩 바뀌어요.' },
  { n: '채도', w: 5, h: 5, c: [[340, 95, 64], [340, 0, 64], [340, 95, 40], [340, 0, 40]], fix: 'cols', t: 75, a: '채도: 색의 맑고 탁한 정도. 오른쪽으로 갈수록 회색이 섞여 채도가 낮아져요.' },
  { n: '색상', w: 6, h: 4, c: [[0, 80, 64], [300, 80, 64], [0, 80, 42], [300, 80, 42]], fix: 'cols', t: 90, a: '색상: 빨강 · 주황 · 노랑 · 초록 · 파랑 · 보라처럼 색의 종류. 색상환의 차례대로 이어져요.' },
];
const lerp = (a, b, t) => a + (b - a) * t;
export function hsl(L, x, y) { const u = L.w > 1 ? x / (L.w - 1) : 0, v = L.h > 1 ? y / (L.h - 1) : 0, [A, B, C, D] = L.c, top = [0, 1, 2].map(i => lerp(A[i], B[i], u)), bot = [0, 1, 2].map(i => lerp(C[i], D[i], u)); return [0, 1, 2].map(i => lerp(top[i], bot[i], v)); }
export const colorKey = (L, x, y) => { const m = hsl(L, x, y); return `hsl(${m[0].toFixed(1)} ${m[1].toFixed(1)}% ${m[2].toFixed(1)}%)`; };
export const fixed = (L, x, y) => L.fix === 'rows' ? x === 0 || x === L.w - 1 ? (y === 0 || y === L.h - 1) : false : L.fix === 'cols' ? (x === 0 || x === L.w - 1) && (y === 0 || y === L.h - 1) || (L.n !== '색상' && x === 0) : (x === 0 || x === L.w - 1) && (y === 0 || y === L.h - 1);
const CELL = 1.3, MODES = LV.map((l, i) => ({ name: ['🌗 명도', '💧 채도', '🌈 색상'][i], tip: ['밝고 어두운 차례로 · 4×5 · 60초', '맑은 색에서 탁한 색으로 · 5×5 · 75초', '색상환 차례로 · 6×4 · 90초'][i] }));
export function create(ctx) {
  const { T, chibi, look, animChibi, turnChibi } = ctx;
  const W = stage(T, { sky: ['#5fb8f5', '#e6f5ff'], ground: '#8fd078', fog: [50, 150], sun: 2.2 }), { S, cam, add, lam } = W;
  const H = hud({ title: '🎨 색 정원 복원', exit: () => ctx.exit() });
  const rnd = (a, b) => a + Math.random() * (b - a);
  /* ── 정원 배경: 돌길 · 울타리 · 산울타리 · 나무 · 분수 · 구름 · 나비 ── */
  add(new T.BoxGeometry(15, .06, 30), '#d9cdb4', 0, .02, -1, S, false);
  for (let i = -8; i <= 8; i++) { add(new T.BoxGeometry(.12, 1.1, .12), '#a8743a', i * 1.9, .55, -17); } add(new T.BoxGeometry(34, .12, .1), '#c0864a', 0, .85, -17, S, false); add(new T.BoxGeometry(34, .12, .1), '#c0864a', 0, .4, -17, S, false);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = -14 + i * 5, h = add(new T.BoxGeometry(1.8, 1.5, 4.2), '#3f9a4a', s * 9.5, .75, z); for (let k = 0; k < 3; k++) add(new T.SphereGeometry(.7, 10, 8), '#4cae56', s * 9.5 + rnd(-.5, .5), 1.55, z + (k - 1) * 1.3, S, false); }
  const trunk = new T.CylinderGeometry(.2, .28, 1, 7); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, r = rnd(30, 60), x = Math.cos(a) * r, z = -20 - Math.abs(Math.sin(a)) * r, s = rnd(2, 3.4); if (z > -22) continue; add(trunk, '#7a5230', x, s * .5, z).scale.set(s * .8, s, s * .8); for (let k = 0; k < 3; k++) add(new T.SphereGeometry(s * (1 - k * .18), 10, 8), ['#4aa84e', '#58b85a', '#6cc468'][k], x, s * (1.3 + k * .55), z).castShadow = true; }
  { const f = new T.Group(); f.position.set(11.5, 0, 1); S.add(f); add(new T.CylinderGeometry(1.8, 1.9, .5, 20), '#b9b0a0', 0, .25, 0, f); add(new T.CylinderGeometry(1.5, 1.5, .1, 20), '#6ac0f0', 0, .52, 0, f, false); add(new T.CylinderGeometry(.18, .26, 1.5, 10), '#b9b0a0', 0, 1.2, 0, f); add(new T.SphereGeometry(.4, 12, 8), '#8fd8ff', 0, 2.1, 0, f); }
  const clouds = []; for (let i = 0; i < 7; i++) { const c = new T.Group(); c.position.set(rnd(-60, 60), rnd(24, 40), rnd(-80, -30)); for (let k = 0; k < 4; k++) add(new T.SphereGeometry(rnd(3, 5), 10, 8), new T.MeshBasicMaterial({ color: '#ffffff', fog: false }), k * 3.4 - 5, rnd(-.5, .5), rnd(-1, 1), c, false); S.add(c); clouds.push(c); }
  const flies = []; for (let i = 0; i < 4; i++) { const g = new T.Group(), col = ['#ffb14a', '#ff7ab8', '#7ad6ff', '#c8a2ff'][i]; for (const s of [-1, 1]) { const w = add(new T.PlaneGeometry(.32, .26), new T.MeshBasicMaterial({ color: col, side: T.DoubleSide }), s * .16, 0, 0, g, false); w.userData.s = s; } g.userData = { ph: rnd(0, 6), r: rnd(4, 9), y: rnd(1.5, 3.2) }; S.add(g); flies.push(g); }
  /* ── 화단(판) ── */
  const tileGeo = new T.BoxGeometry(CELL * .9, .24, CELL * .9), dotGeo = new T.CircleGeometry(.13, 16), leafGeo = new T.SphereGeometry(.1, 8, 6), petalGeo = new T.SphereGeometry(.13, 8, 6), stemGeo = new T.CylinderGeometry(.025, .03, .42, 6);
  const leafM = lam('#3f9a4a'), stemM = lam('#3a8a44'), centerM = lam('#ffd24a'), frameM = lam('#b07a3e'), soilM = lam('#6a4a2a');
  function makePlot(L, ox, oz, sc) { const w = L.w, h = L.h, g = new T.Group(); g.position.set(ox, 0, oz); g.scale.setScalar(sc); S.add(g);
    const sx = s => (s % w - (w - 1) / 2) * CELL, sz = s => (Math.floor(s / w) - (h - 1) / 2) * CELL, bw = w * CELL, bh = h * CELL;
    add(new T.BoxGeometry(bw + 1, .16, bh + 1), soilM, 0, .08, 0, g).receiveShadow = true;
    for (const [a, b, x, z] of [[bw + 1.3, .3, 0, bh / 2 + .5], [bw + 1.3, .3, 0, -bh / 2 - .5], [.3, bh + 1, bw / 2 + .5, 0], [.3, bh + 1, -bw / 2 - .5, 0]]) add(new T.BoxGeometry(a, .34, b), frameM, x, .17, z, g);
    const key = [], tiles = [], pos = []; for (let t = 0; t < w * h; t++) { key[t] = colorKey(L, t % w, Math.floor(t / w)); pos[t] = t; }
    for (let t = 0; t < w * h; t++) { const x = t % w, y = Math.floor(t / w), c = hsl(L, x, y), fx = fixed(L, x, y), col = new T.Color().setHSL(c[0] / 360, c[1] / 100, c[2] / 100);
      const m = new T.Mesh(tileGeo, new T.MeshLambertMaterial({ color: col })); m.castShadow = m.receiveShadow = true; g.add(m); m.position.set(sx(t), .28, sz(t));
      if (fx) { const d = new T.Mesh(dotGeo, new T.MeshBasicMaterial({ color: c[2] > 55 ? '#2a2422' : '#ffffff' })); d.rotation.x = -Math.PI / 2; d.position.y = .125; m.add(d); const ring = new T.Mesh(new T.TorusGeometry(.19, .025, 6, 18), new T.MeshBasicMaterial({ color: c[2] > 55 ? '#2a2422' : '#ffffff' })); ring.rotation.x = Math.PI / 2; ring.position.y = .125; m.add(ring); }
      const fl = new T.Group(); fl.position.y = .12; m.add(fl); const sprout = new T.Group(); fl.add(sprout); for (const s of [-1, 1]) { const l = new T.Mesh(leafGeo, leafM); l.scale.set(1.2, .5, .7); l.position.set(s * .1, .06, 0); l.rotation.z = -s * .5; sprout.add(l); } sprout.scale.setScalar(.001);
      const bloom = new T.Group(); fl.add(bloom); const st = new T.Mesh(stemGeo, stemM); st.position.y = .21; bloom.add(st); const head = new T.Group(); head.position.y = .44; bloom.add(head);
      const pcol = new T.Color().setHSL(c[0] / 360, Math.min(1, c[1] / 100 + .05), Math.max(.3, Math.min(.72, c[2] / 100))), pm = new T.MeshLambertMaterial({ color: pcol }); for (let i = 0; i < 6; i++) { const p = new T.Mesh(petalGeo, pm); const a = i / 6 * 6.283; p.position.set(Math.cos(a) * .15, 0, Math.sin(a) * .15); p.scale.set(1.1, .55, 1.1); head.add(p); } const ct = new T.Mesh(petalGeo, centerM); ct.scale.setScalar(.8); head.add(ct); bloom.scale.setScalar(.001);
      tiles[t] = { m, sprout, bloom, fx, p: new T.Vector3(sx(t), .28, sz(t)) }; }
    /* 줄 끝 나무: 처음엔 연한 새싹, 줄이 맞으면 그 줄 가운데 색으로 */
    const trees = []; for (let y = 0; y < h; y++) { const c = hsl(L, (w - 1) / 2, y), tg = new T.Group(); tg.position.set(bw / 2 + 1.25, 0, sz(y * w)); g.add(tg); add(new T.CylinderGeometry(.07, .1, .6, 6), '#7a5230', 0, .3, 0, tg);
      const cm = new T.MeshLambertMaterial({ color: '#9ab88a' }), cr = new T.Group(); cr.position.y = .75; tg.add(cr); for (const [x, yy, r] of [[0, 0, .34], [.18, -.1, .24], [-.17, -.08, .24], [0, .22, .24]]) { const s = new T.Mesh(new T.SphereGeometry(r, 10, 8), cm); s.position.set(x, yy, 0); s.castShadow = true; cr.add(s); }
      trees.push({ tg, cm, col: new T.Color().setHSL(c[0] / 360, Math.min(1, c[1] / 100 + .08), Math.max(.32, Math.min(.7, c[2] / 100))), sc: 1 }); }
    const ring = new T.Mesh(new T.TorusGeometry(CELL * .46, .05, 8, 28), new T.MeshBasicMaterial({ color: '#ffffff', depthTest: false, transparent: true })); ring.rotation.x = Math.PI / 2; ring.renderOrder = 4; ring.visible = false; g.add(ring);
    const P = { L, g, w, h, sx, sz, key, tiles, pos, trees, ring, carry: -1, from: -1, ct: new T.Vector3(), moves: 0, sc, ox, oz, rowOK: [], nOK: 0, total: w * h };
    P.ok = s => P.pos[s] >= 0 && key[P.pos[s]] === key[s]; P.slotOf = (lx, lz) => { const x = Math.max(0, Math.min(w - 1, Math.round(lx / CELL + (w - 1) / 2))), y = Math.max(0, Math.min(h - 1, Math.round(lz / CELL + (h - 1) / 2))); return y * w + x; };
    P.isFix = s => tiles[s].fx; return P; }
  function shuffle(P) { const free = []; for (let s = 0; s < P.total; s++) if (!P.isFix(s)) free.push(s), P.pos[s] = s; const sh = [...free]; do { sh.sort(() => Math.random() - .5); } while (sh.length > 1 && sh.every((v, j) => v === free[j])); free.forEach((p, j) => P.pos[p] = sh[j]); for (const t of P.tiles) t.m.position.y = .28; for (let s = 0; s < P.total; s++) { const tid = P.pos[s]; P.tiles[tid].m.position.set(P.sx(s), .28, P.sz(s)); } }
  const pick = (P, s) => { if (P.carry >= 0 || P.isFix(s) || P.pos[s] < 0) return false; P.carry = P.pos[s]; P.from = s; P.pos[s] = -1; return true; };
  const put = (P, s) => { if (P.carry < 0) return 0; if (P.isFix(s)) return -1; if (s === P.from) { P.pos[s] = P.carry; P.carry = -1; return 1; } P.pos[P.from] = P.pos[s]; P.pos[s] = P.carry; P.carry = -1; P.moves++; return 2; };
  function updatePlot(P, dt) { const t = performance.now() / 1000, ro = [], k = Math.min(1, dt * 10);
    for (let s = 0; s < P.total; s++) { const tid = P.pos[s]; if (tid < 0) continue; const T_ = P.tiles[tid]; T_.m.position.x += (P.sx(s) - T_.m.position.x) * k; T_.m.position.z += (P.sz(s) - T_.m.position.z) * k; T_.m.position.y += (.28 - T_.m.position.y) * k; }
    if (P.carry >= 0) { const c = P.tiles[P.carry].m; c.position.lerp(P.ct, Math.min(1, dt * 14)); c.rotation.y += dt * 2; } for (const T_ of P.tiles) if (T_.m.position.y < .3) T_.m.rotation.y *= .8;
    let n = 0; for (let y = 0; y < P.h; y++) { let all = true; for (let x = 0; x < P.w; x++) { const ok = P.ok(y * P.w + x); if (ok) n++; else all = false; } ro[y] = all; }
    P.rowOK = ro; P.nOK = n;
    for (let s = 0; s < P.total; s++) { const tid = P.pos[s]; if (tid < 0) continue; const T_ = P.tiles[tid], ok = P.ok(s), row = ro[Math.floor(s / P.w)], sp = (ok && !row ? 1 : 0), bl = row ? 1 : 0; T_.sprout.scale.setScalar(Math.max(.001, T_.sprout.scale.x + (sp - T_.sprout.scale.x) * k)); T_.bloom.scale.setScalar(Math.max(.001, T_.bloom.scale.x + (bl - T_.bloom.scale.x) * Math.min(1, dt * 5))); if (bl) T_.bloom.rotation.z = Math.sin(t * 2 + s) * .05; }
    P.trees.forEach((tr, y) => { const want = ro[y] ? 1.9 : 1; tr.sc += (want - tr.sc) * Math.min(1, dt * 4); tr.tg.scale.setScalar(tr.sc); tr.cm.color.lerp(ro[y] ? tr.col : new T.Color('#9ab88a'), Math.min(1, dt * 5)); }); }
  /* ── 사람 · 로봇 정원사 ── */
  const mine = chibi(look()); mine.scale.setScalar(.85); S.add(mine);
  function robot(col) { const g = new T.Group(), m = new T.Group(); g.add(m); const body = new T.MeshPhongMaterial({ color: col, shininess: 80 }), light = new T.MeshPhongMaterial({ color: '#e9f2ff', shininess: 90 }), dk = lam('#2a3340');
    for (const s of [-1, 1]) { add(new T.BoxGeometry(.16, .4, .2), dk, s * .14, .2, 0, m); const ar = add(new T.BoxGeometry(.1, .4, .12), body, s * .34, .62, 0, m); ar.rotation.z = s * .2; }
    add(new T.BoxGeometry(.5, .5, .36), body, 0, .65, 0, m); add(new T.BoxGeometry(.34, .16, .05), light, 0, .68, .19, m); add(new T.BoxGeometry(.56, .38, .46), light, 0, 1.08, 0, m); add(new T.BoxGeometry(.44, .17, .05), '#0e1624', 0, 1.1, .24, m);
    for (const s of [-1, 1]) add(new T.BoxGeometry(.1, .08, .02), new T.MeshBasicMaterial({ color: '#7dffb0' }), s * .11, 1.1, .265, m); add(new T.CylinderGeometry(.015, .015, .26, 6), '#8a97a8', 0, 1.4, 0, m); add(new T.SphereGeometry(.065, 10, 8), new T.MeshBasicMaterial({ color: '#ffd86a' }), 0, 1.54, 0, m);
    const hat = add(new T.CylinderGeometry(.5, .5, .06, 14), '#e8c870', 0, 1.3, 0, m); add(new T.CylinderGeometry(.3, .32, .2, 14), '#e8c870', 0, 1.4, 0, m); g.userData = { m }; return g; }
  /* ── 상태 ── */
  let mi = 0, mode = 'idle', P = null, B = null, botR = null, botTag = null, st = null, stopIntro = null, carried = false, auto = null, botS = null, speedBot = 3.2, camT = null;
  const MY = { ox: 0, oz: 4.4, sc: 1 }, BO = { ox: 0, oz: -8.2, sc: .72 };
  function setup(i) { if (P) { S.remove(P.g); S.remove(B.g); } const L = LV[i]; P = makePlot(L, MY.ox, MY.oz, MY.sc); B = makePlot(L, BO.ox, BO.oz, BO.sc); shuffle(P); B.pos = [...P.pos]; for (let s = 0; s < B.total; s++) B.tiles[B.pos[s]].m.position.set(B.sx(s), .28, B.sz(s));
    if (botR) B.g.remove(botR); botR = robot('#58b85a'); botR.position.set(B.sx(0) - 1.4, .3, B.sz(0) + 1.8); B.g.add(botR); botTag = label(T, [['🤖 로봇 정원사', 44]], 360, 76, 'rgba(255,251,242,.92)', .62); botTag.position.set(0, 2.3, 0); botR.add(botTag);
    mine.position.set(0, .3, P.h * CELL / 2 + 1.5 + MY.oz); mine.rotation.y = Math.PI; carried = false; botS = { ph: 'find', t: 0, p: -1, q: -1, done: 0 }; B.carry = -1; }
  const wpos = (PL, s) => new T.Vector3(PL.ox + PL.sx(s) * PL.sc, 0, PL.oz + PL.sz(s) * PL.sc);
  function showStart() { mode = 'menu'; H.msg(''); const R = rec.get('art-hue'); H.start({ sub: '뒤섞인 색 타일을 <b>제자리로</b> — 매끄러운 색 변화(그러데이션)를 되살려 정원에 꽃을 피워요 · 로봇 정원사와 시간 경쟁',
    how: ['<b>방향키 / WASD</b>(또는 왼쪽 단추)로 걸어요. <b>E</b>(또는 [집기/놓기])로 발밑 타일을 집고, 다른 자리에서 다시 누르면 그 자리 타일과 <b>자리가 바뀌어요</b>.', '점(•)이 있는 타일은 고정된 기준이에요. 이웃 타일과 색이 가장 비슷한 자리를 찾아요.', '맞는 자리에는 <b>새싹</b>, 한 줄이 모두 맞으면 <b>꽃</b>이 피고 줄 끝 나무가 그 색으로 물들어요.', '제한 시간 안에 적게 옮길수록 ★. 로봇 정원사도 옆 화단에서 같은 판을 맞춰요.'],
    modes: MODES.map((m, i) => ({ name: m.name + (R['m' + i] ? ` · 내 최고 ${R['m' + i]}초` : ''), tip: m.tip, go: () => begin(i) })), intro: cb => intro(cb) }); }
  function intro(cb) { mode = 'intro'; setup(mi); stopIntro = flyover(T, cam, H, [
    { from: [10, 9, 18], to: [-8, 8, 16], look: [0, 0, 3], t: 3, cap: '색 정원에 온 걸 환영해요! 색 타일이 뒤섞였어요' },
    { from: [6, 7, 0], to: [-4, 6, -4], look: [0, 0, -8], t: 3, cap: '옆 화단에서는 로봇 정원사가 같은 판을 맞춰요' },
    { from: [0, 6, 14], to: [0, 5, 10], look: [0, 0, 4], t: 2.8, cap: '타일을 집어 자리를 바꿔 매끄러운 색 변화를 되살려요!' }], () => { stopIntro = null; cb(); }); }
  function begin(i) { mi = i; setup(i); speedBot = 3.1 + i * .25; st = { t: LV[i].t, el: 0, moves: 0 }; mode = 'ready'; hud4(); H.count(() => { mode = 'play'; }); }
  const hud4 = () => { H.set('a', `⏱ ${Math.ceil(st.t)}초`); H.set('b', `옮김 ${P.moves}`); H.set('c', `🌷 ${P.nOK}/${P.total}`); H.set('d', botS.done ? '🤖 완성!' : `🤖 ${B.nOK}/${B.total}`); };
  function toggle() { if (mode !== 'play') return; const s = P.slotOf((mine.position.x - MY.ox) / MY.sc, (mine.position.z - MY.oz) / MY.sc);
    if (P.carry < 0) { if (P.isFix(s)) H.msg('점(•) 타일은 고정이에요', 1200); else if (pick(P, s)) { carried = true; H.msg('다른 자리에서 [E]를 눌러 놓아요', 1500); } }
    else { const r = put(P, s); if (r === -1) H.msg('고정 타일 자리에는 놓을 수 없어요', 1200); else if (r) { carried = false; if (r === 2) { /* 놓은 자리의 타일은 집었던 자리로 */ } if (P.nOK === P.total && P.carry < 0) { /* 완성은 틱에서 */ } } } }
  H.onKey = (k, e) => { if ((k === 'e' || k === 'space') && !(e && e.repeat)) toggle(); };
  function end(win) { mode = 'over'; H.msg(''); const L = LV[mi], free = P.total - P.tiles.filter(t => t.fx).length, el = Math.round(L.t - st.t), mv = P.moves, stars = !win ? 0 : mv <= Math.ceil(free * .75) ? 3 : mv <= free ? 2 : 1, R = rec.get('art-hue'), k = 'm' + mi, old = R[k], best = win && (!old || el < old); if (best) { R[k] = el; rec.set('art-hue', R); }
    const bot = botS.done ? `로봇 정원사 ${Math.round(botS.done)}초` : '로봇 정원사는 아직 못 끝냈어요', first = win && (!botS.done || el < botS.done);
    if (win) ctx.actChibi(mine, 'wave', 3);
    H.end({ head: !win ? '⏱ 시간이 다 됐어요' : first ? '🌸 정원 복원 성공! 로봇 정원사보다 먼저!' : '🌸 정원 복원 성공! 로봇 정원사가 조금 빨랐어요', lines: [win ? `${el}초 · ${mv}번 옮김 · ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} (${bot})` : `맞는 자리 ${P.nOK}/${P.total} · ${bot}`, best ? '🎉 내 최고 기록! (이 기기에만)' : old ? `내 최고 ${old}초` : ''],
      learn: [L.a, '색의 3요소: <b>색상</b>(색의 종류) · <b>명도</b>(밝고 어두운 정도) · <b>채도</b>(맑고 탁한 정도)', '이웃한 색끼리 조금씩 변하면 매끄러운 <b>그러데이션</b>이 돼요', '모형의 한계: 화면의 색은 모니터 색(HSL)으로 만든 근사라 실제 물감의 색 섞임과는 달라요'], again: () => begin(mi), modes: showStart }); }
  /* ── 자동(점검용): 같은 조작 경로(걷기 · E)로 틀린 타일을 제자리로 ── */
  function autoStep() { const A = auto; if (!A) return null; if (A.goal) { const d = A.goal.clone().sub(mine.position); d.y = 0; if (d.length() < .32) { const g = A.act; A.goal = null; toggle(); A.wait = .12; return null; } return d.normalize(); }
    if (A.wait > 0) return null; if (P.carry >= 0) { A.goal = wpos(P, P.carry); A.act = 'put'; return null; }
    const wrong = []; for (let s = 0; s < P.total; s++) if (!P.isFix(s) && !P.ok(s)) wrong.push(s); if (!wrong.length) return null; const s = wrong[0]; A.goal = wpos(P, s); A.act = 'pick'; A.wait = 0; return null; }
  /* ── 틀마다 ── */
  const LK = new T.Vector3(), V = new T.Vector3(), CP = new T.Vector3();
  const G = {
    S, cam, H,
    enter() { H.show(true); H.clearPad(); const dirs = [['◀', 'arrowleft'], ['▲', 'arrowup'], ['▼', 'arrowdown'], ['▶', 'arrowright']]; for (const [t, k] of dirs) { const b = H.btn('l', t, k); b.style.minWidth = b.style.height = '54px'; b.style.borderRadius = '27px'; } H.btn('r', '집기<br>놓기', 'e', { big: 1, tap: toggle }); mi = 0; setup(0); cam.position.set(10, 9, 18); cam.lookAt(0, 0, 3); camT = null; showStart(); },
    exit() { if (stopIntro) stopIntro(); H.hideCards(); H.show(false); mode = 'idle'; },
    tick(dt) { const t = performance.now() / 1000; clouds.forEach((c, i) => { c.position.x += dt * (.6 + i * .08); if (c.position.x > 80) c.position.x = -80; }); flies.forEach(f => { const u = f.userData, a = t * .7 + u.ph; f.position.set(Math.cos(a) * u.r, u.y + Math.sin(a * 2.3) * .4, Math.sin(a) * u.r * .6 - 2); f.rotation.y = -a; f.children.forEach(w => w.rotation.y = w.userData.s * Math.sin(t * 16) * .8); });
      if (!P) return; updatePlot(P, dt); updatePlot(B, dt);
      /* 내 캐릭터 */
      let vx = 0, vz = 0; if (mode === 'play') { const K = H.keys; vx = (K.has('arrowright') || K.has('d') ? 1 : 0) - (K.has('arrowleft') || K.has('a') ? 1 : 0); vz = (K.has('arrowdown') || K.has('s') ? 1 : 0) - (K.has('arrowup') || K.has('w') ? 1 : 0); if (auto) { if (auto.wait > 0) auto.wait -= dt; const d = autoStep(); if (d) { vx = d.x; vz = d.z; } } }
      const len = Math.hypot(vx, vz), sp = 5.2; if (len > 1e-3) { vx /= Math.max(1, len); vz /= Math.max(1, len); mine.position.x += vx * sp * dt; mine.position.z += vz * sp * dt; turnChibi(mine, vx, vz, dt * 12); }
      const hw = P.w * CELL / 2 + 1.4, hh = P.h * CELL / 2 + 1.5; mine.position.x = Math.max(MY.ox - hw - 1, Math.min(MY.ox + hw + 1, mine.position.x)); mine.position.z = Math.max(MY.oz - hh, Math.min(MY.oz + hh + 1.2, mine.position.z));
      const on = Math.abs(mine.position.x - MY.ox) < P.w * CELL / 2 + .45 && Math.abs(mine.position.z - MY.oz) < P.h * CELL / 2 + .45; mine.position.y += ((on ? .4 : 0) - mine.position.y) * Math.min(1, dt * 10);
      animChibi(mine, dt, len > .1 ? 1.4 : 0, false, P.carry >= 0);
      /* 발밑 표시 · 들고 있는 타일 */
      if (mode === 'play' || mode === 'ready') { const s = P.slotOf((mine.position.x - MY.ox) / MY.sc, (mine.position.z - MY.oz) / MY.sc); P.ring.visible = on; P.ring.position.set(P.sx(s), .43, P.sz(s)); P.ring.material.color.set(P.carry >= 0 ? (P.isFix(s) ? '#ff7a6a' : '#7dffb0') : (P.isFix(s) ? '#ff7a6a' : '#ffffff')); }
      else P.ring.visible = false;
      P.ct.set((mine.position.x - MY.ox) / MY.sc, 2.15, (mine.position.z - MY.oz) / MY.sc);
      /* 로봇 정원사 */
      if (mode === 'play' && !botS.done) { const b = botS; if (b.ph === 'find') { const wrong = []; for (let s = 0; s < B.total; s++) if (!B.isFix(s) && !B.ok(s)) wrong.push(s); if (!wrong.length) { b.done = LV[mi].t - st.t; botS.ph = 'done'; } else { b.p = wrong[Math.floor(Math.random() * wrong.length)]; b.q = B.pos[b.p]; b.ph = 'to'; b.t = .25; } }
        else if (b.ph === 'to' || b.ph === 'carry') { const tg = b.ph === 'to' ? b.p : b.q, tx = B.sx(tg) + .0, tz = B.sz(tg) + .3, dx = tx - botR.position.x, dz = tz - botR.position.z, d = Math.hypot(dx, dz), step = speedBot / BO.sc * dt; if (d < step + .05) { b.t -= dt; if (b.t <= 0) { if (b.ph === 'to') { pick(B, b.p); b.ph = 'carry'; b.t = .25; } else { put(B, b.q); b.ph = 'find'; } } } else { botR.position.x += dx / d * step; botR.position.z += dz / d * step; botR.rotation.y = Math.atan2(dx, dz); } } }
      botR.position.y = .3; botR.userData.m.position.y = Math.abs(Math.sin(t * 10)) * (botS.ph === 'to' || botS.ph === 'carry' ? .06 : 0);
      B.ct.set(botR.position.x, 2.0, botR.position.z - .1);
      /* 시간 · 판정 */
      if (mode === 'play') { st.t -= dt; hud4(); if (P.nOK === P.total && P.carry < 0) end(true); else if (st.t <= 0) { st.t = 0; end(false); } }
      /* 카메라 */
      if (mode === 'intro') return; const a = cam.aspect || 1.5, wide = Math.max(8.2, P.w * CELL / 2 + 3.4), d = Math.max(18, wide / (.52 * a) + 4), look = V.set(0, 0, a < 1 ? .2 : 1.6); camT = camT || new T.Vector3(); camT.set(0, d * .78, d * .6 + look.z);
      cam.position.lerp(camT, Math.min(1, dt * 3)); cam.lookAt(look.x, 0, look.z); W.follow({ x: 0, z: 0 }); },
    test: { mode: () => mode === 'menu' || mode === 'intro' || mode === 'idle' ? 'menu' : mode === 'ready' ? 'ready' : mode === 'over' ? 'over' : 'run', auto() { auto = { goal: null, act: null, wait: 0 }; } },
  };
  return G;
}
