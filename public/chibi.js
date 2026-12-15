/* park 데모용 사본: history 저장소 world/chibi.js (2026-12-02 복사) + 오늘날 옷(티셔츠·정장·가디건·후드티·흰 가운) · 모자(야구모자·비니) · 소품(커피잔·책·태블릿) 추가.
   원본을 고치면 이쪽도 맞춘다. */
/* 켜켜섬 사람 — 둥글고 아기자기한 입체 캐릭터 (2026-11-13 선생님: "켜켜섬 캐릭터를 입체형으로 3D 캐릭터 아기자기하게")
   약 2.1등신(큰 머리 · 둥근 몸 · 짧은 팔다리). 얼굴은 머리 구(球)에 그린 그림(눈 · 눈빛 · 눈썹 · 볼 홍조 · 입, 깜빡임은 그림 바꾸기).
   관절: 엉덩이(다리) · 어깨(팔) · 머리. 움직임: 숨쉬기 · 걷기 · 달리기 · 점프 · 캐기(곡괭이질) · 쌓기(팔 뻗기) · 손 흔들기.
   옷은 island-data.js 의 fig(옛 figure.js 옵션)를 그대로 읽는다: coat tunic(저고리 · 바지) · po(도포 — 긴 옷) · dress chima(치마저고리) · vest(발굴 조끼) · apron(작업 앞치마),
   hat gat(조선 갓) · field(발굴 모자) · brim(챙 모자) · hairStyle cap(머리 수건), hairStyle short · braid(땋은 머리) · bun(쪽 찐 머리 + 비녀) · curly · bald.
   복식은 '대략'의 고증: 갓은 넓은 챙 + 높은 대우, 도포는 무릎 아래까지 오는 겉옷, 치마저고리는 짧은 저고리 + 긴 치마, 저고리는 깃 · 동정(흰 띠) · 고름.
   성능: 기하(geometry)는 모두 한 벌만 만들어 함께 쓰고, 재질은 색마다 하나(MeshToonMaterial, 3단 명암). 먼 사람은 작은 부분(손 · 신 · 소품 · 머리 장식)을 숨김(lod).
   대화창 초상화는 작은 렌더러 하나로 찍어 그림 주소(dataURL)로 저장해 다시 쓴다. */
let T = null, GEO = null, GRAD = null;
const MATS = new Map(), FACES = new Map(), CLOTH = new Map();
const mix = (a, b, k) => { const p = h => { if (h.length === 4) h = '#' + [...h.slice(1)].map(c => c + c).join(''); return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); }, A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
function init(THREE) { if (T) return; T = THREE;
  const g = new Uint8Array([90, 170, 255]); GRAD = new T.DataTexture(g, 3, 1, T.RedFormat); GRAD.minFilter = GRAD.magFilter = T.NearestFilter; GRAD.needsUpdate = true;
  const lathe = (pts, n = 20) => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), n, Math.PI);   // 앞(+z)이 그림의 가운데(u=0.5)
  const sph = (r, ws = 20, hs = 14, ps = -Math.PI / 2, pl = Math.PI * 2, ts = 0, tl = Math.PI) => new T.SphereGeometry(r, ws, hs, ps, pl, ts, tl);
  GEO = {
    head: sph(.4, 32, 22), ear: sph(.075, 10, 8), hand: sph(.085, 12, 9), shoe: sph(.1, 12, 8), ball: sph(.1, 12, 9), bun: sph(.13, 14, 10), blob: new T.CircleGeometry(.36, 20),
    hairCap: sph(.425, 30, 14, -Math.PI / 2, Math.PI * 2, 0, Math.PI * .44), hairBack: sph(.43, 24, 12, Math.PI * .85, Math.PI * 1.3, Math.PI * .3, Math.PI * .42),   // 뒤 · 옆 머리(얼굴 앞 ±60°는 비움)
    hairBand: sph(.43, 24, 6, Math.PI * .85, Math.PI * 1.3, Math.PI * .4, Math.PI * .17),   // 대머리의 뒤 · 옆 머리(앞은 비움)
    leg: new T.CapsuleGeometry(.085, .2, 4, 10), arm: new T.CapsuleGeometry(.07, .2, 4, 10), sleeve: new T.CylinderGeometry(.1, .14, .2, 12, 1, true),
    body: lathe([[0, -.27], [.2, -.26], [.29, -.17], [.3, -.02], [.26, .14], [.2, .22], [.11, .27], [0, .28]]),   // 저고리 · 조끼(엉덩이까지)
    robe: lathe([[0, -.62], [.36, -.6], [.36, -.56], [.32, -.2], [.29, .02], [.26, .14], [.2, .22], [.11, .27], [0, .28]]),   // 도포 · 치마(발목까지)
    belt: new T.TorusGeometry(.285, .028, 6, 22), brim: new T.CylinderGeometry(.66, .66, .016, 32), crown: new T.CylinderGeometry(.16, .19, .27, 20),
    fbrim: new T.CylinderGeometry(.56, .56, .025, 28), fdome: sph(.38, 24, 10, -Math.PI / 2, Math.PI * 2, 0, Math.PI * .5), ring: new T.TorusGeometry(.085, .014, 6, 18),
    stick: new T.CylinderGeometry(.018, .018, .5, 6), scroll: new T.CylinderGeometry(.05, .05, .3, 10), pot: lathe([[0, -.12], [.08, -.12], [.13, -.04], [.12, .06], [.08, .11], [.09, .13], [0, .13]], 14),
    basket: new T.CylinderGeometry(.16, .12, .16, 14), pan: new T.CylinderGeometry(.09, .07, .03, 12), cap: new T.CylinderGeometry(.07, .07, .03, 10), pin: new T.CylinderGeometry(.015, .015, .34, 6), box: new T.BoxGeometry(1, 1, 1), visor: new T.CylinderGeometry(.3, .3, .02, 20, 1, false, -Math.PI / 2, Math.PI)}; }
