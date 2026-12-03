/* 학습콘텐츠 체험관 — 쉬어 가는 미니게임 두 가지(내 캐릭터로, 체험관 안에서)
   1) 🎣 낚시터(쉼터 숲 연못): 힘 막대로 던지기 → 찌가 잠기면 바로 낚아채기 → 줄 팽팽함을 초록 칸에 두며 감기.
      줄이 너무 팽팽하면 끊기고, 너무 느슨하면 물고기가 달아난다. 멀리 던질수록 큰 물고기가 문다.
      물고기는 우리 민물고기(피라미 · 붕어 · 잉어 · 메기 · 쏘가리), 크기는 대략. 잡은 물고기는 놓아준다(잡은 기록만 이 기기에).
   2) 🏹 투호(운동장): 4 m 앞 항아리에 화살 열 개 던지기. 좌우 → 힘 순서로 막대를 멈춰 던진다. 화살은 포물선(g = 9.8)으로 난다.
      전통 놀이 투호를 단순하게 만든 것(거리 · 항아리 크기는 놀이용 값).
   점수 · 기록은 이 브라우저에만 남기고 서버에 보내지 않는다. 보상 · 해금 없음. */
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const FISH = [   // [이름, 최소 cm, 최대 cm, 힘(0~1), 좋아하는 거리(m)]
  ['피라미', 8, 15, .25, 3], ['붕어', 15, 32, .45, 5], ['잉어', 30, 70, .8, 9], ['메기', 30, 60, .7, 8], ['쏘가리', 20, 45, .6, 7]];
export const DOCK = { x: -3.5, z: -62.4 }, YARD = { x: -66, z: -34 }, POT = { x: -66, z: -38.2, mouth: .58, r: .17 };
/* 투호 화살 한 번: 좌우 조준 a(−1 ~ 1, 라디안 아님 — 0.2 rad 배), 힘 w(0 ~ 1) → 결과 */
export const ARROW = { h0: 1.25, deg: 45, vMin: 5.0, vMax: 6.4, g: 9.8 };
export function tuhoShot(a, w) {
  const v = ARROW.vMin + (ARROW.vMax - ARROW.vMin) * w, th = ARROW.deg * Math.PI / 180, yaw = a * .2, vx = v * Math.cos(th), vy = v * Math.sin(th);
  /* y = h0 + vy t − g t²/2 = mouth 이 되는 늦은 t */
  const A = -ARROW.g / 2, B = vy, C = ARROW.h0 - POT.mouth, t = (-B - Math.sqrt(B * B - 4 * A * C)) / (2 * A), dx = Math.sin(yaw) * vx * t, dz = Math.cos(yaw) * vx * t;
  const D = YARD.z - .3 - POT.z, off = Math.hypot(dx, dz - D);
  return { t, dx, dz, D, off, ok: off <= POT.r, short: dz < D, v, yaw };
}

