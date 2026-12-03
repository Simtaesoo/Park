/* 도덕관 중학교 도덕 · 딜레마 심판대 (3D) — 도덕적 판단과 도덕적 추론: 도덕 원리 + 사실 판단 → 도덕 판단
   - 달빛 광장의 원형 무대 위로 사람들의 '말 카드'가 떨어져요. 내 캐릭터가 카드 밑으로 달려가 E(또는 [집기·놓기])로 집고,
     세 바구니(금빛 = 도덕 원리 · 파랑 = 사실 판단 · 빨강 = 근거가 못 됨) 가운데 맞는 곳에서 E 로 넣어요. 바닥에 닿기 전에! 로봇 심판과 같은 카드를 놓고 경주.
     도덕 원리 = '~해야 한다'처럼 옳고 그름의 기준이 되는 말, 사실 판단 = 참 · 거짓을 확인할 수 있는 말,
     근거가 못 됨 = 다수 · 소문 · 들키지 않음 · 내 감정처럼 판단의 까닭으로 삼기 어려운 말.
   - 사건의 카드를 다 가르면 '판단 세우기': 원리 카드 하나와 사실 카드 하나를 골라(E) 판단대에서 E — 같은 문제를 말하는 짝이어야 판단이 서요.
     한 사건에 옳은 판단이 하나뿐이라고 정하지 않아요(이어지는 짝이 둘이면 판단도 둘 다 인정).
   - 사건 · 카드 문장 · 분류 · 짝 · 판단 · 이유는 옛 게임 public/games/eth-dilemma 의 자료 그대로(카드 문장은 수업용으로 지은 예).
   - 모형의 한계: 도덕 판단은 원리와 사실 말고도 여러 관점이 있어요. 놀이에서는 수업에서 다루는 틀만 써요. */
import { hud, stage, label, rec, flyover, tex } from './kit.js';
export const CASES = [
    { t: '시험 중에 친구가 몰래 쪽지를 보는 것을 봤어요.', c: [['공정한 경쟁의 규칙은 지켜야 한다', 'p', 'a'], ['친구가 잘못을 바로잡도록 돕는 것이 참된 우정이다', 'p', 'b'], ['쪽지를 보면 다른 학생들의 점수에 불공정한 영향을 준다', 'f', 'a'], ['말하지 않으면 친구가 같은 행동을 되풀이할 수 있다', 'f', 'b'], ['다들 모른 척하니까 괜찮다', 'x', '많은 사람이 한다고 옳아지지는 않아요'], ['그 친구가 원래 마음에 안 들었다', 'x', '내 감정은 옳고 그름의 기준이 아니에요']],
      j: { a: '선생님께 사실을 알려야 한다', b: '먼저 친구와 이야기해 스스로 바로잡게 해야 한다' } },
    { t: '길에서 현금과 신분증이 든 지갑을 주웠어요.', c: [['남의 물건은 주인에게 돌려주어야 한다', 'p', 'a'], ['남을 속여 이익을 얻어서는 안 된다', 'p', 'b'], ['지갑 속 신분증으로 주인을 찾을 수 있다', 'f', 'a'], ['돈만 빼고 돌려주면 주인은 무엇이 없어졌는지 모르고 속게 된다', 'f', 'b'], ['아무도 보지 않았다', 'x', '들키지 않는다고 옳은 일이 되지는 않아요'], ['유명한 사람도 그랬다더라', 'x', '소문이나 남의 행동은 판단의 근거가 아니에요']],
      j: { a: '경찰서나 분실물 센터를 통해 주인에게 돌려주어야 한다', b: '돈까지 그대로 주인에게 돌려주어야 한다' } },
    { t: '반 단체 대화방에 한 친구를 놀리는 글이 계속 올라와요.', c: [['다른 사람의 인격을 존중해야 한다', 'p', 'a'], ['어려움에 처한 사람을 도와야 한다', 'p', 'b'], ['놀리는 글은 그 친구에게 큰 상처를 준다', 'f', 'a'], ['그 친구는 지금 혼자라고 느끼고 있다', 'f', 'b'], ['재미있으니까 괜찮다', 'x', '내가 즐겁다는 것은 남을 해쳐도 되는 까닭이 아니에요'], ['다른 애들도 다 웃었다', 'x', '많은 사람이 한다고 옳아지지는 않아요']],
      j: { a: '놀림에 함께하지 말고 멈추자고 말해야 한다', b: '그 친구에게 따로 연락해 위로하고 믿을 만한 어른께 알려야 한다' } },
    { t: '동생이 아끼는 장난감을 내가 망가뜨렸는데, 아무도 몰라요.', c: [['자기가 한 잘못에는 책임을 져야 한다', 'p', 'a'], ['다른 사람에게 정직해야 한다', 'p', 'b'], ['말하지 않으면 동생이 엉뚱한 사람을 의심할 수 있다', 'f', 'a'], ['숨기면 동생이 물을 때마다 거짓말을 해야 한다', 'f', 'b'], ['어차피 오래된 장난감이다', 'x', '물건이 오래됐다고 잘못이 사라지지는 않아요'], ['말하면 혼날 것이다', 'x', '내가 손해를 볼까 봐서는 옳고 그름을 정할 수 없어요']],
      j: { a: '내가 했다고 말하고 고칠 방법을 찾아야 한다', b: '솔직하게 말하고 사과해야 한다' } },
    { t: '카페에서 음료를 주문해요. 일회용 컵과 개인 컵 가운데 무엇을 쓸까요?', c: [['다음 세대도 깨끗한 환경에서 살 수 있어야 한다', 'p', 'a'], ['공동체에 피해를 주는 행동은 줄여야 한다', 'p', 'b'], ['플라스틱 컵은 자연에서 분해되는 데 아주 오랜 시간이 걸린다', 'f', 'a'], ['버려진 컵이 길과 바다를 더럽힌다', 'f', 'b'], ['나 하나쯤은 괜찮다', 'x', '모두가 그렇게 생각하면 피해가 커져요'], ['다른 나라가 더 많이 버린다', 'x', '남이 더 한다고 내 행동이 옳아지지는 않아요']],
      j: { a: '개인 컵을 쓰는 것이 바람직하다', b: '일회용 컵 쓰기를 줄여야 한다' } },
  ];
