/* 수학관 중3 · 포물선 점프 코스 (2022 개정 · 이차함수와 그래프) — 체험관 3D 세계 안에서 내 캐릭터로 뛰는 장애물 코스.
   점프는 늘 출발 발판 위 (0, 0)에서 시작해 y = a(x − p)² + q 를 따라 날아간다(a = −q / p²). 꼭짓점 (p, q)를 정하면 길이 정해진다.
   - 앞쪽 절반(꼭짓점까지)만 점선으로 보여 준다. 내려오는 절반은 대칭과 식으로 스스로 알아내야 한다(원리 = 규칙).
   - 발판은 밟으면 몇 초 뒤 무너진다(시간 압박 · 실시간 조작). 떨어지면 물에 빠져 코스 처음으로(다치는 장면 없음).
   - 기록(가장 빠른 시간 · 빠진 횟수 · 별)은 이 브라우저에만 저장한다. 서버에는 아무것도 보내지 않는다. */
import { animChibi, turnChibi } from './chibi.js';

const LAND = .9;   // 발판 반너비: 내려오는 길이 발판 높이와 만나는 곳이 이 안이어야 착지
export const COURSES = [
  { name: '코스 1 · 대칭 점프', tip: '같은 높이 발판: 포물선은 대칭축 x = p 에 대해 대칭이에요. 착지점은 x = 2p.', life: 7, par: 45,
    gaps: [{ d: 4 }, { d: 6, hurdle: 1.5 }, { d: 5 }, { d: 7, cap: 3 }, { d: 6, hurdle: 2.5 }, { d: 8, cap: 3.5 }] },
  { name: '코스 2 · 높낮이 점프', tip: '높이가 다른 발판: 내려오며 y = h 가 되는 x 를 구해요. (x − p)² = p²(1 − h/q)', life: 8, par: 70,
    gaps: [{ d: 5, h: 1 }, { d: 6, h: -1.5 }, { d: 4, h: 2 }, { d: 7, h: -1, hurdle: 2 }, { d: 6, h: 1.5 }, { d: 8, h: -2, cap: 4 }] },
  { name: '코스 3 · 움직이는 발판', tip: '발판이 앞뒤로 움직여요. 날아가는 동안에도 움직이니 때를 맞춰 뛰어요.', life: 6, par: 60, move: 1.2, period: 3.2,
    gaps: [{ d: 6 }, { d: 5, h: 1 }, { d: 7 }, { d: 6, h: -1 }, { d: 8 }] },
];
/* 한 번 점프의 결과(시간에 따라 움직이는 발판은 move(t)로 위치를 받음) — 점검에서도 쓴다 */
export function flight(p, q, gap, moveAt) {
  const h = gap.h || 0, a = -q / (p * p), f = x => a * (x - p) ** 2 + q;
  if (q <= Math.max(.5, h)) return { ok: false, why: `꼭짓점이 다음 발판(높이 ${h})보다 높아야 해요`, f, land: null };
  if (gap.cap && q > gap.cap) return { ok: false, why: `천장에 닿아요 — 꼭짓점 높이는 ${gap.cap} 이하`, f, land: null, cap: true };
  if (gap.hurdle && f(gap.d / 2) < gap.hurdle) return { ok: false, why: `허들(가운데, 높이 ${gap.hurdle})에 걸려요 — 그 자리 높이 ${f(gap.d / 2).toFixed(1)}`, f, land: null, hurdleAt: gap.d / 2 };
  const land = p + p * Math.sqrt(1 - h / q), T = .55 + land * .07, off = moveAt ? moveAt(T) : 0;
  return Math.abs(land - (gap.d + off)) <= LAND ? { ok: true, f, land, T } : { ok: false, why: `${land < gap.d + off ? '모자라요' : '지나쳐요'} — 착지점 x = ${land.toFixed(1)}, 발판 ${(gap.d + off).toFixed(1)}`, f, land, T };
}

