/* 동물원 동물 13종 — 실제 몸 크기(미터)로 짓고, 무리 전체를 M 배 해서 세계에 놓는다.
   - M = 세계 단위 / 1 m. 체험관 캐릭터 키(약 2.0 단위)를 사람 키 1.65 m 로 보고 M ≈ 1.2.
   - 크기는 다 자란 동물의 흔한 값(어깨높이 · 몸길이 · 키, 'SIZES'). tests/zoo.test.mjs 가 모형의 실제 높이를 재서 맞는지 본다.
   - 휴대폰을 위해 한 덩어리로 움직이는 부분(몸통 · 머리 · 다리 하나 …)마다 조각을 한 메시로 굽는다(꼭짓점 색). 무늬 몸통(얼룩말 · 호랑이 · 기린)만 그림을 입힌 따로 메시. */
export const PERSON = 1.65, M = 2.0 / PERSON;

/* h: 겉으로 보이는 가장 높은 곳(m) — 기린 · 타조 · 펭귄 · 홍학 · 캥거루는 키, 나머지는 어깨높이 */
export const SIZES = {
  elephant: { h: 3.2, top: 'sh' }, giraffe: { h: 5.0, top: 'all' }, zebra: { h: 1.3, top: 'sh' }, ostrich: { h: 2.3, top: 'all' }, rhino: { h: 1.75, top: 'sh' },
  lion: { h: 1.2, top: 'sh' }, lioness: { h: 1.0, top: 'sh' }, tiger: { h: 1.0, top: 'sh' }, panda: { h: .75, top: 'sh' }, bear: { h: .85, top: 'sh' },
  polar: { h: 1.4, top: 'sh' }, penguin: { h: .75, top: 'all' }, flamingo: { h: 1.3, top: 'all' }, kangaroo: { h: 1.5, top: 'all' },
};

