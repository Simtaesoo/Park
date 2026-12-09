/* 학습콘텐츠 체험관 — 탈것. 아래 막대의 [🚗 탈것]에서 골라 타고, 다시 [🚶 걷기]로 내린다.
   고른 탈것은 꾸미기 값(look.ride)에 들어가 다른 선생님 화면에도 같은 탈것으로 보인다(서버는 목록에 있는 값만 받음).
   빠르기(m/s)는 놀이용 값: 걷기 5.2 · 킥보드 7 · 자전거 8 · 꽃마차 8 · 말 11 · 스쿠터 12 · 슈퍼카 18 · 스케이트보드 6.5 · 낙타 9 · 골프카트 9.5 · 호버보드 10 · 어가 행렬 6.5 · 아기공룡 11.5 · 유니콘 13 · 지프 14 · 오토바이 16.
   모양: 바퀴는 지나온 거리만큼 굴러가고, 말은 네 다리를 번갈아 딛는다. 사람은 앉거나(말은 다리를 벌려 걸터앉음) 킥보드는 선다. */
import { makeChibi, animChibi } from './chibi.js';
export const VEH = {
  none: { ic: '🚶', name: '걷기', spd: 5.2 },
  kick: { ic: '🛴', name: '전동 킥보드', spd: 7, seat: .2, stand: 1, sc: 1.15 },
  bike: { ic: '🚲', name: '자전거', spd: 8, seat: .62, pedal: 1, sc: 1.3 },
  carriage: { ic: '🎠', name: '꽃마차', spd: 8, seat: .78, sc: 1.3 },
  horse: { ic: '🐴', name: '말', spd: 11, seat: 1.02, straddle: 1, sc: 1.35 },
  scooter: { ic: '🛵', name: '스쿠터', spd: 12, seat: .55, sc: 1.3 },
  car: { ic: '🏎️', name: '슈퍼카', spd: 18, seat: .12, sc: 1.2 },
  skate: { ic: '🛹', name: '스케이트보드', spd: 6.5, seat: .2, stand: 1, balance: 1, sc: 1.15 },
  camel: { ic: '🐪', name: '낙타', spd: 9, seat: 1.28, straddle: 1, sc: 1.15 },
  cart: { ic: '🛺', name: '골프 카트', spd: 9.5, seat: .52, sc: 1.3 },
  hover: { ic: '🛸', name: '호버보드', spd: 10, seat: .5, stand: 1, balance: 1, sc: 1.2 },
  dino: { ic: '🦖', name: '아기 공룡', spd: 11.5, seat: 1.08, straddle: 1, sc: 1.3 },
  unicorn: { ic: '🦄', name: '유니콘', spd: 13, seat: 1.02, straddle: 1, sc: 1.35 },
  jeep: { ic: '🚙', name: '지프', spd: 14, seat: .5, sc: 1.2 },
  moto: { ic: '🏍️', name: '오토바이', spd: 16, seat: .6, sc: 1.3 },
  roller: { ic: '⛸️', name: '롤러스케이트', spd: 7.5, seat: .13, stand: 1, balance: 1, sc: 1.1, grp: 0 },
  unicycle: { ic: '🎪', name: '외발 자전거', spd: 7.2, seat: .5, pedal: 1, out: 1, lb: -.45, sc: 1.2, grp: 0 },
  trike: { ic: '🚲', name: '세발 자전거', spd: 6.5, seat: .2, pedal: 1, sc: 1.2, grp: 0 },
  ewheel: { ic: '⚡', name: '전동 휠', spd: 8.5, seat: .4, stand: 1, balance: 1, sc: 1.2, grp: 0 },
  patrol: { ic: '🏍️', name: '순찰 바이크', spd: 15, seat: .6, sc: 1.3, grp: 0 },
  firetruck: { ic: '🚒', name: '빨간 꼬마 트럭', spd: 11, seat: .45, sc: 1.2, grp: 0 },
  tractor: { ic: '🚜', name: '트랙터', spd: 8.5, seat: .62, sc: 1.1, grp: 0 },
  train: { ic: '🚂', name: '꼬마 기차', spd: 12.5, seat: .5, sc: 1.1, grp: 0 },
  elephant: { ic: '🐘', name: '코끼리', spd: 8.2, seat: 1.8, straddle: 1, sp: .75, sc: 1.1, grp: 1 },
  giraffe: { ic: '🦒', name: '기린', spd: 12.5, seat: 1.95, straddle: 1, sp: .5, sc: .85, grp: 1 },
  ostrich: { ic: '🪶', name: '타조', spd: 14.5, seat: 1.55, straddle: 1, sp: .6, sc: .95, grp: 1 },
  turtle: { ic: '🐢', name: '거북이', spd: 6, seat: .6, straddle: 1, sp: .9, sc: 1.15, grp: 1 },
  panda: { ic: '🐼', name: '판다', spd: 8, seat: 1.12, straddle: 1, sp: .7, sc: 1.2, grp: 1 },
  lion: { ic: '🦁', name: '사자', spd: 15, seat: 1.12, straddle: 1, sp: .55, sc: 1.25, grp: 1 },
  pig: { ic: '🐷', name: '돼지', spd: 7.8, seat: 1.05, straddle: 1, sp: .7, sc: 1.25, grp: 1 },
  snail: { ic: '🐌', name: '거대 달팽이', spd: 6, seat: .1, sc: 1.2, grp: 1 },
  balloon: { ic: '🎈', name: '열기구', spd: 8.5, seat: .17, stand: 1, sc: .9, grp: 2 },
  broom: { ic: '🧹', name: '빗자루', spd: 12.5, seat: .1, straddle: 1, sp: .35, sc: 1.1, grp: 2 },
  carpet: { ic: '🧞', name: '마법 양탄자', spd: 11, seat: .05, sc: 1.1, grp: 2 },
  piggy: { ic: '🧍', name: '목마 (목말)', spd: 6, seat: 1.22, straddle: 1, who: 'shoulder', sc: 1, grp: 3 },
  backride: { ic: '🎒', name: '업기', spd: 6.5, seat: .3, who: 'back', sc: 1, grp: 3 },
  sedan: { ic: '🏮', name: '가마', spd: 7, seat: .66, who: 'sedan', sc: 1, grp: 3 },
  duckboat: { ic: '🦆', name: '오리 보트', spd: 9.5, seat: .9, sc: 1.2, grp: 2 },
  royal: { ic: '👑', name: '임금님 어가 행렬', spd: 6.5, seat: 1.62, who: 'royal', sc: 1, grp: 4, hi: '👑 임금님 납시오~! 열두 사람이 모시는 어가 행렬이에요' },
};
for (const k of ['horse', 'camel', 'dino', 'unicorn']) VEH[k].grp = 1; for (const k of ['carriage', 'hover']) VEH[k].grp = 2;
export const GROUPS = ['🛞 바퀴 달린 것', '🐾 동물', '☁️ 하늘 · 재미', '🧑 사람', '👑 임금님'];
export const RIDES = Object.keys(VEH);