const M = (c, o) => { const k = c + (o ? JSON.stringify(o) : ''); let m = MATS.get(k); if (!m) { m = new T.MeshToonMaterial(Object.assign({color: c, gradientMap: GRAD}, o || {})); MATS.set(k, m); } return m; };
const MT = tex => { let m = MATS.get(tex.uuid); if (!m) { m = new T.MeshToonMaterial({map: tex, gradientMap: GRAD}); MATS.set(tex.uuid, m); } return m; };
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 2; return t; };

/* 얼굴 그림(머리 구의 앞쪽 — 가로 512 = 360°, 세로 256 = 180°, 가운데 x=256 이 앞) */
function faceTex(f, face, shut) { const k = [f.skin, f.hair, face, shut, f.beard, f.hairStyle].join(); if (FACES.has(k)) return FACES.get(k);
  const t = canvasTex(512, 256, (g, w, h) => { g.fillStyle = f.skin; g.fillRect(0, 0, w, h);
    const sh = mix(f.skin, '#7a3a2a', .14); g.fillStyle = sh; g.fillRect(0, 196, w, 60);   // 턱 아래 그늘
    const ey = 136, ex = [228, 284], ink = '#2a1d17';
    g.fillStyle = 'rgba(240,120,110,.38)'; ex.forEach((x, i) => { g.beginPath(); g.ellipse(x + (i ? 16 : -16), ey + 26, 15, 8, 0, 0, 7); g.fill(); });   // 볼 홍조
    g.lineCap = 'round'; g.strokeStyle = ink;
    const wink = face === 'wink';
    ex.forEach((x, i) => { if (shut || (wink && i === 1)) { g.lineWidth = 4; g.beginPath(); g.moveTo(x - 9, ey + 1); g.quadraticCurveTo(x, ey + 8, x + 9, ey + 1); g.stroke(); return; }
      const ry = face === 'wow' ? 15 : face === 'focus' ? 9 : 13, rx = face === 'wow' ? 10 : 9;
      g.fillStyle = ink; g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(120,80,60,.75)'; g.beginPath(); g.ellipse(x, ey + ry * .45, rx * .62, ry * .36, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 3, ey - ry * .42, 3.6, 0, 7); g.fill(); g.beginPath(); g.arc(x + 3.5, ey + ry * .25, 1.7, 0, 7); g.fill(); });
    const tilt = face === 'worry' ? 1 : face === 'focus' ? -1 : 0; g.strokeStyle = f.hairStyle === 'bald' ? mix(f.skin, '#000', .35) : f.hair; g.lineWidth = 4.5;
    ex.forEach((x, i) => { const d = tilt * (i ? -3 : 3); g.beginPath(); g.moveTo(x - 10, ey - 22 + d); g.quadraticCurveTo(x, ey - 27, x + 10, ey - 22 - d); g.stroke(); });
    if (f.beard === 'short') { g.fillStyle = mix(f.hair, f.skin, .35); g.beginPath(); g.ellipse(256, 186, 34, 15, 0, 0, Math.PI); g.fill(); g.beginPath(); g.ellipse(256, 168, 16, 4, 0, 0, 7); g.fill(); }
    if (f.beard === 'mustache') { g.strokeStyle = f.hair; g.lineWidth = 6; g.beginPath(); g.moveTo(240, 168); g.quadraticCurveTo(248, 162, 256, 167); g.quadraticCurveTo(264, 162, 272, 168); g.stroke(); }
    const my = 174; g.strokeStyle = '#6a2a20'; g.lineWidth = 3.5;
    if (face === 'happy' || face === 'wink') { g.fillStyle = '#8a3326'; g.beginPath(); g.moveTo(246, my - 3); g.quadraticCurveTo(256, my + 13, 266, my - 3); g.closePath(); g.fill(); g.fillStyle = '#f08a80'; g.beginPath(); g.ellipse(256, my + 4, 5, 2.5, 0, 0, 7); g.fill(); }
    else if (face === 'wow') { g.fillStyle = '#8a3326'; g.beginPath(); g.ellipse(256, my + 2, 5.5, 7, 0, 0, 7); g.fill(); }
    else if (face === 'worry') { g.beginPath(); g.moveTo(248, my + 4); g.quadraticCurveTo(256, my - 3, 264, my + 4); g.stroke(); }
    else if (face === 'focus') { g.beginPath(); g.moveTo(249, my + 1); g.lineTo(263, my + 1); g.stroke(); }
    else { g.beginPath(); g.moveTo(246, my - 2); g.quadraticCurveTo(256, my + 8, 266, my - 2); g.stroke(); }
    g.fillStyle = mix(f.skin, '#7a3a2a', .22); g.beginPath(); g.ellipse(256, 158, 3, 2, 0, 0, 7); g.fill(); });   // 코
  const m = MT(t); FACES.set(k, m); return m; }

/* 옷 그림(몸통 회전체에 감김 — 가운데가 앞) */
const MODERN = new Set(['tee', 'suit', 'cardigan', 'hoodie', 'gown']);
function clothTex(f, kind) { const k = [kind, f.robe, f.trim, f.sash, f.vest, f.apron, f.skirt].join(); if (CLOTH.has(k)) return CLOTH.get(k);
  const t = canvasTex(256, 128, (g, w, h) => { const base = f.robe, dark = mix(base, '#000', .18), cx = 128;
    if (kind === 'chima') {   // 짧은 저고리(위) + 치마(아래)
      g.fillStyle = f.skirt || mix(base, '#1a2a4a', .35); g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.08)'; for (let x = 0; x < w; x += 12) g.fillRect(x, 0, 4, h);   // 치마 주름
      g.fillStyle = base; g.fillRect(0, 0, w, 30); g.fillStyle = f.trim; g.fillRect(0, 26, w, 4);
      g.fillStyle = '#f7f3ea'; g.beginPath(); g.moveTo(cx - 20, 0); g.lineTo(cx + 6, 26); g.lineTo(cx + 13, 26); g.lineTo(cx - 12, 0); g.fill();   // 동정
      g.fillStyle = f.sash; g.fillRect(cx + 2, 20, 8, 30); g.fillRect(cx + 8, 20, 7, 24); return; }
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    if (MODERN.has(kind)) { const lt = mix(base, '#fff', .25), dk = mix(base, '#000', .25);
      if (kind === 'tee') { g.fillStyle = dk; g.beginPath(); g.ellipse(cx, 0, 30, 14, 0, 0, Math.PI); g.fill(); g.fillStyle = f.trim; g.beginPath(); g.arc(cx + 30, 52, 9, 0, 7); g.fill(); }
      if (kind === 'suit') { g.fillStyle = '#f7f3ea'; g.beginPath(); g.moveTo(cx - 26, 0); g.lineTo(cx + 26, 0); g.lineTo(cx, 60); g.fill();
        g.fillStyle = f.sash; g.beginPath(); g.moveTo(cx - 5, 6); g.lineTo(cx + 5, 6); g.lineTo(cx + 7, 50); g.lineTo(cx, 58); g.lineTo(cx - 7, 50); g.fill();
        g.fillStyle = dk; g.beginPath(); g.moveTo(cx - 26, 0); g.lineTo(cx - 6, 62); g.lineTo(cx - 14, 62); g.lineTo(cx - 36, 0); g.fill(); g.beginPath(); g.moveTo(cx + 26, 0); g.lineTo(cx + 6, 62); g.lineTo(cx + 14, 62); g.lineTo(cx + 36, 0); g.fill();
        g.fillStyle = '#2a2420'; [74, 96].forEach(y => { g.beginPath(); g.arc(cx, y, 3, 0, 7); g.fill(); }); }
      if (kind === 'cardigan') { g.fillStyle = '#f7f3ea'; g.beginPath(); g.moveTo(cx - 20, 0); g.lineTo(cx + 20, 0); g.lineTo(cx, 44); g.fill(); g.fillStyle = dk; g.fillRect(cx - 2, 40, 4, h);
        g.fillStyle = lt; [52, 72, 92, 112].forEach(y => { g.beginPath(); g.arc(cx + 8, y, 3.5, 0, 7); g.fill(); }); g.fillStyle = dk; for (let x = 0; x < w; x += 8) g.fillRect(x, h - 10, 4, 10); }
      if (kind === 'hoodie') { g.fillStyle = dk; g.beginPath(); g.ellipse(cx, 0, 40, 20, 0, 0, Math.PI); g.fill(); g.fillStyle = '#f7f3ea'; g.fillRect(cx - 12, 14, 3, 30); g.fillRect(cx + 9, 14, 3, 30);
        g.fillStyle = dk; g.beginPath(); g.roundRect(cx - 38, 78, 76, 32, 8); g.fill(); }
      if (kind === 'gown') { g.fillStyle = f.trim; g.beginPath(); g.moveTo(cx - 18, 0); g.lineTo(cx + 18, 0); g.lineTo(cx, 30); g.fill(); g.fillStyle = '#c8d2de'; g.fillRect(cx - 1, 30, 3, h);
        g.fillStyle = '#d8e0ea'; g.beginPath(); g.moveTo(cx - 30, 0); g.lineTo(cx - 3, 34); g.lineTo(cx - 10, 36); g.lineTo(cx - 40, 0); g.fill(); g.beginPath(); g.moveTo(cx + 30, 0); g.lineTo(cx + 3, 34); g.lineTo(cx + 10, 36); g.lineTo(cx + 40, 0); g.fill();
        g.fillStyle = '#e3e9f1'; g.fillRect(cx + 26, 40, 22, 18); g.fillStyle = '#3d8fd6'; g.fillRect(cx + 31, 36, 3, 14); }
      return; }
    if (kind === 'po') { g.fillStyle = dark; g.fillRect(cx - 2, 40, 3, h); }   // 도포 앞섶
    if (f.vest) { g.fillStyle = f.vest; g.fillRect(0, 0, cx - 18, h); g.fillRect(cx + 18, 0, w, h); g.fillStyle = mix(f.vest, '#000', .2);
      [[cx - 52, 40], [cx + 24, 40], [cx - 52, 74], [cx + 24, 74]].forEach(([x, y]) => { g.fillRect(x, y, 28, 20); g.fillStyle = mix(f.vest, '#fff', .15); g.fillRect(x, y, 28, 5); g.fillStyle = mix(f.vest, '#000', .2); });   // 주머니
      g.fillStyle = '#d8c070'; [44, 70, 96].forEach(y => { g.beginPath(); g.arc(cx + 22, y, 3, 0, 7); g.fill(); }); return; }
    if (f.apron) { g.fillStyle = f.apron; g.beginPath(); g.moveTo(cx - 34, 30); g.lineTo(cx + 34, 30); g.lineTo(cx + 40, h); g.lineTo(cx - 40, h); g.fill(); g.fillStyle = mix(f.apron, '#000', .2); g.fillRect(cx - 34, 30, 68, 4); g.fillRect(cx - 30, 0, 4, 32); g.fillRect(cx + 26, 0, 4, 32); }
    else { g.fillStyle = f.trim; g.beginPath(); g.moveTo(cx - 24, 0); g.lineTo(cx + 8, 44); g.lineTo(cx + 18, 44); g.lineTo(cx - 13, 0); g.fill();   // 깃
      g.fillStyle = '#f7f3ea'; g.beginPath(); g.moveTo(cx - 24, 0); g.lineTo(cx - 17, 0); g.lineTo(cx + 12, 40); g.lineTo(cx + 8, 44); g.fill();   // 동정
      g.fillStyle = f.sash; g.fillRect(cx + 10, 40, 9, 36); g.fillRect(cx + 17, 40, 8, 28); }   // 고름
  });
  const m = MT(t); CLOTH.set(k, m); return m; }

/* 그리는 횟수 줄이기: 한 관절(몸통 · 머리 · 팔 · 다리) 안에서 같은 재질인 조각을 하나로 합친다(작은 조각은 따로 합쳐 먼 사람일 때 숨김) */
function merge(list) { let n = 0, ni = 0; list.forEach(m => { n += m.geometry.attributes.position.count; ni += m.geometry.index.count; });
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = new Uint32Array(ni), v = new T.Vector3(), nm = new T.Matrix3(); let o = 0, oi = 0;
  for (const m of list) { m.updateMatrix(); nm.getNormalMatrix(m.matrix); const g = m.geometry, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, I = g.index;
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrix); pos.set([v.x, v.y, v.z], (o + i) * 3); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.set([v.x, v.y, v.z], (o + i) * 3); uv.set([U.getX(i), U.getY(i)], (o + i) * 2); }
    for (let i = 0; i < I.count; i++) idx[oi + i] = I.getX(i) + o; o += P.count; oi += I.count; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(new T.BufferAttribute(idx, 1)); g.computeBoundingSphere(); return g; }