export function createMini({ T, S, add, lam, sprite, me, cam, toast, animChibi, actChibi }) {
  const M = { on: null }, g = new T.Group(); S.add(g);
  /* ── 낚시터: 나무 다리 · 팻말 ── */
  add(new T.BoxGeometry(1.6, .2, 3.6), lam('#9a6a3a'), DOCK.x, .35, DOCK.z - 1.4, g); for (const [dx, dz] of [[-.7, -3], [.7, -3], [-.7, 0], [.7, 0]]) add(new T.CylinderGeometry(.08, .08, .8, 6), lam('#6a4a2a'), DOCK.x + dx, .1, DOCK.z + dz, g);
  const fs = sprite([['🎣 낚시터', 52], ['우리 민물고기 · 잡으면 놓아줘요', 26, '#7a5a2a']], 460, 120, undefined, .6); fs.position.set(DOCK.x + 2.4, 2.4, DOCK.z + .6); g.add(fs);
  /* ── 운동장: 흙 마당 · 던지는 선 · 항아리 ── */
  const yard = add(new T.PlaneGeometry(14, 12), lam('#d9c39a'), YARD.x, .025, YARD.z - 2, g, false); yard.rotation.x = -Math.PI / 2; yard.receiveShadow = true;
  add(new T.BoxGeometry(2.4, .03, .08), lam('#fffaf0'), YARD.x, .05, YARD.z - .45, g, false);
  const pot = new T.Group(); pot.position.set(POT.x, 0, POT.z); g.add(pot);
  const prof = [[0, 0], [.16, 0], [.2, .08], [.22, .26], [.17, .4], [.12, .48], [.13, .56], [.17, .58]].map(([x, y]) => new T.Vector2(x, y));
  add(new T.LatheGeometry(prof, 28), new T.MeshLambertMaterial({ color: '#b08a3a', side: T.DoubleSide }), 0, 0, 0, pot);
  for (const s of [-1, 1]) add(new T.CylinderGeometry(.05, .05, .22, 12, 1, true), new T.MeshLambertMaterial({ color: '#b08a3a', side: T.DoubleSide }), s * .22, .45, 0, pot);   // 귀(옆 구멍)
  const ys = sprite([['🏹 투호 놀이', 52], ['4 m 앞 항아리에 화살 넣기', 26, '#7a5a2a']], 420, 120, undefined, .6); ys.position.set(POT.x + 2.4, 2, POT.z - 1.2); g.add(ys);
  M.spots = [{ id: 'fish', x: DOCK.x, z: DOCK.z + .8, r: 2.6 }, { id: 'tuho', x: YARD.x, z: YARD.z + .4, r: 2.6 }];

  /* ── 화면 위 조작판(이 모듈이 만든다) ── */
  const css = document.createElement('style'); css.textContent = `#mg{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);width:min(460px,calc(100% - 20px));background:rgba(255,251,242,.96);border-radius:18px;padding:12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.2);z-index:5;display:grid;gap:8px;font-size:14px}
#mg h3{margin:0;font-size:17px;display:flex;gap:8px;align-items:center}#mg h3 span{margin-left:auto;font-size:13px;color:#6a5646;font-weight:600}#mg .gauge{position:relative;height:22px;border-radius:11px;background:#efe2c8;overflow:hidden}#mg .gauge i{position:absolute;top:0;bottom:0;width:6px;margin-left:-3px;background:#2a1a12;border-radius:3px}
#mg .gauge b{position:absolute;top:0;bottom:0;background:rgba(58,154,106,.45)}#mg .msg{min-height:20px;font-weight:700}#mg .row{display:flex;gap:6px}#mg .row button{flex:1;min-height:48px;font-size:16px}#mg small{color:#6a5646}`;
  document.head.appendChild(css);
  const box = document.createElement('div'); box.id = 'mg'; box.hidden = true; box.setAttribute('role', 'region'); box.innerHTML = `<h3 id="mgT"></h3><div class="gauge" id="mgG"><b id="mgZ"></b><i id="mgI"></i></div><div class="msg" id="mgM" role="status"></div><div class="row"><button id="mgA"></button><button class="soft" id="mgX">그만하기</button></div><small id="mgS"></small>`;
  document.body.appendChild(box); const $ = id => document.getElementById(id);
  const hold = { on: false }; const press = v => { if (!M.on) return; if (v && !hold.on) M.on.act && M.on.act(); hold.on = v; };
  $('mgA').addEventListener('pointerdown', e => { e.preventDefault(); press(true); }); addEventListener('pointerup', () => press(false)); $('mgA').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); press(true); setTimeout(() => press(false), 120); } });
  addEventListener('keydown', e => { if (!M.on) return; if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) press(true); } else if (e.key === 'Escape') M.exit(); }, true);
  addEventListener('keyup', e => { if (M.on && e.code === 'Space') press(false); }, true);
  $('mgX').onclick = () => M.exit();
  const ui = (o) => { if (o.t !== undefined) $('mgT').innerHTML = o.t; if (o.m !== undefined) $('mgM').textContent = o.m; if (o.a !== undefined) $('mgA').textContent = o.a; if (o.s !== undefined) $('mgS').textContent = o.s;
    if (o.i !== undefined) $('mgI').style.left = (clamp(o.i, 0, 1) * 100) + '%'; if (o.z !== undefined) { $('mgZ').style.left = o.z[0] * 100 + '%'; $('mgZ').style.width = (o.z[1] - o.z[0]) * 100 + '%'; } };
  const REC = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }, SAVE = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const bar = document.querySelector('.bar'), top = document.querySelector('.top');
  function begin(G) { M.on = G; fs.visible = ys.visible = false; box.hidden = false; if (bar) bar.hidden = true; if (top) top.hidden = true; hold.on = false; $('mgA').focus(); }
  M.exit = () => { const G = M.on; if (!G) return; G.end && G.end(); M.on = null; fs.visible = ys.visible = true; box.hidden = true; if (bar) bar.hidden = false; if (top) top.hidden = false; };

  /* ── 낚시 ── */
  const rod = new T.Group(); add(new T.CylinderGeometry(.015, .03, 2.2, 6), lam('#5a3a22'), 0, 1.1, 0, rod); rod.rotation.x = -.9; rod.position.set(.32, .9, .1);
  const tip = new T.Object3D(); tip.position.set(0, 2.2, 0); rod.add(tip);
  const bob = new T.Group(); add(new T.SphereGeometry(.09, 12, 8), lam('#e0503a'), 0, .04, 0, bob); add(new T.SphereGeometry(.07, 12, 8), lam('#fffaf0'), 0, -.04, 0, bob); bob.visible = false; S.add(bob);
  const lineG = new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3()]), line = new T.Line(lineG, new T.LineBasicMaterial({ color: '#fffaf0' })); line.visible = false; line.frustumCulled = false; S.add(line);
  const TP = new T.Vector3();
  M.fish = () => { const R0 = REC('park-fish'); const F = { k: 'aim', t: 0, w: 0, x: .5, dist: 0, slack: 0, fish: null, caught: 0 };
    me.holder.position.set(DOCK.x, .45, DOCK.z - 2.6); me.tx = DOCK.x; me.tz = DOCK.z - 2.6; me.g.rotation.y = Math.PI; me.g.add(rod);
    const aim = () => { F.k = 'aim'; F.t = 0; bob.visible = line.visible = false; ui({ t: '🎣 낚시 <span>멀리 던질수록 큰 물고기</span>', m: '막대가 오른쪽(멀리)으로 갈 때 눌러 던져요', a: '던지기 (스페이스)', z: [0, 0] }); };
    F.act = () => {
      if (F.k === 'aim') { F.cast = F.w; F.dist = 1.6 + F.w * 8.6; F.k = 'fly'; F.t = 0; actChibi(me.g, 'swing', .5); bob.visible = line.visible = true; ui({ m: `휙— ${F.dist.toFixed(1)} m`, a: '…' }); }
      else if (F.k === 'wait') { F.k = 'aim'; ui({ m: '너무 일찍 당겼어요. 찌가 잠길 때 당겨요' }); setTimeout(() => M.on === F && aim(), 900); }
      else if (F.k === 'bite') { /* 거리로 고르는 물고기: 좋아하는 거리에 가까울수록 잘 문다 */ const wts = FISH.map(f => Math.exp(-((f[4] - F.dist) ** 2) / 8)), sum = wts.reduce((a, b) => a + b); let r = Math.random() * sum, i = 0; while ((r -= wts[i]) > 0) i++;
        const f = FISH[i]; F.fish = { name: f[0], cm: Math.round(rnd(f[1], f[2])), pow: f[3] }; F.k = 'reel'; F.x = .5; F.pull = 0; F.slack = 0; ui({ m: '걸렸다! 꾹 누르면 감기 · 떼면 줄이 풀려요 — 초록 칸을 지켜요', a: '꾹 눌러 감기', z: [.35, .8] }); } };
    F.tick = dt => { F.t += dt; animChibi(me.g, dt, 0); me.g.rotation.y = Math.PI;
      const lineEnd = () => { rod.updateMatrixWorld(); tip.getWorldPosition(TP); lineG.attributes.position.setXYZ(0, TP.x, TP.y, TP.z); lineG.attributes.position.setXYZ(1, bob.position.x, bob.position.y + .1, bob.position.z); lineG.attributes.position.needsUpdate = true; };
      const bobAt = (d, y) => bob.position.set(DOCK.x + Math.sin(F.t * 1.3) * .05, y, DOCK.z - 2.6 - d);
      if (F.k === 'aim') { F.w = (Math.sin(F.t * 3.4 - Math.PI / 2) + 1) / 2; ui({ i: F.w }); }
      else if (F.k === 'fly') { const f = Math.min(1, F.t / .8); bobAt(F.dist * f, 1.6 + Math.sin(f * Math.PI) * 1.8 - f * 1.55); if (f >= 1) { F.k = 'wait'; F.t = 0; F.bite = rnd(1.8, 5.5); ui({ m: '기다려요… 찌가 쑥 잠기면 바로!', a: '당기기 (스페이스)' }); } }
      else if (F.k === 'wait') { bobAt(F.dist, .05 + Math.sin(F.t * 2) * .02); if (F.t > F.bite) { F.k = 'bite'; F.t = 0; ui({ m: '❗ 지금!' }); } }
      else if (F.k === 'bite') { bobAt(F.dist, -.12); if (F.t > .9) { F.k = 'aim'; ui({ m: '놓쳤어요. 찌가 잠기면 더 빨리!' }); setTimeout(() => M.on === F && aim(), 900); } }
      else if (F.k === 'reel') { const fp = F.fish.pow; if ((F.pt = (F.pt || 0) - dt) <= 0) { F.pt = rnd(.3, .7); F.pull = rnd(0, 1) * fp; }
        F.x += (hold.on ? .55 + F.pull * .9 : -.75 + F.pull * .55) * dt; F.x = clamp(F.x, 0, 1.01); const green = F.x >= .35 && F.x <= .8;
        if (hold.on && green) F.dist -= (1.3 - fp * .6) * dt; F.slack = F.x < .12 ? F.slack + dt : 0; bobAt(Math.max(.3, F.dist), -.05 + Math.sin(F.t * 9) * .04);
        ui({ i: F.x, m: F.x > .9 ? '줄이 너무 팽팽해요! 손을 떼요' : F.x < .2 ? '줄이 느슨해요 — 다시 감아요' : `감는 중… ${Math.max(0, F.dist).toFixed(1)} m` });
        if (F.x >= 1) { F.k = 'aim'; ui({ m: `툭! 줄이 끊겨 ${F.fish.name}이(가) 달아났어요` }); setTimeout(() => M.on === F && aim(), 1400); }
        else if (F.slack > 1.6) { F.k = 'aim'; ui({ m: `줄이 느슨해 ${F.fish.name}이(가) 빠져나갔어요` }); setTimeout(() => M.on === F && aim(), 1400); }
        else if (F.dist <= .3) { F.k = 'done'; F.caught++; const r = R0[F.fish.name] || 0, best = F.fish.cm > r; if (best) { R0[F.fish.name] = F.fish.cm; SAVE('park-fish', R0); } actChibi(me.g, 'wave', 1.4);
          ui({ m: `🐟 ${F.fish.name} ${F.fish.cm} cm!${best ? ' 내 가장 큰 ' + F.fish.name : ''} — 놓아줬어요`, s: '내 기록: ' + (FISH.map(f => R0[f[0]] ? `${f[0]} ${R0[f[0]]}cm` : '').filter(Boolean).join(' · ') || '없음') }); setTimeout(() => M.on === F && aim(), 2200); } }
      if (bob.visible) lineEnd();
      const p = me.holder.position; cam.position.lerp(TP.set(p.x + 2.8, p.y + 4.2, p.z + 3.6), Math.min(1, dt * 4)); cam.lookAt(p.x - .6, .2, p.z - 5); };
    F.end = () => { me.g.remove(rod); bob.visible = line.visible = false; me.holder.position.set(DOCK.x, 0, DOCK.z + 1.2); me.tx = DOCK.x; me.tz = DOCK.z + 1.2; };
    begin(F); aim(); ui({ s: '내 기록: ' + (FISH.map(f => R0[f[0]] ? `${f[0]} ${R0[f[0]]}cm` : '').filter(Boolean).join(' · ') || '없음') }); return F; };

  /* ── 투호 ── */
  const arrow = new T.Group(); add(new T.CylinderGeometry(.015, .015, .75, 6), lam('#c9a46a'), 0, 0, 0, arrow).rotation.x = Math.PI / 2; add(new T.ConeGeometry(.03, .08, 6), lam('#5a5a5a'), 0, 0, .41, arrow).rotation.x = Math.PI / 2;
  add(new T.BoxGeometry(.005, .06, .14), lam('#d6402a'), 0, 0, -.32, arrow); arrow.visible = false; S.add(arrow);
  const stuck = []; const V = new T.Vector3();
  M.tuho = () => { const R0 = REC('park-tuho'); const H = { k: 'aimX', t: 0, a: 0, w: 0, n: 0, score: 0 };
    me.holder.position.set(YARD.x, 0, YARD.z); me.tx = YARD.x; me.tz = YARD.z; me.g.rotation.y = Math.PI;
    const next = () => { if (H.n >= 10) { const best = H.score > (R0.best || 0); if (best) { R0.best = H.score; SAVE('park-tuho', R0); } H.k = 'over'; ui({ s: `내 최고 ${R0.best || 0}개 · 기록은 이 기기에만`, m: `끝! 열 개 가운데 ${H.score}개 넣었어요${best ? ' — 내 최고!' : ` · 내 최고 ${R0.best || 0}개`}`, a: '다시 하기' }); return; }
      H.k = 'aimX'; H.t = 0; ui({ t: `🏹 투호 <span>${H.n + 1}/10 · 넣은 화살 ${H.score}</span>`, m: '① 좌우: 막대가 가운데 올 때 눌러요', a: '멈추기 (스페이스)', z: [.39, .61] }); };
    H.act = () => { if (H.k === 'aimX') { H.a = H.w * 2 - 1; H.k = 'aimW'; H.t = 0; ui({ m: '② 힘: 알맞은 세기에서 눌러 던져요', z: [0, 0] }); }
      else if (H.k === 'aimW') { H.shot = tuhoShot(H.a, H.w); H.k = 'fly'; H.t = 0; H.n++; arrow.visible = true; actChibi(me.g, 'swing', .45); ui({ m: '휙—', a: '…' }); }
      else if (H.k === 'over') { stuck.splice(0).forEach(o => S.remove(o)); H.n = 0; H.score = 0; next(); } };
    H.tick = dt => { H.t += dt; animChibi(me.g, dt, 0); me.g.rotation.y = Math.PI;
      if (H.k === 'aimX') { H.w = (Math.sin(H.t * 3 - Math.PI / 2) + 1) / 2; ui({ i: H.w }); }
      else if (H.k === 'aimW') { H.w = (Math.sin(H.t * 3.6 - Math.PI / 2) + 1) / 2; ui({ i: H.w }); }
      else if (H.k === 'fly') { const s = H.shot, tt = Math.min(H.t, s.t), th = ARROW.deg * Math.PI / 180, vx = s.v * Math.cos(th), vy = s.v * Math.sin(th), hz = vx * tt;
        const x = YARD.x - Math.sin(s.yaw) * hz, z = YARD.z - .3 - Math.cos(s.yaw) * hz, y = ARROW.h0 + vy * tt - ARROW.g * tt * tt / 2; arrow.position.set(x, y, z);
        V.set(-Math.sin(s.yaw) * vx, vy - ARROW.g * tt, -Math.cos(s.yaw) * vx).normalize(); arrow.lookAt(V.add(arrow.position));
        if (H.t >= s.t) { const a2 = arrow.clone(); if (s.ok) { a2.position.set(POT.x + rnd(-.04, .04), POT.mouth + .1, POT.z + rnd(-.04, .04)); a2.lookAt(POT.x, -5, POT.z); H.score++; } else { a2.position.y = .06; a2.rotation.set(-Math.PI / 2 + .2, 0, rnd(-1, 1)); }
          S.add(a2); stuck.push(a2); arrow.visible = false; H.k = 'show'; H.t = 0; const cm = Math.round(s.off * 100);
          ui({ m: s.ok ? '🎯 쏙! 들어갔어요' : `빗나감 — 항아리에서 ${cm} cm ${Math.abs(s.dx) > Math.abs(s.dz - s.D) ? (s.dx < 0 ? '왼쪽' : '오른쪽') : s.short ? '앞에 떨어짐(힘이 약함)' : '뒤로 넘어감(힘이 셈)'}`, s: `내 최고 ${R0.best || 0}개 · 화살은 포물선으로 날아요` }); } }
      else if (H.k === 'show' && H.t > 1.4) next();
      const p = me.holder.position; cam.position.lerp(V.set(p.x + 2.2, 3.4, p.z + 2.6), Math.min(1, dt * 4)); cam.lookAt(POT.x - .3, .5, POT.z + .6); };
    H.end = () => { arrow.visible = false; stuck.splice(0).forEach(o => S.remove(o)); me.holder.position.set(YARD.x, 0, YARD.z + 1.5); me.tx = YARD.x; me.tz = YARD.z + 1.5; };
    begin(H); next(); return H; };
  M.tick = dt => { if (M.on) M.on.tick(dt); };
  M.hold = hold; M.act = () => M.on && M.on.act();
  return M;
}
