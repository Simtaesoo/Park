/* 국어관 중2 · 품사 러너 (3D) — 문장 속 밑줄 낱말의 품사 알아보기(체언 · 용언 · 수식언 · 관계언 · 독립언, 9품사)
   - 내 캐릭터가 글자 마을의 공책 길(3갈래)을 달린다. 위에 문장 + 밑줄 낱말, 앞에서 품사 문 3개가 다가오고, 맞는 문 쪽 길로 옮겨 지나간다(← → / A D / 단추).
   - 맞히면 속도 · 점수가 오르고, 틀리면 느려지며 짧은 풀이(옛 games/kor-pos 의 문장 31개 · 품사 · 풀이를 그대로 사용).
   - 로봇 러너가 옆 길에서 같은 문에 맞히기도 틀리기도 하며 함께 달린다(쉬움 75 % · 전체 68 % 맞힘). 12문 지나 결승선에 먼저 닿으면 이겨요.
   - 모드: 쉬움 = 명사 · 대명사 · 동사 · 형용사 · 부사 5품사 문장만 / 전체 = 9품사 모두(같은 낱말이 문장에 따라 품사가 달라지는 짝 포함).
   - 헷갈리는 짝(형용사↔동사, 관형사↔대명사 · 수사 …)을 오답 문으로 우선 쓴다. 문 색은 품사마다 늘 같다.
   - 모형의 한계: 낱말의 품사는 문장 속 쓰임(뒤의 말 · 활용 · 조사)으로 정하는 것의 몇 가지 본보기일 뿐. 달리기 속도는 놀이용 값. */
