/* 수학관 · 물풍선 배틀 섬 (3D 배틀로얄) — 체험관 북동쪽 물놀이 섬에서 내 캐릭터로 하는 8명 서바이벌.
   - 3인칭 시점: 방향키(WASD · 휴대폰은 왼쪽 막대)로 달리고, 끌어서 시점을 돌리고, F(💦 단추)로 물풍선을 던지고, 스페이스로 뛰어 피한다.
   - 물풍선은 포물선(중력 9.8 m/s²)으로 날아간다. 세 번 맞으면 «흠뻑!» — 탈락해 수건을 두르고 벤치로 간다(다치는 장면 없음).
   - 섬 곳곳의 보급 상자를 열면 그 학년 수학 문제가 나온다(2022 개정: 중1 정수 · 문자식 · 일차방정식, 중2 지수법칙 · 연립방정식 · 일차함수, 중3 제곱근 · 인수분해 · 이차방정식 · 이차함수).
     맞히면 풍선 4개 + 우산(6초 동안 막기), 틀리면 풍선 1개와 풀이. 게임은 멈추지 않는다(실시간).
   - 소나기 구름이 바깥부터 다가와 안전 구역이 줄어든다. 구역 밖에 있으면 4초마다 한 번씩 젖는다.
   - 상대는 이 화면 안의 로봇 7명(다른 선생님과 겨루지 않음). 기록(최고 순위 · 맞힌 문제)은 이 브라우저에만. */
import { animChibi, turnChibi, actChibi } from './chibi.js';

const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], ri = (a, b) => Math.floor(rnd(a, b + 1));
export const ISLE = { x: 70, z: 60, r: 20 }, G = 9.8, HP = 3, BOTS = 7;
const SUP = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]), nz = (a, b) => { let v; do v = ri(a, b); while (!v); return v; };
const neg = n => n < 0 ? `(−${-n})` : `${n}`, sg = n => (n < 0 ? '−' : '') + Math.abs(n), shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* 보기 4개: 정답 + 흔한 실수(부호 · 계산 순서)로 만든 오답, 겹치면 가까운 수로 채움 */
function opts(ans, wrong) { const s = new Set([String(ans)]); for (const w of wrong) if (s.size < 4) s.add(String(w)); let k = 1; while (s.size < 4) { s.add(String(typeof ans === 'number' ? ans + (k % 2 ? k : -k) : ans + k)); k++; } return shuffle([...s]); }
/* 학년별 문제(값은 모두 코드가 계산 — 틀린 정답이 나올 수 없게) */
export const QUIZ = {
  '중1': [
    () => { const a = ri(2, 9), b = ri(2, 9); return { q: `(−${a}) + ${b} = ?`, a: b - a, w: [a + b, -(a + b), a - b], e: `부호가 다른 두 수의 덧셈: 절댓값의 차 ${Math.abs(a - b)}에 절댓값이 큰 수의 부호 → ${sg(b - a)}` }; },
    () => { const a = ri(2, 9), b = ri(2, 9); return { q: `${a} − (−${b}) = ?`, a: a + b, w: [a - b, -(a + b), b - a], e: `음수를 빼는 것은 양수를 더하는 것과 같아요: ${a} + ${b} = ${a + b}` }; },
    () => { const a = ri(2, 9), b = ri(2, 9); return { q: `(−${a}) × (−${b}) = ?`, a: a * b, w: [-a * b, a + b, -(a + b)], e: `음수 × 음수 = 양수 → ${a * b}` }; },
    () => { const a = ri(2, 6), b = ri(-7, 7) || 3, x = ri(-4, 4) || -2; return { q: `x = ${x} 일 때, ${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} 의 값은?`, a: a * x + b, w: [a * -x + b, a + x + b, a * x - b], e: `${a} × ${neg(x)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${a * x + b}` }; },
    () => { const a = ri(2, 6), x = ri(-5, 6), b = ri(1, 9), c = a * x + b; return { q: `일차방정식 ${a}x + ${b} = ${c} 의 해 x = ?`, a: x, w: [-x, (c + b) / a % 1 ? x + 1 : (c + b) / a, c - b], e: `${a}x = ${c} − ${b} = ${c - b}, x = ${c - b} ÷ ${a} = ${x}` }; },
  ],
  '중2': [
    () => { const m = ri(2, 6), n = ri(2, 6); return { q: `a${SUP(m)} × a${SUP(n)} = a□ 일 때 □ = ?`, a: m + n, w: [m * n, Math.abs(m - n) || m + n + 1, m + n + 1], e: `밑이 같은 거듭제곱의 곱은 지수를 더해요: ${m} + ${n} = ${m + n}` }; },
    () => { const m = ri(2, 4), n = ri(2, 4); return { q: `(a${SUP(m)})${SUP(n)} = a□ 일 때 □ = ?`, a: m * n, w: [m + n, m * n + 1, m ** n], e: `거듭제곱의 거듭제곱은 지수를 곱해요: ${m} × ${n} = ${m * n}` }; },
    () => { const x = ri(1, 7), y = ri(1, 7); return { q: `연립방정식 x + y = ${x + y}, x − y = ${x - y} 에서 x = ?`, a: x, w: [y, x + y, x - y], e: `두 식을 더하면 2x = ${2 * x}, x = ${x}` }; },
    () => { const a = pick([-3, -2, -1, 2, 3, 4]), b = nz(-5, 5), x = ri(-3, 4); return { q: `일차함수 y = ${a === 1 ? '' : a === -1 ? '−' : sg(a)}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} 에서 x = ${x} 일 때 y = ?`, a: a * x + b, w: [a * x - b, -a * x + b, a + x + b], e: `y = ${sg(a)} × ${neg(x)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${a * x + b}` }; },
    () => { const x1 = ri(-3, 1), d = ri(1, 4), a = pick([-3, -2, -1, 1, 2, 3]), y1 = ri(-4, 4), x2 = x1 + d, y2 = y1 + a * d; return { q: `두 점 (${x1}, ${y1}), (${x2}, ${y2}) 를 지나는 직선의 기울기는?`, a, w: [-a, a * d, d], e: `기울기 = (y의 값의 증가량) ÷ (x의 값의 증가량) = ${y2 - y1} ÷ ${d} = ${a}` }; },
  ],
  '중3': [
    () => { const n = ri(2, 12); return { q: `√${n * n} 의 값은?`, a: n, w: [n * n, -n, n * 2], e: `${n}² = ${n * n} 이므로 √${n * n} = ${n} (양의 제곱근)` }; },
    () => { const a = pick([2, 3, 5, 6, 7]), k = ri(2, 5); return { q: `√${a} × √${a * k * k} = ?`, a: a * k, w: [a * k * k, k, a + k], e: `√${a} × √${a * k * k} = √${a * a * k * k} = ${a * k}` }; },
    () => { const m = ri(1, 6); let n = ri(-6, -1); if (m + n === 0) n = n > -6 ? n - 1 : n + 1; return { q: `x² ${m + n < 0 ? '−' : '+'} ${Math.abs(m + n) === 1 ? '' : Math.abs(m + n)}x ${m * n < 0 ? '−' : '+'} ${Math.abs(m * n)} = (x + ${m})(x − □) , □ = ?`, a: -n, w: [n, m, m - n], e: `곱이 ${m * n}, 합이 ${m + n} 인 두 수는 ${m}, ${n} → (x + ${m})(x − ${-n})` }; },
    () => { const m = nz(-5, 6); let n; do n = nz(-5, 6); while (n === m); const big = Math.max(m, n), sm = Math.min(m, n); return { q: `이차방정식 (x ${m < 0 ? '+' : '−'} ${Math.abs(m)})(x ${n < 0 ? '+' : '−'} ${Math.abs(n)}) = 0 의 두 해 중 큰 것은?`, a: big, w: [-big, sm, -sm], e: `AB = 0 이면 A = 0 또는 B = 0 → x = ${m} 또는 x = ${n}` }; },
    () => { const p = nz(-4, 4), q = nz(-5, 5), a = pick([-2, -1, 1, 2]); return { q: `이차함수 y = ${a === 1 ? '' : a === -1 ? '−' : sg(a)}(x ${p < 0 ? '+' : '−'} ${Math.abs(p)})² ${q < 0 ? '−' : '+'} ${Math.abs(q)} 의 꼭짓점의 x좌표는?`, a: p, w: [-p, q, -q], e: `y = a(x − p)² + q 의 꼭짓점은 (p, q) = (${p}, ${q})` }; },
  ],
};
const MN = s => s.replace(/-(?=\d)/g, '−');   // 음수 부호는 수학 기호(−)로
export function makeQ(gr) { const f = pick(QUIZ[gr])(); return { q: MN(f.q), ans: String(f.a), opts: opts(f.a, f.w.filter(w => w !== f.a && Number.isFinite(w))), e: MN(f.e) }; }
/* 던지기: 손(높이 1.5)에서 목표까지 시간 t 동안 날아가는 처음 속도 */
export function launch(from, to, t) { return { vx: (to.x - from.x) / t, vz: (to.z - from.z) / t, vy: (to.y - from.y + G * t * t / 2) / t }; }

