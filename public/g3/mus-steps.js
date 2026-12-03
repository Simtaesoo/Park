/* 음악관 · 음정 계단 오르기 (3D) — 2022 개정 음악 [음악 요소 · 음정(도수)] 두 음 사이의 거리를 계이름 수(도수)로 세기
   - 옛 games/mus-steps 의 자료를 그대로 쓴다: 다장조 음계 자리 i(0 = 가운데 도, 도 레 미 파 솔 라 시 도′ 레′ 미′ · 낮은 라 · 낮은 시), 주파수 261.63 × 2^(반음수/12), 계이름 표기, 소리(삼각파 + 두 배음, Web Audio), 도수 = |계단 차| + 1, 처음 음 → 둘째 음 풀이 글.
   - 건반 모양 나선 계단 탑(계단 하나 = 음 하나): 내 캐릭터가 첫 음 계단에 서고, 두 음을 들은 뒤 둘째 음이 몇 도 위 · 아래인지 고르면 그만큼 계단을 뛰어 오르내리며 그 음이 다시 울려요. 정답이면 탑이 한 층 솟아 올라 꼭대기(8층)에 가까워지고, 로봇 연주자는 옆 탑에서 겨뤄요.
   - 모드: 2~5도(위로) · 2~8도(위 · 아래). 목숨 3개, 한 문제 제한 시간 약 8~6초(연속으로 맞히면 짧아짐). 모형의 한계: 도수만 다루고 완전 · 장 · 단 같은 음정의 종류는 다루지 않아요. */
