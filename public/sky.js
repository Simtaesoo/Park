/* B급 하늘: 무지개 꼬리 유니콘 셋 · 하늘 고래 · 납치하는 UFO
   - 모두 벽시계(Date.now)로만 움직인다 → 같은 시각이면 모든 선생님 화면에서 같은 자리(놀이기구와 같은 방식).
   - 유니콘은 가끔 광장 위로 낮게 스쳐 지나간다. UFO 는 몇 곳을 돌며 40초씩 머무르고, 빛기둥 안에 들어가면 '끌려가기' 카드. */
import { makeAnimal, M } from './animals.js';

export const UFO_SPOTS = [{ x: 18, z: -50 }, { x: -22, z: 60 }, { x: -40, z: -8 }, { x: 34, z: 50 }, { x: 0, z: 26 }];
export const UFO_STAY = 40, UFO_MOVE = 18;
/* 시각 t(초)의 UFO 자리: 한 곳에 40초 머물고 18초 동안 다음 곳으로 날아간다 */
export function ufoAt(t) { const C = UFO_STAY + UFO_MOVE, n = UFO_SPOTS.length, k = Math.floor(t / C), u = t - k * C, a = UFO_SPOTS[((k % n) + n) % n], b = UFO_SPOTS[(((k + 1) % n) + n) % n];
  if (u < UFO_STAY) return { x: a.x, z: a.z, stay: true, left: UFO_STAY - u };
  const f = (u - UFO_STAY) / UFO_MOVE, e = f * f * (3 - 2 * f); return { x: a.x + (b.x - a.x) * e, z: a.z + (b.z - a.z) * e, stay: false, left: 0 }; }
/* 유니콘 i 의 자리: 큰 고리를 돌고, 90초마다 한 번 광장 위로 낮게 내려온다 */
export function unicornAt(i, t, out = {}) { const R = 70 + i * 28, w = (i % 2 ? -1 : 1) * (.11 - i * .015), a = t * w + i * 2.1, dip = Math.max(0, Math.cos((t + i * 30) * Math.PI * 2 / 90)) ** 12;
  const r = R * (1 - .85 * dip); out.x = Math.cos(a) * r; out.z = Math.sin(a) * r * .75; out.y = 34 + i * 6 + Math.sin(t * .7 + i) * 3 - (28 + i * 6) * dip; out.yaw = Math.atan2(-Math.sin(a) * w, Math.cos(a) * w * .75); return out; }