import { hud, stage, label, rec, flyover, tex } from './kit.js';
const POS = [['명사', '체언'], ['대명사', '체언'], ['수사', '체언'], ['동사', '용언'], ['형용사', '용언'], ['관형사', '수식언'], ['부사', '수식언'], ['조사', '관계언'], ['감탄사', '독립언']];
const GROUP = Object.fromEntries(POS), EZ = ['명사', '대명사', '동사', '형용사', '부사'];
const COL = { 명사: '#e0903a', 대명사: '#d8607a', 수사: '#9a5ad0', 동사: '#2f7ad8', 형용사: '#22a07a', 관형사: '#b88a10', 부사: '#e0504a', 조사: '#5a6ad0', 감탄사: '#d84aa0' };
const CONF = { 대명사: ['명사', '관형사', '수사'], 관형사: ['대명사', '수사', '부사'], 수사: ['명사', '관형사', '대명사'], 형용사: ['동사', '부사', '관형사'], 동사: ['형용사', '명사', '부사'], 명사: ['대명사', '동사', '수사'], 부사: ['관형사', '형용사', '감탄사'], 조사: ['명사', '부사', '감탄사'], 감탄사: ['부사', '명사', '조사'] };
/* [앞, 밑줄 낱말, 뒤, 품사, 까닭] — 옛 games/kor-pos/index.html 의 Q 그대로 */
export const Q = [
  ['하늘이 ', '맑다', '.', '형용사', '대상의 성질·상태'], ['동생이 밥을 ', '먹는다', '.', '동사', '움직임 · -는다가 붙음'], ['', '나', '는 학생이다.', '대명사', '사람 이름을 대신함'],
  ['사과 ', '세', ' 개를 샀다.', '관형사', '뒤의 개(명사)를 꾸밈'], ['', '셋', '에 둘을 더하면 다섯이다.', '수사', '수량을 나타내고 조사가 붙음'], ['', '새', ' 옷을 입었다.', '관형사', '뒤의 옷을 꾸미고 모양이 안 바뀜'],
  ['아주 ', '빨리', ' 달렸다.', '부사', '달렸다(용언)를 꾸밈'], ['친구', '가', ' 왔다.', '조사', '체언 뒤에 붙어 관계를 나타냄'], ['', '와', ', 정말 멋지다!', '감탄사', '느낌을 나타내고 홀로 쓰임'],
  ['', '학교', '에 간다.', '명사', '사물·장소의 이름'], ['그는 ', '매우', ' 기뻤다.', '부사', '기뻤다를 꾸밈'], ['', '이것', '은 내 책이다.', '대명사', '사물을 가리켜 대신함'],
  ['그는 형제 중 ', '첫째', '이다.', '수사', '순서를 나타내고 조사가 붙음'], ['꽃이 ', '예쁘다', '.', '형용사', '상태 · -는다가 붙지 않음'], ['바람이 ', '분다', '.', '동사', '움직임'],
  ['', '어머나', ', 깜짝이야!', '감탄사', '놀람을 나타냄'], ['나', '도', ' 갈래.', '조사', '뜻을 더해 주는 보조사'], ['', '모든', ' 학생이 왔다.', '관형사', '학생을 꾸밈'],
  ['', '다섯', ' 명이 왔다.', '관형사', '뒤의 명(의존 명사)을 꾸밈'], ['사과 ', '다섯', '을 샀다.', '수사', '조사 을이 붙어 수량을 나타냄'], ['', '우리', '는 친구다.', '대명사', '사람을 대신함'],
  ['책을 ', '천천히', ' 읽었다.', '부사', '읽었다를 꾸밈'], ['', '저', ' 산이 높다.', '관형사', '뒤의 산을 꾸밈(가리키는 말)'], ['', '저', '는 학생입니다.', '대명사', '말하는 이를 대신하고 조사가 붙음'],
  ['물이 ', '끓는다', '.', '동사', '움직임 · -는다가 붙음'], ['방이 ', '조용하다', '.', '형용사', '상태'], ['', '사랑', '은 소중하다.', '명사', '추상적인 대상의 이름'],
  ['키가 ', '크다', '.', '형용사', '상태(-는다가 붙지 않음)'], ['아이가 쑥쑥 ', '큰다', '.', '동사', '자라는 움직임 · -ㄴ다가 붙음'], ['학교', '에서', ' 공부한다.', '조사', '장소를 나타내는 격 조사'],
  ['', '네', ', 알겠습니다.', '감탄사', '대답하는 말'],
];
const NQ = 12, LANE = [-3.4, 0, 3.4], ROBX = 11.5, GAP = 76, G0 = 62, FIN = G0 + GAP * (NQ - 1) + 70, gateS = k => G0 + GAP * k;
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = (a, b) => a + Math.random() * (b - a);
const MODES = [
  { name: '🌱 쉬움 — 5품사', tip: '명사 · 대명사 · 동사 · 형용사 · 부사 문장만, 문도 이 다섯 가지만', set: EZ, p: .75 },
  { name: '🔥 전체 — 9품사', tip: '관형사 · 수사 · 조사 · 감탄사까지, 같은 낱말 다른 품사 짝도 나와요', set: POS.map(p => p[0]), p: .68 },
];
function makeQs(mi) {
  const M = MODES[mi]; let pool = shuffle(Q.filter(q => M.set.includes(q[3]))); while (pool.length < NQ) pool = pool.concat(shuffle(Q.filter(q => M.set.includes(q[3]))));
  return pool.slice(0, NQ).map(q => { let d = shuffle(CONF[q[3]].filter(p => M.set.includes(p)));
    if (d.length < 2) d = d.concat(shuffle(M.set.filter(p => p !== q[3] && !d.includes(p)))); const order = shuffle([q[3], d[0], d[1]]); return { q, order, ans: order.indexOf(q[3]) }; });
}

