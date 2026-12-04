/* 수학관 중1~중3 · 퀴즈 파티 쇼 (3D 서바이벌 파티 게임) — 2022 개정 수학 [9수01~03] 수와 연산 · 문자와 식 · 함수 · [9수0x] 제곱근 · 인수분해 · 이차방정식
   - 12명(나 + 로봇 11)이 라운드마다 정해진 수만 통과한다: 12 → 8 → 5 → 결승 1명. 라운드는 '정답 문 달리기' · '사라지는 바닥' · '회전 막대 언덕' 가운데 두 개가 무작위로 뽑히고, 마지막은 '왕관 탑'.
   - 문제는 옛 물풍선 배틀 섬의 학년별 문제 은행(public/arena.js makeQ)을 그대로 쓴다 — 값은 모두 코드가 계산하므로 틀린 정답이 나오지 않는다.
   - 조작: 방향키/WASD(휴대폰은 왼쪽 막대) 달리기 · 스페이스 점프 · Shift 다이브(앞으로 몸 던지기 — 부딪친 상대는 밀려 굴렀다가 일어남) · F 잡기(가까운 상대를 잠깐 붙잡아 느리게).
   - 넘어져도 다치지 않는다: 밀리면 굴렀다가 일어나고, 떨어지면 아래 젤리 바다에서 시작점(체크포인트)으로 돌아온다. 사라지는 바닥에서만 떨어지면 그 라운드 탈락.
   - 탈락하면 '구경하기'로 남은 사람의 경기를 볼 수 있다. 끝 카드에 맞힌 문제 · 틀린 문제의 풀이를 정리한다.
   - 로봇: 모드(학년)마다 정답률 · 속도가 다르고 실제로 문에 부딪히고 막대에 맞아 넘어진다. 기록(최고 순위)은 이 브라우저에만 저장한다.
   - 모형의 한계: 사라지는 바닥의 제한 시간, 막대 속도 등은 놀이용 값이다. 실존 게임의 이름 · 캐릭터 · 맵 · 색 조합 · 음악은 쓰지 않았다(캐릭터는 체험관의 내 캐릭터 그대로). */
import { hud, stage, tex, rec, flyover } from './kit.js';
import { makeQ } from '../arena.js';

const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shuf = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const CAND = ['#ff6fa8', '#2fc9a4', '#ffc21f', '#4f9bff'], NUM = ['①', '②', '③', '④'], RAD = .42, TOPX = 9;
const MODES = [
  { id: 'm1', gr: '중1', name: '🍬 중1 쇼', tip: '정수 · 문자와 식 · 일차방정식 — 로봇이 조금 느리고 가끔 틀려요', acc: .66, spd: 5.3 },
  { id: 'm2', gr: '중2', name: '🍭 중2 쇼', tip: '지수법칙 · 연립방정식 · 일차함수 — 로봇이 빨라져요', acc: .77, spd: 5.7 },
  { id: 'm3', gr: '중3', name: '🧁 중3 쇼', tip: '제곱근 · 인수분해 · 이차방정식 · 이차함수 — 로봇이 정확해요', acc: .87, spd: 6.1 }];
const NAMES = ['구름이', '솜사탕', '달콤이', '방울이', '콩콩이', '도토리', '번개', '새싹', '보름달', '호떡', '피리'];
const RNAME = { A: '🚪 정답 문 달리기', B: '🟦 사라지는 바닥', C: '🌀 회전 막대 언덕', D: '👑 왕관 탑' };
const RTIP = { A: '문제를 보고 정답 문으로! 오답 문은 단단한 벽이에요', B: '문제가 뜨면 정답 구역으로 — 나머지 바닥은 떨어져요', C: '돌아가는 막대 · 굴러오는 공을 피하고 퀴즈 문을 열어요', D: '문제 문을 지나 탑 꼭대기 왕관을 먼저 잡아요' };
const FONT = 'system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif';

