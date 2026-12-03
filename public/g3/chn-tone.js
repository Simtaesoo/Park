/* 중국어관 · 성조 리듬 런 (3D) — 중국어 발음 · 성조(4성)
   - 내 캐릭터가 등롱 밤거리를 일정한 빠르기로 달린다. 박자에 맞춰 음절 발판이 다가오고, 닿기 약 2초 전에 그 음절의 성조 곡선 소리(허밍)가 난다.
     소리를 듣고 1~4 키(D F J K · 1 2 3 4 · 휴대폰 단추 넷)를 발판에 닿는 때에 누르면 발판이 그 성조 모양의 언덕으로 솟아 캐릭터가 그 모양대로 타고 넘는다.
     틀리거나 놓치면 발판이 붉게 굳고 콤보가 끊긴다. 로봇 러너가 옆 길에서 같은 음절을 풀고(연습 85 % · 듣기만 72 %) 점수를 겨룬다.
   - 모양: 1성 높고 평평(오도 55) · 2성 올라감(35) · 3성 내려갔다 올라감(214) · 4성 떨어짐(51). 오도 값 → 높이 = 1.2 + (값 - 3) × 0.5 m. 앞뒤는 땅과 부드럽게 이어 줌.
   - 소리: 옛 games/chn-tone 의 hum() 그대로 — 오도 곡선을 따라 높낮이가 바뀌는 톱니파 허밍을 Web Audio 로 만든다(원어민 발음이 아님, 화면에 밝힘).
   - 음절 24개(한자 · 병음 · 성조 · 뜻)는 옛 W 그대로(一 처럼 성조가 바뀌는 글자 없음). 모드: 연습 = 한자 · 병음(성조 표시 뺌) · 뜻 + 소리 / 듣기만 = 글자 없이 소리만.
   - 모형의 한계: 오도 표기는 높낮이의 단순한 모양이고 소리 길이는 놀이용(연속해서 읽을 때의 성조 변화 · 경성은 다루지 않음). */
import { hud, stage, label, rec, flyover, tex } from './kit.js';
/* [한자, 성조 표시 병음, 성조, 뜻] — 옛 games/chn-tone/index.html 의 W 그대로 */
export const WD = [['妈', 'mā', 1, '엄마'], ['麻', 'má', 2, '삼(마)'], ['马', 'mǎ', 3, '말'], ['骂', 'mà', 4, '꾸짖다'], ['书', 'shū', 1, '책'], ['茶', 'chá', 2, '차'], ['水', 'shuǐ', 3, '물'], ['看', 'kàn', 4, '보다'],
  ['他', 'tā', 1, '그'], ['来', 'lái', 2, '오다'], ['好', 'hǎo', 3, '좋다'], ['是', 'shì', 4, '~이다'], ['吃', 'chī', 1, '먹다'], ['学', 'xué', 2, '배우다'], ['我', 'wǒ', 3, '나'], ['去', 'qù', 4, '가다'],
  ['高', 'gāo', 1, '높다'], ['年', 'nián', 2, '해 · 년'], ['写', 'xiě', 3, '쓰다'], ['卖', 'mài', 4, '팔다'], ['飞', 'fēi', 1, '날다'], ['钱', 'qián', 2, '돈'], ['你', 'nǐ', 3, '너'], ['在', 'zài', 4, '~에 있다']];
