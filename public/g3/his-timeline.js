/* 역사관 중2 역사② · 연표 점프 다리 (3D) — 한국사 사건의 앞뒤 순서(연표 감각)
   - 강 위에 징검다리 발판이 줄지어 있고, 줄마다 사건 카드가 붙은 발판이 2~3개 나란히 있어요.
     내 캐릭터가 이동(WASD / 방향키) · 점프(스페이스)로 그 줄에서 '가장 먼저 일어난 사건'의 발판을 밟아 차례로 건너요.
     틀린 발판은 물에 살짝 가라앉고(다치는 장면 없음) 물에서는 마지막으로 안전했던 발판으로 되돌아가요 — 그때 그 사건의 연도가 알림으로 떠요.
   - 옆 다리에서 로봇 탐험가가 같은 사건 줄로 경주(생각하는 시간 + 가끔 틀림).
   - 사건 · 연도 · 시대 묶음 · 설명은 옛 게임 public/games/his-timeline 의 자료 그대로(연도를 고치지 않음, 기원전은 음수).
   - 줄에 놓이는 발판의 규칙: 정답 발판 = 그 줄의 사건 가운데 가장 옛날(해가 가장 작음) 것. 나머지는 모두 더 나중 사건(같은 해는 한 줄에 놓지 않음).
   - 모형의 한계: 연표 순서만 다루고(원인 · 결과 · 의미는 학습 정리에서), 사건 설명은 옛 게임의 한 줄 설명. */
import { hud, stage, label, rec, flyover, tex } from './kit.js';
const EV = [
    ['고조선 건국', -2333, 'old', '단군왕검이 세웠다고 전하는 우리 역사의 첫 나라'], ['고구려, 불교 수용과 태학 설립', 372, 'old', '소수림왕이 불교를 받아들이고 태학을 세움'],
    ['광개토 대왕 즉위', 391, 'old', '고구려의 영토를 크게 넓힌 왕이 즉위함'], ['신라, 불교 공인', 527, 'old', '법흥왕 때 이차돈의 순교를 계기로 불교를 공인함'],
    ['살수 대첩', 612, 'old', '을지문덕이 살수에서 수나라 군대를 크게 물리침'], ['백제 멸망', 660, 'old', '나당 연합군의 공격으로 사비성이 함락됨'], ['고구려 멸망', 668, 'old', '나당 연합군의 공격으로 평양성이 함락됨'],
    ['신라의 삼국 통일', 676, 'old', '나당 전쟁에서 이겨 당의 세력을 몰아냄'], ['발해 건국', 698, 'old', '대조영이 고구려 유민과 말갈인을 이끌고 세움'], ['고려 건국', 918, 'old', '왕건이 궁예를 몰아내고 고려를 세움'],
    ['귀주 대첩', 1019, 'old', '강감찬이 귀주에서 거란군을 크게 물리침'], ['무신 정변', 1170, 'old', '무신들이 문신 중심 정치에 반발해 권력을 잡음'], ['몽골의 고려 침입 시작', 1231, 'old', '몽골군이 처음 고려에 쳐들어옴'],
    ['팔만대장경 완성', 1251, 'old', '부처의 힘으로 몽골을 물리치려는 뜻으로 새긴 대장경을 완성함'], ['위화도 회군', 1388, 'old', '이성계가 요동 정벌 중 군대를 돌려 권력을 잡음'],
    ['조선 건국', 1392, 'jo', '이성계가 새 왕조 조선을 세움'], ['훈민정음 반포', 1446, 'jo', '세종이 백성을 위한 글자를 만들어 널리 알림'], ['『경국대전』 완성', 1485, 'jo', '조선의 기본 법전이 완성되어 시행됨'],
    ['임진왜란', 1592, 'jo', '일본이 조선을 침략해 7년 동안 전쟁이 이어짐'], ['대동법 시행', 1608, 'jo', '공납을 토지에 따라 쌀 등으로 내게 한 제도를 경기도부터 시행함'], ['병자호란', 1636, 'jo', '청이 조선에 쳐들어와 인조가 남한산성에서 항전함'],
    ['수원 화성 완공', 1796, 'jo', '정조가 새로운 도시로 계획한 화성을 완성함'], ['흥선 대원군 집권', 1863, 'mod', '고종이 즉위하고 아버지 흥선 대원군이 정치를 이끔'], ['병인양요', 1866, 'mod', '프랑스군이 강화도를 침략함'],
    ['신미양요', 1871, 'mod', '미국군이 강화도를 침략함'], ['강화도 조약', 1876, 'mod', '일본과 맺은 우리나라 최초의 근대적 조약이자 불평등 조약'], ['갑신정변', 1884, 'mod', '김옥균 등 급진 개화파가 일으킨 정변'],
    ['동학 농민 운동', 1894, 'mod', '농민들이 탐관오리와 외세에 맞서 일어남'], ['대한 제국 수립', 1897, 'mod', '고종이 황제로 즉위하고 나라 이름을 대한 제국으로 바꿈'], ['을사늑약', 1905, 'mod', '일본이 강제로 대한 제국의 외교권을 빼앗음'],
    ['국권 피탈', 1910, 'mod', '일본이 대한 제국을 강제로 병합함'], ['3·1 운동', 1919, 'mod', '전국에서 일어난 만세 운동'], ['대한민국 임시 정부 수립', 1919, 'mod', '상하이에서 독립운동을 이끌 임시 정부를 세움'],
    ['청산리 대첩', 1920, 'mod', '김좌진 · 홍범도 등이 이끈 독립군이 일본군을 크게 물리침'], ['8·15 광복', 1945, 'mod', '일제의 식민 지배에서 벗어남'], ['대한민국 정부 수립', 1948, 'mod', '5·10 총선거 뒤 대한민국 정부가 세워짐'],
    ['6·25 전쟁 발발', 1950, 'mod', '북한군의 남침으로 전쟁이 일어남'], ['4·19 혁명', 1960, 'mod', '부정 선거에 맞서 학생과 시민이 일어남'], ['5·18 민주화 운동', 1980, 'mod', '광주에서 시민들이 민주주의를 지키려 일어남'],
    ['6월 민주 항쟁', 1987, 'mod', '대통령 직선제를 이끌어 낸 국민의 항쟁'], ['서울 올림픽 개최', 1988, 'mod', '서울에서 제24회 하계 올림픽이 열림'], ['첫 남북 정상 회담', 2000, 'mod', '남북 정상이 처음으로 만나 6·15 남북 공동 선언을 발표함'],
  ].map(([t, y, e, d], i) => ({ i, t, y, e, d }));