export function createArena({ T, S, add, lam, sprite, me, cam, view, chibi, ui }) {
  const A = { on: false }, g = new T.Group(); S.add(g); const C = ISLE;
  /* ── 섬: 물 · 타일 바닥 · 다리 · 가림막(튜브 · 미끄럼틀 탑 · 상자 벽) ── */
  const pool = add(new T.CircleGeometry(C.r + 5, 64), new T.MeshLambertMaterial({ color: '#5fb8d8', emissive: '#1a6a90', emissiveIntensity: .25 }), C.x, .03, C.z, g, false); pool.rotation.x = -Math.PI / 2;
  const tile = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#f3ead6'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#ffd88a' : '#9fd8ea'; x.globalAlpha = .55; x.fillRect(i * 32 + 1, j * 32 + 1, 30, 30); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(6, 6); return t; })();
  const floor = add(new T.CylinderGeometry(C.r, C.r + .3, .5, 64), [new T.MeshLambertMaterial({ color: '#e0cfa8' }), new T.MeshLambertMaterial({ map: tile }), lam('#e0cfa8')], C.x, .25, C.z, g); floor.receiveShadow = true;
  const ENT = { x: C.x - (C.r + 4) * .72, z: C.z - (C.r + 4) * .69 };   // 남서쪽 다리(길에서 오는 쪽)
  { const b = add(new T.BoxGeometry(3, .4, 7), lam('#b98a52'), (C.x + ENT.x) / 2 - 1.5, .3, (C.z + ENT.z) / 2 - 1.5, g); b.rotation.y = Math.atan2(C.x - ENT.x, C.z - ENT.z); }
  const sgn = sprite([['🎈 물풍선 배틀 섬', 54], ['수학 · 8명 서바이벌 · 3D', 30, '#7a5a2a']], 480, 130, undefined, .8); sgn.position.set(ENT.x, 4.2, ENT.z); g.add(sgn);
  for (const s of [-1, 1]) add(new T.CylinderGeometry(.2, .24, 3.4, 10), lam('#e0503a'), ENT.x + s * 1.6, 1.7, ENT.z + s * -1.6, g);
  const COVER = [];
  const cols = ['#ff7a59', '#ffc23d', '#5ac06a', '#4aa8f0', '#b07ae0', '#ff8fc0'];
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + .3, rr = i % 3 === 0 ? 7 : 13.5, x = C.x + Math.cos(a) * rr, z = C.z + Math.sin(a) * rr, kind = i % 3;
    if (kind === 0) { const m = add(new T.TorusGeometry(1.1, .55, 14, 28), lam(cols[i % 6]), x, 1.05, z, g); m.rotation.x = Math.PI / 2 - .2; COVER.push({ x, z, r: 1.6, h: 1.6 }); }   // 큰 튜브
    else if (kind === 1) { add(new T.BoxGeometry(3.2, 1.6, .8), lam(cols[(i + 2) % 6]), x, 1.3, z, g).rotation.y = a; COVER.push({ x, z, r: 1.6, h: 1.8 }); }   // 낮은 벽
    else { for (const [dx, dz] of [[-.7, -.7], [.7, -.7], [-.7, .7], [.7, .7]]) add(new T.CylinderGeometry(.12, .12, 3.4, 8), lam('#f3ead6'), x + dx, 2.2, z + dz, g);
      add(new T.BoxGeometry(1.9, .25, 1.9), lam(cols[(i + 4) % 6]), x, 2.8, z, g); add(new T.ConeGeometry(1.5, 1.2, 4), lam(cols[(i + 1) % 6]), x, 4.6, z, g).rotation.y = Math.PI / 4; COVER.push({ x, z, r: 1.2, h: 3 }); } }   // 망루
  const blocked = (x, z, rr = .4) => Math.hypot(x - C.x, z - C.z) > C.r - .6 || COVER.some(c => Math.hypot(x - c.x, z - c.z) < c.r + rr);
  /* 소나기 구름 벽(안전 구역 테두리) */
  const wallM = new T.MeshBasicMaterial({ color: '#6a8ad0', transparent: true, opacity: .22, side: T.DoubleSide, depthWrite: false });
  const wall = new T.Mesh(new T.CylinderGeometry(1, 1, 9, 64, 1, true), wallM); wall.position.y = 4.5; wall.visible = false; g.add(wall);
  const ringM = new T.Mesh(new T.RingGeometry(.97, 1, 96), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .8 })); ringM.rotation.x = -Math.PI / 2; ringM.position.y = .53; ringM.visible = false; g.add(ringM);
  const cloud = new T.Group(); for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; add(new T.SphereGeometry(rnd(1.4, 2.2), 10, 8), new T.MeshLambertMaterial({ color: '#aab4c8', transparent: true, opacity: .6, depthWrite: false }), Math.cos(a), 12 + rnd(-.5, .5), Math.sin(a), cloud, false).userData.a = a; } cloud.visible = false; g.add(cloud);
  /* 보급 상자 · 물풍선 · 물보라 */
  const crateGeo = new T.BoxGeometry(.9, .7, .9), lidGeo = new T.BoxGeometry(.96, .14, .96), balGeo = new T.SphereGeometry(.17, 12, 10), splGeo = new T.RingGeometry(.1, .6, 20);
  const BAL_COL = ['#4aa8f0', '#ff7a9a', '#ffc23d', '#5ac06a'];
  const crates = [], balls = [], splashes = [];
  function addCrate() { let x, z, k = 0; do { const a = rnd(0, 7), rr = Math.sqrt(Math.random()) * (A.zr ? Math.min(A.zr * .85, C.r - 2) : C.r - 2); x = (A.zc ? A.zc.x : C.x) + Math.cos(a) * rr; z = (A.zc ? A.zc.z : C.z) + Math.sin(a) * rr; } while (blocked(x, z, 1) && ++k < 30);
    const m = new T.Group(); m.position.set(x, .5, z); add(crateGeo, lam('#c98a3a'), 0, .35, 0, m); add(lidGeo, lam('#4aa8f0'), 0, .74, 0, m); const q = sprite([['?', 90, '#fff']], 120, 120, 'rgba(74,168,240,.95)', .55); q.position.y = 1.5; m.add(q); g.add(m); crates.push({ x, z, m }); }
  /* ── 사람(나 + 로봇) ── */
  const NAMES = ['방울이', '첨벙이', '퐁퐁이', '물총새', '파도', '소나기', '구름이'];
  const P = []; let st = null;
  function dropsFor(o) { const d = new T.Group(); for (let i = 0; i < HP; i++) add(new T.SphereGeometry(.11, 10, 8), new T.MeshBasicMaterial({ color: '#2f8ae0' }), (i - 1) * .3, 0, 0, d, false); d.position.y = 2.8; o.holder.add(d); o.drops = d; }
  const umbGeo = new T.SphereGeometry(1.1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  function shield(o) { if (!o.umb) { o.umb = new T.Mesh(umbGeo, new T.MeshLambertMaterial({ color: '#ffc23d', transparent: true, opacity: .55, side: T.DoubleSide })); o.umb.position.y = 1.9; o.umb.scale.y = .5; o.holder.add(o.umb); } o.umb.visible = true; o.shT = 6; }
  function towel(o) { const tw = add(new T.BoxGeometry(.9, .5, .6), lam('#fffaf0'), 0, 1.45, 0, o.holder, false); o.towel = tw; }
  function newBot(i) { const holder = new T.Group(); const gg = chibi(); holder.add(gg); g.add(holder); const nm = sprite([[NAMES[i], 44]], 240, 70, 'rgba(255,251,242,.9)', .42); nm.position.y = 2.95; holder.add(nm);
    const o = { bot: 1, name: NAMES[i], holder, g: gg, hp: HP, ammo: 3, vy: 0, y: 0, cd: rnd(1, 2), think: 0, tx: 0, tz: 0, quiz: 0, shT: 0, out: 0, aim: rnd(.5, 1.1), hits: 0 }; dropsFor(o); return o; }
  /* ── 화면 위 조작판 ── */
  const css = document.createElement('style'); css.textContent = `#ar{position:fixed;inset:0;z-index:5;pointer-events:none;font-size:14px}#ar>*{pointer-events:auto}
#ar .hud{position:absolute;left:50%;transform:translateX(-50%);top:max(8px,env(safe-area-inset-top));display:flex;gap:6px;flex-wrap:wrap;justify-content:center;max-width:calc(100% - 16px)}#ar .hud span{background:rgba(20,30,50,.72);color:#fff;border-radius:12px;padding:6px 10px;font-weight:700}
#ar .feed{position:absolute;right:10px;top:56px;display:grid;gap:4px;pointer-events:none;max-width:46vw}#ar .feed div{background:rgba(255,251,242,.9);border-radius:10px;padding:4px 8px;font-size:12.5px}
#ar .act{position:absolute;right:14px;bottom:18px;display:grid;gap:10px;justify-items:end}#ar .act button{width:76px;height:76px;border-radius:50%;font-size:15px;line-height:1.1;box-shadow:0 6px 16px rgba(0,0,0,.25)}#ar #arT{width:92px;height:92px;background:#2f8ae0;color:#fff;font-size:17px}
#ar .stick{position:absolute;left:18px;bottom:22px;width:128px;height:128px;border-radius:50%;background:rgba(255,255,255,.25);border:2px solid rgba(255,255,255,.6);touch-action:none}#ar .stick i{position:absolute;left:39px;top:39px;width:50px;height:50px;border-radius:50%;background:rgba(255,251,242,.9)}
#ar .quiz{position:absolute;left:50%;top:22%;transform:translateX(-50%);width:min(420px,calc(100% - 20px));background:rgba(255,251,242,.97);border-radius:18px;padding:12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.25);display:grid;gap:8px}
#ar .quiz h3{margin:0;font-size:17px}#ar .quiz .qo{display:grid;grid-template-columns:1fr 1fr;gap:8px}#ar .quiz .qo button{min-height:50px;font-size:19px}#ar .quiz small{color:#6a5646}#ar .bar2{height:6px;border-radius:3px;background:#efe2c8;overflow:hidden}#ar .bar2 b{display:block;height:100%;background:#2f8ae0}
#ar .end{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(440px,calc(100% - 20px));background:#fffbf2;border-radius:20px;padding:18px;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.3);display:grid;gap:10px}#ar .end h2{margin:0;font-size:26px}#ar .end .row{display:flex;gap:8px;justify-content:center}
#ar .start{position:absolute;inset:0;background:rgba(20,30,50,.55);display:grid;place-items:center}#ar .start>div{background:#fffbf2;border-radius:20px;padding:18px;width:min(460px,calc(100% - 20px));display:grid;gap:10px;text-align:center}#ar .start h2{margin:0;font-size:24px}#ar .start ol{text-align:left;margin:0;padding-left:20px;line-height:1.55}#ar .start .row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}#ar .start .row button{min-width:92px;min-height:48px;font-size:17px}
#ar .aim{position:absolute;left:50%;top:46%;width:18px;height:18px;margin:-9px;border:2px solid rgba(255,255,255,.9);border-radius:50%;pointer-events:none}
@media (hover:hover) and (pointer:fine){#ar .stick{display:none}}`;
  document.head.appendChild(css);
  const box = document.createElement('div'); box.id = 'ar'; box.hidden = true; box.setAttribute('role', 'region'); box.setAttribute('aria-label', '물풍선 배틀 섬');
  box.innerHTML = `<div class="hud"><span id="arLeft"></span><span id="arHp"></span><span id="arAmmo"></span><span id="arZone"></span><button class="soft" id="arX">나가기</button></div><div class="feed" id="arFeed" aria-live="polite"></div><div class="aim"></div>
<div class="stick" id="arStick"><i></i></div><div class="act"><button class="soft" id="arJ">⤴️<br>점프</button><button id="arT">💦<br>던지기 F</button></div>
<div class="quiz" id="arQ" hidden><h3 id="arQq"></h3><div class="bar2"><b id="arQt"></b></div><div class="qo" id="arQo"></div><small id="arQe"></small></div>
<div class="end" id="arE" hidden><h2 id="arEh"></h2><p id="arEp"></p><p id="arEb"></p><div class="row"><button id="arER">다시 하기</button><button class="soft" id="arEX">나가기</button></div></div>
<div class="start" id="arS" hidden><div><h2>🎈 물풍선 배틀 섬</h2><ol><li>방향키·WASD(휴대폰은 왼쪽 막대)로 달리고, 화면을 끌어 둘러봐요.</li><li><b>F</b>(💦)로 가까운 상대에게 물풍선을 던져요. 풍선은 포물선으로 날아가요. <b>스페이스</b>로 뛰어 피해요.</li><li>파란 <b>?</b> 상자에 다가가면 수학 문제! 맞히면 풍선 4개 + 우산(6초), 틀리면 풍선 1개와 풀이.</li><li>소나기 구름이 다가와요. 흰 동그라미 안에 있어야 해요. 세 번 젖으면 탈락!</li></ol><p>학년을 골라 시작해요 — 8명 중 마지막까지 보송보송하면 1등</p><div class="row" id="arG"></div><button class="soft" id="arSX">나가기</button></div></div>`;
  document.body.appendChild(box); const $ = id => document.getElementById(id);
  for (const gr of ['중1', '중2', '중3']) { const b = document.createElement('button'); b.textContent = gr; b.onclick = () => start(gr); $('arG').appendChild(b); }
  const REC = () => { try { return JSON.parse(localStorage.getItem('park-arena')) || {}; } catch (e) { return {}; } };
  /* 조작 */
  const K = new Set(); let stick = { x: 0, y: 0, id: null };
  const onKey = (e, down) => { if (!A.on) return; const k = e.key.toLowerCase(); if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) { e.preventDefault(); e.stopPropagation(); down ? K.add(k) : K.delete(k); }
    else if (down && e.code === 'Space') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) hop(st && st.me); } else if (down && k === 'f') { e.preventDefault(); throwMine(); }
    else if (down && st && st.q && ['1', '2', '3', '4'].includes(k)) answer(+k - 1); else if (down && k === 'escape') A.exit(); };
  addEventListener('keydown', e => onKey(e, true), true); addEventListener('keyup', e => onKey(e, false), true); addEventListener('blur', () => K.clear());
  const sk = $('arStick'), knob = sk.firstChild;
  sk.addEventListener('pointerdown', e => { stick.id = e.pointerId; sk.setPointerCapture(e.pointerId); mv(e); }); sk.addEventListener('pointermove', e => { if (e.pointerId === stick.id) mv(e); });
  const up = () => { stick = { x: 0, y: 0, id: null }; knob.style.transform = ''; }; sk.addEventListener('pointerup', up); sk.addEventListener('pointercancel', up);
  function mv(e) { const r = sk.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, d = Math.min(1, Math.hypot(dx, dy) / 50), a = Math.atan2(dy, dx); stick.x = Math.cos(a) * d; stick.y = Math.sin(a) * d; knob.style.transform = `translate(${stick.x * 40}px,${stick.y * 40}px)`; }
  $('arT').addEventListener('pointerdown', e => { e.preventDefault(); throwMine(); }); $('arJ').addEventListener('pointerdown', e => { e.preventDefault(); hop(st && st.me); });
  $('arX').onclick = $('arSX').onclick = $('arEX').onclick = () => A.exit(); $('arER').onclick = () => { $('arE').hidden = true; $('arS').hidden = false; };

  const feed = s => { const d = document.createElement('div'); d.textContent = s; $('arFeed').prepend(d); while ($('arFeed').children.length > 4) $('arFeed').lastChild.remove(); setTimeout(() => d.remove(), 5000); };
  A.enter = () => { A.on = true; box.hidden = false; $('arS').hidden = false; $('arE').hidden = true; $('arQ').hidden = true; me.holder.position.set(ENT.x, .5, ENT.z); me.tx = ENT.x; me.tz = ENT.z; ui(true); };
  A.exit = () => { clearMatch(); A.on = false; box.hidden = true; K.clear(); me.holder.position.set(ENT.x - 3, 0, ENT.z - 3); me.tx = ENT.x - 3; me.tz = ENT.z - 3; ui(false); };
  function clearMatch() { if (!st) return; for (const o of P) { if (o.bot) g.remove(o.holder); else { if (o.drops) o.holder.remove(o.drops); if (o.umb) o.holder.remove(o.umb); if (o.towel) o.holder.remove(o.towel); o.drops = o.umb = o.towel = null; } }
    P.length = 0; for (const c of crates) g.remove(c.m); crates.length = 0; for (const b of balls) g.remove(b.m); balls.length = 0; for (const s of splashes) g.remove(s.m); splashes.length = 0; wall.visible = ringM.visible = cloud.visible = false; st = null; }
  function start(gr) { clearMatch(); $('arS').hidden = true; $('arE').hidden = true;
    const mine = { me: 1, name: '나', holder: me.holder, g: me.g, hp: HP, ammo: 3, vy: 0, y: 0, cd: 0, shT: 0, out: 0, hits: 0 }; dropsFor(mine); P.push(mine);
    for (let i = 0; i < BOTS; i++) P.push(newBot(i));
    P.forEach((o, i) => { const a = i / P.length * Math.PI * 2 + rnd(-.2, .2); let x = C.x + Math.cos(a) * 15, z = C.z + Math.sin(a) * 15; if (blocked(x, z)) { x = C.x + Math.cos(a) * 11; z = C.z + Math.sin(a) * 11; } o.holder.position.set(x, .5, z); o.tx = x; o.tz = z; o.g.rotation.y = Math.atan2(C.x - x, C.z - z); });
    for (let i = 0; i < 8; i++) addCrate();
    st = { gr, t: 0, me: mine, q: null, ok: 0, tried: 0, phase: 0, zc: { x: C.x, z: C.z }, zr: C.r + 2, from: null, to: null, ph0: 0, crateT: 8, place: 0 }; A.zc = st.zc; A.zr = st.zr;
    nextPhase(); wall.visible = ringM.visible = cloud.visible = true; feed(`${gr} 수학 · 시작! 파란 ? 상자를 찾아요`); hud(); }
  /* 구역: 25초 기다렸다 15초 동안 줄어듦, 다섯 단계 */
  const RADII = [C.r + 2, 15, 10, 6, 3, 1.2];
  function nextPhase() { if (st.phase >= RADII.length - 1) return; const r1 = RADII[st.phase + 1], a = rnd(0, 7), off = rnd(0, Math.max(0, st.zr - r1) * .6);
    st.from = { x: st.zc.x, z: st.zc.z, r: st.zr }; st.to = { x: st.zc.x + Math.cos(a) * off, z: st.zc.z + Math.sin(a) * off, r: r1 }; st.ph0 = st.t; st.phase++; }
  const alive = () => P.filter(o => !o.out);
  function hud() { if (!st) return; const m = st.me, w = st.t - st.ph0; $('arLeft').textContent = `👥 ${alive().length}/${P.length}`; $('arHp').textContent = '💧'.repeat(Math.max(0, m.hp)) + '·'.repeat(HP - Math.max(0, m.hp));
    $('arAmmo').textContent = `🎈 ${m.ammo}`; $('arZone').textContent = st.phase >= RADII.length - 1 && w > 40 ? '☁️ 마지막 구역' : w < 25 ? `☁️ ${Math.ceil(25 - w)}초 뒤 구름이 다가와요` : '☁️ 구름이 다가오는 중!'; }
  /* 점프 · 던지기 */
  function hop(o) { if (!o || o.out || o.y > .01) return; o.vy = 6.2; actChibi(o.g, 'place', .2); }
  function target(o, cone) { let best = null, bd = 1e9; const f = o.g.rotation.y, p = o.holder.position;
    for (const q of P) { if (q === o || q.out) continue; const dx = q.holder.position.x - p.x, dz = q.holder.position.z - p.z, d = Math.hypot(dx, dz); if (d > 15) continue;
      const da = Math.abs(Math.atan2(Math.sin(Math.atan2(dx, dz) - f), Math.cos(Math.atan2(dx, dz) - f))); if (cone && da > cone) continue; const s = d + da * 6; if (s < bd) { bd = s; best = q; } } return best; }
  function throwBall(o, tgt, err = 0) { if (o.out || o.ammo <= 0 || o.cd > 0) return false; o.ammo--; o.cd = .55; const p = o.holder.position, from = { x: p.x, y: p.y + 1.5, z: p.z };
    let to; if (tgt) { const q = tgt.holder.position, d = Math.hypot(q.x - p.x, q.z - p.z), t = .35 + d * .055, lead = tgt.vel ? t * .8 : 0;
      to = { x: q.x + (tgt.vel ? tgt.vel.x * lead : 0) + rnd(-err, err), y: q.y + .9, z: q.z + (tgt.vel ? tgt.vel.z * lead : 0) + rnd(-err, err) }; o.g.rotation.y = Math.atan2(q.x - p.x, q.z - p.z); }
    else { const f = o.g.rotation.y; to = { x: p.x + Math.sin(f) * 10, y: .5, z: p.z + Math.cos(f) * 10 }; }
    const d = Math.hypot(to.x - from.x, to.z - from.z), t = .35 + d * .055, v = launch(from, to, t), m = new T.Mesh(balGeo, lam(pick(BAL_COL))); m.position.set(from.x, from.y, from.z); g.add(m);
    balls.push({ m, v, by: o, life: 3 }); actChibi(o.g, 'swing', .35); return true; }
  function throwMine() { if (!st || st.me.out || st.q) return; const m = st.me; if (m.ammo <= 0) return feed('풍선이 없어요 — ? 상자를 열어요'); throwBall(m, target(m, 1.1)); hud(); }
  function wet(o, by, why) { if (o.out) return; if (o.shT > 0) { if (o.me) feed('☂️ 우산으로 막았어요!'); return; } o.hp--; if (o.drops) o.drops.children.forEach((d, i) => d.visible = i < o.hp);
    if (by) by.hits++; if (o.me) { feed(why || '💦 맞았어요!'); hud(); } if (o.hp <= 0) out(o, by); }
  function out(o, by) { o.out = 1; o.place = alive().length + 1; towel(o); if (o.drops) o.drops.visible = false; const who = o.me ? '내가' : o.name + '이(가)';
    feed(`💦 ${who} 흠뻑 젖어 벤치로${by ? ` (${by.me ? '내' : by.name} 풍선)` : ''}`); o.benchT = 1.2; if (o.me) { if (st.q) closeQuiz(); end(); } else if (alive().length === 1 && !st.me.out) end(); hud(); }
  /* 보급 상자 문제 */
  function openQuiz(c) { const q = makeQ(st.gr); st.q = Object.assign(q, { t: 12, c }); st.tried++; $('arQq').textContent = '📦 ' + q.q; $('arQe').textContent = '1~4 키 또는 눌러서 · 12초 · 게임은 계속돼요!';
    const o = $('arQo'); o.innerHTML = ''; q.opts.forEach((s, i) => { const b = document.createElement('button'); b.className = 'soft'; b.textContent = `${i + 1}) ${s.replace(/^-/, '−')}`; b.onclick = () => answer(i); o.appendChild(b); }); $('arQ').hidden = false; }
  function answer(i) { const q = st && st.q; if (!q || q.done) return; q.done = 1; const ok = q.opts[i] === q.ans, m = st.me; [...$('arQo').children].forEach((b, k) => { b.disabled = true; if (q.opts[k] === q.ans) b.style.background = '#bfe8c8'; else if (k === i) b.style.background = '#f6c6bb'; });
    if (ok) { st.ok++; m.ammo += 4; shield(m); $('arQe').textContent = '⭕ 정답! 풍선 4개 + 우산 6초'; } else { m.ammo += 1; $('arQe').textContent = `❌ 정답은 ${q.ans.replace(/^-/, '−')} — ${q.e} (풍선 1개)`; }
    hud(); setTimeout(() => { if (st && st.q === q) closeQuiz(); }, ok ? 1100 : 3200); }
  function closeQuiz() { $('arQ').hidden = true; st.q = null; }
  function end() { const m = st.me, place = m.out ? m.place : 1, R = REC(), k = st.gr, best = !R[k] || place < R[k]; if (best) { R[k] = place; try { localStorage.setItem('park-arena', JSON.stringify(R)); } catch (e) {} }
    st.over = 1; $('arEh').textContent = place === 1 ? '🏆 1등! 끝까지 보송보송' : `${P.length}명 중 ${place}등`; $('arEp').textContent = `${st.gr} 문제 ${st.tried}개 중 ${st.ok}개 맞힘 · 풍선 명중 ${m.hits}번`;
    $('arEb').textContent = best ? '내 최고 순위예요! (이 기기에만 기록)' : `내 최고 ${R[k]}등 (이 기기에만 기록)`; setTimeout(() => { if (st && st.over) $('arE').hidden = false; }, place === 1 ? 600 : 1500); }
  /* ── 한 틀 ── */
  const V = new T.Vector3(), V2 = new T.Vector3();
  function moveP(o, dx, dz, sp, dt) { const p = o.holder.position, d = Math.hypot(dx, dz); o.vel = o.vel || { x: 0, z: 0 }; if (d < .01) { o.vel.x = o.vel.z = 0; animChibi(o.g, dt, 0, o.y > .01); return; }
    const vx = dx / d * sp, vz = dz / d * sp; let nx = p.x + vx * dt, nz = p.z + vz * dt; if (blocked(nx, nz)) { if (!blocked(nx, p.z)) nz = p.z; else if (!blocked(p.x, nz)) nx = p.x; else { nx = p.x; nz = p.z; } }
    o.vel.x = (nx - p.x) / dt; o.vel.z = (nz - p.z) / dt; p.x = nx; p.z = nz; turnChibi(o.g, dx, dz, dt * 12); animChibi(o.g, dt, 1.15, o.y > .01); }
  function botThink(o, dt) { o.think -= dt; const p = o.holder.position, z = st, inZone = Math.hypot(p.x - z.zc.x, p.z - z.zc.z) < z.zr - 1.5;
    if (o.quiz > 0) { o.quiz -= dt; animChibi(o.g, dt, 0); if (o.quiz <= 0) { if (Math.random() < .7) { o.ammo += 4; shield(o); } else o.ammo += 1; } return; }
    if (o.think <= 0) { o.think = rnd(.4, .8); const foe = target(o, 0), cr = crates.reduce((b, c) => { const d = Math.hypot(c.x - p.x, c.z - p.z); return !b || d < b.d ? { c, d } : b; }, null);
      if (!inZone) { o.tx = z.zc.x + rnd(-2, 2); o.tz = z.zc.z + rnd(-2, 2); o.mode = 'zone'; }
      else if (o.ammo < 2 && cr) { o.tx = cr.c.x; o.tz = cr.c.z; o.mode = 'crate'; }
      else if (foe) { const q = foe.holder.position, d = Math.hypot(q.x - p.x, q.z - p.z), want = rnd(6, 9), s = Math.random() < .5 ? 1 : -1; const ux = (p.x - q.x) / d, uz = (p.z - q.z) / d;
        o.tx = q.x + ux * want - uz * s * 3; o.tz = q.z + uz * want + ux * s * 3; o.mode = 'fight'; o.foe = foe; if (Math.random() < .12) hop(o); }
      else { const a = rnd(0, 7), r = rnd(0, Math.max(1, z.zr - 3)); o.tx = z.zc.x + Math.cos(a) * r; o.tz = z.zc.z + Math.sin(a) * r; o.mode = 'roam'; } }
    moveP(o, o.tx - p.x, o.tz - p.z, Math.hypot(o.tx - p.x, o.tz - p.z) < .5 ? 0 : 4.6, dt);
    if (o.mode === 'fight' && o.foe && !o.foe.out && o.ammo > 0 && o.cd <= 0 && (o.fireT = (o.fireT || 0) - dt) <= 0) { const q = o.foe.holder.position; if (Math.hypot(q.x - p.x, q.z - p.z) < 13) { throwBall(o, o.foe, o.aim); o.fireT = rnd(1.1, 2.2); } } }
  A.tick = (dt) => { if (!A.on) return; const yaw = view();
    if (st) { st.t += dt; const z = st;
      /* 구역 */ const w = st.t - st.ph0; if (w > 25 && st.from) { const k = Math.min(1, (w - 25) / 15); st.zc.x = st.from.x + (st.to.x - st.from.x) * k; st.zc.z = st.from.z + (st.to.z - st.from.z) * k; st.zr = st.from.r + (st.to.r - st.from.r) * k; if (k >= 1) { st.from = null; if (st.phase < RADII.length - 1) nextPhase(); else st.ph0 = st.t - 41; } }
      A.zr = z.zr; wall.position.set(z.zc.x, 4.5, z.zc.z); wall.scale.set(z.zr, 1, z.zr); ringM.position.set(z.zc.x, .53, z.zc.z); ringM.scale.set(z.zr, z.zr, 1);
      cloud.position.set(z.zc.x, 0, z.zc.z); cloud.children.forEach(c => { const rr = z.zr + 3; c.position.set(Math.cos(c.userData.a + st.t * .05) * rr, c.position.y, Math.sin(c.userData.a + st.t * .05) * rr); });
      /* 상자 */ if ((st.crateT -= dt) <= 0 && crates.length < 8) { addCrate(); st.crateT = rnd(5, 9); }
      for (let i = crates.length - 1; i >= 0; i--) { const c = crates[i]; c.m.rotation.y += dt; c.m.children[2].position.y = 1.5 + Math.sin(st.t * 3 + i) * .12;
        if (Math.hypot(c.x - z.zc.x, c.z - z.zc.z) > z.zr + 1) { g.remove(c.m); crates.splice(i, 1); continue; }
        const who = P.find(o => !o.out && !(o.me && st.q) && !(o.bot && o.quiz > 0) && Math.hypot(o.holder.position.x - c.x, o.holder.position.z - c.z) < 1.1);
        if (who) { g.remove(c.m); crates.splice(i, 1); if (who.me) openQuiz(c); else who.quiz = rnd(2, 4); } }
      /* 사람 */
      for (const o of P) { o.cd -= dt; if (o.shT > 0 && (o.shT -= dt) <= 0 && o.umb) o.umb.visible = false;
        if (o.vy || o.y > 0) { o.vy -= 20 * dt; o.y = Math.max(0, o.y + o.vy * dt); if (o.y === 0) o.vy = 0; } o.holder.position.y = .5 + o.y;
        if (o.out) { if (o.benchT > 0 && (o.benchT -= dt) <= 0 && o.bot) o.holder.visible = false; animChibi(o.g, dt, 0); continue; }
        const p = o.holder.position, outside = Math.hypot(p.x - z.zc.x, p.z - z.zc.z) > z.zr; if (outside) { if ((o.rainT = (o.rainT || 0) + dt) > 4) { o.rainT = 0; wet(o, null, '🌧 구름 밖이라 비에 젖었어요 — 흰 동그라미 안으로!'); } } else o.rainT = Math.min(o.rainT || 0, 3);
        if (o.me) { let kx = (K.has('arrowright') || K.has('d') ? 1 : 0) - (K.has('arrowleft') || K.has('a') ? 1 : 0) + stick.x, kz = (K.has('arrowdown') || K.has('s') ? 1 : 0) - (K.has('arrowup') || K.has('w') ? 1 : 0) + stick.y;
          const c = Math.cos(yaw), s = Math.sin(yaw); moveP(o, kx * c + kz * s, -kx * s + kz * c, 5.6, dt); }
        else botThink(o, dt); }
      /* 풍선 */
      for (let i = balls.length - 1; i >= 0; i--) { const b = balls[i], m = b.m; b.v.vy -= G * dt; m.position.x += b.v.vx * dt; m.position.y += b.v.vy * dt; m.position.z += b.v.vz * dt; b.life -= dt;
        let hit = P.find(o => o !== b.by && !o.out && Math.hypot(o.holder.position.x - m.position.x, o.holder.position.z - m.position.z) < .55 && m.position.y > o.holder.position.y - .1 && m.position.y < o.holder.position.y + 1.9);
        const cov = COVER.find(c => Math.hypot(c.x - m.position.x, c.z - m.position.z) < c.r - .3 && m.position.y < c.h + .5);
        if (hit || cov || m.position.y < .55 || b.life <= 0) { if (hit) wet(hit, b.by); const s = new T.Mesh(splGeo, new T.MeshBasicMaterial({ color: '#9fd8ff', transparent: true, opacity: .9, side: T.DoubleSide })); s.position.copy(m.position); s.position.y = Math.max(.56, s.position.y); s.rotation.x = -Math.PI / 2; g.add(s); splashes.push({ m: s, t: .5 }); g.remove(m); balls.splice(i, 1); } }
      for (let i = splashes.length - 1; i >= 0; i--) { const s = splashes[i]; s.t -= dt; s.m.scale.setScalar(1 + (.5 - s.t) * 3); s.m.material.opacity = s.t * 1.8; if (s.t <= 0) { g.remove(s.m); splashes.splice(i, 1); } }
      if (st.q && !st.q.done && (st.q.t -= dt) <= 0) { st.q.done = 1; st.me.ammo += 1; $('arQe').textContent = `⏰ 시간 끝! 정답은 ${st.q.ans.replace(/^-/, '−')} — ${st.q.e}`; const q = st.q; setTimeout(() => { if (st && st.q === q) closeQuiz(); }, 2600); hud(); }
      if (st.q) $('arQt').style.width = Math.max(0, st.q.t / 12 * 100) + '%';
      if ((st.hudT = (st.hudT || 0) - dt) <= 0) { st.hudT = .25; hud(); }
    } else animChibi(me.g, dt, 0);
    /* 3인칭 카메라(어깨 뒤) */
    const p = me.holder.position; V.set(p.x + Math.sin(yaw) * 6.5, p.y + 3.4, p.z + Math.cos(yaw) * 6.5); cam.position.lerp(V, Math.min(1, dt * 7)); V2.set(p.x - Math.sin(yaw) * 4, p.y + 1.5, p.z - Math.cos(yaw) * 4); cam.lookAt(V2); };
  A.ENT = ENT; A.state = () => st; A.throwMine = throwMine; A.answer = answer; A.start = start; A.P = P; A.crates = crates; A.K = K;
  return A;
}
