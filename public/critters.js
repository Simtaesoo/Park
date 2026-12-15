/* 동물 소동: 쉼터 숲 연못의 대왕 고무오리 + 중앙 광장 비둘기 떼 — 오리를 누르면 꽥, 버튼을 누르면 비둘기가 푸드덕
   - 소리는 Web Audio 로 그 자리에서 만든다(파일 없음). tick 은 할당 없이 돈다. */
export function buildCritters(T, S, W, opt = {}) {
  const { add, lam, sprite } = W, low = !!opt.lowEnd, PI = Math.PI, TAU = PI * 2, rnd = (a, b) => a + Math.random() * (b - a);
  const sph = new T.SphereGeometry(1, low ? 10 : 16, low ? 8 : 12), box = new T.BoxGeometry(1, 1, 1), cone = new T.ConeGeometry(1, 1, low ? 6 : 10);
  const sp = (geo, c, x, y, z, a, b, d, g) => { const m = add(geo, typeof c === 'string' ? lam(c) : c, x, y, z, g, !low); m.scale.set(a, b, d); return m; };
  const PX = 0, PZ = -70, DX = 3.2, DZ = -71.5, DR = 1.9;

  /* ── 대왕 고무오리 ── */
  const duck = new T.Group(); duck.position.set(DX, .04, DZ); S.add(duck);
  const body = new T.Group(); duck.add(body); const yel = lam('#ffd23a'), org = lam('#ff8a1e'), blk = lam('#111111', { emissive: '#222222' });
  sp(sph, yel, 0, 1.0, 0, 1.45, 1.0, 1.75, body);                 // 몸통
  sp(cone, yel, 0, 1.75, -1.75, .55, 1.0, .45, body).rotation.x = -1.9;   // 꼬리(살짝 위로)
  const wingL = sp(sph, '#ffc21a', 1.3, 1.15, -.1, .3, .65, 1.0, body), wingR = sp(sph, '#ffc21a', -1.3, 1.15, -.1, .3, .65, 1.0, body); wingL.rotation.z = -.35; wingR.rotation.z = .35;
  const head = new T.Group(); head.position.set(0, 2.2, .75); body.add(head);
  sp(sph, yel, 0, 0, 0, .88, .85, .88, head);                      // 머리
  sp(sph, org, 0, -.12, .85, .55, .17, .6, head); sp(sph, '#ff7a10', 0, -.3, .8, .5, .1, .5, head);   // 부리(위 · 아래)
  for (const s of [-1, 1]) { sp(sph, blk, s * .38, .2, .66, .13, .17, .1, head); sp(sph, '#ffffff', s * .35, .27, .74, .04, .05, .04, head); sp(sph, '#ff9a8a', s * .62, -.05, .5, .17, .1, .1, head).material = lam('#ff9a8a', { transparent: true, opacity: .6 }); }   // 눈 · 반짝 · 볼터치
  const tailTip = body.children[1];
  const pop = sprite([['꽥!', 80, '#e8541a']], 220, 130, 'rgba(255,251,230,.96)', .7); pop.position.set(0, 4.3, 0); pop.visible = false; duck.add(pop);
  W.ROUND.push({ x: DX, z: DZ, r: DR });
  let qT = 0, ac = null, dt0 = 0;

  const ctx = () => { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); } if (ac.state === 'suspended') ac.resume(); return ac; };
  const quack1 = (a, t) => {   // 꽥: 톱니파 420→300Hz + 밴드패스(포먼트)
    const o = a.createOscillator(), f = a.createBiquadFilter(), f2 = a.createBiquadFilter(), g = a.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(300, t + .2);
    f.type = 'bandpass'; f.frequency.setValueAtTime(1100, t); f.frequency.linearRampToValueAtTime(700, t + .2); f.Q.value = 4; f2.type = 'lowpass'; f2.frequency.value = 2400;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.5, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .25); o.connect(f); f.connect(f2); f2.connect(g); g.connect(a.destination); o.start(t); o.stop(t + .27); };
  const quack = () => { qT = .65; pop.visible = true; try { const a = ctx(); if (a) { quack1(a, a.currentTime + .01); quack1(a, a.currentTime + .3); } } catch (e) { /* 소리 실패는 무시 */ } };

  /* ── 비둘기 떼 ── */
  const N = low ? 8 : 14, PCOUNT_R0 = 5, PCOUNT_R1 = 13, grey = lam('#8a98aa'), dark = lam('#5d6a7c'), neckM = new T.MeshLambertMaterial({ color: '#2fa58a', emissive: '#4a2a8a', emissiveIntensity: .35 }), pink = lam('#e88aa0'), beakM = lam('#3a3a3a'), eyeM = lam('#ff9a2a'), wingM = lam('#9aa8bc');
  const P = [], spot = (o) => { for (let k = 0; k < 8; k++) { const a = rnd(0, TAU), r = rnd(PCOUNT_R0, PCOUNT_R1); o.tx = Math.cos(a) * r; o.tz = Math.sin(a) * r; if (Math.hypot(o.tx, o.tz + 9.5) > 3.6) break; } };
  for (let i = 0; i < N; i++) {
    const g = new T.Group(), b = new T.Group(); g.add(b); S.add(g);
    sp(sph, grey, 0, .17, 0, .1, .09, .17, b);                      // 몸통
    sp(cone, dark, 0, .17, -.2, .06, .2, .02, b).rotation.x = -1.57 - .2;   // 꼬리깃
    sp(sph, neckM, 0, .25, .1, .075, .07, .08, b);                    // 무지갯빛 목
    const hd = new T.Group(); hd.position.set(0, .29, .14); b.add(hd); sp(sph, grey, 0, 0, 0, .05, .05, .055, hd); sp(cone, beakM, 0, -.005, .07, .012, .04, .012, hd).rotation.x = 1.57; for (const s of [-1, 1]) sp(sph, eyeM, s * .04, .01, .03, .012, .012, .012, hd);
    for (const s of [-1, 1]) sp(box, pink, s * .04, .05, .02, .014, .1, .02, b);   // 분홍 발
    const wp = [-1, 1].map((s) => { const w = new T.Group(); w.position.set(s * .09, .21, 0); b.add(w); sp(box, wingM, s * .12, 0, 0, .24, .012, .17, w); return w; });
    const o = { g, b, hd, wL: wp[0], wR: wp[1], x: 0, z: 0, y: 0, tx: 0, tz: 0, h: rnd(0, TAU), vx: 0, vz: 0, st: 0, t: rnd(0, 5), pk: 0, ph: rnd(0, 9), H: 9, cr: 16, dir: 1 };
    spot(o); o.x = o.tx; o.z = o.tz; spot(o); g.position.set(o.x, 0, o.z); P.push(o);
  }
  const takeoff = (o, fx, fz) => {   // (fx,fz) 에서 멀어지는 쪽으로 날아오름
    if (o.st) return; let dx = o.x - fx, dz = o.z - fz; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d; o.st = 1; o.t = 0; o.vx = dx * 2; o.vz = dz * 2; o.H = rnd(8, 12); o.cr = rnd(15, 22); o.dir = Math.random() < .5 ? -1 : 1; o.fly = rnd(3, 6); o.ph = rnd(0, 9); o.h = Math.atan2(dx, dz); };
  const boop = () => { for (let i = 0; i < N; i++) takeoff(P[i], 0, 0.01); };

  const flap = (o, a, s = 1) => { o.wL.rotation.z = a; o.wR.rotation.z = -a; o.wL.scale.x = o.wR.scale.x = s; };
  const tick = (dt, p) => {
    const nearP = Math.hypot(p.x, p.z) < 120, nearD = Math.hypot(p.x - PX, p.z - PZ) < 120; if (!nearP && !nearD) return; dt = Math.min(dt, .1); dt0 += dt;
    if (nearD) {   // 오리: 둥실 · 기울기 · 천천히 돎 · 꼬리 살랑
      const t = dt0; let sy = 1, sx = 1, hop = 0;
      if (qT > 0) { qT -= dt; const u = Math.max(0, qT) / .65, k = Math.sin((1 - u) * PI); hop = k * .7; sy = 1 + .22 * Math.sin((1 - u) * PI * 4) * u + .1 * k; sx = 1 / Math.sqrt(sy); if (qT <= 0) pop.visible = false; else pop.position.y = 4.3 + (1 - u) * .5; head.rotation.x = -.25 * k; } else head.rotation.x *= .9;
      duck.position.y = .04 + Math.sin(t * 1.3) * .06 + hop; duck.rotation.y = Math.sin(t * .15) * 1.2 + .4; duck.rotation.z = Math.sin(t * 1.1) * .05; duck.rotation.x = Math.sin(t * .9 + 1) * .035;
      body.scale.set(sx, sy, sx); tailTip.rotation.z = Math.sin(t * 3) * .25 * (.4 + (qT > 0 ? 1.5 : 0)); wingL.rotation.z = -.35 + Math.sin(t * 2) * .05;
    }
    if (!nearP) return;
    for (let i = 0; i < N; i++) {
      const o = P[i], g = o.g;
      if (o.st === 0) {
        if (Math.hypot(p.x - o.x, p.z - o.z) < 2.6) { takeoff(o, p.x, p.z); for (let j = 0; j < N; j++) { const q = P[j]; if (q !== o && !q.st && Math.hypot(q.x - o.x, q.z - o.z) < 3) takeoff(q, p.x, p.z); } continue; }
        o.t -= dt; const dx = o.tx - o.x, dz = o.tz - o.z, d = Math.hypot(dx, dz);
        if (o.pk > 0) { o.pk -= dt; o.hd.rotation.x = Math.max(0, Math.sin(o.pk * 14)) * .9; if (o.pk <= 0) { o.hd.rotation.x = 0; if (Math.random() < .35) spot(o); } }
        else if (d > .15) { const th = Math.atan2(dx, dz); let da = th - o.h; da = Math.atan2(Math.sin(da), Math.cos(da)); o.h += da * Math.min(1, dt * 6); o.x += Math.sin(o.h) * .7 * dt; o.z += Math.cos(o.h) * .7 * dt; o.ph += dt * 9; o.hd.position.z = .14 + Math.sin(o.ph) * .02; o.b.rotation.z = Math.sin(o.ph * .5) * .08; if (o.t < 0) { o.t = rnd(1, 3); o.pk = rnd(.8, 2); } }
        else { o.pk = rnd(.8, 2.2); spot(o); }
        g.position.set(o.x, 0, o.z); g.rotation.y = o.h; flap(o, -.3, .5);
      } else {
        o.t += dt; o.ph += dt * 22; let tx, tz, sp2;
        if (o.st === 1 && o.t > o.fly) { o.st = 2; spot(o); }
        if (o.st === 1) { const r = Math.hypot(o.x, o.z) || 1, ang = o.dir; tx = (-o.z / r) * ang + (o.x / r) * (o.cr - r) * .12; tz = (o.x / r) * ang + (o.z / r) * (o.cr - r) * .12; sp2 = 5.5; o.y += (o.H - o.y) * Math.min(1, dt * 1.4); }
        else { const dx = o.tx - o.x, dz = o.tz - o.z, d = Math.hypot(dx, dz) || 1; tx = dx / d; tz = dz / d; sp2 = Math.min(6, 1 + d * .8); o.y = Math.min(o.y, d * .9) - dt * .5; if (o.y < 0) o.y = 0; if (d < .3 && o.y < .1) { o.st = 0; o.y = 0; o.t = rnd(1, 3); o.pk = 0; flap(o, -.3, .5); g.position.set(o.x, 0, o.z); g.rotation.z = 0; o.b.rotation.x = 0; continue; } }
        const m = Math.hypot(tx, tz) || 1, k = Math.min(1, dt * 2.2); o.vx += (tx / m * sp2 - o.vx) * k; o.vz += (tz / m * sp2 - o.vz) * k; o.x += o.vx * dt; o.z += o.vz * dt; o.h = Math.atan2(o.vx, o.vz);
        g.position.set(o.x, o.y, o.z); g.rotation.y = o.h; o.b.rotation.x = o.st === 2 ? .35 : -.15; flap(o, Math.sin(o.ph) * .9 + .1);
      }
    }
  };
  tick(.016, { x: 9999, z: 9999 });
  return { DUCK: { x: 3.2, z: -62.8 }, quack, boop, tick };
}
