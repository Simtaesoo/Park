/* 학습콘텐츠 체험관 — 대형 롤러코스터 '번개 익스프레스'의 길(선로) 만들기. 화면 그리기는 rides.js, 여기는 계산만.
   - 거북이(turtle) 방식: 지금 자리 · 가는 방향(yaw) · 오르내림 각(pitch) · 기울기(roll)를 조금씩 바꾸며 길을 이어 붙인다 → 이음새마다 방향이 매끄럽다.
   - 뒤집히는 구간(루프 · 코르크스크루)에서도 레일 · 침목 · 차 방향이 깨지지 않게, 레일의 '위쪽 벡터'를 평행 이동(parallel transport)으로 이어 가고 기울기만 더한다.
   - 한 바퀴를 돌아 처음 자리로 돌아오게 닫힌 길이다(승강장 → 끌어올리기 → 첫 낙하 → 선회 → 루프 → 코르크스크루 → 언덕 → 브레이크 → 승강장).
   - 속도: 역학적 에너지 보존 v = √(v₀² + 2g(h꼭대기 − h)) 에 마찰 0.85배로 단순화(모형). 끌어올리는 동안은 사슬 속도, 끝 구간은 브레이크로 줄인다.
   - 좌표: x 동쪽 · z 남쪽 · y 위. yaw 0 = 동쪽, yaw가 커지면 오른쪽으로 돈다. */
const TAU = Math.PI * 2, D2R = Math.PI / 180;

/* 길 한 바퀴의 설계(길이 · 각도 · 기울기). 바꿀 때는 맨 끝이 처음과 만나는지 closureError 로 본다. */
export function courseSpec() {
  const A = [];
  const go = (len, o = {}) => A.push({ k: 'go', len, ...o });
  /* 기울어 도는 구간: 6 m 동안 기울어 들어가고, 원호를 돌고, 6 m 동안 펴진다 */
  const bank = (deg, R, roll, why) => { go(6, { roll, why }); go(R * Math.abs(deg) * D2R, { turn: deg, roll, why }); go(6, { roll: 0 }); };
  go(16, { why: '승강장' });
  go(9, { pitch: 48, why: '끌어올리기 시작' }); go(46, { pitch: 48, why: '끌어올리기' }); go(15, { pitch: 3, why: '꼭대기' });
  go(14, { pitch: -78, why: '첫 낙하로 넘어감' }); go(23.45, { pitch: -78, why: '첫 낙하(약 78°)' }); go(24, { pitch: 0, why: '낙하 끝 — 바닥에서 올려 줌' });
  go(1, { why: '바닥 직선' });
  bank(90, 12, 52, '높은 경사 선회(오른쪽 90°)');
  go(8, { why: '루프 앞' }); A.push({ k: 'loop', R: 9, off: 3.4 }); go(40.4, { why: '루프 뒤' });
  bank(180, 9, 58, '높은 경사 선회(오른쪽 180°)');
  go(3); A.push({ k: 'cork', len: 28, r: 2.3 }); go(4);
  bank(-90, 8, -50, '높은 경사 선회(왼쪽 90°)');
  go(3); A.push({ k: 'hill', len: 44, H: 14 }); go(5); A.push({ k: 'hill', len: 30, H: 8 }); go(0.6);
  bank(180, 8.75, 40, '마지막 U 선회');
  return A;
}

/* 거북이로 중심선 점(위치 · 기울기)을 만든다 */
export function walk(spec, start) {
  const pts = [], st = { x: start.x, y: start.y, z: start.z, yaw: 0, pitch: 0, roll: 0, off: 0 };   /* off: 코르크스크루가 한 바퀴 돈 만큼(−2π)을 이어 가는 값 — 기울기가 갑자기 되감기지 않게 */
  const push = () => pts.push({ x: st.x, y: st.y, z: st.z, roll: st.roll + st.off });
  const ease = u => u * u * (3 - 2 * u), STEP = 1.2;
  push(); const marks = [];
  const adv = (ds, side = 0) => { const cp = Math.cos(st.pitch); st.x += ds * cp * Math.cos(st.yaw) - side * Math.sin(st.yaw); st.y += ds * Math.sin(st.pitch); st.z += ds * cp * Math.sin(st.yaw) + side * Math.cos(st.yaw); };
  for (const s of spec) {
    const m0 = pts.length - 1;
    if (s.k === 'go') {
      const n = Math.max(1, Math.round(s.len / STEP)), p0 = st.pitch, p1 = s.pitch === undefined ? st.pitch : s.pitch * D2R, r0 = st.roll, r1 = s.roll === undefined ? st.roll : s.roll * D2R, dy = (s.turn || 0) * D2R / n;
      for (let i = 1; i <= n; i++) { const u = i / n; st.pitch = p0 + (p1 - p0) * ease(u); st.roll = r0 + (r1 - r0) * ease(u); st.yaw += dy; adv(s.len / n); push(); }
    } else if (s.k === 'loop') {
      /* 세로 원(반지름 R). 올라가는 쪽과 내려오는 쪽이 부딪치지 않게 옆으로 off 만큼 벌어진다 */
      const n = Math.round(TAU * s.R / STEP), p0 = st.pitch;
      for (let i = 1; i <= n; i++) { st.pitch = p0 + TAU * i / n; adv(TAU * s.R / n, s.off / n); push(); }
      st.pitch = p0;
    } else if (s.k === 'cork') {
      /* 코르크스크루: 앞으로 가며 나선(반지름 r)을 한 바퀴 — 레일의 위쪽이 나선 가운데를 향한 채 한 바퀴 뒤집힌다 */
      const n = Math.round(s.len / STEP), b = { x: st.x, y: st.y, z: st.z }, d = { x: Math.cos(st.yaw), z: Math.sin(st.yaw) }, sd = { x: -d.z, z: d.x };
      for (let i = 1; i <= n; i++) { const u = i / n, f = Math.sin(Math.PI * u) ** 2, ph = TAU * u;
        st.x = b.x + d.x * s.len * u + sd.x * s.r * f * Math.sin(ph); st.z = b.z + d.z * s.len * u + sd.z * s.r * f * Math.sin(ph); st.y = b.y + s.r * f * (1 - Math.cos(ph)); st.roll = -ph; push(); }
      st.roll = 0; st.off -= TAU;
    } else if (s.k === 'hill') {
      /* 에어타임 언덕: 사인 곡선 모양으로 H 만큼 솟았다 내려온다 */
      const n = Math.round(s.len / STEP), b = { x: st.x, y: st.y, z: st.z }, d = { x: Math.cos(st.yaw), z: Math.sin(st.yaw) };
      for (let i = 1; i <= n; i++) { const u = i / n; st.x = b.x + d.x * s.len * u; st.z = b.z + d.z * s.len * u; st.y = b.y + s.H * Math.sin(Math.PI * u) ** 2; push(); }
      /* 방향 각은 다음 구간이 이어 받도록 수평으로 되돌려 둔다 */
      st.pitch = 0;
    }
    marks.push({ k: s.k, i0: m0, i1: pts.length - 1 });
  }
  return { pts, marks, end: { ...st } };
}