export const CH = { 1: [5, 5], 2: [3, 5], 3: [2, 1, 4], 4: [5, 1] };
export const LV = v => 140 * 2 ** ((v - 1) / 6);
const strip = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
const TC = { 1: '#ff6b6b', 2: '#ffb347', 3: '#4fcf6a', 4: '#4d96ff' }, TN = { 1: '높고 평평', 2: '올라감', 3: '내려갔다 올라감', 4: '떨어짐' }, TI = { 1: '‾', 2: '／', 3: '⌄', 4: '＼' };
const NN = 32, T0 = 3.6, LEAD = 2.0, VEL = 10, LP = 7, LANE = [0, 6.5], HB = 1.2, HK = .5;
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = (a, b) => a + Math.random() * (b - a), gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / .75;
const MODES = [{ name: '🎧 연습 — 소리 + 글자', tip: '한자 · 병음(성조 표시 없이) · 뜻이 보이고 소리가 나요', show: 1, p: .85 }, { name: '👂 듣기만 — 소리만', tip: '글자 없이 소리의 높낮이만 듣고 성조를 맞혀요', show: 0, p: .72 }];
/* 발판 언덕의 높이: u(0 ~ LP m) → 높이(m). 가운데 5.2 m 는 오도 곡선, 앞뒤 끝은 땅과 이어 준다 */
const sm = x => x * x * (3 - 2 * x);
export function prof(tone, u) { const a = .9, b = LP - .9, pts = CH[tone], H = v => HB + (v - 3) * HK, f = s => { const x = s * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(x)); return H(pts[i] + (pts[i + 1] - pts[i]) * (x - i)); };
  if (u <= a) return sm(Math.max(0, u / a)) * f(0); if (u >= b) return sm(Math.max(0, (LP - u) / (LP - b))) * f(1); return f((u - a) / (b - a)); }
function makePlan() { const per = [1, 2, 3, 4].map(t => WD.filter(w => w[2] === t)); let deck = []; for (let t = 0; t < 4; t++) { let a = []; while (a.length < NN / 4) a = a.concat(shuffle(per[t])); deck = deck.concat(a.slice(0, NN / 4)); }
  for (let tr = 0; tr < 40; tr++) { deck = shuffle(deck); if (deck.every((w, i) => !i || w[0] !== deck[i - 1][0])) break; }
  let T = T0; return deck.map((w, i) => { const n = { w, tone: w[2], T, k: [0, 0], ok: [false, false], bad: [false, false], done: false, played: false, rT: T + gauss() * .12, rDone: false, rOk: false }; T += 1.8 - .65 * i / (NN - 1); return n; }); }

