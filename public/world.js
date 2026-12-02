/* 학습콘텐츠 체험관 — 3D 세계(땅 · 하늘 · 산 · 마을 · 놀이기구 · 숲 · 정원)
   - 놀이기구는 rides.json(tools/build-rides.mjs 가 science · history 의 수업 앱으로 만듦)에서 저절로 세운다. 단원마다 거리 하나.
   - 많은 것(천막 474채 · 소나무 · 석등)은 한 번에 그리기(InstancedMesh)로 휴대폰에서도 가볍게.
   - 그림자는 내 캐릭터 둘레만(해가 나를 따라다님). 멀리는 안개와 하늘색이 섞인다. */
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const hue = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

export function buildWorld(T, S, R, opt = {}) {
  const W = { BX: 228, BZ: 92 };
  const LM = new Map(), lam = (c, o) => { const k = c + JSON.stringify(o || {}); if (!LM.has(k)) LM.set(k, new T.MeshLambertMaterial(Object.assign({ color: c }, o))); return LM.get(k); };
  const add = (geo, mat, x, y, z, par, sh) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); if (sh !== false) { m.castShadow = true; m.receiveShadow = true; } (par || S).add(m); return m; };
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  W.lam = lam; W.add = add; W.tex = tex;

  /* ── 빛 · 하늘 · 안개 (시각에 따라) ── */
  const h = new Date().getHours(), night = h < 6 || h >= 19, eve = !night && h >= 16, morn = !night && h < 9;
  const SKY = night ? ['#1d2a4a', '#5a6a8c'] : eve ? ['#6f8fc4', '#f6c79a'] : morn ? ['#8fb3df', '#f7e3c8'] : ['#7fb0e6', '#eef0e6'];
  S.fog = new T.Fog(SKY[1], 45, 170); S.background = new T.Color(SKY[1]);
  const hemi = new T.HemisphereLight(night ? 0x9fb0e0 : 0xfff3df, night ? 0x2a3040 : 0x7d8a5a, night ? .9 : 1.55);
  const sun = new T.DirectionalLight(eve ? 0xffc890 : night ? 0xb0c4ff : 0xfff6e8, night ? .45 : 2.1);
  sun.castShadow = true; sun.shadow.mapSize.set(opt.lowEnd ? 1024 : 2048, opt.lowEnd ? 1024 : 2048); const SC = sun.shadow.camera; SC.left = SC.bottom = -26; SC.right = SC.top = 26; SC.near = 1; SC.far = 120; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  S.add(hemi, sun, sun.target); W.sun = sun; W.night = night;
  const sky = new T.Mesh(new T.SphereGeometry(600, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new T.Color(SKY[0]) }, bot: { value: new T.Color(SKY[1]) } },
    vertexShader: 'varying float vy; void main(){ vy = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 bot; varying float vy; void main(){ float t = clamp(pow(max(vy,0.)*1.6,.7),0.,1.); gl_FragColor = vec4(mix(bot, top, t),1.); }' }));
  S.add(sky); W.sky = sky;
  // 먼 산: 겹겹 능선 세 겹(가까울수록 진하게) — 안개를 받지 않고 미리 색을 섞어 둠
  const ridge = (r, n, hgt, col) => { const g = new T.Group(); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + rnd(-.05, .05), hh = hgt * rnd(.55, 1.15), m = new T.Mesh(new T.ConeGeometry(hh * rnd(1.6, 2.6), hh, 5 + (i % 3)), new T.MeshBasicMaterial({ color: col, fog: false }));
    m.position.set(Math.cos(a) * r, hh / 2 - 4, Math.sin(a) * r * .8); m.rotation.y = rnd(0, 3); g.add(m); } S.add(g); };
  const mix = (a, b, t) => new T.Color(a).lerp(new T.Color(b), t);
  ridge(330, 44, 70, mix('#6f8a76', SKY[1], night ? .5 : .55)); ridge(290, 38, 52, mix('#5f7b66', SKY[1], night ? .4 : .38)); ridge(250, 30, 34, mix('#58745d', SKY[1], night ? .35 : .22));

  /* ── 땅: 풀밭 · 길 · 광장 ── */
  const grass = tex(256, 256, (g, w, hh) => { g.fillStyle = '#b9cc8c'; g.fillRect(0, 0, w, hh); for (let i = 0; i < 4200; i++) { const c = ['#a9c07c', '#c6d69a', '#b2c784', '#d0dca8', '#9fb874'][i % 5]; g.fillStyle = c; g.globalAlpha = rnd(.25, .6); g.fillRect(rnd(0, w), rnd(0, hh), rnd(1, 3), rnd(1, 4)); } });
  grass.wrapS = grass.wrapT = T.RepeatWrapping; grass.repeat.set(70, 40);
  const ground = add(new T.PlaneGeometry(W.BX * 2 + 220, W.BZ * 2 + 220), new T.MeshLambertMaterial({ map: grass }), 0, 0, 0); ground.rotation.x = -Math.PI / 2; ground.castShadow = false; W.ground = ground;
  const sand = tex(128, 128, (g, w, hh) => { g.fillStyle = '#e6d4ac'; g.fillRect(0, 0, w, hh); for (let i = 0; i < 900; i++) { g.fillStyle = ['#d9c497', '#efe0bf', '#cfb98a'][i % 3]; g.globalAlpha = rnd(.3, .7); g.fillRect(rnd(0, w), rnd(0, hh), rnd(1, 2.5), rnd(1, 2.5)); } });
  sand.wrapS = sand.wrapT = T.RepeatWrapping;
  const road = (x1, z1, x2, z2, wd) => { const len = Math.hypot(x2 - x1, z2 - z1), t = sand.clone(); t.needsUpdate = true; t.repeat.set(wd / 4, len / 4);
    const m = add(new T.PlaneGeometry(wd, len), new T.MeshLambertMaterial({ map: t }), (x1 + x2) / 2, .02, (z1 + z2) / 2, S, false); m.rotation.x = -Math.PI / 2; m.rotation.z = Math.atan2(x2 - x1, z2 - z1); m.receiveShadow = true; return m; };
  // 광장: 돌 깐 동그라미
  const stone = tex(512, 512, (g, w) => { g.fillStyle = '#e4d6b8'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(120,100,70,.35)'; g.lineWidth = 2; const c = w / 2;
    for (let r = 30; r < c; r += 34) { g.beginPath(); g.arc(c, c, r, 0, 7); g.stroke(); const n = Math.round(r / 9); for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; g.beginPath(); g.moveTo(c + Math.cos(a) * r, c + Math.sin(a) * r); g.lineTo(c + Math.cos(a) * (r + 34), c + Math.sin(a) * (r + 34)); g.stroke(); } }
    for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(90,70,40,${rnd(.02, .08)})`; g.fillRect(rnd(0, w), rnd(0, w), 2, 2); } });
  const plaza = add(new T.CircleGeometry(15, 64), new T.MeshLambertMaterial({ map: stone }), 0, .03, 0, S, false); plaza.rotation.x = -Math.PI / 2; plaza.receiveShadow = true;

  const ZONES = W.ZONES = [
    { id: 'plaza', name: '광장', x: 0, z: 0, w: 30, d: 30, col: '#e4d6b8' },
    { id: 'sci', name: '과학 마을', x: -128, z: 0, w: 194, d: 176, col: '#cfe0cf', gate: -30 },
    { id: 'his', name: '역사 마을', x: 128, z: 0, w: 194, d: 176, col: '#ecd9bf', gate: 30 },
    { id: 'rest', name: '쉼터 숲', x: 0, z: -46, w: 40, d: 36, col: '#c5d6a8' },
    { id: 'gar', name: '선생님 정원', x: 0, z: 44, w: 44, d: 30, col: '#dfe4bf' },
  ];
  const Z = W.Z = Object.fromEntries(ZONES.map(z => [z.id, z]));
  for (const z of ZONES) if (z.id === 'sci' || z.id === 'his') { const m = add(new T.PlaneGeometry(z.w, z.d), lam(z.col), z.x, .015, z.z, S, false); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; }
  road(-31, 0, 31, 0, 5.5); road(0, -30, 0, 30, 5);   // 큰길(동서 · 남북)

  /* ── 글씨 팻말 ── */
  const sprite = (lines, w = 512, hh = 140, bg = 'rgba(255,251,242,.95)', scale = 1) => { const t = tex(w, hh, (g) => { g.fillStyle = bg; g.beginPath(); g.roundRect(4, 4, w - 8, hh - 8, 24); g.fill(); g.strokeStyle = 'rgba(42,26,18,.22)'; g.lineWidth = 4; g.stroke(); g.textAlign = 'center';
    lines.forEach(([txt, size, col], i) => { g.font = `700 ${size}px system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif`; g.fillStyle = col || '#2a1a12'; let s = txt; while (g.measureText(s).width > w - 30 && s.length > 2) s = s.slice(0, -2) + '…'; g.fillText(s, w / 2, (hh / (lines.length + 1)) * (i + 1) + size * .35); }); });
    const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(w / 100 * scale, hh / 100 * scale, 1); s.renderOrder = 2; return s; };
  W.sprite = sprite;

  /* ── 마을 문: 과학은 둥근 아치, 역사는 홍살문 ── */
  for (const [x, kind] of [[-30, 'sci'], [30, 'his']]) {
    const g = new T.Group(); g.position.set(x, 0, 0); g.rotation.y = Math.PI / 2; S.add(g);
    const col = kind === 'sci' ? '#3d8fd6' : '#b0302a';
    for (const s of [-1, 1]) add(new T.CylinderGeometry(.32, .38, 6, 12), lam(col), s * 4.4, 3, 0, g);
    if (kind === 'sci') { const a = add(new T.TorusGeometry(4.4, .3, 10, 32, Math.PI), lam(col), 0, 6, 0, g); a.rotation.z = 0; }
    else { add(new T.BoxGeometry(10, .35, .35), lam(col), 0, 6.2, 0, g); add(new T.BoxGeometry(9, .25, .25), lam(col), 0, 5.5, 0, g); for (let i = -6; i <= 6; i++) add(new T.BoxGeometry(.08, .9, .08), lam(col), i * .6, 6.7, 0, g); add(new T.BoxGeometry(1.2, 1.2, .1), lam('#e8c060'), 0, 7.4, 0, g); }
    const s = sprite([[Z[kind].name, 60]], 420, 110, undefined, .9); s.position.set(x, kind === 'sci' ? 8.6 : 8.8, 0); S.add(s);
  }
  for (const [x, z, name] of [[0, -27, '쉼터 숲'], [0, 27, '선생님 정원']]) { const s = sprite([[name, 56]], 380, 100, undefined, .7); s.position.set(x + 4.2, 3, z); S.add(s); add(new T.CylinderGeometry(.1, .12, 2.4, 8), lam('#6a4a2a'), x + 4.2, 1.2, z); }

  /* ── 광장: 분수 · 종각 · 화단 ── */
  add(new T.CylinderGeometry(3.6, 3.8, .7, 48), lam('#d6c7a6'), 0, .35, 0);
  const water = add(new T.CylinderGeometry(3.15, 3.15, .72, 48), new T.MeshLambertMaterial({ color: '#8ec6da', emissive: '#2a6a8a', emissiveIntensity: .15 }), 0, .37, 0, S, false); W.water = [water.material];
  add(new T.CylinderGeometry(.35, .5, 1.6, 16), lam('#d6c7a6'), 0, .9, 0); add(new T.CylinderGeometry(1.2, .45, .45, 24), lam('#d6c7a6'), 0, 1.75, 0);
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + Math.PI / 8, x = Math.cos(a) * 11.5, z = Math.sin(a) * 11.5; if (Math.abs(Math.cos(a)) > .92 || Math.abs(Math.sin(a)) > .92) continue;
    add(new T.CylinderGeometry(1.5, 1.6, .5, 20), lam('#b79c74'), x, .25, z); ['#e0607a', '#f0c040', '#ffffff', '#a070e0', '#e0607a'].forEach((c, i) => add(new T.SphereGeometry(.28, 10, 8), lam(c), x + Math.cos(i * 1.3) * .8, .7, z + Math.sin(i * 1.3) * .8)); }
  const BELL = W.BELL = { x: 0, z: -9.5 };
  for (const [dx, dz] of [[-1.7, -1.3], [1.7, -1.3], [-1.7, 1.3], [1.7, 1.3]]) add(new T.CylinderGeometry(.16, .18, 3.4, 10), lam('#9a3426'), BELL.x + dx, 1.7, BELL.z + dz);
  add(new T.BoxGeometry(4, .3, 3.2), lam('#6a4a2a'), BELL.x, 3.45, BELL.z);
  const broof = add(new T.ConeGeometry(3.4, 1.5, 4), lam('#4a4f55'), BELL.x, 4.3, BELL.z); broof.rotation.y = Math.PI / 4; broof.scale.set(1, 1, .8);
  const bell = W.bell = new T.Group(); bell.position.set(BELL.x, 3.25, BELL.z); S.add(bell);
  add(new T.LatheGeometry([[0, -1.1], [.62, -1.1], [.6, -.9], [.5, -.3], [.42, 0], [0, .05]].map(([x, y]) => new T.Vector2(x, y)), 24), lam('#7a6a3a'), 0, 0, 0, bell);

  /* ── 쉼터 숲: 연못 · 벤치 · 정자 ── */
  const pond = add(new T.CircleGeometry(6.5, 48), new T.MeshLambertMaterial({ color: '#7fb8c9', emissive: '#1f5a70', emissiveIntensity: .12 }), 0, .04, -48, S, false); pond.rotation.x = -Math.PI / 2; pond.scale.set(1.3, 1, 1); W.water.push(pond.material);
  const BENCH = W.BENCH = [{ x: -8, z: -40 }, { x: 8, z: -40 }];
  for (const b of BENCH) { add(new T.BoxGeometry(2.4, .14, .7), lam('#8a5a2b'), b.x, .55, b.z); add(new T.BoxGeometry(2.4, .6, .12), lam('#8a5a2b'), b.x, .9, b.z - .33); for (const s of [-1, 1]) add(new T.BoxGeometry(.12, .55, .6), lam('#5a3a22'), b.x + s, .27, b.z); }
  { const g = new T.Group(); g.position.set(12, 0, -52); S.add(g); for (const [dx, dz] of [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]]) add(new T.CylinderGeometry(.14, .16, 2.8, 8), lam('#9a3426'), dx, 1.4, dz, g);
    add(new T.BoxGeometry(4.4, .4, 4.4), lam('#8a6a42'), 0, .2, 0, g); const r = add(new T.ConeGeometry(3.9, 1.6, 4), lam('#4a4f55'), 0, 3.5, 0, g); r.rotation.y = Math.PI / 4; }

  /* ── 소나무 · 석등 (한 번에 그리기) ── */
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), V3 = new T.Vector3(), SCL = new T.Vector3(), E = new T.Euler();
  const busy = (x, z, pad) => ZONES.some(q => Math.abs(x - q.x) < q.w / 2 + pad && Math.abs(z - q.z) < q.d / 2 + pad) || (Math.abs(z) < 5 + pad && Math.abs(x) < 34) || (Math.abs(x) < 4.5 + pad && Math.abs(z) < 32);
  const trees = [];
  let nf = 0;
  for (let i = 0; i < 4000 && trees.length < 480; i++) {
    const forest = i < 1600 && nf < 170, x = forest ? rnd(-24, 24) : rnd(-W.BX - 40, W.BX + 40), z = forest ? rnd(-66, -28) : rnd(-W.BZ - 40, W.BZ + 40);
    if (forest) { if (Math.hypot((x) / 1.3, z + 48) < 9.5 || BENCH.some(b => Math.hypot(b.x - x, b.z - z) < 3) || Math.hypot(x - 12, z + 52) < 4.5 || Math.abs(x) < 6.5) continue; nf++; }
    else if (busy(x, z, 3)) continue;
    trees.push([x, z, rnd(.8, 1.6), rnd(0, 6)]);
  }
  const IM = (geo, mat, n, sh = true) => { const m = new T.InstancedMesh(geo, mat, n); m.castShadow = sh; m.receiveShadow = true; S.add(m); return m; };
  const trunk = IM(new T.CylinderGeometry(.18, .26, 1.4, 7), lam('#6a4a2a'), trees.length);
  const cones = [[2.2, 1.6, 1.7, '#3d6a44'], [2.6, 1.25, 2.6, '#4a7c4e'], [2.4, .9, 3.4, '#5a8e5a']].map(([hh, r, y, c]) => ({ m: IM(new T.ConeGeometry(r, hh, 8), lam(c), trees.length), y }));
  trees.forEach(([x, z, s, ry], i) => { Q.setFromEuler(E.set(0, ry, 0)); M4.compose(V3.set(x, .7 * s, z), Q, SCL.set(s, s, s)); trunk.setMatrixAt(i, M4); cones.forEach(c => { M4.compose(V3.set(x, c.y * s, z), Q, SCL.set(s, s, s)); c.m.setMatrixAt(i, M4); }); });
  const LAMPS = [];
  for (let t = 18; t <= 28; t += 5) for (const s of [-1, 1]) { LAMPS.push([t, s * 3.6], [-t, s * 3.6], [s * 3.4, t], [s * 3.4, -t]); }
  const lb = IM(new T.BoxGeometry(.5, .9, .5), lam('#cfc4ad'), LAMPS.length), lh = IM(new T.BoxGeometry(.55, .35, .55), lam('#ffe6a8', { emissive: '#ffb040', emissiveIntensity: night ? 1.4 : .5 }), LAMPS.length, false), lr = IM(new T.ConeGeometry(.5, .35, 4), lam('#b8ad96'), LAMPS.length);
  LAMPS.forEach(([x, z], i) => { Q.setFromEuler(E.set(0, Math.PI / 4, 0)); M4.compose(V3.set(x, .45, z), Q, SCL.set(1, 1, 1)); lb.setMatrixAt(i, M4); M4.compose(V3.set(x, 1.07, z), Q, SCL.set(1, 1, 1)); lh.setMatrixAt(i, M4); M4.compose(V3.set(x, 1.42, z), Q, SCL.set(1, 1, 1)); lr.setMatrixAt(i, M4); });

  /* 기와 맞배지붕: 처마 끝이 살짝 들린 단면을 옆으로 길게 밀어 만든다(용마루는 따로) */
  function hanokRoof() { const sh = new T.Shape(); sh.moveTo(-2.15, .05); sh.quadraticCurveTo(-1.3, -.05, -.25, 1.15); sh.lineTo(.25, 1.15); sh.quadraticCurveTo(1.3, -.05, 2.15, .05); sh.lineTo(2.05, -.18); sh.quadraticCurveTo(1.2, -.25, 0, .82); sh.quadraticCurveTo(-1.2, -.25, -2.05, -.18); sh.closePath();
    const g = new T.ExtrudeGeometry(sh, { depth: 4.4, bevelEnabled: false, curveSegments: 8 }); g.translate(0, 0, -2.2); g.rotateY(Math.PI / 2); return g; }
  /* ── 놀이기구: rides.json → 단원마다 거리 ── */
  const glowTex = tex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(255,200,110,1)'); r.addColorStop(1, 'rgba(255,200,110,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  W.RIDES = []; W.UNITS = [];
  W.addRides = (data) => {
    const SP = { x: 8.2, z: 10 }, byS = { sci: [], his: [] };
    for (const r of data.list || []) (byS[r.s] || (byS[r.s] = [])).push(r);
    const style = { sci: { base: '#fbf8f0', roof: null, door: '#2f6fae' }, his: { base: '#eadcc0', roof: '#4a4f55', door: '#9a3426' } };
    for (const [sid, list] of Object.entries(byS)) {
      const zo = Z[sid]; if (!zo || !list.length) continue; const dir = zo.x < 0 ? -1 : 1, cols = Math.floor((zo.w - 10) / SP.x);
      // 단원 덩어리를 차례로: 단원이 바뀌면 새 줄에서 시작(거리 하나 = 단원 하나)
      // 단원이 바뀌면 칸 하나를 비워 단원 팻말을 세운다(거리 이름표). 줄은 둘씩 서로 마주 본다.
      let col = 0, row = 0, unit = null; const cells = [], next = () => { if (++col >= cols) { col = 0; row++; } };
      for (const r of list) { const key = r.b + '|' + r.u; if (key !== unit) { unit = key; W.UNITS.push({ s: sid, b: r.b, u: r.u, row, col }); next(); } cells.push([r, col, row]); next(); }
      const rows = row + 1, z0 = zo.z - (rows - 1) * SP.z / 2;
      const n = cells.length, st = style[sid];
      const base = IM(new T.BoxGeometry(3.4, 2.1, 2.6), lam(st.base), n), door = IM(new T.BoxGeometry(1.2, 1.4, .08), lam(st.door), n, false);
      const roof = sid === 'his' ? IM(hanokRoof(), lam('#ffffff'), n) : IM(new T.ConeGeometry(2.35, 1.7, 6), lam('#ffffff'), n);
      const ridgeM = sid === 'his' ? IM(new T.BoxGeometry(4.5, .2, .28), lam('#2f3338'), n) : IM(new T.SphereGeometry(.28, 10, 8), lam('#ffd860', { emissive: '#ffb020', emissiveIntensity: .35 }), n);
      const C = new T.Color();
      cells.forEach(([r, c, rw], i) => {
        const xx = dir < 0 ? zo.x + zo.w / 2 - 6 - c * SP.x : zo.x - zo.w / 2 + 6 + c * SP.x, z = z0 + rw * SP.z, face = rw % 2 ? Math.PI : 0;
        Object.assign(r, { i: W.RIDES.length, x: xx, z, face, fx: xx, fz: z + (face ? -1.9 : 1.9), lan: r.lan || 0 });
        Q.setFromEuler(E.set(0, face, 0));
        M4.compose(V3.set(xx, 1.05, z), Q, SCL.set(1, 1, 1)); base.setMatrixAt(i, M4);
        M4.compose(V3.set(xx, .75, z + (face ? -1.33 : 1.33)), Q, SCL.set(1, 1, 1)); door.setMatrixAt(i, M4);
        const hcol = hue(r.b + r.u); C.setHSL((hcol % 360) / 360, sid === 'his' ? .1 : .5, sid === 'his' ? .26 + (hcol % 7) * .012 : .6);
        if (sid === 'his') { M4.compose(V3.set(xx, 2.1, z), Q, SCL.set(1, 1, 1)); roof.setMatrixAt(i, M4); roof.setColorAt(i, C);
          M4.compose(V3.set(xx, 3.28, z), Q, SCL.set(1, 1, 1)); ridgeM.setMatrixAt(i, M4); }
        else { M4.compose(V3.set(xx, 2.95, z), Q, SCL.set(1, 1, 1)); roof.setMatrixAt(i, M4); roof.setColorAt(i, C); M4.compose(V3.set(xx, 3.9, z), Q, SCL.set(1, 1, 1)); ridgeM.setMatrixAt(i, M4); }
        r.col = '#' + C.getHexString(); W.RIDES.push(r);
      });
      roof.instanceColor.needsUpdate = true;
      // 단원 이름 팻말(거리 입구)
      for (const u of W.UNITS.filter(u => u.s === sid)) { const ux = dir < 0 ? zo.x + zo.w / 2 - 6 - u.col * SP.x : zo.x - zo.w / 2 + 6 + u.col * SP.x, uz = z0 + u.row * SP.z;
        const s = sprite([[u.u, 44], [u.b, 30, '#7a6656']], 460, 120, undefined, .6); s.position.set(ux, 3.3, uz); S.add(s); u.x = ux; u.z = uz;
        add(new T.CylinderGeometry(.09, .11, 2.4, 6), lam('#6a4a2a'), ux, 1.2, uz); add(new T.CylinderGeometry(1.1, 1.2, .35, 16), lam('#b79c74'), ux, .17, uz); }
    }
    W.setLan = (r, n) => { r.lan = n; if (!n) { if (r.glow) { S.remove(r.glow); r.glow = null; } return; } if (!r.glow) { r.glow = new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); r.glow.position.set(r.x, 3.2, r.z); S.add(r.glow); } const s = 3 + Math.min(20, n) * .25; r.glow.scale.set(s * 1.3, s, 1); r.glow.material.opacity = clamp(.2 + n * .03, 0, .6); };
    for (const r of W.RIDES) if (r.lan) W.setLan(r, r.lan);
  };
  // 가까운 기구 이름표: 8개를 돌려 씀(474개를 다 그리지 않음)
  const POOL = []; W.signs = (p, c) => { if (!W.RIDES.length) return; const near = W.RIDES.map(r => [Math.hypot(r.x - p.x, r.z - p.z), r]).filter(a => a[0] < 18 && (!c || Math.hypot(a[1].x - c.x, a[1].z - c.z) > 9)).sort((a, b) => a[0] - b[0]).slice(0, 8).map(a => a[1]);
    for (const s of POOL) if (!near.includes(s.r)) { S.remove(s.sp); s.sp.material.map.dispose(); s.sp.material.dispose(); s.r = null; }
    for (let k = POOL.length - 1; k >= 0; k--) if (!POOL[k].r) POOL.splice(k, 1);
    for (const r of near) if (!POOL.some(s => s.r === r)) { const sp = sprite([[r.t, 46], [(r.s === 'sci' ? '과학' : '역사') + ' · ' + r.u, 30, '#7a6656']], 460, 130, undefined, .58); sp.position.set(r.x, 5.1, r.z); S.add(sp); POOL.push({ r, sp }); } };

  /* ── 선생님 정원: 땅 12칸 (T6 에서 가명 id 마다 나눔) ── */
  W.PLOTS = [];
  for (let i = 0; i < 12; i++) { const c = i % 6, rr = Math.floor(i / 6), mine = i === 2, x = -17 + c * 6.8, z = 39 + rr * 8;
    const p = { x, z, mine, owner: null, deco: [], g: new T.Group() }; S.add(p.g);
    add(new T.BoxGeometry(5.6, .2, 6.4), lam(mine ? '#f4dc9c' : '#e8dfc4'), x, .1, z);
    for (const [dx, dz, w, d] of [[0, -3.2, 5.8, .16], [0, 3.2, 5.8, .16], [-2.85, 0, .16, 6.5], [2.85, 0, .16, 6.5]]) add(new T.BoxGeometry(w, .36, d), lam(mine ? '#c9852a' : '#9a8a6a'), x + dx, .18, z + dz);
    const sg = sprite([[mine ? '내 땅' : '빈 땅', 60]], 300, 110, mine ? 'rgba(255,226,160,.95)' : undefined, .32); sg.position.set(x, 1.3, z - 3.5); S.add(sg);
    W.PLOTS.push(p); }
  W.addDeco = (p, t) => {
    if (p.deco.length >= 12) return false;
    const g = new T.Group(); g.position.set(p.x + rnd(-2, 2), .2, p.z + rnd(-2.3, 2.1)); g.rotation.y = rnd(0, 6);
    if (t === 'tree') { add(new T.CylinderGeometry(.1, .14, .8, 6), lam('#6a4a2a'), 0, .4, 0, g); add(new T.ConeGeometry(.6, 1.5, 8), lam('#4b7d50'), 0, 1.4, 0, g); }
    else if (t === 'flower') ['#e0607a', '#f0c040', '#a070e0'].forEach((c, i) => { add(new T.CylinderGeometry(.03, .03, .4, 4), lam('#4b7d50'), (i - 1) * .3, .2, 0, g); add(new T.SphereGeometry(.16, 10, 8), lam(c), (i - 1) * .3, .45, 0, g); });
    else if (t === 'lantern') { add(new T.CylinderGeometry(.05, .05, 1.4, 6), lam('#5a3a22'), 0, .7, 0, g); add(new T.SphereGeometry(.26, 12, 10), lam('#d6402a', { emissive: '#ff5030', emissiveIntensity: .7 }), 0, 1.45, 0, g); }
    else { add(new T.BoxGeometry(1.4, .1, .5), lam('#8a5a2b'), 0, .45, 0, g); for (const s of [-1, 1]) add(new T.BoxGeometry(.1, .45, .45), lam('#5a3a22'), s * .55, .22, 0, g); }
    p.g.add(g); p.deco.push(g); return true;
  };

  /* ── 흩날리는 꽃잎(밤에는 반딧불) ── */
  const NP = opt.lowEnd ? 120 : 260, pg = new T.BufferGeometry(), pos = new Float32Array(NP * 3), seed = new Float32Array(NP);
  for (let i = 0; i < NP; i++) { pos[i * 3] = rnd(-30, 30); pos[i * 3 + 1] = rnd(0, 14); pos[i * 3 + 2] = rnd(-30, 30); seed[i] = rnd(0, 100); }
  pg.setAttribute('position', new T.BufferAttribute(pos, 3));
  const petalTex = tex(32, 32, (g) => { g.fillStyle = night ? '#fff4a0' : '#ffd6e2'; g.beginPath(); g.ellipse(16, 16, night ? 6 : 9, night ? 6 : 5, .6, 0, 7); g.fill(); });
  const petals = new T.Points(pg, new T.PointsMaterial({ size: night ? .32 : .42, map: petalTex, transparent: true, depthWrite: false, opacity: .9, blending: night ? T.AdditiveBlending : T.NormalBlending }));
  S.add(petals);

  /* ── 매 틀: 해 · 꽃잎 · 물결이 나를 따라 ── */
  let tt = 0;
  W.tick = (dt, p) => {
    tt += dt; sun.position.set(p.x + 28, 42, p.z + 18); sun.target.position.set(p.x, 0, p.z); petals.position.set(p.x, 0, p.z);
    const a = pg.attributes.position.array; for (let i = 0; i < NP; i++) { a[i * 3 + 1] -= dt * (night ? .15 : .7); a[i * 3] += Math.sin(tt * .8 + seed[i]) * dt * .6; a[i * 3 + 2] += Math.cos(tt * .6 + seed[i]) * dt * .4; if (a[i * 3 + 1] < 0) { a[i * 3 + 1] = rnd(10, 14); a[i * 3] = rnd(-30, 30); a[i * 3 + 2] = rnd(-30, 30); } }
    pg.attributes.position.needsUpdate = true;
    for (const m of W.water) m.emissiveIntensity = .12 + Math.sin(tt * 1.7) * .05;
  };
  /* ── 작은 지도 ── */
  W.mini = (g, w, hh, me, others, yaw) => {
    const sx = w / (W.BX * 2 + 10), sz = hh / (W.BZ * 2 + 10), X = x => (x + W.BX + 5) * sx, Y = z => (z + W.BZ + 5) * sz;
    g.clearRect(0, 0, w, hh); g.fillStyle = '#b9cc8c'; g.fillRect(0, 0, w, hh);
    for (const z of ZONES) { g.fillStyle = z.col; g.fillRect(X(z.x - z.w / 2), Y(z.z - z.d / 2), z.w * sx, z.d * sz); }
    g.fillStyle = '#e6d4ac'; g.fillRect(X(-31), Y(-2.5), 62 * sx, 5 * sz); g.fillRect(X(-2.5), Y(-30), 5 * sx, 60 * sz);
    g.fillStyle = '#7a6656'; for (const o of others) g.fillRect(X(o.x) - 1.5, Y(o.z) - 1.5, 3, 3);
    const mx = X(me.x), my = Y(me.z); g.fillStyle = '#d6402a'; g.beginPath(); g.arc(mx, my, 3.5, 0, 7); g.fill();
    g.strokeStyle = '#d6402a'; g.lineWidth = 2; g.beginPath(); g.moveTo(mx, my); g.lineTo(mx - Math.sin(yaw) * 10, my - Math.cos(yaw) * 10); g.stroke();
    return { X, Y, sx, sz };
  };
  return W;
}
