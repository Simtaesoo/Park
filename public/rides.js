/* 학습콘텐츠 체험관 — 놀이공원 구역(동쪽): 롤러코스터 · 관람차 · 회전목마.
   - 모든 놀이기구는 '벽시계'(Date.now)로만 움직인다: 같은 시각이면 모든 선생님 화면에서 같은 자리에 있다 → 서버가 위치를 보내지 않아도 같이 탄다.
     탄 사람은 '탔다'(emo 4 · 5 · 6)와 '내렸다'(emo 7)만 알리고, 타는 동안에는 자리를 보내지 않는다(사용량 그대로).
   - 롤러코스터 속도는 역학적 에너지 보존으로 정한다: 끌어올린 꼭대기에서 출발해 v = √(v₀² + 2g(h꼭대기 − h)), 마찰은 0.85배로 단순화(모형).
   - 다치는 장면 없음 — 안전바가 내려오고, 끝나면 승강장에서 내린다. */
const TAU = Math.PI * 2;
export const COASTER_PTS = [[52, 2.4, 15], [55, 2, 12], [60, 2, 12], [65, 2, 12], [71, 6, 12], [77, 12.5, 12.5], [81.5, 14.5, 14], [85.5, 10, 17], [88.5, 3, 21],
  [87, 4.5, 26.5], [81.5, 8.5, 28.5], [75.5, 4, 27.5], [69.5, 7, 25], [63, 3.2, 22.5], [56.5, 4.5, 21], [52, 3.2, 18.5]];
export const BOARD = 12, SEATS = 12;   // 승강장에서 기다리는 초 · 자리 수(차 3칸 × 4자리)
export const WHEEL = { x: 86, z: -12, y: 12.2, r: 10, n: 10, period: 80 }, CARO = { x: 62, z: -12, r: 3.6, n: 8, period: 24 };
export const STATION = { x: 61, z: 9 }, WHEEL_GATE = { x: 86, z: -5.5 }, CARO_GATE = { x: 62, z: -5 };

