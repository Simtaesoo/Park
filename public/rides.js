/* 학습콘텐츠 체험관 — 놀이공원 구역(동쪽): 롤러코스터 · 자이로드롭 · 바이킹 · 회전 그네 · 관람차 · 회전목마.
   - 모든 놀이기구는 '벽시계'(Date.now)로만 움직인다: 같은 시각이면 모든 선생님 화면에서 같은 자리에 있다 → 서버가 위치를 보내지 않아도 같이 탄다.
     탄 사람은 '탔다'(emo 4 코스터 · 5 관람차 · 6 회전목마 · 9 자이로드롭 · 10 바이킹 · 11 회전 그네)와 '내렸다'(emo 7)만 알리고, 타는 동안에는 자리를 보내지 않는다(사용량 그대로).
   - 롤러코스터(번개 익스프레스)의 길은 coaster.js. 속도는 역학적 에너지 보존으로 정한다: 끌어올린 꼭대기에서 출발해 v = √(v₀² + 2g(h꼭대기 − h)), 마찰은 0.85배로 단순화(모형).
   - 자이로드롭: 천천히 올라가 멈췄다가 자유 낙하(y = y꼭대기 − ½gt²)로 떨어지고, 자석 브레이크가 일정한 가속도로 세운다(속도² = 2 × 가속도 × 거리).
   - 바이킹: 진자. 길이 L 인 진자의 주기 T = 2π√(L/g), 맨 아래 속도는 에너지 보존 v = √(2gL(1 − cosθ)). 흔들림 폭은 서서히 커졌다가 서서히 줄어든다(모형).
   - 회전 그네: 돌수록 사슬이 바깥으로 벌어진다. 사슬 각 φ 는 tanφ = ω²r/g (r = 윗판 반지름 + 사슬 길이 × sinφ)를 되풀이 계산으로 푼다.
   - 다치는 장면 없음 — 안전바가 내려오고, 브레이크가 세우고, 끝나면 승강장에서 내린다. */
import { buildTrack } from './coaster.js';
const TAU = Math.PI * 2, G = 9.8;
export const BOARD = 12, SEATS = 12;   /* 승강장에서 기다리는 초 · 자리 수(차 3칸 × 4자리) */
export const WHEEL = { x: 86, z: -12, y: 12.2, r: 10, n: 10, period: 80 }, CARO = { x: 62, z: -12, r: 3.6, n: 8, period: 24 };
export const STATION = { x: 72, z: 9 }, WHEEL_GATE = { x: 86, z: -5.5 }, CARO_GATE = { x: 62, z: -5 };
/* 새 기구: 자리 · 타는 곳. 한 판 시간(C) · 타는 시간(load) · 끝(end) — 모두 벽시계 위의 초 */
export const GYRO = { x: 132, z: 62, H: 50, yT: 46, yB: 14, y0: 1.4 }, VIKING = { x: 112, z: 46, py: 11.8, L: 8.6, A: 68 }, SWING = { x: 113, z: 72, R0: 3.2, L: 6, y0: 7.2, y1: 15 };
export const GATES = { gyro: { x: 132, z: 55.5 }, viking: { x: 104, z: 46 }, swing: { x: 113, z: 61 } };
export const CYC = { gyro: { C: 36, load: 8, end: 31 }, viking: { C: 52, load: 8, end: 46 }, swing: { C: 46, load: 8, end: 41 } };
export const SEATN = { coaster: SEATS, gyro: 12, viking: 10, swing: 12 };
const sm = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
/* 자이로드롭 컵 높이(판 안의 초 → 높이): 올라감 → 멈춤 → 자유 낙하 → 자석 브레이크 */
const GFALL = (() => { const t1 = Math.sqrt(2 * (GYRO.yT - GYRO.yB) / G), v1 = G * t1, a = v1 * v1 / (2 * (GYRO.yB - GYRO.y0)), t2 = v1 / a; return { t1, v1, a, t2 }; })();
export const gyroY = tau => {
  const { yT, yB, y0 } = GYRO;
  if (tau < 8) return y0; if (tau < 21) return y0 + (yT - y0) * sm((tau - 8) / 13); if (tau < 24) return yT;
  const s = tau - 24; if (s < GFALL.t1) return yT - .5 * G * s * s;
  const q = s - GFALL.t1; if (q < GFALL.t2) return yB - GFALL.v1 * q + .5 * GFALL.a * q * q; return y0;
};
export const gyroFalling = tau => tau >= 24 && tau < 24 + GFALL.t1 + GFALL.t2;
/* 바이킹: 흔들림 폭 곡선(8~24초 커짐 · 38초까지 일정 · 46초까지 줄어듦)과 진자 각 */
const vikW = Math.sqrt(G / VIKING.L);
export const vikTheta = tau => { if (tau < 8 || tau >= 46) return 0; const A = VIKING.A * Math.PI / 180 * sm((tau - 8) / 16) * (1 - sm((tau - 38) / 8)); return A * Math.sin(vikW * (tau - 8)); };
/* 회전 그네: 돌림 속도 ω(초) 와 지금까지 돈 각 Φ(초). 한 판이 끝나면 정확히 한 칸(30°)의 정수배만큼 돌아 의자가 제자리로 돌아온다 */
const swW = (40 * Math.PI / 6) / 21;
const swOmega = tau => tau < 8 ? 0 : tau < 20 ? swW * (tau - 8) / 12 : tau < 32 ? swW : tau < 38 ? swW * (38 - tau) / 6 : 0;
const swPhi = tau => tau < 8 ? 0 : tau < 20 ? swW * (tau - 8) ** 2 / 24 : tau < 32 ? swW * (6 + tau - 20) : tau < 38 ? swW * (18 + (tau - 32) - (tau - 32) ** 2 / 12) : swW * 21;
const swCrown = tau => { const { y0, y1 } = SWING; return tau < 8 ? y0 : tau < 14 ? y0 + (y1 - y0) * sm((tau - 8) / 6) : tau < 34 ? y1 : tau < 40 ? y1 - (y1 - y0) * sm((tau - 34) / 6) : y0; };
const swPhiChain = om => { let f = 0; for (let i = 0; i < 8; i++) f = Math.atan(om * om * (SWING.R0 + SWING.L * Math.sin(f)) / G); return f; };