export function makeVehicle(T, k, col = '#d6402a') {
  const out = new T.Group(), g = new T.Group(); g.scale.setScalar(VEH[k].sc || 1); out.add(g); const L = {}, M = c => L[c] || (L[c] = new T.MeshLambertMaterial({ color: c }));
  const add = (geo, c, x, y, z, par = g) => { const m = new T.Mesh(geo, typeof c === 'string' ? M(c) : c); m.position.set(x, y, z); m.castShadow = true; par.add(m); return m; };
  const wheels = [], legs = [], tails = []; let hov = null, glow = null, hovY = .45; const hooks = [];
  const wheel = (r, w, x, y, z, rim = '#d8dde2') => { const p = new T.Group(); p.position.set(x, y, z); g.add(p); const t = add(new T.CylinderGeometry(r, r, w, 20), '#222', 0, 0, 0, p); t.rotation.z = Math.PI / 2;
    const h = add(new T.CylinderGeometry(r * .55, r * .55, w + .02, 12), rim, 0, 0, 0, p); h.rotation.z = Math.PI / 2; add(new T.BoxGeometry(w + .04, r * 1.1, .05), '#555', 0, 0, 0, p); wheels.push({ p, r }); return p; };
  const thinWheel = (r, x, y, z) => { const p = new T.Group(); p.position.set(x, y, z); g.add(p); const t = add(new T.TorusGeometry(r, .035, 8, 28), '#222', 0, 0, 0, p); t.rotation.y = Math.PI / 2;
    for (let i = 0; i < 4; i++) { const s = add(new T.CylinderGeometry(.01, .01, r * 2, 4), '#c0c6cc', 0, 0, 0, p); s.rotation.x = i * Math.PI / 4; } wheels.push({ p, r }); return p; };
  function horse(par, coat = '#8a5a32', mane = '#2a1a12', ox = 0, oz = 0) {   // 몸통 · 목 · 머리 · 갈기 · 꼬리 · 다리 넷(무릎 없는 단순형)
    const h = new T.Group(); h.position.set(ox, 0, oz); par.add(h);
    const body = add(new T.CapsuleGeometry(.34, .9, 6, 14), coat, 0, 1.05, 0, h); body.rotation.x = Math.PI / 2;
    const neck = add(new T.CapsuleGeometry(.17, .5, 4, 10), coat, 0, 1.45, .62, h); neck.rotation.x = .6;
    const head = add(new T.CapsuleGeometry(.14, .38, 4, 10), coat, 0, 1.72, .9, h); head.rotation.x = 1.25;
    add(new T.BoxGeometry(.06, .5, .34), mane, 0, 1.6, .5, h).rotation.x = .6; for (const s of [-1, 1]) { add(new T.ConeGeometry(.05, .14, 6), coat, s * .07, 1.92, .82, h); add(new T.SphereGeometry(.035, 8, 6), '#111', s * .11, 1.78, .98, h); }
    add(new T.SphereGeometry(.07, 8, 6), '#3a2a22', 0, 1.6, 1.1, h);   // 코
    const tail = add(new T.CapsuleGeometry(.06, .5, 4, 8), mane, 0, 1.0, -.78, h); tail.rotation.x = -.5;
    for (const [x, z] of [[-.17, .42], [.17, .42], [-.17, -.42], [.17, -.42]]) { const p = new T.Group(); p.position.set(x, .95, z); h.add(p); add(new T.CylinderGeometry(.065, .05, .9, 8), coat, 0, -.45, 0, p); add(new T.CylinderGeometry(.07, .07, .1, 8), '#2a1a12', 0, -.92, 0, p); legs.push(p); }
    return h; }
  const leg = (x, y, z, len, r, c, foot, par = g) => { const p = new T.Group(); p.position.set(x, y, z); par.add(p); add(new T.CylinderGeometry(r, r * .85, len, 10), c, 0, -len / 2, 0, p); if (foot) add(new T.CylinderGeometry(r * 1.08, r * 1.08, r * .7, 10), foot, 0, -len + r * .35, 0, p); legs.push(p); return p; };
  const eyes = (x, y, z, r) => { for (const s of [-1, 1]) { add(new T.SphereGeometry(r, 10, 8), '#161616', s * x, y, z); add(new T.SphereGeometry(r * .35, 6, 6), '#fff', s * x + r * .25, y + r * .4, z + r * .65); } };
  function motoBody(c) { wheel(.36, .17, 0, .36, .78, '#c0c6cc'); wheel(.36, .19, 0, .36, -.78, '#c0c6cc');
    add(new T.BoxGeometry(.3, .26, .7), '#3a3f46', 0, .5, .1); add(new T.BoxGeometry(.2, .1, 1.0), '#555', 0, .62, -.2);
    const tank = add(new T.CapsuleGeometry(.17, .35, 6, 12), c, 0, .86, .32); tank.rotation.x = Math.PI / 2; add(new T.BoxGeometry(.26, .12, .62), '#222', 0, .84, -.18);
    const tailc = add(new T.BoxGeometry(.22, .1, .35), c, 0, .86, -.62); tailc.rotation.x = -.25; add(new T.BoxGeometry(.04, .3, .5), c, 0, .6, -.78).rotation.x = .1;
    for (const s of [-1, 1]) { add(new T.CylinderGeometry(.025, .025, .78, 6), '#c0c6cc', s * .09, .72, .74).rotation.x = -.3; add(new T.CylinderGeometry(.05, .045, .7, 8), '#c0c6cc', s * .2, .44, -.5).rotation.x = Math.PI / 2 - .1; }
    const hb = add(new T.CylinderGeometry(.022, .022, .7, 6), '#222', 0, 1.08, .6); hb.rotation.z = Math.PI / 2; add(new T.SphereGeometry(.11, 10, 8), new T.MeshBasicMaterial({ color: '#fff6c8' }), 0, .98, .86); add(new T.BoxGeometry(.5, .03, .6), c, 0, .75, .76).rotation.x = .2;
    add(new T.BoxGeometry(.18, .06, .04), new T.MeshBasicMaterial({ color: '#ff3020' }), 0, .84, -.84); }
  if (k === 'horse') { horse(g); add(new T.BoxGeometry(.5, .1, .55), '#6a2a22', 0, 1.38, -.02); add(new T.BoxGeometry(.56, .04, .3), '#c9a46a', 0, 1.34, -.02); }
  else if (k === 'carriage') { horse(g, '#f4efe6', '#d8c8a8', 0, 1.35);
    for (const s of [-1, 1]) { add(new T.CylinderGeometry(.03, .03, 1.5, 6), '#8a5a2b', s * .32, .95, .75).rotation.x = Math.PI / 2; thinWheel(.5, s * .62, .5, -.05); }
    add(new T.BoxGeometry(1.0, .12, 1.1), '#f4efe6', 0, .62, -.05); for (const s of [-1, 1]) add(new T.BoxGeometry(.06, .35, 1.1), '#e0a0b8', s * .5, .82, -.05); add(new T.BoxGeometry(1.0, .55, .08), '#e0a0b8', 0, .95, -.58);
    const roof = add(new T.SphereGeometry(.68, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#f6d0dc', 0, 2.0, -.15); roof.scale.y = .45; for (const [x, z] of [[-.45, .3], [.45, .3], [-.45, -.55], [.45, -.55]]) add(new T.CylinderGeometry(.025, .025, 1.35, 6), '#d8b050', x, 1.35, z);
    for (const [c, x] of [['#ff7a9a', -.3], ['#ffc23d', 0], ['#b07ae0', .3]]) add(new T.SphereGeometry(.08, 8, 6), c, x, 2.15, .2); }
  else if (k === 'car') { const body = add(new T.BoxGeometry(1.5, .42, 3.1), col, 0, .45, 0); const nose = add(new T.BoxGeometry(1.48, .2, .9), col, 0, .58, 1.05); nose.rotation.x = .18;
    add(new T.BoxGeometry(1.2, .3, .9), new T.MeshLambertMaterial({ color: '#2a3a4a', transparent: true, opacity: .7 }), 0, .8, .45).rotation.x = -.5;   // 앞 유리(지붕 없는 오픈카)
    add(new T.BoxGeometry(1.4, .08, .3), '#222', 0, .98, -1.45); for (const s of [-1, 1]) add(new T.BoxGeometry(.06, .3, .06), '#222', s * .5, .8, -1.4);   // 날개
    for (const s of [-1, 1]) { add(new T.SphereGeometry(.1, 10, 8), new T.MeshBasicMaterial({ color: '#fff6c8' }), s * .55, .55, 1.56); add(new T.BoxGeometry(.25, .08, .04), new T.MeshBasicMaterial({ color: '#ff3020' }), s * .52, .55, -1.56); }
    for (const [x, z] of [[-.78, 1.0], [.78, 1.0], [-.78, -1.0], [.78, -1.0]]) wheel(.34, .26, x, .34, z); body.userData.bob = 1; }
  else if (k === 'bike') { for (const z of [-.55, .55]) thinWheel(.36, 0, .36, z); const fr = '#2e6fe0';
    add(new T.CylinderGeometry(.03, .03, .8, 6), fr, 0, .62, 0).rotation.x = Math.PI / 2; add(new T.CylinderGeometry(.03, .03, .55, 6), fr, 0, .55, -.25).rotation.x = .5; add(new T.CylinderGeometry(.03, .03, .6, 6), fr, 0, .62, .45).rotation.x = -.35;
    add(new T.BoxGeometry(.18, .05, .28), '#222', 0, .78, -.3); const hb = add(new T.CylinderGeometry(.02, .02, .6, 6), '#222', 0, .95, .5); hb.rotation.z = Math.PI / 2; add(new T.CylinderGeometry(.06, .06, .06, 10), '#c0c6cc', 0, .36, 0).rotation.z = Math.PI / 2; }
  else if (k === 'kick') { add(new T.BoxGeometry(.3, .06, 1.0), '#2a2a2a', 0, .14, 0); wheel(.1, .06, 0, .1, .48, '#9ad06a'); wheel(.1, .06, 0, .1, -.48, '#9ad06a');
    const st = add(new T.CylinderGeometry(.03, .03, 1.05, 8), '#9ad06a', 0, .65, .5); st.rotation.x = -.12; const hb = add(new T.CylinderGeometry(.025, .025, .5, 6), '#222', 0, 1.17, .56); hb.rotation.z = Math.PI / 2; }
  else if (k === 'scooter') { wheel(.26, .14, 0, .26, .62, '#c0c6cc'); wheel(.26, .14, 0, .26, -.6, '#c0c6cc'); const c = '#3ab0a0';
    add(new T.BoxGeometry(.42, .14, .9), c, 0, .34, 0); const back = add(new T.CapsuleGeometry(.24, .4, 6, 12), c, 0, .52, -.42); back.rotation.x = Math.PI / 2; add(new T.BoxGeometry(.36, .08, .55), '#3a2a22', 0, .62, -.35);
    const col2 = add(new T.BoxGeometry(.36, .8, .14), c, 0, .7, .55); col2.rotation.x = -.25; const hb = add(new T.CylinderGeometry(.025, .025, .62, 6), '#222', 0, 1.12, .48); hb.rotation.z = Math.PI / 2; add(new T.SphereGeometry(.09, 10, 8), new T.MeshBasicMaterial({ color: '#fff6c8' }), 0, .98, .66); }
  else if (k === 'unicorn') { const h = horse(g, '#fbf4ff', '#e87ac4'); const horn = add(new T.ConeGeometry(.055, .42, 10), '#f4c94a', 0, 2.1, .98, h); horn.rotation.x = .35;
    add(new T.BoxGeometry(.5, .1, .55), '#7a5ad0', 0, 1.38, -.02); add(new T.BoxGeometry(.56, .04, .3), '#f4c94a', 0, 1.34, -.02);
    for (const [c, y, z] of [['#ff8aa8', 1.2, -.9], ['#7ad0f0', 1.05, -.98], ['#b48af0', .9, -1.0]]) add(new T.CapsuleGeometry(.05, .3, 4, 8), c, 0, y, z, h).rotation.x = -.35;
    for (const s of [-1, 1]) add(new T.SphereGeometry(.05, 8, 6), '#ff8aa8', s * .2, 1.78, .76, h);
    for (const [c, y] of [['#7ad0f0', 1.64], ['#ffd86a', 1.5], ['#ff8aa8', 1.38]]) add(new T.SphereGeometry(.07, 8, 6), c, 0, y, .5, h); }
  else if (k === 'camel') { const tan = '#cfa862', dk = '#a8803f', rug = '#b8343a';
    const body = add(new T.CapsuleGeometry(.4, .85, 6, 14), tan, 0, 1.38, 0); body.rotation.x = Math.PI / 2;
    for (const z of [.62, -.58]) { const hp = add(new T.SphereGeometry(.36, 14, 10), dk, 0, 1.86, z); hp.scale.set(.85, 1.05, 1); }
    const neck = add(new T.CapsuleGeometry(.16, .75, 4, 10), tan, 0, 1.95, 1.0); neck.rotation.x = .75;
    const head = add(new T.CapsuleGeometry(.14, .3, 4, 10), tan, 0, 2.38, 1.4); head.rotation.x = 1.35; add(new T.SphereGeometry(.1, 8, 6), dk, 0, 2.3, 1.7);
    for (const s of [-1, 1]) { add(new T.SphereGeometry(.035, 8, 6), '#111', s * .11, 2.46, 1.52); add(new T.ConeGeometry(.04, .1, 6), dk, s * .09, 2.52, 1.3); }
    add(new T.CapsuleGeometry(.05, .5, 4, 8), dk, 0, 1.25, -1.05).rotation.x = -.15;
    add(new T.BoxGeometry(.9, .06, .8), rug, 0, 1.76, 0); add(new T.BoxGeometry(.92, .02, .12), '#f2c94a', 0, 1.8, .3); add(new T.BoxGeometry(.92, .02, .12), '#f2c94a', 0, 1.8, -.3);
    for (const [x, z] of [[-.22, .5], [.22, .5], [-.22, -.5], [.22, -.5]]) { const p = new T.Group(); p.position.set(x, 1.2, z); g.add(p); add(new T.CylinderGeometry(.08, .06, 1.2, 8), tan, 0, -.6, 0, p); add(new T.CylinderGeometry(.11, .11, .12, 8), dk, 0, -1.16, 0, p); legs.push(p); } }
  else if (k === 'dino') { const gr = '#5fbf4a', dk = '#3d9a35', or = '#f09a3a', cr = '#f3eab0';
    const body = add(new T.CapsuleGeometry(.48, .8, 6, 14), gr, 0, 1.0, 0); body.rotation.x = Math.PI / 2; const belly = add(new T.CapsuleGeometry(.38, .7, 6, 12), cr, 0, .86, 0); belly.rotation.x = Math.PI / 2;
    add(new T.CapsuleGeometry(.26, .35, 4, 10), gr, 0, 1.38, .82).rotation.x = .75;
    add(new T.SphereGeometry(.34, 14, 10), gr, 0, 1.72, 1.12); add(new T.BoxGeometry(.4, .24, .42), gr, 0, 1.62, 1.42); add(new T.BoxGeometry(.38, .06, .36), cr, 0, 1.49, 1.4);
    for (const s of [-1, 1]) { add(new T.SphereGeometry(.09, 10, 8), '#fff', s * .2, 1.85, 1.24); add(new T.SphereGeometry(.045, 8, 6), '#111', s * .22, 1.85, 1.31); add(new T.SphereGeometry(.03, 6, 6), dk, s * .1, 1.7, 1.63); }
    for (const [r, y, z] of [[.1, 1.7, .62], [.13, 1.8, .38], [.12, 1.55, -.62], [.14, 1.35, -.9], [.1, 1.2, -1.2]]) add(new T.ConeGeometry(r, r * 2.2, 6), or, 0, y, z);
    add(new T.BoxGeometry(.6, .1, .55), '#c8501c', 0, 1.47, -.02);
    for (const [x, y, z] of [[-.36, 1.15, -.2], [.4, 1.25, .35], [-.3, 1.2, .4]]) add(new T.SphereGeometry(.09, 8, 6), dk, x, y, z);
    const tail = new T.Group(); tail.position.set(0, .95, -.78); g.add(tail); tails.push(tail); const t1 = add(new T.ConeGeometry(.34, 1.1, 10), gr, 0, -.1, -.5, tail); t1.rotation.x = -Math.PI / 2 - .2;
    for (const [x, z] of [[-.28, .42], [.28, .42], [-.28, -.42], [.28, -.42]]) { const p = new T.Group(); p.position.set(x, .8, z); g.add(p); add(new T.CylinderGeometry(.14, .12, .8, 8), gr, 0, -.4, 0, p); add(new T.BoxGeometry(.24, .1, .34), dk, 0, -.78, .06, p); for (const s of [-1, 0, 1]) add(new T.SphereGeometry(.035, 6, 6), cr, s * .08, -.78, .23, p); legs.push(p); } }
  else if (k === 'skate') { const deck = add(new T.BoxGeometry(.34, .05, 1.1), col, 0, .14, 0); for (const s of [-1, 1]) { const tl = add(new T.BoxGeometry(.34, .05, .22), col, 0, .18, s * .6); tl.rotation.x = -s * .35; }
    add(new T.BoxGeometry(.3, .012, 1.0), '#1c1c24', 0, .17, 0); for (const z of [-.38, .38]) { add(new T.BoxGeometry(.2, .03, .08), '#9aa4ae', 0, .1, z); for (const s of [-1, 1]) wheel(.065, .06, s * .15, .07, z, '#f4e04a'); } }
  else if (k === 'moto') motoBody(col);
  else if (k === 'jeep') { const c = col, dk = '#2a2f36';
    add(new T.BoxGeometry(1.5, .4, 2.5), c, 0, .6, -.1); add(new T.BoxGeometry(1.4, .3, .95), c, 0, .72, 1.05); add(new T.BoxGeometry(1.46, .08, .06), '#e8e8e8', 0, .88, 1.5); add(new T.BoxGeometry(1.7, .14, .16), dk, 0, .42, 1.58);
    for (const s of [-1, 1]) { add(new T.BoxGeometry(.3, .14, .8), dk, s * .82, .66, .95); add(new T.SphereGeometry(.12, 10, 8), new T.MeshBasicMaterial({ color: '#fff6c8' }), s * .5, .78, 1.54); add(new T.BoxGeometry(.06, .5, .06), dk, s * .72, 1.1, .52); add(new T.BoxGeometry(.06, .85, .06), dk, s * .72, 1.25, -.75); wheel(.4, .3, s * .88, .4, .95, '#c0c6cc'); wheel(.4, .3, s * .88, .4, -.8, '#c0c6cc'); }
    add(new T.BoxGeometry(1.5, .06, .06), dk, 0, 1.68, -.75); add(new T.BoxGeometry(1.5, .05, .05), dk, 0, 1.42, .52);
    add(new T.BoxGeometry(1.2, .34, .08), new T.MeshLambertMaterial({ color: '#2a3a4a', transparent: true, opacity: .55 }), 0, 1.28, .52).rotation.x = -.15;
    add(new T.BoxGeometry(1.2, .1, .16), dk, 0, .98, .86); for (const s of [-1, 1]) add(new T.BoxGeometry(.5, .5, .5), '#6a4a32', s * .36, .66, -.5);
    const sp = add(new T.CylinderGeometry(.34, .34, .2, 16), '#222', 0, .72, -1.46); sp.rotation.x = Math.PI / 2; add(new T.CylinderGeometry(.18, .18, .22, 12), '#c0c6cc', 0, .72, -1.46).rotation.x = Math.PI / 2; }
  else if (k === 'cart') { const c = col, wh = '#f4f1ea';
    add(new T.BoxGeometry(1.2, .22, 2.3), wh, 0, .4, 0); add(new T.BoxGeometry(1.12, .36, .8), c, 0, .66, .85); add(new T.CapsuleGeometry(.12, .9, 4, 8), c, 0, .6, 1.3).rotation.z = Math.PI / 2;
    add(new T.BoxGeometry(1.0, .14, .46), '#e8dfc8', 0, .6, -.15); add(new T.BoxGeometry(1.0, .5, .1), '#e8dfc8', 0, .88, -.42); add(new T.BoxGeometry(1.0, .1, .5), '#7a5a3a', 0, .55, -1.0); add(new T.BoxGeometry(.5, .3, .35), '#3a6a3a', 0, .78, -1.0);
    for (const [x, z] of [[-.55, .6], [.55, .6], [-.55, -.75], [.55, -.75]]) { add(new T.CylinderGeometry(.03, .03, 1.5, 6), '#9aa4ae', x, 1.2, z); wheel(.28, .17, x * 1.04, .28, z, '#e0e4e8'); }
    add(new T.BoxGeometry(1.4, .07, 2.0), wh, 0, 1.96, -.1); add(new T.BoxGeometry(1.44, .03, 2.04), c, 0, 1.92, -.1);
    const sw = add(new T.TorusGeometry(.16, .02, 6, 16), '#222', 0, 1.05, .52); sw.rotation.x = -.8; for (const s of [-1, 1]) add(new T.SphereGeometry(.09, 10, 8), new T.MeshBasicMaterial({ color: '#fff6c8' }), s * .4, .74, 1.27); }
  else if (k === 'hover') { const c = col; hov = new T.Group(); hov.position.y = .45; g.add(hov);
    const deck = add(new T.CapsuleGeometry(.3, .85, 6, 14), c, 0, 0, 0, hov); deck.rotation.x = Math.PI / 2; deck.scale.set(1, 1, .35); add(new T.BoxGeometry(.4, .02, .9), '#1c2030', 0, .07, 0, hov);
    for (const s of [-1, 1]) { const p = add(new T.CylinderGeometry(.2, .2, .08, 16), '#2a3050', 0, -.07, s * .45, hov); add(new T.CylinderGeometry(.14, .14, .09, 16), new T.MeshBasicMaterial({ color: '#5ad8ff' }), 0, -.07, s * .45, hov); }
    glow = add(new T.CircleGeometry(.65, 24), new T.MeshBasicMaterial({ color: '#5ad8ff', transparent: true, opacity: .28, depthWrite: false }), 0, .03, 0); glow.rotation.x = -Math.PI / 2; glow.castShadow = false; }
  else if (k === 'roller') { for (const s of [-1, 1]) { const x = s * .12; add(new T.BoxGeometry(.13, .035, .42), col, x, .115, 0); add(new T.BoxGeometry(.12, .12, .2), '#f4f1ea', x, .2, -.08).scale.y = .8; add(new T.SphereGeometry(.05, 8, 6), '#f06a8a', x, .13, .23);
      for (const z of [-.15, -.05, .05, .15]) wheel(.045, .035, x, .045, z, '#f4e04a'); } }
  else if (k === 'unicycle') { const c = col, wp = thinWheel(.42, 0, .42, 0);
    for (const s of [-1, 1]) { add(new T.CylinderGeometry(.025, .025, .13, 6), '#9aa4ae', s * .09, 0, 0, wp).rotation.z = Math.PI / 2; const cr = add(new T.BoxGeometry(.03, .03, .26), '#9aa4ae', s * .15, 0, s * .12, wp); add(new T.BoxGeometry(.1, .03, .08), '#222', s * .17, 0, s * .24, wp); void cr; }
    for (const s of [-1, 1]) add(new T.CylinderGeometry(.03, .03, .55, 6), c, s * .1, .68, 0); add(new T.BoxGeometry(.28, .04, .06), c, 0, .96, 0).rotation.x = 0;
    add(new T.CylinderGeometry(.035, .035, .1, 6), '#9aa4ae', 0, .98, 0); const sd = add(new T.CapsuleGeometry(.08, .2, 4, 10), '#2a2a32', 0, 1.04, -.02); sd.rotation.x = Math.PI / 2; sd.scale.set(1.4, 1, .6); }
  else if (k === 'trike') { const c = '#f0b020', fr = '#e0402a'; thinWheel(.27, 0, .27, .5); for (const s of [-1, 1]) { wheel(.16, .08, s * .3, .16, -.38, '#c0c6cc'); add(new T.CylinderGeometry(.025, .025, .38, 6), '#9aa4ae', s * .09, .42, .5).rotation.x = .0; add(new T.BoxGeometry(.04, .04, .12), '#222', s * .12, .22, .5); }
    add(new T.CylinderGeometry(.03, .03, .86, 6), fr, 0, .38, .1).rotation.x = Math.PI / 2 + .25; add(new T.CylinderGeometry(.025, .025, .6, 6), '#9aa4ae', 0, .22, -.38).rotation.z = Math.PI / 2; add(new T.BoxGeometry(.5, .05, .4), c, 0, .45, -.4);
    add(new T.BoxGeometry(.22, .06, .3), '#2a2a32', 0, .56, -.18); const hb = add(new T.CylinderGeometry(.02, .02, .5, 6), '#2a2a32', 0, .72, .5); hb.rotation.z = Math.PI / 2; for (const s of [-1, 1]) { add(new T.SphereGeometry(.04, 8, 6), '#e0402a', s * .26, .72, .5); for (const [i, cc] of ['#ff7a9a', '#7ad0f0', '#ffd86a'].entries()) add(new T.CylinderGeometry(.006, .006, .22, 4), cc, s * (.27 + i * .006), .6, .5 + i * .008); }
    add(new T.SphereGeometry(.05, 8, 6), '#f4e04a', .18, .76, .46); }
  else if (k === 'ewheel') { const c = col; wheel(.31, .16, 0, .31, 0, '#4a4f58'); for (const s of [-1, 1]) { const sh = add(new T.CylinderGeometry(.32, .32, .1, 22), c, s * .15, .31, 0); sh.rotation.z = Math.PI / 2; const rg = add(new T.CylinderGeometry(.2, .2, .02, 18), new T.MeshBasicMaterial({ color: '#5ad8ff' }), s * .21, .31, 0); rg.rotation.z = Math.PI / 2;
      add(new T.BoxGeometry(.13, .05, .32), '#2a2f38', s * .22, .4, 0); add(new T.BoxGeometry(.13, .05, .04), '#9aa4ae', s * .22, .44, .15); add(new T.BoxGeometry(.13, .05, .04), '#9aa4ae', s * .22, .44, -.15); }
    add(new T.BoxGeometry(.1, .04, .5), '#e8e8e8', 0, .63, 0); }
  else if (k === 'patrol') { motoBody('#f4f6f8'); const blue = '#2a5ab0';
    add(new T.BoxGeometry(.2, .05, 1.0), blue, 0, .64, -.2); for (const s of [-1, 1]) { add(new T.BoxGeometry(.26, .3, .6), '#f4f6f8', s * .32, .62, -.55); add(new T.BoxGeometry(.28, .06, .62), blue, s * .32, .74, -.55); }
    add(new T.BoxGeometry(.4, .3, .04), new T.MeshLambertMaterial({ color: '#2a3a4a', transparent: true, opacity: .55 }), 0, 1.22, .72).rotation.x = -.35;
    const lb = add(new T.BoxGeometry(.5, .06, .12), '#2a2f36', 0, 1.0, -.86); for (const [s, cc] of [[-1, '#ff8a20'], [1, '#ffb020']]) add(new T.SphereGeometry(.07, 8, 6), new T.MeshBasicMaterial({ color: cc }), s * .17, 1.05, -.86); void lb; }
  else if (k === 'firetruck') { const red = '#d83a2e', dk = '#2a2f36', yl = '#f4c430';
    add(new T.BoxGeometry(1.3, .3, 2.7), red, 0, .5, 0); add(new T.BoxGeometry(1.2, .42, .85), red, 0, .78, 1.0); add(new T.BoxGeometry(1.24, .08, .9), '#f4f1ea', 0, 1.0, 1.0); add(new T.BoxGeometry(1.36, .1, .22), '#d8dde2', 0, .42, 1.46);
    add(new T.BoxGeometry(1.2, .55, 1.0), red, 0, .9, -.95); add(new T.BoxGeometry(1.22, .08, 1.02), '#f4f1ea', 0, 1.2, -.95); add(new T.BoxGeometry(1.0, .24, .06), '#b02a20', 0, .92, -1.46);
    for (const s of [-1, 1]) { add(new T.BoxGeometry(.04, .14, 1.4), yl, s * .612, .55, 0); add(new T.SphereGeometry(.11, 10, 8), new T.MeshBasicMaterial({ color: '#fff6c8' }), s * .45, .8, 1.44); add(new T.BoxGeometry(.06, .5, .06), dk, s * .56, 1.08, .5); add(new T.BoxGeometry(.06, .06, 1.0), '#9aa4ae', s * .28, 1.3, -.95); add(new T.BoxGeometry(.06, .06, 1.0), '#9aa4ae', s * -.28, 1.3, -.95);
      wheel(.32, .24, s * .72, .32, .95, '#c0c6cc'); wheel(.32, .24, s * .72, .32, -.95, '#c0c6cc'); add(new T.SphereGeometry(.09, 8, 6), new T.MeshBasicMaterial({ color: s > 0 ? '#ff8a20' : '#ffb020' }), s * .3, 1.08, 1.0); }
    for (let i = 0; i < 6; i++) add(new T.BoxGeometry(.56, .04, .04), '#9aa4ae', 0, 1.3, -1.35 + i * .17);
    add(new T.BoxGeometry(1.2, .3, .08), new T.MeshLambertMaterial({ color: '#2a3a4a', transparent: true, opacity: .55 }), 0, 1.14, .52).rotation.x = -.2; add(new T.BoxGeometry(1.2, .06, .06), dk, 0, 1.3, .5);
    const rl = add(new T.CylinderGeometry(.26, .26, .3, 14), yl, 0, 1.0, -1.5); rl.rotation.z = Math.PI / 2; add(new T.CylinderGeometry(.1, .1, .32, 10), '#f4f1ea', 0, 1.0, -1.5).rotation.z = Math.PI / 2; add(new T.SphereGeometry(.07, 8, 6), '#e8b840', 0, .98, 1.28); add(new T.BoxGeometry(.5, .04, .5), '#3a2a22', 0, .72, -.25); add(new T.BoxGeometry(.5, .3, .06), '#3a2a22', 0, .85, -.5); }
  else if (k === 'tractor') { const c = col, yl = '#f4c430', dk = '#2a2f36';
    add(new T.BoxGeometry(.8, .6, 1.25), c, 0, .85, 1.0); add(new T.BoxGeometry(.7, .4, .06), dk, 0, .8, 1.64); for (const i of [-1, 0, 1]) add(new T.BoxGeometry(.5, .04, .02), '#9aa4ae', 0, .8 + i * .1, 1.68);
    add(new T.BoxGeometry(.9, .12, 1.3), dk, 0, .45, .6); add(new T.BoxGeometry(1.0, .1, 1.3), yl, 0, .66, -.05); add(new T.CylinderGeometry(.05, .05, .6, 8), dk, .22, 1.45, 1.35); add(new T.CylinderGeometry(.08, .05, .06, 8), dk, .22, 1.78, 1.35);
    for (const s of [-1, 1]) { wheel(.58, .3, s * .85, .58, -.1, '#f4c430'); wheel(.32, .2, s * .52, .32, 1.35, '#f4c430'); add(new T.BoxGeometry(.34, .06, 1.1), c, s * .85, 1.2, -.1).rotation.x = 0; add(new T.SphereGeometry(.1, 8, 6), new T.MeshBasicMaterial({ color: '#fff6c8' }), s * .28, .95, 1.66); }
    add(new T.BoxGeometry(.42, .08, .4), dk, 0, .72, -.2); add(new T.BoxGeometry(.42, .34, .08), dk, 0, .9, -.42); const sw = add(new T.TorusGeometry(.16, .025, 6, 16), dk, 0, 1.15, .4); sw.rotation.x = -.9; add(new T.CylinderGeometry(.025, .025, .5, 6), dk, 0, .95, .4).rotation.x = -.5; }
  else if (k === 'train') { const c = col, dk = '#2a2f36', gold = '#e8b840';
    const bl = add(new T.CylinderGeometry(.5, .5, 1.5, 18), c, 0, .9, 1.0); bl.rotation.x = Math.PI / 2; add(new T.CylinderGeometry(.52, .52, .08, 18), gold, 0, .9, 1.74).rotation.x = Math.PI / 2; add(new T.CylinderGeometry(.46, .46, .06, 18), dk, 0, .9, 1.78).rotation.x = Math.PI / 2;
    for (const z of [.6, 1.3]) { const bd = add(new T.CylinderGeometry(.51, .51, .06, 18), gold, 0, .9, z); bd.rotation.x = Math.PI / 2; }
    add(new T.CylinderGeometry(.12, .16, .5, 12), dk, 0, 1.5, 1.5); add(new T.CylinderGeometry(.2, .12, .12, 12), dk, 0, 1.8, 1.5); add(new T.SphereGeometry(.18, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), gold, 0, 1.45, .95); add(new T.SphereGeometry(.12, 10, 8), new T.MeshBasicMaterial({ color: '#fff6c8' }), 0, .9, 1.84);
    add(new T.BoxGeometry(1.1, .1, 2.8), dk, 0, .42, .4); const cw = add(new T.BoxGeometry(.7, .4, .5), '#f4f1ea', 0, .3, 2.1); cw.rotation.x = .0; add(new T.BoxGeometry(.8, .06, .3), dk, 0, .24, 2.05);
    for (const s of [-1, 1]) { add(new T.BoxGeometry(.08, .55, 1.0), c, s * .55, .75, -.35); add(new T.BoxGeometry(.1, .08, 2.6), gold, s * .62, .5, .4); add(new T.BoxGeometry(.06, .06, 1.8), '#9aa4ae', s * .72, .38, .6); wheel(.38, .1, s * .6, .38, .0, '#c0c6cc'); wheel(.38, .1, s * .6, .38, -.1 + .95, '#c0c6cc'); wheel(.26, .1, s * .6, .26, 1.6, '#c0c6cc'); add(new T.BoxGeometry(.06, .06, 1.0), '#c0c6cc', s * .66, .38, .45); add(new T.BoxGeometry(.06, 1.2, .06), dk, s * .5, 1.35, -.5); add(new T.BoxGeometry(.06, 1.2, .06), dk, s * .5, 1.35, .45); }
    add(new T.BoxGeometry(1.3, .08, 1.3), c, 0, 2.0, -.02); add(new T.BoxGeometry(1.1, .06, 1.1), gold, 0, 2.06, -.02); add(new T.BoxGeometry(1.0, .06, .06), dk, 0, 1.0, .6); add(new T.BoxGeometry(.5, .08, .5), '#6a4a32', 0, .78, -.2); add(new T.BoxGeometry(1.1, .55, .06), c, 0, .75, -.55);
    for (const [i, z] of [[0, 1.1], [1, 1.55]]) { const pf = add(new T.SphereGeometry(.14 + i * .04, 8, 6), '#e8e8ee', 0, 2.1 + i * .22, z); pf.userData.puff = i; hooks.push((t, sp) => { const u = (t * 1.4 + i * .5) % 1; pf.position.y = 2.05 + u * .5; pf.scale.setScalar(.6 + u * .7); }); } }
  else if (k === 'elephant') { const gr = '#9aa3ad', dk = '#7d868f', pk = '#e8b0b8';
    const body = add(new T.CapsuleGeometry(.62, 1.0, 8, 16), gr, 0, 1.55, 0); body.rotation.x = Math.PI / 2; body.scale.set(1, 1, .92);
    for (const [x, z] of [[-.38, .6], [.38, .6], [-.38, -.6], [.38, -.6]]) leg(x, 1.25, z, 1.25, .25, gr, '#e8e0d0');
    add(new T.SphereGeometry(.46, 14, 10), gr, 0, 1.85, 1.3); for (const [y, z, rx, r] of [[1.52, 1.78, -.3, .17], [1.15, 1.9, -.12, .15], [.82, 1.97, .05, .13]]) add(new T.CapsuleGeometry(r, .4, 6, 10), gr, 0, y, z).rotation.x = rx; add(new T.SphereGeometry(.13, 8, 6), dk, 0, .6, 2.03);
    for (const s of [-1, 1]) { const ea = add(new T.SphereGeometry(.46, 12, 10), dk, s * .5, 1.9, 1.05); ea.scale.set(.12, 1, .85); const ei = add(new T.SphereGeometry(.4, 12, 10), pk, s * .45, 1.88, 1.08); ei.scale.set(.1, .9, .75);
      const tk = add(new T.ConeGeometry(.06, .55, 8), '#f4efe0', s * .22, 1.45, 1.78); tk.rotation.x = 1.15; }
    eyes(.22, 2.0, 1.66, .045); const tail = new T.Group(); tail.position.set(0, 1.85, -1.0); g.add(tail); tails.push(tail); add(new T.CapsuleGeometry(.04, .6, 4, 8), dk, 0, -.35, -.04, tail); add(new T.SphereGeometry(.07, 8, 6), '#4a4f58', 0, -.72, -.04, tail);
    add(new T.BoxGeometry(1.0, .07, 1.0), '#b8343a', 0, 2.19, 0); add(new T.BoxGeometry(1.04, .04, .14), '#f2c94a', 0, 2.22, .35); add(new T.BoxGeometry(1.04, .04, .14), '#f2c94a', 0, 2.22, -.35); }
  else if (k === 'giraffe') { const tn = '#e8b84a', sp = '#a8641c', dk = '#5a3a1a';
    const body = add(new T.CapsuleGeometry(.42, .9, 8, 14), tn, 0, 1.9, 0); body.rotation.x = Math.PI / 2; body.rotation.z = .0;
    for (const [x, z] of [[-.2, .55], [.2, .55], [-.2, -.55], [.2, -.55]]) leg(x, 1.7, z, 1.7, .1, tn, dk);
    const neck = add(new T.CapsuleGeometry(.17, 1.5, 6, 12), tn, 0, 2.99, 1.06); neck.rotation.x = .4; add(new T.BoxGeometry(.05, 1.7, .08), dk, 0, 3.0, .78).rotation.x = .4;
    const head = add(new T.CapsuleGeometry(.15, .3, 6, 10), tn, 0, 3.98, 1.62); head.rotation.x = 1.25; add(new T.SphereGeometry(.12, 8, 6), '#d8a050', 0, 3.9, 1.95);
    for (const s of [-1, 1]) { add(new T.CylinderGeometry(.025, .025, .22, 6), tn, s * .08, 4.2, 1.5); add(new T.SphereGeometry(.05, 8, 6), dk, s * .08, 4.33, 1.5); const er = add(new T.SphereGeometry(.07, 8, 6), tn, s * .2, 4.08, 1.52); er.scale.set(1.2, .5, .8); }
    eyes(.12, 4.04, 1.72, .04);
    for (const [s, y, z, r] of [[1, 1.95, .3, .13], [-1, 2.05, -.15, .15], [1, 1.75, -.35, .12], [-1, 1.8, .45, .12], [1, 2.15, -.1, .11], [-1, 1.6, -.1, .1], [1, 2.45, .78, .1], [-1, 2.8, .95, .09], [1, 3.2, 1.15, .08], [-1, 3.55, 1.28, .07]]) { const o = add(new T.SphereGeometry(r, 8, 6), sp, s * (y > 2.3 ? .17 : .41), y, z); o.scale.set(.35, 1, 1.1); }
    const tail = new T.Group(); tail.position.set(0, 2.2, -.95); g.add(tail); tails.push(tail); add(new T.CapsuleGeometry(.03, .9, 4, 8), tn, 0, -.45, -.1, tail).rotation.x = .2; add(new T.SphereGeometry(.07, 8, 6), dk, 0, -.95, -.2, tail);
    add(new T.BoxGeometry(.8, .06, .8), '#3a7ad0', 0, 2.34, 0); add(new T.BoxGeometry(.84, .03, .12), '#f2c94a', 0, 2.37, .25); }
  else if (k === 'ostrich') { const bk = '#2a2a32', pn = '#e8b0a0', og = '#f09a3a';
    const body = add(new T.SphereGeometry(.5, 16, 12), bk, 0, 1.5, 0); body.scale.set(.85, .9, 1.3); for (const s of [-1, 1]) { const w = add(new T.SphereGeometry(.34, 10, 8), '#f4f1ea', s * .4, 1.5, -.05); w.scale.set(.25, .8, 1.1); }
    for (let i = -2; i <= 2; i++) { const f = add(new T.SphereGeometry(.18, 8, 6), '#f4f1ea', i * .12, 1.55 - Math.abs(i) * .04, -.72); f.scale.set(.5, .9, 1.4); }
    add(new T.CapsuleGeometry(.07, 1.0, 6, 10), pn, 0, 2.4, .7).rotation.x = .15; add(new T.SphereGeometry(.13, 10, 8), pn, 0, 3.0, .86); add(new T.ConeGeometry(.06, .22, 8), og, 0, 2.97, 1.06).rotation.x = 1.57; eyes(.09, 3.04, .93, .035);
    add(new T.SphereGeometry(.15, 8, 6), '#f4f1ea', 0, 2.1, .62);
    for (const x of [-.18, .18]) { const p = leg(x, 1.15, -.05, 1.15, .06, pn); add(new T.SphereGeometry(.2, 8, 6), bk, 0, .05, 0, p).scale.set(.8, 1.3, 1); for (const s of [-1, 0, 1]) add(new T.BoxGeometry(.04, .04, .2), pn, s * .05, -1.12, .12, p); }
    add(new T.BoxGeometry(.6, .06, .6), '#b8343a', 0, 1.92, 0); }
  else if (k === 'turtle') { const gr = '#4c9a4a', sk = '#8cbf5a';
    const shell = add(new T.SphereGeometry(.9, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), gr, 0, .32, 0); shell.scale.set(1, .75, 1.3); const rim = add(new T.CylinderGeometry(.92, .92, .1, 24), '#d8c47a', 0, .3, 0); rim.scale.z = 1.3;
    for (const [x, z] of [[0, 0], [.46, .4], [-.46, .4], [.46, -.4], [-.46, -.4], [0, .85], [0, -.85]]) { const r2 = Math.hypot(x / .9, z / 1.17); const y = .32 + .675 * Math.sqrt(Math.max(0, 1 - r2 * r2)); const pl = add(new T.SphereGeometry(.22, 10, 6), '#2f7a36', x, y, z); pl.scale.set(1, .4, 1.1); }
    add(new T.CapsuleGeometry(.14, .2, 4, 8), sk, 0, .5, 1.32).rotation.x = .9; add(new T.SphereGeometry(.28, 12, 10), sk, 0, .62, 1.62); eyes(.14, .7, 1.84, .05); add(new T.SphereGeometry(.03, 6, 6), '#3a5a2a', 0, .54, 1.9);
    for (const [x, z] of [[-.62, .75], [.62, .75], [-.62, -.75], [.62, -.75]]) leg(x, .38, z, .38, .17, sk, sk);
    const tail = new T.Group(); tail.position.set(0, .3, -1.15); g.add(tail); tails.push(tail); add(new T.ConeGeometry(.08, .3, 6), sk, 0, 0, -.12, tail).rotation.x = -Math.PI / 2; }
  else if (k === 'panda') { const wh = '#f8f6f0', bk = '#23232a';
    const body = add(new T.CapsuleGeometry(.5, .75, 8, 14), wh, 0, 1.0, 0); body.rotation.x = Math.PI / 2; add(new T.CylinderGeometry(.515, .515, .38, 16), bk, 0, 1.0, .5).rotation.x = Math.PI / 2;
    for (const [x, z] of [[-.3, .55], [.3, .55], [-.3, -.5], [.3, -.5]]) leg(x, .8, z, .8, .17, bk, '#3a3a44');
    add(new T.SphereGeometry(.46, 16, 12), wh, 0, 1.55, 1.05); for (const s of [-1, 1]) { add(new T.SphereGeometry(.15, 10, 8), bk, s * .32, 1.94, .98); const ep = add(new T.SphereGeometry(.12, 10, 8), bk, s * .2, 1.6, 1.43); ep.scale.set(.9, 1.3, .5); ep.rotation.z = s * .4; }
    for (const s of [-1, 1]) { add(new T.SphereGeometry(.04, 8, 6), '#fff', s * .2, 1.62, 1.52); add(new T.SphereGeometry(.022, 6, 6), '#111', s * .2, 1.62, 1.55); }
    add(new T.SphereGeometry(.17, 10, 8), wh, 0, 1.46, 1.38).scale.set(1.1, .8, .8); add(new T.SphereGeometry(.07, 8, 6), bk, 0, 1.52, 1.52).scale.set(1.2, .8, .8);
    const tail = new T.Group(); tail.position.set(0, 1.1, -.85); g.add(tail); tails.push(tail); add(new T.SphereGeometry(.14, 8, 6), wh, 0, 0, -.05, tail);
    add(new T.BoxGeometry(.7, .05, .7), '#5ab05a', 0, 1.52, 0); }
  else if (k === 'lion') { const tn = '#d8a24a', mn = '#8a4a1c';
    const body = add(new T.CapsuleGeometry(.4, .85, 8, 14), tn, 0, 1.1, 0); body.rotation.x = Math.PI / 2;
    for (const [x, z] of [[-.22, .5], [.22, .5], [-.22, -.5], [.22, -.5]]) leg(x, .95, z, .95, .12, tn, '#f0d8a8');
    add(new T.SphereGeometry(.56, 14, 10), mn, 0, 1.48, .85).scale.set(1, 1, .85); add(new T.SphereGeometry(.34, 14, 10), tn, 0, 1.46, 1.2); add(new T.SphereGeometry(.17, 10, 8), '#f0d8a8', 0, 1.36, 1.5).scale.set(1.1, .8, .8); add(new T.SphereGeometry(.06, 8, 6), '#7a4040', 0, 1.44, 1.63);
    for (const s of [-1, 1]) { add(new T.SphereGeometry(.1, 8, 6), tn, s * .27, 1.8, 1.05); add(new T.SphereGeometry(.05, 8, 6), '#e8a0a0', s * .27, 1.8, 1.1); } eyes(.15, 1.55, 1.46, .045);
    const tail = new T.Group(); tail.position.set(0, 1.2, -.95); g.add(tail); tails.push(tail); add(new T.CapsuleGeometry(.04, .65, 4, 8), tn, 0, .2, -.31, tail).rotation.x = -1.0; add(new T.SphereGeometry(.11, 8, 6), mn, 0, .43, -.68, tail);
    add(new T.BoxGeometry(.7, .06, .7), '#7a3aa8', 0, 1.5, .02); add(new T.BoxGeometry(.74, .03, .12), '#f2c94a', 0, 1.53, .2); }
  else if (k === 'pig') { const pk = '#f4a8b8', dp = '#e88a9e';
    const body = add(new T.SphereGeometry(.62, 16, 12), pk, 0, .88, 0); body.scale.set(1, .95, 1.3);
    for (const [x, z] of [[-.3, .5], [.3, .5], [-.3, -.5], [.3, -.5]]) leg(x, .5, z, .5, .13, pk, dp);
    add(new T.SphereGeometry(.38, 14, 10), pk, 0, 1.0, .98); const sn = add(new T.CylinderGeometry(.17, .17, .16, 14), dp, 0, .93, 1.34); sn.rotation.x = Math.PI / 2; for (const s of [-1, 1]) add(new T.SphereGeometry(.03, 6, 6), '#7a3a4a', s * .07, .93, 1.43);
    for (const s of [-1, 1]) { const er = add(new T.ConeGeometry(.15, .3, 4), pk, s * .22, 1.36, .88); er.rotation.x = .7; er.rotation.z = -s * .5; } eyes(.15, 1.1, 1.3, .04);
    const tail = new T.Group(); tail.position.set(0, 1.0, -.82); g.add(tail); tails.push(tail); const tc = add(new T.TorusGeometry(.07, .022, 6, 12, 4.6), dp, 0, 0, -.04, tail); tc.rotation.y = Math.PI / 2;
    add(new T.BoxGeometry(.6, .05, .7), '#3a8ad0', 0, 1.44, -.05); }
  else if (k === 'snail') { const fo = '#d8d08a', sh = '#e88a3a';
    const foot = add(new T.CapsuleGeometry(.28, 1.2, 8, 14), fo, 0, .32, .1); foot.rotation.x = Math.PI / 2; foot.scale.set(1.15, 1, .6);
    add(new T.SphereGeometry(.3, 12, 10), fo, 0, .6, 1.05).scale.set(1, 1, 1);
    const stalks = new T.Group(); stalks.position.set(0, .8, 1.1); g.add(stalks); tails.push(stalks); for (const s of [-1, 1]) { add(new T.CapsuleGeometry(.04, .4, 4, 8), fo, s * .12, .22, .08, stalks).rotation.x = .3; add(new T.SphereGeometry(.09, 10, 8), '#fff', s * .12, .5, .16, stalks); add(new T.SphereGeometry(.05, 8, 6), '#161616', s * .12, .5, .22, stalks); }
    add(new T.SphereGeometry(.03, 6, 6), '#7a5a3a', 0, .56, 1.34);
    const shell = add(new T.SphereGeometry(.7, 18, 14), sh, 0, 1.0, -.62); shell.scale.set(.75, 1, 1);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const r = .52 - i * .17, sx = .75 * Math.sqrt(Math.max(.02, .49 - r * r)); const tr = add(new T.TorusGeometry(r, .045, 6, 24), i % 2 ? '#8a4a14' : '#f6c070', s * (sx - .005), 1.0, -.62); tr.rotation.y = Math.PI / 2; }
    add(new T.SphereGeometry(.12, 8, 6), '#8a4a14', 0, 1.7, -.62).scale.set(.8, .5, 1);
    hooks.push(t => { foot.scale.z = .6 + Math.max(0, Math.sin(t * 3)) * .08; }); }
  else if (k === 'balloon') { const c = col; hov = new T.Group(); hov.position.y = hovY = .3; g.add(hov);
    add(new T.BoxGeometry(1.0, .12, 1.0), '#8a5a2b', 0, .06, 0, hov); for (const [x, z, w, d] of [[0, .5, 1.0, .06], [0, -.5, 1.0, .06], [.5, 0, .06, 1.0], [-.5, 0, .06, 1.0]]) add(new T.BoxGeometry(w, .36, d), '#b8864a', x, .3, z, hov);
    for (const [x, z] of [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]]) { add(new T.CylinderGeometry(.02, .02, 1.1, 4), '#6a4a22', x * .85, 1.1, z * .85, hov).rotation.set(-z * .25, 0, x * .25); add(new T.BoxGeometry(.08, .1, .08), '#6a4a22', x, .5, z, hov); }
    for (let i = 0; i < 8; i++) { const gore = add(new T.SphereGeometry(1.2, 6, 16, i * Math.PI / 4, Math.PI / 4), i % 2 ? '#f4e8c8' : c, 0, 3.0, 0, hov); gore.scale.y = 1.15; }
    add(new T.CylinderGeometry(.62, .32, .35, 16, 1, true), c, 0, 1.9, 0, hov); add(new T.CylinderGeometry(.3, .3, .06, 10), '#6a4a22', 0, 1.75, 0, hov);
    const fl = add(new T.ConeGeometry(.09, .3, 8), new T.MeshBasicMaterial({ color: '#ff9a30' }), 0, 1.5, 0, hov); hooks.push(t => { fl.scale.set(1, .8 + Math.abs(Math.sin(t * 9)) * .4, 1); }); }
  else if (k === 'broom') { hov = new T.Group(); hov.position.y = hovY = .55; g.add(hov);
    const st = add(new T.CylinderGeometry(.04, .04, 2.0, 8), '#a8743a', 0, 0, .15, hov); st.rotation.x = Math.PI / 2; add(new T.SphereGeometry(.05, 8, 6), '#a8743a', 0, 0, 1.15, hov);
    const br = add(new T.ConeGeometry(.3, .85, 14), '#d8b050', 0, 0, -1.2, hov); br.rotation.x = Math.PI / 2; for (const z of [-.88, -.7]) { const bd = add(new T.CylinderGeometry(.13 + (z + .88) * .1, .13 + (z + .88) * .1, .05, 12), '#b8343a', 0, 0, z, hov); bd.rotation.x = Math.PI / 2; bd.scale.set(1.1, 1, 1.1); }
    for (let i = 0; i < 6; i++) { const sp = add(new T.OctahedronGeometry(.06), new T.MeshBasicMaterial({ color: '#ffe066' }), 0, 0, -2, hov); hooks.push(t => { const u = (t * .9 + i / 6) % 1; sp.position.set(Math.sin(i * 2.1) * .25 * u, Math.cos(i * 2.1) * .25 * u - .05, -1.5 - u * 1.2); sp.scale.setScalar(1 - u); sp.rotation.y = t * 4; }); } }
  else if (k === 'carpet') { hov = new T.Group(); hov.position.y = hovY = .42; g.add(hov); const red = '#b8343a';
    add(new T.BoxGeometry(1.15, .07, 1.8), red, 0, 0, 0, hov); add(new T.BoxGeometry(1.0, .075, 1.65), '#f2c94a', 0, 0, 0, hov).scale.set(1, 1, 1); add(new T.BoxGeometry(.92, .08, 1.57), red, 0, 0, 0, hov);
    add(new T.BoxGeometry(.5, .085, .5), '#2a6ab0', 0, 0, 0, hov); add(new T.CylinderGeometry(.14, .14, .09, 4), '#f2c94a', 0, 0, 0, hov).rotation.y = Math.PI / 4;
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { add(new T.CylinderGeometry(.012, .012, .18, 4), '#f2c94a', -.5 + i * .2, -.06, s * .94, hov); }
    for (const [x, z] of [[-.48, .74], [.48, .74], [-.48, -.74], [.48, -.74]]) add(new T.SphereGeometry(.05, 8, 6), '#2a6ab0', x, .06, z, hov);
    add(new T.CapsuleGeometry(.14, .3, 4, 8), '#7a3aa8', 0, .1, -.55, hov).rotation.z = Math.PI / 2;
    for (let i = 0; i < 5; i++) { const sp = add(new T.OctahedronGeometry(.05), new T.MeshBasicMaterial({ color: '#ffe066' }), 0, 0, 0, hov); hooks.push(t => { const u = (t * .7 + i / 5) % 1; sp.position.set(Math.sin(i * 1.7) * .4, -.1 - u * .3, -1 - u * .8); sp.scale.setScalar(1 - u); sp.rotation.y = t * 4; }); } }
  else if (k === 'duckboat') { const yl = '#ffd23a', og = '#f08a2a';
    const body = add(new T.SphereGeometry(.78, 18, 14), yl, 0, .75, -.1); body.scale.set(1, .8, 1.3); add(new T.SphereGeometry(.42, 14, 10), yl, 0, 1.45, 1.05); add(new T.SphereGeometry(.18, 10, 8), og, 0, 1.38, 1.5).scale.set(1.2, .5, 1.6); eyes(.2, 1.58, 1.4, .06);
    for (const s of [-1, 1]) { const w = add(new T.SphereGeometry(.45, 10, 8), '#f0c020', s * .72, .85, -.15); w.scale.set(.25, .7, 1); const ck = add(new T.SphereGeometry(.07, 8, 6), '#ff9aa8', s * .3, 1.38, 1.3); ck.scale.set(1, .8, .5); }
    const tl = add(new T.ConeGeometry(.25, .6, 10), yl, 0, 1.0, -1.15); tl.rotation.x = -2.2;
    add(new T.BoxGeometry(.7, .08, .8), '#3a8ad0', 0, 1.15, -.15);
    for (const [x, z] of [[-.62, .7], [.62, .7], [-.62, -.8], [.62, -.8]]) wheel(.28, .2, x, .28, z, '#ff7a9a'); }
  /* 🧑 사람 탈것: 친구(캐릭터)가 나를 태우고 걷는다. 모습은 탈것마다 고정(지어낸 인물). 걷기는 animChibi, 팔 자세는 매 틀 덮어 씀 */
  const mates = [];
  if (VEH[k].who) {
    const FR = {
      shoulder: [{ skin: '#8d5a3a', hair: '#1c1512', hairStyle: 'short', coat: 'hoodie', robe: '#2f8f6a', trim: '#f7f3ea', sash: '#e0b040', pants: '#3a4a6a', shoes: '#f0f0f0', face: 'happy', scale: 1.22, z: 0 }],
      back: [{ skin: '#f4cfa8', hair: '#7a4426', hairStyle: 'braid', coat: 'cardigan', robe: '#e0a83a', trim: '#f7f3ea', sash: '#b5452f', pants: '#5a4a6a', shoes: '#4a3022', face: 'smile', scale: 1.12, z: 0 }],
      sedan: [{ skin: '#e9b98d', hair: '#1c1512', hairStyle: 'cap', capColor: '#e8dcc0', coat: 'tunic', robe: '#6b8e4e', trim: '#e8dcc0', sash: '#b5452f', pants: '#d8d0b8', shoes: '#3a3028', face: 'focus', scale: 1, z: 1.35 },
        { skin: '#a8714e', hair: '#1c1512', hairStyle: 'short', hat: 'gat', coat: 'tunic', robe: '#3f5f8f', trim: '#e8dcc0', sash: '#c0902f', pants: '#d8d0b8', shoes: '#3a3028', face: 'focus', scale: 1, z: -1.35 }],
      royal: royalTrain(),
    }[VEH[k].who];
    FR.forEach(f => { const c = makeChibi(T, f); c.scale.setScalar(f.scale); c.position.z = f.z; c.position.x = f.x || 0; c.userData.job = f.job; c.traverse(o => { if (o.isMesh && !o.material.isMeshBasicMaterial) o.castShadow = true; }); g.add(c); mates.push(c); });
    if (VEH[k].who === 'sedan') {   /* 가마: 막대 둘 · 바닥 · 기둥 넷 · 지붕 · 휘장 */
      const wood = '#7a4a26', red = '#a8342e', gold = '#d8b050';
      for (const s of [-1, 1]) { add(new T.CylinderGeometry(.045, .045, 3.9, 8), wood, s * .33, .98, 0).rotation.x = Math.PI / 2; add(new T.BoxGeometry(.12, .1, .9), wood, s * .52, 1.06, 0); }
      add(new T.BoxGeometry(1.16, .1, 1.6), '#8a5a30', 0, 1.14, .05);
      for (const [x, z] of [[-.54, -.7], [.54, -.7], [-.54, .8], [.54, .8]]) add(new T.CylinderGeometry(.04, .04, 1.6, 8), red, x, 1.95, z);
      add(new T.BoxGeometry(1.2, .08, 1.7), red, 0, 2.78, .05); add(new T.ConeGeometry(.95, .5, 4), red, 0, 3.07, .05).rotation.y = Math.PI / 4; add(new T.SphereGeometry(.07, 8, 6), gold, 0, 3.36, .05);
      add(new T.BoxGeometry(1.2, .06, 1.7), gold, 0, 2.7, .05);
      for (const s of [-1, 1]) { add(new T.BoxGeometry(.03, .5, 1.5), '#e8d49a', s * .55, 1.45, .05); add(new T.BoxGeometry(.04, .08, 1.5), gold, s * .55, 1.72, .05); add(new T.BoxGeometry(.03, .3, 1.6), '#e8d49a', s * .55, 2.55, .05); }
      add(new T.BoxGeometry(1.1, 1.4, .03), '#e8d49a', 0, 1.95, -.72); }
    if (VEH[k].who === 'royal') royalCar(T, g, add, M, hooks);
  }
  let roll = 0, step = 0, last = performance.now();
  /* 한 틀: 움직인 거리(ds, m)와 빠르기 비율(sp 0~1) */
  out.userData.anim = (ds, sp) => { const now = performance.now(), dt = Math.min(.1, (now - last) / 1000); last = now; roll += ds; step += ds;
    mates.forEach((c, i) => { const a = c.userData.av, w = VEH[k].who; animChibi(c, dt, sp * (w === 'sedan' || w === 'royal' ? .75 : .85)); a.body.rotation.x = 0;
      if (w === 'shoulder') { a.arms[0].rotation.set(-2.55, 0, -.35); a.arms[1].rotation.set(-2.55, 0, .35); }   /* 두 팔을 올려 어깨 위 내 다리를 잡음 */
      else if (w === 'back') { a.body.rotation.x = .3; a.arms[0].rotation.set(.6, 0, -.2); a.arms[1].rotation.set(.6, 0, .2); }
      else if (c.userData.job === 'flag' || c.userData.job === 'shade') { a.arms[0].rotation.set(-1.2, 0, .35); a.arms[1].rotation.set(-1.2, 0, -.35); }   /* 깃대 · 일산 대를 두 손으로 앞에 세워 듦 */
      else { a.arms[0].rotation.set(-1.9, 0, -.05); a.arms[1].rotation.set(-1.9, 0, .05); a.head.rotation.z = 0; } }); for (const w of wheels) w.p.rotation.x = roll / w.r;
    legs.forEach((p, i) => p.rotation.x = sp > .05 ? Math.sin(step * 2.4 + (i === 0 || i === 3 ? 0 : Math.PI)) * .55 * Math.min(1, sp) : 0);
    for (const t of tails) t.rotation.y = Math.sin(step * 2.4) * .35 * Math.min(1, sp + .2);
    const tm = performance.now() / 1000; if (hov) { const b = Math.sin(tm * 3.85) * .035; hov.position.y = hovY + b; hov.rotation.z = Math.sin(tm * 2) * .03; if (glow) glow.scale.setScalar(1 - b * 2); } for (const f of hooks) f(tm, sp); };
  return out;
}
/* 탄 사람 자세: 앉기(다리 앞으로) · 걸터앉기(말) · 서기(킥보드), 팔은 손잡이 쪽으로. 페달은 다리를 번갈아 */
export function poseRider(av, k, t, sp) { const v = VEH[k]; if (!v || !av) return; const [L0, L1] = av.legs, [A0, A1] = av.arms; av.body.position.y = 0; av.body.position.z = 0; av.body.rotation.x = 0;
  if (v.who === 'shoulder') { L0.rotation.set(-1.25, 0, -.55); L1.rotation.set(-1.25, 0, .55); A0.rotation.set(-.6, 0, .5); A1.rotation.set(-.6, 0, -.5); av.body.position.z = -.32; av.body.rotation.x = .05; return; }
  if (v.who === 'back') { L0.rotation.set(-1.3, 0, -.7); L1.rotation.set(-1.3, 0, .7); A0.rotation.set(-1.6, 0, .35); A1.rotation.set(-1.6, 0, -.35); av.body.position.z = -.42; av.body.rotation.x = .08; return; }
  if (v.who === 'sedan' || v.who === 'royal') { L0.rotation.set(-1.35, 0, 0); L1.rotation.set(-1.35, 0, 0); A0.rotation.set(-.3, 0, -.12); A1.rotation.set(-.3, 0, .12); av.body.position.z = -.1; return; }
  if (v.stand) { L0.rotation.x = L1.rotation.x = 0; L0.rotation.z = L1.rotation.z = 0; A0.rotation.x = A1.rotation.x = -1.1; A0.rotation.z = -.15; A1.rotation.z = .15; av.body.rotation.x = .08;
    if (v.balance) { A0.rotation.x = A1.rotation.x = -.1; A0.rotation.z = -1.0; A1.rotation.z = 1.0; L0.rotation.x = L1.rotation.x = .08; av.body.rotation.x = .12; } return; }
  if (v.straddle) { L0.rotation.x = L1.rotation.x = -.9; L0.rotation.z = -(v.sp || .45); L1.rotation.z = v.sp || .45; A0.rotation.x = A1.rotation.x = -.8; A0.rotation.z = A1.rotation.z = 0; return; }
  const ped = v.pedal && sp > .05 ? Math.sin(t * 9) * .45 : 0; const lb = v.lb === undefined ? -1.35 : v.lb; L0.rotation.x = lb + ped; L1.rotation.x = lb - ped; L0.rotation.z = L1.rotation.z = 0;
  A0.rotation.x = A1.rotation.x = k === 'carriage' ? -.3 : -1.15; A0.rotation.z = -.1; A1.rotation.z = .1;
  if (v.out) { A0.rotation.x = A1.rotation.x = -.1; A0.rotation.z = -1.0 - Math.sin(t * 4) * .1; A1.rotation.z = 1.0 + Math.sin(t * 4) * .1; } }