import { hud, stage, label, rec, flyover, tex } from './kit.js';
export const NAMES = ['도', '레', '미', '파', '솔', '라', '시'], SEMI = [0, 2, 4, 5, 7, 9, 11];
export const freq = i => 261.63 * 2 ** ((SEMI[((i % 7) + 7) % 7] + 12 * Math.floor(i / 7)) / 12);
export const name = i => NAMES[((i % 7) + 7) % 7] + (i >= 7 ? '′' : i < 0 ? '(낮은)' : '');
const LO = -2, HI = 9, FH = 1.25, GOAL = 8, SH = .5, RC = 1.45, TM = [{ name: '🎹 2~5도', tip: '둘째 음이 첫 음보다 높아요 · 2도 ~ 5도', ds: [1, 2, 3, 4], both: false, bot: .8, bt: 6.5 }, { name: '🎼 2~8도 위 · 아래', tip: '높아지거나 낮아지거나 · 2도 ~ 8도', ds: [1, 2, 3, 4, 5, 6, 7], both: true, bot: .7, bt: 8 }];
const MODES_ = TM;
export function create(ctx) {
  const { T, chibi, look, animChibi } = ctx;
  const W = stage(T, { sky: ['#1c0f40', '#6a3a7a'], ground: '#2a1840', fog: [40, 130], sun: 1.6 }), { S, cam, add, lam } = W;
  const H = hud({ title: '🎹 음정 계단 오르기', exit: () => ctx.exit() });
  const rnd = (a, b) => a + Math.random() * (b - a), irnd = (a, b) => Math.floor(rnd(a, b + 1));
  /* ── 소리(옛 게임 그대로) ── */
  let ac = null;
  function tone(f, at, dur = .55) { const o = ac.createOscillator(), g = ac.createGain(), o2 = ac.createOscillator(), g2 = ac.createGain(); o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = f; o2.frequency.value = f * 2;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.35, at + .02); g.gain.exponentialRampToValueAtTime(.001, at + dur); g2.gain.setValueAtTime(.06, at); g2.gain.exponentialRampToValueAtTime(.001, at + dur * .6);
    o.connect(g).connect(ac.destination); o2.connect(g2).connect(ac.destination); o.start(at); o2.start(at); o.stop(at + dur + .05); o2.stop(at + dur + .05); }
  const playAt = (i, delay = 0) => { if (!ac) return; try { tone(freq(i), ac.currentTime + .03 + delay); } catch (e) {} };
  /* ── 무대: 별 · 달 · 떠다니는 음표 · 건반 바닥 ── */
  { const n = 420, pts = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), e = rnd(.12, 1.4), r = 420; pts[i * 3] = Math.cos(a) * Math.cos(e) * r; pts[i * 3 + 1] = Math.sin(e) * r * .8; pts[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r - 60; }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pts, 3)); S.add(new T.Points(geo, new T.PointsMaterial({ color: '#ffffff', size: 2.2, sizeAttenuation: false, fog: false })));
    const moon = add(new T.SphereGeometry(20, 24, 16), new T.MeshBasicMaterial({ color: '#fff0c8', fog: false }), -90, 120, -260, S, false); add(new T.SphereGeometry(26, 24, 16), new T.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, opacity: .18, fog: false }), -90, 120, -260, S, false); }
  const noteL = label(T, [['♪', 110, '#ffd86a']], 140, 140, null, .8), notes = []; for (let i = 0; i < 16; i++) { const s = noteL.clone(); s.position.set(rnd(-16, 16), rnd(1, 20), rnd(-14, 6)); s.userData = { sp: rnd(.25, .6), ph: rnd(0, 6) }; S.add(s); notes.push(s); }
  { for (let i = -18; i <= 18; i++) { const x = i * .75, w = add(new T.BoxGeometry(.7, .2, 9), '#f6f0e6', x, .02, 5.5, S, false); w.receiveShadow = true; if ([0, 1, 3, 4, 5].includes(((i % 7) + 7) % 7)) add(new T.BoxGeometry(.4, .22, 5.2), '#241a30', x + .37, .06, 3.6, S, false); }
    for (const x of [-15, 15]) { add(new T.BoxGeometry(2.2, 5.2, 1.8), '#3a2a52', x, 2.6, -4); add(new T.CylinderGeometry(.7, .7, .3, 18), '#1a1228', x, 3.6, -3.05, S, false).rotation.x = Math.PI / 2; add(new T.CylinderGeometry(.45, .45, .3, 18), '#1a1228', x, 1.4, -3.05, S, false).rotation.x = Math.PI / 2; add(new T.CylinderGeometry(.06, .06, 7, 6), '#8a7a9a', x, 8.6, -4); add(new T.SphereGeometry(.45, 12, 8), new T.MeshBasicMaterial({ color: '#ffd86a' }), x, 12.2, -4, S, false); } }
  /* ── 나선 계단 탑 ── */
  const stepTex = i => tex(T, 128, 128, (g, w, h) => { g.fillStyle = '#fbf6ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#e4d9c6'; g.fillRect(0, h - 14, w, 14); g.strokeStyle = '#b9a98f'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); g.fillStyle = '#7a4aa8'; g.beginPath(); g.arc(w / 2, 44, 14, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '800 20px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(NAMES[((i % 7) + 7) % 7], w / 2, 45); });
  const stepMats = []; for (let i = LO; i <= HI; i++) { const top = new T.MeshLambertMaterial({ map: stepTex(i) }), side = lam('#efe6d6'); stepMats.push([side, side, top, lam('#cdbfa8'), side, side]); }
  const TH = k => -.35 + k * .38, stepGeo = new T.BoxGeometry(1.95, .28, .6), blackGeo = new T.BoxGeometry(1.05, .14, .3), stepLab = {}, SP = (i) => { const k = i - LO, th = TH(k); return new T.Vector3(Math.cos(th) * RC, k * SH + .14, Math.sin(th) * RC); };
  function tower(cx, accent) { const g = new T.Group(); g.position.set(cx, 0, 0); S.add(g); add(new T.CylinderGeometry(3.1, 3.3, .35, 28), '#3a2a52', 0, .17, 0, g); add(new T.TorusGeometry(3.1, .09, 8, 40), accent, 0, .36, 0, g).rotation.x = Math.PI / 2;
    const colH = GOAL * FH + 7.6, col = add(new T.CylinderGeometry(.42, .5, colH, 14), '#d8c8ea', 0, colH / 2, 0, g); for (let f = 0; f <= GOAL; f++) add(new T.TorusGeometry(.5, .06, 6, 20), f === GOAL ? '#ffd86a' : accent, 0, f * FH + .5, 0, g).rotation.x = Math.PI / 2;
    const top = add(new T.CylinderGeometry(.05, .05, 2.2, 6), '#ffd86a', 0, GOAL * FH + 8.7, 0, g); const flag = add(new T.PlaneGeometry(1.4, .8), new T.MeshLambertMaterial({ color: accent, side: T.DoubleSide }), .7, GOAL * FH + 9.4, 0, g, false);
    const goal = label(T, [['🏁 꼭대기 · ' + GOAL + '층', 44, '#7a4a00']], 420, 90, 'rgba(255,229,138,.95)', .8); goal.position.set(0, GOAL * FH + 10.8, 0); g.add(goal);
    const sp = new T.Group(); g.add(sp); const sx = [];
    for (let i = LO; i <= HI; i++) { const k = i - LO, th = TH(k), st = new T.Mesh(stepGeo, stepMats[k]); st.position.set(Math.cos(th) * (.45 + .975), k * SH, Math.sin(th) * (.45 + .975)); st.rotation.y = -th; st.castShadow = st.receiveShadow = true; sp.add(st); sx.push(st);
      if ([0, 1, 3, 4, 5].includes(((i % 7) + 7) % 7) && i < HI) { const tb = th + .19, b = new T.Mesh(blackGeo, lam('#241a30')); b.position.set(Math.cos(tb) * 1.95, k * SH + SH / 2 + .17, Math.sin(tb) * 1.95); b.rotation.y = -tb; b.castShadow = true; sp.add(b); }
      const lb = label(T, [[NAMES[((i % 7) + 7) % 7] + (i >= 7 ? '′' : i < 0 ? '↓' : ''), 70, '#4a2a78']], 130, 100, 'rgba(255,255,255,.9)', .4); lb.position.set(Math.cos(th) * 3.0, k * SH + .15, Math.sin(th) * 3.0); sp.add(lb); }
    return { g, sp, sx, floor: 0, y: 0 }; }
  const me = tower(-3.9, '#ff7ab8'), bt = tower(3.9, '#4ad6c8');
  /* ── 캐릭터 · 로봇 연주자 ── */
  const mine = chibi(look()); mine.scale.setScalar(.85); me.sp.add(mine);
  function robot(col) { const g = new T.Group(), m = new T.Group(); g.add(m); const body = new T.MeshPhongMaterial({ color: col, shininess: 80 }), light = new T.MeshPhongMaterial({ color: '#e9f2ff', shininess: 90 }), dk = lam('#2a3340');
    for (const s of [-1, 1]) { add(new T.BoxGeometry(.16, .4, .2), dk, s * .14, .2, 0, m); const ar = add(new T.BoxGeometry(.1, .4, .12), body, s * .34, .62, 0, m); ar.rotation.z = s * .2; add(new T.SphereGeometry(.07, 8, 6), dk, s * .36, .4, 0, m); }
    add(new T.BoxGeometry(.5, .5, .36), body, 0, .65, 0, m); add(new T.BoxGeometry(.34, .16, .05), light, 0, .68, .19, m); for (const s of [-1, 1]) add(new T.SphereGeometry(.03, 8, 6), new T.MeshBasicMaterial({ color: '#7dffb0' }), s * .09, .68, .22, m);
    add(new T.BoxGeometry(.56, .38, .46), light, 0, 1.08, 0, m); add(new T.BoxGeometry(.44, .17, .05), '#0e1624', 0, 1.1, .24, m); for (const s of [-1, 1]) add(new T.BoxGeometry(.1, .08, .02), new T.MeshBasicMaterial({ color: '#7dffb0' }), s * .11, 1.1, .265, m);
    add(new T.CylinderGeometry(.015, .015, .26, 6), '#8a97a8', 0, 1.4, 0, m); const bm = new T.MeshBasicMaterial({ color: '#ffd86a' }), bulb = new T.Mesh(new T.SphereGeometry(.065, 10, 8), bm); bulb.position.y = 1.54; m.add(bulb);
    for (const [x, c] of [[-.1, '#ff7ab8'], [.1, '#7ad6ff']]) add(new T.BoxGeometry(.07, .2, .3), c, x, 1.08, -.12, m).rotation.z = x * 3; g.userData = { m, bm }; return g; }
  const botR = robot('#4a9fe8'); botR.scale.setScalar(1.15); bt.sp.add(botR); const botTag = label(T, [['🤖 로봇 연주자', 40]], 340, 70, 'rgba(255,251,242,.92)', .6); botTag.position.set(0, 2.2, 0); botR.add(botTag);
  const meTag = label(T, [['나', 46]], 110, 70, 'rgba(255,251,242,.92)', .5); meTag.position.set(0, 2.5, 0); mine.add(meTag);
  /* ── 숫자 단추(바닥 막대) ── */
  const root = document.createElement('div'); root.id = 'mspanel'; root.hidden = true; const style = document.createElement('style');
  style.textContent = `#mspanel{position:fixed;left:0;right:0;bottom:0;z-index:7;background:rgba(28,15,64,.93);color:#fff;padding:8px 10px calc(8px + env(safe-area-inset-bottom));display:grid;gap:6px;justify-items:center;font:14px system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;border-top:2px solid #ff7ab8}#mspanel[hidden]{display:none}
#mspanel .row{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;align-items:center}#mspanel button{font:inherit;border:0;border-radius:12px;min-height:46px;min-width:54px;padding:0 10px;background:#4a2a78;color:#fff;font-weight:800;cursor:pointer}#mspanel button.on{background:#ff7ab8;color:#2a0a24}#mspanel button.d{opacity:.45}#mspanel .big button{min-width:60px;min-height:54px;font-size:18px;background:#fff;color:#2a0a24}#mspanel .big button.ok{background:#7dffb0}#mspanel .big button.no{background:#ff9a8a}#mspanel small{display:block;font-size:11px;font-weight:600;opacity:.7}`;
  document.head.appendChild(style); document.body.appendChild(root);
  let mi = 0, mode = 'idle', dirUp = true, q = null, st = null, stopIntro = null, hopQ = [], camY = 0, bq = null;
  function panel() { const M = MODES_[mi]; root.innerHTML = `<div class="row">${M.both ? `<button data-dir="1" class="${dirUp ? 'on' : ''}">▲ 위로</button><button data-dir="-1" class="${dirUp ? '' : 'on'}">▼ 아래로</button>` : '<b>둘째 음은 몇 도 위일까요?</b>'}<button data-re>🔊 다시 듣기 <small>Space</small></button></div><div class="row big">${M.ds.map(d => `<button data-n="${d + 1}">${d + 1}도</button>`).join('')}</div>`; }
  root.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.dir) { dirUp = b.dataset.dir === '1'; panel(); } else if (b.hasAttribute('data-re')) replay(); else if (b.dataset.n) answer(+b.dataset.n - 1); });
  H.onKey = k => { if (mode !== 'ask') return; if (k === 'arrowup' || k === 'w') { if (MODES_[mi].both) { dirUp = true; panel(); } } else if (k === 'arrowdown' || k === 's') { if (MODES_[mi].both) { dirUp = false; panel(); } } else if (k === 'space') replay(); else if (/^[1-9]$/.test(k) && +k >= 2) { const d = +k - 1; if (MODES_[mi].ds.includes(d)) answer(d); } };
  const hearts = () => '♥'.repeat(Math.max(0, st.hp)) + '♡'.repeat(3 - Math.max(0, st.hp));
  const hud4 = () => { H.set('b', `🗼 ${me.floor}/${GOAL}층`); H.set('c', hearts()); H.set('d', `🤖 ${bt.floor}/${GOAL}층`); };
  function unlockBtns(on) { root.querySelectorAll('[data-n]').forEach(b => b.classList.toggle('d', !on)); }
  /* ── 한 문제 ── */
  function begin(i) { mi = i; if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume && ac.resume(); } catch (e) {} } st = { hp: 3, wrong: 0, combo: 0, n: 0, t: 0 };
    me.floor = bt.floor = 0; me.y = bt.y = 0; me.sp.position.y = bt.sp.position.y = 0; st.curMe = irnd(LO, 3); st.curBot = irnd(LO, 3); placeAt(mine, me, st.curMe); placeAt(botR, bt, st.curBot); bq = { t: 0, wait: MODES_[i].bt * rnd(.7, 1), hop: [], ph: 'think' };
    panel(); mode = 'ready'; root.hidden = true; H.set('a', ''); hud4(); H.count(() => nextQ()); }
  function placeAt(c, tw, i) { const p = SP(i); c.position.copy(p); c.userData.step = i; c.rotation.y = Math.atan2(p.x, p.z); }
  function nextQ() { const M = MODES_[mi]; let a, d, sign; for (let g = 0; g < 50; g++) { d = M.ds[irnd(0, M.ds.length - 1)]; sign = M.both && Math.random() < .5 ? -1 : 1; a = irnd(LO, HI); if (a + sign * d >= LO && a + sign * d <= HI) break; }
    st.n++; q = { a, b: a + sign * d, d: sign * d, t: Math.max(5.2, M.bt - 1 - st.combo * .25) + 1.5, max: 0, listen: 1.5, hop: [], phase: 'ask', res: 0 }; q.max = q.t; mode = 'ask'; root.hidden = false; unlockBtns(false); if (M.both) { dirUp = true; panel(); unlockBtns(false); }
    jumpTo(a); playAt(a, .15); playAt(q.b, .85); H.msg(`첫 음은 ${name(a)} … 둘째 음은 몇 도 위 · 아래?`, 0); litStep(me, a, .9); setTimeout(() => { if (q && q.a === a) litStep(me, q.b, .9); }, 700); }
  function replay() { if (mode !== 'ask' || !q) return; playAt(q.a, .02); playAt(q.b, .72); litStep(me, q.a, .6); setTimeout(() => { if (mode === 'ask') litStep(me, q.b, .6); }, 700); }
  const lit = [];
  function litStep(tw, i, dur) { const m = tw.sx[i - LO]; lit.push({ m, t: dur, mat: stepMats[i - LO] }); }
  function jumpTo(i) { const from = mine.position.clone(), to = SP(i); hopQ = [{ from, to, t: 0, dur: .35, h: 1.2 }]; mine.userData.step = i; }
  function answer(deg) { if (mode !== 'ask' || !q || q.t > q.max - q.listen) return; const M = MODES_[mi], d = M.both ? (dirUp ? deg : -deg) : deg, ok = d === q.d; resolve(d, ok, false); }
  const chain = (a, b) => { const out = []; const s = Math.sign(b - a) || 1; for (let i = a; i !== b + s; i += s) out.push(name(i)); return out.join(' → '); };
  function resolve(pick, ok, timeout) { mode = 'hop'; root.hidden = true; q.phase = 'hop'; const sign = Math.sign(pick) || 1, tgt = Math.max(LO, Math.min(HI, q.a + pick));
    hopQ = []; const path = (from, to) => { let cur = from; const s = Math.sign(to - from) || 1; while (cur !== to) { const nx = cur + s; hopQ.push({ from: SP(cur), to: SP(nx), t: 0, dur: .15, h: .35, note: nx === to ? nx : -99 }); cur = nx; } };
    if (!timeout) path(q.a, tgt); if (!ok) { path(timeout ? q.a : tgt, q.b); }
    mine.userData.step = q.b; const dg = Math.abs(q.d) + 1, dir = q.d > 0 ? '위' : '아래';
    if (ok) { st.combo++; q.res = 1; H.msg(`✔ ${name(q.a)} → ${name(q.b)} : ${dg}도 ${dir}`, 0); me.floor++; }
    else { st.combo = 0; st.hp--; st.wrong++; q.res = 2; H.msg(`${timeout ? '⏱ 시간이 다 됐어요' : '✘ 아쉬워요'} · ${chain(q.a, q.b)} 로 세면 ${dg}도 ${dir}`, 0); }
    hud4(); q.after = ok ? 1.0 : 2.8; }
  function over(win) { mode = 'over'; root.hidden = true; H.msg(''); const R = rec.get('mus-steps'), k = 'm' + mi, t = Math.round(st.t), old = R[k], best = win && (!old || t < old); if (best) { R[k] = t; rec.set('mus-steps', R); }
    const stars = !win ? 0 : st.wrong <= 1 ? 3 : st.wrong <= 3 ? 2 : 1;
    H.end({ head: win ? '🏆 꼭대기에 올랐어요!' : st.hp <= 0 ? '🎵 목숨을 다 썼어요' : '🤖 로봇 연주자가 먼저 꼭대기에 올랐어요', lines: [win ? `${t}초 · ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} · 틀린 문제 ${st.wrong}개` : `${st.n}문제 · 🗼 ${me.floor}/${GOAL}층`, best ? '🎉 내 최고 기록! (이 기기에만)' : old ? `내 최고 ${old}초` : ''],
      learn: ['<b>도수</b>는 두 음 사이의 높이 차이를 계이름 수로 세는 거예요 — <b>처음 음을 1도</b>로 세어요', '예: 도 → 솔은 도(1) 레(2) 미(3) 파(4) 솔(5) → <b>5도 위</b>, 같은 음은 1도', '위로 올라가면 "위", 내려가면 "아래" — 한 옥타브(도 → 도′)는 8도예요', '모형의 한계: 도수만 세고 완전 · 장 · 단 같은 음정의 종류는 다루지 않아요'], again: () => begin(mi), modes: showStart }); }
  function showStart() { mode = 'menu'; root.hidden = true; H.msg(''); const R = rec.get('mus-steps'); H.start({ sub: '두 음을 듣고 둘째 음이 <b>몇 도 위 · 아래</b>인지 맞혀 <b>건반 계단 탑의 꼭대기(8층)</b>에 먼저 올라가요',
    how: ['첫 음 → 둘째 음 순서로 두 음이 울려요. <b>🔊 다시 듣기</b>(Space)로 또 들을 수 있어요.', '아래 <b>숫자 단추</b>(키보드 숫자 2~8)로 도수를 골라요. 도수는 <b>처음 음을 1로 세어</b> 몇 번째 음인지예요 (도 → 솔 = 5도).', '2~8도 모드는 <b>▲ 위로 / ▼ 아래로</b>(↑ ↓ 키)를 먼저 골라요.', '맞히면 캐릭터가 그만큼 계단을 뛰어 오르고, 탑이 한 층 솟아요. 틀리면 목숨이 줄고 세는 풀이가 나와요.'],
    modes: MODES_.map((m, i) => ({ name: m.name + (R['m' + i] ? ` · 내 최고 ${R['m' + i]}초` : ''), tip: m.tip, go: () => begin(i) })), intro: cb => intro(cb) }); }
  function intro(cb) { mode = 'intro'; root.hidden = true; stopIntro = flyover(T, cam, H, [
    { from: [12, 4, 16], to: [-8, 8, 14], look: [-3, 4, 0], t: 3, cap: '건반 모양 나선 계단 탑 — 계단 하나가 음 하나예요' },
    { from: [-2, 11, 10], to: [8, 6, 9], look: [3.9, 4, 0], t: 3, cap: '옆 탑에서는 로봇 연주자가 겨뤄요 — 먼저 꼭대기(8층)에 오르면 이겨요' },
    { from: [-5, 3, 9], to: [-3, 4, 7], look: [-3.9, 2, 0], t: 2.8, cap: '두 음을 듣고 몇 도 위 · 아래인지 맞혀요!' }], () => { stopIntro = null; cb(); }); }
  /* ── 틀마다 ── */
  const LK = new T.Vector3();
  const G = {
    S, cam, H,
    enter() { H.show(true); H.clearPad(); mi = 0; me.floor = bt.floor = 0; me.sp.position.y = bt.sp.position.y = 0; placeAt(mine, me, 0); placeAt(botR, bt, 3); cam.position.set(12, 4, 16); cam.lookAt(-3, 4, 0); camY = 0; showStart(); },
    exit() { if (stopIntro) stopIntro(); H.hideCards(); H.show(false); root.hidden = true; mode = 'idle'; },
    tick(dt) { const t = performance.now() / 1000; for (const s of notes) { s.position.y += s.userData.sp * dt; s.position.x += Math.sin(t + s.userData.ph) * dt * .3; if (s.position.y > 26) s.position.y = 1; }
      for (let i = lit.length - 1; i >= 0; i--) { const l = lit[i]; l.t -= dt; l.m.scale.y = 1 + Math.max(0, Math.sin(Math.min(1, l.t / .5) * Math.PI)) * .5; if (l.t <= 0) { l.m.scale.y = 1; lit.splice(i, 1); } }
      /* 탑이 솟는 움직임 */
      for (const tw of [me, bt]) { const ty = tw.floor * FH; tw.y += (ty - tw.y) * Math.min(1, dt * 3); tw.sp.position.y = tw.y; }
      /* 캐릭터 뛰기 */
      const hopping = hopQ.length > 0; if (hopping) { const h = hopQ[0]; h.t += dt; const k = Math.min(1, h.t / h.dur); mine.position.lerpVectors(h.from, h.to, k); mine.position.y += Math.sin(k * Math.PI) * h.h; const dx = h.to.x - h.from.x, dz = h.to.z - h.from.z; if (dx * dx + dz * dz > 1e-4) mine.rotation.y = Math.atan2(dx, dz);
        if (k >= 1) { hopQ.shift(); if (h.note !== undefined && h.note > -90) { playAt(h.note); litStep(me, h.note, .7); } } }
      animChibi(mine, dt, hopping ? 1.5 : 0, hopping, false);
      if (!hopping && q) mine.rotation.y += (Math.atan2(mine.position.x, mine.position.z) - mine.rotation.y) * Math.min(1, dt * 4);
      botR.userData.m.position.y = Math.sin(t * 4) * .03; botR.userData.bm.color.set(bq && bq.ph === 'think' ? '#ffd86a' : '#7dffb0');
      /* 로봇 연주자 */
      if ((mode === 'ask' || mode === 'hop') && bq) { bq.t += dt; if (bq.ph === 'think' && bq.t >= bq.wait) { const M = MODES_[mi], ok = Math.random() < M.bot, cur = botR.userData.step ?? 0, d = M.ds[irnd(0, M.ds.length - 1)]; let dd = M.both && Math.random() < .5 ? -d : d; if (cur + dd < LO || cur + dd > HI) dd = -dd; if (cur + dd < LO || cur + dd > HI) dd = 1; const tgt = Math.max(LO, Math.min(HI, cur + dd));
          bq.hop = []; let c = cur; const s = Math.sign(tgt - c) || 1; while (c !== tgt) { bq.hop.push({ from: SP(c), to: SP(c + s), t: 0, dur: .15, h: .35 }); c += s; } botR.userData.step = tgt; bq.ph = 'hop'; bq.ok = ok; }
        else if (bq.ph === 'hop') { const h = bq.hop[0]; if (!h) { if (bq.ok) { bt.floor++; hud4(); if (bt.floor >= GOAL && mode !== 'over') { over(false); return; } } bq.ph = 'think'; bq.t = 0; bq.wait = MODES_[mi].bt * rnd(.7, 1.1) + (bq.ok ? 0 : 1.5); }
          else { h.t += dt; const k = Math.min(1, h.t / h.dur); botR.position.lerpVectors(h.from, h.to, k); botR.position.y += Math.sin(k * Math.PI) * h.h; botR.rotation.y = Math.atan2(h.to.x - h.from.x, h.to.z - h.from.z); if (k >= 1) bq.hop.shift(); } } }
      if (mode === 'ask' && q) { st.t += dt; q.t -= dt; const left = Math.max(0, q.t); H.set('a', `⏱ ${left.toFixed(1)}초`); if (q.max - q.t > q.listen) unlockBtns(true); if (q.t <= 0) resolve(0, false, true); }
      else if (mode === 'hop' && q) { st.t += dt; if (hopQ.length === 0) { q.after -= dt; if (q.after <= 0) { if (me.floor >= GOAL) { over(true); return; } if (st.hp <= 0) { over(false); return; } mine.userData.step = q.b; nextQ(); } } }
      /* 카메라: 두 탑이 함께 보이게, 높이는 따라간다 */
      if (mode === 'intro') return; const a = cam.aspect || 1.5, ym = (me.y * 1.2 + bt.y) / 2.2, d = Math.max(10.5, 6.2 / (.52 * a) + 2), ty = 2.2 + ym + (a < 1 ? 1.4 : .6); camY += (ty - camY) * Math.min(1, dt * 2.5);
      cam.position.lerp(LK.set(0, camY + d * .36, d * .94), Math.min(1, dt * 3)); cam.lookAt(0, camY, 0); W.follow({ x: 0, z: 0 }); },
    test: { mode: () => mode === 'menu' || mode === 'intro' || mode === 'idle' ? 'menu' : mode === 'ready' ? 'ready' : mode === 'over' ? 'over' : 'run',
      auto() { const iv = setInterval(() => { if (mode === 'over' || mode === 'idle') return clearInterval(iv); if (mode === 'ask' && q && q.max - q.t > q.listen + .1) { const d = q.d; if (MODES_[mi].both) dirUp = d > 0; answer(Math.abs(d)); } }, 300); } },
  };
  return G;
}
