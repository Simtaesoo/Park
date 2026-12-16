/* 학습콘텐츠 체험관 — 3D 세계(땅 · 하늘 · 산 · 광장 · 과목관 · 숲 · 정원)
   - 광장 둘레 둥근 길 바깥에 과목관(halls.js)이 하나씩, 저마다 그 과목다운 건물로 선다.
   - 많은 것(소나무 · 석등)은 한 번에 그리기(InstancedMesh)로 휴대폰에서도 가볍게.
   - 그림자는 내 캐릭터 둘레만(해가 나를 따라다님). 멀리는 안개와 하늘색이 섞인다. */
import { buildZoo } from './zoo.js';
import { buildTemple } from './temple.js';
import { buildSky } from './sky.js';
import { buildCritters } from './critters.js';
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const hue = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

// 달(月) → 계절
export function seasonOf(m) { return m === 12 || m <= 2 ? 'winter' : m <= 5 ? 'spring' : m <= 8 ? 'summer' : 'autumn'; }

export function buildWorld(T, S, R, opt = {}) {
  const W = { BX: 190, BZ: 100 };
  W.season = opt.season || seasonOf(new Date().getMonth() + 1); const winter = W.season === 'winter';
  const LM = new Map(), lam = (c, o) => { const k = c + JSON.stringify(o || {}); if (!LM.has(k)) LM.set(k, new T.MeshLambertMaterial(Object.assign({ color: c }, o))); return LM.get(k); };
  const add = (geo, mat, x, y, z, par, sh) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); if (sh !== false) { m.castShadow = true; m.receiveShadow = true; } (par || S).add(m); return m; };
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  W.lam = lam; W.add = add; W.tex = tex;

  /* ── 빛 · 하늘 · 안개 (시각에 따라) ── */
  const h = new Date().getHours(), night = h < 6 || h >= 19, eve = !night && h >= 16, morn = !night && h < 9;
  const SKY = night ? ['#1d2a4a', '#5a6a8c'] : eve ? ['#6f8fc4', '#f6c79a'] : morn ? ['#8fb3df', '#f7e3c8'] : ['#7fb0e6', '#eef0e6'];
  S.fog = new T.Fog(SKY[1], 45, 230); S.background = new T.Color(SKY[1]);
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
  const ridge = (r, n, hgt, col) => { const g = new T.Group(); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + rnd(-.05, .05), hh = hgt * rnd(.55, 1.15), cx = Math.cos(a) * r, cz = Math.sin(a) * r * .8, edge = Math.hypot(Math.max(0, Math.abs(cx) - W.BX - 8), Math.max(0, Math.abs(cz) - W.BZ - 8)), m = new T.Mesh(new T.ConeGeometry(Math.min(hh * rnd(1.6, 2.6), edge / (1 - 4 / hh)), hh, 5 + (i % 3)),   /* 산기슭이 걷는 곳(경계 + 8) 안으로 들어오지 않게 밑동 반지름을 줄인다 */ new T.MeshBasicMaterial({ color: col, fog: false }));
    m.position.set(Math.cos(a) * r, hh / 2 - 4, Math.sin(a) * r * .8); m.rotation.y = rnd(0, 3); g.add(m); } S.add(g); };
  const mix = (a, b, t) => new T.Color(a).lerp(new T.Color(b), t), pale = c => winter ? mix(c, '#eef2f0', .3) : c;  // 겨울엔 산빛을 살짝 희게
  ridge(330, 44, 70, pale(mix('#6f8a76', SKY[1], night ? .5 : .55))); ridge(290, 38, 52, pale(mix('#5f7b66', SKY[1], night ? .4 : .38))); ridge(250, 30, 34, pale(mix('#58745d', SKY[1], night ? .35 : .22)));

  /* ── 땅: 풀밭 · 길 · 광장 ── */
  const grass = tex(256, 256, (g, w, hh) => { g.fillStyle = '#b9cc8c'; g.fillRect(0, 0, w, hh); for (let i = 0; i < 4200; i++) { const c = ['#a9c07c', '#c6d69a', '#b2c784', '#d0dca8', '#9fb874'][i % 5]; g.fillStyle = c; g.globalAlpha = rnd(.25, .6); g.fillRect(rnd(0, w), rnd(0, hh), rnd(1, 3), rnd(1, 4)); } if (winter) { g.globalAlpha = .35; g.fillStyle = '#eef2f0'; g.fillRect(0, 0, w, hh); g.globalAlpha = 1; } });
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
    { id: 'rest', name: '쉼터 숲', x: 0, z: -68, w: 40, d: 36, col: '#c5d6a8' },
    { id: 'gar', name: '선생님 정원', x: 0, z: 66, w: 44, d: 30, col: '#dfe4bf' },
    { id: 'obby', name: '점프 코스', x: -70, z: 38, w: 56, d: 40, col: '#bcdbe8' },
    { id: 'fun', name: '놀이공원', x: 72, z: 6, w: 48, d: 52, col: '#f2d0c8' },
    { id: 'fun2', name: '놀이공원 동쪽', x: 143, z: 30, w: 94, d: 112, col: '#f2d0c8' },
    { id: 'arena', name: '물풍선 섬', x: 70, z: 60, w: 52, d: 50, col: '#bfe3ee' },
    { id: 'yard', name: '학교 운동장', x: -70, z: -46, w: 42, d: 56, col: '#e6d3a8' },
    { id: 'party', name: '파티 쇼 무대', x: -58, z: 6, w: 18, d: 14, col: '#f6d3e4' },
    { id: 'zoo', name: '체험관 동물원', x: 110, z: -64, w: 148, d: 68, col: '#cfdca8' },
    { id: 'temple', name: '산사 청람사', x: -140, z: 0, w: 64, d: 60, col: '#d9cfb4' },
    { id: 'tpath', name: '산사 가는 길', x: -80, z: -3, w: 58, d: 6, col: '#e6d4ac' },
  ];
  const Z = W.Z = Object.fromEntries(ZONES.map(z => [z.id, z]));
  road(0, -52, 0, 52, 5);   // 남북 큰길(쉼터 숲 ↔ 광장 ↔ 정원)
  { const t = sand.clone(); t.needsUpdate = true; t.repeat.set(16, 2); const ring = add(new T.RingGeometry(31, 36, 96, 1), new T.MeshLambertMaterial({ map: t }), 0, .022, 0, S, false); ring.rotation.x = -Math.PI / 2; ring.receiveShadow = true; }   // 과목관을 잇는 둥근 길
  for (const sx of [-1, 1]) road(sx * 15, 0, sx * 31, 0, 4);   // 광장 → 둥근 길(동 · 서)
  road(36, 0, 50, 0, 4);   // 둥근 길 → 놀이공원 입구(동쪽)
  road(50, 0, 150, 0, 4); road(118, 0, 118, 72, 3); road(104, 46, 118, 46, 3); road(118, 55.5, 132, 55.5, 3); road(113, 61, 118, 61, 3);   /* 놀이공원 안 큰길 · 자이로드롭 · 바이킹 · 회전 그네로 가는 길 */
  road(31, 18, 51, 42, 3);   // 둥근 길 → 물풍선 배틀 섬(북동쪽)
  road(-31, 0, -50, 0, 4);   /* 둥근 길 → 퀴즈 파티 쇼 무대(서쪽) */
  road(-50, 0, -54, -3, 3.4); road(-54, -3, -110, -3, 3.4); road(-110, -3, -113, 0, 3.4);   /* 파티 쇼 무대 → 산사 일주문(서쪽 끝) */
  road(-31, -18, -57, -33, 3);   // 둥근 길 → 운동장(서남쪽, 과목관 두 채 사이 210°)

  /* ── 글씨 팻말 ── */
  const sprite = (lines, w = 512, hh = 140, bg = 'rgba(255,251,242,.95)', scale = 1) => { const t = tex(w, hh, (g) => { g.fillStyle = bg; g.beginPath(); g.roundRect(4, 4, w - 8, hh - 8, 24); g.fill(); g.strokeStyle = 'rgba(42,26,18,.22)'; g.lineWidth = 4; g.stroke(); g.textAlign = 'center';
    lines.forEach(([txt, size, col], i) => { g.font = `700 ${size}px system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif`; g.fillStyle = col || '#2a1a12'; let s = txt; while (g.measureText(s).width > w - 30 && s.length > 2) s = s.slice(0, -2) + '…'; g.fillText(s, w / 2, (hh / (lines.length + 1)) * (i + 1) + size * .35); }); });
    const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(w / 100 * scale, hh / 100 * scale, 1); s.renderOrder = 2; return s; };
  W.sprite = sprite;
  /* ── 퀴즈 파티 쇼 무대(서쪽 길 끝, 게임은 public/g3/party.js 의 따로 꾸민 무대에서) ── */
  { const PX = -58, PZ = 6; add(new T.CylinderGeometry(5.2, 5.6, .5, 40), lam('#f4a6c8'), PX, .25, PZ); add(new T.CylinderGeometry(4.4, 4.4, .56, 40), lam('#fff2c6'), PX, .28, PZ);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, x = PX + Math.cos(a) * 5, z = PZ + Math.sin(a) * 5;
      for (let k = 0; k < 6; k++) add(new T.CylinderGeometry(.22, .22, .5, 12), lam(k % 2 ? '#ffffff' : ['#e84a8a', '#3ab0e0', '#f2b42a'][i % 3]), x, .75 + k * .5, z);
      add(new T.SphereGeometry(.42, 16, 12), lam(['#e84a8a', '#3ab0e0', '#f2b42a'][i % 3]), x, 3.9, z); }
    const s = sprite([['🎪 퀴즈 파티 쇼', 60], ['12명이 겨루는 장애물 퀴즈 쇼', 34, '#8a3a5a']], 560, 170, undefined, .9); s.position.set(PX, 5.6, PZ); S.add(s);
    W.PARTY = { x: -50, z: 0, stage: { x: PX, z: PZ, r: 5.6 } }; }

  { const s = sprite([['⛰️ 산사 가는 길', 52], ['청람사 · 범종 · 명상', 28, '#725334']], 420, 120, undefined, .6); s.position.set(-56, 3.2, -6.2); S.add(s); add(new T.CylinderGeometry(.1, .12, 2.4, 8), lam('#6a4a2a'), -56, 1.2, -6.2); }
  for (const [x, z, name] of [[0, -50, '쉼터 숲'], [0, 50, '선생님 정원']]) { const s = sprite([[name, 56]], 380, 100, undefined, .7); s.position.set(x + 4.2, 3, z); S.add(s); add(new T.CylinderGeometry(.1, .12, 2.4, 8), lam('#6a4a2a'), x + 4.2, 1.2, z); }

  const glowTex = tex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(255,200,110,1)'); r.addColorStop(1, 'rgba(255,200,110,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  /* ── 과목관: 광장 둘레 12자리(30° 간격) 중 11자리. 앞(문)은 광장 쪽. 한 자리는 놀이공원 입구로 비워 둠 ── */
  W.HALLS = [];
  W.addHalls = (list) => list.forEach((h, k) => {
    const a = (15 + 30 * (k >= 6 ? k + 1 : k)) * Math.PI / 180 + Math.PI / 2, R0 = 44, x = Math.cos(a) * R0, z = Math.sin(a) * R0;
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-x, -z); S.add(g);
    const n = h.games.filter(x => x.dir).length, tag = h.kind === 'grade' ? h.games.map(x => x.gr).join('·') : h.games.map(x => x.gr).join(' · ');
    hall(g, h); const sp = sprite([[h.ic + ' ' + h.name, 58], [`${tag} · ${n ? `게임 ${n}개` : '준비 중'}`, 32, n ? '#7a5a2a' : '#9a8a7a']], 480, 140, undefined, .85); sp.position.set(0, 9.2, 0); g.add(sp);
    if (n) { const gl = new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: .45 })); gl.scale.set(7, 5, 1); gl.position.set(0, 2.2, 4.2); g.add(gl); }
    SOLID.push({ x, z, hw: 4.7, hd: 3.7, ry: g.rotation.y });
    W.HALLS.push(Object.assign({}, h, { x, z, fx: Math.cos(a) * 37.5, fz: Math.sin(a) * 37.5, g }));
  });
  function hall(g, h) {   // 과목다운 건물(크기 약 8 × 6). 문(+z 쪽)이 광장을 본다
    const c = h.col, wall = '#f3ead6', st = h.style, pillar = (px, pz, hh = 3.4, col = '#9a3426') => add(new T.CylinderGeometry(.2, .22, hh, 10), lam(col), px, hh / 2, pz, g);
    add(new T.BoxGeometry(9, .5, 7), lam('#cdbf9f'), 0, .25, 0, g); add(new T.BoxGeometry(2, .25, 1.2), lam('#cdbf9f'), 0, .12, 4, g);   // 기단 · 계단
    if (st === 'hanok' || st === 'pavilion') {
      add(new T.BoxGeometry(7, 3.2, 4.6), lam(wall), 0, 2.1, -.2, g); for (const px of [-3.2, -1.1, 1.1, 3.2]) pillar(px, 2.2, 3.4, '#8a2e22');
      add(new T.BoxGeometry(1.6, 2.2, .1), lam(c), 0, 1.6, 2.15, g);
      const r = add(hanokRoof(), lam(st === 'pavilion' ? '#7a2a22' : '#4a4f55'), 0, 3.8, 0, g); r.scale.set(1.75, 1.35, 1.7); add(new T.BoxGeometry(7.8, .3, .4), lam('#2f3338'), 0, 5.4, 0, g);
      if (st === 'pavilion') { add(new T.BoxGeometry(3.4, 1.4, 2.6), lam(wall), 0, 5.9, 0, g); const r2 = add(hanokRoof(), lam('#7a2a22'), 0, 6.5, 0, g); r2.scale.set(1, .9, 1); }
    } else if (st === 'dome') {
      add(new T.CylinderGeometry(3.6, 3.8, 3.4, 32), lam(wall), 0, 2.2, 0, g); add(new T.SphereGeometry(3.7, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), lam('#e8eef6'), 0, 3.9, 0, g);
      add(new T.BoxGeometry(.9, 3.4, .2), lam('#2a3a5a'), 0, 5.4, 3.1, g).rotation.x = -.6; add(new T.BoxGeometry(1.6, 2.3, .1), lam(c), 0, 1.65, 3.75, g);
    } else if (st === 'pyramid') {
      add(new T.BoxGeometry(7, 2.8, 5.4), lam(wall), 0, 1.9, 0, g); const p = add(new T.ConeGeometry(5, 4.6, 4), new T.MeshLambertMaterial({ color: c, transparent: true, opacity: .88 }), 0, 5.6, 0, g); p.rotation.y = Math.PI / 4;
      add(new T.BoxGeometry(1.6, 2.1, .1), lam('#2a3a5a'), 0, 1.55, 2.75, g); for (const s2 of [-1, 1]) add(new T.TorusGeometry(.55, .09, 8, 3), lam('#f0c040'), s2 * 2.3, 2.1, 2.76, g);
    } else if (st === 'modern') {
      add(new T.BoxGeometry(7.4, 5.2, 5), lam('#e6e8ec'), 0, 3.1, 0, g); for (const y of [2.1, 3.6]) add(new T.BoxGeometry(6.6, .7, .1), lam('#9fd8ff', { emissive: '#3a9adf', emissiveIntensity: .6 }), 0, y, 2.52, g);
      add(new T.BoxGeometry(7.8, .3, 5.4), lam(c), 0, 5.85, 0, g); add(new T.CylinderGeometry(.06, .06, 2.4, 6), lam('#3a3a3a'), 2.6, 7.2, 0, g); add(new T.SphereGeometry(.2, 10, 8), lam('#ff5a4a', { emissive: '#ff2010', emissiveIntensity: .8 }), 2.6, 8.4, 0, g);
    } else if (st === 'shell') {
      add(new T.BoxGeometry(7.6, .9, 5), lam(wall), 0, .95, 0, g); const sh = add(new T.SphereGeometry(4.2, 32, 16, -Math.PI / 2, Math.PI, 0, Math.PI / 2), new T.MeshLambertMaterial({ color: '#f6efe2', side: T.DoubleSide }), 0, 1.4, -1, g); sh.scale.set(1, 1.15, 1);
      add(new T.TorusGeometry(4.2, .12, 6, 24, Math.PI), lam(c), 0, 1.4, -1, g);
      for (let i = -2; i <= 2; i++) add(new T.BoxGeometry(.18, .9 + Math.abs(i) * .1, .18), lam('#2a2a2a'), i * .9, 1.85, .6, g);
    } else if (st === 'globe') {
      add(new T.BoxGeometry(6.6, 2.6, 5), lam(wall), 0, 1.8, 0, g); const gb = add(new T.SphereGeometry(2.4, 28, 18), lam(c), 0, 5.6, 0, g); gb.rotation.z = .4;
      add(new T.TorusGeometry(2.7, .1, 8, 40), lam('#d8b050'), 0, 5.6, 0, g).rotation.set(Math.PI / 2, .4, 0); add(new T.BoxGeometry(1.6, 2, .1), lam('#2a3a5a'), 0, 1.5, 2.55, g);
      for (const [la, lo] of [[.3, .5], [-.4, 2], [.6, 3.6], [-.1, 5]]) add(new T.SphereGeometry(.7, 10, 8), lam('#6aa84a'), Math.cos(lo) * 2.1 * Math.cos(la), 5.6 + Math.sin(la) * 2.1, Math.sin(lo) * 2.1 * Math.cos(la), g).scale.set(1, .5, 1);
    } else if (st === 'gable') {
      add(new T.BoxGeometry(6.8, 3.4, 5), lam('#efe3cf'), 0, 2.2, 0, g); const r = add(new T.CylinderGeometry(.01, 3.6, 2.2, 4, 1), lam(c), 0, 5, 0, g); r.rotation.y = Math.PI / 4; r.scale.set(1.35, 1, .95);
      add(new T.BoxGeometry(1.8, 6.6, 1.8), lam('#e6d8bf'), 2.6, 3.8, 1, g); add(new T.ConeGeometry(1.4, 1.6, 4), lam(c), 2.6, 7.9, 1, g).rotation.y = Math.PI / 4;
      add(new T.CylinderGeometry(.6, .6, .1, 24), lam('#fffaf0'), 2.6, 6, 1.95, g).rotation.x = Math.PI / 2; add(new T.BoxGeometry(1.4, 2.1, .1), lam('#2a3a5a'), -.8, 1.55, 2.55, g);
    } else {   // atelier
      add(new T.BoxGeometry(7, 3.6, 5), lam('#f7f2e8'), 0, 2.3, 0, g); const r = add(new T.BoxGeometry(7.6, .3, 5.8), lam(c), 0, 4.6, -.4, g); r.rotation.x = -.28;
      add(new T.BoxGeometry(4.4, 2.2, .1), lam('#bfe6ff', { emissive: '#5aa0d0', emissiveIntensity: .25 }), -.6, 2.6, 2.52, g);
      ['#e0503a', '#f0c040', '#3a9a6a', '#3a6ad6', '#a050c0'].forEach((cc, i) => add(new T.CylinderGeometry(.32, .32, .1, 16), lam(cc), 2.6 + Math.cos(i * 1.2) * .7, 3 + Math.sin(i * 1.2) * .7, 2.56, g).rotation.x = Math.PI / 2);
    }
  }
  /* 기와 맞배지붕: 처마 끝이 살짝 들린 단면을 옆으로 길게 밀어 만든다(용마루는 따로) */
  function hanokRoof() { const sh = new T.Shape(); sh.moveTo(-2.15, .05); sh.quadraticCurveTo(-1.3, -.05, -.25, 1.15); sh.lineTo(.25, 1.15); sh.quadraticCurveTo(1.3, -.05, 2.15, .05); sh.lineTo(2.05, -.18); sh.quadraticCurveTo(1.2, -.25, 0, .82); sh.quadraticCurveTo(-1.2, -.25, -2.05, -.18); sh.closePath();
    const g = new T.ExtrudeGeometry(sh, { depth: 4.4, bevelEnabled: false, curveSegments: 8 }); g.translate(0, 0, -2.2); g.rotateY(Math.PI / 2); return g; }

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
  const pond = add(new T.CircleGeometry(6.5, 48), new T.MeshLambertMaterial({ color: '#7fb8c9', emissive: '#1f5a70', emissiveIntensity: .12 }), 0, .04, -70, S, false); pond.rotation.x = -Math.PI / 2; pond.scale.set(1.3, 1, 1); W.water.push(pond.material);
  const BENCH = W.BENCH = [{ x: -8, z: -62 }, { x: 8, z: -62 }];
  for (const b of BENCH) { add(new T.BoxGeometry(2.4, .14, .7), lam('#8a5a2b'), b.x, .55, b.z); add(new T.BoxGeometry(2.4, .6, .12), lam('#8a5a2b'), b.x, .9, b.z - .33); for (const s of [-1, 1]) add(new T.BoxGeometry(.12, .55, .6), lam('#5a3a22'), b.x + s, .27, b.z); }
  { const g = new T.Group(); g.position.set(12, 0, -74); S.add(g); for (const [dx, dz] of [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]]) add(new T.CylinderGeometry(.14, .16, 2.8, 8), lam('#9a3426'), dx, 1.4, dz, g);
    add(new T.BoxGeometry(4.4, .4, 4.4), lam('#8a6a42'), 0, .2, 0, g); const r = add(new T.ConeGeometry(3.9, 1.6, 4), lam('#4a4f55'), 0, 3.5, 0, g); r.rotation.y = Math.PI / 4; }

  /* ── 막힌 곳: 걸어서 못 들어가는 곳(연못 · 분수 · 건물). 나무 다리는 걸을 수 있다 ── */
  W.ROUND = [{ x: 70, z: 60, r: 20 }, { x: 132, z: 62, r: 3.4 }, { x: 113, z: 72, r: 3.9 }];
  W.ROUND.push(W.PARTY.stage);   /* 퀴즈 파티 쇼 무대 */   /* 물풍선 섬 · 자이로드롭 탑 · 회전 그네 탑 */
  const SOLID = W.SOLID = [{ x: 12, z: -74, hw: 2.4, hd: 2.4 }, { x: 112, z: 46, hw: 6.2, hd: 7.5 }];   /* 정자 기단 · 바이킹 틀 (아래에서 본관 · 조회대 · 과목관이 더해짐) */
  W.ZOO = buildZoo(T, S, W, opt);
  W.TEMPLE = buildTemple(T, S, W, opt);
  W.SKY = buildSky(T, S, W, opt); W.CRIT = buildCritters(T, S, W, opt);   /* B급: 하늘 유니콘 · 고래 · UFO, 대왕 고무오리 · 광장 비둘기 */   // 서쪽 끝 산자락의 절(청람사)   // 중앙 광장 분수 둘레의 4개 동물 관람장
  W.solid = (x, z, rr = .35) => {
    if (Math.hypot(x, z) < 3.8 + rr) return true;   // 광장 분수
    for (const c of W.ROUND) if (Math.hypot(x - c.x, z - c.z) < c.r + rr) return true;   // 둥근 곳(물풍선 섬)
    if ((x / (8.45 + rr)) ** 2 + ((z + 70) / (6.5 + rr)) ** 2 < 1 && !(Math.abs(x + 3.5) < .9 && z > -65.8)) return true;   // 연못(나무 다리는 빼고)
    for (const b of SOLID) { const dx = x - b.x, dz = z - b.z, c = Math.cos(b.ry || 0), s = Math.sin(b.ry || 0), lx = dx * c - dz * s, lz = dx * s + dz * c; if (Math.abs(lx) < b.hw + rr && Math.abs(lz) < b.hd + rr) return true; }
    return false; };

  /* ── 학교: 본관(시계탑) · 운동장(트랙 · 골대) · 조회대 · 교기 게양대 · 교문 · 농구대 · 철봉 ── */
  { const SX = -71, FZ = -50;   // 운동장 가운데
    const dirt = tex(256, 256, (g, w) => { g.fillStyle = '#dcc394'; g.fillRect(0, 0, w, w); for (let i = 0; i < 2600; i++) { g.fillStyle = ['#cfb47f', '#e6cfa2', '#d2b888'][i % 3]; g.globalAlpha = rnd(.3, .7); g.fillRect(rnd(0, w), rnd(0, w), rnd(1, 3), rnd(1, 3)); } });
    dirt.wrapS = dirt.wrapT = T.RepeatWrapping; dirt.repeat.set(8, 8);
    const field = add(new T.PlaneGeometry(38, 38), new T.MeshLambertMaterial({ map: dirt }), SX, .025, FZ, S, false); field.rotation.x = -Math.PI / 2; field.receiveShadow = true;
    /* 트랙: 흰 선 세 줄(직선 16 m + 반원) · 안쪽은 축구장 */
    const lane = (rx, w) => { const sh = new T.Shape(), L = 8; sh.absarc(L, 0, rx + w, -Math.PI / 2, Math.PI / 2, false); sh.absarc(-L, 0, rx + w, Math.PI / 2, Math.PI * 1.5, false);
      const hole = new T.Path(); hole.absarc(L, 0, rx, -Math.PI / 2, Math.PI / 2, false); hole.absarc(-L, 0, rx, Math.PI / 2, Math.PI * 1.5, false); sh.holes.push(hole);
      const m = add(new T.ShapeGeometry(sh, 32), lam('#fffaf0'), SX, .035, FZ, S, false); m.rotation.x = -Math.PI / 2; };
    lane(7, .12); lane(8.2, .12); lane(9.4, .12);
    { const m = add(new T.PlaneGeometry(.12, 14), lam('#fffaf0'), SX, .036, FZ, S, false); m.rotation.x = -Math.PI / 2; const c = add(new T.RingGeometry(2.6, 2.72, 40), lam('#fffaf0'), SX, .036, FZ, S, false); c.rotation.x = -Math.PI / 2; }
    /* 축구 골대 둘(양 끝) */
    for (const sd of [-1, 1]) { const g = new T.Group(); g.position.set(SX + sd * 13.5, 0, FZ); g.rotation.y = sd * Math.PI / 2; S.add(g);
      for (const px of [-2.5, 2.5]) add(new T.CylinderGeometry(.07, .07, 2.2, 8), lam('#fffaf0'), px, 1.1, 0, g); const bar = add(new T.CylinderGeometry(.07, .07, 5.1, 8), lam('#fffaf0'), 0, 2.2, 0, g); bar.rotation.z = Math.PI / 2;
      const net = add(new T.PlaneGeometry(5, 2.2, 10, 5), new T.MeshBasicMaterial({ color: '#ffffff', wireframe: true, transparent: true, opacity: .5 }), 0, 1.1, -.9, g, false); net.rotation.x = .45; }
    /* 본관: 3층 교사동 + 가운데 시계탑. 앞(창문 · 현관)이 운동장(−z)을 본다 */
    const BZc = -22, facade = tex(1024, 320, (g, w, hh) => { g.fillStyle = '#efe6d4'; g.fillRect(0, 0, w, hh); g.fillStyle = '#d9cdb5'; for (const y of [104, 210]) g.fillRect(0, y, w, 6);
      for (let f = 0; f < 3; f++) for (let k = 0; k < 14; k++) { if (f === 0 && (k === 6 || k === 7)) continue; const x = 18 + k * 72, y = 22 + f * 106;
        g.fillStyle = '#5a6f86'; g.fillRect(x, y, 56, 66); g.fillStyle = '#a9c8de'; g.fillRect(x + 4, y + 4, 22, 58); g.fillRect(x + 30, y + 4, 22, 58);
        g.fillStyle = ['#f1e3b8', '#e8c9c0', '#cfe0c8'][(k + f) % 3]; g.fillRect(x + 4, y + 4, 22, 14); g.fillRect(x + 30, y + 4, 22, 14); }   // 창문 · 커튼
      g.fillStyle = '#6a4a32'; g.fillRect(450, 236, 124, 84); g.fillStyle = '#a9c8de'; g.fillRect(460, 246, 48, 74); g.fillRect(516, 246, 48, 74); });
    const wall = lam('#efe6d4'), front = new T.MeshLambertMaterial({ map: facade }), bld = add(new T.BoxGeometry(34, 10, 7), [wall, wall, lam('#8a8a86'), wall, wall, front], SX, 5, BZc);
    add(new T.BoxGeometry(35, .5, 8), lam('#6f7c86'), SX, 10.2, BZc);   // 옥상 난간
    add(new T.BoxGeometry(5, 14.5, 5), wall, SX, 7.25, BZc + .8); add(new T.BoxGeometry(5.6, .6, 5.6), lam('#6f7c86'), SX, 14.8, BZc + .8);
    const clk = document.createElement('canvas'); clk.width = clk.height = 256; const ct = new T.CanvasTexture(clk); ct.colorSpace = T.SRGBColorSpace;
    const drawClock = () => { const g = clk.getContext('2d'), d = new Date(), H = d.getHours() % 12 + d.getMinutes() / 60, M = d.getMinutes(); g.clearRect(0, 0, 256, 256);
      g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(128, 128, 122, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#2a1a12'; g.stroke();
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.lineWidth = i % 3 ? 4 : 9; g.beginPath(); g.moveTo(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); g.lineTo(128 + Math.sin(a) * 114, 128 - Math.cos(a) * 114); g.stroke(); }
      const hand = (a, l, wd) => { g.lineWidth = wd; g.lineCap = 'round'; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(a) * l, 128 - Math.cos(a) * l); g.stroke(); };
      hand(H / 12 * Math.PI * 2, 62, 12); hand(M / 60 * Math.PI * 2, 92, 7); ct.needsUpdate = true; };
    drawClock(); W.clockAt = -1; W.drawClock = drawClock;
    const face = add(new T.CircleGeometry(1.8, 40), new T.MeshBasicMaterial({ map: ct, transparent: true }), SX, 12, BZc + .8 - 2.52, S, false); face.rotation.y = Math.PI;
    const plate = sprite([['🏫 체험관 학교 본관', 50]], 520, 100, undefined, .75); plate.position.set(SX, 8.1, BZc - 4); S.add(plate);
    add(new T.BoxGeometry(5.6, .3, 2.6), lam('#cdbf9f'), SX, .15, BZc - 4.6); add(new T.BoxGeometry(5.6, .3, .3), lam('#6f7c86'), SX, 3.4, BZc - 5.6);   // 현관 계단 · 차양
    SOLID.push({ x: SX, z: BZc, hw: 17, hd: 3.5 }, { x: SX, z: BZc + .8, hw: 2.5, hd: 2.5 });
    /* 조회대(본관 앞) · 교기 게양대 */
    add(new T.BoxGeometry(5, 1.1, 2.6), lam('#c9b48e'), SX, .55, -29.5); add(new T.BoxGeometry(5.2, .12, 2.8), lam('#8a6a42'), SX, 1.16, -29.5); add(new T.BoxGeometry(1.4, .55, 1), lam('#cdbf9f'), SX, .28, -31.2);
    SOLID.push({ x: SX, z: -29.5, hw: 2.5, hd: 1.3 });
    const flag = tex(192, 128, (g) => { g.fillStyle = '#2f6b4a'; g.fillRect(0, 0, 192, 128); g.strokeStyle = '#f0c850'; g.lineWidth = 5; g.strokeRect(8, 8, 176, 112);   // 교기(학교 깃발): 초록 바탕 · 책 모양 교표
      g.fillStyle = '#f0c850'; g.beginPath(); g.arc(96, 56, 30, 0, 7); g.fill(); g.fillStyle = '#2f6b4a'; g.beginPath(); g.moveTo(74, 48); g.quadraticCurveTo(85, 40, 96, 48); g.quadraticCurveTo(107, 40, 118, 48); g.lineTo(118, 70); g.quadraticCurveTo(107, 62, 96, 70); g.quadraticCurveTo(85, 62, 74, 70); g.fill();
      g.fillStyle = '#fffaf0'; g.font = '700 20px system-ui,sans-serif'; g.textAlign = 'center'; g.fillText('체험관 학교', 96, 112); });
    add(new T.CylinderGeometry(.08, .1, 9, 8), lam('#d8dde2'), SX + 7, 4.5, -28.5); add(new T.SphereGeometry(.16, 10, 8), lam('#e0b040'), SX + 7, 9.1, -28.5);
    const fl = add(new T.PlaneGeometry(1.8, 1.2, 8, 1), new T.MeshLambertMaterial({ map: flag, side: T.DoubleSide }), SX + 7.95, 8.2, -28.5, S, false); W.flag = fl;
    /* 교문: 운동장으로 들어오는 길 끝 */
    for (const [x, z] of [[-55.6, -29.4], [-58.4, -36.6]]) { add(new T.BoxGeometry(.9, 2.4, .9), lam('#b9aa8c'), x, 1.2, z); add(new T.BoxGeometry(1.1, .2, 1.1), lam('#8a7a5c'), x, 2.5, z); SOLID.push({ x, z, hw: .5, hd: .5 }); }
    const gs = sprite([['🏫 체험관 학교', 52], ['운동장 · 투호 · 본관', 28, '#7a5a2a']], 420, 120, undefined, .6); gs.position.set(-55, 3.4, -33); S.add(gs);
    /* 농구대 · 철봉 */
    { const g = new T.Group(); g.position.set(-88, 0, -64); g.rotation.y = 1.2; S.add(g); add(new T.CylinderGeometry(.1, .12, 3.3, 8), lam('#3a5a8a'), 0, 1.65, -.6, g); add(new T.BoxGeometry(1.8, 1.1, .08), lam('#fffaf0'), 0, 3.35, 0, g);
      add(new T.TorusGeometry(.24, .03, 6, 20), lam('#e0603a'), 0, 3.0, .3, g).rotation.x = Math.PI / 2; }
    for (let i = 0; i < 3; i++) { const x = -86 + i * 2.2, hh = 1.2 + i * .35; for (const s2 of [-1, 1]) add(new T.CylinderGeometry(.06, .06, hh, 6), lam('#5a6a7a'), x + s2 * 1, hh / 2, -71); const b = add(new T.CylinderGeometry(.03, .03, 2, 6), lam('#c0c6cc'), x, hh, -71); b.rotation.z = Math.PI / 2; }
  }

  /* ── 소나무 · 석등 (한 번에 그리기) ── */
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), V3 = new T.Vector3(), SCL = new T.Vector3(), E = new T.Euler();
  const busy = (x, z, pad) => Math.hypot(x, z) < 52 + pad || ZONES.some(q => Math.abs(x - q.x) < q.w / 2 + pad && Math.abs(z - q.z) < q.d / 2 + pad) || (Math.abs(x) < 4.5 + pad && Math.abs(z) < 56);
  const trees = [];
  let nf = 0;
  for (let i = 0; i < 4000 && trees.length < 480; i++) {
    const forest = i < 1600 && nf < 170, x = forest ? rnd(-24, 24) : rnd(-W.BX - 40, W.BX + 40), z = forest ? rnd(-88, -54) : rnd(-W.BZ - 40, W.BZ + 40);
    if (forest) { if (Math.hypot((x) / 1.3, z + 70) < 9.5 || BENCH.some(b => Math.hypot(b.x - x, b.z - z) < 3) || Math.hypot(x - 12, z + 74) < 4.5 || Math.abs(x) < 6.5) continue; nf++; }
    else if (busy(x, z, 3)) continue;
    const tree = [x, z, rnd(.8, 1.6), rnd(0, 6)];
    if (z < -86 && z > -102 && x > -26 && x < 35) continue;
    trees.push(tree);
  }
  const IM = (geo, mat, n, sh = true) => { const m = new T.InstancedMesh(geo, mat, n); m.castShadow = sh; m.receiveShadow = true; S.add(m); return m; };
  const trunk = IM(new T.CylinderGeometry(.18, .26, 1.4, 7), lam('#6a4a2a'), trees.length);
  const cones = [[2.2, 1.6, 1.7, '#3d6a44'], [2.6, 1.25, 2.6, '#4a7c4e'], [2.4, .9, 3.4, '#5a8e5a']].map(([hh, r, y, c]) => ({ m: IM(new T.ConeGeometry(r, hh, 8), lam(c), trees.length), y }));
  trees.forEach(([x, z, s, ry], i) => { Q.setFromEuler(E.set(0, ry, 0)); M4.compose(V3.set(x, .7 * s, z), Q, SCL.set(s, s, s)); trunk.setMatrixAt(i, M4); cones.forEach(c => { M4.compose(V3.set(x, c.y * s, z), Q, SCL.set(s, s, s)); c.m.setMatrixAt(i, M4); }); });
  const LAMPS = [];
  for (let t = 40; t <= 50; t += 5) for (const s of [-1, 1]) LAMPS.push([s * 3.4, t], [s * 3.4, -t]);
  for (let k = 0; k < 12; k++) { if (k % 6 === 0) continue; const a = (k * 30) * Math.PI / 180 + Math.PI / 2; LAMPS.push([Math.cos(a) * 37.2, Math.sin(a) * 37.2]); }
  const lb = IM(new T.BoxGeometry(.5, .9, .5), lam('#cfc4ad'), LAMPS.length), lh = IM(new T.BoxGeometry(.55, .35, .55), lam('#ffe6a8', { emissive: '#ffb040', emissiveIntensity: night ? 1.4 : .5 }), LAMPS.length, false), lr = IM(new T.ConeGeometry(.5, .35, 4), lam('#b8ad96'), LAMPS.length);
  LAMPS.forEach(([x, z], i) => { Q.setFromEuler(E.set(0, Math.PI / 4, 0)); M4.compose(V3.set(x, .45, z), Q, SCL.set(1, 1, 1)); lb.setMatrixAt(i, M4); M4.compose(V3.set(x, 1.07, z), Q, SCL.set(1, 1, 1)); lh.setMatrixAt(i, M4); M4.compose(V3.set(x, 1.42, z), Q, SCL.set(1, 1, 1)); lr.setMatrixAt(i, M4); });

  /* ── 선생님 정원: 땅 12칸 (T6 에서 가명 id 마다 나눔) ── */
  W.PLOTS = [];
  for (let i = 0; i < 12; i++) { const c = i % 6, rr = Math.floor(i / 6), mine = i === 2, x = -17 + c * 6.8, z = 61 + rr * 8;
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

  /* ── 흩날리는 꽃잎(계절별: 겨울 눈 · 여름 풀잎 · 가을 단풍 / 밤엔 반딧불, 겨울은 밤에도 눈) ── */
  const SE = W.season, snow = SE === 'winter', fly = night && !snow, SP = snow ? 28 : 30;
  const NP = Math.round((opt.lowEnd ? 120 : 260) * (snow ? 1.5 : 1)), pg = new T.BufferGeometry(), pos = new Float32Array(NP * 3), seed = new Float32Array(NP);
  for (let i = 0; i < NP; i++) { pos[i * 3] = rnd(-SP, SP); pos[i * 3 + 1] = rnd(0, 14); pos[i * 3 + 2] = rnd(-SP, SP); seed[i] = rnd(0, 100); }
  pg.setAttribute('position', new T.BufferAttribute(pos, 3));
  const petalTex = tex(32, 32, (g) => { g.beginPath();
    if (fly) { g.fillStyle = '#fff4a0'; g.ellipse(16, 16, 6, 6, .6, 0, 7); }
    else if (snow) { g.fillStyle = '#ffffff'; g.arc(16, 16, 7, 0, 7); }
    else if (SE === 'summer') { g.fillStyle = '#9fd07a'; g.ellipse(16, 16, 9, 4.5, .6, 0, 7); }
    else if (SE === 'autumn') { g.fillStyle = ['#e8742a', '#c9382a', '#e9a23a'][Math.floor(rnd(0, 3))]; for (let k = 0; k < 10; k++) { const an = k / 10 * 6.283, rr = k % 2 ? 5 : 12; g.lineTo(16 + Math.cos(an) * rr, 16 + Math.sin(an) * rr); } g.closePath(); }
    else { g.fillStyle = '#ffd6e2'; g.ellipse(16, 16, 9, 5, .6, 0, 7); }
    g.fill(); });
  const petals = new T.Points(pg, new T.PointsMaterial({ size: fly ? .32 : snow ? .3 : .42, map: petalTex, transparent: true, depthWrite: false, opacity: .9, blending: fly ? T.AdditiveBlending : T.NormalBlending }));
  S.add(petals);

  /* ── 매 틀: 해 · 꽃잎 · 물결이 나를 따라 ── */
  let tt = 0;
  W.tick = (dt, p) => {
    W.ZOO.tick(dt, p); W.TEMPLE.tick(dt, p); W.SKY.tick(dt, p); W.CRIT.tick(dt, p);
    tt += dt; sun.position.set(p.x + 28, 42, p.z + 18); sun.target.position.set(p.x, 0, p.z); petals.position.set(p.x, 0, p.z);
    const a = pg.attributes.position.array; for (let i = 0; i < NP; i++) { a[i * 3 + 1] -= dt * (fly ? .15 : snow ? .35 : .7); a[i * 3] += Math.sin(tt * .8 + seed[i]) * dt * (snow ? 1.1 : .6); a[i * 3 + 2] += Math.cos(tt * .6 + seed[i]) * dt * .4; if (a[i * 3 + 1] < 0) { a[i * 3 + 1] = rnd(10, 14); a[i * 3] = rnd(-SP, SP); a[i * 3 + 2] = rnd(-SP, SP); } }
    pg.attributes.position.needsUpdate = true;
    for (const m of W.water) m.emissiveIntensity = .12 + Math.sin(tt * 1.7) * .05;
    const mm = new Date().getMinutes(); if (mm !== W.clockAt) { W.clockAt = mm; W.drawClock(); }
    { const a = W.flag.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i) + .9; a.setZ(i, Math.sin(x * 3 - tt * 4) * .12 * x); } a.needsUpdate = true; }
  };
  /* ── 작은 지도 ── */
  W.mini = (g, w, hh, me, others, yaw) => {
    const sx = w / (W.BX * 2 + 10), sz = hh / (W.BZ * 2 + 10), X = x => (x + W.BX + 5) * sx, Y = z => (z + W.BZ + 5) * sz;
    g.clearRect(0, 0, w, hh); g.fillStyle = '#b9cc8c'; g.fillRect(0, 0, w, hh);
    for (const z of ZONES) { g.fillStyle = z.col; g.fillRect(X(z.x - z.w / 2), Y(z.z - z.d / 2), z.w * sx, z.d * sz); }
    g.fillStyle = '#e6d4ac'; g.fillRect(X(-2.5), Y(-52), 5 * sx, 104 * sz); g.strokeStyle = '#e6d4ac'; g.lineWidth = 5 * sx; g.beginPath(); g.ellipse(X(0), Y(0), 33.5 * sx, 33.5 * sz, 0, 0, 7); g.stroke();
    g.fillStyle = '#55834f'; for (const b of W.ZOO.pens) g.fillRect(X(b.x-b.hw), Y(b.z-b.hd), b.hw*2*sx, b.hd*2*sz);
    for (const h of W.HALLS) { g.fillStyle = h.games.some(x => x.dir) ? h.col : '#b8ad96'; g.fillRect(X(h.x) - 3, Y(h.z) - 3, 6, 6); }
    g.fillStyle = '#7a6656'; for (const o of others) g.fillRect(X(o.x) - 1.5, Y(o.z) - 1.5, 3, 3);
    const mx = X(me.x), my = Y(me.z); g.fillStyle = '#d6402a'; g.beginPath(); g.arc(mx, my, 3.5, 0, 7); g.fill();
    g.strokeStyle = '#d6402a'; g.lineWidth = 2; g.beginPath(); g.moveTo(mx, my); g.lineTo(mx - Math.sin(yaw) * 10, my - Math.cos(yaw) * 10); g.stroke();
    return { X, Y, sx, sz };
  };
  return W;
}