/* 👑 임금님 어가 행렬 — 지어낸 인물 열두 명: 앞 깃발 둘 · 가마꾼 여덟(막대 둘에 넷씩) · 뒤 일산 둘 */
function royalTrain() {
  const base = { skin: '#e9b98d', hair: '#1c1512', trim: '#f2d27a', pants: '#e8e0cc', shoes: '#2a2026', face: 'focus', scale: 1 };
  const skins = ['#e9b98d', '#d8a47a', '#f2c49b', '#c48e64'], L = [];
  [2.9, 1.75, -1.75, -2.9].forEach((z, i) => { for (const x of [-.98, .98]) L.push({ ...base, skin: skins[(i + (x > 0)) % 4], hairStyle: 'cap', capColor: '#f2d27a', coat: 'tunic', robe: '#b8282c', sash: '#f2c94a', x, z, job: 'bear' }); });
  for (const x of [-1.15, 1.15]) L.push({ ...base, hairStyle: 'short', hat: 'gat', coat: 'po', robe: '#2a4a8a', sash: '#f2c94a', x, z: 4.3, job: 'flag' });
  for (const x of [-1.6, 1.6]) L.push({ ...base, skin: '#d8a47a', hairStyle: 'short', hat: 'gat', coat: 'po', robe: '#2f6a4a', sash: '#f2c94a', x, z: -4.25, job: 'shade' });
  return L; }
