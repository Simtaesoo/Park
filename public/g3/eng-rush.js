/* 영어관 중1 · 단어 카트 레이스 (3D) — 기본 어휘의 철자 익히기(우리말 뜻 보고 영어 낱말 철자 만들기)
   - 내 캐릭터가 직접 만든 카트를 몰아 타원 서킷 3바퀴(약 1.7 km)를 달린다. 위에 우리말 뜻과 철자 칸이 뜨고, 트랙 위 알파벳 풍선 3개(왼쪽 · 가운데 · 오른쪽) 가운데
     다음 글자 풍선 쪽으로 핸들을 꺾어 지나가면 그 글자가 칸에 채워진다. 낱말을 하나도 안 틀리고 완성하면 부스터(2.4초).
   - 조작: ↑/W 가속 · ↓/S 브레이크 · ←/→ 또는 A/D 조향(휴대폰은 단추). 틀린 풍선(또는 풍선을 놓침)은 속도가 줄고 정답 글자를 알려 준다.
   - 로봇 카트 둘이 같은 서킷을 달린다(가만히 달리기만 하면 로봇이 조금 더 빠르고, 철자를 잘 맞혀 부스터를 모으면 앞선다).
   - 모드: 쉬움 = 낱말 속 빈 글자(1~2개)만 줍기 / 전체 = 낱말의 모든 글자를 순서대로 줍기(길이 6 이하 낱말만).
   - 낱말 · 뜻은 옛 games/eng-rush/index.html 의 W(중1 기본 어휘 70여 개) 그대로. 모형의 한계: 카트는 트랙 위 레일을 따라가는 단순한 조작(좌우 이동 · 가속)이고 속도 · 바퀴 수는 놀이용 값. */
import { hud, stage, label, rec, flyover, tex } from './kit.js';
const WS = `apple 사과|school 학교|friend 친구|family 가족|morning 아침|library 도서관|weather 날씨|breakfast 아침 식사|homework 숙제|teacher 선생님|student 학생|window 창문|kitchen 부엌|river 강|mountain 산|island 섬|animal 동물|flower 꽃|music 음악|science 과학|history 역사|future 미래|dream 꿈|health 건강|hobby 취미|season 계절|spring 봄|summer 여름|winter 겨울|birthday 생일|holiday 휴일|festival 축제|museum 박물관|hospital 병원|market 시장|station 역|airport 공항|weekend 주말|exercise 운동|travel 여행하다|borrow 빌리다|remember 기억하다|forget 잊다|important 중요한|different 다른|popular 인기 있는|delicious 맛있는|careful 조심하는|brave 용감한|quiet 조용한|early 일찍|always 항상|sometimes 가끔|together 함께|answer 대답|question 질문|problem 문제|country 나라|world 세계|language 언어|culture 문화|nature 자연|environment 환경|recycle 재활용하다|volunteer 자원봉사자|plan 계획|classroom 교실|lunch 점심|dinner 저녁 식사|subject 과목|pencil 연필|eraser 지우개|bicycle 자전거|vegetable 채소|clothes 옷|money 돈|price 가격|gift 선물|letter 편지`;
export const WORDS = WS.split('|').map(s => { const i = s.indexOf(' '); return { en: s.slice(0, i), ko: s.slice(i + 1) }; });
const Ls = 140, R = 46, A = Math.PI * R, LAP = 2 * Ls + 2 * A, LAPS = 3, TOTAL = LAP * LAPS, HW = 6.8, BN = [-3.4, 0, 3.4];
const MODS = [
  { name: '🌱 쉬움 — 빈 글자만 줍기', tip: '낱말에서 빠진 글자 1~2개만 풍선에서 골라요', easy: 1, n: 10, start: 60, slot: 150, sp: 44, maxLen: 8, bot: 25.5 },
  { name: '🔥 전체 — 철자 전부 줍기', tip: '낱말의 모든 글자를 순서대로 풍선에서 골라요(6글자 이하)', easy: 0, n: 8, start: 55, slot: 205, sp: 32, maxLen: 6, bot: 27 },
];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = (a, b) => a + Math.random() * (b - a), AB = 'abcdefghijklmnopqrstuvwxyz';
function makePlan(mi) {
  const M = MODS[mi], pool = shuffle(WORDS.filter(w => w.en.length <= M.maxLen)).slice(0, M.n);
  return pool.map((w, j) => { const L = w.en.length; let blanks = [...Array(L).keys()];
    if (M.easy) { const c = L <= 5 ? 1 : 2; blanks = shuffle(blanks).slice(0, c); while (c === 2 && Math.abs(blanks[0] - blanks[1]) < 2) blanks = shuffle([...Array(L).keys()]).slice(0, 2); blanks.sort((a, b) => a - b); }
    const rows = blanks.map((idx, i) => { const c = w.en[idx], d = shuffle(AB.split('').filter(x => x !== c)).slice(0, 2), order = shuffle([c, d[0], d[1]]); return { u: M.start + j * M.slot + i * M.sp, word: j, idx, letter: c, order, ans: order.indexOf(c), meshes: null, done: false }; });
    return { en: w.en, ko: w.ko, blanks, rows, st: [...w.en].map((c, i) => blanks.includes(i) ? { c, s: 'pend' } : { c, s: 'given' }), fin: false, bad: 0 }; });
}
function frame(u) { u = ((u % LAP) + LAP) % LAP; let x, z, hx, hz;
  if (u < Ls) { x = 0; z = -u; hx = 0; hz = -1; } else if (u < Ls + A) { const th = (u - Ls) / R; x = -R + R * Math.cos(th); z = -Ls - R * Math.sin(th); hx = -Math.sin(th); hz = -Math.cos(th); }
  else if (u < 2 * Ls + A) { const d = u - Ls - A; x = -2 * R; z = -Ls + d; hx = 0; hz = 1; } else { const th = (u - 2 * Ls - A) / R; x = -R - R * Math.cos(th); z = R * Math.sin(th); hx = Math.sin(th); hz = Math.cos(th); }
  return { x, z, hx, hz }; }