const ERA = { old: '고대~고려', jo: '조선', mod: '근현대' }, yr = y => y < 0 ? `기원전 ${-y}년` : `${y}년`;
const RS = 4.6, LANES = { 2: [-1.9, 1.9], 3: [-3.5, 0, 3.5] }, HW = 1.4, TOPY = .3, BX = { me: 0, bot: -14 };
export const MODES = [
  { name: '🏯 고대 ~ 고려', tip: '고조선에서 위화도 회군까지 — 사건 9개', era: 'old', n: 9, acc: .72, think: [2.6, 3.8], star: [1, 3] },
  { name: '👑 조선', tip: '조선 건국에서 수원 화성까지 — 사건 7개', era: 'jo', n: 7, acc: .78, think: [2.4, 3.4], star: [1, 3] },
  { name: '🚂 근현대', tip: '흥선 대원군 집권에서 남북 정상 회담까지 — 사건 9개', era: 'mod', n: 9, acc: .7, think: [2.4, 3.6], star: [1, 3] },
];
function rnd(a, b) { return a + Math.random() * (b - a); }
const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* 사건 순서 정하기: 시대 묶음에서 n개를 골라 해 순으로 놓고, 줄마다 (정답 + 더 나중 사건 1~2개) */
export function makeRows(era, n) { const pool = EV.filter(e => e.era === era || e.e === era).sort((a, b) => a.y - b.y); let seq;
  if (pool.length <= n) seq = pool; else { const pick = new Set(); for (let i = 0; i < n; i++) pick.add(Math.round(i * (pool.length - 1) / (n - 1))); seq = [...pick].map(i => pool[i]); }
  const rows = []; for (let r = 0; r < seq.length - 1; r++) { const right = seq[r], later = seq.filter((e, s) => s > r && e.y > right.y), dec = shuf(later.slice(0, 4)).slice(0, Math.min(2, later.length)); rows.push({ right, items: shuf([right, ...dec]) }); }
  return { seq, rows, finish: seq[seq.length - 1] }; }

/* 한 줄의 발판 자리 정하기: 정답 발판은 앞 줄 정답 발판에서 점프로 닿을 만큼(옆으로 3.6 m 이내) 가까운 칸에 */
export function layout(rows) { let px = 0; return rows.map(r => { const n = r.items.length, xs = LANES[n], ok = xs.map((x, i) => i).filter(i => Math.abs(xs[i] - px) <= 3.6), li = ok[Math.floor(Math.random() * ok.length)], others = shuf(r.items.filter(e => e !== r.right)), items = []; let o = 0;
  for (let i = 0; i < n; i++) items.push(i === li ? r.right : others[o++]); px = xs[li]; return { right: r.right, items }; }); }