let SCREEN = null;   /* 일월오봉도(해 · 달 · 다섯 봉우리) 그림 — 한 번만 그림 */
function screenTex(T) { if (SCREEN) return SCREEN; const c = document.createElement('canvas'); c.width = 256; c.height = 192; const g = c.getContext('2d');
  g.fillStyle = '#2a5a8a'; g.fillRect(0, 0, 256, 192); g.fillStyle = '#c8342e'; g.beginPath(); g.arc(196, 40, 17, 0, 7); g.fill(); g.fillStyle = '#f4f1ea'; g.beginPath(); g.arc(60, 40, 15, 0, 7); g.fill();
  const peaks = [[128, 46, 52], [72, 78, 42], [184, 78, 42], [24, 108, 34], [232, 108, 34]]; for (const [x, y, w] of peaks) { g.fillStyle = '#2f7a4a'; g.beginPath(); g.moveTo(x - w, 160); g.lineTo(x, y); g.lineTo(x + w, 160); g.fill(); g.fillStyle = '#e8e0c0'; g.beginPath(); g.moveTo(x - 7, y + 12); g.lineTo(x, y); g.lineTo(x + 7, y + 12); g.fill(); }
  g.strokeStyle = '#e8f0f8'; g.lineWidth = 3; for (const x of [100, 156]) { g.beginPath(); g.moveTo(x, 110); g.lineTo(x, 160); g.stroke(); }
  g.fillStyle = '#3a7ab8'; g.fillRect(0, 160, 256, 32); g.strokeStyle = '#f4f1ea'; g.lineWidth = 2; for (let x = 0; x < 256; x += 24) { g.beginPath(); g.arc(x + 12, 176, 9, Math.PI, 0); g.stroke(); }
  g.strokeStyle = '#d8a83a'; g.lineWidth = 8; g.strokeRect(4, 4, 248, 184); return SCREEN = new T.CanvasTexture(c); }