export function create(ctx) {
  const { T, chibi, look, randLook, animChibi, turnChibi, actChibi } = ctx;
  const W = stage(T, { sky: ['#4fc3ff', '#fff0da'], ground: null, fog: [90, 300], sun: 2.1 }), { S, cam, add, lam } = W;
  const H = hud({ title: '🎪 퀴즈 파티 쇼', exit: () => ctx.exit() });
  const rg = new T.Group(); S.add(rg);
  const V = new T.Vector3(), D3 = new T.Object3D();
  /* ── 글자 팻말(글자가 길면 알아서 줄여 맞춘다) ── */
  function lab(text, w, h, fs, bg, fg, bd) {
    const t = tex(T, w, h, g => { if (bg) { g.fillStyle = bg; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, h * .3); g.fill(); if (bd) { g.lineWidth = 9; g.strokeStyle = bd; g.stroke(); } }
      g.textAlign = 'center'; g.textBaseline = 'middle'; let f = fs; g.font = `900 ${f}px ${FONT}`; while (g.measureText(text).width > w - 44 && f > 14) { f -= 3; g.font = `900 ${f}px ${FONT}`; }
      g.fillStyle = fg || '#1d2a3a'; g.fillText(text, w / 2, h / 2 + 3); });
    const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.renderOrder = 3; return s; }
  /* ── 젤리 바다 · 바닥 무늬 ── */
  const seaTex = tex(T, 256, 256, (g, w, h) => { g.fillStyle = '#ff86c8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.22)' : 'rgba(190,60,150,.18)'; g.beginPath(); g.arc(rnd(0, w), rnd(0, h), rnd(10, 34), 0, 7); g.fill(); } });
  seaTex.wrapS = seaTex.wrapT = T.RepeatWrapping; seaTex.repeat.set(30, 30);
  const sea = new T.Mesh(new T.PlaneGeometry(900, 900), new T.MeshPhongMaterial({ map: seaTex, shininess: 90, specular: '#ffffff', transparent: true, opacity: .94 })); sea.rotation.x = -Math.PI / 2; sea.position.y = -4.4; S.add(sea);
  const FT = (a, b) => tex(T, 128, 128, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; g.fillRect(0, 0, w / 2, h / 2); g.fillRect(w / 2, h / 2, w / 2, h / 2); });
  const FLOORS = [FT('#fff6e6', '#ffe0ef'), FT('#eafaf3', '#cdf3e4'), FT('#fff9dc', '#ffeaa8'), FT('#e8f2ff', '#cfe3ff')];
  FLOORS.forEach(t => { t.wrapS = t.wrapT = T.RepeatWrapping; });
  /* ── 한 라운드의 무대(rd) ── */
  let rd = null, mode = 'idle', M = MODES[0], auto = false, stopIntro = null, gameT = 0, plan = [], roundNo = 0, btT = 0, field = [], R = [], me = null, spectating = false, specI = 0, wrongList = [], right = 0, myPlace = 0, camLook = new T.Vector3(), rowShown = null, rankNow = [];
  function clearRound() { rg.traverse(o => { if (o.isSprite && o.material.map) { o.material.map.dispose(); o.material.dispose(); } if (o.isMesh && o.userData.own) { o.geometry.dispose(); } }); while (rg.children.length) rg.remove(rg.children[0]); }
  function newRound(id, time) { clearRound(); const g = new T.Group(); rg.add(g); rd = { id, g, slabs: [], blocks: [], rows: [], bars: [], balls: [], anim: [], crowd: [], t: 0, time, live: false, finishZ: -999, cmask: 0 }; return rd; }
  /* 바닥 판: 앞(z0, 큰 값)에서 뒤(z1)로 높이 ya → yb 인 비탈. h 가 있으면 높이 함수 */
  function slab(x0, x1, z0, z1, ya, yb, fi, h) {
    const L = z0 - z1, dy = yb - ya, sl = Math.hypot(L, dy), a = Math.atan2(dy, L), th = .6, side = lam(['#ffb3d1', '#8fe3cb', '#ffe08a', '#a9cdff'][fi % 4]), top = new T.MeshLambertMaterial({ map: FLOORS[fi % 4].clone() });
    top.map.needsUpdate = true; top.map.repeat.set((x1 - x0) / 4, sl / 4); top.map.wrapS = top.map.wrapT = T.RepeatWrapping;
    const m = new T.Mesh(new T.BoxGeometry(x1 - x0, th, sl), [side, side, top, side, side, side]); m.userData.own = 1; m.castShadow = m.receiveShadow = true; m.position.set((x0 + x1) / 2, (ya + yb) / 2 - th / 2 * Math.cos(a), (z0 + z1) / 2); m.rotation.x = a; rd.g.add(m);
    const s = { x0, x1, z0, z1, ya, yb, h, m, off: false }; rd.slabs.push(s); return s; }
  function ground(x, z, y) { let best = -99; for (const s of rd.slabs) { if (s.off || x < s.x0 || x > s.x1 || z > s.z0 || z < s.z1) continue; const h = s.h ? s.h(x, z) : s.ya + (s.yb - s.ya) * (s.z0 - z) / (s.z0 - s.z1); if (h <= y + .75 && h > best) best = h; } return best; }
  const hTop = (x, z) => ground(x, z, 99);
  /* 문 네 개짜리 줄: 정답 문만 열리고 오답 문은 단단한 벽 */
  function doorRow(z, base) {
    const Q = makeQ(M.gr), ci = Q.opts.indexOf(Q.ans), row = { id: rd.rows.length, z, base, q: Q.q, e: Q.e, ans: Q.ans, doors: [], hitMe: false }, y0 = base - 1.6, top = base + 4.7, G = rd.g;
    const hd = add(new T.BoxGeometry(18.7, 1.4, .6), '#ff8fc0', 0, base + 4.0, z, G); const st = add(new T.BoxGeometry(18.72, .3, .62), '#ff6fa8', 0, base + 3.45, z, G, false); void st;
    for (const px of [-9, -4.5, 0, 4.5, 9]) { add(new T.CylinderGeometry(.34, .34, 4.7, 10), px % 9 === 0 && px !== 0 ? '#ffd23f' : '#ffffff', px, base + 2.2, z, G); rd.blocks.push({ x0: px - .3, x1: px + .3, z0: z - .3, z1: z + .3, y0, y1: top }); }
    for (let k = 0; k < 4; k++) { const x = -6.75 + 4.5 * k, d = { i: k, x, correct: k === ci, flash: 0, open: 0 };
      d.mesh = add(new T.BoxGeometry(4.0, 3.3, .5), CAND[k], x, base + 1.65, z, G); d.y0 = d.mesh.position.y;
      d.lb = lab(Q.opts[k], 300, 130, 90, '#ffffff', '#1d2a3a', CAND[k]); d.lb.scale.set(3.4, 1.47, 1); d.lb.position.set(x, base + 1.8, z + .4); G.add(d.lb);
      d.xm = lab('✕', 128, 128, 110, null, '#e2403a'); d.xm.scale.set(2, 2, 1); d.xm.position.set(x, base + 1.7, z + .55); d.xm.visible = false; G.add(d.xm);
      row.doors.push(d); rd.blocks.push({ x0: x - 2, x1: x + 2, z0: z - .25, z1: z + .25, y0, y1: top, solid: () => !d.correct, hit: (r, nx, nz, vn) => doorHit(r, d, row, nx, nz, vn) }); }
    void hd; const bn = lab(Q.q, 1280, 190, 76, 'rgba(255,255,255,.96)', '#1d2a3a', '#ff6fa8'); bn.scale.set(11, 1.63, 1); bn.position.set(0, base + 6.1, z); G.add(bn);
    rd.rows.push(row); return row; }
  function doorHit(r, d, row, nx, nz, vn) { if (d.correct || vn > -1.2) return; r.tried.add(d); d.flash = .8; knock(r, nx, nz, 6.5, .55, -1); r.pickRow = null;
    if (r.i === 0) { if (!row.hitMe) { row.hitMe = true; wrongList.push({ q: row.q, ans: row.ans, e: row.e }); } H.msg('❌ 단단한 벽! ' + row.e, 4200); } }
  /* 돌아가는 막대 */
  function addBar(cx, cz, y, len, om) {
    const g = new T.Group(); g.position.set(cx, y, cz); rd.g.add(g); const bt = tex(T, 128, 32, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#ff6fa8'; c.fillRect(i * 16, 0, 16, h); } });
    const arm = new T.Mesh(new T.CylinderGeometry(.3, .3, len * 2, 12), new T.MeshLambertMaterial({ map: bt })); arm.rotation.z = Math.PI / 2; arm.position.y = .62; arm.castShadow = true; g.add(arm);
    for (const s of [-1, 1]) add(new T.SphereGeometry(.36, 12, 10), '#ffd23f', s * len, .62, 0, g); add(new T.CylinderGeometry(.55, .75, 1.3, 14), '#ffd23f', 0, .65, 0, g);
    const b = { g, cx, cz, y, len, om, ang: rnd(0, 6) }; rd.bars.push(b); return b; }
  function knock(r, dx, dz, f, t, sg) { const d = Math.hypot(dx, dz) || 1; r.vx = dx / d * f; r.vz = dz / d * f; r.vy = 4; r.gr = false; r.down = r.downD = t; r.tsg = sg || -1; r.dive = 0; r.imm = t + .9; r.grab = null; }
  /* ── 꾸밈: 관중석 · 풍선 · 사탕 기둥 · 조명 · 젤리 섬 ── */
  const PAL = ['#ff6fa8', '#ffc21f', '#4f9bff', '#2fc9a4', '#b58cff', '#ff9a4d', '#ffffff'], SKIN = ['#f2c49b', '#e0ac7e', '#c68b5e', '#8d5a3b', '#fbd9bd'];
  function stand(cx, cy, cz, ax, side) { for (let k = 0; k < 3; k++) { const hh = (k + 1) * 1.1, o = side * (1.2 + 2.4 * k), sx = ax === 'z' ? 2.4 : 14, sz = ax === 'z' ? 14 : 2.4, x = ax === 'z' ? cx + o : cx, z = ax === 'z' ? cz : cz + o;
      add(new T.BoxGeometry(sx, hh + 1.4, sz), ['#ff9ec7', '#9ad7ff', '#ffe08a'][k], x, cy + hh / 2 - 1.3, z, rd.g);
      for (let i = 0; i < 5; i++) { const u = -5.6 + i * 2.8 + rnd(-.35, .35); rd.crowd.push({ x: ax === 'z' ? x + rnd(-.5, .5) : cx + u, y: cy + hh - .6, z: ax === 'z' ? cz + u : z + rnd(-.5, .5), ph: rnd(0, 6), c: pick(PAL), s: pick(SKIN), f: ax === 'z' ? -side : 0 }); } } }
  function crowdMesh() { const n = rd.crowd.length; if (!n) return; const bm = new T.InstancedMesh(new T.CylinderGeometry(.24, .32, .8, 8).translate(0, .4, 0), new T.MeshLambertMaterial({ color: '#fff' }), n), hm = new T.InstancedMesh(new T.SphereGeometry(.27, 10, 8).translate(0, 1.08, 0), new T.MeshLambertMaterial({ color: '#fff' }), n), c = new T.Color();
    rd.crowd.forEach((p, i) => { bm.setColorAt(i, c.set(p.c)); hm.setColorAt(i, c.set(p.s)); }); bm.castShadow = true; rd.cb = bm; rd.ch = hm; rd.g.add(bm, hm); }
  function crowdAnim(t) { if (!rd.cb) return; const cheer = rd.cheer || 0; rd.crowd.forEach((p, i) => { const b = (.04 + (cheer ? Math.abs(Math.sin(t * 3.4 + p.ph)) * .38 : Math.abs(Math.sin(t * 1.6 + p.ph)) * .08)); D3.position.set(p.x, p.y + b, p.z); D3.rotation.y = Math.sin(t * 2 + p.ph) * .3; D3.updateMatrix(); rd.cb.setMatrixAt(i, D3.matrix); rd.ch.setMatrixAt(i, D3.matrix); }); rd.cb.instanceMatrix.needsUpdate = rd.ch.instanceMatrix.needsUpdate = true; }
  function party(xs, zs, y) { const G = rd.g, stripe = tex(T, 64, 128, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#ff6fa8'; g.fillRect(0, i * 16, w, 16); } });
    for (const x of xs) for (const z of zs) { const p = new T.Mesh(new T.CylinderGeometry(.55, .55, 9, 12), new T.MeshLambertMaterial({ map: stripe })); p.position.set(x, y(z) + 3.5, z); p.castShadow = true; G.add(p); add(new T.SphereGeometry(.8, 12, 10), '#ffd23f', x, y(z) + 8.2, z, G); }
    for (let i = 0; i < 14; i++) { const b = new T.Group(), x = pick([-1, 1]) * rnd(16, 34), z = rnd(zs[zs.length - 1] - 12, zs[0] + 10), hy = y(Math.max(z, zs[zs.length - 1])) + rnd(9, 20); add(new T.SphereGeometry(1.5, 16, 12), pick(PAL), 0, 0, 0, b, false); add(new T.CylinderGeometry(.03, .03, 5, 4), '#ffffff', 0, -3.5, 0, b, false); b.position.set(x, hy, z); G.add(b); rd.anim.push(t => { b.position.y = hy + Math.sin(t * .8 + x) * .7; }); }
    for (let i = 0; i < 20; i++) { const x = pick([-1, 1]) * rnd(xs[1] + 9, 42), z = rnd(zs[zs.length - 1] - 15, zs[0] + 12), s = rnd(2.5, 5.5), m = new T.Mesh(new T.SphereGeometry(s, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshPhongMaterial({ color: pick(PAL), shininess: 100, transparent: true, opacity: .82 })); m.position.set(x, -4.4, z); m.userData.own = 1; G.add(m); }
    for (let i = 0; i < 3; i++) { const beam = new T.Mesh(new T.ConeGeometry(3.2, 26, 16, 1, true), new T.MeshBasicMaterial({ color: pick(['#fff3a8', '#ffc4e3', '#b9e3ff']), transparent: true, opacity: .13, depthWrite: false, side: T.DoubleSide })); beam.userData.own = 1; const bx = (i - 1) * 16, bz = zs[Math.min(i, zs.length - 1)];
      beam.position.set(bx, y(bz) + 14, bz); G.add(beam); rd.anim.push(t => { beam.rotation.z = Math.sin(t * .7 + i * 2) * .35; beam.rotation.x = Math.cos(t * .55 + i) * .3; }); } }
  function bunting(z, y, w) { const n = 11, G = rd.g; for (const px of [-w, w]) add(new T.CylinderGeometry(.14, .14, 7, 6), '#ffffff', px, y + 3.5, z, G);
    for (let i = 0; i < n; i++) { const x = -w + (2 * w) * (i + .5) / n, sag = Math.sin((i + .5) / n * Math.PI) * 1.1; const f = new T.Mesh(new T.ConeGeometry(.42, .9, 3), new T.MeshLambertMaterial({ color: pick(PAL), side: T.DoubleSide })); f.rotation.x = Math.PI; f.position.set(x, y + 6.7 - sag, z); f.userData.own = 1; G.add(f); } }
  function archFinish(z, y) { const G = rd.g; for (const s of [-1, 1]) { add(new T.CylinderGeometry(.5, .5, 7, 12), '#ffd23f', s * 9, y + 3.5, z, G); }
    add(new T.BoxGeometry(18.6, .8, .8), '#ffffff', 0, y + 7, z, G); const f = lab('🏁 결승선', 640, 150, 100, '#ffd23f', '#5a3500', '#ffffff'); f.scale.set(9, 2.1, 1); f.position.set(0, y + 8.3, z); G.add(f);
    const ck = tex(T, 128, 32, (g, w, h) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#1d2a3a' : '#ffffff'; g.fillRect(i * 8, j * 8, 8, 8); } }), m = new T.Mesh(new T.PlaneGeometry(18, 2), new T.MeshBasicMaterial({ map: ck })); m.rotation.x = -Math.PI / 2; m.position.set(0, y + .04, z); G.add(m); }
  /* ── 라운드 만들기 ── */
  function buildA() { newRound('A', 80); const rows = [-14, -27, -40, -53, -66];
    slab(-TOPX, TOPX, 7, -86, 0, 0, 0); rd.finishZ = -80; rows.forEach(z => doorRow(z, 0)); archFinish(-80, 0); bunting(-7, 0, 9.4); bunting(-47, 0, 9.4);
    for (const z of [-4, -26, -48, -70]) { stand(TOPX + 1.5, 0, z, 'z', 1); stand(-TOPX - 1.5, 0, z, 'z', -1); }
    party([-11.8, 11.8], [8, -14, -33, -60, -86], () => 0); crowdMesh(); rd.spawn = (i, n) => ({ x: -7.5 + (i % 6) * 3, z: 4.5 - Math.floor(i / 6) * 2.4, y: 0 }); rd.cam = 'run'; return rd; }
  function buildC() { newRound('C', 90); const P = 2.52, Q2 = 4.32, Q3 = 9;
    slab(-TOPX, TOPX, 7, -4, 0, 0, 1); slab(-TOPX, TOPX, -4, -18, 0, P, 1); slab(-TOPX, TOPX, -18, -36, P, P, 3); slab(-TOPX, TOPX, -36, -46, P, Q2, 1); slab(-TOPX, TOPX, -46, -72, Q2, Q3, 3);
    rd.finishZ = -94;
    const sw = slab(-5, 5, -72, -80, Q3, Q3, 0, (x, z) => Q3 + (-76 - z) * rd.tilt); rd.tilt = 0; rd.sw = sw;
    slab(-TOPX, TOPX, -80, -100, Q3, Q3, 1);
    addBar(0, -27, P, 8.4, 1.0); addBar(0, -88, Q3, 8.4, -1.15); doorRow(-41, hTop(0, -41)); archFinish(-94, Q3); bunting(-8, 0, 9.4); bunting(-57, Q3 * .4 + 3, 9.4);
    const sm = new T.Mesh(new T.BoxGeometry(10, .5, 8), [lam('#ffb3d1'), lam('#ffb3d1'), new T.MeshLambertMaterial({ map: FLOORS[2].clone() }), lam('#ffb3d1'), lam('#ffb3d1'), lam('#ffb3d1')]); sm.userData.own = 1; sm.castShadow = sm.receiveShadow = true; sm.position.set(0, Q3 - .3, -76); rd.g.add(sm); rd.smesh = sm; sw.m.visible = false;
    for (const z of [-6, -24, -42, -60, -86]) { stand(TOPX + 1.5, hTop(0, z) - .1, z, 'z', 1); stand(-TOPX - 1.5, hTop(0, z) - .1, z, 'z', -1); }
    party([-11.8, 11.8], [8, -20, -48, -76, -100], z => hTop(0, z)); crowdMesh(); rd.ballT = 0;
    rd.spawn = (i, n) => ({ x: -7.5 + (i % 6) * 3, z: 4.5 - Math.floor(i / 6) * 2.4, y: 0 }); rd.cam = 'run'; return rd; }
  function buildD() { newRound('D', 100); const hs = [0, 3, 6, 9, 12];
    slab(-TOPX, TOPX, 7, -8, 0, 0, 2); slab(-TOPX, TOPX, -8, -16, 0, 3, 0); slab(-TOPX, TOPX, -16, -30, 3, 3, 2); slab(-TOPX, TOPX, -30, -38, 3, 6, 0); slab(-TOPX, TOPX, -38, -56, 6, 6, 2);
    slab(-TOPX, TOPX, -56, -64, 6, 9, 0); slab(-TOPX, TOPX, -64, -78, 9, 9, 2); slab(-TOPX, TOPX, -78, -86, 9, 12, 0); slab(-TOPX, TOPX, -86, -102, 12, 12, 2);
    doorRow(-26, 3); doorRow(-60, hTop(0, -60)); doorRow(-74, 9); doorRow(-91, 12); addBar(0, -47, 6, 8.4, .95);
    const G = rd.g; add(new T.CylinderGeometry(2.4, 2.9, 1.1, 20), '#ff6fa8', 0, 12.55, -99, G); add(new T.CylinderGeometry(1.5, 1.8, .5, 20), '#ffffff', 0, 13.3, -99, G);
    const cr = new T.Group(); cr.position.set(0, 15.1, -99); G.add(cr); const gold = new T.MeshPhongMaterial({ color: '#ffc21f', shininess: 110, specular: '#fff6c0' }); const ring = new T.Mesh(new T.CylinderGeometry(.9, .9, .55, 20, 1, true), gold); ring.material.side = T.DoubleSide; ring.userData.own = 1; cr.add(ring);
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, c = new T.Mesh(new T.ConeGeometry(.28, .85, 6), gold), gm = new T.Mesh(new T.SphereGeometry(.17, 10, 8), new T.MeshPhongMaterial({ color: CAND[i % 4], shininess: 120 })); c.position.set(Math.cos(a) * .9, .65, Math.sin(a) * .9); gm.position.set(Math.cos(a) * .9, 1.15, Math.sin(a) * .9); c.userData.own = gm.userData.own = 1; cr.add(c, gm); }
    rd.crown = cr; rd.anim.push(t => { cr.rotation.y = t * 1.4; cr.position.y = 15.1 + Math.sin(t * 2) * .22; });
    for (const z of [-4, -24, -46, -68, -92]) { const y = hTop(0, z); stand(TOPX + 1.5, y - .1, z, 'z', 1); stand(-TOPX - 1.5, y - .1, z, 'z', -1); }
    party([-11.8, 11.8], [8, -28, -58, -88, -104], z => hTop(0, z)); bunting(-8, 0, 9.4); crowdMesh();
    rd.spawn = (i, n) => ({ x: -6 + (i % 5) * 3, z: 4.5 - Math.floor(i / 5) * 2.4, y: 0 }); rd.cam = 'run'; rd.finishZ = -999; void hs; return rd; }
  function buildB() { newRound('B', 120); const TS = 2.8, N = 6, o = -N * TS / 2; rd.tiles = []; rd.qn = 0; rd.ph = 'wait'; rd.pt = 1.2; rd.cz = 0;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const z = (i < 3 ? 0 : 1) + (j < 3 ? 0 : 2), x0 = o + i * TS, z1 = o + j * TS, s = slab(x0 + .05, x0 + TS - .05, z1 + TS - .05, z1 + .05, 0, 0, z); s.m.material[2].color.set(CAND[z]); s.zone = z; s.cx = x0 + TS / 2; s.cz = z1 + TS / 2; s.vy = 0; s.sh = 0; s.m.position.y -= 0; rd.tiles.push(s); }
    rd.zl = [0, 1, 2, 3].map(k => { const l = lab(NUM[k] + ' ?', 380, 190, 120, '#ffffff', '#1d2a3a', CAND[k]); l.scale.set(3.8, 1.9, 1); l.position.set(k % 2 ? 4.2 : -4.2, 3.3, k < 2 ? -4.2 : 4.2); rd.g.add(l); return l; });
    add(new T.CylinderGeometry(.3, .3, 3, 8), '#ffffff', 0, 1.5, 0, rd.g, false).visible = false;
    for (const z of [-7, 7]) { stand(TOPX + 5, 0, z, 'z', 1); stand(-TOPX - 5, 0, z, 'z', -1); } stand(0, 0, -TOPX - 5, 'x', -1); stand(0, 0, TOPX + 5, 'x', 1);
    party([-14, 14], [10, 0, -10], () => 0); crowdMesh(); bunting(-15, 0, 13);
    rd.spawn = (i, n) => { const t = rd.spawnList[i % rd.spawnList.length]; return { x: t.cx, z: t.cz, y: 0 }; }; rd.spawnList = shuf(rd.tiles); rd.cam = 'board'; rd.zoneOf = (x, z) => { const t = rd.tiles.find(s => !s.off && x >= s.x0 && x <= s.x1 && z <= s.z0 && z >= s.z1); return t ? t.zone : -1; }; return rd; }
  const BUILD = { A: buildA, B: buildB, C: buildC, D: buildD };
  /* 사라지는 바닥의 문제 진행 */
  function bNext() { rd.qn++; const Q = makeQ(M.gr); rd.Q = Q; rd.cor = Q.opts.indexOf(Q.ans); rd.hit = false; rd.ph = 'ask'; rd.pt = Math.max(3.8, 6.6 - rd.qn * .4); rd.pt0 = rd.pt;
    rd.tiles.forEach(s => { s.off = false; s.sh = 0; s.vy = 0; s.m.position.set((s.x0 + s.x1) / 2, (s.ya + s.yb) / 2 - .3, (s.z0 + s.z1) / 2); s.m.rotation.set(0, 0, 0); s.m.visible = true; });
    rd.zl.forEach((l, k) => { const n = lab(NUM[k] + ' ' + Q.opts[k], 380, 190, 118, '#ffffff', '#1d2a3a', CAND[k]); n.scale.set(3.8, 1.9, 1); n.position.copy(l.position); rd.g.remove(l); if (l.material.map) l.material.map.dispose(); rd.g.add(n); rd.zl[k] = n; });
    H.msg(''); H.side(`<b>문제 ${rd.qn}</b> ${esc(Q.q)}<br>${Q.opts.map((o, k) => `<span style="color:${CAND[k]}">■</span> ${NUM[k]} ${esc(o)}`).join('<br>')}`);
    for (const r of field) if (!r.fell && !r.gone) { r.bz = Math.random() < r.acc ? rd.cor : pick([0, 1, 2, 3].filter(k => k !== rd.cor)); r.react = rnd(.5, 2.6); r.btile = null; }
    if (rd.qn === 3) { const b = addBar(0, 0, 0, 8.4, .8); b.g.position.y = 0; } }
  function bUpdate(dt) { rd.pt -= dt; const live = rd.live;
    if (!live) return;
    if (rd.ph === 'wait') { if (rd.pt <= 0) bNext(); }
    else if (rd.ph === 'ask') { H.set('c', `⏱ ${Math.max(0, rd.pt).toFixed(1)}초 · 정답 구역으로!`); if (rd.pt <= 0) { rd.ph = 'shake'; rd.pt = .9; rd.tiles.forEach(s => { if (s.zone !== rd.cor) s.sh = 1; }); } }
    else if (rd.ph === 'shake') { if (rd.pt <= 0) { rd.ph = 'fall'; rd.pt = 2.3; rd.tiles.forEach(s => { if (s.zone !== rd.cor) { s.off = true; s.vy = 0; } });
        for (const r of field) { if (r.fell || r.gone || r.done) continue; const z = rd.zoneOf(r.x, r.z); if (r.i === 0 && !spectating) { if (z === rd.cor && r.y > -1) right++; else wrongList.push({ q: rd.Q.q, ans: rd.Q.ans, e: rd.Q.e }); } } H.msg(`정답은 ${NUM[rd.cor]} ${rd.Q.ans}! — ${rd.Q.e}`, 0); } }
    else if (rd.ph === 'fall') { if (rd.pt <= 0) { rd.ph = 'rest'; rd.pt = .9; const alive = field.filter(r => !r.fell && !r.gone).length; if (alive <= rd.quota || rd.qn >= 7) { endRound(); return; } } }
    else if (rd.ph === 'rest') { if (rd.pt <= 0) bNext(); }
    for (const s of rd.tiles) { if (s.sh > 0 && !s.off) { s.m.position.y = (s.ya + s.yb) / 2 - .3 + Math.sin(rd.t * 60) * .07; s.m.position.x = (s.x0 + s.x1) / 2 + Math.sin(rd.t * 47) * .05; s.m.position.z = (s.z0 + s.z1) / 2; }
      if (s.off) { s.vy -= 22 * dt; s.m.position.y += s.vy * dt; s.m.rotation.x += dt * 1.3 * (s.zone - 1.5); s.m.rotation.z += dt * .9; if (s.m.position.y < -6) s.m.visible = false; } } }
  /* ── 말(참가자) ── */
  function mkRacer(i) { const g = new T.Group(), yaw = new T.Group(), tilt = new T.Group(), c = chibi(i ? randLook() : look()); tilt.add(c); yaw.add(tilt); g.add(yaw); S.add(g);
    const tag = i ? lab(NAMES[i - 1], 256, 64, 38, 'rgba(255,255,255,.92)', '#33405a') : lab('나', 128, 64, 46, '#ffd23f', '#3a2a00'); tag.scale.set(i ? 2 : 1, .5, 1); tag.position.y = 2.2; g.add(tag);
    let mk = null; if (!i) { mk = new T.Mesh(new T.ConeGeometry(.24, .5, 4), new T.MeshBasicMaterial({ color: '#ffd23f' })); mk.rotation.x = Math.PI; mk.position.y = 2.85; g.add(mk); }
    return { i, g, yaw, tilt, c, mk, name: i ? NAMES[i - 1] : '나', ctrl: { sx: 0, sy: 0 } }; }
  function resetRacer(r, p) { Object.assign(r, { x: p.x, y: p.y, z: p.z, vx: 0, vz: 0, vy: 0, gr: true, down: 0, downD: 1, dive: 0, cd: 0, done: 0, fell: false, gone: false, sink: 0, slow: 0, imm: 0, tsg: -1, best: -p.z, tried: new Set(), pass: new Set(), pickRow: null, cp: { x: p.x, y: p.y, z: p.z }, grab: null, face: Math.PI, leave: 0, ph: rnd(0, 6), stumble: rnd(4, 10) });
    r.g.visible = true; r.g.scale.setScalar(1); r.tilt.rotation.x = 0; r.tilt.position.y = 0; r.yaw.rotation.y = Math.PI; r.g.position.set(p.x, p.y, p.z); }
  function setupBots() { while (R.length < 12) R.push(mkRacer(R.length)); S.remove(R[0].g); R[0] = mkRacer(0); me = R[0];
    R.forEach((r, i) => { if (i) { r.acc = clamp(M.acc + rnd(-.1, .08), .35, .96); r.spd = M.spd * rnd(.87, 1.06); r.skill = clamp(rnd(.3, .75) + (M.acc - .66), .25, .92); } else { r.acc = 1; r.spd = 6.6; r.skill = .9; } }); }
  function place() { const n = field.length; field.forEach((r, i) => { const p = rd.spawn(i, n); resetRacer(r, p); }); R.forEach(r => { if (!field.includes(r)) { r.g.visible = false; r.gone = true; } }); rd.doneCount = 0; rd.quota = QUOTA(); rowShown = null; }
  const QUOTA = () => { const left = plan.length - roundNo; return left === 0 ? 1 : left === 1 ? 5 : 8; };
  /* ── 조작 ── */
  const kd = k => H.keys.has(k);
  function humanWish() { let x = (kd('arrowright') || kd('d') ? 1 : 0) - (kd('arrowleft') || kd('a') ? 1 : 0) + me.ctrl.sx, z = (kd('arrowdown') || kd('s') ? 1 : 0) - (kd('arrowup') || kd('w') ? 1 : 0) + me.ctrl.sy, n = Math.hypot(x, z); if (n > 1) { x /= n; z /= n; } return { wx: x, wz: z, jump: kd('space'), dive: me.wantDive, grab: kd('f') || kd('e') }; }
  function nextRow(r) { return rd.rows.find(w => w.z < r.z - .4); }
  function runGoal(r, dt) { const o = { wx: 0, wz: -1, jump: false, dive: false, grab: false }; if (r.done) return { wx: 0, wz: 0, jump: false, dive: false, grab: false };
    const row = nextRow(r); let tx = 0, tz = r.z - 10;
    if (row) { const d = r.z - row.z; if (d < 15) { if (r.pickRow !== row) { r.pickRow = row; const cand = row.doors.filter(x => !r.tried.has(x)), cor = cand.find(x => x.correct); r.pick = cor && Math.random() < r.acc ? cor : pick(cand); } tx = r.pick.x + Math.sin(r.ph * 3) * .5; tz = row.z - 3; if (Math.abs(r.x - tx) > 1.1 && d < 5) { tz = r.z - .15; } } }
    for (const b of rd.balls) { if (b.z < r.z && r.z - b.z < 10 && Math.abs(b.x - r.x) < 2.8 && r.skill > .3) { tx = r.x + (r.x >= b.x ? 3.2 : -3.2); tz = r.z - 3; } }
    for (const b of rd.bars) { const dx = r.x - b.cx, dz = r.z - b.cz; if (Math.hypot(dx, dz) < 10.5 && r.y < b.y + .5) { if (Math.abs(dz) < 3.2 && Math.random() < dt * 5 * r.skill) o.jump = true; } }
    const dx = tx - r.x, dz = tz - r.z, n = Math.hypot(dx, dz) || 1; o.wx = dx / n; o.wz = dz / n; if (Math.abs(r.x) > 7.8) o.wx -= Math.sign(r.x) * .8;
    if (r.i && !auto) { r.stumble -= dt; if (r.stumble <= 0) { r.stumble = rnd(7, 14); if (Math.random() < .5 * (1.1 - r.skill)) knock(r, rnd(-1, 1), rnd(-1, 0), 2, 1.0, 1); } }
    if (r.cd <= 0) for (const q of field) if (q !== r && !q.gone && !q.done && q.z < r.z && r.z - q.z < 2.6 && Math.abs(q.x - r.x) < .9 && Math.random() < dt * .6) { o.dive = true; break; }
    return o; }
  function bGoal(r, dt) { const o = { wx: 0, wz: 0, jump: false, dive: false, grab: false }; if (rd.ph !== 'ask' && rd.ph !== 'wait') return o; if (rd.ph === 'wait') return o;
    r.react -= dt; const zc = auto && r.i === 0 ? rd.cor : r.bz; if (r.react > 0 && !(auto && r.i === 0)) { r.ph += dt; o.wx = Math.sin(r.ph * 2) * .4; o.wz = Math.cos(r.ph * 1.7) * .4; return o; }
    if (!r.btile || r.btile.off || r.btile.zone !== zc) { const c = rd.tiles.filter(s => !s.off && s.zone === zc); r.btile = pick(c) || rd.tiles[0]; }
    const dx = r.btile.cx - r.x, dz = r.btile.cz - r.z, n = Math.hypot(dx, dz); if (n > .5) { o.wx = dx / n; o.wz = dz / n; } return o; }
  /* ── 한 걸음 ── */
  function phys(r, o, dt) {
    if (r.down > 0) { r.down -= dt; o = { wx: 0, wz: 0, jump: false, dive: false, grab: false }; if (r.down <= 0 && r.dive < 0) r.dive = 0; }
    r.cd -= dt; r.imm -= dt; r.slow -= dt; const sp = r.spd * (r.slow > 0 ? .5 : 1) * (r.grab ? .75 : 1);
    if (o.dive && r.cd <= 0 && r.down <= 0 && r.dive <= 0 && !r.done) { const n = Math.hypot(o.wx, o.wz); r.dd = n > .1 ? { x: o.wx / n, z: o.wz / n } : { x: Math.sin(r.yaw.rotation.y), z: Math.cos(r.yaw.rotation.y) }; r.dive = .42; r.cd = 1.5; r.vy = r.gr ? 2.6 : r.vy; r.gr = false; r.tsg = 1; }
    let tx = o.wx * sp, tz = o.wz * sp; if (r.dive > 0) { r.dive -= dt; tx = r.dd.x * 10.5; tz = r.dd.z * 10.5; if (r.dive <= 0) { r.down = r.downD = .75; r.tsg = 1; } }
    const rate = r.dive > 0 ? 60 : r.gr ? 30 : 8; r.vx += clamp(tx - r.vx, -rate * dt, rate * dt); r.vz += clamp(tz - r.vz, -rate * dt, rate * dt);
    if (o.jump && r.gr && r.down <= 0 && r.dive <= 0 && !r.done) { r.vy = 8.4; r.gr = false; }
    r.x += r.vx * dt; r.z += r.vz * dt; if (!r.fell) wallPush(r);
    if (r.sink > 0) { r.sink -= dt; r.y += (-4.9 - r.y) * Math.min(1, dt * 3) + Math.sin(rd.t * 9) * .02; if (r.sink <= 0 && !r.fell) { Object.assign(r, { x: r.cp.x, y: r.cp.y, z: r.cp.z, vx: 0, vz: 0, vy: 0, gr: true, imm: 1.4, down: 0 }); r.g.scale.set(1, 1, 1); } return; }
    const h = ground(r.x, r.z, r.y);
    if (r.gr && h > -50 && h - r.y < .75 && r.y - h < .55) { r.y = h; r.vy = 0; } else { r.gr = false; r.vy -= 24 * dt; r.y += r.vy * dt; if (h > -50 && r.y <= h && r.vy <= 0) { r.y = h; r.vy = 0; r.gr = true; } }
    if (r.y < -3.4 && !r.fell) { if (rd.id === 'B') { r.fell = true; r.fellAt = gameT; r.sink = 1.2; r.fellQ = rd.qn; const c = rd.zl[rd.cor]; r.fellS = c ? -Math.hypot(r.x - c.position.x, r.z - c.position.z) : 0; if (r === me) H.msg('🫧 젤리 바다로 풍덩! 이번 라운드는 여기까지', 2400); } else { r.sink = 1.0; r.vy = 0; r.vx = r.vz = 0; r.g.scale.set(1.25, .6, 1.25); if (r === me) H.msg('🫧 젤리 바다 — 체크포인트로 돌아가요', 1400); } }
    else if (r.fell && r.sink <= 0) r.g.visible = false;
    if (r.vx * r.vx + r.vz * r.vz > .5 && r.down <= 0) turnChibi(r.yaw, r.dive > 0 ? r.dd.x : r.vx, r.dive > 0 ? r.dd.z : r.vz, dt * 14);
  }
  function wallPush(r) { for (const b of rd.blocks) { if (r.y > b.y1 - .15 || r.y + 1.3 < b.y0) continue; if (b.solid && !b.solid()) continue; const cx = clamp(r.x, b.x0, b.x1), cz = clamp(r.z, b.z0, b.z1); let dx = r.x - cx, dz = r.z - cz, d = Math.hypot(dx, dz), nx, nz; if (d >= RAD) continue;
      if (d > 1e-4) { nx = dx / d; nz = dz / d; r.x = cx + nx * RAD; r.z = cz + nz * RAD; } else { const l = r.x - b.x0, rr = b.x1 - r.x, f = r.z - b.z0, bk = b.z1 - r.z, m = Math.min(l, rr, f, bk); if (m === l) { nx = -1; nz = 0; r.x = b.x0 - RAD; } else if (m === rr) { nx = 1; nz = 0; r.x = b.x1 + RAD; } else if (m === f) { nx = 0; nz = -1; r.z = b.z0 - RAD; } else { nx = 0; nz = 1; r.z = b.z1 + RAD; } }
      const vn = r.vx * nx + r.vz * nz; if (vn < 0) { r.vx -= vn * nx; r.vz -= vn * nz; } if (b.hit) b.hit(r, nx, nz, vn); } }
  function pairs() { const f = field.filter(r => !r.gone && !r.done && !r.fell && r.sink <= 0); for (let i = 0; i < f.length; i++) for (let j = i + 1; j < f.length; j++) { const a = f[i], b = f[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d >= RAD * 2 || Math.abs(a.y - b.y) > 1.1 || d < 1e-4) continue;
      const nx = dx / d, nz = dz / d, ov = (RAD * 2 - d) / 2; a.x -= nx * ov; a.z -= nz * ov; b.x += nx * ov; b.z += nz * ov;
      const bump = (p, q, ux, uz) => { if (p.dive > 0 && q.down <= 0 && q.imm <= 0) { knock(q, ux, uz, 8.5, 1.5, -1); p.slow = .4; if (q === me) H.msg('앗, 밀렸어요! 금방 일어나요', 1300); } };
      bump(a, b, nx, nz); bump(b, a, -nx, -nz); a.vx -= nx * .6; a.vz -= nz * .6; b.vx += nx * .6; b.vz += nz * .6; } }
  function grabStep(r, want, dt) { if (r.grab) { r.grab.t -= dt; const q = r.grab.q; if (!want || r.grab.t <= 0 || q.gone || q.done || Math.hypot(q.x - r.x, q.z - r.z) > 2.4) { r.grab = null; r.gcd = 1.6; return; } q.slow = .25; q.vx += (r.x - q.x) * 2 * dt; q.vz += (r.z - q.z) * 2 * dt; actChibi(r.c, 'swing', .1); return; }
    r.gcd = (r.gcd || 0) - dt; if (!want || r.gcd > 0 || r.down > 0) return; const fx = Math.sin(r.yaw.rotation.y), fz = Math.cos(r.yaw.rotation.y); let best = null, bd = 1.7; for (const q of field) { if (q === r || q.gone || q.done || q.fell) continue; const dx = q.x - r.x, dz = q.z - r.z, d = Math.hypot(dx, dz); if (d < bd && dx * fx + dz * fz > -.2) { bd = d; best = q; } } if (best) r.grab = { q: best, t: 1.6 }; else r.gcd = .4; }
  /* 막대 · 공 · 시소 · 문 */
  function hazards(dt) {
    for (const b of rd.bars) { b.ang += b.om * dt * (rd.live ? 1 : .3); b.g.rotation.y = b.ang; const ux = Math.cos(b.ang), uz = -Math.sin(b.ang);
      for (const r of field) { if (r.gone || r.done || r.fell || r.sink > 0 || r.imm > 0) continue; const dx = r.x - b.cx, dz = r.z - b.cz, al = dx * ux + dz * uz, pp = dx * -uz + dz * ux; if (Math.abs(al) < b.len && Math.abs(pp) < .3 + RAD && r.y < b.y + .75 && r.y > b.y - 1.5) { const vx = al * b.om * uz, vz = al * b.om * -ux, n = Math.hypot(vx, vz); knock(r, n > .2 ? vx : -uz * Math.sign(pp || 1), n > .2 ? vz : ux * Math.sign(pp || 1), 7.5, 1.1, -1); if (r === me) H.msg('막대에 밀렸어요! 뛰어서 넘어 보세요', 1600); } } }
    if (rd.id === 'C') { rd.tilt = .15 * Math.sin(rd.t * 1.15); if (rd.smesh) { rd.smesh.rotation.x = Math.atan(rd.tilt); }
      if (rd.live && (rd.ballT -= dt) <= 0) { rd.ballT = rnd(1.1, 1.9); const rr = 1.5, m = new T.Mesh(new T.SphereGeometry(rr, 20, 14), new T.MeshLambertMaterial({ map: ballTex() })); m.userData.own = 1; m.castShadow = true; rd.g.add(m); rd.balls.push({ m, x: rnd(-7, 7), z: -72, r: rr }); }
      for (let i = rd.balls.length - 1; i >= 0; i--) { const b = rd.balls[i]; b.z += 5.6 * dt; const gy = hTop(b.x, b.z); b.y = (gy > -50 ? gy : b.y || 9) + b.r; b.m.position.set(b.x, b.y, b.z); b.m.rotation.x += 5.6 * dt / b.r;
        if (b.z > -47.5) { rd.g.remove(b.m); b.m.geometry.dispose(); rd.balls.splice(i, 1); continue; }
        for (const r of field) { if (r.gone || r.done || r.fell || r.sink > 0 || r.imm > 0) continue; const dx = r.x - b.x, dz = r.z - b.z; if (Math.hypot(dx, dz) < b.r + RAD && r.y < b.y + .3) { knock(r, dx * .6, .9, 7, 1.1, -1); if (r === me) H.msg('큰 공에 밀렸어요! 옆으로 피해 보세요', 1600); } } } }
    for (const row of rd.rows) for (const d of row.doors) { let near = false; if (d.correct) for (const r of field) if (!r.gone && Math.abs(r.x - d.x) < 2.2 && Math.abs(r.z - row.z) < 1.9) { near = true; break; }
      d.open += ((near ? 1 : 0) - d.open) * Math.min(1, dt * (near ? 9 : .9)); d.mesh.position.y = d.y0 + 3.4 * d.open; d.lb.visible = d.open < .45; d.flash = Math.max(0, d.flash - dt); d.xm.visible = d.flash > 0; d.mesh.position.x = d.x + (d.flash > 0 ? Math.sin(rd.t * 70) * .08 : 0); } }
  let BT = null; const ballTex = () => BT || (BT = tex(T, 256, 128, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : CAND[(i >> 1) % 4]; g.fillRect(i * 32, 0, 32, h); } }));
  /* ── 순위 · 라운드 진행 ── */
  function score(r) { if (rd.id === 'B') return r.fell ? (r.fellQ || 0) * 1000 + (r.fellS || 0) : 1e6 + (r.tie || (r.tie = Math.random())); return r.done ? 1e5 - r.done : r.best + (r.fell ? -1 : 0); }
  function ranking() { return field.filter(r => !r.gone || r.leave > 0 || true).slice().sort((a, b) => score(b) - score(a)); }
  function endRound() { if (mode !== 'run') return; mode = 'between'; btT = 4.2; rd.live = false; const rk = ranking(), q = rd.quota, keep = rk.slice(0, q), out = rk.slice(q); rd.cheer = 1;
    rk.forEach((r, i) => { r.place = i + 1; });
    out.forEach(r => { r.leave = 1.4; r.elim = true; });
    keep.forEach(r => { if (!r.done) r.done = gameT; actChibi(r.c, 'wave', 3); });
    field = keep; const mine = !spectating && !keep.includes(me);
    if (plan.length === roundNo) { rd.winner = rk[0]; }
    H.side(''); H.set('c', `통과 ${keep.length}/${q}`); H.msg(mine ? `😢 아쉬워요! ${me.place}등으로 탈락` : spectating ? `통과 ${keep.length}명!` : (plan.length === roundNo ? (keep[0] === me ? '🏆 우승! 왕관은 내 거예요!' : `🥈 ${me.place}등! 멋진 결승이었어요`) : `🎉 통과! (${me.place}등)`), 0);
    if (mine) { myPlace = me.place; if (!auto) setTimeout(() => showElim(), 2200); else btT = .5; spectating = true; }
    if (plan.length === roundNo && !mine) { myPlace = me.place; } }
  function afterBetween() { if (plan.length === roundNo) return finish(); if (spectating && auto) return finish(); nextRound(); }
  function nextRound() { roundNo++; rowShown = null; H.side(''); const id = plan[roundNo - 1]; BUILD[id](); place(); rd.cheer = 0; mode = 'ready'; const first = field[0];
    camSnap(); H.set('a', `R${roundNo}/${plan.length} ${RNAME[id]}`); H.set('b', ''); H.set('c', `통과 0/${rd.quota}`); H.set('d', '');
    H.msg(`라운드 ${roundNo} · ${RNAME[id]} — ${rd.quota === 1 ? '왕관을 잡는 1명이 우승' : `${field.length}명 중 ${rd.quota}명 통과`}`, 0); void first;
    H.count(() => { mode = 'run'; rd.live = true; rd.t = 0; H.msg(RTIP[id], 2400); }); }
  function begin(mi, forced) { H.hideCards(); if (stopIntro) { stopIntro(); stopIntro = null; } M = MODES[mi]; setupBots(); spectating = false; wrongList = []; right = 0; myPlace = 12; gameT = 0; roundNo = 0; rd = null;
    plan = forced || [...shuf(['A', 'B', 'C']).slice(0, 2), 'D']; field = R.slice(0, 12); if (forced) field = R.slice(0, Math.min(12, forced.length === 1 ? 5 : forced.length === 2 ? 8 : 12)); R.forEach(r => { r.place = 0; r.elim = false; r.tie = 0; }); hideSpec(); nextRound(); }
  function finish() { mode = 'over'; H.msg(''); H.side(''); hideSpec(); const won = myPlace === 1, R0 = rec.get('party'), k = M.id, old = R0[k], best = !old || myPlace < old; if (best) { R0[k] = myPlace; rec.set('party', R0); }
    const stars = won ? 3 : myPlace <= 5 ? 2 : myPlace <= 8 ? 1 : 0, wl = wrongList.slice(0, 4);
    H.end({ head: won ? '🏆 우승! 왕관을 차지했어요' : myPlace <= 5 ? `🥈 결승 진출! ${myPlace}등` : `🎪 ${myPlace}등 · ${roundNo}라운드까지 갔어요`, lines: [`${M.name} · ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} · 맞힌 문제 ${right}개 · 틀린 문제 ${wrongList.length}개`, best ? '🎉 내 최고 순위! (이 기기에만)' : `내 최고 ${old}등`],
      learn: wl.length ? ['다시 보기 — 틀린 문제의 풀이', ...wl.map(w => `${esc(w.q)} → 정답 <b>${esc(w.ans)}</b> · ${esc(w.e)}`)] : ['틀린 문제가 없어요! 빠르게 풀면서도 정확했어요 👏'], again: () => begin(MODES.indexOf(M)), modes: showStart }); }
  /* ── 탈락하면 구경하기 ── */
  const sp = document.createElement('div'); sp.className = 'gcard'; sp.hidden = true; sp.innerHTML = '<div><h2>😢 아쉽게 탈락!</h2><p class="sub"></p><div class="row"><button data-w>👀 구경하기</button><button class="soft" data-r>결과 보기</button></div></div>'; H.root.appendChild(sp);
  const bar = document.createElement('div'); bar.hidden = true; bar.style.cssText = 'position:absolute;left:50%;bottom:14px;transform:translateX(-50%);background:rgba(255,251,242,.95);border-radius:16px;padding:8px 12px;display:flex;gap:8px;align-items:center;pointer-events:auto;font-weight:800;box-shadow:0 6px 18px rgba(0,0,0,.25);max-width:calc(100% - 16px)';
  bar.innerHTML = '<button class="soft" data-p style="height:44px;min-width:44px">◀</button><span data-n style="min-width:96px;text-align:center"></span><button class="soft" data-x style="height:44px;min-width:44px">▶</button><button data-e style="height:44px">결과 보기</button>'; H.root.appendChild(bar);
  function showElim() { if (mode === 'over') return; sp.querySelector('.sub').textContent = `${myPlace}등 · 맞힌 문제 ${right}개. 남은 사람의 경기를 볼 수 있어요.`; sp.hidden = false; }
  function hideSpec() { sp.hidden = true; bar.hidden = true; }
  sp.querySelector('[data-w]').onclick = () => { sp.hidden = true; bar.hidden = false; };
  sp.querySelector('[data-r]').onclick = () => { sp.hidden = true; finishSoon(); };
  bar.querySelector('[data-e]').onclick = () => finishSoon(); bar.querySelector('[data-p]').onclick = () => { specI--; }; bar.querySelector('[data-x]').onclick = () => { specI++; };
  function finishSoon() { hideSpec(); if (mode === 'over') return; finish(); }
  /* ── 카메라 ── */
  function camTarget() { if (!spectating) return me; const f = field.filter(r => !r.gone && !r.fell); if (!f.length) return me; const rk = f.slice().sort((a, b) => score(b) - score(a)); return rk[((specI % rk.length) + rk.length) % rk.length]; }
  function camSnap() { camStep(.016, true); }
  function camStep(dt, snap) { if (!rd) return; const t = camTarget(), asp = innerWidth / innerHeight, k = asp < 1 ? 1.55 : 1; let px, py, pz, lx, ly, lz;
    if (rd.cam === 'board') { px = 0; py = 18 * k; pz = 15 * k; lx = 0; ly = -1; lz = 1; } else { const hs = rd.id === 'D' ? 1.15 : 1; px = t.x * .45; py = t.y + 5.8 * k * hs; pz = t.z + 10 * k * hs; lx = t.x * .45; ly = t.y + 1.2; lz = t.z - 6.5; }
    cam.position.lerp(V.set(px, py, pz), snap ? 1 : Math.min(1, dt * 4)); camLook.lerp(new T.Vector3(lx, ly, lz), snap ? 1 : Math.min(1, dt * 5)); cam.lookAt(camLook); W.follow({ x: t.x, z: t.z }); }
  /* ── 매 틀 ── */
  function updateRacerVisual(r, dt, t) {
    r.g.position.set(r.x, r.y, r.z); if (r.mk) { r.mk.position.y = 2.85 + Math.sin(t * 5) * .12; r.mk.rotation.y = t * 3; }
    let amt = 0; if (r.down > 0) { const u = 1 - r.down / r.downD; amt = u < .2 ? u / .2 : u > .72 ? (1 - u) / .28 : 1; } else if (r.dive > 0) amt = 1;
    r.tilt.rotation.x += (r.tsg * 1.4 * amt - r.tilt.rotation.x) * Math.min(1, dt * 16); r.tilt.position.y = .32 * Math.abs(amt) * (r.tilt.rotation.x ? 1 : 0);
    if (r.down > 0 && r.tsg < 0) r.tilt.rotation.z = Math.sin((1 - r.down / r.downD) * 6) * .25 * amt; else r.tilt.rotation.z *= .8;
    if (r.leave > 0) { r.leave -= dt; r.g.scale.setScalar(Math.max(.01, r.leave / 1.4)); r.yaw.rotation.y += dt * 9; if (r.leave <= 0) { r.gone = true; r.g.visible = false; } }
    const spd = Math.hypot(r.vx, r.vz); animChibi(r.c, dt, r.down > 0 || r.dive > 0 ? 0 : clamp(spd / 5.2, 0, 1.4), !r.gr && r.sink <= 0, !!r.done || (mode === 'between' && !r.elim)); }
  function step(dt) {
    if (!rd) return; rd.t += dt; const t = rd.t, run = mode === 'run';
    if (run) gameT += dt;
    if (mode === 'between') { btT -= dt; if (btT <= 0) { mode = 'x'; afterBetween(); return; } }
    for (const r of field) { if (r.gone && r.leave <= 0) continue;
      let o = { wx: 0, wz: 0, jump: false, dive: false, grab: false };
      if (run && !r.fell && r.leave <= 0) { if (r === me && !auto && !spectating) { o = humanWish(); me.wantDive = false; } else o = rd.id === 'B' ? bGoal(r, dt) : runGoal(r, dt); if (r.done) o = { wx: 0, wz: 0, jump: Math.sin(t * 5 + r.ph) > .9, dive: false, grab: false }; }
      if (run) grabStep(r, o.grab, dt); phys(r, o, dt); }
    if (run) pairs();
    for (const r of R) if (!r.gone || r.leave > 0) { updateRacerVisual(r, dt, t); }
    hazards(dt); rd.anim.forEach(f => f(t)); crowdAnim(t); sea.material.map.offset.set(t * .006, t * .004); sea.position.y = -4.4 + Math.sin(t * 1.6) * .08;
    if (rd.id === 'B') bUpdate(dt);
    if (run && rd.id !== 'B') { /* 지나간 문 · 체크포인트 · 결승 */
      for (const r of field) { if (r.gone || r.done || r.fell) continue; r.best = Math.max(r.best, -r.z);
        for (const row of rd.rows) if (!r.pass.has(row.id) && r.z < row.z - .9 && r.y > row.base - 1) { r.pass.add(row.id); r.cp = { x: clamp(r.x, -6, 6), y: ground(r.x, r.z, r.y + .5), z: row.z - 2.6 }; if (r === me && !row.hitMe && !spectating) { right++; H.msg('✅ 정답 문 통과!', 900); } }
        const fin = rd.id === 'D' ? (Math.hypot(r.x, r.z + 99) < 1.7 && r.y > 11.4) : r.z < rd.finishZ;
        if (fin) { r.done = gameT; rd.doneCount++; if (r === me) H.msg(rd.id === 'D' ? '👑 왕관을 잡았어요!' : '🎉 결승선 통과! 다른 친구들을 기다려요', 2200); } }
      if (rd.doneCount >= rd.quota || gameT > rd.time || field.every(r => r.done || r.gone)) endRound();
      else { const nx = !spectating ? nextRow(me) : null; if (nx !== rowShown) { rowShown = nx; if (nx && !me.done) H.side('<b>❓ 문제</b><br>' + esc(nx.q)); else H.side(''); } } }
    if (rd.id === 'B' && run) H.set('b', `문제 ${rd.qn}/7`);
    else if (run) H.set('b', `⏱ ${Math.max(0, rd.time - gameT).toFixed(0)}초`);
    if (rd.id !== 'B' && run) H.set('c', `통과 ${rd.doneCount}/${rd.quota}`); else if (rd.id === 'B' && run && rd.ph !== 'ask') H.set('c', `남은 ${field.filter(r => !r.fell && !r.gone).length}명 · 통과 ${rd.quota}명`);
    if (!spectating && me) { const rk = ranking(), ix = rk.indexOf(me); H.set('d', ix >= 0 ? `내 순위 ${ix + 1}/${rk.length}` : ''); } else { const t2 = camTarget(); H.set('d', `👀 ${t2.name}`); bar.querySelector('[data-n]').textContent = '👀 ' + t2.name; }
    camStep(dt); }
  /* ── 시작 · 소개 ── */
  function showStart() { mode = 'menu'; const Rr = rec.get('party'); H.start({ sub: '12명이 라운드마다 탈락하며 마지막 1명을 가려요 · 문제를 풀어야 길이 열려요', how: ['<b>방향키/WASD</b>(휴대폰은 왼쪽 막대)로 달리고 <b>스페이스</b>로 뛰어요.', '<b>Shift</b>(또는 [🏊 다이브])로 몸을 던져 앞의 친구를 밀 수 있어요. <b>F</b>(✋)로 가까운 친구를 잠깐 잡아요.', '🚪 정답 문 달리기 · 🟦 사라지는 바닥 · 🌀 회전 막대 언덕 중 두 라운드, 마지막은 👑 왕관 탑!', '12명 → 8명 → 5명 → 우승 1명. 넘어져도 괜찮아요 — 금방 일어나요.'],
    modes: MODES.map((m, i) => ({ name: m.name + (Rr[m.id] ? ` · 내 최고 ${Rr[m.id]}등` : ''), tip: m.tip, go: () => begin(i) })), intro: cb => intro(cb) }); }
  function intro(cb) { mode = 'intro'; showcase(); stopIntro = flyover(T, cam, H, [
    { from: [10, 7, 14], to: [-8, 5, 6], look: [0, 1, -8], t: 2.8, cap: '퀴즈 파티 쇼에 어서 와요! 12명이 겨뤄요' },
    { from: [-9, 4, -6], to: [8, 3.5, -22], look: [0, 1.5, -26], t: 3, cap: '문제를 읽고 정답 문으로! 오답 문은 단단한 벽이에요' },
    { from: [12, 12, -30], to: [-10, 14, -58], look: [0, 0, -50], t: 3, cap: '12 → 8 → 5 → 마지막 1명이 왕관을 차지해요' }], () => { stopIntro = null; camLook.set(0, 1, -8); cb(); }); }
  function showcase() { buildA(); rd.cheer = 1; M = M || MODES[0]; setupBots(); field = R.slice(); place(); field.forEach(r => { r.g.visible = true; r.gone = false; }); }
  const G = {
    S, cam, H,
    enter() { H.show(true); H.clearPad(); mkStick(); const b1 = H.btn('r', '⤴<br>뛰기', 'space', { big: 1 }), b2 = H.btn('r', '🏊<br>다이브', 'shift', { tap: () => { me && (me.wantDive = true); } }), b3 = H.btn('r', '✋<br>잡기', 'f');
      for (const b of [b1, b2, b3]) { b.style.minWidth = b === b1 ? '78px' : '60px'; b.style.height = b === b1 ? '78px' : '60px'; b.style.fontSize = '13px'; b.style.padding = '0'; }
      H.onKey = k => { if (k === 'shift' && me) me.wantDive = true; };
      showcase(); cam.position.set(10, 7, 14); camLook.set(0, 1, -8); cam.lookAt(camLook); showStart(); },
    exit() { if (stopIntro) stopIntro(); stopIntro = null; hideSpec(); H.hideCards(); H.msg(''); H.show(false); mode = 'idle'; auto = false; },
    tick(dt) { if (!rd || mode === 'idle') return; const n = auto ? 4 : 1; if (mode === 'menu' || mode === 'intro') { step0(dt); return; } for (let i = 0; i < n; i++) { step(dt); if (mode === 'over') break; } },
    test: { mode: () => mode, auto: () => { auto = true; if (mode === 'menu' || mode === 'intro') begin(0); }, begin, st: () => ({ rd, field, plan, roundNo, gameT, wrongList, right, myPlace }), me: () => me, M: () => M, endRound, skip: () => { if (mode === 'run') endRound(); } },
  };
  function step0(dt) { rd.t += dt; rd.anim.forEach(f => f(rd.t)); crowdAnim(rd.t); sea.material.map.offset.set(rd.t * .006, rd.t * .004); for (const r of R) if (!r.gone) updateRacerVisual(r, dt, rd.t); }
  /* 휴대폰 왼쪽 막대 */
  function mkStick() { const l = H.root.querySelector('.pad .l'); if (!l || !(matchMedia('(pointer:coarse)').matches || innerWidth < 760)) return; const s = document.createElement('div'); s.style.cssText = 'width:104px;height:104px;border-radius:52px;background:rgba(255,255,255,.55);border:3px solid rgba(255,255,255,.9);position:relative;touch-action:none;pointer-events:auto;box-shadow:0 4px 12px rgba(0,0,0,.2)';
    const k = document.createElement('div'); k.style.cssText = 'position:absolute;left:30px;top:30px;width:44px;height:44px;border-radius:22px;background:#2f8ae0;box-shadow:0 3px 8px rgba(0,0,0,.3)'; s.appendChild(k); l.appendChild(s);
    const mv = e => { const b = s.getBoundingClientRect(); let x = (e.clientX - b.left - 52) / 40, y = (e.clientY - b.top - 52) / 40, n = Math.hypot(x, y); if (n > 1) { x /= n; y /= n; } if (me) { me.ctrl.sx = Math.abs(x) < .15 ? 0 : x; me.ctrl.sy = Math.abs(y) < .15 ? 0 : y; } k.style.left = 30 + x * 28 + 'px'; k.style.top = 30 + y * 28 + 'px'; }, up = () => { if (me) me.ctrl.sx = me.ctrl.sy = 0; k.style.left = k.style.top = '30px'; };
    s.addEventListener('pointerdown', e => { s.setPointerCapture(e.pointerId); mv(e); }); s.addEventListener('pointermove', e => { if (e.buttons || e.pressure) mv(e); }); s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up); }
  return G;
}
