/* 정보관 · 로봇 공장 탈출 (3D) — 2022 개정 정보 [알고리즘과 프로그래밍] 순차 · 반복 · 조건
   - 옛 games/info-robot 의 판(8단계) · 명령 블록(앞으로 · 왼쪽 돌기 · 오른쪽 돌기 · 반복 n번 { } · 만약 앞이 벽이면 오른쪽으로) · 펼치기(flat) · 모의 실행(simulate) · 별 기준(블록 수)을 그대로 쓴다.
   - 3D 공장 바닥(칸 격자: 상자 벽 · 배터리 · 깃발) 앞에서 내 캐릭터가 블록 줄을 짜고 [▶ 실행]하면 로봇이 한 칸씩 움직인다. 옆 라인에서는 로봇 코더가 자기 판을 풀어 먼저 도착하면 이긴다.
   - 모드: 순차(1 · 5단계) · 반복(3 · 5 · 4단계) · 조건(7 · 8단계). 블록이 적을수록 ★(par 이하 ★★★, par+3 이하 ★★, 그 밖 ★).
   - 로봇 코더의 속도: 블록 수 × 3.2초 + 8초 동안 짜고, 그다음 한 칸 0.3초로 실행(놀이용 값). 모형의 한계: 로봇은 격자 위만 움직이는 단순 모형. */
import { hud, stage, label, rec, flyover, tex } from './kit.js';
const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]], ICON = { F: '⬆ 앞으로', L: '↺ 왼쪽 돌기', R: '↻ 오른쪽 돌기', END: '}' }, C = 1.4;
export const LV = [
  { m: ['S...G'], d: 1, par: 2, tip: '반복을 쓰면 "앞으로"를 여러 번 쓰지 않아도 돼요.' },
  { m: ['S..', '#.#', '#.G'], d: 1, par: 6, tip: '돌기는 제자리에서 방향만 바꿔요.' },
  { m: ['SB.B.B.G'], d: 1, par: 2, tip: '같은 일을 되풀이 — 반복 7번 { 앞으로 }' },
  { m: ['S.B#', '##.#', '#B.#', '#.##', '#..G'], d: 1, par: 9, tip: '계단 모양: 같은 동작 묶음이 되풀이돼요.' },
  { m: ['S...', '###.', 'G...'], d: 1, par: 8, tip: '같은 "앞으로"가 이어지면 반복으로 묶어요.' },
  { m: ['S..B', '#..#', 'B..#', '#..G'], d: 1, par: 19, tip: '배터리를 모두 모아야 깃발이 열려요. 오른쪽으로 두 번 돌면 뒤돌기!' },
  { m: ['S..B', '###.', 'G.B.'], d: 1, par: 3, tip: '조건 블록: 반복 { 만약 앞이 벽이면 오른쪽 · 앞으로 } — 앞이 벽일 때만 돌아요.' },
  { m: ['S.....', '#####.', 'G.B...'], d: 1, par: 5, tip: '반복 안에 "만약 앞이 벽이면" — 벽을 따라 저절로 꺾여요.' },
];
/* 로봇 코더가 쓰는 프로그램(검증됨: 모두 simulate 로 성공) — F L R W(=만약 앞이 벽이면) REPn END */
export const SOL = ['REP4 F END', 'F R F F L F', 'REP7 F END', 'REP2 F END R REP2 F END R F L REP2 F END L REP2 F END', 'REP3 F END R REP2 F END R REP3 F END',
  'REP3 F END R R REP2 F END L REP2 F END R F R R REP2 F END R F L F', 'REP8 W F END', 'REP12 W F END']
  .map(s => s.split(' ').map(t => t === 'F' || t === 'L' || t === 'R' || t === 'END' ? { op: t } : t === 'W' ? { op: 'IFW' } : { op: 'REP', n: +t.slice(3) }));
export const MODES = [
  { name: '🧱 순차', tip: '명령을 차례대로 · 2단계', lv: [1, 5] },
  { name: '🔁 반복', tip: '같은 일은 반복 블록으로 · 3단계', lv: [2, 4, 3] },
  { name: '❓ 조건', tip: '만약 앞이 벽이면 · 2단계', lv: [6, 7] },
];
/* ── 옛 게임의 규칙 그대로 ── */
export function parse(m) { const o = { w: m[0].length, h: m.length, wall: new Set(), bat: new Set(), goal: null, s: null }; m.forEach((r, y) => [...r].forEach((c, x) => { const q = y * 100 + x; if (c === '#') o.wall.add(q); if (c === 'B') o.bat.add(q); if (c === 'G') o.goal = q; if (c === 'S') o.s = [x, y]; })); return o; }
export function flat(P, from = 0, to = P.length) { const out = []; for (let i = from; i < to; i++) { const p = P[i]; if (p.op === 'END') continue;
    if (p.op === 'REP') { let dep = 1, j = i + 1; for (; j < to; j++) { if (P[j].op === 'REP') dep++; if (P[j].op === 'END' && !--dep) break; } const body = flat(P, i + 1, j); for (let r = 0; r < p.n; r++) out.push(...body); i = j; }
    else out.push({ op: p.op, src: i }); } return out; }