export function makeAnimal(T, kind, ctx = {}) {
  const lam = ctx.lam || (c => new T.MeshLambertMaterial({ color: c })), tex = ctx.tex, low = !!ctx.low;
  const SPH = ctx.SPH || (ctx.SPH = new T.SphereGeometry(1, low ? 9 : 12, low ? 6 : 8)), CYL = ctx.CYL || (ctx.CYL = new T.CylinderGeometry(1, 1, 1, low ? 7 : 9)), CONE = ctx.CONE || (ctx.CONE = new T.ConeGeometry(1, 1, 7));
  const root = new T.Group(); root.name = kind;
  const mk = (geo, c, x, y, z, sx, sy, sz, p, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(geo, typeof c === 'string' ? lam(c) : c); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, ry, rz); p.add(m); return m; };
  const ball = (p, c, x, y, z, a, b = a, d = a, rx, ry, rz) => mk(SPH, c, x, y, z, a, b, d, p, rx, ry, rz);
  const tube = (p, c, x, y, z, r, h, rx, ry, rz) => mk(CYL, c, x, y, z, r, h, r, p, rx, ry, rz);
  const cone = (p, c, x, y, z, r, h, rx, ry, rz) => mk(CONE, c, x, y, z, r, h, r, p, rx, ry, rz);
  const grp = (p, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
  /* 두 점을 잇는 원기둥(목 · 다리 조각) */
  const V0 = new T.Vector3(), V1 = new T.Vector3(), UP = new T.Vector3(0, 1, 0);
  const seg = (p, c, a, b, r1, r2 = r1) => { V0.set(...a); V1.set(...b); const l = V0.distanceTo(V1), m = new T.Mesh(new T.CylinderGeometry(r2, r1, l, low ? 7 : 9), typeof c === 'string' ? lam(c) : c);
    m.position.copy(V0).add(V1).multiplyScalar(.5); m.quaternion.setFromUnitVectors(UP, V1.sub(V0).normalize()); p.add(m); return m; };
  const eyes = (p, x, y, z, r = .05) => { for (const k of [-1, 1]) { ball(p, '#1e1a18', k * x, y, z, r); ball(p, '#ffffff', k * x - .2 * r, y + .25 * r, z + .7 * r, r * .32); } };
  const PAT = ctx.PAT || (ctx.PAT = {}), patterned = (c, draw) => { if (!tex) return lam(c); return PAT[kind] || (PAT[kind] = new T.MeshLambertMaterial({ map: tex(256, 128, draw) })); };   // 무늬 그림은 종마다 한 장
  const BODY = ctx.BODY || (ctx.BODY = (() => { const g = new T.SphereGeometry(1, low ? 14 : 20, low ? 10 : 14); g.rotateX(Math.PI / 2); return g; })());   // 극이 앞뒤(z) → 그림의 가로줄이 몸을 감는 띠가 된다

  /* 네발짐승: len 몸길이 · sh 어깨높이 · w 몸통 너비 · legL 다리 길이 · legT 다리 굵기 · neck [길이, 앞으로 기운 각, 굵기] · head [너비, 높이, 길이] */
  function quad(o) {
    const legL = o.legL, ry = (o.sh - legL) * .62, cy = o.sh - ry, rz = o.len / 2, rx = o.w / 2;
    const body = grp(root, 0, 0, 0), bm = mk(BODY, o.bodyMat || o.col, 0, cy, 0, rx, ry, rz, body); if (o.bodyMat && o.bodyMat.map) bm.userData.keep = true;
    if (o.belly) ball(body, o.belly, 0, cy - ry * .45, 0, rx * .8, ry * .6, rz * .8);
    const legs = []; for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const l = grp(root, sx * rx * .58, cy, sz * rz * .6); const t = o.legT * (sz > 0 ? 1 : 1.08);
      tube(l, o.legCol || o.col, 0, -cy * .5, 0, t, cy); ball(l, o.legCol || o.col, 0, -cy * .02, 0, t * 1.5, t * 1.8, t * 1.6); ball(l, o.hoof || '#3a2f28', 0, -cy + t * .5, t * .2, t * 1.15, t * .6, t * 1.3); legs.push(l); }
    let hp; const [nl, na, nr] = o.neck || [0, 0, 0];
    if (nl) { const s = [0, cy + ry * .45, rz * .78], e = [0, s[1] + Math.cos(na) * nl, s[2] + Math.sin(na) * nl]; const neck = grp(root, ...s); seg(neck, o.neckMat || o.col, [0, 0, 0], [0, e[1] - s[1], e[2] - s[2]], nr, nr * .7); hp = grp(neck, 0, e[1] - s[1], e[2] - s[2]); hp.userData.neck = neck; }
    else hp = grp(root, 0, cy + ry * .35, rz * .92);
    const [hw, hh, hl] = o.head; const head = grp(hp, 0, 0, 0); ball(head, o.headCol || o.col, 0, 0, hl * .3, hw / 2, hh / 2, hl / 2, o.headTilt || 0);
    if (o.muzzle) ball(head, o.muzzle, 0, -hh * .15, hl * .72, hw * .32, hh * .28, hl * .25);
    eyes(head, hw * .36, hh * .12, hl * .48, Math.max(.025, hw * .07));
    const R0 = cy + ry * .35, tail = grp(root, 0, R0, -rz * .96); if (o.tail) { const [tl, tr] = o.tail; const e = [0, -Math.min(tl * .78, R0 - .1), -Math.sqrt(Math.max(0, tl * tl - Math.min(tl * .78, R0 - .1) ** 2))]; seg(tail, o.tailCol || o.col, [0, 0, 0], e, tr, tr * .8); if (o.tuft) ball(tail, o.tuft, ...e, tr * 3, tr * 4, tr * 3); }
    return { body, legs, head, hp, tail, neck: hp.userData.neck, cy, ry, rz, rx, legL, hw, hh, hl };
  }
  const earsRound = (r, h, c, inner, x, y) => { for (const k of [-1, 1]) { ball(h, c, k * x, y, 0, r, r, r * .45); if (inner) ball(h, inner, k * x, y, r * .3, r * .6, r * .6, r * .2); } };
  const earsPoint = (r, h, c, x, y, z = 0) => { for (const k of [-1, 1]) cone(h, c, k * x, y, z, r * .45, r * 1.6, 0, 0, -k * .35); };
  let R, extra = {};

  if (kind === 'elephant') {
    R = quad({ len: 4.2, sh: 3.2, w: 2.3, legL: 1.75, legT: .3, col: '#8e979c', hoof: '#6d7479', head: [1.35, 1.45, 1.2], neck: [0, 0, 0], tail: [1.1, .05], tuft: '#4a4f52' });
    R.hp.position.set(0, R.cy + R.ry * .55, R.rz * .95);
    const ears = []; for (const k of [-1, 1]) { const e = grp(R.head, k * .55, .1, .05); ball(e, '#8a939a', k * .45, -.05, -.05, .62, .8, .1); ball(e, '#b59aa0', k * .45, -.05, .03, .45, .6, .04); ears.push(e); }
    const trunk = grp(R.head, 0, -.3, .78); let y = 0, z = 0; for (let i = 0; i < 7; i++) { const r = .2 - i * .018; ball(trunk, '#8e979c', 0, y, z, r, .2, r); y -= .23; z += .05 - i * .015; } extra = { ears, trunk };
    for (const k of [-1, 1]) seg(R.head, '#f3ead6', [k * .3, -.4, .65], [k * .38, -.95, 1.25], .07, .04);
    eyes(R.head, .55, .15, .45, .055);
  } else if (kind === 'unicorn') {   // B급 특별 출연: 하늘을 나는 유니콘(크기는 말 정도, 하늘에서는 더 크게 키워 씀)
    R = quad({ len: 2.0, sh: 1.55, w: .66, legL: .9, legT: .085, col: '#fbf7f2', hoof: '#e9c46a', head: [.27, .33, .62], neck: [.75, .62, .18], tail: [.75, .05], tailCol: '#f59ac0', tuft: '#b98ef0', muzzle: '#f6dfe4' });
    R.head.rotation.x = .7; earsPoint(.12, R.head, '#fbf7f2', .1, .2, -.08); cone(R.head, '#f5c542', 0, .36, .18, .055, .55, -.35);
    ['#ff5a5a', '#ff9f3a', '#ffe14a', '#5ad06a', '#4aa8ff', '#9a6af0'].forEach((c, i) => ball(R.neck, c, 0, .2 + i * .1, -.06 + i * .06, .09, .12, .09));
    const wings = []; for (const k of [-1, 1]) { const w = grp(R.body, k * .3, R.cy + R.ry * .6, .25); ball(w, '#ffffff', k * .55, 0, -.1, .6, .06, .32); ball(w, '#ffe3f0', k * .95, .02, -.18, .32, .05, .22); wings.push(w); } extra = { wings };
  } else if (kind === 'giraffe') {
    const pat = patterned('#e2ad5e', (g, w, h) => { g.fillStyle = '#f3dcb0'; g.fillRect(0, 0, w, h); g.fillStyle = '#9a5a2a'; for (let y = 6; y < h; y += 22) for (let x = (y / 22 % 2) * 13; x < w; x += 26) { g.beginPath(); g.roundRect(x + 2, y, 21, 18, 6); g.fill(); } });
    R = quad({ len: 2.3, sh: 3.0, w: .95, legL: 1.95, legT: .1, col: '#e2ad5e', legCol: '#e8c58a', bodyMat: pat, neckMat: pat, hoof: '#4a3524', head: [.3, .34, .62], neck: [2.25, .42, .2], tail: [1, .03], tuft: '#3a2418', muzzle: '#d8b688' });
    R.head.rotation.x = .9; for (const k of [-1, 1]) { tube(R.head, '#a26a3a', k * .09, .24, .05, .03, .22); ball(R.head, '#3a2418', k * .09, .36, .05, .045); } earsPoint(.12, R.head, '#e2ad5e', .17, .12, -.05);
    seg(R.neck, '#6a3a1e', [0, .3, -.1], [0, 2.0, .72], .05);   // 갈기
  } else if (kind === 'zebra') {
    const pat = patterned('#f2eee4', (g, w, h) => { g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#211d1b'; for (let i = 0; i < 15; i++) { const y = 6 + i * 8.2; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * .05 + i) * 2); g.lineTo(w, y + 4); for (let x = w; x >= 0; x -= 16) g.lineTo(x, y + 4 + Math.sin(x * .05 + i) * 2); g.fill(); } });
    R = quad({ len: 2.0, sh: 1.3, w: .62, legL: .78, legT: .07, col: '#f2eee4', bodyMat: pat, neckMat: pat, hoof: '#222', head: [.24, .3, .55], neck: [.62, .75, .17], tail: [.5, .025], tuft: '#222', muzzle: '#2a2624' });
    R.head.rotation.x = .75; earsPoint(.11, R.head, '#f2eee4', .1, .17, -.08); seg(R.neck, '#222', [0, .16, -.05], [0, .55, .4], .045);
    for (const l of R.legs) for (const y of [-.25, -.45, -.65]) tube(l, '#2a2624', 0, y, 0, .074, .05);
  } else if (kind === 'rhino') {
    R = quad({ len: 3.4, sh: 1.75, w: 1.5, legL: .72, legT: .2, col: '#a09b93', hoof: '#6d6861', head: [.62, .62, .95], neck: [.32, 1.25, .45], tail: [.5, .03] });
    R.head.rotation.x = .45; cone(R.head, '#d3cbbd', 0, .25, .78, .14, .65, .25); cone(R.head, '#d3cbbd', 0, .26, .4, .1, .3, .1); earsPoint(.13, R.head, '#a09b93', .2, .28, -.15);
    ball(R.head, '#8f8a83', 0, -.12, .7, .34, .2, .2);
  } else if (kind === 'lion' || kind === 'lioness') {
    const m = kind === 'lion';
    R = quad({ len: m ? 1.85 : 1.55, sh: m ? 1.2 : 1.0, w: m ? .62 : .52, legL: m ? .64 : .54, legT: .1, col: m ? '#c99652' : '#d1a265', hoof: '#a77a44', head: m ? [.42, .4, .45] : [.34, .33, .4], tail: [.85, .04], tuft: '#4a3020', muzzle: '#ecd4a8' });
    earsRound(.07, R.head, m ? '#b88648' : '#c69558', null, .14, .17);
    if (m) { for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ball(R.head, '#7a4a26', Math.cos(a) * .25, Math.sin(a) * .25 + .02, -.04, .17, .17, .19); } ball(R.head, '#8a5630', 0, -.12, -.2, .36, .42, .34); }
    ball(R.head, '#2a1d16', 0, -.03, .52, .04, .03, .03);
  } else if (kind === 'tiger') {
    const pat = patterned('#e08a3a', (g, w, h) => { g.fillStyle = '#e48c38'; g.fillRect(0, 0, w, h); g.fillStyle = '#201814'; for (let i = 0; i < 16; i++) { const y = 8 + i * 7.3; for (const s of [0, w / 2]) { g.beginPath(); g.moveTo(s + 10, y); g.quadraticCurveTo(s + 40, y - 3, s + 70 + (i % 3) * 8, y + 1); g.quadraticCurveTo(s + 40, y + 4, s + 10, y); g.fill(); } } });
    R = quad({ len: 1.9, sh: 1.0, w: .56, legL: .55, legT: .1, col: '#e48c38', bodyMat: pat, belly: '#f3e7d2', hoof: '#f3e7d2', head: [.4, .37, .4], tail: [1.0, .045], tailCol: '#e48c38', tuft: '#201814', muzzle: '#f3e7d2' });
    earsRound(.07, R.head, '#e48c38', '#f3e7d2', .15, .16); for (const k of [-1, 1]) { ball(R.head, '#201814', k * .1, .12, .3, .1, .02, .06, 0, 0, k * .5); ball(R.head, '#f3e7d2', k * .14, -.02, .32, .09, .08, .06); }
    ball(R.head, '#3a2420', 0, -.03, .5, .04, .03, .03); for (let i = 0; i < 4; i++) tube(R.tail, '#201814', 0, -.15 - i * .2, -.07 - i * .085, .05, .05, .45);
  } else if (kind === 'panda' || kind === 'bear' || kind === 'polar') {
    const P = kind === 'panda', B = kind === 'bear', c = P ? '#f6f2e6' : B ? '#1f1c1b' : '#f1eee3', d = P ? '#232123' : c;
    R = quad(P ? { len: 1.35, sh: .75, w: .82, legL: .34, legT: .13, col: c, legCol: d, hoof: d, head: [.5, .46, .44], tail: [.12, .05] }
      : B ? { len: 1.45, sh: .85, w: .72, legL: .38, legT: .13, col: c, hoof: '#141212', head: [.42, .4, .45], tail: [.1, .04], muzzle: '#8a6a4a' }
        : { len: 2.3, sh: 1.4, w: .95, legL: .62, legT: .19, col: c, hoof: '#d9d3c4', head: [.44, .42, .62], neck: [.42, 1.15, .3], tail: [.12, .05], muzzle: '#e6e0d0' });
    earsRound(P ? .1 : B ? .1 : .065, R.head, P ? d : c, null, R.hw * .4, R.hh * .42);
    if (P) { for (const k of [-1, 1]) ball(R.head, d, k * .12, .03, .2, .09, .11, .05, 0, 0, k * .5); ball(R.body, d, 0, R.cy + .05, R.rz * .45, R.rx * 1.02, R.ry * .65, R.rz * .28); ball(R.head, d, 0, -.07, .43, .05, .035, .03); ball(R.head, '#efe9da', 0, -.1, .38, .13, .1, .09); }
    if (B) { const v = new T.Mesh(new T.TorusGeometry(.2, .035, 6, 14, Math.PI), lam('#f2efe6')); v.position.set(0, R.cy - .02, R.rz * .9); v.rotation.set(0, 0, Math.PI); R.body.add(v); ball(R.head, '#111', 0, -.02, .55, .045, .035, .035); }   // 가슴의 흰 반달무늬
    if (!P && !B) ball(R.head, '#1a1a1a', 0, .0, .62, .05, .04, .04);
    if (ctx.sit) { R.body.rotation.x = -.75; R.body.position.set(0, -.12, -.15); R.hp.position.set(0, R.cy + R.ry * 1.3, R.rz * .3); for (const l of R.legs.slice(0, 2)) { l.position.y = R.cy + .1; l.position.z = .12; l.rotation.x = -1.1; } for (const l of R.legs.slice(2)) { l.rotation.x = -1.4; l.position.y = .2; l.position.z = 0; }
      tube(R.legs[1], '#6f9b4c', 0, -.3, .1, .025, .6, .4); extra.sit = true; }
  } else if (kind === 'ostrich' || kind === 'flamingo' || kind === 'penguin' || kind === 'kangaroo') {
    const legs = [], body = grp(root, 0, 0, 0); let head, hp, tail = grp(root, 0, 0, 0);
    if (kind === 'ostrich') {   // 키 2.3 m: 다리 약 1.1 m · 목 약 0.9 m
      for (const k of [-1, 1]) { const l = grp(root, k * .16, 1.15, 0); seg(l, '#d9b5a6', [0, 0, 0], [0, -.55, -.08], .09, .06); seg(l, '#c99c8c', [0, -.55, -.08], [0, -1.12, .02], .045); ball(l, '#b8897a', 0, -1.13, .1, .07, .03, .14); legs.push(l); }
      ball(body, '#2a2422', 0, 1.3, 0, .38, .34, .55); ball(body, '#f3eee4', 0, 1.42, -.5, .22, .2, .22); for (const k of [-1, 1]) ball(body, '#f3eee4', k * .36, 1.3, -.1, .06, .18, .3);
      hp = grp(root, 0, 1.45, .4); seg(hp, '#d9a8a0', [0, 0, 0], [0, .78, .14], .07, .045); head = grp(hp, 0, .82, .16); ball(head, '#cfa49a', 0, 0, .03, .08, .07, .1); cone(head, '#e2c08a', 0, -.02, .14, .03, .12, Math.PI / 2); eyes(head, .055, .02, .07, .022);
    } else if (kind === 'flamingo') {   // 키 1.3 m: 다리 약 0.75 m
      for (const k of [-1, 1]) { const l = grp(root, k * .05, .78, 0); seg(l, '#e88a9a', [0, 0, 0], [0, -.38, .02], .018); seg(l, '#e88a9a', [0, -.38, .02], [0, -.77, -.02], .015); ball(l, '#e07a8a', 0, -.77, .04, .04, .01, .06); legs.push(l); }
      ball(body, '#f2a0b0', 0, .86, 0, .16, .15, .28); ball(body, '#1e1a1a', 0, .86, -.26, .1, .06, .07);
      hp = grp(root, 0, .92, .2); seg(hp, '#f4b0be', [0, 0, 0], [0, .2, .1], .035); seg(hp, '#f4b0be', [0, .2, .1], [0, .38, -.02], .03); head = grp(hp, 0, .4, -.02); ball(head, '#f4b0be', 0, 0, 0, .045, .045, .05); seg(head, '#f3ead6', [0, 0, .03], [0, -.06, .12], .018, .012); seg(head, '#1e1a1a', [0, -.06, .12], [0, -.1, .1], .012, .006); eyes(head, .035, .015, .02, .01);
    } else if (kind === 'penguin') {   // 젠투펭귄 키 약 0.75 m
      for (const k of [-1, 1]) { const l = grp(root, k * .08, .1, 0); ball(l, '#f08a2a', 0, -.07, .05, .06, .025, .09); legs.push(l); }
      ball(body, '#1f2226', 0, .36, 0, .19, .33, .17); ball(body, '#f6f4ef', 0, .33, .055, .15, .27, .13);
      for (const k of [-1, 1]) { const f = grp(body, k * .18, .45, 0); ball(f, '#1f2226', k * .02, -.12, 0, .03, .16, .07, 0, 0, k * .15); legs.push(f); }
      hp = grp(root, 0, .66, .02); head = grp(hp, 0, 0, 0); ball(head, '#1f2226', 0, 0, 0, .1, .1, .1); for (const k of [-1, 1]) ball(head, '#fbfaf6', k * .05, .04, .045, .035, .02, .02, 0, 0, k * .3);
      cone(head, '#f06a20', 0, -.01, .12, .022, .08, Math.PI / 2); eyes(head, .045, .01, .08, .012);
    } else {   // 붉은캥거루: 선 키 약 1.5 m
      for (const k of [-1, 1]) { const l = grp(root, k * .14, .48, -.05); ball(l, '#b8653e', 0, 0, 0, .13, .22, .2); seg(l, '#b8653e', [0, -.12, .05], [0, -.42, -.05], .06, .045); ball(l, '#8a4a2c', 0, -.45, .12, .05, .035, .22); legs.push(l); }
      ball(body, '#c46e44', 0, .78, .05, .22, .34, .2, -.35); ball(body, '#ead2b4', 0, .72, .16, .14, .24, .08, -.35);
      for (const k of [-1, 1]) seg(body, '#c46e44', [k * .14, .92, .2], [k * .12, .72, .32], .035, .025);
      hp = grp(root, 0, 1.18, .16); head = grp(hp, 0, 0, 0); ball(head, '#c46e44', 0, 0, .05, .1, .11, .17); ball(head, '#2a1d16', 0, -.03, .21, .03, .025, .025);
      for (const k of [-1, 1]) { cone(head, '#b8653e', k * .07, .19, -.02, .045, .2, 0, 0, -k * .2); } eyes(head, .065, .04, .13, .016);
      tail.position.set(0, .45, -.2); seg(tail, '#b8653e', [0, 0, 0], [0, -.42, -.75], .08, .03);
    }
    R = { body, legs, head, hp, tail, bird: kind !== 'kangaroo', kangaroo: kind === 'kangaroo' };
  }
  bakeAll(T, root, lam);
  return Object.assign({ g: root, kind }, R, extra);
}

