/* 사회관 일반사회 · 붕어빵 장터 타이쿤 (3D) — 2022 개정 [9사(일사)09-02] 수요 법칙 · 공급 법칙과 시장 가격 결정, [9사(일사)09-03] 수요 · 공급 변화 요인과 가격 변동
   - 내 캐릭터가 붕어빵 가게 사장. 값(↑/↓ 50원씩)과 굽는 양(←/→ 2개씩)을 실시간으로 정해 하루(18초) 장사. 옆 가게 로봇 상인과 며칠 동안 이익 대결.
   - 모형(옛 게임 public/games/soc-market 그대로, 한 장터 기준 1분 = 1초):
       수요량 D = 40 − 0.02 × 값 + dD(손님 변화), 공급량 S = 0.02 × 값 + dS(재료값 · 가게 수 변화)  — 값이 오르면 D 는 줄고 S 는 늘어요.
       팔린 빵 = min(D, 구운 양), 구운 양은 S(이 값에서 가게가 만들 수 있는 양)를 넘지 못해요. D > 구운 양이면 손님 줄이 길고(초과 수요), 구운 양 > D 이면 빵이 남아요(초과 공급).
       이익 = 판 돈 − 남은 빵 재료비(개당 400원). 균형 가격 = D = S 인 값 → 줄도 남는 빵도 없는 곳(균형 보너스).
   - 사건(옛 DAYS 그대로): 한파(dD +10) · 재료값 상승(dS −10) · 가게 증가(dS +10) · 시험 기간 손님 감소(dD −10) · 한파 + 재료값 상승.
   - 모형의 한계: 수요 · 공급 곡선을 곧은 선으로 둔 단순 모형이고 요인도 훨씬 많아요. 값은 놀이용 값. 로봇 상인은 2초마다 줄과 빵 상황을 보고 50원씩 따라 움직여요. */
import { hud, stage, label, rec, flyover, tex } from './kit.js';
const DAY = 18, PMIN = 300, PMAX = 2000, COST = 400, BONUS = 100000, HOLD = 2.5;
export const DAYS = [
  { i: '🥶', t: '한파! 갑자기 추워졌어요', s: '따뜻한 간식을 찾는 손님이 늘었어요.', dD: 10, dS: 0, why: '수요 증가 → 같은 값에서 사려는 양이 늘어 균형 가격이 올라요' },
  { i: '🌾', t: '밀가루 · 팥 값이 올랐어요', s: '붕어빵 하나를 만드는 비용(생산비)이 커졌어요.', dD: 0, dS: -10, why: '공급 감소 → 같은 값에서 팔려는 양이 줄어 균형 가격이 올라요' },
  { i: '🏪', t: '장터에 붕어빵 가게가 새로 생겼어요', s: '파는 가게(공급자) 수가 늘었어요.', dD: 0, dS: 10, why: '공급 증가 → 같은 값에서 팔려는 양이 늘어 균형 가격이 내려가요' },
  { i: '📚', t: '시험 기간이라 장터 손님이 줄었어요', s: '사러 오는 사람(소비자) 수가 줄었어요.', dD: -10, dS: 0, why: '수요 감소 → 같은 값에서 사려는 양이 줄어 균형 가격이 내려가요' },
  { i: '❄️', t: '한파 + 재료값 상승이 함께 왔어요', s: '사려는 사람은 늘고, 만드는 비용은 커졌어요.', dD: 10, dS: -10, why: '수요 증가 + 공급 감소 → 두 변화 모두 균형 가격을 올려요(크게 오름)' },
];
const PLAIN = { i: '🐟', t: '평일 장 — 보통 날', s: '오늘은 특별한 일이 없어요. 값과 굽는 양을 움직여 줄과 남는 빵을 살펴봐요.', dD: 0, dS: 0, why: '변화 없음 — 사려는 양 = 팔려는 양인 값이 균형 가격(1,000원)' };
export const MODES = [
  { name: '🐟 평일 장', tip: '사건 없는 보통 날 3일 — 균형 가격을 찾는 연습', days: [PLAIN, PLAIN, PLAIN], star: 0 },
  { name: '🎏 축제 장', tip: '날씨 · 재료값 사건 5일 — 사건마다 균형 가격이 어떻게 달라지는지 찾아요', days: DAYS, star: 1 },
];
export const qd = (P, d) => Math.max(0, 40 - .02 * P + d.dD), qs = (P, d) => Math.max(0, .02 * P + d.dS);
export const eq = d => { const P = Math.max(PMIN, Math.min(PMAX, (40 + d.dD - d.dS) / .04)); return { P, Q: .02 * P + d.dS }; };
const won = n => Math.round(n).toLocaleString() + '원', man = n => Math.round(n / 10000).toLocaleString() + '만원';
const SX = -3.6, RX = 4.4, slotOf = (side, k) => side < 0 ? [SX + .1 - .62 * k, 2.4 + .5 * k] : [RX - .1 + .62 * k, 2.4 + .5 * k];
function rnd(a, b) { return a + Math.random() * (b - a); }