export function simulate(P, L) { const M = parse(L.m); let [x, y] = M.s, d = L.d; const got = new Set(), steps = [], free = (a, b) => a >= 0 && b >= 0 && a < M.w && b < M.h && !M.wall.has(b * 100 + a);
  for (const s of flat(P).slice(0, 400)) { if (s.op === 'L') d = (d + 3) % 4; else if (s.op === 'R') d = (d + 1) % 4; else if (s.op === 'IFW') { const [dx, dy] = DIR[d]; if (!free(x + dx, y + dy)) d = (d + 1) % 4; }
    else { const [dx, dy] = DIR[d]; if (!free(x + dx, y + dy)) { steps.push({ x, y, d, src: s.src, bump: true }); return { steps, ok: false, why: '벽에 부딪혔어요', M, got }; } x += dx; y += dy; if (M.bat.has(y * 100 + x)) got.add(y * 100 + x); }
    steps.push({ x, y, d, src: s.src, got: new Set(got) }); }
  const ok = y * 100 + x === M.goal && got.size === M.bat.size; return { steps, ok, why: ok ? '' : y * 100 + x === M.goal ? `🔋 ${M.bat.size - got.size}개를 아직 못 모았어요` : '깃발에 닿지 못했어요', M, got }; }
const nBlocks = P => P.filter(p => p.op !== 'END').length, starsOf = (n, par) => n <= par ? 3 : n <= par + 3 ? 2 : 1;
const STEP = .3;