export function createObby({ T, S, add, lam, sprite, me, cam, toast, ui }) {
  const O = { x: -48, z: 36, dir: -1 }, BASE = 2.2;   // 출발 자리 · 코스는 서쪽(−x)으로 · 기본 발판 높이
  const X = u => O.x + O.dir * u, sea = new T.Group(); S.add(sea);
  // 물길 · 입구 문 · 팻말
  const w = add(new T.PlaneGeometry(48, 10), new T.MeshLambertMaterial({ color: '#6fb3cf', emissive: '#1d5a78', emissiveIntensity: .2 }), O.x - 20, .05, O.z, sea, false); w.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) add(new T.BoxGeometry(48, .5, .5), lam('#cdbf9f'), O.x - 20, .25, O.z + s * 5.2, sea);
  const pad = { x: O.x + 4, z: O.z };
  add(new T.CylinderGeometry(1.6, 1.7, .4, 24), lam('#f0c040'), pad.x, .2, pad.z, sea);
  for (const s of [-1, 1]) add(new T.CylinderGeometry(.22, .25, 4.6, 10), lam('#2f6fae'), pad.x + 1.2, 2.3, pad.z + s * 2.6, sea);
  add(new T.TorusGeometry(2.6, .2, 10, 30, Math.PI), lam('#2f6fae'), pad.x + 1.2, 4.6, pad.z, sea).rotation.y = Math.PI / 2;
  const sg = sprite([['🏃 포물선 점프 코스', 52], ['수학 중3 · 이차함수', 30, '#7a5a2a']], 480, 130, undefined, .8); sg.position.set(pad.x + 1.2, 6.6, pad.z); sea.add(sg);

  const G = new T.Group(); S.add(G);
  const pillarGeo = new T.CylinderGeometry(LAND + .15, LAND + .35, 1, 20), topGeo = new T.CylinderGeometry(LAND + .2, LAND + .2, .25, 20);
  const dotGeo = new T.SphereGeometry(.09, 8, 6), dotMat = new T.MeshBasicMaterial({ color: '#2f6fae' }), dots = Array.from({ length: 16 }, () => { const m = new T.Mesh(dotGeo, dotMat); G.add(m); return m; });
  const vtx = new T.Mesh(new T.SphereGeometry(.22, 14, 10), new T.MeshBasicMaterial({ color: '#ffb020' })); G.add(vtx);
  let st = null, rec = {}; try { rec = JSON.parse(localStorage.getItem('park-obby') || '{}'); } catch (e) {}
  const save = () => { try { localStorage.setItem('park-obby', JSON.stringify(rec)); } catch (e) {} };

  function build(ci) {
    while (G.children.length > 17) G.remove(G.children[17]);
    const C = COURSES[ci], plats = [{ u: 0, y: 0 }]; let u = 0, y = 0;
    for (const g of C.gaps) { u += g.d; y += g.h || 0; plats.push({ u, y, g }); }
    plats.forEach((pl, i) => { const top = BASE + pl.y, m = new T.Mesh(pillarGeo, lam(i === plats.length - 1 ? '#f0c040' : '#d8cbb0')); m.scale.y = top; m.position.set(X(pl.u), top / 2, O.z); m.castShadow = m.receiveShadow = true; G.add(m);
      const t = new T.Mesh(topGeo, lam(i === 0 ? '#2f6fae' : i === plats.length - 1 ? '#f0c040' : '#8ac06a')); t.position.set(X(pl.u), top, O.z); t.receiveShadow = true; G.add(t); pl.m = m; pl.t = t; });
    C.gaps.forEach((g, i) => { const from = plats[i], top = BASE + from.y, mid = X(from.u + g.d / 2);
      if (g.hurdle) { for (const s of [-1, 1]) add(new T.CylinderGeometry(.08, .08, top + g.hurdle, 8), lam('#ffffff'), mid, (top + g.hurdle) / 2, O.z + s * 1.1, G); const bar = add(new T.BoxGeometry(.25, .25, 2.4), lam('#d6402a'), mid, top + g.hurdle, O.z, G); bar.userData.hurdle = true; }
      if (g.cap) { const ch = top + g.cap + 1.9; for (const s of [-1, 1]) add(new T.BoxGeometry(.4, ch, .4), lam('#8a7a62'), mid, ch / 2, O.z + s * 1.6, G); add(new T.BoxGeometry(1.4, .5, 3.6), lam('#8a7a62'), mid, ch + .25, O.z, G); } });
    return plats;
  }
  function enter(ci) {
    st = { ci, C: COURSES[ci], plats: build(ci), at: 0, p: 2, q: 2, t: 0, falls: 0, life: COURSES[ci].life, jump: null, done: false, msg: '' };
    st.p = st.C.gaps[0].d / 2 - .5; O_ON(true); place(); hud(); ui.say(st.C.tip);
  }
  function O_ON(on) { O.on = on; ui.show(on); if (!on) { me.holder.position.y = 0; me.holder.position.set(pad.x + 2.5, 0, pad.z); me.tx = pad.x + 2.5; me.tz = pad.z; } }
  const platU = (pl, t) => pl.u + (st.C.move && pl !== st.plats[0] && pl !== st.plats[st.plats.length - 1] ? Math.sin(t * Math.PI * 2 / st.C.period + pl.u) * st.C.move : 0);
  function place() { const pl = st.plats[st.at]; me.holder.position.set(X(platU(pl, st.t)), BASE + pl.y + .12, O.z); me.tx = me.holder.position.x; me.tz = O.z; st.life = st.C.life; }
  function hud() { const g = st.C.gaps[st.at]; ui.set({ title: st.C.name, step: `${st.at}/${st.C.gaps.length}`, time: st.t, life: st.life / st.C.life, p: st.p, q: st.q,
    eq: `y = ${fr(-st.q / (st.p * st.p))}(x − ${st.p})² + ${st.q}`, next: g ? `다음 발판: 앞으로 ${g.d}, 높이 ${g.h ? (g.h > 0 ? '+' : '') + g.h : '같음'}${g.hurdle ? ` · 가운데 허들 높이 ${g.hurdle}` : ''}${g.cap ? ` · 천장: 꼭짓점 ${g.cap} 이하` : ''}${st.C.move ? ' · 발판이 움직여요' : ''}` : '' }); }
  const fr = v => { for (let d = 1; d <= 64; d++) if (Math.abs(v * d - Math.round(v * d)) < 1e-9) return d === 1 ? (v === -1 ? '−' : String(v).replace('-', '−')) : `${v < 0 ? '−' : ''}${Math.abs(Math.round(v * d))}/${d}`; return v.toFixed(3).replace('-', '−'); };
  function nudge(k, d) { if (!st || st.jump || st.done) return; if (k === 'p') st.p = Math.max(.5, Math.min(6, st.p + d * .5)); else st.q = Math.max(.5, Math.min(6, st.q + d * .5)); hud(); }
  function jump() { if (!st || st.jump || st.done) return; const g = st.C.gaps[st.at], from = st.plats[st.at], to = st.plats[st.at + 1], u0 = platU(from, st.t), t0 = st.t;
    const r = flight(st.p, st.q, g, st.C.move ? (dt) => platU(to, t0 + dt) - to.u - (u0 - from.u) : null); st.jump = { r, s: 0, u0, y0: BASE + from.y, end: r.ok ? r.land : Math.max(g.d + 3, (r.land || g.d) + 2), dur: r.ok ? r.T : 1.1 }; }
  function fall(why) { st.falls++; ui.say(`💦 ${why} — 처음 발판으로!`); st.at = 0; st.plats.forEach(pl => { pl.m.visible = pl.t.visible = true; }); st.jump = null; place(); hud(); }
  function tick(dt) {
    if (!st || !O.on) return; if (!st.done) st.t += dt; const pa = me.holder.position, J = st.jump;
    if (J) { J.s += dt; const k = Math.min(1, J.s / J.dur), x = J.end * k; let yy = J.y0 + J.r.f(x);
      if (!J.r.ok && (J.r.cap || J.r.hurdleAt !== undefined) && x >= (J.r.hurdleAt ?? Math.min(J.end, st.p))) { fall(J.r.why); return; }
      pa.set(X(J.u0 + x), Math.max(.2, yy) + .12, O.z); animChibi(me.g, dt, 0, true); turnChibi(me.g, O.dir, 0, 1);
      if (k >= 1) { if (J.r.ok) { st.at++; st.jump = null; if (st.at >= st.C.gaps.length) return finish(); place(); hud(); ui.say(['좋아요!', '착지 성공!', '정확해요!', '딱 맞았어요!'][st.at % 4]); } else fall(J.r.why); }
    } else if (!st.done) { animChibi(me.g, dt, 0); turnChibi(me.g, O.dir, 0, dt * 8); if (st.at > 0) { st.life -= dt; const pl = st.plats[st.at]; pl.t.position.x = X(platU(pl, st.t)) + (st.life < 2 ? Math.sin(st.t * 40) * .05 : 0); if (st.life <= 0) { pl.m.visible = pl.t.visible = false; return fall('발판이 무너졌어요'); } } if (st.C.move) place2(); }
    st.plats.forEach((pl, i) => { if (st.C.move && i && i < st.plats.length - 1) { const x = X(platU(pl, st.t)); pl.m.position.x = x; if (!(i === st.at && st.life < 2)) pl.t.position.x = x; } });
    // 앞쪽 절반 점선 · 꼭짓점
    const from = st.plats[st.at], show = !st.jump && !st.done, a = -st.q / (st.p * st.p), u0 = platU(from, st.t), y0 = BASE + from.y;
    dots.forEach((m, i) => { const x = st.p * (i + 1) / dots.length; m.visible = show; m.position.set(X(u0 + x), y0 + a * (x - st.p) ** 2 + st.q + .9, O.z); }); vtx.visible = show; vtx.position.set(X(u0 + st.p), y0 + st.q + .9, O.z);
    if (!st.done) { ui.set({ time: st.t, life: st.at ? Math.max(0, st.life) / st.C.life : 1 }); }
    // 옆에서 보는 카메라
    cam.position.lerp(new T.Vector3(pa.x - 3, pa.y + 4.2, O.z + 15), Math.min(1, dt * 4)); cam.lookAt(pa.x - 4, pa.y + 1.6, O.z);
  }
  function place2() { const pl = st.plats[st.at]; me.holder.position.x = X(platU(pl, st.t)); }
  function finish() { st.done = true; const C = st.C, t = st.t, stars = 1 + (t <= C.par ? 1 : 0) + (t <= C.par && !st.falls ? 1 : 0), k = 'c' + st.ci, old = rec[k];
    const best = !old || t < old.t; if (best) rec[k] = { t: Math.round(t * 10) / 10, f: st.falls, s: Math.max(stars, old ? old.s : 0) }; else rec[k].s = Math.max(old.s, stars); save();
    ui.done({ title: `🏁 ${C.name} 완주!`, line: `${t.toFixed(1)}초 · 물에 빠진 횟수 ${st.falls} · ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} (기준 ${C.par}초)`, best: best ? '🎉 내 최고 기록!' : `내 최고 기록 ${old.t}초`, next: st.ci < COURSES.length - 1 }); }
  return { pad, get on() { return !!O.on; }, enter, exit: () => { st = null; O_ON(false); dots.forEach(m => m.visible = false); vtx.visible = false; }, tick, nudge, jump, rec: () => rec, state: () => st };
}