function bake(par, small, keep) { const by = new Map(); par.children.slice().forEach(m => { if (!m.isMesh || m === keep) return; const k = m.material.uuid + (small.includes(m) ? 's' : ''); (by.get(k) || by.set(k, []).get(k)).push(m); });
  for (const [k, list] of by) { if (list.length < 2) continue; const mm = new T.Mesh(merge(list), list[0].material); list.forEach(m => { par.remove(m); const i = small.indexOf(m); if (i >= 0) small.splice(i, 1); }); par.add(mm); if (k.endsWith('s')) small.push(mm); } }

/* fig → 캐릭터(Group). 위치는 발바닥 기준, 앞은 +z */
export function makeChibi(THREE, fig, opt) { init(THREE); const f = Object.assign({skin: '#f2c49b', hair: '#2b1d16', hairStyle: 'short', robe: '#2f5d8a', trim: '#e8dcc0', sash: '#b5452f', coat: 'tunic', pants: '#4a4034', face: 'smile'}, fig);
  const G = new T.Group(), body = new T.Group(), small = [], mesh = (geo, mat, x, y, z, par, sm) => { const m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); (par || body).add(m); if (sm) small.push(m); return m; };
  G.add(body); const skin = M(f.skin), hairM = M(f.hair), pants = M(f.pants), shoeM = M(f.shoes || mix(f.pants, '#000', .35)), long = f.coat === 'po' || f.coat === 'gown' || f.dress === 'chima';
  /* 다리(엉덩이 관절) · 신 */
  const legs = [-1, 1].map(s => { const j = new T.Group(); j.position.set(s * .11, .42, 0); body.add(j); mesh(GEO.leg, pants, 0, -.2, 0, j); const sh = mesh(GEO.shoe, shoeM, 0, -.36, .035, j, true); sh.scale.set(1, .6, 1.45); return j; });
  /* 몸통 */
  const kind = f.dress === 'chima' ? 'chima' : f.coat === 'po' ? 'po' : MODERN.has(f.coat) ? f.coat : 'tunic', tm = clothTex(f, kind);
  const torso = mesh(long ? GEO.robe : GEO.body, tm, 0, .66, 0); torso.scale.z = .92;
  if (!long && !f.vest && !f.apron && !MODERN.has(f.coat)) { const b = mesh(GEO.belt, M(f.sash), 0, .5, 0); b.rotation.x = Math.PI / 2; b.scale.set(1.0, .92, 1); }
  if (f.coat === 'po') { const b = mesh(GEO.belt, M(f.sash), 0, .74, 0); b.rotation.x = Math.PI / 2; b.scale.set(.93, .86, .6); }   // 도포 세조대(대략)
  /* 팔(어깨 관절) · 소매 · 손 */
  const sleeveM = f.vest ? M(f.robe) : M(f.dress === 'chima' ? f.robe : f.robe);
  const arms = [-1, 1].map(s => { const j = new T.Group(); j.position.set(s * .27, .86, 0); body.add(j); const a = mesh(GEO.arm, sleeveM, 0, -.14, 0, j); a.scale.set(1.15, 1, 1.1);
    if (f.coat === 'po') { const sl = mesh(GEO.sleeve, sleeveM, 0, -.2, .0, j); sl.scale.set(1.15, 1, 1.25); }   // 넓은 소매
    mesh(GEO.hand, skin, 0, -.31, 0, j, true); return j; });
  /* 머리 */
  const head = new T.Group(); head.position.y = .9; body.add(head);
  const fT = faceTex(f, f.face, false), fB = faceTex(f, f.face, true), hm = mesh(GEO.head, fT, 0, .36, 0, head); hm.scale.set(1.02, .95, .98);
  [-1, 1].forEach(s => mesh(GEO.ear, skin, s * .39, .34, -.02, head, true));
  const hs = f.hairStyle, hat = f.hat;
  if (hs !== 'bald' && hs !== 'cap') { mesh(GEO.hairCap, hairM, 0, .37, -.01, head); mesh(GEO.hairBack, hairM, 0, .37, -.01, head); }
  if (hs === 'bald') mesh(GEO.hairBand, hairM, 0, .36, -.01, head);
  if (hs === 'cap') { const cc = M(f.capColor || mix(f.robe, '#000', .3)); mesh(GEO.hairBack, hairM, 0, .37, -.01, head); const c = mesh(GEO.hairCap, cc, 0, .38, -.01, head); c.scale.set(1.03, 1.06, 1.03); const k = mesh(GEO.ball, cc, 0, .5, -.43, head, true); k.scale.set(.9, .7, .6); }   // 머리 수건(대략)
  if (hs === 'braid') [0, 1, 2, 3].forEach(i => { const b = mesh(GEO.ball, hairM, 0, .2 - i * .13, -.4 - i * .012, head, true); b.scale.setScalar(1 - i * .12); });
  if (hs === 'bun') { mesh(GEO.bun, hairM, 0, .42, -.43, head); const p = mesh(GEO.pin, M('#d8b860'), 0, .42, -.46, head, true); p.rotation.z = Math.PI / 2; }   // 쪽 찐 머리 + 비녀
  if (hs === 'curly') [[-.22, .7, .06], [0, .76, .02], [.22, .7, .06], [-.3, .58, -.16], [.3, .58, -.16], [0, .66, -.3], [-.16, .7, -.18], [.16, .7, -.18]].forEach(([x, y, z]) => mesh(GEO.ball, hairM, x, y, z, head, true).scale.setScalar(1.2));
  if (hat === 'gat') { const bl = M('#1c1a1c', {transparent: true, opacity: .82}); mesh(GEO.brim, bl, 0, .7, 0, head); mesh(GEO.crown, bl, 0, .84, 0, head); mesh(GEO.cap, M('#1c1a1c'), 0, .98, 0, head, true); }
  if (hat === 'field' || hat === 'flatcap') { const hc = M(f.hatColor || '#b8a670'); mesh(GEO.fbrim, hc, 0, .66, .02, head); const d = mesh(GEO.fdome, hc, 0, .62, 0, head); d.scale.set(1, .85, 1); const bd = mesh(GEO.belt, M('#5a4630'), 0, .7, 0, head, true); bd.rotation.x = Math.PI / 2; bd.scale.set(1.24, 1.24, 1); }
  if (hat === 'brim') { const hc = M('#c9a86a'); const b = mesh(GEO.fbrim, hc, 0, .7, 0, head); b.scale.set(1.08, 1, 1.08); const d = mesh(GEO.fdome, hc, 0, .66, 0, head); d.scale.set(.95, .75, .95); const bd = mesh(GEO.belt, M(f.band || '#9c3b2a'), 0, .73, 0, head, true); bd.rotation.x = Math.PI / 2; bd.scale.set(1.22, 1.22, 1.3); }
  if (hat === 'cap') { const hc = M(f.hatColor || '#2e6fe0'); const d = mesh(GEO.fdome, hc, 0, .6, 0, head); d.scale.set(1.08, .78, 1.08); const v = mesh(GEO.visor, hc, 0, .62, .2, head); v.scale.set(1, 1, 1.4); v.rotation.x = .12; }
  if (hat === 'beanie') { const hc = M(f.hatColor || '#c94a3a'); const d = mesh(GEO.fdome, hc, 0, .56, 0, head); d.scale.set(1.1, 1.05, 1.1); const bd = mesh(GEO.belt, M(mix(f.hatColor || '#c94a3a', '#000', .2)), 0, .58, 0, head); bd.rotation.x = Math.PI / 2; bd.scale.set(1.5, 1.5, 2.2); mesh(GEO.ball, hc, 0, 1.0, 0, head, true); }
  if (f.glasses) [-1, 1].forEach(s => { const r = mesh(GEO.ring, M('#2a2420'), s * .1, .33, .385, head, true); r.rotation.y = s * .25; });
  /* 소품 */
  const R = arms[1], L = arms[0], pr = f.prop;
  if (pr === 'scroll') { const s = mesh(GEO.scroll, M('#efe4c4'), 0, -.33, .08, R, true); s.rotation.x = Math.PI / 2; [-1, 1].forEach(e => { const c = mesh(GEO.cap, M('#8a5a2a'), 0, -.33, .08 + e * .16, R, true); c.rotation.x = Math.PI / 2; }); }
  if (pr === 'basket') { mesh(GEO.basket, M('#a07a44'), 0, -.36, .12, L, true); const fl = mesh(GEO.pan, M(f.basketFill || '#d8b84a'), 0, -.28, .12, L, true); fl.scale.set(1.6, 1, 1.6); }
  if (pr === 'scale') { const s = mesh(GEO.stick, M('#6a4a2a'), 0, -.36, .12, R, true); s.rotation.z = Math.PI / 2; [-1, 1].forEach(e => mesh(GEO.pan, M('#b08a50'), e * .22, -.44, .12, R, true)); }
  if (pr === 'cup') { mesh(GEO.pot, M('#f7f3ea'), 0, -.38, .1, R, true).scale.set(.7, .8, .7); }
  if (pr === 'book') { const b = mesh(GEO.box, M(f.bookColor || '#3a6a8a'), 0, -.36, .12, L, true); b.scale.set(.06, .24, .18); }
  if (pr === 'tablet') { const b = mesh(GEO.box, M('#2a2f3a'), 0, -.34, .14, R, true); b.scale.set(.2, .26, .025); b.rotation.x = -.4; }
  if (pr === 'bowl') mesh(GEO.pot, M('#6a4030'), 0, -.36, .14, R, true);
  /* 발밑 그림자 */
  const bl = new T.Mesh(GEO.blob, M('#000', {transparent: true, opacity: .2, depthWrite: false})); bl.material = MATS.get('blob') || (() => { const m = new T.MeshBasicMaterial({color: 0x2a2420, transparent: true, opacity: .2, depthWrite: false}); MATS.set('blob', m); return m; })(); bl.rotation.x = -Math.PI / 2; bl.position.y = .03; G.add(bl);
  [body, head, ...legs, ...arms].forEach(p => bake(p, small, hm));
  G.userData.av = {body, legs, arms, head, hm, fT, fB, small, t: Math.random() * 9, blink: 1 + Math.random() * 3, act: null, lod: 0, run: 0};
  if (opt && opt.scale) G.scale.setScalar(opt.scale);
  return G; }