let FLAG = null;   /* 노란 바탕 · 빨간 불꽃 테두리 깃발 */
function flagTex(T) { if (FLAG) return FLAG; const c = document.createElement('canvas'); c.width = 128; c.height = 160; const g = c.getContext('2d');
  g.fillStyle = '#f2c230'; g.fillRect(0, 0, 128, 160); g.fillStyle = '#c8342e'; for (let y = 0; y < 160; y += 16) { g.beginPath(); g.moveTo(128, y); g.lineTo(106, y + 8); g.lineTo(128, y + 16); g.fill(); } g.fillRect(0, 150, 128, 10);
  g.fillStyle = '#c8342e'; g.beginPath(); g.arc(56, 72, 26, 0, 7); g.fill(); g.fillStyle = '#f2c230'; g.beginPath(); g.arc(56, 72, 15, 0, 7); g.fill(); g.fillStyle = '#2a4a8a'; g.beginPath(); g.arc(56, 72, 7, 0, 7); g.fill();
  return FLAG = new T.CanvasTexture(c); }
function royalCar(T, g, add, M, hooks) {
  const red = '#a8242a', dred = '#7a1a1e', wood = '#5a3420', gold = new T.MeshLambertMaterial({ color: '#f2c94a', emissive: '#6a4a08' }), jade = '#2f8a6a';
  /* 긴 막대 둘(앞뒤 가로대) · 바닥 · 난간 */
  for (const s of [-1, 1]) { add(new T.CylinderGeometry(.07, .07, 7.2, 10), wood, s * .98, 1.02, 0).rotation.x = Math.PI / 2; for (const z of [-3.62, 3.62]) add(new T.SphereGeometry(.11, 10, 8), gold, s * .98, 1.02, z); }
  for (const z of [-3.35, 3.35]) add(new T.CylinderGeometry(.05, .05, 2.0, 8), wood, 0, 1.02, z).rotation.z = Math.PI / 2;
  add(new T.BoxGeometry(2.3, .26, 2.9), dred, 0, 1.2, 0); add(new T.BoxGeometry(2.4, .07, 3.0), gold, 0, 1.36, 0); add(new T.BoxGeometry(2.0, .02, 2.6), '#c8342e', 0, 1.4, 0);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) add(new T.BoxGeometry(.04, .04, .4), gold, s * 1.16, 1.18, -1.05 + i * .7);
  for (const s of [-1, 1]) { add(new T.BoxGeometry(.06, .06, 2.8), gold, s * 1.12, 1.72, 0); for (let i = 0; i < 8; i++) add(new T.CylinderGeometry(.025, .025, .32, 6), red, s * 1.12, 1.55, -1.3 + i * .37); }
  add(new T.BoxGeometry(2.24, .06, .06), gold, 0, 1.72, -1.4);
  /* 옥좌 · 방석 · 뒤 병풍(일월오봉도) */
  add(new T.BoxGeometry(1.1, .3, .9), red, 0, 1.55, -.45); add(new T.BoxGeometry(1.0, .1, .82), '#f2c94a', 0, 1.74, -.45);
  add(new T.BoxGeometry(1.2, .7, .12), red, 0, 2.0, -.95); add(new T.BoxGeometry(1.28, .1, .16), gold, 0, 2.38, -.95);
  for (const s of [-1, 1]) { add(new T.BoxGeometry(.12, .5, .8), red, s * .6, 1.85, -.5); add(new T.SphereGeometry(.08, 8, 6), gold, s * .6, 2.12, -.12); }
  const scr = new T.Mesh(new T.PlaneGeometry(2.0, 1.0), new T.MeshLambertMaterial({ map: screenTex(T) })); scr.position.set(0, 2.0, -1.36); g.add(scr);   /* 낮게: 뒤에서 보는 카메라에 내 모습이 가리지 않게 */
  add(new T.BoxGeometry(2.1, 1.1, .06), gold, 0, 2.0, -1.4);
  /* 붉은 기둥 넷(금 띠) · 두 겹 지붕 · 봉황 꼭대기 · 처마 끝 술 */
  for (const [x, z] of [[-1.05, -1.3], [1.05, -1.3], [-1.05, 1.3], [1.05, 1.3]]) { add(new T.CylinderGeometry(.08, .09, 2.5, 10), red, x, 2.6, z); for (const y of [1.55, 3.7]) add(new T.CylinderGeometry(.11, .11, .1, 10), gold, x, y, z); }
  add(new T.BoxGeometry(2.5, .16, 3.1), red, 0, 3.9, 0); add(new T.BoxGeometry(2.56, .06, 3.16), gold, 0, 3.8, 0);
  for (const s of [-1, 1]) { add(new T.BoxGeometry(.04, .34, 3.0), jade, s * 1.24, 3.63, 0); add(new T.BoxGeometry(2.4, .34, .04), jade, 0, 3.63, s * 1.53); }   /* 처마 밑 단청 띠 */
  const roof1 = add(new T.ConeGeometry(2.15, .9, 4), dred, 0, 4.42, 0); roof1.rotation.y = Math.PI / 4; roof1.scale.set(1, 1, 1.25);
  add(new T.BoxGeometry(1.2, .5, 1.5), red, 0, 4.85, 0); add(new T.BoxGeometry(1.26, .06, 1.56), gold, 0, 4.62, 0);
  const roof2 = add(new T.ConeGeometry(1.25, .75, 4), dred, 0, 5.45, 0); roof2.rotation.y = Math.PI / 4; roof2.scale.set(1, 1, 1.25);
  add(new T.CylinderGeometry(.1, .14, .25, 10), gold, 0, 5.9, 0); add(new T.SphereGeometry(.2, 14, 10), gold, 0, 6.12, 0); add(new T.ConeGeometry(.1, .4, 8), gold, 0, 6.45, 0);
  for (const s of [-1, 1]) { const w = add(new T.BoxGeometry(.04, .22, .5), gold, s * .2, 6.15, -.05); w.rotation.x = .5; w.rotation.z = s * .6; }   /* 봉황 날개 */
  const tassels = [];
  for (const [x, z] of [[-1.5, -1.9], [1.5, -1.9], [-1.5, 1.9], [1.5, 1.9]]) { add(new T.ConeGeometry(.12, .35, 6), gold, x, 4.05, z).rotation.x = Math.PI; const p = new T.Group(); p.position.set(x, 3.9, z); g.add(p); tassels.push(p);
    add(new T.CylinderGeometry(.015, .015, .5, 4), '#c8342e', 0, -.25, 0, p); add(new T.SphereGeometry(.07, 8, 6), gold, 0, -.52, 0, p); add(new T.ConeGeometry(.08, .32, 8), '#c8342e', 0, -.72, 0, p).rotation.x = Math.PI; }
  /* 옆 발(반쯤 걷어 올린 금빛 발) */
  for (const s of [-1, 1]) for (const z of [-1.3, 1.3]) { const cu = add(new T.CylinderGeometry(.09, .09, .9, 8), '#e8c860', s * 1.08, 3.35, z * .55); cu.rotation.x = Math.PI / 2; }
  /* 앞 깃발 둘(펄럭임) · 뒤 일산 둘(붉은 큰 양산) */
  for (const x of [-1.15, 1.15]) { add(new T.CylinderGeometry(.03, .03, 4.2, 6), wood, x, 2.1, 4.62); add(new T.ConeGeometry(.07, .3, 8), gold, x, 4.35, 4.62);
    const fg = new T.Group(); fg.position.set(x, 3.55, 4.62); g.add(fg); const f = new T.Mesh(new T.PlaneGeometry(1.0, 1.25), new T.MeshLambertMaterial({ map: flagTex(T), side: T.DoubleSide })); f.position.set(0, 0, -.52); f.rotation.y = Math.PI / 2; fg.add(f);
    hooks.push((t, sp) => { fg.rotation.y = Math.sin(t * 3.2 + x) * (.15 + sp * .3); }); }
  for (const x of [-1.6, 1.6]) { add(new T.CylinderGeometry(.03, .03, 3.6, 6), wood, x, 1.8, -4.55);
    const sh = new T.Group(); sh.position.set(x, 3.6, -4.55); g.add(sh); add(new T.ConeGeometry(.85, .45, 16, 1, true), new T.MeshLambertMaterial({ color: '#b8242a', side: T.DoubleSide }), 0, .1, 0, sh); add(new T.CylinderGeometry(.86, .86, .22, 16, 1, true), new T.MeshLambertMaterial({ color: '#f2c94a', side: T.DoubleSide }), 0, -.2, 0, sh); add(new T.SphereGeometry(.08, 8, 6), gold, 0, .38, 0, sh);
    hooks.push(t => { sh.rotation.y = t * .6; sh.rotation.z = Math.sin(t * 2 + x) * .05; }); }
  /* 금빛 반짝이: 지붕에서 피어올라 흩어짐 — 다른 탈것과 달리 멀리서도 보이게 */
  for (let i = 0; i < 10; i++) { const sp = add(new T.OctahedronGeometry(.08), new T.MeshBasicMaterial({ color: '#ffe066' }), 0, 0, 0); sp.castShadow = false;
    hooks.push(t => { const u = (t * .45 + i / 10) % 1, a = i * 2.4 + t * .6; sp.position.set(Math.cos(a) * (1.2 + u * 1.3), 4.2 + u * 2.6, Math.sin(a) * (1.4 + u * 1.3)); sp.scale.setScalar(1.2 * (1 - u) + .1); sp.rotation.y = t * 3; }); }
  hooks.push((t, sp) => { for (const [i, p] of tassels.entries()) { p.rotation.x = Math.sin(t * 4 + i) * (.08 + sp * .25); p.rotation.z = Math.cos(t * 3 + i) * .08; } });
}