export function create(ctx) {
  const { T, chibi, look, randLook, animChibi, turnChibi, actChibi } = ctx;
  const W = stage(T, { sky: ['#6fb0dc', '#f4ecd6'], ground: null, fog: [50, 160], sun: 2 }), { S, cam, add, lam } = W;
  const H = hud({ title: '🌉 연표 점프 다리', exit: () => ctx.exit() });
  /* ── 강물 ── */
  const rip = tex(T, 256, 256, (g, w, h) => { g.fillStyle = '#4aa2c6'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; for (let i = 0; i < 26; i++) { const x = Math.random() * w, y = Math.random() * h, l = 14 + Math.random() * 26; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 5, x + l, y); g.stroke(); } });
  rip.wrapS = rip.wrapT = T.RepeatWrapping; rip.repeat.set(30, 30);
  const water = new T.Mesh(new T.PlaneGeometry(320, 320), new T.MeshPhongMaterial({ map: rip, color: '#ffffff', transparent: true, opacity: .9, shininess: 70, specular: '#9fd8ee' })); water.rotation.x = -Math.PI / 2; water.position.set(-6, 0, -30); S.add(water);
  const bed = new T.Mesh(new T.PlaneGeometry(320, 320), lam('#2a6a88')); bed.rotation.x = -Math.PI / 2; bed.position.set(-6, -1.2, -30); S.add(bed);
  /* ── 강둑 · 산 · 소나무 ── */
  for (const [x, c] of [[-38, '#86b36a'], [22, '#7fae62']]) { add(new T.BoxGeometry(34, 2.2, 240), c, x, -.1, -40, S, false); add(new T.BoxGeometry(34, .5, 240), '#6a9a52', x, 1.1, -40, S, false); }
  for (let i = 0; i < 16; i++) { const x = (i % 2 ? 1 : -1) * rnd(50, 120) - 6, z = rnd(-150, -20), h = rnd(30, 60); const m = add(new T.ConeGeometry(h * .8, h, 7), new T.MeshLambertMaterial({ color: i % 3 ? '#7f9fa8' : '#6a8a94' }), x, h / 2 - 2, z, S, false); }
  const trunk = new T.CylinderGeometry(.16, .22, 1, 6), leaf = new T.ConeGeometry(1, 2.4, 7), nT = 90, it = new T.InstancedMesh(trunk, lam('#6a4a2a'), nT), il = new T.InstancedMesh(leaf, lam('#3f7a4a'), nT);
  { const M4 = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), SC = new T.Vector3(); for (let i = 0; i < nT; i++) { const side = i % 2 ? 1 : -1, x = side > 0 ? rnd(12, 36) : rnd(-52, -24), z = rnd(-110, 14), s = rnd(1.1, 2.3);
    M4.compose(V.set(x, 1.1 + .5 * s, z), Q, SC.set(s, s, s)); it.setMatrixAt(i, M4); M4.compose(V.set(x, 1.1 + 2.1 * s, z), Q, SC.set(s, s, s)); il.setMatrixAt(i, M4); } for (const m of [it, il]) { m.castShadow = true; S.add(m); } }
  /* ── 연잎 · 연꽃 ── */
  for (let i = 0; i < 40; i++) { const x = rnd(-30, 14), z = rnd(-60, 10); if (Math.abs(x - BX.me) < 5.5 || Math.abs(x - BX.bot) < 5.5) continue; const lp = add(new T.CylinderGeometry(.55, .55, .03, 14), '#3f8a52', x, .03, z, S, false); if (i % 3 === 0) add(new T.SphereGeometry(.2, 10, 8), '#ff9ab8', x, .2, z, S, false); }
  /* ── 글씨 카드 ── */
  function sign(w, h, sc) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    const sp = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); sp.scale.set(w / 100 * sc, h / 100 * sc, 1); sp.renderOrder = 3; sp.userData.key = '';
    sp.set = (lines, bg, bd) => { const k = JSON.stringify([lines, bg, bd]); if (k === sp.userData.key) return; sp.userData.key = k; g.clearRect(0, 0, w, h); g.fillStyle = bg || '#fff6e0'; g.beginPath(); g.roundRect(5, 5, w - 10, h - 10, 22); g.fill(); g.lineWidth = 6; g.strokeStyle = bd || '#9a6a3a'; g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle';
      lines.forEach(([s, sz, col], i) => { g.font = `800 ${sz}px system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif`; g.fillStyle = col || '#3a2414'; g.fillText(s, w / 2, h / (lines.length + 1) * (i + 1)); }); t.needsUpdate = true; }; return sp; }
  const wrap = t => { if (t.length <= 8) return [t]; let k = t.lastIndexOf(' ', Math.ceil(t.length / 2) + 1); if (k < 3) k = Math.ceil(t.length / 2); const a = t.slice(0, k).trim(), b = t.slice(k).trim(); return [a, b]; };
  function cardLines(ev, reveal, col) { const w = wrap(ev.t), sz = Math.max(...w.map(s => s.length)) > 9 ? 40 : 46; const ls = w.map(s => [s, sz]); if (reveal) ls.push([yr(ev.y), 36, col || '#c8401a']); return ls; }
  /* ── 발판 · 다리 ── */
  const plats = [], bridges = {}; const woodA = lam('#b88a54'), woodB = lam('#a0763f'), logM = lam('#6a4a2a'), ropeM = lam('#d8c08a');
  function raft(par, hw, hd) { const g = new T.Group(); par.add(g); for (let i = 0; i < 5; i++) add(new T.BoxGeometry(hw * 2 / 5 - .03, .22, hd * 2), i % 2 ? woodA : woodB, -hw + hw / 5 + i * hw * 2 / 5, .19, 0, g); for (const z of [-hd + .35, hd - .35]) add(new T.CylinderGeometry(.16, .16, hw * 2 + .2, 10), logM, 0, .04, z, g).rotation.z = Math.PI / 2;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { add(new T.CylinderGeometry(.07, .07, .5, 8), '#5a3a22', sx * (hw - .15), .55, sz * (hd - .15), g); } return g; }
  function mkPlat(key, x, z, row, ev, right) { const root = new T.Group(); root.position.set(x, 0, z); S.add(root); raft(root, HW, HW); const p = { key, x, z, hw: HW, hd: HW, y: 0, row, ev, right, root, done: false, sunk: false, card: null };
    if (ev) { const c = sign(430, 170, .52); c.set(cardLines(ev)); c.position.set(0, 1.85, -.95); root.add(c); p.card = c; add(new T.CylinderGeometry(.04, .04, 1.0, 6), "#5a3a22", 0, 1.0, -.95, root); } plats.push(p); (bridges[key].plats = bridges[key].plats || []).push(p); return p; }
  function dock(par, x, z, hw, hd, y = 0) { const g = new T.Group(); g.position.set(x, 0, z); S.add(g); add(new T.BoxGeometry(hw * 2, .7, hd * 2), '#9a9a92', 0, -.05, 0, g); add(new T.BoxGeometry(hw * 2 - .3, .1, hd * 2 - .3), '#c8c0aa', 0, .33, 0, g); return g; }
  function hanok(g, s = 1) { const h = new T.Group(); g.add(h); h.scale.setScalar(s); add(new T.BoxGeometry(4.4, .35, 3.4), '#8a8478', 0, .3, 0, h); for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(new T.CylinderGeometry(.14, .16, 2.6, 10), '#b0322a', sx * 1.8, 1.7, sz * 1.3, h);
    add(new T.BoxGeometry(4.2, .3, .3), '#2f6a5a', 0, 3.0, 1.3, h); add(new T.BoxGeometry(4.2, .3, .3), '#2f6a5a', 0, 3.0, -1.3, h);
    const r = add(new T.ConeGeometry(3.6, 1.5, 4), '#3a3a42', 0, 3.9, 0, h); r.rotation.y = Math.PI / 4; r.scale.set(1.05, 1, .8); add(new T.BoxGeometry(4.2, .2, 3.0), '#5a3a22', 0, 3.1, 0, h); return h; }
  const FL = []; /* 깃발(흔들림) */
  function flag(par, x, y, z, col) { const f = add(new T.PlaneGeometry(1.3, .8), new T.MeshLambertMaterial({ color: col, side: T.DoubleSide }), x + .65, y, z, par, false); add(new T.CylinderGeometry(.05, .05, 3, 6), '#5a3a22', x, y - .8, z, par); FL.push(f); return f; }
  let build = null, me = null, bot = null, st = null, mode = 'idle', mi = 0, stopIntro = null, auto = false, spectators = [];
  const P = { x: 0, y: TOPY, z: 0, vy: 0, on: null, air: 0 }, B = { x: 0, z: 0 };
  const rings = []; for (let i = 0; i < 3; i++) { const r = new T.Mesh(new T.TorusGeometry(.6, .05, 6, 28), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 })); r.rotation.x = Math.PI / 2; S.add(r); rings.push(r); }
  let ringI = 0; const splash = (x, z) => { const r = rings[ringI++ % 3]; r.position.set(x, .05, z); r.userData.t = 0; };
  function clearWorld() { if (build) S.remove(build); plats.length = 0; bridges.me = {}; bridges.bot = {}; FL.length = 0; spectators.forEach(s => S.remove(s)); spectators = []; }
  function makeWorld() { clearWorld(); build = new T.Group(); S.add(build); const rr = MODES[mi], data = makeRows(rr.era, rr.n); st.data = data; const nR = data.rows.length, endZ = -RS * (nR + 1) - 1.5;
    for (const key of ['me', 'bot']) { const bx = BX[key], br = bridges[key]; br.x = bx; br.plats = []; const orderRows = layout(data.rows);
      const d0 = dock(build, bx, 0, 2.6, 2.6); const startP = { key, x: bx, z: 0, hw: 2.6, hd: 2.6, y: 0, row: -1, ev: null, right: false, root: d0, done: true, sunk: false, start: true }; plats.push(startP); br.start = startP; br.rows = [];
      orderRows.forEach((row, r) => { const xs = LANES[row.items.length], list = row.items.map((ev, i) => mkPlat(key, bx + xs[i], -RS * (r + 1), r, ev, ev === row.right)); br.rows.push(list); });
      const fz = endZ - 1.5; const fin = dock(build, bx, fz, 4.2, 3.2); const finP = { key, x: bx, z: fz, hw: 4.2, hd: 3.2, y: 0, row: nR, ev: data.finish, right: true, root: fin, done: false, sunk: false, finish: true }; plats.push(finP); br.fin = finP;
      const hk = hanok(fin, .85); hk.position.set(0, .35, -1.0); flag(fin, -3.4, 3.2, 2.2, '#e0603a'); flag(fin, 3.0, 3.2, 2.2, '#3a86d6'); const fs = sign(560, 200, .62); fs.set([['도착! ' + data.finish.t, 44, '#7a2a1a'], [yr(data.finish.y), 38, '#c8401a']], '#fff0c8'); fs.position.set(0, 5.4, 1.4); fin.add(fs);
      const gate = sign(300, 110, .6); gate.set([['출발', 52, '#3a6a3a']]); gate.position.set(0, 3.4, 0); d0.add(gate); add(new T.CylinderGeometry(.06, .06, 3, 6), '#5a3a22', 0, 1.6, 0, d0); }
    br_names(); for (let i = 0; i < 6; i++) { const c = chibi(randLook()), side = i % 2 ? 1 : -1; c.position.set(BX.me + side * rnd(5, 6.5), .35, -RS * (nR + 1) - 2 - rnd(-2, 2)); c.rotation.y = side > 0 ? -Math.PI / 2 - .4 : Math.PI / 2 + .4; c.scale.setScalar(.95); S.add(c); spectators.push(c); } }
  function br_names() { const t1 = label(T, [['나의 다리', 40, '#c8401a']], 260, 70, 'rgba(255,251,242,.92)', .55); t1.position.set(BX.me, 4.4, 2.4); build.add(t1); const t2 = label(T, [['로봇 탐험가의 다리', 36]], 360, 70, 'rgba(255,251,242,.92)', .55); t2.position.set(BX.bot, 4.4, 2.4); build.add(t2); }
  /* ── 캐릭터 ── */
  const meG = chibi(look()); S.add(meG); me = meG; const botG = chibi({ skin: '#c9d2da', hair: '#4a5a6a', robe: '#c8782a', hairStyle: 'cap', capColor: '#8a5a22', hat: 'field', hatColor: '#b8884a', face: 'smile' }); S.add(botG); bot = botG;
  const botTag = label(T, [['로봇 탐험가', 36]], 320, 64, 'rgba(255,251,242,.9)', .5); botTag.position.set(0, 2.4, 0); botG.add(botTag);
  /* ── 상태 ── */
  const showStart = () => { mode = 'menu'; const R = rec.get('his-timeline'); H.start({ sub: '강 위 발판 가운데 <b>가장 먼저 일어난 사건</b>을 밟아 건너요 · 로봇 탐험가와 경주',
    how: ['<b>WASD / 방향키</b>로 걷고 <b>스페이스</b>(또는 [점프])로 뛰어 발판에서 발판으로 건너요.', '한 줄에 발판이 2~3개 있어요. 카드의 사건 가운데 <b>가장 옛날에 일어난 것</b>이 안전한 발판!', '틀린 발판은 물에 살짝 가라앉아요(다치지 않아요). 물에 닿으면 마지막 안전 발판에서 다시 시작하고, 그 사건이 일어난 해가 알림으로 떠요.', '연표 끝 한옥에 로봇 탐험가보다 먼저 닿으면 이겨요!'],
    modes: MODES.map((m, i) => ({ name: m.name + (R['t' + i] ? ` · 내 최고 ${R['t' + i]}초` : ''), tip: m.tip, go: () => begin(i) })), intro: cb => intro(cb) }); };
  function intro(cb) { mode = 'intro'; if (!build) { st = st || {}; mi = 0; makeWorld(); } const z1 = -RS * 5;
    stopIntro = flyover(T, cam, H, [{ from: [-10, 6, 12], to: [-2, 5, 9], look: [0, 1, -6], t: 2.8, cap: '징검다리를 건너 연표 끝 한옥으로 가요' },
      { from: [-6, 3.4, -RS * 2], to: [4, 3.6, -RS * 3], look: [0, 1.4, -RS * 4], t: 3, cap: '한 줄에 발판이 여러 개 — 가장 먼저 일어난 사건을 밟아요' },
      { from: [8, 5, z1], to: [-1, 4, z1 - 6], look: [-6, 1, z1 - 12], t: 2.8, cap: '옆 다리에서는 로봇 탐험가가 경주해요' }], () => { stopIntro = null; cb(); }); }
  function begin(i) { mi = i; st = { t: 0, row: 0, mistakes: 0, bmistakes: 0, done: 0, wrong: [], cleared: [], over: false, phase: 'ready' }; makeWorld(); H.hideCards(); const b = bridges.me;
    P.x = b.x; P.z = 0; P.y = TOPY; P.vy = 0; P.on = b.start; P.air = 0; me.position.set(P.x, P.y, P.z); me.rotation.y = Math.PI; me.scale.setScalar(1);
    st.safe = b.start; st.bot = { row: -1, state: 'think', t: rnd(1.5, 2.5), cur: bridges.bot.start, hop: null, sink: null }; B.x = BX.bot; B.z = 0; bot.position.set(B.x, TOPY, 0); bot.rotation.y = Math.PI;
    mode = 'ready'; H.set('a', `🧭 0/${st.data.rows.length}줄`); H.set('b', '⏱ 0.0초'); H.set('c', '🤖 0줄'); H.set('d', '💧 0번'); H.side(''); H.count(() => { mode = 'run'; st.phase = 'play'; H.msg('가장 먼저 일어난 사건의 발판을 밟아요!', 1800); }); }
  function finish(win) { mode = 'over'; st.over = true; const mine = st.t, R = rec.get('his-timeline'), k = 't' + mi, old = R[k], best = win && (!old || mine < old); if (best) { R[k] = Math.round(mine * 10) / 10; rec.set('his-timeline', R); }
    const stars = !win ? 1 : st.mistakes <= 1 ? 3 : 2, seq = st.data.seq; if (win) { actChibi(me, 'wave', 3); spectators.forEach(s => actChibi(s, 'wave', 3)); }
    const wr = st.wrong.slice(0, 3).map(e => `‘${e.t}’(${yr(e.y)}) — ${e.d}`);
    H.end({ head: win ? '🏆 먼저 연표 끝에 닿았어요!' : '🤖 로봇 탐험가가 먼저 닿았어요', lines: [`${mine.toFixed(1)}초 · 물에 ${st.mistakes}번 · ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}`, best ? '🎉 내 최고 기록! (이 기기에만)' : old ? `내 최고 ${old}초` : '', wr.length ? '<b>틀렸던 사건 다시 보기</b><br>' + wr.join('<br>') : '한 번도 물에 빠지지 않았어요!'],
      learn: ['오늘 만든 연표: ' + seq.map(e => `${e.t}(${yr(e.y)})`).join(' → '), '연표에서는 해가 작을수록 먼저 일어난 일이에요(기원전은 숫자가 클수록 더 옛날).', '사건의 앞뒤를 알면 원인과 결과를 이어서 생각할 수 있어요.', '모형의 한계: 사건 설명은 한 줄 요약이에요 · 자세한 내용은 교과서에서'],
      again: () => begin(mi), modes: showStart }); }
  function stepOn(p) { if (p.start || p.done || p.row < st.row && !p.finish) return; if (p.row !== st.row) return;
    if (p.finish) { p.done = true; st.cleared.push(p.ev); finish(!st.bot.won); return; }
    if (p.right) { p.done = true; st.row++; st.safe = p; st.cleared.push(p.ev); p.card.set(cardLines(p.ev, true, '#2f9a5a'), '#e4f6d8', '#2f9a5a'); H.msg('✔ 맞아요! ' + yr(p.ev.y), 1100); actChibi(me, 'wave', .8); }
    else { p.sunk = true; p.sinkT = 0; st.mistakes++; st.wrong.push(p.ev); st.lock = 1.9; const right = st.data.rows[p.row].right; p.card.set(cardLines(p.ev, true, '#d9472b'), '#fde2dc', '#d9472b');
      H.msg(`✘ ‘${p.ev.t}’은(는) ${yr(p.ev.y)} — 이 줄에서 가장 먼저 일어난 일은 ‘${right.t}’(${yr(right.y)})예요`, 2600); splash(p.x, p.z); } }
  function wet() { st.lock = 1.5; st.wetP = true; H.msg('💧 물에 닿았어요! 마지막 안전 발판으로 돌아가요', 1500); splash(P.x, P.z); st.mistakes++; }
  const inp = () => { const k = H.keys, L = k.has('arrowleft') || k.has('a'), Rr = k.has('arrowright') || k.has('d'), U = k.has('arrowup') || k.has('w'), D = k.has('arrowdown') || k.has('s'); return { x: (Rr ? 1 : 0) - (L ? 1 : 0), z: (D ? 1 : 0) - (U ? 1 : 0), jump: k.has('space') }; };
  function autoInp() { const cur = P.on, row = st.data.rows[st.row] ? bridges.me.rows[st.row] : null, tgt = row ? row.find(p => p.right) : bridges.me.fin; if (!tgt) return { x: 0, z: 0, jump: false }; let x = 0, z = 0, jump = false; const dx = tgt.x - P.x;
    if (Math.abs(dx) > .35) x = Math.sign(dx); if (P.y > TOPY + .05 || !cur) { z = P.z > tgt.z + .25 ? -1 : 0; x = Math.abs(dx) > .3 ? Math.sign(dx) : 0; return { x, z, jump }; }
    const blocked = Math.abs(dx) > .35 && Math.abs(P.x - cur.x) >= cur.hw - .5 && Math.sign(dx) === Math.sign(P.x - cur.x); if (blocked) x = 0;
    if (Math.abs(dx) <= .6 || blocked) { z = -1; if (P.z <= cur.z - cur.hd + .45 && tgt.z < cur.z - 1) jump = true; } return { x, z, jump }; }
  function simPlayer(dt) { const i = auto ? autoInp() : inp(); if (st.lock > 0) { st.lock -= dt; if (st.lock <= 0) { st.lock = 0; const s = st.safe; P.x = s.x; P.z = s.z; P.y = TOPY; P.vy = 0; P.on = s; plats.forEach(p => { if (p.sunk) { p.sunk = false; } }); st.wetP = false; me.scale.setScalar(1); } else { if (!st.wetP && P.on) { P.y = P.on.y + TOPY; } return; } }
    const sp = 5.8, len = Math.hypot(i.x, i.z) || 1; if (i.x || i.z) { P.x += i.x / len * sp * dt; P.z += i.z / len * sp * dt; turnChibi(me, i.x, i.z, dt * 12); }
    const prev = P.y; P.vy -= 18 * dt; P.y += P.vy * dt; let on = null; for (const p of plats) { if (p.key !== 'me') continue; if (Math.abs(P.x - p.x) <= p.hw + .12 && Math.abs(P.z - p.z) <= p.hd + .12) { const top = p.y + TOPY; if (P.vy <= 0 && prev >= top - .3 && P.y <= top) { on = p; P.y = top; P.vy = 0; break; } if (P.vy <= 0 && Math.abs(P.y - top) < .02) { on = p; break; } } }
    if (on) { P.air = 0; if (i.jump) { P.vy = 6.6; on = null; } } else P.air += dt; const was = P.on; P.on = on;
    if (on && was !== on) stepOn(on); if (!on && P.y < -1.1 && !st.lock) wet(); }
  function simBot(dt) { const b = st.bot, br = bridges.bot, rr = MODES[mi]; if (b.won) return; b.t -= dt;
    if (b.state === 'think' && b.t <= 0) { const nxt = br.rows[b.row + 1]; if (!nxt) { b.hop = { from: b.cur, to: br.fin, t: 0, ok: true }; } else { const right = nxt.find(p => p.right), others = nxt.filter(p => !p.right && !p.tried), okP = Math.random() < rr.acc || !others.length; const to = okP ? right : others[Math.floor(Math.random() * others.length)]; b.hop = { from: b.cur, to, t: 0, ok: okP }; } b.state = 'hop'; actChibi(bot, 'place', .3); }
    else if (b.state === 'hop') { const h = b.hop; h.t += dt / .75; const k = Math.min(1, h.t); B.x = h.from.x + (h.to.x - h.from.x) * k; B.z = h.from.z + (h.to.z - h.from.z) * k; b.y = TOPY + Math.sin(k * Math.PI) * 1.1; turnChibi(bot, h.to.x - h.from.x, h.to.z - h.from.z, dt * 12);
      if (k >= 1) { if (h.to.finish) { b.won = true; b.state = 'done'; if (!st.over) finish(false); return; } if (h.ok) { b.cur = h.to; b.row = h.to.row; b.state = 'think'; b.t = rnd(rr.think[0], rr.think[1]); b.y = TOPY; } else { h.to.tried = true; h.to.sunk = true; h.to.sinkT = 0; b.state = 'sink'; b.t = 1.6; st.bmistakes++; splash(h.to.x, h.to.z); } } }
    else if (b.state === 'sink') { b.y = b.hop.to.y + TOPY; if (b.t <= 0) { b.hop.to.sunk = false; B.x = b.cur.x; B.z = b.cur.z; b.y = TOPY; b.state = 'think'; b.t = rnd(1.2, 2); } } }
  function platAnim(dt) { for (const p of plats) { if (!p.root) continue; const target = p.sunk ? -.55 : 0; p.y += (target - p.y) * Math.min(1, dt * (p.sunk ? 2.6 : 3)); p.root.position.y = p.y; p.root.rotation.z = p.sunk ? Math.sin(performance.now() / 90) * .03 : 0; } }
  const CV = new T.Vector3(), LK = new T.Vector3();
  const G = {
    S, cam, H,
    enter() { H.show(true); H.clearPad(); H.btn('l', '◀', 'arrowleft'); H.btn('l', '▶', 'arrowright'); H.btn('r', '앞<br>▲', 'arrowup'); H.btn('r', '점프', 'space', { big: 1 }); st = { t: 0 }; mi = 0; makeWorld(); cam.position.set(-10, 6, 12); cam.lookAt(0, 1, -6); showStart(); },
    exit() { if (stopIntro) stopIntro(); H.hideCards(); H.show(false); H.msg(''); mode = 'idle'; },
    tick(dt) { const t = performance.now() / 1000; rip.offset.y += dt * .03; rip.offset.x += dt * .01; FL.forEach((f, i) => { f.rotation.y = Math.sin(t * 3 + i) * .35; });
      for (const r of rings) { if (r.userData.t === undefined) continue; r.userData.t += dt; const k = r.userData.t / 1.1; r.material.opacity = Math.max(0, .8 * (1 - k)); r.scale.setScalar(1 + k * 2.4); if (k > 1) r.userData.t = undefined; }
      spectators.forEach(s => animChibi(s, dt, 0, false)); platAnim(dt);
      if (mode === 'run' && st.phase === 'play') { const n = auto ? 6 : 1; for (let q = 0; q < n && mode === 'run'; q++) { const d = auto ? .05 : dt; st.t += d; simPlayer(d); simBot(d); } if (mode !== 'run') { return; }
        H.set('a', `🧭 ${st.row}/${st.data.rows.length}줄`); H.set('b', `⏱ ${st.t.toFixed(1)}초`); H.set('c', `🤖 ${Math.max(0, st.bot.row + 1)}줄`); H.set('d', `💧 ${st.mistakes}번`);
        H.side(`<b>지나온 연표</b><br>${st.cleared.slice(-4).map(e => `${yr(e.y)} · ${e.t}`).join('<br>') || '아직 없어요'}<br><small>이 줄에서 가장 먼저 일어난 사건을 밟아요</small>`); if (st.t > 170 && !st.over) finish(false); }
      if (me && P && st && st.phase) { me.position.set(P.x, P.y, P.z); const moving = mode === 'run' && P.on && (inp().x || inp().z) || auto && mode === 'run'; animChibi(me, dt, moving ? 1.1 : 0, P.air > .05 && !st.wetP); }
      if (bot && st && st.bot) { bot.position.set(B.x, st.bot.y || TOPY, B.z); animChibi(bot, dt, st.bot.state === 'hop' ? 1.1 : 0, st.bot.state === 'hop'); }
      if (mode === 'intro' || mode === 'menu') return;
      const asp = cam.aspect || 1.5, k = 1 + Math.max(0, 1.3 - asp) * 1.1, cx = asp > 1.2 ? -6 : P.x * .6 - 1; CV.set(cx + 1.5, 4.6 * k, P.z + 9.5 * k); cam.position.lerp(CV, Math.min(1, dt * 4)); LK.set(cx + .6, 1.2, P.z - 6); cam.lookAt(LK); W.follow(P); },
    test: { st: () => st, P: () => ({ ...P, on: P.on && [P.on.row, P.on.x, P.on.z] }), mode: () => mode, begin, auto: () => { auto = true; } },
  };
  return G;
}