export function createRides({ T, S, add, lam, sprite }) {
  const R = {}, g = new T.Group(); S.add(g);
  const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), UPV = V3(0, 1, 0);
  const steel = lam('#d9d4c4'), steelDk = lam('#3a3d44'), red = lam('#d6402a');
  /* 가는 막대(두 점 사이)를 한꺼번에 그리는 도우미 */
  const rodMesh = (n, mat, par = g) => { const m = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 6), mat, Math.max(1, n)); m.castShadow = true; m.count = 0; m.frustumCulled = false; par.add(m); return m; };
  const Mx = new T.Matrix4(), Qx = new T.Quaternion(), Sx = new T.Vector3(), Dx = new T.Vector3(), Mid = new T.Vector3();
  const rod = (m, a, b, r) => { Dx.subVectors(b, a); const l = Dx.length(); if (l < 1e-4) return; Qx.setFromUnitVectors(UPV, Dx.divideScalar(l)); Mid.addVectors(a, b).multiplyScalar(.5); Sx.set(r, l, r); Mx.compose(Mid, Qx, Sx); m.setMatrixAt(m.count++, Mx); };

  /* ═══ 롤러코스터: 번개 익스프레스 ═══ */
  const TR = buildTrack(T, 2400), { P, TG, UP, RT, len, N } = TR;
  let top = 0, topI = 0; P.forEach((p, i) => { if (p.y > top) { top = p.y; topI = i; } });
  const V0 = 3.2, OFF = Math.round(N * 12 / len), ABR = 9, AMAX = 80;   /* 기차 맨 앞은 길 시작에서 12 m(승강장 가운데) */
  const gi = k => (OFF + k) % N, ds = len / N;
  /* 구간별 속도(k = 출발 자리에서 센 칸): 승강장 · 끌어올리기(꼭대기까지) 일정 · 그 뒤 에너지 보존 · 휘는 정도 · 마지막에 브레이크로 줄여 승강장에 선다 */
  const SP = new Array(N + 1);
  for (let k = 0; k <= N; k++) {
    const i = gi(k); let v = k <= topI - OFF ? (k * ds < 4 ? 2.5 : V0) : Math.sqrt(V0 * V0 + 2 * G * Math.max(0, top - P[i].y)) * .85;
    const a = TG[(i + N - 1) % N], b = TG[(i + 1) % N], ang = Math.acos(Math.min(1, a.dot(b))), kap = ang / (2 * ds); if (kap > 1e-4) v = Math.min(v, Math.sqrt(AMAX / kap));
    SP[k] = v;
  }
  SP[N] = Math.min(SP[N], 2.5); for (let k = N - 1; k >= 0; k--) SP[k] = Math.min(SP[k], Math.sqrt(SP[k + 1] * SP[k + 1] + 2 * ABR * ds));
  SP[0] = Math.min(SP[0], 2.5); for (let k = 1; k <= N; k++) SP[k] = Math.min(SP[k], Math.sqrt(SP[k - 1] * SP[k - 1] + 2 * 1.5 * ds));
  const speedAt = k => SP[Math.max(0, Math.min(N, k))];
  const TT = [0]; for (let k = 1; k <= N; k++) TT.push(TT[k - 1] + ds / ((SP[k - 1] + SP[k]) / 2));
  const RIDE = TT[N], CYCLE = BOARD + RIDE;
  let vmax = 0; for (let k = 0; k <= N; k++) vmax = Math.max(vmax, SP[k]);
  const inv = (() => { let n = 0, on = false; for (let i = 0; i < N; i++) { const b = UP[i].y < -.3; if (b && !on) n++; on = b; } return n; })();
  const dropDeg = Math.round(Math.max(...TG.slice(0, topI + 400).map(t => -Math.asin(t.y))) * 180 / Math.PI);   /* 첫 낙하의 가장 가파른 각 */
  const seg = TR.seg, loopSeg = seg.find(s => s.k === 'loop'), corkSeg = seg.find(s => s.k === 'cork');
  R.coaster = { len, top, RIDE, CYCLE, speedAt, P, minY: Math.min(...P.map(p => p.y)), vmax, inv, dropDeg, loop: loopSeg, cork: corkSeg, N, TT, OFF, name: '번개 익스프레스' };
  /* 레일 두 줄 · 가운데 철골(스파인) · 침목 · 받침 */
  const lat = (i, s) => P[i].clone().addScaledVector(RT[i], s);
  for (const s of [-1, 1]) { const pts = []; for (let i = 0; i < N; i += 5) pts.push(lat(i, s * .6)); add(new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 700, .09, 6, true), lam('#d6402a'), 0, 0, 0, g, false); }
  { const pts = []; for (let i = 0; i < N; i += 5) pts.push(P[i].clone().addScaledVector(UP[i], -.5)); add(new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 700, .16, 8, true), steelDk, 0, 0, 0, g, false); }
  const nTie = Math.floor(len / 1.4), tie = new T.InstancedMesh(new T.BoxGeometry(1.5, .1, .26), lam('#5a4a3a'), nTie), strut = rodMesh(nTie * 2, steelDk), M = new T.Matrix4(), B = new T.Matrix4(), Q = new T.Quaternion();
  for (let k = 0; k < nTie; k++) { const i = Math.floor(k / nTie * N), p = P[i], xx = V3().crossVectors(UP[i], TG[i]); B.makeBasis(xx, UP[i], TG[i]); Q.setFromRotationMatrix(B); M.compose(V3(p.x, p.y, p.z).addScaledVector(UP[i], -.12), Q, V3(1, 1, 1)); tie.setMatrixAt(k, M);
    for (const s of [-1, 1]) rod(strut, lat(i, s * .6), P[i].clone().addScaledVector(UP[i], -.5), .045); }
  g.add(tie); tie.castShadow = true; strut.instanceMatrix.needsUpdate = true;
  /* 격자 철골 받침(A자 두 다리 + 가로대 + 엇갈린 빗대). 루프 안쪽 · 코르크스크루 가운데에는 세우지 않고, 루프는 꼭대기 근처에 바깥으로 벌려 세운다 */
  { const legs = [], bars = [], diags = [], inLoop = i => loopSeg && i > loopSeg.i0 + 6 && i < loopSeg.i1 - 6, inCork = i => corkSeg && i > corkSeg.i0 + 14 && i < corkSeg.i1 - 14;
    const step = Math.round(N * 8 / len);
    for (let i = 4; i < N; i += step) {
      const p = P[i]; if (p.y < 3.4 || inCork(i)) continue; if (inLoop(i) && Math.abs(i - ((loopSeg.i0 + loopSeg.i1) >> 1)) > 22) continue;
      const a = V3(RT[i].x, 0, RT[i].z); if (a.length() < .3) a.set(-TG[i].z, 0, TG[i].x); a.normalize();
      const sp0 = inLoop(i) ? 3.3 : 1, spread = inLoop(i) ? .1 : .13, yTop = p.y - (UP[i].y < 0 ? -.2 : .75), yTopC = Math.max(yTop, 1);
      const L = [-1, 1].map(s => ({ t: V3(p.x + a.x * s * sp0, yTopC, p.z + a.z * s * sp0), b: V3(p.x + a.x * s * (sp0 + yTopC * spread), 0, p.z + a.z * s * (sp0 + yTopC * spread)) }));
      legs.push(L[0], L[1]); const nb = Math.max(2, Math.round(yTopC / 3.4)); let prev = null;
      for (let j = 0; j <= nb; j++) { const u = 1 - j / nb, A1 = V3().lerpVectors(L[0].b, L[0].t, u), B1 = V3().lerpVectors(L[1].b, L[1].t, u); bars.push([A1, B1]); if (prev) { diags.push(j % 2 ? [prev[0], B1] : [prev[1], A1]); } prev = [A1, B1]; }
    }
    const meshL = rodMesh(legs.length, steel), meshB = rodMesh(bars.length, steel), meshD = rodMesh(diags.length, steel);
    legs.forEach(l => rod(meshL, l.b, l.t, .2)); bars.forEach(b => rod(meshB, b[0], b[1], .09)); diags.forEach(d => rod(meshD, d[0], d[1], .07)); for (const m of [meshL, meshB, meshD]) m.instanceMatrix.needsUpdate = true; }
  /* 승강장 */ add(new T.BoxGeometry(14, .5, 3.6), lam('#e8dcc0'), 72, .25, 9.6, g); add(new T.BoxGeometry(14.6, .2, 4.8), lam('#2f6fae'), 72, 5.6, 10.8, g);
  for (const x of [65.5, 78.5]) for (const z of [8.2, 12.9]) add(new T.CylinderGeometry(.14, .14, 5.4, 8), lam('#f2ead8'), x, 2.8, z, g);
  const sg = sprite([['🎢 번개 익스프레스', 54], [`꼭대기 ${Math.round(top)} m · 길이 ${Math.round(len)} m · 뒤집기 ${inv}번`, 28, '#7a5a2a']], 560, 130, undefined, .8); sg.position.set(72, 7.6, 9.6); g.add(sg);
  /* 차 3칸 */
  const cars = []; for (let c = 0; c < 3; c++) { const car = new T.Group(); g.add(car); const col = ['#f0c040', '#3a9a6a', '#2e6fe0'][c]; add(new T.BoxGeometry(1.5, .5, 2.1), lam(col), 0, .45, 0, car); add(new T.BoxGeometry(1.5, .7, .2), lam('#8a3a2a'), 0, .85, -.9, car);
    add(new T.BoxGeometry(1.5, .4, .15), lam('#8a3a2a'), 0, .8, .1, car); add(new T.BoxGeometry(1.2, .1, .1), lam('#c9ccd4'), 0, .86, -.12, car);   /* 안전바 */
    for (const x of [-.55, .55]) for (const z of [-.7, .7]) add(new T.CylinderGeometry(.18, .18, .2, 12), lam('#3a3a3a'), x, .15, z, car).rotation.z = Math.PI / 2;
    if (c === 0) add(new T.BoxGeometry(1.1, .22, .5), lam('#f2ead8'), 0, .42, 1.2, car); cars.push(car); }
  const seatLocal = k => { const c = Math.floor(k / 4), r = Math.floor(k % 4 / 2), s = k % 2 ? 1 : -1; return { c, v: V3(s * .38, .2, r ? .45 : -.45) }; };
  const coastPhase = now => ((now % CYCLE) + CYCLE) % CYCLE;
  const idxAt = tRide => { let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; if (TT[m] <= tRide) a = m; else b = m; } return a; };
  /* 칸 c 의 자리(앞칸이 길 앞쪽): 레일의 위쪽 · 접선으로 방향을 잡는다 */
  const carPose = (c, now) => { const ph = coastPhase(now), k = ph < BOARD ? 0 : Math.min(N, idxAt(ph - BOARD)), i = ((gi(k) - Math.round(c * 2.4 / len * N)) % N + N) % N; return { p: P[i], t: TG[i], up: UP[i], i, k }; };
  const MAT = new T.Matrix4();
  R.coastOpen = now => { const ph = coastPhase(now); return ph < BOARD - 1.5 ? { ok: true, wait: Math.ceil(BOARD - ph) } : { ok: false, wait: Math.ceil(CYCLE - ph + 1) }; };
  R.coastEnd = now => (Math.floor(now / CYCLE) + 1) * CYCLE;   /* 지금 회차가 끝나는 시각 */

  /* ═══ 관람차 (축이 x 방향 — 서쪽 광장에서 바퀴 앞면이 보임) ═══ */
  const wg = new T.Group(); wg.position.set(WHEEL.x, WHEEL.y, WHEEL.z); g.add(wg); const rim = new T.Group(); wg.add(rim);
  for (const dx of [-.9, .9]) { add(new T.TorusGeometry(WHEEL.r, .12, 8, 64), lam('#f2ead8'), dx, 0, 0, rim, false).rotation.y = Math.PI / 2; for (let k = 0; k < WHEEL.n; k++) { const a = k / WHEEL.n * TAU, sp = add(new T.CylinderGeometry(.06, .06, WHEEL.r, 6), lam('#f2ead8'), dx, Math.sin(a) * WHEEL.r / 2, Math.cos(a) * WHEEL.r / 2, rim, false); sp.rotation.x = Math.PI / 2 - a; } }
  add(new T.CylinderGeometry(.5, .5, 3.4, 16), lam('#d6402a'), 0, 0, 0, wg).rotation.z = Math.PI / 2;
  for (const dx of [-1.6, 1.6]) for (const s of [-1, 1]) { const leg = add(new T.CylinderGeometry(.18, .26, WHEEL.y / Math.cos(.32), 8), lam('#2f6fae'), WHEEL.x + dx, WHEEL.y / 2, WHEEL.z + s * Math.tan(.32) * WHEEL.y / 2, g); leg.rotation.x = -s * .32; }
  add(new T.BoxGeometry(5, .4, 4), lam('#e8dcc0'), WHEEL.x, .2, WHEEL.z + 0, g);
  const gond = []; for (let k = 0; k < WHEEL.n; k++) { const q = new T.Group(); q.scale.x = .6; g.add(q); add(new T.CylinderGeometry(.9, .8, 1.1, 12), lam(['#e0607a', '#f0c040', '#3a9a6a', '#2e6fe0', '#a070e0'][k % 5]), 0, -.9, 0, q); add(new T.ConeGeometry(1, .5, 12), lam('#f2ead8'), 0, -.1, 0, q); add(new T.CylinderGeometry(.04, .04, .4, 6), lam('#5a5a5a'), 0, .1, 0, q); gond.push(q); }
  const ws = sprite([['🎡 하늘 관람차', 54], ['한 바퀴 80초', 28, '#7a5a2a']], 420, 120, undefined, .75); ws.position.set(WHEEL.x, 3.2, WHEEL.z + 5.5); g.add(ws);
  const wAng = (k, now) => k / WHEEL.n * TAU + now / WHEEL.period * TAU;
  const gondPos = (k, now) => { const a = wAng(k, now); return V3(WHEEL.x, WHEEL.y + Math.sin(a) * WHEEL.r, WHEEL.z + Math.cos(a) * WHEEL.r); };
  R.wheelLow = now => { let best = 0, by = 1e9; for (let k = 0; k < WHEEL.n; k++) { const y = gondPos(k, now).y; if (y < by) { by = y; best = k; } } return best; };   /* 지금 맨 아래 곤돌라 */

  /* ═══ 회전목마 ═══ */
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
  const horsePos = (k, now) => { const a = k / CARO.n * TAU - cAng(now); return { v: V3(CARO.x + Math.cos(a) * CARO.r, bob(k, now) - .05, CARO.z + Math.sin(a) * CARO.r), ry: Math.atan2(-Math.sin(a), Math.cos(a)) + Math.PI }; };
  R.horseNear = (x, z, now) => { let best = 0, bd = 1e9; for (let k = 0; k < CARO.n; k++) { const v = horsePos(k, now).v, d = Math.hypot(v.x - x, v.z - z); if (d < bd) { bd = d; best = k; } } return best; };

  /* ═══ 자이로드롭: 50 m 탑을 따라 둥근 의자가 올라갔다가 떨어진다 ═══ */
  const gz = new T.Group(); gz.position.set(GYRO.x, 0, GYRO.z); g.add(gz);
  add(new T.CylinderGeometry(6.5, 6.9, .4, 32), lam('#e8dcc0'), 0, .2, 0, gz);
  add(new T.BoxGeometry(2.2, GYRO.H, 2.2), lam('#f2ead8'), 0, GYRO.H / 2, 0, gz); for (let b = 0; b < 8; b++) add(new T.BoxGeometry(2.3, 2.2, 2.3), lam(b % 2 ? '#d6402a' : '#2f6fae'), 0, 4 + b * 6.2, 0, gz);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(new T.BoxGeometry(.28, GYRO.H, .28), steelDk, sx * 1.2, GYRO.H / 2, sz * 1.2, gz);
  add(new T.CylinderGeometry(1.8, 2.4, 2.6, 16), lam('#d6402a'), 0, GYRO.H + 1.3, 0, gz); add(new T.CylinderGeometry(.08, .08, 4, 6), steelDk, 0, GYRO.H + 4.6, 0, gz);
  const ring = new T.Group(); gz.add(ring); add(new T.TorusGeometry(3.1, .36, 8, 32), lam('#d6402a'), 0, 0, 0, ring).rotation.x = Math.PI / 2; add(new T.CylinderGeometry(2.6, 2.6, .12, 24), lam('#9aa2ad'), 0, .08, 0, ring);
  const gSeatPos = k => { const a = k / 12 * TAU; return { a, x: Math.cos(a) * 3.55, z: Math.sin(a) * 3.55 }; };
  for (let k = 0; k < 12; k++) { const { a, x, z } = gSeatPos(k), sg2 = new T.Group(); sg2.position.set(x, .25, z); sg2.rotation.y = -a + Math.PI / 2; ring.add(sg2);
    add(new T.BoxGeometry(.95, .18, .8), lam('#2e6fe0'), 0, 0, 0, sg2); add(new T.BoxGeometry(.95, .75, .14), lam('#2e6fe0'), 0, .45, -.42, sg2); add(new T.BoxGeometry(.8, .12, .14), lam('#c9ccd4'), 0, .35, .38, sg2); }
  const gs = sprite([['🗼 자이로드롭', 56], [`탑 높이 ${GYRO.H} m · 자유 낙하 약 ${GFALL.t1.toFixed(1)}초`, 28, '#7a5a2a']], 520, 130, undefined, .8); gs.position.set(GYRO.x, 9, GYRO.z - 8); g.add(gs);
  R.gyro = { yT: GYRO.yT, t1: GFALL.t1, v1: GFALL.v1, a: GFALL.a, ...CYC.gyro };

  /* ═══ 바이킹: 배 그네 ═══ */
  const vk = new T.Group(); vk.position.set(VIKING.x, 0, VIKING.z); g.add(vk);
  add(new T.BoxGeometry(14, .3, 20), lam('#e8dcc0'), 0, .15, 0, vk);
  for (const sx of [-5.2, 5.2]) for (const s of [-1, 1]) { const A = V3(sx, VIKING.py, 0), Bp = V3(sx, 0, s * 6.2); const m = rodMesh(1, red, vk); rod(m, Bp, A, .26); m.instanceMatrix.needsUpdate = true; }
  { const m = rodMesh(1, steel, vk); rod(m, V3(-5.4, VIKING.py, 0), V3(5.4, VIKING.py, 0), .34); m.instanceMatrix.needsUpdate = true; const mb = rodMesh(2, steel, vk); for (const sx of [-5.2, 5.2]) rod(mb, V3(sx, 5, -3.57), V3(sx, 5, 3.57), .1); mb.instanceMatrix.needsUpdate = true; }
  const ship = new T.Group(); ship.position.set(0, VIKING.py, 0); vk.add(ship);
  for (const sx of [-1.5, 1.5]) { const m = rodMesh(1, steelDk, ship); rod(m, V3(sx, 0, 0), V3(sx, -VIKING.L, 0), .1); m.instanceMatrix.needsUpdate = true; }
  /* 배 모양(옆면을 압출): 아래가 둥글고 양 끝이 위로 휘어 올라간다 */
  { const sh = new T.Shape(); sh.moveTo(-6.8, 1.9); sh.quadraticCurveTo(-6, .2, -3.5, -.35); sh.lineTo(3.5, -.35); sh.quadraticCurveTo(6, .2, 6.8, 1.9); sh.lineTo(5.9, 1.9); sh.quadraticCurveTo(5, .55, 3.4, .3); sh.lineTo(-3.4, .3); sh.quadraticCurveTo(-5, .55, -5.9, 1.9); sh.closePath();
    const geo = new T.ExtrudeGeometry(sh, { depth: 3.6, bevelEnabled: false }); geo.translate(0, 0, -1.8); geo.rotateY(Math.PI / 2);
    add(geo, new T.MeshLambertMaterial({ color: '#a8602f', side: T.DoubleSide }), 0, -VIKING.L - .05, 0, ship); add(new T.BoxGeometry(3.4, .12, 11.6), lam('#c9a46a'), 0, -VIKING.L + .26, 0, ship);
    for (const s of [-1, 1]) { add(new T.ConeGeometry(.45, 1.5, 8), lam('#f0c040'), 0, -VIKING.L + 2.1, s * 6.75, ship).rotation.x = s * -.35; add(new T.BoxGeometry(3.7, .35, .35), lam('#d6402a'), 0, -VIKING.L + 1.2, s * 6.3, ship); } }
  const vSeat = k => { const c = k % 2 ? 1 : -1, r = Math.floor(k / 2); return V3(c * .85, -VIKING.L + .45, (r - 2) * 2.1); };
  for (let k = 0; k < 10; k++) { const v = vSeat(k); add(new T.BoxGeometry(.95, .14, .8), lam('#2e6fe0'), v.x, v.y - .05, v.z, ship); add(new T.BoxGeometry(.95, .6, .12), lam('#2e6fe0'), v.x, v.y + .3, v.z - .42, ship); add(new T.BoxGeometry(.8, .1, .1), lam('#c9ccd4'), v.x, v.y + .34, v.z + .35, ship); }
  const vs = sprite([['🏴 바이킹', 56], ['진자 — 길이 8.6 m · 한 번 흔들리는 데 약 5.9초', 26, '#7a5a2a']], 560, 130, undefined, .8); vs.position.set(VIKING.x, 15.5, VIKING.z); g.add(vs);
  R.viking = { L: VIKING.L, T: TAU / vikW, vBottom: Math.sqrt(2 * G * VIKING.L * (1 - Math.cos(VIKING.A * Math.PI / 180))), ...CYC.viking };

  /* ═══ 회전 그네: 돌수록 의자가 바깥으로 벌어진다 ═══ */
  const sw = new T.Group(); sw.position.set(SWING.x, 0, SWING.z); g.add(sw);
  add(new T.CylinderGeometry(11.5, 12, .4, 40), lam('#e8dcc0'), 0, .2, 0, sw);
  add(new T.CylinderGeometry(.8, 1.1, 17, 16), lam('#f2ead8'), 0, 8.5, 0, sw); for (let b = 0; b < 4; b++) add(new T.CylinderGeometry(.85, 1.15, 1.6, 16), lam(b % 2 ? '#d6402a' : '#2f6fae'), 0, 2 + b * 3.6 - (b ? 0 : 0), 0, sw);
  const crown = new T.Group(); sw.add(crown); add(new T.CylinderGeometry(SWING.R0, SWING.R0, .35, 28), lam('#f0c040'), 0, 0, 0, crown); add(new T.ConeGeometry(SWING.R0 + .4, 1.5, 28), lam('#d6402a'), 0, 1.0, 0, crown); add(new T.SphereGeometry(.4, 12, 8), lam('#f2ead8'), 0, 1.9, 0, crown);
  const swChain = rodMesh(12, steelDk, sw);
  const swSeats = []; for (let k = 0; k < 12; k++) { const sq = new T.Group(); sw.add(sq); add(new T.BoxGeometry(.9, .14, .78), lam(['#e0607a', '#2e6fe0', '#3a9a6a', '#f0c040'][k % 4]), 0, 0, 0, sq); add(new T.BoxGeometry(.9, .6, .12), lam(['#e0607a', '#2e6fe0', '#3a9a6a', '#f0c040'][k % 4]), 0, .38, -.42, sq); add(new T.BoxGeometry(.8, .1, .1), lam('#c9ccd4'), 0, .3, .36, sq); swSeats.push(sq); }
  const ss = sprite([['🌀 회전 그네', 56], ['돌수록 의자가 바깥으로 벌어져요', 26, '#7a5a2a']], 520, 130, undefined, .8); ss.position.set(SWING.x, 20.5, SWING.z); g.add(ss);
  const swState = tau => { const om = swOmega(tau), ph = swPhiChain(om), cy = swCrown(tau); return { om, ph, cy, Phi: swPhi(tau), r: SWING.R0 + SWING.L * Math.sin(ph) }; };
  R.swing = { omega: swW, phi: swPhiChain(swW), r: SWING.R0 + SWING.L * Math.sin(swPhiChain(swW)), ...CYC.swing };

  /* ═══ 입구 문 ═══ */
  for (const s of [-1, 1]) add(new T.CylinderGeometry(.35, .4, 6, 12), lam('#d6402a'), 50, 3, s * 3.2, g);
  add(new T.TorusGeometry(3.2, .3, 10, 30, Math.PI), lam('#f0c040'), 50, 6, 0, g).rotation.y = Math.PI / 2;
  const gs0 = sprite([['🎡 놀이공원', 60], ['번개 익스프레스 · 자이로드롭 · 바이킹 · 회전 그네 · 관람차 · 회전목마', 24, '#7a5a2a']], 640, 130, undefined, .85); gs0.position.set(50, 8.2, 0); g.add(gs0);

  /* ═══ 매 틀: 기구 움직이기 ═══ */
  const phase = (k, now) => { const c = CYC[k].C; return ((now % c) + c) % c; };
  const E1 = V3(), E2 = V3(), E3 = V3();
  R.tick = now => {
    for (let c = 0; c < 3; c++) { const { p, t, up } = carPose(c, now); cars[c].position.copy(p); E1.crossVectors(up, t); MAT.makeBasis(E1, up, t); cars[c].quaternion.setFromRotationMatrix(MAT); }
    rim.rotation.x = -now / WHEEL.period * TAU; for (let k = 0; k < WHEEL.n; k++) gond[k].position.copy(gondPos(k, now));
    spin.rotation.y = cAng(now); for (let k = 0; k < CARO.n; k++) horses[k].position.y = bob(k, now);
    ring.position.y = gyroY(phase('gyro', now));
    ship.rotation.x = vikTheta(phase('viking', now));
    { const st = swState(phase('swing', now)); crown.position.y = st.cy; crown.rotation.y = st.Phi; swChain.count = 0;
      for (let k = 0; k < 12; k++) { const a = k / 12 * TAU + st.Phi, ca = Math.cos(a), sa = Math.sin(a), sq = swSeats[k];
        E1.set(ca * SWING.R0, st.cy - .1, sa * SWING.R0); E2.set(ca * st.r, st.cy - SWING.L * Math.cos(st.ph), sa * st.r); rod(swChain, E1, E2, .04);
        sq.position.set(E2.x, E2.y - .1, E2.z); E3.set(-sa, 0, ca); const up = V3(-Math.sin(st.ph) * ca, Math.cos(st.ph), -Math.sin(st.ph) * sa); E1.crossVectors(up, E3); MAT.makeBasis(E1, up, E3); sq.quaternion.setFromRotationMatrix(MAT); }
      swChain.instanceMatrix.needsUpdate = true; }
  };
  /* 새 기구 타기: 한 판이 끝나는 시각 · 탈 수 있는지 */
  R.open = (k, now) => { if (k === 'coaster') return R.coastOpen(now); const c = CYC[k], p = phase(k, now); return p < c.load - 1.5 ? { ok: true, wait: Math.ceil(c.load - p) } : { ok: false, wait: Math.ceil(c.C - p + 1) }; };
  R.endAt = (k, now) => { if (k === 'coaster') return R.coastEnd(now); const c = CYC[k], s = Math.floor(now / c.C) * c.C, e = s + c.end; return now < e ? e : e + c.C; };
  R.timeLeft = (k, now) => R.endAt(k, now) - now;
  /* 탄 사람 자리(세상 좌표) · 바라보는 쪽 · 몸의 기울기(q). 뒤집히는 기구는 q 로 사람도 같이 돈다 */
  const W3 = V3(), QY = new T.Quaternion(), QX = new T.Quaternion(), XA = V3(1, 0, 0), YA = V3(0, 1, 0);
  R.seat = (ride, now) => {
    if (ride.k === 'coaster') { const { c, v } = seatLocal(ride.seat % SEATS); R.tick(now); cars[c].updateMatrixWorld(); W3.copy(v).applyMatrix4(cars[c].matrixWorld); const { t, up, k } = carPose(c, now); const p0 = carPose(0, now); cars[0].updateMatrixWorld(); /* 내 눈은 앞차 앞줄: 앞이 가려지지 않게 */
      return { v: W3.clone(), ry: Math.atan2(t.x, t.z), t, up, q: cars[c].quaternion.clone(), spd: SP[k], arms: t.y < -.25, eye: { v: V3(0, 1.0, .6).applyMatrix4(cars[0].matrixWorld), t: p0.t, up: p0.up } }; }
    if (ride.k === 'wheel') { const p = gondPos(ride.g, now); return { v: V3(p.x, p.y - 1.25, p.z), ry: -Math.PI / 2 }; }
    if (ride.k === 'gyro') { const tau = phase('gyro', now), { a, x, z } = gSeatPos(ride.seat % 12), y = gyroY(tau), ry = Math.atan2(Math.cos(a), Math.sin(a)); QY.setFromAxisAngle(YA, ry);
      return { v: V3(GYRO.x + x, y + .25 - .5, GYRO.z + z), ry, t: V3(Math.cos(a), 0, Math.sin(a)), up: V3(0, 1, 0), q: QY.clone(), arms: gyroFalling(tau), spd: tau < 24 ? 0 : 0 }; }
    if (ride.k === 'viking') { const th = vikTheta(phase('viking', now)), lv = vSeat(ride.seat % 10); QX.setFromAxisAngle(XA, th); W3.copy(lv).applyQuaternion(QX); W3.y += VIKING.py; W3.x += VIKING.x; W3.z += VIKING.z; W3.y -= .5;
      const f = V3(0, 0, 1).applyQuaternion(QX), u = V3(0, 1, 0).applyQuaternion(QX); return { v: W3.clone(), ry: 0, t: f, up: u, q: QX.clone(), arms: Math.abs(th) > 1 }; }
    if (ride.k === 'swing') { const tau = phase('swing', now), st = swState(tau), a = (ride.seat % 12) / 12 * TAU + st.Phi, ca = Math.cos(a), sa = Math.sin(a), f = V3(-sa, 0, ca), u = V3(-Math.sin(st.ph) * ca, Math.cos(st.ph), -Math.sin(st.ph) * sa), x = V3().crossVectors(u, f), m = new T.Matrix4().makeBasis(x, u, f), q = new T.Quaternion().setFromRotationMatrix(m);
      return { v: V3(SWING.x + ca * st.r, st.cy - SWING.L * Math.cos(st.ph) - .1 - .5, SWING.z + sa * st.r), ry: Math.atan2(f.x, f.z), t: f, up: u, q, arms: st.om > .6 }; }
    const h = horsePos(ride.h, now); return { v: h.v, ry: h.ry };
  };
  R.seatOf = (id, n = SEATS) => ((id * 5) % n + n) % n;
  return R;
}