export function create(ctx) {
  const { T, chibi, look, randLook, animChibi } = ctx;
  const W = stage(T, { sky: ['#6db8f0', '#ffe9c8'], ground: '#b5dc8c', fog: [70, 210] }), { S, cam, add, lam } = W;
  const H = hud({ title: '🏃 품사 러너', exit: () => ctx.exit() });
  /* ── 글자판(내 화면 위 문장 · 문 색 칩) ── */
  if (!document.getElementById('kp-css')) { const s = document.createElement('style'); s.id = 'kp-css'; s.textContent = `#g3 .kp{position:absolute;left:50%;top:60px;transform:translateX(-50%);width:min(620px,calc(100% - 14px));text-align:center;pointer-events:none}
#g3 .kp .s{background:rgba(255,251,242,.96);border-radius:16px;padding:8px 14px;font-weight:900;font-size:clamp(18px,4.6vw,28px);box-shadow:0 6px 18px rgba(0,0,0,.2);word-break:keep-all}#g3 .kp .s u{text-decoration:none;background:#ffe08a;border-radius:6px;padding:0 5px;box-shadow:inset 0 -4px 0 #e8b04a}
#g3 .kp .c{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:6px}#g3 .kp .c b{border-radius:12px;padding:5px 2px;color:#fff;font-size:clamp(14px,3.6vw,19px);text-shadow:0 1px 3px rgba(0,0,0,.4);border:3px solid transparent;opacity:.8}#g3 .kp .c b.me{border-color:#fff;opacity:1;box-shadow:0 0 0 3px rgba(20,30,50,.7),0 4px 14px rgba(0,0,0,.35);transform:translateY(-2px)}
#g3 .kp .r{margin-top:6px;display:inline-block;max-width:100%;border-radius:12px;padding:5px 12px;font-weight:800;font-size:clamp(13px,3.3vw,16px);color:#fff;box-shadow:0 4px 12px rgba(0,0,0,.25)}#g3 .kp .r.ok{background:#1f9a60}#g3 .kp .r.no{background:#c4453a}@media(max-width:620px){#g3 .kp{top:150px}}`; document.head.appendChild(s); }
  const B = document.createElement('div'); B.className = 'kp'; B.hidden = true; H.root.appendChild(B);
  /* ── 공책 길 · 먼 풍경 ── */
  const paper = tex(T, 256, 256, (g, w, h) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h); g.fillStyle = '#cfe0f0'; for (let y = 24; y < h; y += 32) g.fillRect(0, y, w, 3); g.fillStyle = 'rgba(180,150,110,.12)'; for (let i = 0; i < 40; i++) g.fillRect(Math.random() * w, Math.random() * h, 2, 2); });
  paper.wrapS = paper.wrapT = T.RepeatWrapping; const RL = 1100; paper.repeat.set(1, RL / 8);
  const roadM = new T.MeshLambertMaterial({ map: paper });
  { const r = add(new T.BoxGeometry(10.6, .1, RL), roadM, 0, .05, -RL / 2 + 20, S, false); r.receiveShadow = true;
    const r2 = add(new T.BoxGeometry(3.6, .1, RL), roadM, ROBX, .05, -RL / 2 + 20, S, false); r2.receiveShadow = true;
    for (const x of [-5.5, 5.5, ROBX - 1.95, ROBX + 1.95]) add(new T.BoxGeometry(.3, .24, RL), '#d9863a', x, .12, -RL / 2 + 20, S, false);
    const dash = new T.InstancedMesh(new T.BoxGeometry(.14, .03, 2), lam('#e0584a'), 2 * 300), M4 = new T.Matrix4(); let n = 0;
    for (const x of [-1.7, 1.7]) for (let i = 0; i < 300; i++) { M4.makeTranslation(x, .11, 18 - i * 3.6); dash.setMatrixAt(n++, M4); } S.add(dash); }
  /* 먼 언덕 · 나무 · 책 더미 · 연필 · 떠다니는 글자 */
  const hillC = ['#8ec47a', '#a6d48a', '#7ab468'];
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = rnd(230, 330), s = rnd(40, 90); add(new T.SphereGeometry(s, 16, 8), hillC[i % 3], Math.cos(a) * r, -s * .55, Math.sin(a) * r - 450, S, false); }
  const M4 = new T.Matrix4(), Qn = new T.Quaternion(), V = new T.Vector3(), SC = new T.Vector3(), EU = new T.Euler(), CL = new T.Color();
  { const nT = 220, trunk = new T.InstancedMesh(new T.CylinderGeometry(.22, .3, 1, 6), lam('#7a5232'), nT), l1 = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), lam('#4aa860'), nT), l2 = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), lam('#78c874'), nT);
    for (let i = 0; i < nT; i++) { const side = i % 2 ? 1 : -1, x = side < 0 ? -rnd(9, 44) : rnd(16.5, 52), z = rnd(30, -RL + 50), s = rnd(1.1, 2.4);
      trunk.setMatrixAt(i, M4.compose(V.set(x, s * .9, z), Qn.identity(), SC.set(s, s * 1.8, s))); l1.setMatrixAt(i, M4.compose(V.set(x, s * 2.4, z), Qn.identity(), SC.set(s * 1.5, s * 1.3, s * 1.5))); l2.setMatrixAt(i, M4.compose(V.set(x + s * .35, s * 3.2, z - s * .2), Qn.identity(), SC.set(s, s, s))); }
    for (const m of [trunk, l1, l2]) { m.castShadow = true; S.add(m); } }
  { const nB = 150, bk = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), lam('#ffffff'), nB), bc = ['#d8504a', '#3a80d8', '#e8b030', '#38a870', '#8a5ad0', '#e07a30'];
    for (let i = 0; i < nB; i++) { const side = i % 2 ? 1 : -1, st = Math.floor(i / 3), x = (side < 0 ? -8 - (st * 7 % 5) : 17.5 + (st * 5 % 6)) + rnd(-.3, .3), z = 10 - (st * 21.7) % (RL - 20), lv = i % 3, sx = rnd(1.8, 2.6), sz = rnd(1.3, 1.9);
      EU.set(0, rnd(-.35, .35), 0); bk.setMatrixAt(i, M4.compose(V.set(x, .3 + lv * .5, z), Qn.setFromEuler(EU), SC.set(sx, .5, sz))); bk.setColorAt(i, CL.set(bc[(i * 7 + st) % bc.length])); }
    bk.castShadow = true; S.add(bk); }
  { const nP = 44, body = new T.InstancedMesh(new T.CylinderGeometry(.35, .35, 1, 6), lam('#ffffff'), nP), tip = new T.InstancedMesh(new T.ConeGeometry(.35, .6, 6), lam('#f3d6a8'), nP), lead = new T.InstancedMesh(new T.ConeGeometry(.12, .2, 6), lam('#2a2420'), nP), pc = ['#f0c030', '#e85a4a', '#3a90e0', '#40b878'];
    for (let i = 0; i < nP; i++) { const side = i % 2 ? 1 : -1, x = side < 0 ? -rnd(11, 22) : rnd(20, 30), z = rnd(0, -RL + 40), h = rnd(5, 11); EU.set(0, 0, rnd(-.12, .12));
      body.setMatrixAt(i, M4.compose(V.set(x, h / 2, z), Qn.setFromEuler(EU), SC.set(1, h, 1))); body.setColorAt(i, CL.set(pc[i % 4])); tip.setMatrixAt(i, M4.compose(V.set(x, h + .3, z), Qn.setFromEuler(EU), SC.set(1, 1, 1))); lead.setMatrixAt(i, M4.compose(V.set(x, h + .7, z), Qn.setFromEuler(EU), SC.set(1, 1, 1))); }
    for (const m of [body, tip, lead]) { m.castShadow = true; S.add(m); } }
  const floaters = []; { const hs = ['가', '나', '품', '사', '말', '글', '꽃', '책', '문', '길', '낱', '뜻', 'ㅎ', 'ㄱ', 'ㅏ', '이', '는', '다'], fc = ['#e0584a', '#3a80d8', '#e8a020', '#38a870', '#8a5ad0'];
    for (let i = 0; i < 46; i++) { const s = label(T, [[hs[i % hs.length], 120, fc[i % fc.length]]], 170, 170, null, 1.1); const side = i % 2 ? 1 : -1; s.position.set(side < 0 ? -rnd(7, 24) : rnd(17, 34), rnd(5, 14), -rnd(0, RL - 40)); s.material.opacity = .85; S.add(s); floaters.push([s, s.position.y, rnd(0, 6)]); } }
  /* 출발 · 결승 아치 */
  function arch(s, txt, col) { const g = new T.Group(); g.position.z = -s; S.add(g); for (const x of [-5.9, 5.9]) add(new T.CylinderGeometry(.22, .26, 5.6, 8), '#7a5232', x, 2.8, 0, g);
    add(new T.BoxGeometry(12.6, 1.4, .4), col, 0, 5.8, 0, g); const t = label(T, [[txt, 96, '#fff']], 560, 150, null, .9); t.position.set(0, 5.8, .3); g.add(t); return g; }
  arch(1, '출발', '#2f7ad8');
  { const fg = arch(FIN, '결승', '#2a2a2a'); const ck = tex(T, 256, 64, (g, w, h) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#111' : '#fff'; g.fillRect(i * 16, j * 16, 16, 16); } });
    const band = add(new T.PlaneGeometry(10.6, .22 * 4.1), new T.MeshBasicMaterial({ map: ck }), 0, .13, 0, fg, false); band.rotation.x = -Math.PI / 2; band.position.z = 0; }
  /* 응원단 */
  const fans = []; for (let i = 0; i < 16; i++) { const c = chibi(randLook()), side = i % 2 ? 1 : -1; c.position.set(side < 0 ? -rnd(6.4, 7.6) : rnd(14.6, 15.8), 0, -(G0 + (i >> 1) * 78 + rnd(-8, 8))); c.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2; c.scale.setScalar(1.1); S.add(c); fans.push(c); }
  /* 깃발 줄(길 위 한 줄) */
  { const poleG = new T.CylinderGeometry(.1, .12, 6, 6), nF = 14 * 12, fl = new T.InstancedMesh(new T.ConeGeometry(.4, .8, 3), new T.MeshLambertMaterial({ color: '#ffffff', side: T.DoubleSide }), nF), fc = ['#e0584a', '#f0c030', '#3a90e0', '#40b878', '#c05ad0']; let n = 0;
    for (let k = 0; k < NQ; k++) { const z = -(gateS(k) + 38); for (const x of [-6.2, 6.2]) add(poleG, '#7a5232', x, 3, z);
      for (let i = 0; i < 14; i++) { const u = (i + .5) / 14, x = -6.2 + u * 12.4, y = 5.7 - Math.sin(u * Math.PI) * 1.1 - .4; EU.set(Math.PI, 0, 0); fl.setMatrixAt(n, M4.compose(V.set(x, y, z), Qn.setFromEuler(EU), SC.set(1, 1, 1))); fl.setColorAt(n++, CL.set(fc[i % 5])); } }
    S.add(fl); }
  /* ── 문(품사) ── */
  const signM = {}, leafM = {}, postG = new T.CylinderGeometry(.14, .17, 3.4, 8), lintG = new T.BoxGeometry(3.3, .3, .3), leafG = new T.BoxGeometry(2.6, 3.0, .12), signG = new T.PlaneGeometry(3.4, 1.7), lampG = new T.SphereGeometry(.3, 14, 10), ink = '"Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif';
  const signOf = p => signM[p] || (signM[p] = new T.MeshBasicMaterial({ toneMapped: false, map: tex(T, 512, 256, (g, w, h) => { g.fillStyle = COL[p]; g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 40); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 12; g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 118px ${ink}`; g.lineWidth = 14; g.strokeStyle = 'rgba(0,0,0,.35)'; g.strokeText(p, w / 2, h * .45); g.fillStyle = '#fff'; g.fillText(p, w / 2, h * .45); g.font = `800 44px ${ink}`; g.fillStyle = 'rgba(255,255,255,.92)'; g.fillText(GROUP[p], w / 2, h * .8); }) }));
  const leafOf = p => leafM[p] || (leafM[p] = new T.MeshLambertMaterial({ color: COL[p], transparent: true, opacity: .72 }));
  const gatesG = new T.Group(), robG = new T.Group(); S.add(gatesG, robG);
  const woodM = lam('#8a6a4a'); let GT = [];
  function build(qs) { for (const g of [gatesG, robG]) while (g.children.length) g.remove(g.children[0]); GT = [];
    qs.forEach((e, k) => { const g = new T.Group(); g.position.z = -gateS(k); gatesG.add(g); const doors = e.order.map((p, i) => { const d = new T.Group(); d.position.x = LANE[i]; g.add(d);
        for (const sx of [-1, 1]) { const m = new T.Mesh(postG, woodM); m.position.set(sx * 1.45, 1.7, 0); m.castShadow = true; d.add(m); }
        const li = new T.Mesh(lintG, woodM); li.position.set(0, 3.45, 0); d.add(li); const lf = new T.Mesh(leafG, leafOf(p)); lf.position.set(0, 1.55, 0); d.add(lf);
        const sg = new T.Mesh(signG, signOf(p)); sg.position.set(0, 4.6, .06); d.add(sg); const lamp = new T.Mesh(lampG, new T.MeshBasicMaterial({ color: '#9aa8b8' })); lamp.position.set(0, 5.75, 0); d.add(lamp); return { p, leaf: lf, lamp, open: 0 }; });
      const rg = new T.Group(); rg.position.set(ROBX, 0, -gateS(k)); robG.add(rg); for (const sx of [-1, 1]) { const m = new T.Mesh(postG, woodM); m.position.set(sx * 1.4, 1.7, 0); rg.add(m); } const rl = new T.Mesh(new T.BoxGeometry(3.1, .3, .3), woodM); rl.position.set(0, 3.45, 0); rg.add(rl);
      const rlamp = new T.Mesh(lampG, new T.MeshBasicMaterial({ color: '#9aa8b8' })); rlamp.position.set(0, 4.2, 0); rg.add(rlamp);
      GT.push({ q: e.q, order: e.order, ans: e.ans, doors, rlamp, done: false }); }); }
  /* ── 달리는 둘 ── */
  const me = chibi(look()), bot = chibi({ skin: '#a9b8c8', hair: '#4a5a6a', hairStyle: 'cap', capColor: '#e0584a', robe: '#e0584a', pants: '#3a4658', glasses: 1 }); me.rotation.y = bot.rotation.y = Math.PI; me.scale.setScalar(1.15); bot.scale.setScalar(1.15); S.add(me, bot);
  const bl = label(T, [['로봇 러너', 40, '#1d2a3a']], 280, 70, 'rgba(255,251,242,.92)', .55); bl.position.set(0, 3.3, 0); bot.add(bl);
  /* 효과 알갱이(색종이) */
  const bits = []; for (let i = 0; i < 28; i++) { const m = new T.Mesh(new T.BoxGeometry(.16, .16, .03), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true })); m.visible = false; S.add(m); bits.push({ m, v: new T.Vector3(), life: 0 }); }
  function burst(p, cols) { for (const b of bits) { b.life = rnd(.6, 1.1); b.m.visible = true; b.m.position.set(p.x + rnd(-.3, .3), 1.6, p.z); b.v.set(rnd(-3, 3), rnd(3, 6.5), rnd(-4, 1)); b.m.material.color.set(cols[Math.floor(Math.random() * cols.length)]); b.m.material.opacity = 1; } }
  /* ── 상태 ── */
  let mode = 'idle', st = null, mi = 0, stopIntro = null, auto = false;
  const rune = { sc: 0 };
  function paint() { if (!st) return; const g = st.gates[Math.min(st.k, NQ - 1)]; if (!g) { B.hidden = true; return; } const q = g.q;
    B.hidden = false; B.innerHTML = `<div class="s">${q[0]}<u>${q[1]}</u>${q[2]}</div><div class="c">${g.order.map((p, i) => `<b class="${st.lane === i ? 'me' : ''}" style="background:${COL[p]}">${p}</b>`).join('')}</div>${st.res ? `<div class="r ${st.res.ok ? 'ok' : 'no'}">${st.res.t}</div>` : ''}`; }
  const showStart = () => { mode = 'menu'; B.hidden = true; const R = rec.get('kor-pos');
    H.start({ sub: '문장의 <b>밑줄 친 낱말</b>의 품사를 보고, 맞는 품사 문이 있는 길로 달려요 · 로봇 러너와 결승 경주', rec: MODES.map((m, i) => R['m' + i] ? `${m.name.slice(2, 4)} 최고 ${R['m' + i]}점` : '').filter(Boolean).join(' · '),
      how: ['<b>← / A</b>, <b>→ / D</b>(또는 [◀ 왼쪽] [오른쪽 ▶] 단추)로 3갈래 길을 옮겨요.', '위 문장의 <u>노란 낱말</u>이 어떤 품사인지 생각하고, 다가오는 문 가운데 <b>맞는 품사 문</b> 길로 지나가요.', '맞히면 <b>빨라지고 점수</b>가 올라요. 틀리면 느려지고 짧은 풀이가 나와요.', '12개의 문을 지나 <b>결승선에 로봇 러너보다 먼저</b> 닿으면 이겨요.'],
      modes: MODES.map((m, i) => ({ name: m.name + (R['m' + i] ? ` · 내 최고 ${R['m' + i]}점` : ''), tip: m.tip, go: () => begin(i) })), intro: cb => intro(cb) }); };
  function intro(cb) { mode = 'intro'; B.hidden = true; build(makeQs(0)); me.position.set(0, 0, -1); bot.position.set(ROBX, 0, -1); stopIntro = flyover(T, cam, H, [
    { from: [13, 6, 14], to: [-5, 5, 6], look: [0, 2, -24], t: 2.8, cap: '글자 마을의 공책 길이에요. 3갈래 길을 달려요!' },
    { from: [-4, 3.4, -20], to: [3, 4.6, -44], look: [0, 3, -62], t: 3.2, cap: '문장의 노란 낱말과 같은 품사의 문으로 지나가요' },
    { from: [20, 5, -18], to: [16, 4, -40], look: [ROBX, 1.5, -34], t: 2.8, cap: '옆 길에서 로봇 러너도 함께 달려요 — 결승선까지 경주!' }], () => { stopIntro = null; cb(); }); }
  function begin(i) { mi = i; build(makeQs(i)); B.hidden = false; st = { t: 0, s: 0, v: 0, vt: 14, lane: 1, x: 0, k: 0, combo: 0, right: 0, score: 0, wrong: [], gates: GT, res: null, rs: 0, rv: 0, rvt: 14, rk: 0, rright: 0, rfin: 0, fin: 0, stumble: 0, rx: ROBX, hit: false };
    me.position.set(0, 0, -1); bot.position.set(ROBX, 0, -1); me.rotation.x = 0; mode = 'ready'; cam.position.set(0, 4, 7); H.set('a', '⭐ 0점'); H.set('b', '맞힌 0 / ' + NQ); H.set('c', '🏁 0%'); H.set('d', ''); paint(); H.count(() => { mode = 'run'; }); }
  function end() { mode = 'over'; B.hidden = true; const win = st.fin && !st.rfin, tm = st.fin ? st.t : 0; if (win) { st.score += 200; fans.forEach(f => ctx.actChibi(f, 'wave', 3)); }
    const R = rec.get('kor-pos'), k = 'm' + mi, old = R[k], best = st.score > (old || 0); if (best) { R[k] = st.score; rec.set('kor-pos', R); }
    const stars = st.right >= 11 ? 3 : st.right >= 9 ? 2 : st.right >= 6 ? 1 : 0, wrongUniq = [...new Map(st.wrong.map(q => [q[0] + q[1] + q[2], q])).values()];
    H.end({ head: !st.fin ? '⏰ 시간이 다 됐어요' : win ? '🏆 결승선에 먼저 도착!' : '🤖 로봇 러너가 먼저 도착했어요', lines: [`점수 ${st.score} · 맞힌 문 ${st.right}/${NQ} · ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}`, `로봇 러너는 ${st.rright}개 맞힘`, best ? '🎉 내 최고 점수! (이 기기에만)' : old ? `내 최고 ${old}점` : ''].filter(Boolean),
      learn: [...(wrongUniq.length ? ['다시 볼 문장: ' + wrongUniq.map(q => `${q[0]}<b>${q[1]}</b>${q[2]} → ${q[3]}(${q[4]})`).join(' / ')] : ['틀린 문장이 없어요!']), '품사는 낱말의 뜻만이 아니라 문장 속 <b>쓰임</b>(뒤에 오는 말 · 조사 · 활용)으로 정해요', '같은 낱말도 문장에 따라 품사가 달라져요(저: 관형사 / 대명사, 크다: 형용사 / 동사, 다섯: 관형사 / 수사)'],
      again: () => begin(mi), modes: showStart }); }
  function setLane(d) { if (!st || (mode !== 'run' && mode !== 'ready')) return; st.lane = Math.max(0, Math.min(2, st.lane + d)); paint(); }
  function resolve(k) { const g = GT[k]; g.done = true; const lane = st.lane, ok = lane === g.ans, q = g.q;
    g.doors[lane].open = 1; g.doors[g.ans].open = 1; g.doors[lane].lamp.material.color.set(ok ? '#2fd070' : '#e0453a'); if (!ok) g.doors[g.ans].lamp.material.color.set('#2fd070');
    if (ok) { st.combo++; st.right++; st.score += 100 + Math.min(60, (st.combo - 1) * 15); st.vt = Math.min(25, st.vt + 1.9); burst(me.position, ['#ffd166', '#ff6b8a', '#6bd0ff', '#7be07a']); fans.forEach((f, i) => i % 2 === k % 2 && ctx.actChibi(f, 'wave', 1.4)); }
    else { st.combo = 0; st.vt = Math.max(8.5, st.vt * .62); st.stumble = .7; st.wrong.push(q); }
    st.res = { ok, t: ok ? `✔ 「${q[1]}」은 ${q[3]} — ${q[4]}` : `✘ 「${q[1]}」은 ${q[3]} (${q[4]})` }; st.k = k + 1; paint(); H.set('a', `⭐ ${st.score}점`); H.set('b', `맞힌 ${st.right} / ${NQ}`); H.set('d', st.combo > 1 ? `🔥 ${st.combo}연속` : ''); }
  function botStep(dt) { if (st.rk < NQ && st.rs >= gateS(st.rk)) { const ok = Math.random() < MODES[mi].p, g = GT[st.rk]; g.rlamp.material.color.set(ok ? '#2fd070' : '#e0453a'); if (ok) { st.rright++; st.rvt = Math.min(24, st.rvt + 1.7); ctx.actChibi(bot, 'wave', .9); } else st.rvt = Math.max(9, st.rvt * .66); st.rk++; }
    st.rv += (st.rvt - st.rv) * Math.min(1, dt * 3); st.rs += st.rv * dt; if (!st.rfin && st.rs >= FIN) st.rfin = st.t; }
  function sim(dt) { st.t += dt; if (auto && st.k < NQ) { const want = GT[st.k].ans; st.lane = want; }
    st.v += (st.vt - st.v) * Math.min(1, dt * 3); st.s += st.v * dt; st.x += (LANE[st.lane] - st.x) * Math.min(1, dt * 11); if (st.k < NQ && st.s >= gateS(st.k)) resolve(st.k); botStep(dt); if (st.stumble > 0) st.stumble -= dt;
    H.set('c', `🏁 나 ${Math.min(100, Math.round(st.s / FIN * 100))}% · 로봇 ${Math.min(100, Math.round(st.rs / FIN * 100))}%`); if (st.s >= FIN) { st.fin = st.t; end(); } else if (st.t > 160) end(); }
  const CV = new T.Vector3(), LK = new T.Vector3();
  const G = {
    S, cam, H,
    enter() { H.show(true); H.clearPad(); H.btn('l', '◀<br>왼쪽', 'arrowleft', { tap: () => setLane(-1) }); H.btn('r', '오른쪽<br>▶', 'arrowright', { big: 1, tap: () => setLane(1) });
      H.onKey = (k, e) => { if (e.repeat) return; if (k === 'arrowleft' || k === 'a') setLane(-1); else if (k === 'arrowright' || k === 'd') setLane(1); };
      auto = false; build(makeQs(0)); me.position.set(0, 0, -1); bot.position.set(ROBX, 0, -1); cam.position.set(13, 6, 14); cam.lookAt(0, 2, -24); showStart(); },
    exit() { if (stopIntro) stopIntro(); H.hideCards(); H.show(false); H.onKey = null; B.hidden = true; mode = 'idle'; },
    tick(dt) { const t = performance.now() / 1000;
      fans.forEach((f, i) => animChibi(f, dt, 0, false)); for (const [s, y0, ph] of floaters) s.position.y = y0 + Math.sin(t * .9 + ph) * .6;
      for (const b of bits) if (b.life > 0) { b.life -= dt; b.v.y -= 9 * dt; b.m.position.addScaledVector(b.v, dt); b.m.rotation.z += dt * 8; b.m.material.opacity = Math.max(0, b.life); if (b.life <= 0) b.m.visible = false; }
      for (const g of GT) for (const d of g.doors) { const o = d.leaf.userData.o || 0, n = o + (d.open - o) * Math.min(1, dt * 7); d.leaf.userData.o = n; d.leaf.scale.y = Math.max(.04, 1 - n * .96); d.leaf.position.y = 3.05 - 1.5 * d.leaf.scale.y; }
      if (mode === 'intro' || mode === 'menu' || mode === 'idle' || !st) { animChibi(me, dt, 0); animChibi(bot, dt, 0); return; }
      if (mode === 'run') { const n = auto ? 4 : 1; for (let i = 0; i < n && mode === 'run'; i++) sim(dt); }
      const sp = mode === 'run' ? 1.5 : 0; animChibi(me, dt, st.stumble > 0 ? .6 : sp); animChibi(bot, dt, mode === 'run' && st.rs < FIN ? 1.5 : 0);
      me.position.set(st.x, 0, -st.s - 1 * (mode === 'ready')); me.rotation.z = (LANE[st.lane] - st.x) * -.04; me.rotation.x = st.stumble > 0 ? .22 : 0; bot.position.set(ROBX, 0, -st.rs - 1 * (mode === 'ready'));
      if (mode === 'ready') { me.position.z = -1; bot.position.z = -1; }
      const cx = st.x * .55, cz = me.position.z; CV.set(cx, 3.6, cz + 7.4); cam.position.lerp(CV, Math.min(1, dt * 6)); LK.set(st.x * .8, 1.8, cz - 12); cam.lookAt(LK); cam.fov = 56 + Math.max(0, st.v - 10) * .55; cam.updateProjectionMatrix(); W.follow(me.position); },
    test: { st: () => st, mode: () => mode, auto: () => { auto = true; }, begin },
  };
  return G;
}