/* 한 무리(Group)의 바로 아래 '그림 없는' 메시들을 꼭짓점 색 메시 하나로 합친다 — 그리기 횟수 줄이기 */
const VC = new WeakMap();
function bakeAll(T, root, lam) {
  const mat = VC.get(T) || (VC.set(T, new T.MeshLambertMaterial({ vertexColors: true })), VC.get(T));
  const groups = []; root.traverse(o => { if (o.isGroup || o === root) groups.push(o); });
  const nm = new T.Matrix3(), v = new T.Vector3();
  for (const g of groups) {
    const parts = g.children.filter(o => o.isMesh && !o.userData.keep && !o.material.map); if (parts.length < 2) { parts.forEach(p => { p.castShadow = true; }); continue; }
    let nv = 0, ni = 0; for (const m of parts) { const gp = m.geometry.attributes.position; nv += gp.count; ni += m.geometry.index ? m.geometry.index.count : gp.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), I = new Uint32Array(ni); let vo = 0, io = 0;
    for (const m of parts) { m.updateMatrix(); nm.getNormalMatrix(m.matrix); const gp = m.geometry.attributes.position, gn = m.geometry.attributes.normal, c = m.material.color;
      for (let i = 0; i < gp.count; i++) { const o = (vo + i) * 3; v.fromBufferAttribute(gp, i).applyMatrix4(m.matrix); P[o] = v.x; P[o + 1] = v.y; P[o + 2] = v.z; v.fromBufferAttribute(gn, i).applyMatrix3(nm).normalize(); N[o] = v.x; N[o + 1] = v.y; N[o + 2] = v.z; C[o] = c.r; C[o + 1] = c.g; C[o + 2] = c.b; }
      const idx = m.geometry.index; if (idx) for (let i = 0; i < idx.count; i++) I[io++] = idx.getX(i) + vo; else for (let i = 0; i < gp.count; i++) I[io++] = i + vo;
      vo += gp.count; g.remove(m); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(P, 3)); geo.setAttribute('normal', new T.BufferAttribute(N, 3)); geo.setAttribute('color', new T.BufferAttribute(C, 3)); geo.setIndex(new T.BufferAttribute(I, 1)); geo.computeBoundingSphere();
    const mesh = new T.Mesh(geo, mat); mesh.castShadow = true; g.add(mesh);
  }
}
