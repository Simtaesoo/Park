/* 산사(山寺) 청람사: 서쪽 끝 산자락의 절 — 일주문 · 천왕문 · 연꽃 연못 · 삼층 석탑 · 석등 · 범종각 · 대웅전 · 삼성각 · 요사채 · 연등 · 뒷산 안개
   - 절 안은 '지역 좌표'로 짓는다: 일주문(입구)이 +z, 대웅전이 −z. 무리 전체를 90° 돌려 입구가 동쪽(광장 쪽)을 본다.
   - 지역 (lx, lz) → 세계 (TX + lz, TZ − lx). 충돌 상자도 이 규칙으로 옮긴다(90° 라 가로 · 세로만 바뀜).
   - 소리(범종 · 목탁 · 싱잉볼 · 바람)는 Web Audio 로 그 자리에서 만든다(파일 없음). */
export const TEMPLE_AT = { x: -140, z: 0 };

export function buildTemple(T, S, W, opt = {}) {
  const { add, lam, sprite, tex } = W, TX = TEMPLE_AT.x, TZ = TEMPLE_AT.z, low = !!opt.lowEnd, night = !!W.night, SE = W.season || 'autumn', winter = SE === 'winter';
  const root = new T.Group(); root.name = 'temple'; root.position.set(TX, 0, TZ); root.rotation.y = Math.PI / 2; S.add(root);
  const wp = (lx, lz) => ({ x: TX + lz, z: TZ - lx });
  const solid = (lx, lz, hw, hd) => { const p = wp(lx, lz); W.SOLID.push({ x: p.x, z: p.z, hw: hd, hd: hw }); };
  const round = (lx, lz, r) => { const p = wp(lx, lz); W.ROUND.push({ x: p.x, z: p.z, r }); };
  const box = new T.BoxGeometry(1, 1, 1), cyl = new T.CylinderGeometry(1, 1, 1, low ? 8 : 12), sph = new T.SphereGeometry(1, low ? 10 : 16, low ? 8 : 12);
  const part = (geo, c, x, y, z, sx, sy, sz, g = root, sh = !low) => { const m = add(geo, typeof c === 'string' ? lam(c) : c, x, y, z, g, sh); m.scale.set(sx, sy, sz); return m; };
  const cube = (c, x, y, z, a, b, d, g) => part(box, c, x, y, z, a, b, d, g);
  const tube = (c, x, y, z, r, h, g) => part(cyl, c, x, y, z, r, h, r, g);
  const ball = (c, x, y, z, a, b = a, d = a, g) => part(sph, c, x, y, z, a, b, d, g);
  const grp = (x, z, ry = 0, g = root) => { const n = new T.Group(); n.position.set(x, 0, z); n.rotation.y = ry; g.add(n); return n; };

  /* ── 재질: 단청 띠 · 꽃살문 · 마당 흙 ── */
  const dan = tex(256, 32, (g, w, h) => { g.fillStyle = '#2f7a5e'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f4f7a'; g.fillRect(0, 0, w, 5); g.fillRect(0, h - 5, w, 5);
    for (let x = 8; x < w; x += 32) { g.fillStyle = '#c23b2a'; g.beginPath(); g.arc(x + 8, h / 2, 9, 0, 7); g.fill(); g.fillStyle = '#f3e7c8'; g.beginPath(); g.arc(x + 8, h / 2, 5, 0, 7); g.fill(); g.fillStyle = '#e9b43a'; g.beginPath(); g.arc(x + 8, h / 2, 2, 0, 7); g.fill(); } });
  dan.wrapS = T.RepeatWrapping;
  const danM = (len) => { const t = dan.clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(len / 1.6)), 1); return new T.MeshLambertMaterial({ map: t }); };
  const door = tex(256, 256, (g, w) => { g.fillStyle = '#8a3a26'; g.fillRect(0, 0, w, w); g.fillStyle = '#d9b98a'; g.fillRect(14, 14, w - 28, w * .62);
    g.strokeStyle = '#7a3220'; g.lineWidth = 3; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(14 + i * 20, 14); g.lineTo(14 + i * 20 - 120, 14 + 160); g.stroke(); g.beginPath(); g.moveTo(14 + i * 20 - 120, 14); g.lineTo(14 + i * 20, 14 + 160); g.stroke(); }
    for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) { g.fillStyle = ['#e98aa0', '#f3d36a', '#9fd0c0'][(i + k) % 3]; g.beginPath(); g.arc(34 + i * 38, 34 + k * 38, 5, 0, 7); g.fill(); }
    g.strokeStyle = '#5a2414'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, w - 20); g.beginPath(); g.moveTo(w / 2, 10); g.lineTo(w / 2, w - 10); g.stroke(); });
  const yard = tex(128, 128, (g, w) => { g.fillStyle = '#e8dcc2'; g.fillRect(0, 0, w, w); for (let i = 0; i < 1400; i++) { g.fillStyle = ['#d8caa8', '#f2e8d2', '#cfc09c', '#bdb7aa'][i % 4]; g.globalAlpha = .55; g.fillRect(Math.random() * w, Math.random() * w, 1.6, 1.6); } if (winter) { g.globalAlpha = .4; g.fillStyle = '#f2f5f4'; g.fillRect(0, 0, w, w); g.globalAlpha = 1; } });
  yard.wrapS = yard.wrapT = T.RepeatWrapping; yard.repeat.set(12, 12);

  /* 처마가 들린 기와지붕(단면을 밀어 만든 맞배) + 용마루 + 처마 밑 단청 + 네 귀 추녀 */
  function roofShape() { const sh = new T.Shape(); sh.moveTo(-2.15, .05); sh.quadraticCurveTo(-1.3, -.05, -.25, 1.15); sh.lineTo(.25, 1.15); sh.quadraticCurveTo(1.3, -.05, 2.15, .05); sh.lineTo(2.05, -.18); sh.quadraticCurveTo(1.2, -.25, 0, .82); sh.quadraticCurveTo(-1.2, -.25, -2.05, -.18); sh.closePath();
    const geo = new T.ExtrudeGeometry(sh, { depth: 4.4, bevelEnabled: false, curveSegments: low ? 5 : 8 }); geo.translate(0, 0, -2.2); geo.rotateY(Math.PI / 2); return geo; }
  const ROOF = roofShape(), tile = lam('#474c53'), ridgeM = lam('#2c3035');
  const snowM = lam('#f4f6f5');   // 겨울 눈 덮개
  function roof(g, y, len, dep, hgt = 1.4) {   // len: 앞면 길이, dep: 처마 깊이
    const r = add(ROOF, tile, 0, y, 0, g, !low); r.scale.set(len / 4.4, hgt, dep / 4.3);
    if (winter) { const sn = add(ROOF, snowM, 0, y + .06, 0, g, false); sn.scale.set(len / 4.4 * .97, hgt, dep / 4.3 * .97); }
    cube(ridgeM, 0, y + 1.15 * hgt + .05, 0, len * .86, .32, .42, g);
    for (const s of [-1, 1]) { const c = cube(ridgeM, s * len * .43, y + 1.15 * hgt + .32, 0, .3, .6, .44, g); c.rotation.z = -s * .35; }   // 치미
    const sof = add(box, danM(len), 0, y - .12, 0, g, false); sof.scale.set(len * .9, .22, dep * .66);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const k = cube('#3a3f46', sx * len * .47, y + .12, sz * dep * .46, .22, .22, 1.1, g); k.rotation.set(sz * .5, 0, 0); }
    return r;
  }
  const pillar = (g, x, z, h, y0 = 0, c = '#9a3426') => tube(c, x, y0 + h / 2, z, .2, h, g);

  /* ── 마당 · 돌담 ── */
  { const m = add(new T.PlaneGeometry(56, 54), new T.MeshLambertMaterial({ map: yard }), 0, .03, -1, root, false); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; }
  { const t = yard.clone(); t.needsUpdate = true; t.repeat.set(1, 6); const m = add(new T.PlaneGeometry(3.4, 34), new T.MeshLambertMaterial({ map: t, color: '#d5c9b0' }), 0, .04, 12, root, false); m.rotation.x = -Math.PI / 2; }   // 돌 깐 참배길
  const wallM = lam('#a89d88'), capM = lam('#50555c');
  const wall = (x1, z1, x2, z2) => { const l = Math.hypot(x2 - x1, z2 - z1), cx = (x1 + x2) / 2, cz = (z1 + z2) / 2, along = Math.abs(x2 - x1) > Math.abs(z2 - z1);
    const a = add(box, wallM, cx, .6, cz, root, !low); a.scale.set(along ? l : .7, 1.2, along ? .7 : l);
    const b = add(box, capM, cx, 1.3, cz, root, false); b.scale.set(along ? l + .2 : 1, .22, along ? 1 : l + .2);
    solid(cx, cz, along ? l / 2 : .35, along ? .35 : l / 2); };
  wall(-27, -28, 27, -28); wall(-27, -28, -27, 24); wall(27, -28, 27, 24); wall(-27, 24, -4, 24); wall(4, 24, 27, 24);

  /* ── 일주문: 기둥 두 개에 무거운 지붕 하나 — '한마음으로 들어오라' ── */
  { const g = grp(0, 29); for (const s of [-1, 1]) { pillar(g, s * 2.5, 0, 4.4, 0, '#8a2e22'); cube('#bdb7aa', s * 2.5, .25, 0, .8, .5, .8, g); solid(s * 2.5, 29, .4, .4); }
    const band = add(box, danM(6), 0, 4.2, 0, g, false); band.scale.set(5.8, .5, .5);
    roof(g, 4.6, 8.4, 4.2, 1.25);
    const plq = tex(256, 96, (c, w, h) => { c.fillStyle = '#1f3c5a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e9b43a'; c.lineWidth = 6; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = '#f3e7c8'; c.textAlign = 'center'; c.font = '700 44px serif'; c.fillText('淸嵐寺', w / 2, 62); });
    const p = add(new T.PlaneGeometry(2, .75), new T.MeshLambertMaterial({ map: plq }), 0, 3.55, .3, g, false); p.rotation.y = 0;
    const s = sprite([['⛰️ 솔바람산 청람사', 52, '#28533e'], ['산사 · 범종 · 명상 · 탑돌이 · 연등', 28, '#725334']], 520, 130, undefined, .7); s.position.set(0, 8.2, 0); g.add(s); }

  /* ── 천왕문: 가운데로 지나가는 문간채(양쪽 칸은 막힘) ── */
  { const g = grp(0, 17); for (const s of [-1, 1]) { cube('#efe3cc', s * 3.3, 1.7, 0, 3.2, 3.4, 3, g); for (const px of [-1.6, 1.6]) pillar(g, s * 3.3 + px, 1.55, 3.4); solid(s * 3.3, 17, 1.7, 1.6); }
    cube('#cdbf9f', 0, .12, 0, 10.4, .24, 3.6, g); const band = add(box, danM(10), 0, 3.55, 0, g, false); band.scale.set(10, .4, 3.2);
    roof(g, 3.85, 11.6, 5.6, 1.2);
    const s = sprite([['천왕문', 44, '#5a2414']], 240, 80, 'rgba(243,231,200,.95)', .5); s.position.set(0, 3.1, 1.75); g.add(s); }

  /* ── 은행나무(노거수) · 소나무 · 단풍 ── */
  const CONE = new T.ConeGeometry(1, 1, 8), pine = (x, z, s = 1) => { tube('#6a4a2a', x, 1.1 * s, z, .2 * s, 2.2 * s); [[2, 1.5, 2.2, '#3d6a44'], [1.6, 1.2, 3.1, '#4a7c4e'], [1.1, 1, 3.9, '#5a8e5a']].forEach(([r, h, y, c]) => { const m = part(CONE, c, x, y * s, z, r * s, h * s, r * s); m.rotation.y = x; }); round(x, z, .35 * s); };
  const mapleC = { winter: '#d9d4cc', spring: '#f4b6c8', summer: '#5f9a52' }[SE];
  const maple = (x, z, c) => { if (mapleC) c = mapleC; tube('#5a3a26', x, 1, z, .16, 2); ball(c, x, 2.6, z, 1.5, 1.1, 1.5); ball(c, x + .6, 2.2, z + .4, .9, .8, .9); round(x, z, .3); };
  { const x = 8, z = 26; tube('#6a4e36', x, 2.2, z, .55, 4.4); for (const [dx, dy, dz, r] of [[0, 5.2, 0, 2.6], [1.4, 4.4, .6, 1.8], [-1.3, 4.6, -.4, 1.9], [0, 6.6, .2, 1.7]]) ball(winter ? '#e4e0d2' : SE === 'summer' ? '#9cb83a' : SE === 'spring' ? '#c6d65a' : '#e8c23a', x + dx, dy, z + dz, winter ? r * .55 : r, winter ? r * .45 : r * .8, winter ? r * .55 : r); round(x, z, .7); }
  for (const [x, z, s] of [[-20, 20, 1.2], [21, 19, 1.1], [-22, 2, 1.3], [22, -6, 1], [-23, -24, 1.4], [23, -25, 1.2], [-8, -26, 1], [9, -26.5, 1.1]]) pine(x, z, s);
  if (winter) { const mm = lam('#f4f6f5'); for (const [x, z, a, b] of [[-25.6, -10, .9, 2.4], [-25.6, 8, .8, 2], [25.6, -14, .9, 2.6], [25.6, 6, .8, 2], [-14, -27.2, 2.4, .9], [12, -27.2, 2.2, .8], [-14, 23.2, 2.2, .8], [14, 23.2, 2, .7]]) { const m = ball(mm, x, .1, z, a, .55, b); m.castShadow = false; } }
  [[-18, 8, '#d9542e'], [18, 10, '#e07a2e'], [-17, -8, '#c8402a'], [6, 21, '#e0602e']].forEach(([x, z, c]) => maple(x, z, c));

  /* ── 연꽃 연못(돌 둘레 · 연잎 · 연꽃 · 비단잉어) ── */
  const POND = { lx: -11, lz: 13, r: 4.2 };
  { const g = grp(POND.lx, POND.lz); const w = add(new T.CircleGeometry(POND.r, 40), new T.MeshLambertMaterial({ color: '#6fa9b8', emissive: '#1f5a70', emissiveIntensity: .14 }), 0, .06, 0, g, false); w.rotation.x = -Math.PI / 2; W.water.push(w.material);
    for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2; ball(i % 3 ? '#a59d8e' : '#8f897d', Math.cos(a) * (POND.r + .2), .18, Math.sin(a) * (POND.r + .2), .55, .32, .45, g); }
    for (let i = 0; i < 11; i++) { const a = i * 2.4, rr = 1 + (i % 4) * .7, x = Math.cos(a) * rr, z = Math.sin(a) * rr; tube('#4f8a4a', x, .09, z, .5 + (i % 3) * .1, .03, g);
      if (i % 2 === 0) { const f = grp(x + .1, z, 0, g); for (let k = 0; k < 6; k++) { const p = ball('#f4a7c0', Math.cos(k) * .12, .3, Math.sin(k) * .12, .09, .2, .07, f); p.rotation.set(Math.sin(k) * .5, 0, -Math.cos(k) * .5); } ball('#f6d65a', 0, .3, 0, .07, .05, .07, f); } }
    round(POND.lx, POND.lz, POND.r + .3); }
  const koi = []; { const g = grp(POND.lx, POND.lz); for (let i = 0; i < 4; i++) { const k = new T.Group(); g.add(k); ball(['#f07a32', '#fff1e0', '#e8503a', '#f4b440'][i], 0, 0, 0, .14, .09, .34, k); ball('#f07a32', 0, 0, -.36, .1, .06, .12, k); k.position.y = .05; koi.push({ k, ph: i * 1.6, r: 1.4 + i * .55, sp: .35 + i * .08 }); } }

  /* ── 삼층 석탑 · 석등 · 향로 ── */
  const PAGODA = { lx: 0, lz: -2 }, granite = lam('#bdb7aa'), granite2 = lam('#a9a396');
  { const g = grp(PAGODA.lx, PAGODA.lz); part(box, granite2, 0, .3, 0, 3, .6, 3, g); part(box, granite, 0, .85, 0, 2.5, .5, 2.5, g); part(box, granite2, 0, 1.2, 0, 2.7, .2, 2.7, g);
    let y = 1.3; [[1.5, 1.1], [1.2, .55], [1, .5]].forEach(([w, h], i) => { part(box, granite, 0, y + h / 2, 0, w, h, w, g); y += h;
      const rf = add(new T.CylinderGeometry(w * .62, w * 1.12, .32, 4), granite2, 0, y + .16, 0, g, !low); rf.rotation.y = Math.PI / 4; y += .32; if (i < 2) { part(box, granite, 0, y + .06, 0, w * .7, .12, w * .7, g); y += .12; } });
    tube('#8f897d', 0, y + .9, 0, .07, 1.8, g); for (const k of [.45, .85, 1.25]) ball('#8f897d', 0, y + k, 0, .2, .12, .2, g); ball('#8f897d', 0, y + 1.85, 0, .14, .14, .14, g);
    round(PAGODA.lx, PAGODA.lz, 1.7); }
  { const g = grp(0, 4); const oct = (r1, r2, h, y, c) => add(new T.CylinderGeometry(r1, r2, h, 8), c, 0, y, 0, g, !low);
    oct(.6, .7, .3, .15, granite2); oct(.18, .2, 1.2, .9, granite); oct(.5, .4, .2, 1.6, granite2);
    oct(.42, .42, .62, 2.01, lam('#ffe6a8', { emissive: '#ffb040', emissiveIntensity: night ? 1.4 : .45 })); add(new T.ConeGeometry(.75, .45, 8), granite2, 0, 2.55, 0, g, !low); ball('#a9a396', 0, 2.86, 0, .14, .14, .14, g); round(0, 4, .7); }
  const INCENSE = { lx: 3.6, lz: -7.8 };
  { const g = grp(INCENSE.lx, INCENSE.lz); tube('#5c5240', 0, .35, 0, .5, .5, g); tube('#4a4232', 0, .64, 0, .56, .08, g); for (const a of [0, 2.1, 4.2]) tube('#4a4232', Math.cos(a) * .4, .12, Math.sin(a) * .4, .07, .24, g); round(INCENSE.lx, INCENSE.lz, .65); }

  /* ── 범종각: 사방이 트인 누각 · 큰 종 · 당목(종 치는 통나무) ── */
  const BELLP = { lx: 11, lz: 1 };
  const bellRig = { swing: 0, log: 0 };
  { const g = grp(BELLP.lx, BELLP.lz); cube('#cdbf9f', 0, .25, 0, 5.8, .5, 5.8, g); for (const sx of [-2.3, 2.3]) for (const sz of [-2.3, 2.3]) pillar(g, sx, sz, 4, .5);
    for (const s of [-1, 1]) { const b = add(box, danM(5), 0, 4.4, s * 2.3, g, false); b.scale.set(5, .4, .35); const b2 = add(box, danM(5), s * 2.3, 4.4, 0, g, false); b2.scale.set(.35, .4, 5); }
    const r = add(new T.ConeGeometry(4.6, 2.2, 4), tile, 0, 5.75, 0, g, !low); r.rotation.y = Math.PI / 4; if (winter) { const sn = add(new T.ConeGeometry(4.6, 2.2, 4), snowM, 0, 5.81, 0, g, false); sn.rotation.y = Math.PI / 4; sn.scale.set(.96, 1, .96); } ball('#2c3035', 0, 6.9, 0, .25, .25, .25, g);
    cube('#6a4a2a', 0, 4.3, 0, 4.6, .3, .3, g);
    const pivot = new T.Group(); pivot.position.set(0, 4.2, 0); g.add(pivot); bellRig.bell = pivot;
    const prof = [[0, -2.3], [1.05, -2.3], [1.12, -2.1], [1, -1.6], [.86, -.6], [.82, -.1], [.6, .1], [0, .12]].map(([x, y]) => new T.Vector2(x, y));
    add(new T.LatheGeometry(prof, low ? 18 : 28), lam('#6e5a34', { emissive: '#2a1c08', emissiveIntensity: .2 }), 0, -.15, 0, pivot, !low);
    for (const y of [-.55, -1.95]) { const b = add(new T.TorusGeometry(.93 + (y < -1 ? .14 : 0), .045, 6, 28), lam('#8a7444'), 0, y, 0, pivot, false); b.rotation.x = Math.PI / 2; }
    { const lotus = add(new T.CylinderGeometry(.16, .16, .04, 16), lam('#8a7444'), 0, -1.6, 1.0, pivot, false); lotus.rotation.x = Math.PI / 2; }   // 당좌(치는 자리)
    const lp = new T.Group(); lp.position.set(0, 4.3, 0); g.add(lp); bellRig.logP = lp;
    for (const x of [-.7, .7]) tube('#c8b48a', x, -.9, 2.2, .02, 1.8, lp);
    const log = tube('#7a5a3a', 0, -1.8, 2.2, .2, 2.2, lp); log.rotation.z = Math.PI / 2;
    solid(BELLP.lx, BELLP.lz, 2.9, 2.9); }

  /* ── 대웅전: 높은 기단 · 계단 · 기둥 여섯 · 꽃살문 · 단청 · 현판 · 풍경 ── */
  const HALL = { lx: 0, lz: -17 };
  const chimes = [];
  { const g = grp(HALL.lx, HALL.lz); part(box, granite2, 0, .45, 0, 20, .9, 11.5, g); part(box, granite, 0, .93, 0, 20.3, .08, 11.8, g);
    for (let i = 0; i < 4; i++) part(box, granite, 0, .11 + i * .22, 5.75 + (4 - i) * .32, 4, .22, .32, g);   // 앞 계단
    cube('#efe3cc', 0, 2.75, -.3, 14, 3.6, 6.4, g);
    const fr = add(new T.PlaneGeometry(12.6, 3.2), new T.MeshLambertMaterial({ map: door }), 0, 2.6, 2.92, g, false); fr.material.map.repeat.set(5, 1); fr.material.map.wrapS = T.RepeatWrapping; fr.material.map.needsUpdate = true;
    for (const x of [-6.6, -3.95, -1.3, 1.3, 3.95, 6.6]) pillar(g, x, 3.25, 3.9, .95);
    const band = add(box, danM(15), 0, 4.75, .3, g, false); band.scale.set(14.6, .6, 6.8);
    roof(g, 5.15, 18.5, 10.6, 1.75);
    const plq = tex(256, 96, (c, w, h) => { c.fillStyle = '#1f3c5a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e9b43a'; c.lineWidth = 6; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = '#f3e7c8'; c.textAlign = 'center'; c.font = '700 46px serif'; c.fillText('大雄殿', w / 2, 64); });
    add(new T.PlaneGeometry(2.4, .9), new T.MeshLambertMaterial({ map: plq }), 0, 4.65, 3.5, g, false);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const c = new T.Group(); c.position.set(sx * 8.7, 4.9, sz * 4.9); g.add(c); tube('#6e5a34', 0, -.3, 0, .015, .6, c); ball('#6e5a34', 0, -.6, 0, .16, .2, .16, c); const f = cube('#6e5a34', 0, -.95, 0, .03, .3, .18, c); f.position.y = -.95; chimes.push({ c, ph: sx * 2 + sz }); }
    solid(HALL.lx, HALL.lz, 10, 5.75);
    const s = sprite([['대웅전', 48, '#5a2414'], ['부처님을 모신 큰 법당', 26, '#725334']], 340, 110, 'rgba(243,231,200,.95)', .55); s.position.set(0, 8.4, 0); g.add(s); }

  /* ── 삼성각 · 요사채(스님들이 지내는 집) ── */
  { const g = grp(-14, -21, .35); cube('#cdbf9f', 0, .3, 0, 5, .6, 4.2, g); cube('#efe3cc', 0, 1.9, 0, 4, 2.6, 3, g); for (const x of [-1.9, 1.9]) pillar(g, x, 1.55, 2.6, .6);
    const b = add(box, danM(4), 0, 3.3, 0, g, false); b.scale.set(4.2, .35, 3.2); roof(g, 3.55, 6, 4.8, 1); solid(-14, -21, 2.6, 2.4); }
  { const g = grp(15, -19, -.2); cube('#cdbf9f', 0, .2, 0, 9, .4, 4.6, g); cube('#f3ead6', 0, 1.7, 0, 8.2, 2.6, 3.6, g); for (const x of [-4, -1.3, 1.3, 4]) pillar(g, x, 1.85, 2.6, .4, '#7a5236');
    roof(g, 3.05, 10.6, 5.6, 1.05); const s = sprite([['요사채', 40, '#5a2414']], 220, 76, 'rgba(243,231,200,.95)', .45); s.position.set(0, 5.6, 0); g.add(s); solid(15, -19, 4.6, 2.5); }

  /* ── 뒷산(절을 감싸는 산 · 바위 · 하얀 봉우리) · 안개 ── */
  { const M = new T.MeshLambertMaterial({ color: '#56795a' }), M2 = new T.MeshLambertMaterial({ color: '#6c8a62' }), snow = lam('#cfd8d2');
    for (const [x, z, r, h, m] of [[-28, -52, 26, 34, M], [6, -60, 32, 46, M], [36, -50, 24, 30, M2], [-50, -40, 20, 22, M2], [56, -38, 20, 24, M]]) {
      const c = add(new T.ConeGeometry(r, h, 9), m, x, h / 2 - .5, z, root, false); c.rotation.y = x;
      const cap = add(new T.ConeGeometry(r * .28, h * .25, 9), snow, x, h - h * .125 - .42, z, root, false); cap.rotation.y = x; round(x, z, r * .85); } }
  const mist = [];
  { const mt = tex(128, 64, (g) => { const r = g.createRadialGradient(64, 32, 4, 64, 32, 62); r.addColorStop(0, 'rgba(255,255,255,.85)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 64); });
    for (let i = 0; i < (low ? 4 : 8); i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: mt, transparent: true, depthWrite: false, opacity: night ? .18 : .5 })); s.scale.set(34, 9, 1); s.position.set(-40 + i * 11, 6 + (i % 3) * 4, -40 - (i % 2) * 8); root.add(s); mist.push({ s, x: s.position.x, ph: i }); } }

  /* ── 연등: 참배길 위 세 줄(27개) + 소원 연등 줄(12칸, 내가 단 것은 이 기기에만) ── */
  const LC = ['#e8503a', '#f48aa8', '#f4c440', '#7cc46a', '#5aa0e0', '#f07a32'];
  const strings = [{ z: 12, y: 3.6, from: -5, to: 5, n: 9 }, { z: 9, y: 3.7, from: -5, to: 5, n: 9 }, { z: 6, y: 3.8, from: -5, to: 5, n: 9 }];
  const WISH = { z: -9.6, y: 3.1, from: -7, to: 7, n: 12 };
  const lanterns = [];
  for (const s of [...strings, WISH]) { const cord = cube('#6a4a2a', (s.from + s.to) / 2, s.y + .32, s.z, s.to - s.from + 1.2, .03, .03); cord.castShadow = false;
    for (const x of [s.from - .6, s.to + .6]) { tube('#6a4a2a', x, (s.y + .3) / 2, s.z, .06, s.y + .3); round(x, s.z, .12); } }
  strings.forEach((s, si) => { for (let i = 0; i < s.n; i++) lanterns.push({ x: s.from + (s.to - s.from) * i / (s.n - 1), y: s.y, z: s.z, c: LC[(i + si * 2) % LC.length], on: true }); });
  for (let i = 0; i < WISH.n; i++) lanterns.push({ x: WISH.from + (WISH.to - WISH.from) * i / (WISH.n - 1), y: WISH.y, z: WISH.z, c: LC[i % LC.length], on: false, wish: true });
  const LG = new T.SphereGeometry(1, 12, 10); LG.scale(.32, .38, .32);
  const lmesh = new T.InstancedMesh(LG, new T.MeshBasicMaterial({ color: '#ffffff' }), lanterns.length); lmesh.castShadow = false; root.add(lmesh);
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), SC = new T.Vector3(), C = new T.Color();
  const nightGlow = night ? 1.15 : 1;
  lanterns.forEach((l, i) => { lmesh.setColorAt(i, C.set(l.c).multiplyScalar(nightGlow)); });
  const STORE = 'park-temple';
  const loadWish = () => { try { return Math.max(0, Math.min(WISH.n, (JSON.parse(localStorage.getItem(STORE)) || {}).wish | 0)); } catch (e) { return 0; } };
  let wishN = loadWish();
  const placeLanterns = (t) => { lanterns.forEach((l, i) => { const on = l.wish ? i - (lanterns.length - WISH.n) < wishN : true; Q.setFromEuler(E.set(Math.sin(t * 1.3 + i) * .08, 0, Math.sin(t * .9 + i * .7) * .1)); M4.compose(V.set(l.x, l.y, l.z), Q, SC.setScalar(on ? 1 : 0)); lmesh.setMatrixAt(i, M4); }); lmesh.instanceMatrix.needsUpdate = true; };
  placeLanterns(0); lmesh.instanceColor.needsUpdate = true;

  /* ── 향 연기 ── */
  const NS = low ? 14 : 28, sg = new T.BufferGeometry(), sp = new Float32Array(NS * 3), sl = new Float32Array(NS);
  for (let i = 0; i < NS; i++) { sl[i] = Math.random() * 4; sp[i * 3] = INCENSE.lx; sp[i * 3 + 1] = .8 + sl[i]; sp[i * 3 + 2] = INCENSE.lz; }
  sg.setAttribute('position', new T.BufferAttribute(sp, 3));
  const smokeT = tex(32, 32, (g) => { const r = g.createRadialGradient(16, 16, 1, 16, 16, 16); r.addColorStop(0, 'rgba(240,240,240,.7)'); r.addColorStop(1, 'rgba(240,240,240,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); });
  root.add(new T.Points(sg, new T.PointsMaterial({ size: .7, map: smokeT, transparent: true, depthWrite: false, opacity: .55 })));

  /* ── 소리: Web Audio 로 만든 범종(맥놀이) · 목탁 · 싱잉볼 · 바람 ── */
  let ac = null, windN = null;
  const ctx = () => { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); } if (ac.state === 'suspended') ac.resume(); return ac; };
  const tone = (a, f, amp, dec, t0, type = 'sine', out) => { const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(amp, t0 + .015); g.gain.exponentialRampToValueAtTime(.0001, t0 + dec); o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + dec + .05); };
  const sound = {
    /* 한국 종의 '맥놀이': 거의 같은 두 높이(110 Hz · 110.9 Hz)가 겹쳐 소리가 웅— 웅— 하고 물결친다 */
    bell(vol = 1) { const a = ctx(); if (!a || vol <= .01) return; const t = a.currentTime, out = a.createGain(); out.gain.value = .32 * vol; out.connect(a.destination);
      for (const [f, amp, d] of [[55, .9, 10], [110, .55, 9], [110.9, .55, 9], [146.6, .3, 6], [220.4, .22, 5], [293, .12, 3.5], [441, .06, 2]]) tone(a, f, amp, d, t, 'sine', out);
      const n = a.createBufferSource(), b = a.createBuffer(1, a.sampleRate * .25, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
      const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 300; n.buffer = b; n.connect(lp); lp.connect(out); n.start(t); },
    moktak(vol = .6) { const a = ctx(); if (!a) return; const t = a.currentTime, out = a.createGain(); out.gain.value = vol; out.connect(a.destination); tone(a, 820, .5, .12, t, 'triangle', out); tone(a, 410, .3, .16, t, 'sine', out); },
    bowl(vol = .35) { const a = ctx(); if (!a) return; const t = a.currentTime, out = a.createGain(); out.gain.value = vol; out.connect(a.destination); for (const [f, amp, d] of [[262, .5, 7], [263.2, .4, 7], [706, .18, 4.5], [1322, .06, 3]]) tone(a, f, amp, d, t, 'sine', out); },
    wind(on) { const a = on ? ctx() : ac; if (!a) return; if (!on) { if (windN) { windN.g.gain.setTargetAtTime(0, a.currentTime, .6); const n = windN; setTimeout(() => n.s.stop(), 2500); windN = null; } return; } if (windN) return;
      const b = a.createBuffer(1, a.sampleRate * 4, a.sampleRate), d = b.getChannelData(0); let v = 0; for (let i = 0; i < d.length; i++) { v = v * .985 + (Math.random() * 2 - 1) * .015; d[i] = v * 6; }
      const s = a.createBufferSource(), lp = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; s.loop = true; lp.type = 'lowpass'; lp.frequency.value = 500; g.gain.value = 0; g.gain.setTargetAtTime(.12, a.currentTime, 1.5); s.connect(lp); lp.connect(g); g.connect(a.destination); s.start(); windN = { s, g }; },
  };

  const API = {
    root, sound,
    BELL: wp(BELLP.lx, BELLP.lz + 4.6), HALL: wp(0, -9.2), PAGODA: Object.assign(wp(PAGODA.lx, PAGODA.lz), { walk: 3.1 }), GATE: wp(0, 31.5), POND: wp(POND.lx, POND.lz + POND.r + 1.4), CENTER: { x: TX, z: TZ },
    pond: Object.assign(wp(POND.lx, POND.lz), { r: POND.r }),
    get wish() { return wishN; }, WISH_MAX: WISH.n,
    /* 종 치기: 당목이 뒤로 갔다가 종을 때리고, 종이 흔들린다 */
    strike(vol = 1) { bellRig.log = 1.6; bellRig.swing = 1; setTimeout(() => sound.bell(vol), 260); },
    addWish() { if (wishN >= WISH.n) return false; wishN++; try { localStorage.setItem(STORE, JSON.stringify({ wish: wishN })); } catch (e) { } placeLanterns(time); return true; },
    feed(px, pz) { feedT = 7; const l = { x: -(pz - TZ), z: px - TX }; feedAt.set(l.x - POND.lx, 0, l.z - POND.lz).clampLength(0, POND.r - .8); },
    tick,
  };
  let time = 0, feedT = 0; const feedAt = new T.Vector3();
  function tick(dt, p) {
    time += dt; if (Math.hypot(p.x - TX, p.z - TZ) > 85) return;
    placeLanterns(time);
    for (const c of chimes) c.c.rotation.z = Math.sin(time * 1.7 + c.ph) * .12, c.c.rotation.x = Math.sin(time * 1.1 + c.ph) * .08;
    for (const m of mist) m.s.position.x = m.x + Math.sin(time * .05 + m.ph) * 6;
    if (feedT > 0) feedT -= dt;
    for (const k of koi) { const a = time * k.sp + k.ph, hx = Math.cos(a) * k.r, hz = Math.sin(a) * k.r;
      if (feedT > 0) { k.k.position.x += (feedAt.x + Math.cos(a * 3) * .4 - k.k.position.x) * dt * 1.5; k.k.position.z += (feedAt.z + Math.sin(a * 3) * .4 - k.k.position.z) * dt * 1.5; }
      else { k.k.position.x += (hx - k.k.position.x) * dt * 2; k.k.position.z += (hz - k.k.position.z) * dt * 2; }
      k.k.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a)) + Math.PI; }
    const a = sg.attributes.position.array; for (let i = 0; i < NS; i++) { sl[i] += dt * .45; if (sl[i] > 4) sl[i] = 0; a[i * 3] = INCENSE.lx + Math.sin(time * .8 + i) * sl[i] * .12; a[i * 3 + 1] = .8 + sl[i]; a[i * 3 + 2] = INCENSE.lz + Math.cos(time * .6 + i) * sl[i] * .1; } sg.attributes.position.needsUpdate = true;
    if (bellRig.log > 0) { bellRig.log = Math.max(0, bellRig.log - dt); const t = 1.6 - bellRig.log; bellRig.logP.rotation.x = t < .25 ? -t * 1.6 : t < .32 ? -.4 + (t - .25) * 6 : Math.sin(t * 6) * .05 * bellRig.log; }
    if (bellRig.swing > 0) { bellRig.swing = Math.max(0, bellRig.swing - dt * .12); bellRig.bell.rotation.x = Math.sin(time * 3.2) * .05 * bellRig.swing; }
  }
  return API;
}

/* 명상 호흡 길잡이: 들숨 4초 · 멈춤 4초 · 날숨 6초(한 번 14초). 걸음과 상관없이 시간만으로 정한다 → 시험하기 쉽다 */
export const BREATH = [['들이쉬어요', 4], ['멈춰요', 4], ['내쉬어요', 6]];
export function breathAt(t) { const T = BREATH.reduce((s, b) => s + b[1], 0); let u = ((t % T) + T) % T; for (let i = 0; i < BREATH.length; i++) { const d = BREATH[i][1]; if (u < d) { const k = u / d; return { i, label: BREATH[i][0], k, scale: i === 0 ? .6 + .4 * k : i === 1 ? 1 : 1 - .4 * k, left: Math.ceil(d - u) }; } u -= d; } }