const NAME = { p: '도덕 원리', f: '사실 판단', x: '근거가 못 됨' }, COL = { p: '#e0b24a', f: '#5ab0d8', x: '#d86a5a' }, PAPER = { p: '#ffe9a8', f: '#cfeeff', x: '#ffd0c8' };
const BIN = { p: [-5.6, -6.6], f: [0, -7.6], x: [5.6, -6.6] }, FLOOR = 1.1, REACH = 3.5, R_STAGE = 9;
export const MODES = [
  { name: '⚖️ 가르기 연습', tip: '사건 2개 — 말 카드를 세 바구니로 가르고 판단을 세워요', cases: [0, 1], acc: .78, fall: 5.4, star: 1 },
  { name: '🏛️ 심판대 본 경기', tip: '사건 3개 — 더 빨리 떨어지고 로봇 심판도 정확해요', cases: [2, 3, 4], acc: .86, fall: 4.8, star: 1 },
];
function rnd(a, b) { return a + Math.random() * (b - a); }
const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function explain(c) { return c[1] === 'x' ? c[2] : c[1] === 'p' ? '옳고 그름의 기준을 말해요' : '참인지 거짓인지 확인할 수 있어요'; }

export function create(ctx) {
  const { T, chibi, look, randLook, animChibi, turnChibi, actChibi } = ctx;
  const W = stage(T, { sky: ['#141a3c', '#4a4a86'], ground: null, fog: [40, 120], sun: 1.1 }), { S, cam, add, lam } = W;
  const H = hud({ title: '⚖️ 딜레마 심판대', exit: () => ctx.exit() });
  { const pl = new T.PointLight('#ffe2a8', 60, 40, 1.6); pl.position.set(0, 9, 0); S.add(pl); }
  /* ── 하늘: 별과 달 ── */
  { const n = 160, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const th = Math.random() * Math.PI * 2, ph = Math.random() * 1.2 + .1, r = 300; a[i * 3] = Math.cos(th) * Math.cos(ph) * r; a[i * 3 + 1] = Math.sin(ph) * r; a[i * 3 + 2] = Math.sin(th) * Math.cos(ph) * r; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); S.add(new T.Points(g, new T.PointsMaterial({ color: '#ffffff', size: 1.6, fog: false }))); const mn = new T.Mesh(new T.SphereGeometry(14, 20, 14), new T.MeshBasicMaterial({ color: '#fff4cf', fog: false })); mn.position.set(-60, 120, -250); S.add(mn); }
  /* ── 바닥: 대리석 광장 · 원형 무대 ── */
  const mar = tex(T, 512, 512, (g, w, h) => { const rg = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); rg.addColorStop(0, '#efe8da'); rg.addColorStop(1, '#d6cdbb'); g.fillStyle = rg; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c8a24a'; g.lineWidth = 7; for (const r of [236, 214]) { g.beginPath(); g.arc(w / 2, h / 2, r, 0, 7); g.stroke(); } g.lineWidth = 3; g.strokeStyle = '#b8b0a0'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * 60, h / 2 + Math.sin(a) * 60); g.lineTo(w / 2 + Math.cos(a) * 205, h / 2 + Math.sin(a) * 205); g.stroke(); }
    g.fillStyle = '#c8a24a'; g.beginPath(); g.arc(w / 2, h / 2, 34, 0, 7); g.fill(); g.fillStyle = '#efe8da'; g.beginPath(); g.arc(w / 2, h / 2, 26, 0, 7); g.fill(); g.strokeStyle = '#c8a24a'; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2 - 18, h / 2 + 8); g.lineTo(w / 2 + 18, h / 2 + 8); g.moveTo(w / 2, h / 2 - 16); g.lineTo(w / 2, h / 2 + 12); g.stroke(); });
  { const gr = add(new T.CylinderGeometry(R_STAGE + .4, R_STAGE + .9, .5, 56), new T.MeshLambertMaterial({ map: mar }), 0, -.25, 0, S, false); gr.receiveShadow = true; add(new T.TorusGeometry(R_STAGE + .55, .12, 8, 64), new T.MeshBasicMaterial({ color: '#ffd777' }), 0, .02, 0, S, false).rotation.x = Math.PI / 2;
    const plaza = new T.Mesh(new T.PlaneGeometry(500, 500), lam('#4a4a64')); plaza.rotation.x = -Math.PI / 2; plaza.position.y = -.52; S.add(plaza); }
  /* ── 기둥 · 등불 · 관람석 ── */
  for (let i = 0; i < 12; i++) { const a = Math.PI * (1.05 + i * .082) + Math.PI * .0, r = 14.5, x = Math.cos(a) * r, z = Math.sin(a) * r - 1; if (z > -2) continue; add(new T.CylinderGeometry(.55, .65, 6.2, 14), '#e8e0cf', x, 3, z); add(new T.BoxGeometry(1.7, .35, 1.7), '#cfc6b2', x, 6.3, z); add(new T.BoxGeometry(1.4, .3, 1.4), '#cfc6b2', x, .2, z); const l = new T.Mesh(new T.SphereGeometry(.28, 12, 10), new T.MeshBasicMaterial({ color: '#ffd777' })); l.position.set(x, 6.9, z); S.add(l); }
  for (const x of [-12.5, 12.5]) for (const z of [-3, 4]) { add(new T.CylinderGeometry(.14, .18, 3.2, 8), '#3a3a44', x, 1.6, z); const l = new T.Mesh(new T.SphereGeometry(.4, 12, 10), new T.MeshBasicMaterial({ color: '#ffe9a8' })); l.position.set(x, 3.5, z); S.add(l); }
  const crowd = []; for (let row = 0; row < 2; row++) { add(new T.BoxGeometry(34, .6 + row * .6, 1.6), row ? '#8a8a9a' : '#9a9aa8', 0, (.6 + row * .6) / 2 - .3, -12.5 - row * 1.7); for (let i = 0; i < 8; i++) { const c = chibi(randLook()), x = -13 + i * 3.7 + rnd(-.5, .5); c.position.set(x, .6 + row * .6 - .3, -12.5 - row * 1.7); c.scale.setScalar(.95); S.add(c); crowd.push(c); } }
  /* 판관석: 높은 탁자와 로봇 심판 */
  add(new T.BoxGeometry(5, 1.4, 1.4), '#7a5a3a', 12.5, .7, -3.4); add(new T.BoxGeometry(5.3, .12, 1.7), '#c89a5a', 12.5, 1.45, -3.4);
  /* ── 글씨 카드 ── */
  function sign(w, h, sc) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    const sp = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); sp.scale.set(w / 100 * sc, h / 100 * sc, 1); sp.renderOrder = 3; sp.userData.key = '';
    sp.set = (lines, bg, bd) => { const k = JSON.stringify([lines, bg, bd]); if (k === sp.userData.key) return; sp.userData.key = k; g.clearRect(0, 0, w, h); g.fillStyle = bg || '#fffaf0'; g.beginPath(); g.roundRect(5, 5, w - 10, h - 10, 24); g.fill(); g.lineWidth = 7; g.strokeStyle = bd || '#8a6a3a'; g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle';
      lines.forEach(([s, sz, col], i) => { g.font = `800 ${sz}px system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif`; g.fillStyle = col || '#2a1e12'; g.fillText(s, w / 2, h / (lines.length + 1) * (i + 1)); }); t.needsUpdate = true; }; return sp; }
  const wrapText = (t, max) => { const out = []; let cur = ''; for (const wd of t.split(' ')) { if ((cur + ' ' + wd).trim().length > max && cur) { out.push(cur); cur = wd; } else cur = (cur + ' ' + wd).trim(); } if (cur) out.push(cur); return out; };
  const textLines = (t, sz = 38) => wrapText('“' + t + '”', 15).map(s => [s, sz]);
  function dispose(sp) { if (sp.parent) sp.parent.remove(sp); sp.material.map.dispose(); sp.material.dispose(); }
  /* ── 바구니 3개 ── */
  const bins = {}, binRing = {};
  for (const k of ['p', 'f', 'x']) { const g = new T.Group(); g.position.set(BIN[k][0], 0, BIN[k][1]); S.add(g); add(new T.CylinderGeometry(1.15, 1.3, .55, 24), '#8a8a98', 0, .27, 0, g); const bk = add(new T.CylinderGeometry(1.15, .85, 1.1, 24, 1, true), new T.MeshLambertMaterial({ color: COL[k], side: T.DoubleSide }), 0, 1.1, 0, g); add(new T.CircleGeometry(.85, 24), COL[k], 0, .56, 0, g).rotation.x = -Math.PI / 2;
    const rg = add(new T.TorusGeometry(1.16, .08, 8, 28), new T.MeshBasicMaterial({ color: '#ffffff' }), 0, 1.66, 0, g, false); rg.rotation.x = Math.PI / 2; binRing[k] = rg; rg.material.color.set(COL[k]);
    const lb = label(T, [[NAME[k], 48, '#1a1208'], [k === 'p' ? '~해야 한다' : k === 'f' ? '참 · 거짓 확인' : '다수 · 감정 · 들킴', 28, '#3a2a18']], 380, 130, PAPER[k], .9); lb.position.set(0, 3.3, 0); g.add(lb); bins[k] = g; }
  /* ── 캐릭터 ── */
  const me = chibi(look()); S.add(me); const bot = chibi({ skin: '#c9d2da', hair: '#4a5a6a', robe: '#4a5a8a', hairStyle: 'cap', capColor: '#6a7aa0', face: 'smile', prop: 'scale' }); S.add(bot);
  const bt = label(T, [['로봇 심판', 38]], 260, 66, 'rgba(255,251,242,.92)', .5); bt.position.set(0, 2.5, 0); bot.add(bt);
  const board = sign(780, 170, .62); board.position.set(0, 5.6, -10.5); S.add(board);
  /* 판단대 */
  const pod = new T.Group(); pod.position.set(0, 0, -2.6); S.add(pod); add(new T.CylinderGeometry(1.3, 1.45, .35, 24), '#8a7a52', 0, .17, 0, pod); add(new T.CylinderGeometry(.95, 1.05, .12, 24), '#c8a24a', 0, .4, 0, pod); pod.visible = false;
  const podLb = label(T, [['판단대', 46, '#5a3a10'], ['원리 + 사실 → 판단', 28, '#6a4a1a']], 360, 120, '#fff0c8', .6); podLb.position.set(0, 2.1, 0); pod.add(podLb);
  /* ── 상태 ── */
  const P = { x: 0, z: 4.5 }, B = { x: 8.2, z: -1.5 }; let mode = 'idle', mi = 0, st = null, stopIntro = null, auto = false; const stands = [];
  const showStart = () => { mode = 'menu'; const R = rec.get('eth-dilemma'); H.start({ sub: '떨어지는 말 카드를 <b>세 바구니</b>로 가르고, 원리 + 사실로 <b>판단</b>을 세워요 · 로봇 심판과 점수 경쟁',
    how: ['<b>WASD / 방향키</b>로 걸어 카드 밑으로 가서 <b>E</b>(또는 [집기 · 놓기])로 카드를 집어요(카드가 가슴 높이쯤 내려오면 집을 수 있어요).', '<b style="color:#c89a1a">금빛 = 도덕 원리</b>(~해야 한다) · <b style="color:#2a86b8">파랑 = 사실 판단</b>(참 · 거짓 확인) · <b style="color:#c8483a">빨강 = 근거가 못 됨</b>(다수 · 소문 · 들킴 · 내 기분). 바구니 앞에서 E 로 넣어요.', '카드가 바닥에 닿거나 틀리게 가르면 목숨(♥)이 줄어요. 로봇 심판이 먼저 가르면 점수는 로봇이 가져가요.', '카드를 다 가르면 <b>판단 세우기</b>: 원리 카드 하나, 사실 카드 하나를 E 로 고르고 판단대에서 E.'],
    modes: MODES.map((m, i) => ({ name: m.name + (R['s' + i] ? ` · 내 최고 ${R['s' + i]}점` : ''), tip: m.tip, go: () => begin(i) })), intro: cb => intro(cb) }); };
  function intro(cb) { mode = 'intro'; stopIntro = flyover(T, cam, H, [
    { from: [-14, 9, 14], to: [-4, 6, 10], look: [0, 1, -2], t: 2.8, cap: '달빛 광장의 심판대에 온 걸 환영해요!' },
    { from: [-5, 3.5, -2], to: [5, 3.5, -3], look: [0, 1.2, -7], t: 3, cap: '말 카드를 세 바구니로 갈라 넣어요' },
    { from: [10, 4.5, 4], to: [8, 4, -1], look: [12.5, 1.5, -3.4], t: 2.8, cap: '로봇 심판과 같은 카드를 놓고 경주해요' }], () => { stopIntro = null; cb(); }); }
  function begin(i) { mi = i; clearCards(); clearStands(); st = { k: -1, ci: 0, score: 0, ai: 0, combo: 0, hp: 3, good: 0, made: 0, phase: 'ready', held: null, card: null, deck: [], judged: [], bot: { state: 'idle', t: 0 }, cases: MODES[i].cases, over: false };
    P.x = 0; P.z = 4.5; B.x = 8.2; B.z = -1.5; me.position.set(P.x, 0, P.z); bot.position.set(B.x, 0, B.z); me.rotation.y = Math.PI; bot.rotation.y = -Math.PI / 2; pod.visible = false;
    mode = 'ready'; H.hideCards(); H.set('a', `⚖️ 사건 0/${st.cases.length}`); H.set('b', '나 0점'); H.set('c', '🤖 0점'); H.set('d', '♥♥♥'); H.side(''); H.count(() => { mode = 'run'; nextCase(); }); }
  function hearts() { H.set('d', '♥'.repeat(Math.max(0, st.hp)) + '♡'.repeat(3 - Math.max(0, st.hp))); }
  function clearCards() { if (st && st.card) { dispose(st.card.sp); st.card = null; } }
  function clearStands() { stands.forEach(s => { if (s.g.parent) s.g.parent.remove(s.g); s.sp.material.map.dispose(); }); stands.length = 0; }
  function nextCase() { st.k++; if (st.k >= st.cases.length) return finish(true); const C = CASES[st.cases[st.k]]; st.C = C; st.deck = shuf(C.c); st.phase = 'sort'; st.held = null; pod.visible = false; clearStands();
    board.set([[`사건 ${st.k + 1}`, 28, '#7a5a3a'], ...wrapText(C.t, 24).map(s => [s, 38])]); H.set('a', `⚖️ 사건 ${st.k + 1}/${st.cases.length}`); H.msg('사건 ' + (st.k + 1) + ' — ' + C.t, 2600); spawn(); }
  function spawn() { if (!st.deck.length) return toBuild(); const c = st.deck.shift(), sp = sign(600, 200, .8); sp.set(textLines(c[0])); const x = rnd(-4.5, 4.5), z = rnd(-1, 4); S.add(sp);
    st.card = { c, sp, x, z, y: 7.2, state: 'fall', sp_: (7.2 - FLOOR) / MODES[mi].fall, by: null }; sp.position.set(x, 7.2, z); st.bot = { state: 'wait', t: rnd(1.6, 2.8), tgt: null }; }
  function resolve(k, by) { const cd = st.card; if (!cd || cd.state === 'done') return; cd.state = 'done'; const ok = cd.c[1] === k, tail = cd.c[1] === 'x' ? ' — ' + cd.c[2] : ''; let msg;
    if (by === 'me') { if (ok) { st.combo++; st.good++; st.score += 10 + Math.min(10, (st.combo - 1) * 2); msg = `✔ ${NAME[k]}${tail}`; actChibi(me, 'wave', .8); crowd.forEach((c, i) => i % 3 === 0 && actChibi(c, 'wave', 1)); } else { st.combo = 0; st.hp--; hearts(); msg = `✘ 이 말은 「${NAME[cd.c[1]]}」 — ${explain(cd.c)}`; } }
    else if (by === 'bot') { if (ok) { st.ai += 10; msg = `🤖 로봇 심판이 먼저 ‘${NAME[k]}’로 갈랐어요${tail}`; } else msg = `🤖 로봇 심판이 잘못 갈랐어요 — 이 말은 「${NAME[cd.c[1]]}」 — ${explain(cd.c)}`; }
    else { st.combo = 0; st.hp--; hearts(); msg = `⏱ 바닥에 닿았어요 — 「${NAME[cd.c[1]]}」였어요 — ${explain(cd.c)}`; }
    cd.sp.set(textLines(cd.c[0], 34), PAPER[cd.c[1]], ok ? '#2f9a5a' : '#d9472b'); cd.tx = k ? BIN[k] : [cd.x, cd.z]; cd.fly = 0; st.held = null; st.wait = by ? 2.2 : 2.6; H.msg(msg, 2400); H.set('b', `나 ${st.score}점`); H.set('c', `🤖 ${st.ai}점`); st.bot.state = 'return'; }
  function toBuild() { st.phase = 'build'; st.selP = st.selF = null; st.held = null; st.t = 28; st.card = null; pod.visible = true; clearStands(); const P_ = st.C.c.filter(c => c[1] === 'p'), F_ = st.C.c.filter(c => c[1] === 'f');
    [[P_, -5.4, 'p'], [F_, 5.4, 'f']].forEach(([arr, x, kk]) => shuf(arr).forEach((c, i) => { const g = new T.Group(), z = 3.4 - i * 3.6; g.position.set(x, 0, z); S.add(g); add(new T.CylinderGeometry(.8, .95, 1.1, 18), COL[kk], 0, .55, 0, g); const rg = add(new T.TorusGeometry(.95, .07, 8, 24), new T.MeshBasicMaterial({ color: '#ffffff' }), 0, 1.15, 0, g, false); rg.rotation.x = Math.PI / 2; rg.visible = false;
      const sp = sign(600, 230, .6); sp.set(textLines(c[0], 34), PAPER[kk], COL[kk]); sp.position.set(0, 2.6, 0); g.add(sp); stands.push({ g, sp, c, kk, x, z, ring: rg }); }));
    board.set([['판단 세우기 — 원리 하나 + 사실 하나를 골라 판단대로', 30, '#7a5a3a'], ['같은 문제를 말하는 짝이어야 해요', 34]]); H.msg('판단 세우기! 원리(금빛) 하나, 사실(파랑) 하나를 E 로 고르고 판단대에서 E', 3200); }
  function judge() { const p = st.selP, f = st.selF; if (!p || !f) { H.msg('원리 하나와 사실 하나를 먼저 골라요', 1600); return; }
    if (p.c[2] === f.c[2]) { const j = st.C.j[p.c[2]]; st.score += 30; st.made++; st.judged.push(`${st.C.t.replace(/[.?]$/, '')} → 그러므로 ${j}.`); st.phase = 'between'; st.wait = 3.2; H.set('b', `나 ${st.score}점`); H.msg(`✔ 원리 + 사실이 이어졌어요 (+30) — ${p.c[0]}. ${f.c[0]}. → 그러므로 ${j}. (다른 짝으로 다른 판단을 세울 수도 있어요)`, 3200); actChibi(me, 'wave', 1.5); crowd.forEach(c => actChibi(c, 'wave', 1.4)); }
    else { st.score = Math.max(0, st.score - 5); H.set('b', `나 ${st.score}점`); H.msg('✘ 두 말이 서로 다른 문제를 말하고 있어요 — 같은 문제를 말하는 짝을 찾아요 (−5)', 2200); st.selP = st.selF = null; stands.forEach(s => s.ring.visible = false); } }
  function finish(all) { if (st.over) return; st.over = true; mode = 'over'; clearCards(); H.msg(''); const R = rec.get('eth-dilemma'), k = 's' + mi, old = R[k], best = st.score > (old || 0); if (best) { R[k] = st.score; rec.set('eth-dilemma', R); } const win = st.score > st.ai, stars = !all ? 1 : st.hp >= 3 && win ? 3 : win ? 2 : 1;
    H.end({ head: !all ? '목숨을 다 썼어요' : win ? '🏆 로봇 심판보다 점수가 높아요!' : '🤖 로봇 심판이 점수가 더 높아요', lines: [`나 ${st.score}점 : 로봇 ${st.ai}점 · 바르게 가른 말 ${st.good}개 · 세운 판단 ${st.made}개 · ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}`, best ? '🎉 내 최고 기록! (이 기기에만)' : old ? `내 최고 ${old}점` : '', st.judged.length ? '<b>내가 세운 판단</b><br>' + st.judged.join('<br>') : ''],
      learn: ['도덕 판단은 <b>도덕 원리</b>(옳고 그름의 기준)와 <b>사실 판단</b>(참 · 거짓 확인)을 근거로 세워요', '다수의 행동 · 소문 · 들키지 않음 · 내 기분은 판단의 근거가 되기 어려워요', '원리와 사실이 같은 문제를 말해야 판단으로 이어져요 — 한 사건에도 이어지는 짝에 따라 판단이 둘 다 인정될 수 있어요', '모형의 한계: 카드 문장은 수업용으로 지은 예예요 · 실제 도덕 판단은 더 많은 관점을 함께 살펴요'],
      again: () => begin(mi), modes: showStart }); }
  function nearest(list, x, z) { let b = null, bd = 1e9; for (const o of list) { const d = Math.hypot(o.x - x, o.z - z); if (d < bd) { bd = d; b = o; } } return [b, bd]; }
  /* E: 집기 · 놓기 · 고르기 */
  function act() { if (mode !== 'run' || !st) return;
    if (st.phase === 'sort') { const cd = st.card; if (!cd || cd.state === 'done') return;
      if (st.held) { let bk = null, bd = 1e9; for (const k of ['p', 'f', 'x']) { const d = Math.hypot(BIN[k][0] - P.x, BIN[k][1] - P.z); if (d < bd) { bd = d; bk = k; } } if (bd < 2.7) { resolve(bk, 'me'); } else { cd.state = 'fall'; cd.by = null; cd.y = Math.max(cd.y, 3.6); cd.x = P.x; cd.z = P.z; st.held = null; H.msg('카드를 내려놓았어요 — 바구니 앞에서 E', 1200); } }
      else if (cd.state === 'fall' && cd.y <= REACH + .02 && Math.hypot(cd.x - P.x, cd.z - P.z) < 2.3) { cd.state = 'held'; cd.by = 'me'; st.held = cd; st.bot.state = 'return'; actChibi(me, 'place', .4); H.msg('집었어요! 맞는 바구니 앞에서 E', 1400); } }
    else if (st.phase === 'build') { const [s, d] = nearest(stands, P.x, P.z); const [pd, dp] = nearest([{ x: 0, z: -2.6 }], P.x, P.z);
      if (dp < 2.4 && (!s || dp <= d)) judge(); else if (s && d < 2.6) { if (s.kk === 'p') st.selP = s; else st.selF = s; stands.filter(o => o.kk === s.kk).forEach(o => o.ring.visible = o === s); actChibi(me, 'place', .35); } } }
  H.onKey = (k, e) => { if (!e.repeat && (k === 'e' || k === 'enter' || k === 'space')) act(); };
  function side() { if (!st || !st.C) return ''; if (innerWidth < 600) return st.phase === 'build' ? `판단 세우기 ${Math.ceil(st.t)}초` : st.held ? '맞는 바구니 앞에서 E' : '카드 밑에서 E'; if (st.phase === 'build') return `<b>판단 세우기</b> ${Math.ceil(st.t)}초<br>원리: ${st.selP ? st.selP.c[0] : '— (금빛 받침)'}<br>사실: ${st.selF ? st.selF.c[0] : '— (파랑 받침)'}<br><small>둘을 고른 뒤 가운데 판단대에서 E</small>`; return `<b>${st.C.t}</b><br>${st.held ? '카드를 들었어요 → 맞는 바구니로!' : st.card && st.card.state === 'fall' ? (st.card.y <= REACH ? '카드 밑에서 E 로 집어요!' : '카드 밑으로 가요 — 내려오면 집을 수 있어요') : ''}`; }
  /* ── 한 틀 ── */
  function move(o, tx, tz, sp, dt, ch) { const dx = tx - o.x, dz = tz - o.z, d = Math.hypot(dx, dz); if (d < .08) return 0; const s = Math.min(d, sp * dt); o.x += dx / d * s; o.z += dz / d * s; turnChibi(ch, dx, dz, dt * 10); return d; }
  function inpDir() { const k = H.keys; return [((k.has('arrowright') || k.has('d')) ? 1 : 0) - ((k.has('arrowleft') || k.has('a')) ? 1 : 0), ((k.has('arrowdown') || k.has('s')) ? 1 : 0) - ((k.has('arrowup') || k.has('w')) ? 1 : 0)]; }
  function autoMove() { if (st.phase === 'sort' && st.card && st.card.state !== 'done') { const cd = st.card; if (st.held) { const k = cd.c[1], b = BIN[k], d = Math.hypot(b[0] - P.x, b[1] - P.z); if (d < 1.6) { act(); return [0, 0]; } return [b[0] - P.x, (b[1] + 1.5) - P.z]; } const d = Math.hypot(cd.x - P.x, cd.z - P.z); if (d < 1.4) { if (cd.y <= REACH) act(); return [0, 0]; } return [cd.x - P.x, cd.z - P.z]; }
    if (st.phase === 'build') { const tp = st.C.c.find(c => c[1] === 'p'), tf = st.C.c.find(c => c[1] === 'f' && c[2] === tp[2]), want = [['p', tp], ['f', tf]]; for (const [kk, c] of want) { const sel = kk === 'p' ? st.selP : st.selF; if (!sel || sel.c !== c) { const s = stands.find(o => o.c === c); if (Math.hypot(s.x - P.x, s.z - P.z) < 1.8) { act(); return [0, 0]; } return [s.x - P.x, s.z - P.z]; } } const d = Math.hypot(P.x, P.z + 2.6); if (d < 1.4) { act(); return [0, 0]; } return [-P.x, -2.6 - P.z]; } return [0, 0]; }
  function sim(dt) { if (st.wait > 0) { st.wait -= dt; if (st.wait <= 0) { st.wait = 0; if (st.phase === 'between') nextCase(); else if (st.card && st.card.state === 'done') { dispose(st.card.sp); st.card = null; if (st.hp <= 0) finish(false); else spawn(); } } }
    let [dx, dz] = auto ? autoMove() : inpDir(); const len = Math.hypot(dx, dz); const sp = 6.2; if (len > .05 && (!auto || true)) { const k = auto ? 1 : 1 / Math.max(1, len); const tx = P.x + dx / (auto ? len : 1) * sp * dt * (auto ? 1 : 1), tz = P.z + dz / (auto ? len : 1) * sp * dt; P.x = tx; P.z = tz; turnChibi(me, dx, dz, dt * 12); }
    const r = Math.hypot(P.x, P.z); if (r > R_STAGE - .6) { P.x *= (R_STAGE - .6) / r; P.z *= (R_STAGE - .6) / r; } for (const k of ['p', 'f', 'x']) { const bx = P.x - BIN[k][0], bz = P.z - BIN[k][1], d = Math.hypot(bx, bz); if (d < 1.35) { P.x = BIN[k][0] + bx / d * 1.35; P.z = BIN[k][1] + bz / d * 1.35; } }
    const cd = st.card, b = st.bot;
    if (st.phase === 'sort' && cd) { if (cd.state === 'fall') { cd.y -= cd.sp_ * dt; if (cd.y <= FLOOR) { cd.y = FLOOR; resolve(null, null); } }
      else if (cd.state === 'held') { cd.x = P.x; cd.z = P.z; cd.y = 2.7; } else if (cd.state === 'botheld') { cd.x = B.x; cd.z = B.z; cd.y = 2.7; }
      if (cd.state === 'done' && cd.tx && cd.fly !== undefined) { cd.fly = Math.min(1, cd.fly + dt * 2.2); cd.x += (cd.tx[0] - cd.x) * Math.min(1, dt * 5); cd.z += (cd.tx[1] - cd.z) * Math.min(1, dt * 5); cd.y += (1.4 - cd.y) * Math.min(1, dt * 4); }
      cd.sp.position.set(cd.x, cd.y, cd.z);
      /* 로봇 심판 */
      if (cd.state === 'fall' && b.state === 'wait') { b.t -= dt; if (b.t <= 0) b.state = 'chase'; }
      if (b.state === 'chase' && cd.state === 'fall') { const d = move(B, cd.x, cd.z, 4.4, dt, bot); if (d < 1.2 && cd.y <= REACH) { cd.state = 'botheld'; cd.by = 'bot'; b.state = 'deliver'; const ok = Math.random() < MODES[mi].acc, ks = ['p', 'f', 'x'], wrong = ks.filter(q => q !== cd.c[1]); b.k = ok ? cd.c[1] : wrong[Math.floor(Math.random() * 2)]; actChibi(bot, 'place', .4); } }
      else if (b.state === 'deliver' && cd.state === 'botheld') { const bp = BIN[b.k], d = move(B, bp[0], bp[1] + 1.7, 4.4, dt, bot); if (d < .3 || Math.hypot(B.x - bp[0], B.z - bp[1]) < 2.0) resolve(b.k, 'bot'); }
      else if (b.state === 'return') { if (move(B, 8.2, -1.5, 4, dt, bot) < .1) b.state = 'idle'; } }
    else if (b.state !== 'idle') { if (move(B, 8.2, -1.5, 4, dt, bot) < .1) b.state = 'idle'; }
    if (st.phase === 'build') { st.t -= dt; if (st.t <= 0 && st.phase === 'build') { const tp = st.C.c.find(c => c[1] === 'p'); const f = st.C.c.find(c => c[1] === 'f' && c[2] === tp[2]); st.phase = 'between'; st.wait = 3.4; st.judged.push(`${st.C.t.replace(/[.?]$/, '')} → 그러므로 ${st.C.j[tp[2]]}.`); H.msg(`⏱ 시간이 다 됐어요 — 예를 들면 「${tp[0]}」 + 「${f[0]}」 → 그러므로 ${st.C.j[tp[2]]}`, 3200); } } }
  const CV = new T.Vector3(), LK = new T.Vector3(); let tt = 0;
  const G = {
    S, cam, H,
    enter() { H.show(true); H.clearPad(); const small = (b, w) => { b.style.minWidth = w + 'px'; b.style.height = w + 'px'; b.style.borderRadius = w / 2 + 'px'; b.style.fontSize = '14px'; };
      small(H.btn('l', '◀', 'arrowleft'), 56); small(H.btn('l', '▲', 'arrowup'), 56); small(H.btn('l', '▼', 'arrowdown'), 56); small(H.btn('l', '▶', 'arrowright'), 56); const e = H.btn('r', '집기<br>놓기 E', 'e', { big: 1, tap: () => act() }); e.style.minWidth = '84px'; e.style.height = '84px'; e.style.borderRadius = '42px';
      st = null; clearStands(); cam.position.set(-14, 9, 14); cam.lookAt(0, 1, -2); showStart(); },
    exit() { if (stopIntro) stopIntro(); H.hideCards(); H.show(false); H.msg(''); mode = 'idle'; },
    tick(dt) { tt += dt; crowd.forEach(c => animChibi(c, dt, 0, false)); animChibi(bot, dt, st && st.bot && ['chase', 'deliver', 'return'].includes(st.bot.state) ? 1.1 : 0, false);
      for (const k of ['p', 'f', 'x']) { const rg = binRing[k], near = mode === 'run' && Math.hypot(BIN[k][0] - P.x, BIN[k][1] - P.z) < 2.7 && st && st.held; rg.scale.setScalar(near ? 1.12 + Math.sin(tt * 8) * .05 : 1); }
      stands.forEach(s => { s.ring.rotation.z += dt; });
      if (st && mode === 'run') { const n = auto ? 8 : 1; for (let q = 0; q < n && mode === 'run'; q++) sim(auto ? .05 : dt); if (mode === 'run') H.side(side()); }
      if (st && st.k >= 0 || mode === 'ready') { me.position.set(P.x, 0, P.z); bot.position.set(B.x, 0, B.z); const mv = mode === 'run' && (inpDir()[0] || inpDir()[1] || auto); animChibi(me, dt, mv ? 1.1 : 0, false); }
      if (mode === 'intro' || mode === 'menu') return;
      const asp = cam.aspect || 1.5, k = 1 + Math.max(0, 1.3 - asp) * 1.7; CV.set(P.x * .65, 5.6 * k, P.z + 9.5 * k); cam.position.lerp(CV, Math.min(1, dt * 4)); LK.set(P.x * .65, 1.5, P.z - 5); cam.lookAt(LK); W.follow(P); },
    test: { st: () => st, mode: () => mode, begin, auto: () => { auto = true; } },
  };
  return G;
}