/* 길 한 바퀴를 THREE 로 다듬어 점 · 접선 · 위쪽 · 오른쪽 · 길이를 돌려 준다 */
export function buildTrack(T, N = 2400) {
  const start = { x: 64, y: 2.4, z: 12 }, { pts, marks, end } = walk(courseSpec(), start);
  /* 닫는 구간: 끝에서 처음으로 이어지게 마지막 점이 처음과 겹치면 뺀다 */
  const last = pts[pts.length - 1], first = pts[0];
  if (Math.hypot(last.x - first.x, last.y - first.y, last.z - first.z) < 1.6) pts.pop();
  const closureError = Math.hypot(end.x - start.x, end.y - start.y, end.z - start.z);
  const V3 = (p) => new T.Vector3(p.x, p.y, p.z), curve = new T.CatmullRomCurve3(pts.map(V3), true, 'centripetal', .5), len = curve.getLength();
  /* 거북이 점의 누적 길이로 기울기(roll)를 스플라인 위에 옮긴다 */
  const cum = [0]; for (let i = 1; i <= pts.length; i++) { const a = pts[i - 1], b = pts[i % pts.length]; cum.push(cum[i - 1] + Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)); }
  const total = cum[cum.length - 1], rollAt = s => { const q = ((s / len) % 1 + 1) % 1 * total; let a = 0, b = cum.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (cum[m] <= q) a = m; else b = m; } const u = (q - cum[a]) / ((cum[b] - cum[a]) || 1), ra = pts[a % pts.length].roll, rb = b >= pts.length ? ra : pts[b].roll;   /* 맨 끝 → 처음으로 돌아가는 마지막 마디는 기울기를 그대로 둔다(−2π와 0은 같은 기울기) */ return ra + (rb - ra) * u; };
  const P = [], TG = [], UP = [], RT = [], RO = [];
  for (let i = 0; i <= N; i++) { P.push(curve.getPointAt(i / N)); TG.push(curve.getTangentAt(i / N)); RO.push(rollAt(i / N * len)); }
  /* 평행 이동: 앞 점의 위쪽을 새 접선에 수직으로 눌러 이어 간다 */
  const U0 = new T.Vector3(0, 1, 0); let u = U0.clone(); const base = [];
  for (let i = 0; i <= N; i++) { const t = TG[i]; if (i === 0) u.sub(t.clone().multiplyScalar(u.dot(t))).normalize(); else u.sub(t.clone().multiplyScalar(u.dot(t))).normalize(); base.push(u.clone()); }
  /* 한 바퀴 돌고 난 어긋남(처음 위쪽과 끝 위쪽의 각)을 길 전체에 나눠 지운다 */
  const t0 = TG[0], bEnd = base[N], ang = Math.atan2(new T.Vector3().crossVectors(base[0], bEnd).dot(t0), base[0].dot(bEnd));
  for (let i = 0; i <= N; i++) {
    const t = TG[i], r = RO[i] - ang * i / N; let up = base[i].clone(); const right = new T.Vector3().crossVectors(t, up).normalize();
    up = up.multiplyScalar(Math.cos(r)).addScaledVector(right, Math.sin(r)).normalize(); const rt = new T.Vector3().crossVectors(t, up).normalize();
    UP.push(up); RT.push(rt);
  }
  /* 구간 표시(루프 · 코르크스크루 · 언덕 …)를 길 번호(0~N)로 */
  const seg = marks.filter(m => m.k !== 'go').map(m => ({ k: m.k, i0: Math.round(cum[m.i0] / total * N), i1: Math.round(cum[m.i1] / total * N) }));
  return { P, TG, UP, RT, len, N, closureError, end, curve, pts, seg };
}