export function buildSky(T, S, W, opt = {}) {
  const { add, lam } = W, low = !!opt.lowEnd, now = () => Date.now() / 1000;
  const noFog = c => new T.MeshLambertMaterial({ color: c, fog: false, emissive: c, emissiveIntensity: .35 });
  const actx = { lam: c => noFog(c), low };

  /* ── 유니콘 셋 + 무지개 꼬리(6색 띠, 미리 잡아 둔 버퍼를 매 틀 고쳐 씀) ── */
  const RB = ['#ff5a5a', '#ff9f3a', '#ffe14a', '#5ad06a', '#4aa8ff', '#9a6af0'], NT = low ? 24 : 40, BW = .45;
  const unis = [];
  const UVC = new T.MeshLambertMaterial({ vertexColors: true, fog: false, emissive: '#4a4650' });   /* 아래에서 봐도 밝게 */
  for (let i = 0; i < 3; i++) { const A = makeAnimal(T, 'unicorn', actx), g = new T.Group(); A.g.traverse(o => { if (o.material?.vertexColors) o.material = UVC; }); g.add(A.g); A.g.scale.setScalar(M * 1.7); S.add(g);
    const pos = new Float32Array(NT * 2 * 6 * 3), col = new Float32Array(NT * 2 * 6 * 3), idx = [], C = new T.Color();
    for (let b = 0; b < 6; b++) { C.set(RB[b]); for (let k = 0; k < NT * 2; k++) col.set([C.r, C.g, C.b], ((b * NT * 2) + k) * 3); for (let k = 0; k < NT - 1; k++) { const o = b * NT * 2 + k * 2; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.setIndex(idx);
    const trail = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, transparent: true, opacity: .85, depthWrite: false, fog: false })); trail.frustumCulled = false; S.add(trail);
    unis.push({ A, g, geo, pos, hist: [], ph: i * 1.3 }); }
  /* ── 하늘 고래(길이 약 30 단위): 아주 높이, 천천히 큰 원 ── */
  const whale = new T.Group(); S.add(whale); const wb = '#5a7fb0', wl = '#d9e4ee';
  { const m = (g, c, x, y, z, a, b, d) => { const o = add(new T.SphereGeometry(1, low ? 12 : 18, low ? 8 : 12), noFog(c), x, y, z, g, false); o.scale.set(a, b, d); return o; };
    m(whale, wb, 0, 0, 0, 4.4, 3.8, 13); m(whale, wl, 0, -1.6, 2, 3.4, 2.4, 10.5); m(whale, wb, 0, .4, 11, 3.6, 3, 4.5);
    for (let i = 0; i < 7; i++) m(whale, '#c4d2e0', (i - 3) * .55, -3.1, 6 - i * .1, .12, .1, 6);
    for (const k of [-1, 1]) { m(whale, '#1b2230', k * 3.3, .9, 10.5, .35, .45, .35); m(whale, '#fff', k * 3.45, 1.05, 10.75, .12, .12, .12); const f = m(whale, wb, k * 4.4, -1.8, 5, 3.2, .35, 1.3); f.rotation.z = k * .5; }
    const tail = new T.Group(); tail.position.set(0, 0, -12); whale.add(tail); m(tail, wb, 0, 0, -3, 1.6, 1.4, 4); for (const k of [-1, 1]) { const fl = m(tail, wb, k * 2.6, 0, -6.4, 3, .3, 1.6); fl.rotation.y = -k * .45; }
    whale.userData.tail = tail; }
  const spout = (() => { const n = 40, g = new T.BufferGeometry(), p = new Float32Array(n * 3); g.setAttribute('position', new T.BufferAttribute(p, 3)); const pts = new T.Points(g, new T.PointsMaterial({ color: '#e8f6ff', size: 1.4, transparent: true, opacity: .8, fog: false, depthWrite: false })); whale.add(pts); pts.frustumCulled = false; return { g, p, n, t: 99, seed: Array.from({ length: n }, () => [Math.random() - .5, Math.random(), Math.random() - .5]) }; })();
  /* ── UFO: 납작한 접시 · 유리 지붕 속 외계인 · 도는 불빛 · 빛기둥 ── */
  const ufo = new T.Group(); S.add(ufo); const UY = 16;
  { const disc = add(new T.SphereGeometry(1, 28, 10), lam('#b8c2cc', { emissive: '#30343a', emissiveIntensity: .3 }), 0, 0, 0, ufo, false); disc.scale.set(4.6, .9, 4.6);
    add(new T.TorusGeometry(4.3, .25, 8, 40), lam('#7f8a96'), 0, -.15, 0, ufo, false).rotation.x = Math.PI / 2;
    add(new T.SphereGeometry(1.8, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshLambertMaterial({ color: '#aef0ff', transparent: true, opacity: .45 }), 0, .55, 0, ufo, false);
    const al = new T.Group(); al.position.set(0, .6, 0); ufo.add(al); add(new T.SphereGeometry(.42, 14, 10), lam('#7ee06a'), 0, .5, 0, al, false).scale.set(1, 1.15, 1); add(new T.CylinderGeometry(.22, .3, .5, 10), lam('#7ee06a'), 0, 0, 0, al, false);
    for (const k of [-1, 1]) { add(new T.SphereGeometry(.13, 10, 8), lam('#111'), k * .17, .58, .33, al, false).scale.set(1, 1.4, .6); const an = add(new T.CylinderGeometry(.025, .025, .5, 6), lam('#7ee06a'), k * .2, 1.05, 0, al, false); an.rotation.z = -k * .4; add(new T.SphereGeometry(.07, 8, 6), lam('#ffef5a', { emissive: '#ffef5a', emissiveIntensity: .8 }), k * .31, 1.3, 0, al, false); }
    ufo.userData.al = al;
    const lights = new T.Group(); ufo.add(lights); ufo.userData.lights = lights; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; add(new T.SphereGeometry(.22, 8, 6), new T.MeshBasicMaterial({ color: ['#ff4a6a', '#ffe14a', '#4affc8'][i % 3] }), Math.cos(a) * 4.05, -.25, Math.sin(a) * 4.05, lights, false); }
    const beam = add(new T.CylinderGeometry(1.2, 3.6, UY, 24, 1, true), new T.MeshBasicMaterial({ color: '#b8ffea', transparent: true, opacity: .22, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }), 0, -UY / 2, 0, ufo, false); ufo.userData.beam = beam;
    const spot = add(new T.CircleGeometry(3.6, 32), new T.MeshBasicMaterial({ color: '#b8ffea', transparent: true, opacity: .35, depthWrite: false }), 0, -UY + .06, 0, ufo, false); spot.rotation.x = -Math.PI / 2; ufo.userData.spot = spot; }

  /* ── 소리: UFO 우우웅(떨리는 사인파) ── */
  let ac = null; const ctx = () => { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); } if (ac.state === 'suspended') ac.resume(); return ac; };
  const sound = { ufo(sec = 4) { const a = ctx(); if (!a) return; const t = a.currentTime, o = a.createOscillator(), l = a.createOscillator(), lg = a.createGain(), g = a.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(380, t); o.frequency.linearRampToValueAtTime(900, t + sec * .6); o.frequency.linearRampToValueAtTime(300, t + sec); l.frequency.value = 7; lg.gain.value = 40; l.connect(lg); lg.connect(o.frequency);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .2); g.gain.setValueAtTime(.12, t + sec - .4); g.gain.linearRampToValueAtTime(0, t + sec); o.connect(g); g.connect(a.destination); o.start(t); l.start(t); o.stop(t + sec + .05); l.stop(t + sec + .05); } };

  const U = {}, H = new T.Vector3();
  const API = { sound, UFO_Y: UY, ufoPos: () => ufoAt(now()), ufo, unis, whale,
    tick(dt, p) { const t = now();
      for (let i = 0; i < unis.length; i++) { const u = unis[i], A = u.A; unicornAt(i, t, U); u.g.position.set(U.x, U.y, U.z); u.g.rotation.y = U.yaw;
        const s = Math.sin(t * 9 + u.ph); A.legs[0].rotation.x = s * .7; A.legs[1].rotation.x = s * .7; A.legs[2].rotation.x = -s * .6; A.legs[3].rotation.x = -s * .6; A.g.rotation.x = Math.sin(t * 4.5 + u.ph) * .06; u.g.position.y += Math.abs(Math.sin(t * 4.5 + u.ph)) * .4;
        if (A.wings) { A.wings[0].rotation.z = .3 + Math.sin(t * 7 + u.ph) * .55; A.wings[1].rotation.z = -A.wings[0].rotation.z; } A.tail.rotation.z = Math.sin(t * 5) * .4;
        /* 꼬리 자리: 몸 뒤쪽(무지개가 엉덩이에서 나온다) */
        H.set(0, 1.1 * M * 1.7, -1.3 * M * 1.7).applyAxisAngle(T.Object3D.DEFAULT_UP, U.yaw).add(u.g.position);
        if (!u.hist.length || u.hist[0].distanceToSquared(H) > .8) { u.hist.unshift(u.hist.length >= NT ? u.hist.pop().copy(H) : H.clone()); }
        const P = u.pos, n = u.hist.length; for (let b = 0; b < 6; b++) for (let k = 0; k < NT; k++) { const q = u.hist[Math.min(k, n - 1)], o = (b * NT * 2 + k * 2) * 3, y0 = q.y + 1.35 - b * BW; P[o] = q.x; P[o + 1] = y0; P[o + 2] = q.z; P[o + 3] = q.x; P[o + 4] = y0 - BW; P[o + 5] = q.z; }
        u.geo.attributes.position.needsUpdate = true; }
      { const a = t * .02, r = 150; whale.position.set(Math.cos(a) * r, 62 + Math.sin(t * .2) * 3, Math.sin(a) * r * .7); whale.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a) * .7); whale.rotation.z = Math.sin(t * .3) * .05;
        whale.userData.tail.rotation.x = Math.sin(t * 1.1) * .25;
        const sp = spout; sp.t = (t % 23 < dt * 2 && sp.t > 3) ? 0 : sp.t + dt; const on = sp.t < 2.4; for (let i = 0; i < sp.n; i++) { const [dx, f, dz] = sp.seed[i], u2 = ((sp.t * .9 + f) % 1); sp.p[i * 3] = on ? dx * u2 * 4 : 0; sp.p[i * 3 + 1] = on ? 4 + u2 * 9 - u2 * u2 * 4 : -999; sp.p[i * 3 + 2] = on ? 10 + dz * u2 * 4 : 0; } sp.g.attributes.position.needsUpdate = true; }
      { const q = ufoAt(t); ufo.position.set(q.x, UY + Math.sin(t * 1.3) * .5, q.z); ufo.rotation.z = q.stay ? Math.sin(t * .9) * .04 : .12; ufo.userData.lights.rotation.y = t * 2.2; ufo.userData.al.rotation.y = Math.sin(t * .8) * .9;
        const b = ufo.userData.beam, sp = ufo.userData.spot; b.visible = sp.visible = q.stay; b.material.opacity = .16 + Math.sin(t * 6) * .06; ufo.userData.spot.position.y = -ufo.position.y + .06; }
    } };
  return API;
}