export function create(ctx) {
  const { T, chibi, look, randLook, animChibi } = ctx;
  const W = stage(T, { sky: ['#162234', '#3a4c66'], ground: '#46546a', fog: [34, 110], sun: 1.9 }), { S, cam, add, lam } = W;
  const H = hud({ title: '🤖 로봇 공장 탈출', exit: () => ctx.exit() });
  const rnd = (a, b) => a + Math.random() * (b - a);
  /* ── 재질(그림) ── */
  const tileTex = tex(T, 128, 128, (g, w, h) => { g.fillStyle = '#5d6e86'; g.fillRect(0, 0, w, h); g.fillStyle = '#6f829c'; g.fillRect(6, 6, w - 12, h - 12); g.fillStyle = '#7a8ea9'; g.fillRect(10, 10, w - 20, 4); g.fillStyle = '#4a5970'; g.fillRect(10, h - 14, w - 20, 4);
    g.fillStyle = '#3a4659'; for (const [x, y] of [[16, 16], [w - 16, 16], [16, h - 16], [w - 16, h - 16]]) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } g.strokeStyle = 'rgba(30,40,60,.25)'; g.lineWidth = 2; for (let i = 24; i < w - 20; i += 18) { g.beginPath(); g.moveTo(i, 28); g.lineTo(i, h - 28); g.stroke(); } });
  const crateTex = tex(T, 128, 128, (g, w, h) => { g.fillStyle = '#b97a34'; g.fillRect(0, 0, w, h); g.fillStyle = '#a56a2a'; for (let y = 0; y < h; y += 32) g.fillRect(0, y + 28, w, 4); g.strokeStyle = '#6a4218'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
    g.lineWidth = 6; g.beginPath(); g.moveTo(8, 8); g.lineTo(w - 8, h - 8); g.moveTo(w - 8, 8); g.lineTo(8, h - 8); g.stroke(); g.fillStyle = '#ffcf3a'; g.fillRect(0, 0, w, 14); g.fillStyle = '#222'; for (let x = -10; x < w; x += 26) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 13, 0); g.lineTo(x + 3, 14); g.lineTo(x - 10, 14); g.fill(); } });
  const flagTex = tex(T, 128, 80, (g, w, h) => { for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#ffffff' : '#1d2a3a'; g.fillRect(x * 16, y * 16, 16, 16); } });
  const beltTex = tex(T, 64, 64, (g, w, h) => { g.fillStyle = '#2b3340'; g.fillRect(0, 0, w, h); g.fillStyle = '#3c4757'; for (let y = 0; y < h; y += 16) g.fillRect(0, y, w, 8); g.fillStyle = '#ffcf3a'; g.fillRect(0, 0, 5, h); g.fillRect(w - 5, 0, 5, h); });
  beltTex.wrapS = beltTex.wrapT = T.RepeatWrapping; beltTex.repeat.set(1, 20);
  const wallTex = tex(T, 256, 128, (g, w, h) => { g.fillStyle = '#4a5a74'; g.fillRect(0, 0, w, h); g.fillStyle = '#3e4c64'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 4, h); g.fillStyle = '#ffd877'; for (let x = 16; x < w; x += 64) g.fillRect(x, 20, 36, 26); g.fillStyle = '#ffe9ac'; for (let x = 16; x < w; x += 64) g.fillRect(x + 3, 23, 30, 8); });
  const mat = (c, o) => new T.MeshPhongMaterial(Object.assign({ color: c, shininess: 40 }, o));
  const tileM = new T.MeshLambertMaterial({ map: tileTex }), crateM = new T.MeshLambertMaterial({ map: crateTex }), flagM = new T.MeshLambertMaterial({ map: flagTex, side: T.DoubleSide });
  const batM = mat('#3ee07a', { emissive: '#1e9a4c', shininess: 90 }), capM = mat('#c9d3de', { shininess: 100 }), darkM = mat('#2a3340'), yellowM = mat('#ffcf3a', { emissive: '#4a3a00' });
  const geo = { tile: new T.BoxGeometry(C * .95, .16, C * .95), crate: new T.BoxGeometry(C * .9, C * .85, C * .9), bat: new T.CylinderGeometry(.2, .2, .5, 16), cap: new T.CylinderGeometry(.09, .09, .12, 10), band: new T.CylinderGeometry(.21, .21, .08, 16), pole: new T.CylinderGeometry(.04, .04, 1.5, 8), ban: new T.PlaneGeometry(.7, .44), pad: new T.CylinderGeometry(.5, .52, .06, 24) };
  /* ── 공장 배경: 바닥 · 뒷벽 · 옆벽 · 기둥 · 조명 · 컨베이어와 상자 ── */
  { const fl = add(new T.BoxGeometry(34, .3, 46), '#566277', 0, -.16, -5, S, false); fl.receiveShadow = true;
    for (let i = 0; i < 9; i++) add(new T.BoxGeometry(34, .02, .18), '#ffcf3a', 0, .0, -26 + i * 6, S, false);
    const back = add(new T.BoxGeometry(34, 12, .6), new T.MeshLambertMaterial({ map: wallTex }), 0, 6, -26.5, S, false); wallTex.wrapS = T.RepeatWrapping; wallTex.repeat.set(2, 1);
    for (const s of [-1, 1]) add(new T.BoxGeometry(.6, 12, 46), '#46566e', s * 17, 6, -5, S, false);
    for (const x of [-12, -4, 4, 12]) { add(new T.BoxGeometry(1, 12, 1), '#3a475c', x, 6, -25.5); add(new T.BoxGeometry(1.4, .5, 1.4), '#ffcf3a', x, .25, -25.5); }
    
    const sign = label(T, [['🏭 로봇 공장', 64, '#7a4a00']], 560, 120, 'rgba(255,207,58,.97)', 1.4); sign.position.set(0, 8.4, -25.8); S.add(sign);
    add(new T.BoxGeometry(34, .5, .5), '#6a7a92', 0, 11, -26.2, S, false); }
  const belts = [], boxes = [];
  for (const s of [-1, 1]) { const belt = add(new T.BoxGeometry(1.8, .5, 46), new T.MeshLambertMaterial({ map: beltTex.clone() }), s * 10.2, .25, -5, S, false); belt.material.map.needsUpdate = true; belt.material.map.wrapS = belt.material.map.wrapT = T.RepeatWrapping; belt.material.map.repeat.set(1, 20); belts.push(belt);
    for (const e of [-1, 1]) add(new T.BoxGeometry(.18, .7, 46), '#ffcf3a', s * 10.2 + e * .95, .35, -5, S, false);
    for (let i = 0; i < 5; i++) { const b = add(new T.BoxGeometry(1.1, .9, 1.1 + (i % 2) * .4), i % 2 ? '#d9a35a' : '#c8924a', s * 10.2, .95, -26 + i * 9 + (s > 0 ? 3 : 0)); b.userData.dir = -s; boxes.push(b); add(new T.BoxGeometry(1.12, .12, .3), '#a07a3a', 0, .2, 0, b); } }
  for (let i = 0; i < 4; i++) { const r = new T.Group(); r.position.set(i < 2 ? -14 : 14, 0, -6 - (i % 2) * 8); S.add(r); for (let y = 0; y < 3; y++) { add(new T.BoxGeometry(2, .12, 3.4), '#7a8aa4', 0, .7 + y * 1.4, 0, r); for (let k = 0; k < 2; k++) add(new T.BoxGeometry(.9, .8, .9), ['#d9a35a', '#5aa7d9', '#e2503a'][(i + y + k) % 3], -.5 + k, 1.15 + y * 1.4, 0, r); } for (const x of [-1, 1]) for (const z of [-1.6, 1.6]) add(new T.BoxGeometry(.1, 4.4, .1), '#4a5870', x, 2.2, z, r); }
  /* ── 로봇(정면 = −z) ── */
  function robot(col, big) { const g = new T.Group(), m = new T.Group(); g.add(m); const body = mat(col, { shininess: 80 }), light = mat('#e9f2ff', { shininess: 90 });
    for (const s of [-1, 1]) { add(new T.BoxGeometry(.16, .22, .84), darkM, s * .34, .11, 0, m); for (const z of [-.28, 0, .28]) { const w = add(new T.CylinderGeometry(.11, .11, .2, 10), '#8a97a8', s * .34, .12, z, m); w.rotation.z = Math.PI / 2; } add(new T.SphereGeometry(.1, 10, 8), darkM, s * .4, .5, 0, m); const ar = add(new T.BoxGeometry(.1, .3, .12), body, s * .43, .38, -.05, m); ar.rotation.z = s * .15; }
    add(new T.BoxGeometry(.62, .36, .7), body, 0, .4, 0, m); add(new T.BoxGeometry(.5, .2, .06), light, 0, .42, -.36, m); for (const s of [-1, 1]) add(new T.SphereGeometry(.035, 8, 6), new T.MeshBasicMaterial({ color: '#7dffb0' }), s * .13, .42, -.4, m);
    add(new T.BoxGeometry(.52, .34, .46), light, 0, .78, 0, m); add(new T.BoxGeometry(.42, .15, .06), '#0e1624', 0, .8, -.24, m);
    const eyeM = new T.MeshBasicMaterial({ color: '#7dffb0' }); for (const s of [-1, 1]) add(new T.BoxGeometry(.09, .07, .02), eyeM, s * .1, .8, -.275, m);
    add(new T.CylinderGeometry(.015, .015, .26, 6), '#8a97a8', 0, 1.06, 0, m); const bulbM = new T.MeshBasicMaterial({ color: '#7dffb0' }), bulb = new T.Mesh(new T.SphereGeometry(.065, 10, 8), bulbM); bulb.position.y = 1.2; m.add(bulb);
    g.userData = { m, bulbM, eyeM }; if (big) g.scale.setScalar(1.5); S.add(g); return g; }
  /* ── 칸 판(내 판 · 로봇 코더 판) ── */
  function buildBoard(lv, zSouth) { const M = parse(lv.m), g = new T.Group(); S.add(g); const bw = M.w * C, bh = M.h * C;
    const slab = add(new T.BoxGeometry(bw + .6, .22, bh + .6), '#2a3340', 0, .02, zSouth - bh / 2, g); slab.receiveShadow = true;
    for (const [w, d, x, z] of [[bw + .6, .14, 0, zSouth + .3 - .07], [bw + .6, .14, 0, zSouth - bh - .3 + .07], [.14, bh + .6, -bw / 2 - .3 + .07, zSouth - bh / 2], [.14, bh + .6, bw / 2 + .3 - .07, zSouth - bh / 2]]) add(new T.BoxGeometry(w, .08, d), yellowM, x, .15, z, g, false);
    const pos = (x, y) => new T.Vector3((x - (M.w - 1) / 2) * C, .1, zSouth - C / 2 - (M.h - 1 - y) * C), bats = new Map(); let flag = null;
    for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) { const q = y * 100 + x, p = pos(x, y); const t = add(geo.tile, tileM, p.x, .2, p.z, g); t.castShadow = false;
      if (M.wall.has(q)) add(geo.crate, crateM, p.x, .2 + .08 + C * .85 / 2, p.z, g);
      if (M.bat.has(q)) { const b = new T.Group(); b.position.set(p.x, .6, p.z); g.add(b); add(geo.bat, batM, 0, 0, 0, b); add(geo.cap, capM, 0, .31, 0, b); add(geo.band, capM, 0, -.12, 0, b); add(geo.band, capM, 0, .1, 0, b); bats.set(q, b); }
      if (q === M.goal) { const pad = add(geo.pad, mat('#e2503a', { emissive: '#7a1a10' }), p.x, .3, p.z, g, false), pole = add(geo.pole, capM, p.x + .3, 1.05, p.z, g), ban = add(geo.ban, flagM, p.x + .66, 1.55, p.z, g, false); flag = { pad, ban }; }
      if (x === M.s[0] && y === M.s[1]) { const r = add(new T.CylinderGeometry(.52, .52, .05, 24), mat('#4ab8ff', { emissive: '#144a7a' }), p.x, .3, p.z, g, false); } }
    return { g, M, pos, bats, flag, zSouth }; }
  const setFlag = (b, open) => { if (!b.flag) return; b.flag.pad.material.color.set(open ? '#3ee07a' : '#e2503a'); b.flag.pad.material.emissive.set(open ? '#1a7a3a' : '#7a1a10'); };
  /* ── 콘솔 · 사람 · 로봇 코더 ── */
  function consoleDesk(x, z, rotY) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; S.add(g); add(new T.BoxGeometry(1.8, .8, .8), '#5a6a82', 0, .4, 0, g); const sc = add(new T.BoxGeometry(1.4, .06, .8), '#3a4a60', 0, .86, 0, g); const scr = add(new T.PlaneGeometry(1.3, .7), new T.MeshBasicMaterial({ map: tex(T, 128, 64, (c, w, h) => { c.fillStyle = '#0e1a2b'; c.fillRect(0, 0, w, h); c.fillStyle = '#7dffb0'; for (let i = 0; i < 5; i++) c.fillRect(10 + (i % 2) * 14, 8 + i * 11, 40 + i * 12, 5); }) }), 0, 1.33, .2, g, false); scr.rotation.x = -.3; add(new T.BoxGeometry(1.4, .9, .06), '#2a3340', 0, 1.3, .13, g).rotation.x = -.3; return g; }
  const myC = chibi(look()); S.add(myC); const botCoder = robot('#e08a3a', true), deskMe = consoleDesk(-7.6, 0, 0), deskBot = consoleDesk(-7.6, 0, 0);
  botCoder.visible = false; const botTag = label(T, [['로봇 코더', 38]], 260, 70, 'rgba(255,251,242,.92)', .55); S.add(botTag);
  /* ── 상태 ── */
  const Z_ME = 6.2, Z_BOT = -3.2;
  let cxs = -7, mi = 0, si = 0, prog = [], mode = 'idle', boards = null, my = null, bot = null, st = null, stopIntro = null, selN = 4, doneT = 0, failT = 0, last = null, panelOn = false;
  const root = document.createElement('div'); root.id = 'irpanel'; root.hidden = true;
  const style = document.createElement('style'); style.textContent = `#irpanel{position:fixed;left:0;right:0;bottom:0;z-index:7;background:rgba(14,26,43,.94);color:#e8f2ff;padding:8px 10px calc(8px + env(safe-area-inset-bottom));display:grid;gap:6px;font:14px system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;border-top:2px solid #4ab8ff}#irpanel[hidden]{display:none}
#irpanel .pal,#irpanel .prog,#irpanel .acts{display:flex;gap:5px;flex-wrap:wrap;align-items:center;justify-content:center}#irpanel button{font:inherit;border:0;border-radius:10px;min-height:38px;padding:0 10px;background:#24405f;color:#e8f2ff;font-weight:800;cursor:pointer}
#irpanel button.go{background:linear-gradient(#7dffb0,#2ab878);color:#06231a;min-width:92px}#irpanel button.ct{background:#8a4a1a}#irpanel button.cd{background:#6a3a9a}#irpanel select{font:inherit;border-radius:6px;border:0;background:#0a1422;color:#e8f2ff;padding:2px}
#irpanel .prog{min-height:38px;background:#0a1422;border-radius:10px;padding:4px 6px;justify-content:flex-start}#irpanel .ch{padding:3px 8px;border-radius:8px;background:#1c3352;font-weight:700;cursor:pointer;white-space:nowrap}#irpanel .ch.hot{outline:2px solid #7dffb0}#irpanel .ch.ct{background:#6a3a14}#irpanel .ch.cd{background:#4a2a6a}#irpanel .ch.end{background:#2a3a52;color:#8fa8c8}#irpanel .mut{color:#8fa8c8;font-weight:500}
@media(max-width:560px){#irpanel{padding:6px 6px calc(6px + env(safe-area-inset-bottom));font-size:13px}#irpanel button{min-height:36px;padding:0 7px}}`;
  document.head.appendChild(style);
  root.innerHTML = `<div class="pal"><button data-op="F">⬆ 앞으로</button><button data-op="L">↺ 왼쪽 돌기</button><button data-op="R">↻ 오른쪽 돌기</button><button class="ct" data-op="REP">🔁 반복 <select aria-label="반복 횟수">${[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => `<option${n === 4 ? ' selected' : ''}>${n}</option>`).join('')}</select> 번 {</button><button class="cd" data-op="IFW">❓ 만약 앞이 벽이면 오른쪽 돌기</button><button class="ct" data-op="END">} 묶음 끝</button></div>
<div class="prog" aria-label="내 프로그램 (블록을 누르면 지워져요)"></div><div class="acts"><button class="go" data-a="run">▶ 실행</button><button data-a="undo">↶ 한 칸 지우기</button><button data-a="clr">모두 지우기</button><span class="mut" data-cnt></span></div>`;
  document.body.appendChild(root); const q = s => root.querySelector(s), sel = q('select');
  function list() { let dep = 0; q('.prog').innerHTML = prog.length ? prog.map((p, i) => { if (p.op === 'END') dep = Math.max(0, dep - 1); const cl = p.op === 'REP' || p.op === 'END' ? ' ct' : p.op === 'IFW' ? ' cd' : '', s = `<span class="ch${cl}${p.op === 'END' ? ' end' : ''}" data-i="${i}" style="margin-left:${dep * 10}px">${p.op === 'REP' ? `🔁 ${p.n}번 {` : p.op === 'IFW' ? '❓ 앞이 벽이면 ↻' : ICON[p.op]}</span>`; if (p.op === 'REP') dep++; return s; }).join('') : '<span class="mut">위 블록을 눌러 프로그램을 만들어요</span>';
    const n = nBlocks(prog), par = LV[curLv()].par; q('[data-cnt]').textContent = `블록 ${n}개 · ★★★ = ${par}개 이하`; H.set('c', `블록 ${n}개`); }
  const curLv = () => MODES[mi].lv[si];
  const add1 = (op) => { if (mode !== 'build') return; prog.push(op === 'REP' ? { op, n: +sel.value } : { op }); list(); };
  root.addEventListener('click', e => { const b = e.target.closest('button[data-op]'); if (b && e.target.tagName !== 'SELECT') return add1(b.dataset.op); const a = e.target.closest('button[data-a]'); if (a && mode === 'build') { if (a.dataset.a === 'run') runMine(); else if (a.dataset.a === 'undo') { prog.pop(); list(); } else { prog = []; list(); } return; }
    const c = e.target.closest('.ch'); if (c && mode === 'build') { prog.splice(+c.dataset.i, 1); list(); } });
  H.onKey = k => { if (mode !== 'build') return; if (k === 'arrowup' || k === 'w') add1('F'); else if (k === 'arrowleft' || k === 'a') add1('L'); else if (k === 'arrowright' || k === 'd') add1('R'); else if (k === 'r') add1('REP'); else if (k === 'i') add1('IFW'); else if (k === 'e') add1('END'); else if (k === 'backspace') { prog.pop(); list(); } else if (k === 'enter') runMine(); };
  if (innerWidth < 560) H.root.querySelector('.side').style.top = '128px';
  const showPanel = on => { root.hidden = !on; };
  /* ── 한 칸씩 실행(로봇 하나) ── */
  function newRun(rb, b, P, L) { const r = simulate(P, L), p0 = b.pos(b.M.s[0], b.M.s[1]); return { rb, b, r, i: 0, tt: 0, fa: -L.d * Math.PI / 2, ang: -L.d * Math.PI / 2, from: p0.clone(), to: p0.clone(), fin: false, ok: false }; }
  function resetRobot(rb, b, L) { const p = b.pos(b.M.s[0], b.M.s[1]); rb.position.copy(p); rb.position.y = .3; rb.rotation.y = -L.d * Math.PI / 2; for (const [, m] of b.bats) m.visible = true; setFlag(b, b.M.bat.size === 0); rb.userData.bulbM.color.set('#7dffb0'); }
  function stepRun(R, dt, onHot) { if (R.fin) return; const s = R.r.steps[R.i]; if (!s) { R.fin = true; return; } if (R.tt === 0) { R.from.copy(R.rb.position); R.fa = R.rb.rotation.y; const tp = R.b.pos(s.x, s.y); R.to.copy(tp); let ta = -s.d * Math.PI / 2, da = ((ta - R.fa + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; R.ta = R.fa + da; if (onHot) onHot(s.src); }
    R.tt += dt; const k = Math.min(1, R.tt / STEP), e = k * k * (3 - 2 * k); R.rb.position.lerpVectors(R.from, R.to, e); R.rb.position.y = .3; R.rb.rotation.y = R.fa + (R.ta - R.fa) * e; const u = R.rb.userData.m;
    if (s.bump) { R.rb.position.addScaledVector(new T.Vector3(Math.sin(R.ta) * -1, 0, Math.cos(R.ta) * -1), Math.sin(k * Math.PI) * .25); R.rb.userData.bulbM.color.set('#ff5a4a'); }
    u.position.y = Math.sin(k * Math.PI) * .06;
    if (k >= 1) { if (s.got) for (const [qq, m] of R.b.bats) m.visible = !s.got.has(qq); R.i++; R.tt = 0; if (s.bump) { R.fin = true; R.ok = false; return; } if (R.i >= R.r.steps.length) { R.fin = true; R.ok = R.r.ok; } else if (s.got && R.b.bats.size && s.got.size === R.b.bats.size) setFlag(R.b, true); if (s.got && s.got.size === R.b.bats.size) setFlag(R.b, true); } }
  /* ── 단계 ── */
  function setupStage(lvIdx) { const L = LV[lvIdx]; if (boards) { S.remove(boards.me.g); S.remove(boards.bot.g); } boards = { me: buildBoard(L, Z_ME), bot: buildBoard(L, Z_BOT) };
    if (my) S.remove(my); if (bot) S.remove(bot); my = robot('#4a9fe8'); bot = robot('#e08a3a'); resetRobot(my, boards.me, L); resetRobot(bot, boards.bot, L); my.visible = bot.visible = true;
    cxs = -(boards.me.M.w * C / 2 + 1.9); myC.scale.setScalar(1.35); myC.position.set(cxs, .85, Z_ME - 1.4); myC.rotation.y = Math.PI / 2; deskMe.position.set(cxs, 0, Z_ME + .6); deskMe.rotation.y = 0; botCoder.visible = true; botCoder.position.set(cxs, 0, Z_BOT - 1.4); botCoder.rotation.y = -Math.PI / 2; deskBot.position.set(cxs, 0, Z_BOT + .6); botTag.position.set(cxs, 3.1, Z_BOT - 1.4); botTag.visible = true; }
  const camFor = () => { const a = cam.aspect || 1.5, Wn = Math.max(a < 1 ? 5.2 : 8, -cxs + 1.6), d = Math.max(Wn / (.52 * a), 15), lk = new T.Vector3(0, 0, a < 1 ? 4.6 : 3.4); return { p: lk.clone().add(new T.Vector3(0, .78, .62).multiplyScalar(d)), l: lk }; };
  function showStart() { mode = 'menu'; showPanel(false); H.side(''); const R = rec.get('info-robot'); H.start({ sub: '명령 블록으로 로봇을 짜 <b>🔋를 모두 모으고 🏁에 닿게</b> 해요 · 옆 라인의 로봇 코더와 겨뤄요',
    how: ['아래 <b>블록</b>을 눌러 프로그램을 쌓아요 (키보드: <b>↑ 앞으로 · ← 왼쪽 · → 오른쪽 · R 반복 · I 조건 · E 묶음 끝 · Enter 실행</b>).', '<b>[▶ 실행]</b>을 누르면 로봇이 블록을 위에서부터 한 칸씩 해요. 벽에 부딪히면 다시 고쳐요.', '블록이 <b>적을수록 ★</b> — 같은 일을 되풀이할 땐 🔁 반복을, 벽에 닿을 때만 돌 땐 ❓ 조건을 써요.', '로봇 코더보다 먼저 도착하면 그 단계는 내가 이긴 거예요!'],
    modes: MODES.map((m, i) => ({ name: m.name + (R['m' + i] ? ` · 내 최고 ${R['m' + i]}초` : ''), tip: m.tip, go: () => begin(i) })), intro: cb => intro(cb) }); }
  function intro(cb) { mode = 'intro'; showPanel(false); setupStage(MODES[mi].lv[0]); stopIntro = flyover(T, cam, H, [
    { from: [12, 10, 20], to: [-6, 8, 17], look: [0, 0, 2], t: 3, cap: '로봇 공장에 온 걸 환영해요! 명령 블록으로 로봇을 움직여요' },
    { from: [9, 6, 2], to: [-3, 7, -2], look: [0, 0, -3], t: 3, cap: '옆 라인에서는 로봇 코더가 자기 판을 풀어요' },
    { from: [2, 5, 14], to: [-2, 4, 9], look: [0, 0, 5], t: 2.8, cap: '🔋를 모두 모으고 🏁에 닿게! 블록은 적을수록 ★' }], () => { stopIntro = null; cb(); }); }
  function begin(i) { mi = i; si = 0; st = { t: 0, tot: [], wins: 0 }; nextStage(); }
  function nextStage() { const li = curLv(), L = LV[li]; prog = []; setupStage(li); mode = 'ready'; showPanel(false); list(); H.set('a', `⏱ ${st.t.toFixed(0)}초`); H.set('b', `${si + 1}/${MODES[mi].lv.length}단계`); H.set('d', '🤖 코딩 중…');
    H.side(`<b>${si + 1}단계</b> · 🔋 ${boards.me.M.bat.size}개를 모으고 🏁<br>★★★ = 블록 ${L.par}개 이하<br><small>${L.tip}</small>`);
    const sol = SOL[li], sn = nBlocks(sol), think = 8 + 3.2 * sn; st.stage = { t: 0, think, sn, runner: null, botDone: 0, myDone: 0, solR: simulate(sol, L), failN: 0 }; st.stage.runner = null;
    H.count(() => { mode = 'build'; showPanel(true); list(); }); }
  function runMine() { if (mode !== 'build') return; if (!prog.length) return H.msg('블록을 먼저 쌓아요', 1500); const L = LV[curLv()]; resetRobot(my, boards.me, L); st.run = newRun(my, boards.me, prog, L); mode = 'exec'; showPanel(true); H.msg(''); }
  function hot(src) { root.querySelectorAll('.ch').forEach(e => e.classList.toggle('hot', +e.dataset.i === src)); }
  function stageDone(r) { const L = LV[curLv()], n = nBlocks(prog), stars = starsOf(n, L.par), first = !st.stage.botDone || st.t < st.stage.botDone; st.tot.push({ stars, n, first }); if (first) st.wins++; mode = 'cheer'; doneT = 2.4; ctx.actChibi(myC, 'wave', 2.2); showPanel(false); hot(-1);
    H.msg(`🏁 성공! ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} · 블록 ${n}개 (★★★ 기준 ${L.par}개) · ${first ? '로봇 코더보다 먼저!' : '🤖 로봇 코더가 먼저 도착했어요'}`, 2300); }
  function end() { mode = 'over'; showPanel(false); H.side(''); const n = MODES[mi].lv.length, stars = Math.round(st.tot.reduce((a, b) => a + b.stars, 0) / n), R = rec.get('info-robot'), k = 'm' + mi, t = Math.round(st.t), old = R[k], best = !old || t < old; if (best) { R[k] = t; rec.set('info-robot', R); }
    const win = st.wins * 2 > n || (st.wins * 2 === n && st.t > 0 && st.tot.every(x => x.first)), mp = st.tot.map((x, i) => `${i + 1}단계 ${'★'.repeat(x.stars)}${'☆'.repeat(3 - x.stars)} (블록 ${x.n}개)`).join(' · ');
    H.end({ head: st.wins * 2 >= n ? '🏆 로봇 공장 탈출 성공!' : '🏁 탈출 성공 — 로봇 코더가 한 발 빨랐어요', lines: [`${t}초 · ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} · 로봇 코더보다 먼저 ${st.wins}/${n}단계`, mp, best ? '🎉 내 최고 기록! (이 기기에만)' : `내 최고 ${old}초`],
      learn: ['<b>순차</b>: 명령은 쓴 차례대로 하나씩 실행돼요', '<b>반복</b>: 같은 일을 되풀이할 때 반복 블록으로 묶으면 블록이 확 줄어요', '<b>조건</b>: "만약 앞이 벽이면" 처럼 상황에 따라 다르게 움직이게 해요', '모형의 한계: 로봇은 격자 칸 위만 움직이는 단순한 모형이에요'], again: () => begin(mi), modes: showStart }); }
  /* ── 틀마다 ── */
  const CV = new T.Vector3(), LK = new T.Vector3(); let ck = null;
  const G = {
    S, cam, H,
    enter() { H.show(true); H.clearPad(); mi = 0; setupStage(MODES[0].lv[0]); cam.position.set(12, 10, 20); cam.lookAt(0, 0, 2); ck = null; showStart(); },
    exit() { if (stopIntro) stopIntro(); H.hideCards(); H.show(false); showPanel(false); mode = 'idle'; },
    tick(dt) { const t = performance.now() / 1000; for (const s of belts) s.material.map.offset.y -= dt * .35; for (const b of boxes) { b.position.z += b.userData.dir * dt * 2; if (b.position.z > 18) b.position.z = -26; if (b.position.z < -26) b.position.z = 18; }
      if (!my) return; if (boards) for (const bd of [boards.me, boards.bot]) for (const [, m] of bd.bats) { m.rotation.y += dt * 2; m.position.y = .62 + Math.sin(t * 2.4 + m.position.x) * .06; } if (boards && boards.me.flag) for (const bd of [boards.me, boards.bot]) if (bd.flag) bd.flag.ban.rotation.y = Math.sin(t * 3) * .25;
      animChibi(myC, dt, 0, false, false); botCoder.userData.m.position.y = Math.sin(t * 3) * .04; botCoder.userData.m.rotation.z = Math.sin(t * 2) * .03;
      if (mode === 'build' || mode === 'exec' || mode === 'fail') { if (mode !== 'fail') { st.t += dt; st.stage.t += dt; } H.set('a', `⏱ ${st.t.toFixed(0)}초`);
        const sg = st.stage, L = LV[curLv()];
        if (!sg.runner && sg.t >= sg.think) sg.runner = newRun(bot, boards.bot, SOL[curLv()], L), H.set('d', '🤖 로봇 실행!');
        else if (!sg.runner) H.set('d', `🤖 블록 ${Math.min(sg.sn, Math.floor(sg.t / sg.think * sg.sn))}/${sg.sn}`);
        if (sg.runner && !sg.runner.fin) { stepRun(sg.runner, dt); if (sg.runner.fin && sg.runner.ok) { sg.botDone = st.t; H.set('d', '🤖 도착!'); } }
        if (mode === 'exec') { stepRun(st.run, dt, hot); if (st.run.fin) { hot(-1); if (st.run.ok) stageDone(st.run.r); else { mode = 'fail'; failT = 1.3; H.msg('😵 ' + st.run.r.why + ' — 프로그램을 고쳐 봐요', 2200); } } }
        else if (mode === 'fail') { failT -= dt; if (failT <= 0) { resetRobot(my, boards.me, L); mode = 'build'; showPanel(true); } } }
      else if (mode === 'cheer') { if (st.stage.runner && !st.stage.runner.fin) stepRun(st.stage.runner, dt); doneT -= dt; if (doneT <= 0) { si++; if (si >= MODES[mi].lv.length) end(); else nextStage(); } }
      /* 카메라 */
      if (mode === 'intro') return; const f = camFor(), lerp = ck ? Math.min(1, dt * 3) : 1; ck = 1; cam.position.lerp(f.p, lerp); LK.lerp(f.l, 1); cam.lookAt(f.l); W.follow({ x: 0, z: 2 }); },
    test: { mode: () => mode === 'menu' ? 'menu' : mode === 'ready' ? 'ready' : mode === 'over' ? 'over' : mode === 'idle' || mode === 'intro' ? 'menu' : 'run', stage: () => si,
      auto() { const bot = setInterval(() => { if (mode === 'over' || mode === 'idle') return clearInterval(bot); if (mode === 'build') { prog = SOL[curLv()].map(p => ({ ...p })); list(); runMine(); } }, 400); } },
  };
  return G;
}