/* 먼 사람은 작은 부분을 숨김 (0 = 다 보임, 1 = 작은 부분 숨김, 2 = 아예 숨김) */
export function lodChibi(G, level) { const a = G.userData.av; if (!a || a.lod === level) return; a.lod = level; G.visible = level < 2; a.small.forEach(m => m.visible = level === 0); }
/* 동작 하나: 'swing' 곡괭이질 · 'place' 팔 뻗어 놓기 · 'wave' 손 흔들기 */
export function actChibi(G, k, d) { const a = G && G.userData.av; if (!a) return; if (a.act && a.act.k === k) { a.act.d = Math.max(a.act.d, a.act.t + d); return; } a.act = {k, t: 0, d}; }
/* 한 틀: sp 걷는 빠르기(0~1, 1 넘으면 달리기) · air 공중 · wave 계속 손 흔들기 */
export function animChibi(G, dt, sp, air, wave) { const a = G.userData.av; if (!a || !G.visible) return; const run = sp > 1.05, s = Math.min(1, sp);
  a.t += dt * (sp > .05 ? (run ? 13 : 9.5) : 2.2); const sw = Math.sin(a.t) * (run ? .95 : .7) * s;
  a.legs[0].rotation.x = sw; a.legs[1].rotation.x = -sw; a.arms[0].rotation.x = -sw * .9; a.arms[1].rotation.x = sw * .9; a.arms[0].rotation.z = -.08; a.arms[1].rotation.z = .08;
  a.body.position.y = sp > .05 ? Math.abs(Math.cos(a.t)) * (run ? .07 : .045) : 0; a.body.rotation.x = run ? .12 : 0;
  const br = sp > .05 ? 1 : 1 + Math.sin(a.t * 1.3) * .012; a.body.scale.set(1 / Math.sqrt(br), br, 1 / Math.sqrt(br));   // 숨쉬기
  a.head.rotation.z = sp > .05 ? 0 : Math.sin(a.t * .6) * .045; a.head.rotation.x = 0;
  if (air) { a.legs[0].rotation.x = -.6; a.legs[1].rotation.x = .3; a.arms[0].rotation.x = -.5; a.arms[1].rotation.x = -.5; a.arms[0].rotation.z = -.7; a.arms[1].rotation.z = .7; }
  if (wave) { a.arms[1].rotation.x = 0; a.arms[1].rotation.z = 2.55 + Math.sin(performance.now() / 150) * .35; }
  const A = a.act; if (A) { A.t += dt; const f = Math.min(1, A.t / A.d);
    if (A.k === 'swing') { const ph = (A.t * 3.4) % 1, w = ph < .45 ? ph / .45 : 1 - (ph - .45) / .55; a.arms[1].rotation.x = -2.5 + w * 2.3; a.arms[1].rotation.z = .1; a.arms[0].rotation.x = -.6 + w * .5; a.body.rotation.x = .04 + w * .16; a.head.rotation.x = .1; }
    else if (A.k === 'place') { const w = Math.sin(f * Math.PI); a.arms[1].rotation.x = -1.5 * w; a.body.rotation.x = .12 * w; }
    else if (A.k === 'bow') { const w = Math.sin(f * Math.PI); a.body.rotation.x = 1.05 * w; a.body.position.y = -.1 * w; a.head.rotation.x = .3 * w; for (const k of [0, 1]) { a.arms[k].rotation.x = -1.25 * w; a.arms[k].rotation.z = (k ? .22 : -.22) * w; a.legs[k].rotation.x = -.45 * w; } }   // 절(합장하고 몸을 숙임)
    else if (A.k === 'wave') { a.arms[1].rotation.x = 0; a.arms[1].rotation.z = 2.55 + Math.sin(A.t * 7) * .35; }
    if (A.t >= A.d) a.act = null; }
  a.blink -= dt; if (a.blink < 0) { const shut = a.hm.material === a.fB; a.hm.material = shut ? a.fT : a.fB; a.blink = shut ? 2.2 + Math.random() * 3.2 : .12; } }