export function createRides({ T, S, add, lam, sprite }) {
  const R = {}, g = new T.Group(); S.add(g);
  /* ── 롤러코스터 길 · 속도표 ── */
  const curve = new T.CatmullRomCurve3(COASTER_PTS.map(([x, y, z]) => new T.Vector3(x, y, z)), true, 'centripetal', .5);
  const N = 900, len = curve.getLength(), P = [], TG = [], up = new T.Vector3(0, 1, 0);
  for (let i = 0; i <= N; i++) { P.push(curve.getPointAt(i / N)); TG.push(curve.getTangentAt(i / N)); }
  let top = 0, topI = 0; P.forEach((p, i) => { if (p.y > top) { top = p.y; topI = i; } });
  const V0 = 2.6, G = 9.8, OFF = Math.round(N * 10 / len);   // 기차 맨 앞은 길 시작에서 10 m(승강장 가운데)
  /* 구간별 속도(k = 출발 자리에서 센 칸): 승강장 · 끌어올리기(꼭대기까지) 일정 · 그 뒤 에너지 보존 · 마지막 8 m 브레이크 */
  const gi = k => (OFF + k) % N;
  const speedAt = k => { const s = k / N * len, i = gi(k); if (k <= topI - OFF) return s < 4 ? 2.5 : V0; const v = Math.sqrt(V0 * V0 + 2 * G * Math.max(0, top - P[i].y)) * .85, left = len - s; return left < 8 ? Math.max(2.5, v * left / 8) : v; };
  const TT = [0]; for (let k = 1; k <= N; k++) TT.push(TT[k - 1] + len / N / ((speedAt(k - 1) + speedAt(k)) / 2));
  const RIDE = TT[N], CYCLE = BOARD + RIDE;
  R.coaster = { len, top, RIDE, CYCLE, speedAt, P, minY: Math.min(...P.map(p => p.y)) };
  /* 레일 두 줄 · 침목 · 기둥 */
  const side = i => new T.Vector3().crossVectors(TG[i], up).normalize();
  for (const s of [-1, 1]) { const pts = []; for (let i = 0; i < N; i += 6) pts.push(P[i].clone().addScaledVector(side(i), s * .55)); add(new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 600, .09, 6, true), lam('#d6402a'), 0, 0, 0, g, false); }
  const nTie = Math.floor(len / 1.1), tie = new T.InstancedMesh(new T.BoxGeometry(1.4, .12, .3), lam('#5a4a3a'), nTie), post = [], M = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), SC = new T.Vector3(1, 1, 1);
  for (let k = 0; k < nTie; k++) { const i = Math.floor(k / nTie * N), p = P[i]; Q.setFromRotationMatrix(new T.Matrix4().lookAt(new T.Vector3(), TG[i], up)); M.compose(V.set(p.x, p.y - .12, p.z), Q, SC); tie.setMatrixAt(k, M); if (k % 4 === 0 && p.y > 1.2) post.push(p); }
  g.add(tie); const pm = new T.InstancedMesh(new T.CylinderGeometry(.12, .16, 1, 8), lam('#f2ead8'), post.length); post.forEach((p, k) => { M.compose(V.set(p.x, (p.y - .2) / 2, p.z), Q.identity(), SC.set(1, p.y - .2, 1)); pm.setMatrixAt(k, M); }); pm.castShadow = true; g.add(pm);
  /* 승강장 */ add(new T.BoxGeometry(12, .5, 3.6), lam('#e8dcc0'), 60, .25, 9.6, g); add(new T.BoxGeometry(12, .2, 4.4), lam('#2f6fae'), 60, 5.6, 10.6, g);
  for (const x of [54.5, 65.5]) for (const z of [8.2, 12.8]) add(new T.CylinderGeometry(.14, .14, 5.4, 8), lam('#f2ead8'), x, 2.8, z, g);
  const sg = sprite([['🎢 별빛 코스터', 54], ['꼭대기 높이와 속도 — 역학적 에너지', 28, '#7a5a2a']], 520, 130, undefined, .8); sg.position.set(60, 7.4, 9.6); g.add(sg);
  /* 차 3칸 */
  const cars = []; for (let c = 0; c < 3; c++) { const car = new T.Group(); g.add(car); add(new T.BoxGeometry(1.5, .5, 2.1), lam(['#f0c040', '#3a9a6a', '#2e6fe0'][c]), 0, .45, 0, car); add(new T.BoxGeometry(1.5, .7, .2), lam('#8a3a2a'), 0, .85, -.9, car);
    add(new T.BoxGeometry(1.5, .4, .15), lam('#8a3a2a'), 0, .8, .1, car); for (const x of [-.55, .55]) for (const z of [-.7, .7]) add(new T.CylinderGeometry(.18, .18, .2, 12), lam('#3a3a3a'), x, .15, z, car).rotation.z = Math.PI / 2; cars.push(car); }
  /* 자리: 칸 c(0~2) · 줄 r(0, 1) · 왼오(−, +) */
  const seatLocal = k => { const c = Math.floor(k / 4), r = Math.floor(k % 4 / 2), s = k % 2 ? 1 : -1; return { c, v: new T.Vector3(s * .38, .2, r ? .45 : -.45) }; };
  const coastPhase = now => ((now % CYCLE) + CYCLE) % CYCLE;
  const idxAt = tRide => { let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; if (TT[m] <= tRide) a = m; else b = m; } return a; };
  /* 칸 c 의 자리(앞칸이 길 앞쪽) */
  const carPose = (c, now) => { const ph = coastPhase(now), i0 = ph < BOARD ? OFF : idxAt(ph - BOARD) + OFF, i = ((i0 - Math.round(c * 2.4 / len * N)) % N + N) % N; return { p: P[i], t: TG[i], i }; };
  const MAT = new T.Matrix4();
  R.coastOpen = now => { const ph = coastPhase(now); return ph < BOARD - 1.5 ? { ok: true, wait: Math.ceil(BOARD - ph) } : { ok: false, wait: Math.ceil(CYCLE - ph + 1) }; };
  R.coastEnd = now => (Math.floor(now / CYCLE) + 1) * CYCLE;   // 지금 회차가 끝나는 시각

  /* ── 관람차 (축이 x 방향 — 서쪽 광장에서 바퀴 앞면이 보임) ── */
  const wg = new T.Group(); wg.position.set(WHEEL.x, WHEEL.y, WHEEL.z); g.add(wg); const rim = new T.Group(); wg.add(rim);
  for (const dx of [-.9, .9]) { add(new T.TorusGeometry(WHEEL.r, .12, 8, 64), lam('#f2ead8'), dx, 0, 0, rim, false).rotation.y = Math.PI / 2; for (let k = 0; k < WHEEL.n; k++) { const a = k / WHEEL.n * TAU, sp = add(new T.CylinderGeometry(.06, .06, WHEEL.r, 6), lam('#f2ead8'), dx, Math.sin(a) * WHEEL.r / 2, Math.cos(a) * WHEEL.r / 2, rim, false); sp.rotation.x = Math.PI / 2 - a; } }
  add(new T.CylinderGeometry(.5, .5, 3.4, 16), lam('#d6402a'), 0, 0, 0, wg).rotation.z = Math.PI / 2;
  for (const dx of [-1.6, 1.6]) for (const s of [-1, 1]) { const leg = add(new T.CylinderGeometry(.18, .26, WHEEL.y / Math.cos(.32), 8), lam('#2f6fae'), WHEEL.x + dx, WHEEL.y / 2, WHEEL.z + s * Math.tan(.32) * WHEEL.y / 2, g); leg.rotation.x = -s * .32; }
  add(new T.BoxGeometry(5, .4, 4), lam('#e8dcc0'), WHEEL.x, .2, WHEEL.z + 0, g);
  const gond = []; for (let k = 0; k < WHEEL.n; k++) { const q = new T.Group(); q.scale.x = .6; g.add(q); add(new T.CylinderGeometry(.9, .8, 1.1, 12), lam(['#e0607a', '#f0c040', '#3a9a6a', '#2e6fe0', '#a070e0'][k % 5]), 0, -.9, 0, q); add(new T.ConeGeometry(1, .5, 12), lam('#f2ead8'), 0, -.1, 0, q); add(new T.CylinderGeometry(.04, .04, .4, 6), lam('#5a5a5a'), 0, .1, 0, q); gond.push(q); }
  const ws = sprite([['🎡 하늘 관람차', 54], ['한 바퀴 80초', 28, '#7a5a2a']], 420, 120, undefined, .75); ws.position.set(WHEEL.x, 3.2, WHEEL.z + 5.5); g.add(ws);
  const wAng = (k, now) => k / WHEEL.n * TAU + now / WHEEL.period * TAU;
  const gondPos = (k, now) => { const a = wAng(k, now); return new T.Vector3(WHEEL.x, WHEEL.y + Math.sin(a) * WHEEL.r, WHEEL.z + Math.cos(a) * WHEEL.r); };
  R.wheelLow = now => { let best = 0, by = 1e9; for (let k = 0; k < WHEEL.n; k++) { const y = gondPos(k, now).y; if (y < by) { by = y; best = k; } } return best; };   // 지금 맨 아래 곤돌라

  /* ── 회전목마 ── */
  const cg = new T.Group(); cg.position.set(CARO.x, 0, CARO.z); g.add(cg); add(new T.CylinderGeometry(5, 5.2, .4, 40), lam('#e8dcc0'), 0, .2, 0, cg);
  const spin = new T.Group(); cg.add(spin); add(new T.CylinderGeometry(4.6, 4.6, .15, 40), lam('#c9a46a'), 0, .48, 0, spin); add(new T.CylinderGeometry(.35, .35, 4.6, 12), lam('#f0c040'), 0, 2.6, 0, spin);
  add(new T.ConeGeometry(5.4, 1.8, 16), lam('#d6402a'), 0, 5.6, 0, spin); add(new T.CylinderGeometry(5.3, 5.3, .5, 16, 1, true), new T.MeshLambertMaterial({ color: '#f6efe2', side: T.DoubleSide }), 0, 4.6, 0, spin);
  const horses = []; for (let k = 0; k < CARO.n; k++) { const a = k / CARO.n * TAU, h = new T.Group(); h.position.set(Math.cos(a) * CARO.r, 0, Math.sin(a) * CARO.r); h.rotation.y = -a + Math.PI; spin.add(h);   /* 머리가 도는 쪽을 보게 */
    add(new T.CylinderGeometry(.05, .05, 4.2, 6), lam('#f0c040'), 0, 2.5, 0, h, false); const b = new T.Group(); h.add(b); const col = ['#fffaf0', '#f2c49b', '#8a5a3a', '#e0e6f0'][k % 4];
    add(new T.CapsuleGeometry(.32, .9, 4, 10), lam(col), 0, 0, 0, b).rotation.x = Math.PI / 2; add(new T.CapsuleGeometry(.16, .5, 4, 8), lam(col), 0, .45, .55, b).rotation.x = -.5; add(new T.BoxGeometry(.18, .26, .36), lam(col), 0, .7, .78, b);
    add(new T.BoxGeometry(.08, .4, .5), lam('#6a3a22'), 0, .6, .4, b); for (const [x, z] of [[-.18, .38], [.18, .38], [-.18, -.38], [.18, -.38]]) add(new T.CylinderGeometry(.06, .05, .55, 6), lam(col), x, -.4, z, b); add(new T.BoxGeometry(.5, .08, .5), lam('#d6402a'), 0, .34, 0, b);
    horses.push(b); }
  const cs = sprite([['🎠 회전목마', 54]], 360, 100, undefined, .7); cs.position.set(CARO.x, 7.4, CARO.z); g.add(cs);
  const cAng = now => now / CARO.period * TAU, bob = (k, now) => 1.25 + Math.sin(now * 2.2 + k * 1.7) * .28;
  const horsePos = (k, now) => { const a = k / CARO.n * TAU - cAng(now); return { v: new T.Vector3(CARO.x + Math.cos(a) * CARO.r, bob(k, now) - .05, CARO.z + Math.sin(a) * CARO.r), ry: Math.atan2(-Math.sin(a), Math.cos(a)) + Math.PI }; };
  R.horseNear = (x, z, now) => { let best = 0, bd = 1e9; for (let k = 0; k < CARO.n; k++) { const v = horsePos(k, now).v, d = Math.hypot(v.x - x, v.z - z); if (d < bd) { bd = d; best = k; } } return best; };

  /* ── 입구 문 ── */
  for (const s of [-1, 1]) add(new T.CylinderGeometry(.35, .4, 6, 12), lam('#d6402a'), 50, 3, s * 3.2, g);
  add(new T.TorusGeometry(3.2, .3, 10, 30, Math.PI), lam('#f0c040'), 50, 6, 0, g).rotation.y = Math.PI / 2;
  const gs = sprite([['🎡 놀이공원', 60], ['코스터 · 관람차 · 회전목마 — 같이 타요', 28, '#7a5a2a']], 560, 130, undefined, .85); gs.position.set(50, 8.2, 0); g.add(gs);

  /* ── 매 틀: 기구 움직이기 ── */
  R.tick = now => {
    for (let c = 0; c < 3; c++) { const { p, t } = carPose(c, now); cars[c].position.copy(p); MAT.lookAt(new T.Vector3(), t.clone().negate(), up); cars[c].quaternion.setFromRotationMatrix(MAT); }
    rim.rotation.x = -now / WHEEL.period * TAU; for (let k = 0; k < WHEEL.n; k++) gond[k].position.copy(gondPos(k, now));
    spin.rotation.y = cAng(now); for (let k = 0; k < CARO.n; k++) horses[k].position.y = bob(k, now);
  };
  /* 탄 사람 자리(세상 좌표) · 바라보는 쪽 */
  const W3 = new T.Vector3();
  R.seat = (ride, now) => {
    if (ride.k === 'coaster') { const { c, v } = seatLocal(ride.seat); R.tick(now); cars[c].updateMatrixWorld(); W3.copy(v).applyMatrix4(cars[c].matrixWorld); const { t } = carPose(c, now); return { v: W3.clone(), ry: Math.atan2(t.x, t.z), t }; }
    if (ride.k === 'wheel') { const p = gondPos(ride.g, now); return { v: new T.Vector3(p.x, p.y - 1.25, p.z), ry: -Math.PI / 2 }; }
    const h = horsePos(ride.h, now); return { v: h.v, ry: h.ry };
  };
  R.seatOf = id => ((id * 5) % SEATS + SEATS) % SEATS;
  return R;
}
