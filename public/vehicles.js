/* 학습콘텐츠 체험관 — 탈것. 아래 막대의 [🚗 탈것]에서 골라 타고, 다시 [🚶 걷기]로 내린다.
   고른 탈것은 꾸미기 값(look.ride)에 들어가 다른 선생님 화면에도 같은 탈것으로 보인다(서버는 목록에 있는 값만 받음).
   빠르기(m/s)는 놀이용 값: 걷기 5.2 · 킥보드 7 · 자전거 8 · 꽃마차 8 · 말 11 · 스쿠터 12 · 슈퍼카 18 · 스케이트보드 6.5 · 낙타 9 · 골프카트 9.5 · 호버보드 10 · 아기공룡 11.5 · 유니콘 13 · 지프 14 · 오토바이 16.
   모양: 바퀴는 지나온 거리만큼 굴러가고, 말은 네 다리를 번갈아 딛는다. 사람은 앉거나(말은 다리를 벌려 걸터앉음) 킥보드는 선다. */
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
};
export const RIDES = Object.keys(VEH);

export function makeVehicle(T, k, col = '#d6402a') {
  const out = new T.Group(), g = new T.Group(); g.scale.setScalar(VEH[k].sc || 1); out.add(g); const L = {}, M = c => L[c] || (L[c] = new T.MeshLambertMaterial({ color: c }));
  const add = (geo, c, x, y, z, par = g) => { const m = new T.Mesh(geo, typeof c === 'string' ? M(c) : c); m.position.set(x, y, z); m.castShadow = true; par.add(m); return m; };
  const wheels = [], legs = [], tails = []; let hov = null, glow = null;
  const wheel = (r, w, x, y, z, rim = '#d8dde2') => { const p = new T.Group(); p.position.set(x, y, z); g.add(p); const t = add(new T.CylinderGeometry(r, r, w, 20), '#222', 0, 0, 0, p); t.rotation.z = Math.PI / 2;
    const h = add(new T.CylinderGeometry(r * .55, r * .55, w + .02, 12), rim, 0, 0, 0, p); h.rotation.z = Math.PI / 2; add(new T.BoxGeometry(w + .04, r * 1.1, .05), '#555', 0, 0, 0, p); wheels.push({ p, r }); return p; };
  const thinWheel = (r, x, y, z) => { const p = new T.Group(); p.position.set(x, y, z); g.add(p); const t = add(new T.TorusGeometry(r, .035, 8, 28), '#222', 0, 0, 0, p); t.rotation.y = Math.PI / 2;
    for (let i = 0; i < 4; i++) { const s = add(new T.CylinderGeometry(.01, .01, r * 2, 4), '#c0c6cc', 0, 0, 0, p); s.rotation.x = i * Math.PI / 4; } wheels.push({ p, r }); };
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
  else if (k === 'moto') { const c = col; wheel(.36, .17, 0, .36, .78, '#c0c6cc'); wheel(.36, .19, 0, .36, -.78, '#c0c6cc');
    add(new T.BoxGeometry(.3, .26, .7), '#3a3f46', 0, .5, .1); add(new T.BoxGeometry(.2, .1, 1.0), '#555', 0, .62, -.2);
    const tank = add(new T.CapsuleGeometry(.17, .35, 6, 12), c, 0, .86, .32); tank.rotation.x = Math.PI / 2; add(new T.BoxGeometry(.26, .12, .62), '#222', 0, .84, -.18);
    const tailc = add(new T.BoxGeometry(.22, .1, .35), c, 0, .86, -.62); tailc.rotation.x = -.25; add(new T.BoxGeometry(.04, .3, .5), c, 0, .6, -.78).rotation.x = .1;
    for (const s of [-1, 1]) { add(new T.CylinderGeometry(.025, .025, .78, 6), '#c0c6cc', s * .09, .72, .74).rotation.x = -.3; add(new T.CylinderGeometry(.05, .045, .7, 8), '#c0c6cc', s * .2, .44, -.5).rotation.x = Math.PI / 2 - .1; }
    const hb = add(new T.CylinderGeometry(.022, .022, .7, 6), '#222', 0, 1.08, .6); hb.rotation.z = Math.PI / 2; add(new T.SphereGeometry(.11, 10, 8), new T.MeshBasicMaterial({ color: '#fff6c8' }), 0, .98, .86); add(new T.BoxGeometry(.5, .03, .6), c, 0, .75, .76).rotation.x = .2;
    add(new T.BoxGeometry(.18, .06, .04), new T.MeshBasicMaterial({ color: '#ff3020' }), 0, .84, -.84); }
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
  let roll = 0, step = 0;
  /* 한 틀: 움직인 거리(ds, m)와 빠르기 비율(sp 0~1) */
  out.userData.anim = (ds, sp) => { roll += ds; step += ds; for (const w of wheels) w.p.rotation.x = roll / w.r;
    legs.forEach((p, i) => p.rotation.x = sp > .05 ? Math.sin(step * 2.4 + (i === 0 || i === 3 ? 0 : Math.PI)) * .55 * Math.min(1, sp) : 0);
    for (const t of tails) t.rotation.y = Math.sin(step * 2.4) * .35 * Math.min(1, sp + .2);
    if (hov) { const b = Math.sin(performance.now() / 260) * .035; hov.position.y = .45 + b; hov.rotation.z = Math.sin(performance.now() / 500) * .03; glow.scale.setScalar(1 - b * 2); } };
  return out;
}
/* 탄 사람 자세: 앉기(다리 앞으로) · 걸터앉기(말) · 서기(킥보드), 팔은 손잡이 쪽으로. 페달은 다리를 번갈아 */
export function poseRider(av, k, t, sp) { const v = VEH[k]; if (!v || !av) return; const [L0, L1] = av.legs, [A0, A1] = av.arms; av.body.position.y = 0; av.body.rotation.x = 0;
  if (v.stand) { L0.rotation.x = L1.rotation.x = 0; L0.rotation.z = L1.rotation.z = 0; A0.rotation.x = A1.rotation.x = -1.1; A0.rotation.z = -.15; A1.rotation.z = .15; av.body.rotation.x = .08;
    if (v.balance) { A0.rotation.x = A1.rotation.x = -.1; A0.rotation.z = -1.0; A1.rotation.z = 1.0; L0.rotation.x = L1.rotation.x = .08; av.body.rotation.x = .12; } return; }
  if (v.straddle) { L0.rotation.x = L1.rotation.x = -.9; L0.rotation.z = -.45; L1.rotation.z = .45; A0.rotation.x = A1.rotation.x = -.8; A0.rotation.z = A1.rotation.z = 0; return; }
  const ped = v.pedal && sp > .05 ? Math.sin(t * 9) * .45 : 0; L0.rotation.x = -1.35 + ped; L1.rotation.x = -1.35 - ped; L0.rotation.z = L1.rotation.z = 0;
  A0.rotation.x = A1.rotation.x = k === 'carriage' ? -.3 : -1.15; A0.rotation.z = -.1; A1.rotation.z = .1; }