const at = (u, n) => { const f = frame(u); return [f.x - f.hz * n, f.z + f.hx * n, f]; };
const BCOL = ['#ff5a6a', '#ffb52e', '#3fd08a', '#3aa0ff', '#b06aff', '#ff7ab8', '#22c4c4'];

export function create(ctx) {
  const { T, chibi, look, randLook, animChibi } = ctx;
  const W = stage(T, { sky: ['#4f78d8', '#ffd2a6'], ground: '#78bd5c', fog: [90, 260], sun: 2.1 }), { S, cam, add, lam } = W;
  const H = hud({ title: '🏎️ 단어 카트 레이스', exit: () => ctx.exit() });
  if (!document.getElementById('er-css')) { const s = document.createElement('style'); s.id = 'er-css'; s.textContent = `#g3 .er{position:absolute;left:50%;top:60px;transform:translateX(-50%);width:min(560px,calc(100% - 14px));text-align:center;pointer-events:none}
#g3 .er .s{background:rgba(255,251,242,.96);border-radius:16px;padding:6px 14px 8px;box-shadow:0 6px 18px rgba(0,0,0,.2)}#g3 .er .ko{font-weight:900;font-size:clamp(18px,4.6vw,26px)}
#g3 .er .sl{display:flex;justify-content:center;gap:5px;margin-top:3px;flex-wrap:wrap}#g3 .er .sl b{min-width:1.15em;padding:0 3px;font-size:clamp(22px,6.2vw,34px);line-height:1.25;border-bottom:4px solid #cdbd9c;color:#1d2a3a;font-family:system-ui,sans-serif}
#g3 .er .sl b.g{color:#8a7a62;border-color:#e4d9bf}#g3 .er .sl b.ok{color:#14975a;border-color:#2fd070}#g3 .er .sl b.no{color:#d23a30;border-color:#e0453a}#g3 .er .sl b.nx{border-color:#3a8ae8;background:#e4f0ff;border-radius:6px 6px 0 0;animation:erp .7s infinite alternate}@keyframes erp{to{background:#fff}}
#g3 .er .r{margin-top:6px;display:inline-block;border-radius:12px;padding:5px 12px;font-weight:800;font-size:clamp(13px,3.3vw,16px);color:#fff;box-shadow:0 4px 12px rgba(0,0,0,.25)}#g3 .er .r.ok{background:#1f9a60}#g3 .er .r.no{background:#c4453a}#g3 .er .r.bo{background:#e07a10}
#g3 .mm{position:absolute;left:10px;bottom:104px;background:rgba(255,251,242,.85);border-radius:12px;padding:3px;pointer-events:none}@media(max-width:620px){#g3 .er{top:150px}#g3 .mm{bottom:100px;left:8px}}`; document.head.appendChild(s); }
  const B = document.createElement('div'); B.className = 'er'; B.hidden = true; H.root.appendChild(B);
  const MM = document.createElement('canvas'); MM.className = 'mm'; MM.width = 104; MM.height = 124; MM.style.cssText = 'width:52px;height:62px'; MM.hidden = true; H.root.appendChild(MM);
  const M4 = new T.Matrix4(), Qn = new T.Quaternion(), V = new T.Vector3(), SC = new T.Vector3(), EU = new T.Euler(), CL = new T.Color();
  /* ── 서킷: 아스팔트 · 연석 · 방호벽 ── */
  function ribbon(n0, n1, y, mat, vr) { const N = Math.round(LAP / 2), pos = new Float32Array((N + 1) * 6), uv = new Float32Array((N + 1) * 4), idx = []; for (let i = 0; i <= N; i++) { const u = i * LAP / N, a = at(u, n0), b = at(u, n1);
      pos.set([a[0], y, a[1], b[0], y, b[1]], i * 6); uv.set([0, u / vr, 1, u / vr], i * 4); if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = new T.Mesh(g, mat); m.receiveShadow = true; S.add(m); return m; }
  const asph = tex(T, 256, 256, (g, w, h) => { g.fillStyle = '#4c515c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.08)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    g.fillStyle = '#f4f4f4'; g.fillRect(8, 0, 6, h); g.fillRect(w - 14, 0, 6, h); g.fillStyle = 'rgba(255,255,255,.5)'; for (const x of [w * .32, w * .68]) g.fillRect(x - 2, 0, 4, h * .5); });
  asph.wrapS = asph.wrapT = T.RepeatWrapping; ribbon(-HW - .1, HW + .1, .02, new T.MeshLambertMaterial({ map: asph }), 12);
  const curb = tex(T, 64, 64, (g, w, h) => { g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, w, h); g.fillStyle = '#e0403a'; g.fillRect(0, 0, w, h / 2); }); curb.wrapS = curb.wrapT = T.RepeatWrapping; const curbM = new T.MeshLambertMaterial({ map: curb });
  ribbon(HW + .1, HW + 1, .045, curbM, 2); ribbon(-HW - 1, -HW - .1, .045, curbM, 2);
  { const nW = Math.round(LAP / 2.4), wall = new T.InstancedMesh(new T.BoxGeometry(.7, .9, 2.4), lam('#ffffff'), nW * 2); let n = 0;
    for (const side of [-1, 1]) for (let i = 0; i < nW; i++) { const u = i * LAP / nW, p = at(u, side * (HW + 1.7)), f = p[2]; EU.set(0, Math.atan2(f.hx, f.hz), 0); wall.setMatrixAt(n, M4.compose(V.set(p[0], .45, p[1]), Qn.setFromEuler(EU), SC.set(1, 1, 1))); wall.setColorAt(n++, CL.set(i % 2 ? '#e8e8e8' : '#d8443c')); }
    wall.castShadow = true; S.add(wall); }
  /* 출발선 · 관문 */
  { const [x, z] = at(0, 0), ck = tex(T, 256, 64, (g, w, h) => { for (let i = 0; i < 32; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#111' : '#fff'; g.fillRect(i * 8, j * 8, 8, 8); } });
    const band = add(new T.PlaneGeometry(HW * 2, 1.6), new T.MeshBasicMaterial({ map: ck }), x, .06, z - .5, S, false); band.rotation.x = -Math.PI / 2;
    for (const sx of [-1, 1]) add(new T.CylinderGeometry(.28, .32, 12, 10), '#3a4a6a', sx * (HW + 1.4), 6, z, S);
    add(new T.BoxGeometry(HW * 2 + 3.4, 1.8, .5), '#2a3550', 0, 12, z, S); const lb = label(T, [['START / FINISH', 82, '#ffe27a']], 760, 130, null, 1.05); lb.position.set(0, 12, z + .4); S.add(lb); }
  /* 알파벳 블록(안쪽 풀밭) · 나무 · 가로등 · 관람석 */
  { const faceCol = ['#ff5a6a', '#ffb52e', '#3fd08a', '#3aa0ff', '#b06aff', '#ff7ab8'], mats = 'ABCDEF'.split('').map((ch, i) => new T.MeshLambertMaterial({ map: tex(T, 192, 192, (g, w, h) => { g.fillStyle = faceCol[i]; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(10, 10, w - 20, h - 20); g.fillStyle = faceCol[i]; g.fillRect(16, 16, w - 32, h - 32);
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 120px system-ui,sans-serif'; g.fillText(ch, w / 2, h / 2 + 6); }) }));
    for (let i = 0; i < 12; i++) { const s = rnd(4, 8), g = new T.Mesh(new T.BoxGeometry(s, s, s), mats.slice(i % 3).concat(mats.slice(0, i % 3))); g.position.set(-R + rnd(-22, 22), s / 2, -rnd(14, Ls - 14)); g.rotation.y = rnd(0, 3); g.castShadow = true; S.add(g); if (i % 3 === 0) { const t = new T.Mesh(new T.BoxGeometry(s * .6, s * .6, s * .6), mats[(i + 2) % 6]); t.position.set(g.position.x, s + s * .3, g.position.z); t.rotation.y = rnd(0, 3); t.castShadow = true; S.add(t); } } }
  { const nT = 180, trunk = new T.InstancedMesh(new T.CylinderGeometry(.25, .35, 1, 6), lam('#7a5232'), nT), l1 = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), lam('#3f9a5a'), nT), l2 = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), lam('#68c070'), nT);
    for (let i = 0; i < nT; i++) { const u = rnd(0, LAP), out = i % 5 !== 0, p = at(u, out ? HW + rnd(8, 34) : -HW - rnd(6, 16)), s = rnd(1.2, 2.5); if (!out && p[0] > -2 * R + 2 && Math.abs(p[1] + Ls / 2) < 1) continue;
      trunk.setMatrixAt(i, M4.compose(V.set(p[0], s * .9, p[1]), Qn.identity(), SC.set(s, s * 1.8, s))); l1.setMatrixAt(i, M4.compose(V.set(p[0], s * 2.4, p[1]), Qn.identity(), SC.set(s * 1.5, s * 1.3, s * 1.5))); l2.setMatrixAt(i, M4.compose(V.set(p[0] + s * .3, s * 3.2, p[1]), Qn.identity(), SC.set(s, s, s))); }
    for (const m of [trunk, l1, l2]) { m.castShadow = true; S.add(m); } }
  for (let i = 0; i < 18; i++) { const p = at(i * LAP / 18 + 8, HW + 3.2); add(new T.CylinderGeometry(.12, .16, 7, 6), '#5a6070', p[0], 3.5, p[1], S); add(new T.SphereGeometry(.45, 12, 8), new T.MeshBasicMaterial({ color: '#fff1b0' }), p[0], 7.2, p[1], S, false); }
  const fans = []; { const stand = new T.Group(); S.add(stand); for (let k = 0; k < 4; k++) add(new T.BoxGeometry(3.2, 1.3 * (k + 1), 74), k % 2 ? '#d8cdb6' : '#e8dfcb', HW + 6.2 + 3.2 * k, .65 * (k + 1), -42, stand);
    for (const sx of [0, 1]) add(new T.CylinderGeometry(.15, .15, 8, 6), '#4a5a7a', HW + 5 + sx * 11, 4, -78, stand), add(new T.CylinderGeometry(.15, .15, 8, 6), '#4a5a7a', HW + 5 + sx * 11, 4, -8, stand);
    add(new T.BoxGeometry(13, .3, 76), '#3a7ad8', HW + 11.4, 8.2, -43, stand);
    for (let i = 0; i < 22; i++) { const c = chibi(randLook()), k = i % 4; c.position.set(HW + 6.2 + 3.2 * k, 1.3 * (k + 1) + .65 * 0, -(10 + Math.floor(i / 4) * 12 + rnd(-2, 2))); c.position.y = 1.3 * (k + 1); c.rotation.y = -Math.PI / 2; c.scale.setScalar(1.1); S.add(c); fans.push(c); } }
  /* ── 카트(직접 만든 모양) ── */
  const wheelG = new T.CylinderGeometry(.36, .36, .3, 18), hubG = new T.CylinderGeometry(.17, .17, .32, 10), tireM = lam('#22252b'), hubM = lam('#c9ced8');
  function kart(main, accent, rider) { const g = new T.Group(), ps = new T.Group(); g.add(ps); const P = (geo, mat, x, y, z, par) => add(geo, mat, x, y, z, par || ps);
    P(new T.BoxGeometry(1.25, .16, 2.3), '#2b2f38', 0, .3, 0); P(new T.BoxGeometry(1.0, .42, 1.5), main, 0, .6, -.15); P(new T.BoxGeometry(.7, .26, .8), main, 0, .5, .95);
    const nose = P(new T.ConeGeometry(.36, .85, 14), main, 0, .48, 1.5); nose.rotation.x = Math.PI / 2; P(new T.BoxGeometry(1.6, .07, .4), accent, 0, .22, 1.78); for (const s of [-1, 1]) { P(new T.BoxGeometry(.06, .22, .42), accent, s * .8, .3, 1.78); P(new T.BoxGeometry(.3, .32, 1.0), accent, s * .66, .55, -.1); P(new T.BoxGeometry(.05, .5, .5), accent, s * .65, 1.1, -1.05); }
    P(new T.BoxGeometry(1.45, .08, .48), accent, 0, 1.38, -1.05); for (const s of [-.45, .45]) P(new T.BoxGeometry(.07, .5, .07), '#2b2f38', s, 1.15, -1.0);
    P(new T.BoxGeometry(.62, .7, .14), '#2b2f38', 0, .95, -.72); P(new T.BoxGeometry(.5, .06, .5), '#fff', 0, .83, .3).material = lam('#ffffff');
    const sw = P(new T.TorusGeometry(.2, .035, 8, 18), '#15181e', 0, 1.05, .52); sw.rotation.x = -.9; P(new T.CylinderGeometry(.03, .03, .5, 6), '#444b58', 0, .86, .45).rotation.x = -.9;
    const wheels = [], fw = []; for (const [x, z, sc] of [[-.78, .95, 1], [.78, .95, 1], [-.82, -.85, 1.12], [.82, -.85, 1.12]]) { const wg = new T.Group(); wg.position.set(x, .36 * sc, z); ps.add(wg); const sp = new T.Group(); wg.add(sp);
      const t = new T.Mesh(wheelG, tireM); t.rotation.z = Math.PI / 2; t.scale.set(sc, 1, sc); t.castShadow = true; sp.add(t); const h = new T.Mesh(hubG, hubM); h.rotation.z = Math.PI / 2; h.scale.set(sc, 1, sc); sp.add(h); const cap = new T.Mesh(new T.BoxGeometry(.34, .08, .12), accent.isColor ? lam('#e0403a') : lam(accent)); cap.scale.setScalar(sc); sp.add(cap); wheels.push(sp); if (z > 0) fw.push(wg); }
    const flame = []; for (const s of [-.3, .3]) { P(new T.CylinderGeometry(.09, .12, .5, 8), '#8a919e', s, .62, -1.35).rotation.x = Math.PI / 2; const f = new T.Mesh(new T.ConeGeometry(.16, 1.1, 10), new T.MeshBasicMaterial({ color: '#ffb52e', transparent: true, opacity: .9 })); f.rotation.x = -Math.PI / 2; f.position.set(s, .62, -2.1); f.visible = false; ps.add(f); flame.push(f); }
    rider.position.set(0, .5, -.22); rider.scale.setScalar(.82); ps.add(rider); return { g, ps, wheels, fw, flame, rider }; }
  const pose = k => { const av = k.rider.userData.av; if (av) { av.legs[0].rotation.x = av.legs[1].rotation.x = -1.45; av.arms[0].rotation.x = av.arms[1].rotation.x = -1.15; av.arms[0].rotation.z = -.15; av.arms[1].rotation.z = .15; av.body.rotation.x = 0; } };
  const me = kart('#ff7a3a', '#ffe27a', chibi(look())), rb = [kart('#3a8ae8', '#e8f2ff', chibi({ skin: '#a9b8c8', hair: '#4a5a6a', hairStyle: 'cap', capColor: '#3a8ae8', robe: '#3a8ae8', pants: '#3a4658', glasses: 1 })), kart('#9a5ad8', '#ffd0f0', chibi({ skin: '#b8c4b0', hair: '#4a5a4a', hairStyle: 'cap', capColor: '#9a5ad8', robe: '#9a5ad8', pants: '#3a4658', glasses: 1 }))];
  S.add(me.g, rb[0].g, rb[1].g); for (const [k, t, c] of [[rb[0], '로봇 A', '#2a60b8'], [rb[1], '로봇 B', '#7a3ab0']]) { const l = label(T, [[t, 40, c]], 230, 70, 'rgba(255,251,242,.92)', .55); l.position.set(0, 3.3, 0); k.g.add(l); }
  /* ── 풍선(알파벳) ── */
  const letTex = {}, balloonG = new T.SphereGeometry(1, 20, 16), knotG = new T.ConeGeometry(.16, .3, 8), strG = new T.CylinderGeometry(.015, .015, 1.5, 4), bm = {}; let FOC = 0;
  const letSprite = c => { if (!letTex[c]) letTex[c] = tex(T, 192, 192, g => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 150px system-ui,sans-serif'; g.lineWidth = 16; g.strokeStyle = 'rgba(30,20,60,.6)'; g.strokeText(c, 96, 104); g.fillStyle = '#fff'; g.fillText(c, 96, 104); }); const s = new T.Sprite(new T.SpriteMaterial({ map: letTex[c], transparent: true, depthTest: false })); s.scale.set(1.9, 1.9, 1); s.renderOrder = 6; return s; };
  const balloonM = col => bm[col] || (bm[col] = new T.MeshPhongMaterial({ color: col, shininess: 90, specular: '#ffffff' }));
  const rowsG = new T.Group(); S.add(rowsG);
  function spawnRow(r) { const g = new T.Group(); rowsG.add(g); r.meshes = g; const col0 = Math.floor(Math.random() * 7);
    r.order.forEach((c, i) => { const [x, z, f] = at(r.u, BN[i]), b = new T.Group(); b.position.set(x, 0, z); g.add(b); const sph = new T.Mesh(balloonG, balloonM(BCOL[(col0 + i * 2) % 7])); sph.scale.set(1.05, 1.22, 1.05); sph.position.y = 1.9; sph.castShadow = true; b.add(sph);
      const hl = new T.Mesh(new T.SphereGeometry(.22, 8, 6), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .55 })); hl.position.set(-.38, 2.45, .45); b.add(hl); const kn = new T.Mesh(knotG, balloonM(BCOL[(col0 + i * 2) % 7])); kn.position.y = .52; kn.rotation.x = Math.PI; b.add(kn);
      const st = new T.Mesh(strG, lam('#cfd6e2')); st.position.y = -.2 + .55; st.scale.y = .5; b.add(st); const sp = letSprite(c); sp.position.y = 1.95; b.add(sp); b.userData = { y0: 0, ph: rnd(0, 6) }; }); }
  function updateRows(u) { for (const w of PLAN) for (const r of w.rows) { const near = r.u > u - 18 && r.u < u + 150 && !r.gone; if (near && !r.meshes) spawnRow(r); else if (!near && r.meshes) { rowsG.remove(r.meshes); r.meshes = null; } } }
  /* 색종이 · 연기 */
  const bits = []; for (let i = 0; i < 34; i++) { const m = new T.Mesh(new T.BoxGeometry(.2, .2, .03), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true })); m.visible = false; S.add(m); bits.push({ m, v: new T.Vector3(), life: 0 }); }
  function burst(x, y, z, cols) { for (const b of bits) { b.life = rnd(.6, 1.1); b.m.visible = true; b.m.position.set(x + rnd(-.4, .4), y, z + rnd(-.4, .4)); b.v.set(rnd(-4, 4), rnd(3, 7), rnd(-4, 4)); b.m.material.color.set(cols[Math.floor(Math.random() * cols.length)]); b.m.material.opacity = 1; } }
  /* ── 상태 ── */
  let PLAN = makePlan(0), mode = 'idle', st = null, mi = 0, stopIntro = null, auto = false, mmT = 0;
  const cw = () => PLAN.findIndex(w => !w.fin);
  function paint() { if (!st) return; const j = cw(), w = PLAN[j]; if (!w) { B.hidden = true; return; } const nxt = w.st.findIndex(c => c.s === 'pend');
    B.hidden = false; B.innerHTML = `<div class="s"><div class="ko">${w.ko}</div><div class="sl">${w.st.map((c, i) => `<b class="${c.s === 'given' ? 'g' : c.s === 'ok' ? 'ok' : c.s === 'bad' ? 'no' : i === nxt ? 'nx' : ''}">${c.s === 'pend' ? '&nbsp;' : c.c}</b>`).join('')}</div></div>${st.res ? `<div class="r ${st.res.k}">${st.res.t}</div>` : ''}`; }
  const showStart = () => { mode = 'menu'; B.hidden = MM.hidden = true; const R = rec.get('eng-rush');
    H.start({ sub: '우리말 뜻을 보고 <b>알파벳 풍선</b>을 순서대로 지나가 영어 철자를 완성해요 · 로봇 카트와 3바퀴 경주', rec: MODS.map((m, i) => R['m' + i] ? `${m.name.slice(2, 4)} 최고 ${R['m' + i]}점` : '').filter(Boolean).join(' · '),
      how: ['<b>↑ / W</b> 가속 · <b>↓ / S</b> 브레이크 · <b>← → / A D</b> 로 핸들을 꺾어요(휴대폰은 아래 단추).', '위에 우리말 뜻과 철자 칸이 떠요. 앞에 풍선 3개가 한 줄로 오면 <b>칸에 들어갈 다음 글자 풍선</b> 쪽으로 가서 지나가요.', '낱말을 <b>하나도 안 틀리고</b> 완성하면 부스터! 틀린 풍선은 속도가 줄고 정답 글자를 알려 줘요.', '서킷 3바퀴를 먼저 달리면 1등이에요. 이기려면 가속하면서 철자도 맞혀야 해요.'],
      modes: MODS.map((m, i) => ({ name: m.name + (R['m' + i] ? ` · 내 최고 ${R['m' + i]}점` : ''), tip: m.tip, go: () => begin(i) })), intro: cb => intro(cb) }); };
  function intro(cb) { mode = 'intro'; B.hidden = MM.hidden = true; FOC = 40; updateRows(FOC); placeAll(); stopIntro = flyover(T, cam, H, [
    { from: [-130, 95, 150], to: [-60, 60, 70], look: [-46, 0, -70], t: 3, cap: '알파벳 카트 서킷! 한 바퀴 570 m, 3바퀴를 달려요' },
    { from: [5, 3.4, 14], to: [0, 3.2, -30], look: [0, 1.7, -68], t: 3.2, cap: '풍선 3개 가운데 칸에 들어갈 다음 글자 쪽으로 핸들을 꺾어요' },
    { from: [12, 3.5, 12], to: [-7, 3, -4], look: [0, 1, -16], t: 2.8, cap: '로봇 카트와 경주! 낱말을 다 맞히면 부스터가 켜져요' }], () => { stopIntro = null; cb(); }); }
  const karts = () => [me, ...rb];
  function placeAll() { const sp = st ? [st.u, ...st.rb.map(r => r.u)] : [0, -6, -6], ns = st ? [st.n, ...st.rb.map(r => r.n)] : [0, -5.2, 5.2];
    karts().forEach((k, i) => { const [x, z, f] = at(sp[i], ns[i]); k.g.position.set(x, 0, z); k.g.rotation.y = Math.atan2(f.hx, f.hz); pose(k); }); }
  function begin(i) { mi = i; PLAN = makePlan(i); for (const w of PLAN) for (const r of w.rows) { r.meshes = null; r.gone = false; } while (rowsG.children.length) rowsG.remove(rowsG.children[0]);
    st = { t: 0, u: 0, n: 0, v: 0, lv: 0, boost: 0, slow: 0, combo: 0, score: 0, right: 0, lap: 1, fin: 0, res: null, resT: 0, steer: 0, bad: [], rb: [0, 1].map(k => ({ u: -6, n: k ? 5.2 : -5.2, v: 0, vt: MODS[i].bot, bo: 0, nb: rnd(8, 14), fin: 0, ph: rnd(0, 6), k })) };
    mode = 'ready'; FOC = 0; updateRows(0); placeAll(); MM.hidden = false; H.set('a', '🏁 1 / ' + LAPS + ' 바퀴 · 1위'); H.set('b', '0 km/h'); H.set('c', '⭐ 0점'); H.set('d', ''); paint(); H.count(() => { mode = 'run'; }); }
  function rank() { const a = [st.u, ...st.rb.map(r => r.u)]; return 1 + a.slice(1).filter(x => x > st.u).length; }
  function end() { mode = 'over'; B.hidden = MM.hidden = true; const place = st.fin ? 1 + st.rb.filter(r => r.fin && r.fin < st.fin).length : 3, bonus = [0, 400, 200, 100][place] || 0; if (st.fin) st.score += bonus; if (place === 1) fans.forEach(f => ctx.actChibi(f, 'wave', 3));
    const R = rec.get('eng-rush'), k = 'm' + mi, old = R[k], best = st.score > (old || 0); if (best) { R[k] = st.score; rec.set('eng-rush', R); } const stars = !st.fin ? 0 : place === 1 ? 3 : place === 2 ? 2 : 1, bad = PLAN.filter(w => w.bad);
    H.end({ head: !st.fin ? '⏰ 시간이 다 됐어요' : place === 1 ? '🏆 1등으로 들어왔어요!' : `🏁 ${place}등으로 들어왔어요`, lines: [`${st.fin ? st.fin.toFixed(1) + '초 · ' : ''}점수 ${st.score} · ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}`, `맞힌 글자 ${st.right}개`, best ? '🎉 내 최고 점수! (이 기기에만)' : old ? `내 최고 ${old}점` : ''].filter(Boolean),
      learn: [...(bad.length ? ['다시 볼 낱말: ' + bad.map(w => `<b>${w.en}</b>(${w.ko})`).join(' · ')] : ['철자를 하나도 안 틀렸어요!']), '낱말은 뜻과 철자를 함께 외워요 — 글자를 순서대로 소리 내어 읽으며 확인해 보세요', '이 판에서 나온 낱말: ' + PLAN.filter(w => w.rows.some(r => r.done)).map(w => `${w.en}(${w.ko})`).join(' · ')],
      again: () => begin(mi), modes: showStart }); }
  function setMsg(k, t, ms = 2400) { st.res = { k, t }; st.resT = ms / 1000; }
  function passRow(r) { r.done = true; const w = PLAN[r.word], lane = st.n, bi = BN.map((b, i) => [Math.abs(lane - b), i]).sort((a, b) => a[0] - b[0])[0], ok = bi[0] < 1.8 && bi[1] === r.ans, slot = w.st[r.idx], [x, z] = at(r.u, BN[bi[1]]), pickCol = r.meshes ? r.meshes.children[bi[1]].children[0].material.color.getStyle() : '#ffd166';
    slot.s = ok ? 'ok' : 'bad'; if (ok) { st.right++; st.combo++; st.score += 50 + Math.min(40, (st.combo - 1) * 8); st.v = Math.min(st.v + 2.5, 40); burst(x, 1.8, z, [pickCol, '#ffd166', '#ffffff']); setMsg('ok', `✔ ${slot.c}`, 1200); }
    else { w.bad++; st.combo = 0; st.slow = .9; st.v *= .7; setMsg('no', bi[0] >= 1.8 ? `✘ 풍선을 놓쳤어요 — ${w.en} 의 ${r.idx + 1}번째 글자는 「${slot.c}」` : `✘ ${w.en} 의 ${r.idx + 1}번째 글자는 「${slot.c}」`, 3200); }
    if (r.meshes) { rowsG.remove(r.meshes); r.meshes = null; } r.gone = true;
    if (w.rows.every(q => q.done)) { w.fin = true; if (!w.bad) { st.boost = 2.4; st.score += 150; setMsg('bo', `🚀 ${w.en} = ${w.ko} 완성! 부스터`, 2600); burst(me.g.position.x, 1.8, me.g.position.z, ['#ffb52e', '#ff5a6a', '#3aa0ff', '#3fd08a']); fans.forEach(f => ctx.actChibi(f, 'wave', 1.6)); } else st.bad.push(w); }
    H.set('c', `⭐ ${st.score}점` + (st.combo > 1 ? ` · 🔥${st.combo}` : '')); paint(); }
  function sim(dt) { st.t += dt; const k = st.keys || H.keys; let thr = k.has('arrowup') || k.has('w') ? 1 : 0, brk = k.has('arrowdown') || k.has('s') ? 1 : 0, ns = (k.has('arrowright') || k.has('d') ? 1 : 0) - (k.has('arrowleft') || k.has('a') ? 1 : 0);
    if (auto) { thr = 1; brk = 0; const r = PLAN.flatMap(w => w.rows).find(q => !q.done && q.u > st.u - 1 && q.u < st.u + 60), tgt = r ? BN[r.ans] : 0, d = tgt - st.n; ns = Math.abs(d) < .35 ? 0 : Math.sign(d); }
    const top = 26.5 + (st.boost > 0 ? 11 : 0), cap = st.slow > 0 ? top * .6 : top; st.v += (thr ? 15 : -4) * dt; st.v -= brk * 24 * dt; if (st.v > cap) st.v = Math.max(cap, st.v - 26 * dt); st.v = Math.max(0, st.v);
    const lt = ns * 7.6 * (.45 + .55 * Math.min(1, st.v / 16)); st.lv += (lt - st.lv) * Math.min(1, dt * 9); st.n += st.lv * dt; if (Math.abs(st.n) > HW) { st.n = Math.sign(st.n) * HW; st.lv = 0; st.v *= 1 - Math.min(.9, dt * 1.4); }
    st.u += st.v * dt; if (st.boost > 0) st.boost -= dt; if (st.slow > 0) st.slow -= dt; if (st.resT > 0) { st.resT -= dt; if (st.resT <= 0) { st.res = null; paint(); } }
    for (const w of PLAN) for (const r of w.rows) if (!r.done && st.u >= r.u) passRow(r);
    const lap = Math.min(LAPS, Math.floor(st.u / LAP) + 1); if (lap !== st.lap) { st.lap = lap; setMsg('bo', `🏁 ${lap}바퀴째!`, 1600); paint(); }
    for (const q of st.rb) { q.ph += dt; q.nb -= dt; if (q.nb <= 0) { q.bo = 2; q.nb = rnd(9, 15); } if (q.bo > 0) q.bo -= dt; const gap = q.u - st.u, rub = gap > 70 ? .92 : gap < -70 ? 1.05 : 1; q.vt = MODS[mi].bot * rub * (1 + Math.sin(q.ph * .6 + q.k) * .03) + (q.bo > 0 ? 8 : 0); q.v += (q.vt - q.v) * Math.min(1, dt * 1.6); q.u += q.v * dt; q.n = (q.k ? 5.2 : -5.2) + Math.sin(q.ph * .8 + q.k * 2) * .5; if (!q.fin && q.u >= TOTAL) q.fin = st.t; }
    H.set('a', `🏁 ${lap} / ${LAPS} 바퀴 · ${rank()}위`); H.set('b', `${Math.round(st.v * 3.6)} km/h`);
    if (st.u >= TOTAL) { st.fin = st.t; end(); } else if (st.t > 170) end(); }
  function drawMM() { const g = MM.getContext('2d'), w = 104, h = 124; g.clearRect(0, 0, w, h); const sx = x => 14 + (x + 2 * R) / (2 * R) * 76, sz = z => 12 + (z + Ls + R) / (Ls + 2 * R) * 100; g.strokeStyle = '#6a7080'; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= 80; i++) { const f = frame(i * LAP / 80); i ? g.lineTo(sx(f.x), sz(f.z)) : g.moveTo(sx(f.x), sz(f.z)); } g.closePath(); g.stroke();
    const dots = [[st.rb[0].u, '#3a8ae8'], [st.rb[1].u, '#9a5ad8'], [st.u, '#ff7a3a']]; for (const [u, c] of dots) { const f = frame(u); g.fillStyle = '#fff'; g.beginPath(); g.arc(sx(f.x), sz(f.z), 7, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(sx(f.x), sz(f.z), 5, 0, 7); g.fill(); } }
  const CV = new T.Vector3(), LK = new T.Vector3(), cm = { x: 0, y: 6, z: 14 };
  function drive(k, u, n, v, lv, dt, boost, tilt) { const [x, z, f] = at(u, n), yaw = Math.atan2(f.hx, f.hz) - Math.atan2(lv, Math.max(6, v)) * .9; k.g.position.set(x, 0, z); k.g.rotation.y += (yaw - k.g.rotation.y + (Math.abs(yaw - k.g.rotation.y) > 3 ? 0 : 0)) * 1; k.g.rotation.y = yaw; k.ps.rotation.z = -lv * .012 * tilt; k.ps.position.y = Math.sin(performance.now() / 55 + u) * .012 * Math.min(1, v / 10);
    for (const w of k.wheels) w.rotation.x -= v * dt / .36; for (const w of k.fw) w.rotation.y = -Math.atan2(lv, 14) * 1.4; k.flame.forEach(f => { f.visible = boost > 0; f.scale.set(1, .7 + Math.random() * .6, 1); }); pose(k); }
  const G = {
    S, cam, H,
    enter() { H.show(true); H.clearPad(); H.btn('l', '◀', 'arrowleft'); H.btn('l', '▶', 'arrowright'); H.btn('r', '멈춤', 'arrowdown'); H.btn('r', '가속<br>▲', 'arrowup', { big: 1 }); auto = false; st = null; PLAN = makePlan(0); FOC = 40; updateRows(FOC); placeAll(); cam.position.set(-130, 95, 150); cam.lookAt(-46, 0, -70); showStart(); },
    exit() { if (stopIntro) stopIntro(); H.hideCards(); H.show(false); B.hidden = MM.hidden = true; mode = 'idle'; },
    tick(dt) { const t = performance.now() / 1000; fans.forEach(f => animChibi(f, dt, 0, false));
      for (const b of bits) if (b.life > 0) { b.life -= dt; b.v.y -= 9 * dt; b.m.position.addScaledVector(b.v, dt); b.m.rotation.z += dt * 8; b.m.material.opacity = Math.max(0, b.life); if (b.life <= 0) b.m.visible = false; }
      for (const w of PLAN) for (const r of w.rows) if (r.meshes) r.meshes.children.forEach(b => { b.position.y = Math.sin(t * 1.6 + b.userData.ph) * .18; });
      if (mode === 'intro' || mode === 'menu' || mode === 'idle' || !st) { karts().forEach(k => { for (const w of k.wheels) w.rotation.x += 0; animChibi(k.rider, dt, 0); pose(k); }); return; }
      if (mode === 'run') { const n = auto ? 4 : 1; for (let i = 0; i < n && mode === 'run'; i++) sim(dt); }
      if (mode === 'ready') { karts().forEach(k => animChibi(k.rider, dt, 0)); }
      drive(me, st.u, st.n, st.v, st.lv, dt, st.boost, 1); st.rb.forEach((q, i) => { drive(rb[i], q.u, q.n, q.v, Math.cos(q.ph * .8 + q.k * 2) * .4 * 1.6, dt, q.bo, .6); });
      updateRows(st.u); if (mode === 'run' || mode === 'ready') { mmT += dt; if (mmT > .12) { mmT = 0; drawMM(); } }
      const [cx, cz] = at(st.u - 8.5, st.n * .55), [lx, lz] = at(st.u + 20, st.n * .8); CV.set(cx, 4.1, cz); cam.position.lerp(CV, Math.min(1, dt * 7)); LK.set(lx, 1.4, lz); cam.lookAt(LK);
      const fov = 56 + Math.min(22, Math.max(0, st.v - 14) * .75 + (st.boost > 0 ? 6 : 0)); cam.fov += (fov - cam.fov) * Math.min(1, dt * 4); cam.updateProjectionMatrix(); W.follow(me.g.position); },
    test: { st: () => st, mode: () => mode, auto: () => { auto = true; }, begin, plan: () => PLAN },
  };
  return G;
}