export function create(ctx) {
  const { T, chibi, look, randLook, animChibi, turnChibi, actChibi } = ctx;
  const W = stage(T, { sky: ['#3b3a78', '#f6c08c'], ground: null, fog: [38, 110], sun: 1.5 }), { S, cam, add, lam } = W;
  const H = hud({ title: '🐟 붕어빵 장터 타이쿤', exit: () => ctx.exit() });
  const deco = new T.Group(); S.add(deco);
  /* ── 바닥(돌길) ── */
  const cob = tex(T, 256, 256, (g, w, h) => { g.fillStyle = '#b79c78'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const o = y % 2 ? 16 : 0, c = 150 + ((x * 7 + y * 13) % 5) * 9; g.fillStyle = `rgb(${c + 25},${c},${c - 30})`; g.beginPath(); g.roundRect(x * 32 + o + 1.5, y * 32 + 1.5, 29, 29, 6); g.fill(); } });
  cob.wrapS = cob.wrapT = T.RepeatWrapping; cob.repeat.set(16, 10);
  { const gr = new T.Mesh(new T.PlaneGeometry(64, 40), new T.MeshLambertMaterial({ map: cob })); gr.rotation.x = -Math.PI / 2; gr.position.set(0, 0, 4); gr.receiveShadow = true; S.add(gr); }
  { const far = new T.Mesh(new T.PlaneGeometry(900, 900), lam('#8a7458')); far.rotation.x = -Math.PI / 2; far.position.y = -.02; S.add(far); }
  /* ── 뒤쪽 건물 · 창문 · 지붕 ── */
  const pal = ['#d98a6a', '#e0b070', '#9ab8a0', '#c88aa0', '#8aa6d0', '#e6c890'];
  for (let i = -6; i <= 6; i++) { const w = 5.2, h = rnd(5, 9.5), x = i * 5.6, b = add(new T.BoxGeometry(w, h, 4), pal[(i + 12) % pal.length], x, h / 2, -7.2, deco);
    add(new T.ConeGeometry(w * .78, 1.8, 4), '#8a4a3a', x, h + .9, -7.2, deco).rotation.y = Math.PI / 4;
    for (let r = 0; r < Math.floor(h / 2.6); r++) for (let c = -1; c <= 1; c++) { const wn = add(new T.PlaneGeometry(.8, 1.1), new T.MeshBasicMaterial({ color: Math.random() < .75 ? '#ffd98a' : '#4a4a6a' }), x + c * 1.4, 2.2 + r * 2.4, -5.18, deco, false); }
    add(new T.BoxGeometry(1.5, 2.2, .1), '#6a4a2a', x, 1.1, -5.15, deco, false); }
  /* ── 등불 줄 · 가로등 · 상자 ── */
  const lanM = ['#ff7a5a', '#ffd25a', '#ff9ad0', '#8ad0ff'].map(c => new T.MeshBasicMaterial({ color: c }));
  for (let x = -16; x <= 16; x += .9) { const u = (((x + 16) % 8) / 8), y = 4.9 - .8 * (4 * u * (1 - u)); const l = new T.Mesh(new T.SphereGeometry(.17, 10, 8), lanM[Math.round((x + 16) / .9) % 4]); l.position.set(x, y, 1.2); deco.add(l); }
  for (const x of [-13, 13]) { add(new T.CylinderGeometry(.1, .13, 5, 8), '#3a3a44', x, 2.5, 3.6, deco); const l = new T.Mesh(new T.SphereGeometry(.3, 12, 10), new T.MeshBasicMaterial({ color: '#ffe9a8' })); l.position.set(x, 5.1, 3.6); deco.add(l); }
  for (const [x, z] of [[-9.5, -1.6], [9.5, -1.4], [11, -2.4]]) { add(new T.BoxGeometry(1, .9, 1), '#a87a44', x, .45, z, deco); add(new T.BoxGeometry(.8, .7, .8), '#b88a54', x + .2, 1.25, z, deco); }
  for (const [x, z] of [[-8.5, -2.5], [8.7, -3]]) add(new T.CylinderGeometry(.5, .45, 1.1, 14), '#7a5a3a', x, .55, z, deco);
  /* ── 눈(한파 날) ── */
  const NS = 260, snowPts = new Float32Array(NS * 3); for (let i = 0; i < NS; i++) { snowPts[i * 3] = rnd(-14, 14); snowPts[i * 3 + 1] = rnd(0, 9); snowPts[i * 3 + 2] = rnd(-4, 14); }
  const snowG = new T.BufferGeometry(); snowG.setAttribute('position', new T.BufferAttribute(snowPts, 3)); const snow = new T.Points(snowG, new T.PointsMaterial({ color: '#ffffff', size: .13 })); snow.visible = false; S.add(snow);
  /* ── 갱신되는 글씨 팻말 ── */
  function sign(w, h, sc) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    const sp = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); sp.scale.set(w / 100 * sc, h / 100 * sc, 1); sp.renderOrder = 3; let key = '';
    sp.set = (lines, bg) => { const k = JSON.stringify([lines, bg]); if (k === key) return; key = k; g.clearRect(0, 0, w, h); g.fillStyle = bg || 'rgba(255,251,242,.96)'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 22); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle';
      lines.forEach(([s, sz, col], i) => { g.font = `800 ${sz}px system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif`; g.fillStyle = col || '#3a2414'; g.fillText(s, w / 2, h / (lines.length + 1) * (i + 1)); }); t.needsUpdate = true; }; return sp; }
  /* ── 붕어빵(작은 모형) ── */
  const fGeo = new T.SphereGeometry(1, 14, 10), tGeo = new T.ConeGeometry(.5, 1, 3), fM1 = lam('#d99a3a'), fM2 = lam('#b8742a'), fM3 = lam('#2a1a10');
  function fish(par, x, y, z, s = 1, ry = 0) { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); par.add(g);
    const b = new T.Mesh(fGeo, fM1); b.scale.set(.2, .055, .1); g.add(b); const t = new T.Mesh(tGeo, fM1); t.scale.set(.1, .06, .1); t.position.x = .21; t.rotation.z = -Math.PI / 2; t.rotation.y = Math.PI / 2; g.add(t);
    for (let i = -1; i <= 1; i++) { const r = new T.Mesh(fGeo, fM2); r.scale.set(.008, .05, .095); r.position.set(i * .06, .02, 0); g.add(r); } const e = new T.Mesh(fGeo, fM3); e.scale.setScalar(.018); e.position.set(-.13, .045, .05); g.add(e); return g; }
  /* ── 가게 ── */
  function stall(x, accent, owner) { const g = new T.Group(); g.position.x = x; S.add(g); const R = {};
    add(new T.BoxGeometry(3.3, .92, 1.1), '#9a6a3a', 0, .46, .9, g); add(new T.BoxGeometry(3.5, .1, 1.3), '#c89a5a', 0, .97, .9, g); add(new T.BoxGeometry(3.3, 2.7, .15), '#6a4a2a', 0, 1.4, -.9, g);
    for (const px of [-1.65, 1.65]) for (const pz of [-.75, 1.5]) add(new T.CylinderGeometry(.07, .07, 2.9, 8), '#5a3a22', px, 1.45, pz, g);
    for (let i = 0; i < 8; i++) { const st = add(new T.BoxGeometry(.45, .06, 2.7), i % 2 ? '#fff6e6' : accent, -1.58 + i * .45, 2.95 - .06 * 0, .35, g); st.rotation.x = .2; add(new T.BoxGeometry(.45, .3, .05), i % 2 ? '#fff6e6' : accent, -1.58 + i * .45, 2.6, 1.62, g); }
    add(new T.BoxGeometry(1.15, .26, .72), '#2c2c34', -.8, 1.15, .95, g); for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) fish(g, -1.1 + c * .3, 1.3, .8 + r * .3, 1, 0);
    add(new T.BoxGeometry(1.1, .06, .7), '#e8d2a8', .95, 1.04, .95, g); add(new T.BoxGeometry(1.1, .12, .04), '#c8a878', .95, 1.1, 1.3, g);
    R.pile = []; for (let i = 0; i < 24; i++) { const f = fish(g, .55 + (i % 6) * .17, 1.12 + Math.floor(i / 12) * .07, .78 + Math.floor((i % 12) / 6) * .22, 1.05, rnd(-.3, .3)); f.visible = false; R.pile.push(f); }
    R.steam = []; for (let i = 0; i < 4; i++) { const s = new T.Mesh(new T.SphereGeometry(.12, 8, 6), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .4, depthWrite: false })); s.position.set(-.8, 1.4, .95); g.add(s); R.steam.push(s); }
    for (const px of [-1.5, 1.5]) { const l = new T.Mesh(new T.SphereGeometry(.2, 12, 10), new T.MeshBasicMaterial({ color: '#ffb05a' })); l.position.set(px, 2.45, 1.62); g.add(l); }
    R.board = sign(520, 150, .8); R.board.position.set(0, 3.55, .5); g.add(R.board); R.tray = sign(280, 90, .6); R.tray.position.set(.95, 1.9, .95); g.add(R.tray); R.tray.visible = false;
    owner.position.set(0, 0, .05); g.add(owner); R.g = g; return R; }
  const me = chibi(look()), botC = chibi({ skin: '#c9d2da', hair: '#4a5a6a', robe: '#6a7a8a', hairStyle: 'cap', capColor: '#8aa0b4', face: 'smile' });
  const A = stall(SX, '#e0603a', me), B = stall(RX, '#3a86d6', botC);
  const tagBot = label(T, [['로봇 상인', 40]], 260, 70, 'rgba(255,251,242,.92)', .5); tagBot.position.set(RX, 5.9, .5); S.add(tagBot);
  const tagMe = label(T, [['나의 가게', 40, '#c8401a']], 260, 70, 'rgba(255,251,242,.92)', .5); tagMe.position.set(SX, 5.9, .5); S.add(tagMe);
  const qSign = sign(300, 90, .6); S.add(qSign); qSign.visible = false;
  /* ── 풍선(축제 장) ── */
  const balloons = new T.Group(); S.add(balloons); balloons.visible = false;
  for (let i = 0; i < 12; i++) { const c = ['#ff6a8a', '#ffd25a', '#6ad0a0', '#6aa8ff'][i % 4], x = -9 + i * 1.6 + rnd(-.3, .3), y = rnd(3.6, 5.6); add(new T.SphereGeometry(.32, 14, 12), new T.MeshLambertMaterial({ color: c }), x, y, -2.2, balloons, false).scale.y = 1.2; add(new T.CylinderGeometry(.01, .01, y - .2, 4), '#ffffff', x, (y - .2) / 2 - .3, -2.2, balloons, false); }
  /* ── 손님 ── */
  const pool = []; const spawn = side => { let c = pool.find(o => o.free); if (!c) { c = { g: chibi(randLook()), free: true }; c.g.scale.setScalar(.01); S.add(c.g); pool.push(c); } c.free = false; c.g.visible = true; c.side = side; c.st = 'queue'; c.sc = .01; c.g.scale.setScalar(.01); return c; };
  const lines = { [-1]: [], [1]: [] }, leavers = [];
  function qPos(c, side, k) { const s = slotOf(side, k); c.tx = s[0]; c.tz = s[1]; }
  function sync(side, n, dt) { const L = lines[side]; while (L.length < n) { const c = spawn(side), k = L.length, s = slotOf(side, k + 2); c.g.position.set(s[0], 0, s[1] + .4); L.push(c); }
    while (L.length > n) { const c = L.pop(); c.st = 'leave'; c.tx = c.g.position.x + side * 1.5; c.tz = 8.5; leavers.push(c); } L.forEach((c, k) => { qPos(c, side, k); }); }
  function serve(side) { const L = lines[side]; if (!L.length) return; const c = L.shift(); c.st = 'leave'; c.tx = (side < 0 ? SX : RX) + 1.9; c.tz = 4.2; c.next = [(side < 0 ? SX : RX) + 3.4, 8.5]; leavers.push(c); if (side < 0) actChibi(me, 'place', .5); else actChibi(botC, 'place', .5); }
  function moveC(c, dt) { const p = c.g.position, dx = c.tx - p.x, dz = c.tz - p.z, d = Math.hypot(dx, dz), sp = c.st === 'leave' ? 3.2 : 2.6; let m = 0;
    if (d > .05) { const s = Math.min(d, sp * dt); p.x += dx / d * s; p.z += dz / d * s; m = 1; turnChibi(c.g, dx, dz, dt * 9); } else if (c.st === 'queue') turnChibi(c.g, (c.side < 0 ? SX : RX) - p.x, 1 - p.z, dt * 6);
    c.sc = Math.min(.95, c.sc + dt * 2.2); c.g.scale.setScalar(c.sc); animChibi(c.g, dt, m * (d > 1.5 ? 1.15 : .8), false); return d; }
  /* ── 상태 ── */
  let mode = 'idle', mi = 0, st = null, stopIntro = null, auto = false, last = null;
  const held = {}, DAYSX = () => MODES[mi].days;
  const showStart = () => { mode = 'menu'; const R = rec.get('soc-market'); H.start({ sub: '붕어빵 장터의 사장이 되어 <b>값</b>과 <b>굽는 양</b>을 정해요 · 옆 가게 로봇 상인과 며칠 이익 대결',
    how: ['<b>↑ / ↓</b>(또는 [값 ▲] [값 ▼])로 붕어빵 값을 50원씩 바꿔요. 값이 오르면 사려는 손님(수요량)은 줄고 가게가 만들 수 있는 양(공급량)은 늘어요.', '<b>← / →</b>(또는 [굽기 ＋] [굽기 －])로 굽는 양을 정해요. 줄이 길면 빵이 모자라고, 빵이 남으면 재료비가 들어요.', '줄도 남는 빵도 없는 값(<b>균형 가격</b>)에서 2.5초 버티면 ⚖️ 균형 보너스!', '축제 장에서는 날마다 날씨 · 재료값 사건이 생겨 균형 가격이 움직여요.'],
    modes: MODES.map((m, i) => ({ name: m.name + (R['b' + i] ? ` · 내 최고 ${man(R['b' + i])}` : ''), tip: m.tip, go: () => begin(i) })), intro: cb => intro(cb) }); };
  function intro(cb) { mode = 'intro'; stopIntro = flyover(T, cam, H, [
    { from: [-12, 6, 13], to: [-2, 5, 12], look: [-2, 1.5, 0], t: 2.8, cap: '붕어빵 장터에 온 걸 환영해요! 왼쪽이 내 가게예요' },
    { from: [-9, 3.2, 9], to: [-5, 3, 7], look: [-4.5, 1.2, 3], t: 3, cap: '값이 낮으면 손님 줄이 길어지고, 빵이 모자라요' },
    { from: [3, 4, 10], to: [8, 4.5, 9], look: [4.4, 1.5, 1], t: 2.8, cap: '옆 가게 로봇 상인과 며칠 동안 이익을 겨뤄요' }], () => { stopIntro = null; cb(); }); }
  function begin(i) { mi = i; const n = DAYSX().length; st = { n, k: -1, P: 1400, B: 30, aiP: 1400, aiB: 14, aiT: 0, money: 0, ai: 0, ph: 'ready', t: 0, hold: 0, bonusDay: false, bonuses: 0, dayMoney: 0, dayAi: 0, sumP: 0, last: null, d: null, guess: [] };
    mode = 'ready'; H.hideCards(); H.set('a', `📅 0/${n}일`); H.set('b', '💰 0만원'); H.set('c', '🤖 0만원'); H.set('d', MODES[i].name); balloons.visible = i === 1; H.count(() => { mode = 'run'; nextDay(); }); }
  function nextDay() { st.k++; if (st.k >= st.n) return finish(); const d = DAYSX()[st.k]; st.d = d; st.ph = 'news'; st.t = 3.6; st.hold = 0; st.bonusDay = false; st.dayMoney = st.dayAi = st.sumP = 0; st.aiT = 0; snow.visible = d.dD > 0;
    H.msg(`${d.i} ${d.t} — ${d.s}`, 0); H.set('a', `📅 ${st.k + 1}/${st.n}일 · 준비`); }
  function endDay() { const d = st.d, e = eq(d), myAvg = st.sumP / DAY; st.ph = 'wrap'; st.t = 3.4; st.last = { d, e, myAvg }; const dm = Math.round(st.dayMoney), da = Math.round(st.dayAi);
    H.msg(`${st.k + 1}일째 마감 · 균형 가격 ${won(e.P)} (내 평균 ${won(Math.round(myAvg / 10) * 10)}) — ${d.why}. 오늘 이익 나 ${man(dm)} · 로봇 ${man(da)}`, 0); H.set('a', `📅 ${st.k + 1}/${st.n}일 마감`); }
  function finish() { mode = 'over'; H.msg(''); snow.visible = false; const mine = st.money, ai = st.ai, win = mine > ai, R = rec.get('soc-market'), key = 'b' + mi, old = R[key], best = !old || mine > old;
    if (best) { R[key] = Math.round(mine); rec.set('soc-market', R); } const stars = win ? (st.bonuses >= Math.ceil(st.n / 2) ? 3 : 2) : 1; if (win) actChibi(me, 'wave', 3);
    const d = st.last.d, e = st.last.e, X = q => 50 + q * 7, Y = P => 230 - (P - 300) / 1700 * 200, ln = f => { let s = ''; for (let P = PMIN; P <= PMAX; P += 50) s += `${s ? 'L' : 'M'}${X(f(P, d)).toFixed(1)} ${Y(P).toFixed(1)}`; return s; };
    const svg = `<svg viewBox="0 0 420 260" style="width:100%;max-width:360px" aria-label="마지막 날의 수요 · 공급 그래프"><line x1="50" y1="30" x2="50" y2="230" stroke="#8a6a50"/><line x1="50" y1="230" x2="400" y2="230" stroke="#8a6a50"/><text x="44" y="24" font-size="12" text-anchor="end" fill="#8a6a50">값</text><text x="404" y="250" font-size="12" text-anchor="end" fill="#8a6a50">양(개/분)</text>`
      + `<path d="${ln(qd)}" stroke="#2f6fd0" stroke-width="3" fill="none"/><path d="${ln(qs)}" stroke="#d9472b" stroke-width="3" fill="none"/><text x="${X(qd(PMIN, d)) - 6}" y="${Y(PMIN) - 8}" font-size="13" fill="#2f6fd0" font-weight="800" text-anchor="end">수요</text><text x="${X(qs(PMAX, d)) - 4}" y="${Y(PMAX) + 4}" font-size="13" fill="#d9472b" font-weight="800" text-anchor="end">공급</text>`
      + `<line x1="50" y1="${Y(e.P)}" x2="${X(e.Q)}" y2="${Y(e.P)}" stroke="#2f9a5a" stroke-dasharray="4 3"/><circle cx="${X(e.Q)}" cy="${Y(e.P)}" r="6" fill="#2f9a5a"/><text x="46" y="${Y(e.P) + 4}" font-size="12" text-anchor="end" fill="#2f9a5a" font-weight="800">${e.P}</text></svg>`;
    H.end({ head: win ? '🏆 로봇 상인을 이겼어요!' : '🤖 로봇 상인이 이익을 더 냈어요', lines: [`내 이익 ${man(mine)} : 로봇 ${man(ai)} · ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} · ⚖️ 균형 보너스 ${st.bonuses}/${st.n}번`, best ? '🎉 내 최고 기록! (이 기기에만)' : `내 최고 ${man(old)}`, `마지막 날(${d.t})의 수요 · 공급 그래프<br>${svg}`],
      learn: ['값이 오르면 사려는 양(수요량)은 줄고(수요 법칙) 팔려는 양(공급량)은 늘어요(공급 법칙)', '사려는 양 = 팔려는 양인 값이 시장 가격(균형 가격) — 줄이 길면(초과 수요) 올리고, 빵이 남으면(초과 공급) 내려요', '수요가 늘거나 공급이 줄면 균형 가격이 오르고, 수요가 줄거나 공급이 늘면 내려가요', '모형의 한계: 곧은 선 모형이고 요인은 훨씬 많아요 · 값은 놀이용'],
      again: () => begin(mi), modes: showStart }); }
  /* ── 한 틀의 계산 ── */
  function sim(dt) { const d = st.d; if (st.ph === 'news') { st.t -= dt; if (st.t <= 0) { st.ph = 'play'; st.t = DAY; H.msg(''); } return; } if (st.ph === 'wrap') { st.t -= dt; if (st.t <= 0) { H.msg(''); nextDay(); } return; } if (st.ph !== 'play') return;
    const D = qd(st.P, d), Sp = qs(st.P, d), b = Math.min(st.B, Sp), sold = Math.min(D, b), waste = Math.max(0, b - D), m = (sold * st.P - waste * COST) * dt; st.money += m; st.dayMoney += m; st.sumP += st.P * dt;
    const aD = qd(st.aiP, d), aS = qs(st.aiP, d), ab = Math.min(st.aiB, aS), as = Math.min(aD, ab), aw = Math.max(0, ab - aD), am = (as * st.aiP - aw * COST) * dt; st.ai += am; st.dayAi += am;
    st.aiT += dt; if (st.aiT >= 2) { st.aiT = 0; const gap = aD - aS; if (gap > 1.5) st.aiP = Math.min(PMAX, st.aiP + 50); else if (gap < -1.5) st.aiP = Math.max(PMIN, st.aiP - 50); st.aiB = Math.round(Math.min(qs(st.aiP, d), qd(st.aiP, d) + 2)); }
    if (Math.abs(D - b) <= 1.2 && Math.abs(D - Sp) <= 1.5) { st.hold += dt; if (st.hold >= HOLD && !st.bonusDay) { st.bonusDay = true; st.bonuses++; st.money += BONUS; st.dayMoney += BONUS; H.msg('⚖️ 균형 가격이에요! 줄도 남는 빵도 없어요 · 보너스 +10만원', 1800); actChibi(me, 'wave', 1.6); } } else st.hold = 0;
    st.t -= dt; if (st.t <= 0) endDay(); }
  function status() { const d = st.d, D = qd(st.P, d), Sp = qs(st.P, d), b = Math.min(st.B, Sp), sold = Math.min(D, b), gap = D - b, bar = (v, c) => `<span style="display:inline-block;height:8px;width:${Math.min(100, v / 50 * 100)}px;background:${c};border-radius:4px;vertical-align:middle"></span>`;
    const stTxt = Math.abs(D - b) <= 1.2 && Math.abs(D - Sp) <= 1.5 ? '<b style="color:#2f9a5a">⚖️ 줄도 남는 빵도 거의 없어요</b>' : gap > 1.2 ? `<b style="color:#2f6fd0">🙋 빵이 모자라요 — 못 산 손님 ${Math.round(gap)}</b>` : `<b style="color:#d9472b">🐟 빵이 남아요 — 남는 빵 ${Math.round(-gap)}</b>`;
    if (innerWidth < 600) return `<b>값</b> ${won(st.P)} · 수요 ${Math.round(D)} · 공급 ${Math.round(Sp)}<br>굽기 ${st.B}→${Math.round(b)} · ${stTxt}`;
    return `<b>값</b> ${won(st.P)} <small>(↑↓)</small><br>🙋 사려는 양(수요) ${bar(D, '#2f6fd0')} ${Math.round(D)}<br>🏭 만들 수 있는 양(공급) ${bar(Sp, '#d9472b')} ${Math.round(Sp)}<br>🐟 굽는 양 <small>(←→)</small> ${st.B} → 실제 ${Math.round(b)}<br>팔리는 양 ${Math.round(sold)} 개/분<br>${stTxt}`; }
  const CV = new T.Vector3(), LK = new T.Vector3(); let steamT = 0, tcount = 0;
  const rep = (key, dt, fn) => { if (H.keys.has(key)) { if (held[key] === undefined) { held[key] = 0; fn(); } else { held[key] += dt; if (held[key] > .28) { held[key] -= .1; fn(); } } } else delete held[key]; };
  const G = {
    S, cam, H,
    enter() { H.show(true); H.clearPad(); H.btn('l', '굽기<br>－', 'arrowleft'); H.btn('l', '굽기<br>＋', 'arrowright'); H.btn('r', '값<br>▼', 'arrowdown'); H.btn('r', '값 ▲', 'arrowup', { big: 1 }); cam.position.set(-12, 6, 13); cam.lookAt(-2, 1.5, 0); showStart(); },
    exit() { if (stopIntro) stopIntro(); H.hideCards(); H.show(false); H.msg(''); mode = 'idle'; },
    tick(dt) { const t = performance.now() / 1000; steamT += dt;
      for (const R of [A, B]) R.steam.forEach((s, i) => { const u = (steamT * .5 + i / 4) % 1; s.position.y = 1.35 + u * 1.1; s.material.opacity = .45 * (1 - u); s.scale.setScalar(.7 + u * 1.6); });
      if (snow.visible) { const a = snowG.attributes.position; for (let i = 0; i < NS; i++) { let y = a.getY(i) - 1.6 * dt; if (y < 0) y = 9; a.setY(i, y); } a.needsUpdate = true; }
      animChibi(me, dt, 0, false); animChibi(botC, dt, 0, false);
      if (st && (mode === 'run' || mode === 'ready' || mode === 'over')) { const d = st.d;
        if (mode === 'run') { rep('arrowup', dt, () => { st.P = Math.min(PMAX, st.P + 50); }); rep('arrowdown', dt, () => { st.P = Math.max(PMIN, st.P - 50); }); rep('arrowright', dt, () => { st.B = Math.min(60, st.B + 2); }); rep('arrowleft', dt, () => { st.B = Math.max(0, st.B - 2); });
          if (auto && d && st.ph !== 'wrap') { const e = eq(d); st.P = e.P; st.B = Math.min(60, Math.round(e.Q) + 1); } const n = auto ? 10 : 1; for (let i = 0; i < n && mode === 'run'; i++) sim(auto ? .05 : dt);
          if (mode !== 'run') return; H.set('a', st.ph === 'play' ? `📅 ${st.k + 1}/${st.n}일 · ${Math.ceil(st.t)}초` : H.root.querySelector('[data-k=a]').textContent); H.set('b', '💰 ' + man(st.money)); H.set('c', '🤖 ' + man(st.ai)); if (st.d && st.ph !== 'wrap') H.side(status()); else H.side(''); }
        const dd = st.d || PLAIN, play = st.ph === 'play' && mode === 'run', D = play ? qd(st.P, dd) : 0, Sp = qs(st.P, dd), b = Math.min(st.B, Sp), sold = play ? Math.min(D, b) : 0, left = play ? Math.max(0, b - D) : 0, aD = play ? qd(st.aiP, dd) : 0, as = play ? Math.min(aD, Math.min(st.aiB, qs(st.aiP, dd))) : 0, aleft = play ? Math.max(0, Math.min(st.aiB, qs(st.aiP, dd)) - aD) : 0;
        sync(-1, play ? Math.min(12, Math.round(D / 3)) : 0, dt); sync(1, play ? Math.min(12, Math.round(aD / 3)) : 0, dt);
        st.sa = (st.sa || 0) + sold * dt / 11; st.sb = (st.sb || 0) + as * dt / 11; if (st.sa >= 1) { st.sa -= 1; serve(-1); } if (st.sb >= 1) { st.sb -= 1; serve(1); }
        A.board.set([['붕어빵 한 개', 30, '#6a4a2a'], [won(st.P), 64, '#d9472b']]); B.board.set([['붕어빵 한 개', 30, '#6a4a2a'], [won(st.aiP), 64, '#2f6fd0']]);
        A.pile.forEach((f, i) => { f.visible = i < Math.min(24, Math.round(left * 1.2)); }); B.pile.forEach((f, i) => { f.visible = i < Math.min(24, Math.round(aleft * 1.2)); });
        A.tray.visible = left > 1.2; if (A.tray.visible) A.tray.set([['남는 빵 ' + Math.round(left) + '개', 40, '#d9472b']]); B.tray.visible = aleft > 1.2; if (B.tray.visible) B.tray.set([['남는 빵 ' + Math.round(aleft) + '개', 40, '#d9472b']]); }
      else { A.board.set([['붕어빵 한 개', 30, '#6a4a2a'], ['1,000원', 64, '#d9472b']]); B.board.set([['붕어빵 한 개', 30, '#6a4a2a'], ['1,000원', 64, '#2f6fd0']]); }
      for (const c of pool) if (!c.free) { const d = moveC(c, dt); if (c.st === 'leave' && d < .1) { if (c.next) { c.tx = c.next[0]; c.tz = c.next[1]; c.next = null; } else { c.free = true; c.g.visible = false; const ix = leavers.indexOf(c); if (ix >= 0) leavers.splice(ix, 1); } } }
      if (st && mode === 'run' && st.ph === 'play') { const n = lines[-1].length; if (qSign) { const s = slotOf(-1, Math.max(0, n - 1)); qSign.visible = n > 0; qSign.position.set(s[0], 2.6, s[1]); qSign.set([['줄 ' + n + '명', 40, '#2f6fd0']]); } } else qSign.visible = false;
      if (mode === 'intro' || mode === 'menu') return;
      const asp = cam.aspect || 1.5, k = 1 + Math.max(0, 1.25 - asp) * 1.9;
      CV.set(-1.3, 5.0 * k, 10.8 * k); cam.position.lerp(CV, Math.min(1, dt * 3)); LK.set(-.3, 1.2, 2.8); cam.lookAt(LK); W.follow(new T.Vector3(-1, 0, 2)); },
    test: { st: () => st, mode: () => mode, begin, eq, auto: () => { auto = true; } },
  };
  return G;
}