export function create(ctx) {
  const { T, chibi, look, randLook, animChibi } = ctx;
  const W = stage(T, { sky: ['#140d3c', '#5a3a78'], ground: '#2d2650', fog: [60, 190], sun: 1.2 }), { S, cam, add, lam } = W;
  S.children.forEach(c => { if (c.isHemisphereLight) { c.intensity = 1.05; c.color.set('#c8c0ff'); c.groundColor.set('#503a68'); } if (c.isDirectionalLight) c.color.set('#bcc8ff'); });
  const H = hud({ title: '🎶 성조 리듬 런', exit: () => ctx.exit() });
  if (!document.getElementById('ct-css')) { const s = document.createElement('style'); s.id = 'ct-css'; s.textContent = `#g3 .ct{position:absolute;left:50%;top:60px;transform:translateX(-50%);width:min(620px,calc(100% - 14px));text-align:center;pointer-events:none}
#g3 .ct .c{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}#g3 .ct .c b{border-radius:12px;padding:4px 2px;color:#1a0a0a;font-size:clamp(11px,2.9vw,14px);line-height:1.25;box-shadow:0 4px 12px rgba(0,0,0,.3)}#g3 .ct .c b i{display:block;font-style:normal;font-size:clamp(15px,4vw,20px)}
#g3 .ct .r{margin-top:6px;display:inline-block;border-radius:12px;padding:5px 12px;font-weight:800;font-size:clamp(13px,3.3vw,16px);color:#fff;box-shadow:0 4px 12px rgba(0,0,0,.3)}#g3 .ct .r.ok{background:#1f9a60}#g3 .ct .r.no{background:#c4453a}#g3 .ct .r.gd{background:#d08a10}
#g3 .ct small{display:block;margin-top:4px;color:#e8defa;text-shadow:0 1px 3px rgba(0,0,0,.7);font-size:11px}@media(max-width:620px){#g3 .ct{top:150px}}`; document.head.appendChild(s); }
  const B = document.createElement('div'); B.className = 'ct'; B.hidden = true; H.root.appendChild(B);
  B.innerHTML = `<div class="c">${[1, 2, 3, 4].map(t => `<b style="background:${TC[t]}"><i>${TI[t]}</i>${t}성 ${TN[t]}</b>`).join('')}</div><div class="rr"></div><small>소리: 성조 곡선을 따라 높낮이가 바뀌는 허밍(원어민 발음이 아님)</small>`;
  const RR = B.querySelector('.rr');
  const M4 = new T.Matrix4(), Qn = new T.Quaternion(), V = new T.Vector3(), SC = new T.Vector3(), EU = new T.Euler();
  /* ── 밤거리 ── */
  const RL = 700, tiles = tex(T, 256, 256, (g, w, h) => { g.fillStyle = '#5a5470'; g.fillRect(0, 0, w, h); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#645e7c' : '#544e6a'; g.fillRect(x * 64 + 3, y * 64 + 3, 58, 58); } for (let i = 0; i < 300; i++) { g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
  tiles.wrapS = tiles.wrapT = T.RepeatWrapping; tiles.repeat.set(4, RL / 6); const road = add(new T.BoxGeometry(13.4, .1, RL), new T.MeshLambertMaterial({ map: tiles }), 3.25, .05, -RL / 2 + 30, S, false); road.receiveShadow = true;
  for (const x of [-3.5, 10]) add(new T.BoxGeometry(.5, .3, RL), '#b8362e', x, .15, -RL / 2 + 30, S, false); for (const x of [1.625 + 0, 4.875 + 0]) { /* 길 사이 금빛 줄 */ }
  add(new T.BoxGeometry(.12, .02, RL), '#e8c060', 3.25, .11, -RL / 2 + 30, S, false);
  { const nS = 380, g = new T.BufferGeometry(), p = new Float32Array(nS * 3); for (let i = 0; i < nS; i++) { const a = rnd(0, Math.PI * 2), e = rnd(.12, 1.4), r = 600; p[i * 3] = Math.cos(a) * Math.cos(e) * r; p[i * 3 + 1] = Math.sin(e) * r; p[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r; }
    g.setAttribute('position', new T.BufferAttribute(p, 3)); var stars = new T.Points(g, new T.PointsMaterial({ color: '#ffffff', size: 2.2, sizeAttenuation: false, fog: false })); S.add(stars);
    var moon = new T.Mesh(new T.SphereGeometry(26, 24, 16), new T.MeshBasicMaterial({ color: '#fff3cc', fog: false })); S.add(moon); var halo = new T.Mesh(new T.SphereGeometry(40, 24, 16), new T.MeshBasicMaterial({ color: '#ffe8a0', transparent: true, opacity: .16, fog: false, depthWrite: false })); S.add(halo); }
  /* 등롱 · 가로등 · 대나무 · 탑 */
  const lantM = new T.MeshBasicMaterial({ color: '#ff4a38' }), goldM = lam('#d8a830'), redM = lam('#a8342c');
  { const nL = 60, lg = new T.InstancedMesh(new T.SphereGeometry(.34, 14, 10), lantM, nL * 2 + 120), cap = new T.InstancedMesh(new T.CylinderGeometry(.2, .2, .1, 10), goldM, nL * 2 + 120); let n = 0, m = 0;
    for (let i = 0; i < nL; i++) for (const x of [-5.4, 12]) { const z = -i * 11 + 8; add(new T.CylinderGeometry(.12, .16, 5.6, 6), redM, x, 2.8, z, S); add(new T.BoxGeometry(1.9 * (x < 0 ? 1 : -1), .12, .12), redM, x * 1 + (x < 0 ? .95 : -.95), 5.5, z, S, false);
      const lx = x + (x < 0 ? 1.4 : -1.4); lg.setMatrixAt(n, M4.compose(V.set(lx, 4.9, z), Qn.identity(), SC.set(1, 1.25, 1))); cap.setMatrixAt(n++, M4.compose(V.set(lx, 5.35, z), Qn.identity(), SC.set(1, 1, 1))); }
    for (let k = 0; k < 20; k++) { const z = -k * 33 - 6; for (let j = 0; j < 6; j++) { const u = (j + .5) / 6, x = -3.5 + u * 13.5, y = 9.2 - Math.sin(u * Math.PI) * 1.2; lg.setMatrixAt(n, M4.compose(V.set(x, y, z), Qn.identity(), SC.set(.8, 1, .8))); cap.setMatrixAt(n++, M4.compose(V.set(x, y + .3, z), Qn.identity(), SC.set(.8, 1, .8))); } }
    lg.count = cap.count = n; S.add(lg, cap); }
  { const nB = 150, bb = new T.InstancedMesh(new T.CylinderGeometry(.12, .15, 1, 6), lam('#4a9a5a'), nB), bl = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), lam('#5ab06a'), nB);
    for (let i = 0; i < nB; i++) { const side = i % 2 ? 1 : -1, x = side < 0 ? -rnd(8, 30) : rnd(14.5, 36), z = rnd(30, -RL + 40), h = rnd(5, 11); EU.set(rnd(-.06, .06), 0, rnd(-.06, .06)); bb.setMatrixAt(i, M4.compose(V.set(x, h / 2, z), Qn.setFromEuler(EU), SC.set(1, h, 1))); bl.setMatrixAt(i, M4.compose(V.set(x, h, z), Qn.identity(), SC.set(.9, 1.3, .9))); }
    bb.castShadow = true; S.add(bb, bl); }
  function pagoda(x, z, s) { const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); S.add(g); add(new T.BoxGeometry(8, .8, 8), '#6a6480', 0, .4, 0, g); let y = .8, w = 6;
    for (let k = 0; k < 4; k++) { add(new T.BoxGeometry(w, 2.4, w), '#b8362e', 0, y + 1.2, 0, g); add(new T.BoxGeometry(w * .5, .9, w + .05), new T.MeshBasicMaterial({ color: '#ffd878' }), 0, y + 1.3, 0, g, false); const r = add(new T.ConeGeometry(w * .95, 1.5, 4), '#2c2a48', 0, y + 3.1, 0, g); r.rotation.y = Math.PI / 4; y += 3; w *= .82; }
    add(new T.CylinderGeometry(.08, .12, 2.4, 6), goldM, 0, y + .7, 0, g); add(new T.SphereGeometry(.4, 10, 8), goldM, 0, y + 2.1, 0, g); }
  for (let i = 0; i < 9; i++) { pagoda(i % 2 ? rnd(24, 34) : -rnd(24, 34) - 2, -i * 85 - 20, rnd(.9, 1.3)); }
  function pailou(z, txt) { const g = new T.Group(); g.position.z = z; S.add(g); for (const x of [-3.9, 10.4]) add(new T.CylinderGeometry(.42, .5, 9, 10), redM, x, 4.5, 0, g); add(new T.BoxGeometry(15.2, 1.1, 1), redM, 3.25, 8.6, 0, g); add(new T.BoxGeometry(16.6, .3, 1.8), '#2c2a48', 3.25, 9.3, 0, g);
    const r = add(new T.ConeGeometry(9.5, 1.6, 4), '#2c2a48', 3.25, 10.2, 0, g); r.rotation.y = Math.PI / 4; r.scale.set(1.6, 1, .35); const t = label(T, [[txt, 78, '#ffe27a']], 520, 120, null, 1); t.position.set(3.25, 8.6, .6); g.add(t); }
  pailou(6, '성조 리듬'); pailou(-VEL * (T0 + 1.8 * 31 - .65 * 15.5 + 3), '결승');
  const fans = []; for (let i = 0; i < 12; i++) { const c = chibi(randLook()), side = i % 2 ? 1 : -1; c.position.set(side < 0 ? -rnd(5.4, 6.4) : rnd(11.8, 12.8), 0, -rnd(14, 440)); c.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2; c.scale.setScalar(1.1); S.add(c); fans.push(c); }
  /* ── 발판과 성조 언덕 ── */
  const hillG = {}, hillM = {}, padG = new T.BoxGeometry(4.2, .14, LP - .6), padM = { q: lam('#9a5a78'), ok: lam('#3a9a62'), no: lam('#c0463c') };
  const hill = t => hillG[t] || (hillG[t] = (() => { const sh = new T.Shape(), n = 28; sh.moveTo(0, 0); for (let i = 0; i <= n; i++) sh.lineTo(i * LP / n, Math.max(.02, prof(t, i * LP / n))); sh.lineTo(LP, 0); sh.closePath(); const g = new T.ExtrudeGeometry(sh, { depth: 4, bevelEnabled: false, steps: 1 }); g.rotateY(Math.PI / 2); g.translate(-2, 0, 0); return g; })());
  const hillMat = t => hillM[t] || (hillM[t] = new T.MeshPhongMaterial({ color: TC[t], emissive: TC[t], emissiveIntensity: .22, shininess: 40 }));
  const ink = '"PingFang SC","Noto Sans SC","Microsoft YaHei","Noto Sans CJK SC","Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif';
  function noteLab(n, ph, mode) { const w = n.w; if (ph === 'q') return mode.show ? label(T, [[w[0], 110, '#fff6e0'], [strip(w[1]), 50, '#ffd878'], [w[3], 40, '#fff']], 340, 300, 'rgba(60,20,40,.88)', .75) : label(T, [['♪', 130, '#ffd878'], ['소리를 들어요', 38, '#fff']], 340, 240, 'rgba(60,20,40,.88)', .75);
    const col = n.mark === 'ok' ? '#1d6a42' : '#8a2a22'; return label(T, [[w[1] + '  ' + w[2] + '성', 66, '#fff'], [w[0] + '  ' + w[3], 44, '#fff']], 400, 190, col, .8); }
  const lanesG = new T.Group(); S.add(lanesG); let NT = [], PLAN = [];
  function build(plan, demo) { while (lanesG.children.length) lanesG.remove(lanesG.children[0]); PLAN = plan; NT = plan;
    plan.forEach((n, i) => { if (demo && i < 4) { n.tone = i + 1; n.w = WD.filter(w => w[2] === n.tone)[0]; } const z0 = -VEL * n.T + LP / 2; n.z0 = z0; n.parts = LANE.map((x, li) => { const g = new T.Group(); g.position.set(x, 0, z0); lanesG.add(g);
        const pad = new T.Mesh(padG, padM.q); pad.position.set(0, .07, -LP / 2); pad.receiveShadow = true; g.add(pad); const hl = new T.Mesh(hill(n.tone), hillMat(n.tone)); hl.scale.y = .001; hl.castShadow = true; hl.visible = false; g.add(hl);
        const bar = new T.Mesh(new T.BoxGeometry(4.2, .04, .3), new T.MeshBasicMaterial({ color: '#ffd878' }), 0, .17, -LP / 2); bar.position.set(0, .16, -LP / 2); g.add(bar);
        let sp = null; if (li === 0) { sp = noteLab(n, 'q', MODES[mi]); sp.position.set(0, 6.4, -LP / 2); g.add(sp); } return { g, pad, hl, sp }; }); n.mark = null;
      if (demo && i < 4) { n.ok = [true, true]; n.k = [1, 1]; n.parts.forEach(p => { p.hl.visible = true; p.hl.scale.y = 1; p.pad.material = padM.ok; }); } }); }
  /* ── 소리: 옛 hum() 그대로 ── */
  let ac = null; function hum(t) { if (!ac) return; try { const at = ac.currentTime + .02, pts = CH[t], dur = t === 3 ? .7 : .55, o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(); o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 1100;
      pts.forEach((v, i) => o.frequency[i ? 'linearRampToValueAtTime' : 'setValueAtTime'](LV(v), at + dur * i / (pts.length - 1))); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.18, at + .04); g.gain.setValueAtTime(.18, at + dur - .08); g.gain.linearRampToValueAtTime(0, at + dur); o.connect(f).connect(g).connect(ac.destination); o.start(at); o.stop(at + dur + .02); } catch (e) {} }
  /* ── 달리는 둘 ── */
  const me = chibi(look()), bot = chibi({ skin: '#a9b8c8', hair: '#4a5a6a', hairStyle: 'cap', capColor: '#d8a830', robe: '#d8a830', pants: '#3a4658', glasses: 1 }); me.rotation.y = bot.rotation.y = Math.PI; me.scale.setScalar(1.2); bot.scale.setScalar(1.2); S.add(me, bot);
  me.position.x = LANE[0]; bot.position.x = LANE[1]; const bl = label(T, [['로봇 러너', 40, '#1d2a3a']], 280, 70, 'rgba(255,251,242,.92)', .55); bl.position.set(0, 3.2, 0); bot.add(bl);
  const bits = []; for (let i = 0; i < 30; i++) { const m = new T.Mesh(new T.BoxGeometry(.18, .18, .03), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true })); m.visible = false; S.add(m); bits.push({ m, v: new T.Vector3(), life: 0 }); }
  function burst(x, y, z, cols) { for (const b of bits) { b.life = rnd(.6, 1.1); b.m.visible = true; b.m.position.set(x + rnd(-.5, .5), y, z + rnd(-.5, .5)); b.m.material.color.set(cols[Math.floor(Math.random() * cols.length)]); b.m.material.opacity = 1; b.v.set(rnd(-3, 3), rnd(3, 6.5), rnd(-3, 3)); } }
  /* ── 상태 ── */
  let mode = 'idle', st = null, mi = 0, stopIntro = null, auto = false;
  const showR = (k, t, ms = 1300) => { RR.innerHTML = `<div class="r ${k}">${t}</div>`; if (st) st.rT = ms / 1000; };
  const showStart = () => { mode = 'menu'; B.hidden = true; const R = rec.get('chn-tone');
    H.start({ sub: '소리의 <b>높낮이</b>를 듣고 알맞은 성조를 눌러, 그 모양의 언덕을 타고 넘어요 · 로봇 러너와 점수 대결', rec: MODES.map((m, i) => R['m' + i] ? `${m.name.slice(2, 4)} 최고 ${R['m' + i]}점` : '').filter(Boolean).join(' · '),
      how: ['스피커를 켜 주세요 🔊 발판이 오기 2초쯤 전에 그 음절의 <b>성조 소리</b>(허밍)가 나요.', '<b>1 · 2 · 3 · 4</b> 키(또는 <b>D F J K</b>, 휴대폰은 아래 단추)를 발판에 <b>닿는 때</b>에 눌러요.', '1성 ‾ 높고 평평 · 2성 ／ 올라감 · 3성 ⌄ 내려갔다 올라감 · 4성 ＼ 떨어짐', '맞으면 발판이 그 모양의 언덕으로 솟고 캐릭터가 타고 넘어요. 틀리면 붉게 굳고 콤보가 끊겨요. 로봇 러너보다 점수를 높여요.'],
      modes: MODES.map((m, i) => ({ name: m.name + (R['m' + i] ? ` · 내 최고 ${R['m' + i]}점` : ''), tip: m.tip, go: () => begin(i) })), intro: cb => intro(cb) }); };
  function intro(cb) { mode = 'intro'; B.hidden = true; mi = 0; build(makePlan(), true); me.position.set(0, 0, -2); bot.position.set(LANE[1], 0, -2); stopIntro = flyover(T, cam, H, [
    { from: [16, 9, 14], to: [-3, 6, 4], look: [3, 2, -30], t: 2.8, cap: '등롱이 켜진 밤거리를 달리는 성조 리듬 런!' },
    { from: [-6, 4, -10], to: [8, 5.5, -46], look: [0, 1.5, -70], t: 3.4, cap: '1성 평평한 높은 길 · 2성 오르막 · 3성 내려갔다 오르기 · 4성 내리막' },
    { from: [6, 4, 8], to: [3, 3.4, -2], look: [3, 1.5, -22], t: 2.8, cap: '소리를 듣고 1~4 키를 맞는 때에 누르면 그 모양대로 타고 넘어요' }], () => { stopIntro = null; cb(); }); }
  function begin(i) { mi = i; if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } } ac && ac.resume && ac.resume(); build(makePlan(), false);
    st = { t: 0, combo: 0, best: 0, hit: 0, miss: 0, score: 0, rs: 0, rhit: 0, wrong: [], y: [0, 0], rT: 0, perfect: 0 }; me.position.set(LANE[0], 0, 0); bot.position.set(LANE[1], 0, 0); B.hidden = false; RR.innerHTML = ''; mode = 'ready'; cam.position.set(3, 5, 9);
    H.set('a', '🎶 콤보 0'); H.set('b', '정확도 -'); H.set('c', '⭐ 0 · 🤖 0'); H.set('d', ''); H.count(() => { mode = 'run'; }); }
  function end() { mode = 'over'; B.hidden = true; const tot = st.hit + st.miss, acc = tot ? Math.round(st.hit / tot * 100) : 0, win = st.score > st.rs, tie = st.score === st.rs; if (win) fans.forEach(f => ctx.actChibi(f, 'wave', 3));
    const R = rec.get('chn-tone'), k = 'm' + mi, old = R[k], best = st.score > (old || 0); if (best) { R[k] = st.score; rec.set('chn-tone', R); } const stars = acc >= 90 ? 3 : acc >= 70 ? 2 : acc >= 50 ? 1 : 0, wr = [...new Map(st.wrong.map(w => [w[0], w])).values()];
    H.end({ head: win ? '🏆 로봇 러너보다 점수가 높아요!' : tie ? '🤝 로봇 러너와 비겼어요' : '🤖 로봇 러너가 앞섰어요', lines: [`점수 ${st.score} (로봇 ${st.rs}) · 정확도 ${acc}% · ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}`, `최고 콤보 ${st.best} · 완벽 ${st.perfect}번`, best ? '🎉 내 최고 점수! (이 기기에만)' : old ? `내 최고 ${old}점` : ''].filter(Boolean),
      learn: [...(wr.length ? ['다시 들을 음절: ' + wr.map(w => `<b>${w[1]}</b> ${w[2]}성(${w[3]})`).join(' · ')] : ['틀린 음절이 없어요!']), '1성 ‾ 높고 평평(55) · 2성 ／ 올라감(35) · 3성 ⌄ 내려갔다 올라감(214) · 4성 ＼ 떨어짐(51)', '소리는 성조 곡선을 따라 높낮이가 바뀌는 허밍이에요(실제 원어민 발음이 아님)'],
      again: () => begin(mi), modes: showStart }); }
  function setNote(n, li, ok) { n.ok[li] = ok; n.bad[li] = !ok; const p = n.parts[li]; p.pad.material = ok ? padM.ok : padM.no; if (ok) p.hl.visible = true; }
  function reveal(n, ok) { n.mark = ok ? 'ok' : 'no'; const p = n.parts[0]; if (p.sp) { p.g.remove(p.sp); p.sp = noteLab(n, 'a', MODES[mi]); p.sp.position.set(0, 6.4, -LP / 2); p.g.add(p.sp); } }
  function press(t) { if (!st || mode !== 'run') return; const n = NT.filter(q => !q.done).sort((a, b) => Math.abs(a.T - st.t) - Math.abs(b.T - st.t))[0]; if (!n) return; const off = st.t - n.T; if (Math.abs(off) > .5) { showR('gd', '조금 더 기다려요 — 발판이 가까워지면 눌러요', 900); return; }
    n.done = true; const ok = t === n.tone, perf = Math.abs(off) < .15; setNote(n, 0, ok); reveal(n, ok);
    if (ok) { st.hit++; st.combo++; st.best = Math.max(st.best, st.combo); if (perf) st.perfect++; st.score += (perf ? 100 : 60) + Math.min(10, st.combo) * (perf ? 10 : 5); showR('ok', `${perf ? '완벽!' : '좋아요'} ${n.w[1]} ${n.w[2]}성`); burst(LANE[0], 2, me.position.z - 2, [TC[n.tone], '#ffe27a', '#ffffff']); if (st.combo % 4 === 0) fans.forEach((f, i) => i % 2 === (st.combo >> 2) % 2 && ctx.actChibi(f, 'wave', 1.4)); }
    else { st.miss++; st.combo = 0; st.wrong.push(n.w); showR('no', `✘ ${n.w[1]} 는 ${n.w[2]}성이에요 (누른 건 ${t}성)`, 2200); }
    ui(); }
  function ui() { const tot = st.hit + st.miss; H.set('a', `🎶 콤보 ${st.combo}`); H.set('b', `정확도 ${tot ? Math.round(st.hit / tot * 100) + '%' : '-'}`); H.set('c', `⭐ ${st.score} · 🤖 ${st.rs}`); }
  function sim(dt) { st.t += dt; for (const n of NT) { if (!n.played && st.t >= n.T - LEAD) { n.played = true; hum(n.tone); }
      if (auto && !n.done && Math.abs(st.t - n.T) < .06) press(n.tone);
      if (!n.done && st.t > n.T + .5) { n.done = true; st.miss++; st.combo = 0; st.wrong.push(n.w); setNote(n, 0, false); reveal(n, false); showR('no', `놓침 — ${n.w[1]} ${n.w[2]}성`, 1800); ui(); }
      if (!n.rDone && st.t >= n.rT) { n.rDone = true; n.rOk = Math.random() < MODES[mi].p; setNote(n, 1, n.rOk); if (n.rOk) { st.rs += 80; ctx.actChibi(bot, 'wave', .5); ui(); } } }
    if (st.rT > 0) { st.rT -= dt; if (st.rT <= 0) RR.innerHTML = ''; }
    for (const n of NT) for (let li = 0; li < 2; li++) n.k[li] += ((n.ok[li] ? 1 : 0) - n.k[li]) * Math.min(1, dt * 10);
    if (st.t > NT[NN - 1].T + 1.4) end(); }
  const CV = new T.Vector3(), LK = new T.Vector3();
  const groundY = (li, z, dt, cur) => { let tg = 0; for (const n of NT) { const u = n.z0 - z; if (u >= 0 && u <= LP && n.ok[li]) { tg = prof(n.tone, u) * n.k[li]; break; } } return cur + (tg - cur) * Math.min(1, dt * 22); };
  const G = {
    S, cam, H,
    enter() { H.show(true); H.clearPad(); for (const t of [1, 2]) H.btn('l', `${t}성<br>${TI[t]}`, 'tone' + t, { tap: () => press(t) }); for (const t of [3, 4]) H.btn('r', `${t}성<br>${TI[t]}`, 'tone' + t, { tap: () => press(t) });
      H.root.querySelectorAll('.pad button').forEach((b, i) => { b.style.background = TC[i + 1]; b.style.color = '#1a0a0a'; });
      H.onKey = (k, e) => { if (e.repeat) return; const t = { d: 1, f: 2, j: 3, k: 4, 1: 1, 2: 2, 3: 3, 4: 4 }[k]; if (t) press(t); };
      auto = false; st = null; mi = 0; build(makePlan(), true); me.position.set(0, 0, -2); bot.position.set(LANE[1], 0, -2); cam.position.set(16, 9, 14); cam.lookAt(3, 2, -30); showStart(); },
    exit() { if (stopIntro) stopIntro(); H.hideCards(); H.show(false); H.onKey = null; B.hidden = true; mode = 'idle'; },
    tick(dt) { fans.forEach(f => animChibi(f, dt, 0, false)); moon.position.copy(cam.position).add(V.set(-260, 190, -430)); halo.position.copy(moon.position); stars.position.copy(cam.position);
      for (const b of bits) if (b.life > 0) { b.life -= dt; b.v.y -= 9 * dt; b.m.position.addScaledVector(b.v, dt); b.m.rotation.z += dt * 8; b.m.material.opacity = Math.max(0, b.life); if (b.life <= 0) b.m.visible = false; }
      for (const n of NT) n.parts && n.parts.forEach((p, li) => { p.hl.scale.y = Math.max(.001, n.k[li]); p.hl.visible = n.k[li] > .01; });
      if (mode === 'intro' || mode === 'menu' || mode === 'idle' || !st) { animChibi(me, dt, 0); animChibi(bot, dt, 0); return; }
      if (mode === 'run') { const n = auto ? 6 : 1; for (let i = 0; i < n && mode === 'run'; i++) sim(dt); }
      const z = mode === 'run' || mode === 'over' ? -VEL * st.t : 0, sp = mode === 'run' ? 1.5 : 0;
      st.y[0] = groundY(0, z, dt, st.y[0]); st.y[1] = groundY(1, z, dt, st.y[1]); me.position.set(LANE[0], st.y[0], z); bot.position.set(LANE[1], st.y[1], z);
      animChibi(me, dt, sp, st.y[0] > .35); animChibi(bot, dt, sp, st.y[1] > .35);
      const nar = cam.aspect < 1; if (nar !== !!st.nar || cam.fov !== (nar ? 74 : 56)) { st.nar = nar; cam.fov = nar ? 74 : 56; cam.updateProjectionMatrix(); } CV.set(nar ? 4.6 : 9.2, nar ? 12 : 8.2 + st.y[0] * .3, z + (nar ? 17 : 13)); cam.position.lerp(CV, Math.min(1, dt * 8)); LK.set(nar ? 3.2 : 1.6, .8 + st.y[0] * .4, z - 8); cam.lookAt(LK); W.follow(me.position); },
    test: { st: () => st, mode: () => mode, auto: () => { auto = true; }, begin, press, plan: () => NT },
  };
  return G;
}