/* 몸 방향을 (dx, dz) 쪽으로 부드럽게 */
export function turnChibi(G, dx, dz, k) { if (Math.abs(dx) + Math.abs(dz) < 1e-4) return; const t = Math.atan2(dx, dz); let d = t - G.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); G.rotation.y += d * Math.min(1, k); }

/* 대화창 · 고르기 화면 초상화(가슴 위) — 작은 렌더러 하나, 그림 주소는 저장해 다시 씀 */
let PR = null; const PCACHE = new Map();
export function portraitURL(THREE, fig, face, size) { init(THREE); const k = JSON.stringify([fig, face, size]); if (PCACHE.has(k)) return PCACHE.get(k);
  if (!PR) { const c = document.createElement('canvas'); let r; try { r = new T.WebGLRenderer({canvas: c, alpha: true, antialias: true, preserveDrawingBuffer: true}); } catch (e) { return ''; }
    r.outputColorSpace = T.SRGBColorSpace; const sc = new T.Scene(), cm = new T.PerspectiveCamera(26, 1, .1, 20); sc.add(new T.HemisphereLight(0xfff6e0, 0x8a8470, 1.9)); const dl = new T.DirectionalLight(0xfff0d0, 1.6); dl.position.set(-1.5, 2.5, 3); sc.add(dl); PR = {r, sc, cm, c}; }
  const W = size === 'full' ? 200 : 220, H = size === 'full' ? 260 : 240; PR.r.setSize(W, H, false); PR.cm.aspect = W / H; PR.cm.updateProjectionMatrix();
  const g = makeChibi(T, Object.assign({}, fig, face ? {face} : {})); g.rotation.y = -.3; const a = g.userData.av; a.arms[1].rotation.z = fig.pose === 'wave' ? 2.5 : .1; a.arms[0].rotation.z = -.1; g.children[g.children.length - 1].visible = false;
  if (size === 'full') { PR.cm.position.set(.7, 1.05, 4.6); PR.cm.lookAt(0, .86, 0); } else { PR.cm.position.set(.55, 1.42, 2.75); PR.cm.lookAt(0, 1.16, 0); }
  PR.sc.add(g); PR.r.render(PR.sc, PR.cm); const u = PR.c.toDataURL(); PR.sc.remove(g); PCACHE.set(k, u); return u; }
