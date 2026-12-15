/* 체험관 동물원(북동쪽 넓은 구역): 13종 42마리 — 실제 몸 크기(animals.js 의 M = 1.2 단위/m)로
   - 가운데 산책길(동서) 북쪽에 맹수 · 코끼리 · 사바나, 남쪽에 홍학 · 캥거루 · 판다 · 반달곰 · 북극곰 · 펭귄.
   - 관람장마다 바닥 · 울타리(한 번에 그리기) · 꾸밈 · 안내판 · 관람 자리(카드). 안으로는 못 들어간다(SOLID).
   - 동물은 제 관람장 안에서 쉬다가(풀 뜯기 · 엎드리기 · 한 다리로 서기) 걸어가요. 걸음 빠르기도 실제에 가깝게(m/s × M).
   - 내가 동물원 가까이(150 단위 안) 있을 때만 움직인다. */
import { makeAnimal, M, PERSON } from './animals.js';
export const ZOO_ZONE = { x: 110, z: -64, w: 148, d: 68 };
const PZ = -63.5;   // 산책길 가운데 z

/* 종 정보(대략값 · IUCN 적색목록 등급) — 카드에 나온다 */
export const FACTS = {
  elephant: { ic: '🐘', name: '아프리카코끼리', size: '어깨높이 약 3.2 m · 몸무게 약 6 t', h: 3.2, more: '땅에 사는 가장 큰 동물. 하루에 풀 · 나뭇잎을 약 150 kg 먹고, 큰 귀를 흔들어 몸을 식혀요.', iucn: '위기(EN)' },
  giraffe: { ic: '🦒', name: '기린', size: '키 약 5 m · 몸무게 약 1.2 t', h: 5, more: '목뼈는 사람처럼 7개지만 하나가 25 cm 넘게 길어요. 높은 아카시아 잎을 먹어요.', iucn: '취약(VU)' },
  zebra: { ic: '🦓', name: '사바나얼룩말', size: '어깨높이 약 1.3 m · 약 350 kg', h: 1.3, more: '줄무늬는 저마다 달라 지문처럼 서로를 알아봐요.', iucn: '준위협(NT)' },
  ostrich: { ic: '🪶', name: '타조', size: '키 약 2.3 m · 약 120 kg', h: 2.3, more: '날지 못하는 가장 큰 새. 시속 약 70 km로 달려요.', iucn: '관심대상(LC)' },
  rhino: { ic: '🦏', name: '흰코뿔소', size: '어깨높이 약 1.8 m · 약 2.3 t', h: 1.75, more: '넓적한 입으로 풀을 뜯어요. 뿔은 털과 같은 케라틴이에요.', iucn: '준위협(NT)' },
  lion: { ic: '🦁', name: '사자', size: '수컷 어깨높이 약 1.2 m · 약 190 kg', h: 1.2, more: '무리(프라이드)로 사는 유일한 고양잇과. 하루 16~20시간을 쉬어요.', iucn: '취약(VU)' },
  tiger: { ic: '🐯', name: '한국호랑이(아무르호랑이)', size: '몸길이 약 2 m + 꼬리 약 1 m · 약 200 kg', h: 1, more: '가장 큰 고양잇과. 줄무늬는 털뿐 아니라 피부에도 있어요.', iucn: '위기(EN)' },
  panda: { ic: '🐼', name: '자이언트판다', size: '어깨높이 약 0.75 m · 약 100 kg', h: .75, more: '하루 10시간 넘게 대나무를 먹어요(약 12~38 kg).', iucn: '취약(VU)' },
  bear: { ic: '🐻', name: '반달가슴곰', size: '어깨높이 약 0.85 m · 약 120 kg', h: .85, more: '가슴의 흰 반달무늬가 이름이 되었어요. 천연기념물이고 지리산에서 복원하고 있어요.', iucn: '취약(VU)' },
  polar: { ic: '🐻‍❄️', name: '북극곰', size: '어깨높이 약 1.4 m · 수컷 약 450 kg', h: 1.4, more: '털은 속이 빈 투명한 관이고 피부는 검은색이에요. 헤엄을 아주 잘 쳐요.', iucn: '취약(VU)' },
  penguin: { ic: '🐧', name: '젠투펭귄', size: '키 약 0.75 m · 약 6 kg', h: .75, more: '물속에서 시속 약 36 km — 가장 빠른 펭귄이에요.', iucn: '관심대상(LC)' },
  flamingo: { ic: '🦩', name: '큰홍학', size: '키 약 1.3 m · 약 3.5 kg', h: 1.3, more: '분홍빛은 먹이(작은 새우 · 조류)의 색소에서 와요. 한 다리로 서서 쉬어요.', iucn: '관심대상(LC)' },
  kangaroo: { ic: '🦘', name: '붉은캥거루', size: '선 키 약 1.5 m · 약 85 kg', h: 1.5, more: '굵은 꼬리로 균형을 잡고 한 번에 약 8 m를 뛰어요.', iucn: '관심대상(LC)' },
};
FACTS.lioness = FACTS.lion;
/* 걸음 빠르기(m/s) · 쉬는 시간(초) · 쉴 때 모습 */
const ACT = { elephant: [1.1, 5, 12, 'graze'], giraffe: [1.2, 4, 10, 'browse'], zebra: [1.3, 3, 9, 'graze'], ostrich: [1.4, 3, 8, 'look'], rhino: [.9, 6, 14, 'graze'],
  lion: [.9, 14, 30, 'lie'], lioness: [1, 10, 24, 'lie'], tiger: [1.2, 3, 8, 'look'], panda: [.5, 8, 16, 'graze'], bear: [.7, 5, 12, 'graze'], polar: [1, 5, 12, 'look'],
  penguin: [.35, 3, 9, 'look'], flamingo: [.45, 6, 14, 'leg'], kangaroo: [2.2, 5, 12, 'graze'] };
const SWIM = new Set(['elephant', 'polar', 'penguin', 'flamingo', 'tiger']);

export function buildZoo(T, S, W, opt = {}) {
  const { add, lam, sprite } = W, low = !!opt.lowEnd, root = new T.Group(); root.name = 'zoo'; S.add(root);
  const actx = { lam, tex: W.tex, low }, rnd = (a, b) => a + Math.random() * (b - a);
  const plane = (c, x, z, w, d, y = .03) => { const m = add(new T.PlaneGeometry(w, d), lam(c), x, y, z, root, false); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m; };
  const disc = (c, x, z, rx, rz, y = .05, water) => { const m = add(new T.CircleGeometry(1, 40), water ? new T.MeshLambertMaterial({ color: c, emissive: '#1f5a70', emissiveIntensity: .12 }) : lam(c), x, y, z, root, false); m.rotation.x = -Math.PI / 2; m.scale.set(rx, rz, 1); m.receiveShadow = true; if (water) W.water.push(m.material); return m; };
  const SPH = new T.SphereGeometry(1, low ? 8 : 12, low ? 6 : 8), CYL = new T.CylinderGeometry(1, 1, 1, 8), BOX = new T.BoxGeometry(1, 1, 1);
  const mesh = (geo, c, x, y, z, sx, sy, sz, ry = 0) => { const m = add(geo, lam(c), x, y, z, root, !low); m.scale.set(sx, sy, sz); m.rotation.y = ry; return m; };

  /* ── 땅 · 산책길 · 들어가는 길 · 정문 ── */
  plane('#c3d29a', ZOO_ZONE.x, ZOO_ZONE.z, ZOO_ZONE.w, ZOO_ZONE.d, .015);
  plane('#e6d4ac', 114.5, PZ, 135, 5, .025);
  { const seg = (x1, z1, x2, z2, w) => { const l = Math.hypot(x2 - x1, z2 - z1), m = plane('#e6d4ac', (x1 + x2) / 2, (z1 + z2) / 2, w, l, .024); m.rotation.z = Math.atan2(x2 - x1, z2 - z1); }; seg(31.2, -18, 47, -38, 4); seg(47, -38, 47, PZ, 4); }
  { for (const x of [43.6, 50.4]) { mesh(BOX, '#7a5236', x, 2.4, -36, .7, 4.8, .7); mesh(BOX, '#5a3a22', x, 4.95, -36, 1, .3, 1); W.SOLID.push({ x, z: -36, hw: .4, hd: .4 }); }
    { const g = sprite([['🦁 동물원 가는 길', 50], ['기린 · 코끼리 · 호랑이 · 펭귄 …', 26, '#725334']], 420, 120, undefined, .6); g.position.set(38.5, 3.2, -22.5); root.add(g); mesh(CYL, '#6a4a2a', 38.5, 1.2, -22.5, .1, 2.4, .1); }
    mesh(BOX, '#3f6b4a', 47, 5.2, -36, 8, 1.1, .35); const s = sprite([['🦁 체험관 동물원', 60, '#28533e'], ['13종 42마리 · 실제 크기 그대로', 30, '#725334']], 520, 150, undefined, .8); s.position.set(47, 7, -36); root.add(s); }

  /* ── 울타리: 기둥 · 가로대를 한 번에 그리기로 ── */
  const posts = [], rails = [];
  const fence = (x, z, hw, hd, h = 1.25) => { const edge = (x1, z1, x2, z2) => { const l = Math.hypot(x2 - x1, z2 - z1), n = Math.ceil(l / 2.2), a = Math.atan2(x2 - x1, z2 - z1);
      for (let i = 0; i <= n; i++) posts.push([x1 + (x2 - x1) * i / n, z1 + (z2 - z1) * i / n, h]); for (const y of [h * .4, h * .9]) rails.push([(x1 + x2) / 2, y, (z1 + z2) / 2, l, a]); };
    edge(x - hw, z - hd, x + hw, z - hd); edge(x - hw, z + hd, x + hw, z + hd); edge(x - hw, z - hd, x - hw, z + hd); edge(x + hw, z - hd, x + hw, z + hd); };

  /* ── 꾸밈 ── */
  const rock = (x, z, s, c = '#9a968c') => { const m = mesh(SPH, c, x, s * .35, z, s, s * .62, s * .8, rnd(0, 3)); return { x, z, r: s * .85 }; };
  const acacia = (x, z, s = 1) => { mesh(CYL, '#6a4a30', x, 2.2 * s, z, .22 * s, 4.4 * s, .22 * s); for (const [dx, dz] of [[0, 0], [1.3, .4], [-1.2, -.5]]) mesh(SPH, '#6f8f44', x + dx * s, 4.6 * s, z + dz * s, 2.2 * s, .55 * s, 1.8 * s); return { x, z, r: .6 * s }; };
  const pine = (x, z, s = 1) => { mesh(CYL, '#6a4a2a', x, 1.2 * s, z, .2 * s, 2.4 * s, .2 * s); [[2, 1.8, 2.5, '#3d6a44'], [1.5, 1.4, 3.6, '#4a7c4e'], [1, 1.1, 4.5, '#5a8e5a']].forEach(([r, h, y, c]) => mesh(new T.ConeGeometry(1, 1, 8), c, x, y * s, z, r * s, h * s, r * s)); return { x, z, r: .5 * s }; };
  const euca = (x, z) => { mesh(CYL, '#e6ddd0', x, 2.4, z, .18, 4.8, .18); mesh(SPH, '#8fa58a', x, 5.2, z, 1.8, 1.5, 1.8); return { x, z, r: .5 }; };
  const bamboo = (x, z) => { for (let i = 0; i < (low ? 5 : 9); i++) { const a = i * 2.4, r = .25 + (i % 3) * .2, h = rnd(3.5, 6); mesh(CYL, '#7fa64e', x + Math.cos(a) * r, h / 2, z + Math.sin(a) * r, .06, h, .06); mesh(SPH, '#4f8a42', x + Math.cos(a) * r, h, z + Math.sin(a) * r, .45, .3, .45); } return { x, z, r: .9 }; };
  const log = (x, z, l, a) => { const m = mesh(CYL, '#7a5236', x, .3, z, .3, l, .3); m.rotation.set(0, a, Math.PI / 2); return { x, z, r: l * .45 }; };
  const ice = (x, z, s) => { mesh(BOX, '#dcecf4', x, s * .4, z, s * 1.4, s * .8, s, rnd(0, 3)); return { x, z, r: s * .8 }; };
  const mound = (x, z) => { mesh(new T.ConeGeometry(.7, 2.2, 7), '#b88a5a', x, 1.1, z, 1, 1, 1); return { x, z, r: .8 }; };

  /* ── 관람장 ── id · 이름 · 가운데 · 반너비 · 바닥 · 동물 · 꾸밈(장애물 돌려줌) */
  const HABS = [
    { id: 'lion', ic: '🦁', name: '사자 언덕', x: 62, z: -83.5, hw: 12, hd: 11.5, ground: '#d8c48a', animals: [['lion', 1], ['lioness', 2]],
      deco: h => [rock(h.x - 4, h.z - 4, 2.6, '#b5a68a'), rock(h.x - 1.6, h.z - 5.5, 2, '#a89a7e'), acacia(h.x + 6, h.z - 5, .9), log(h.x + 3, h.z + 4, 3, .6)] },
    { id: 'tiger', ic: '🐯', name: '한국호랑이 숲', x: 89, z: -83.5, hw: 11, hd: 11.5, ground: '#8aa86a', pool: [94, -88, 3.2, 2.4], animals: [['tiger', 2]],
      deco: h => [pine(h.x - 6, h.z - 7), pine(h.x - 7.5, h.z + 2, .9), pine(h.x + 2, h.z - 8, 1.1), rock(h.x - 2, h.z + 3, 1.3), log(h.x + 1, h.z - 2, 3.2, 1.2)] },
    { id: 'elephant', ic: '🐘', name: '코끼리 마을', x: 118, z: -83.5, hw: 14, hd: 11.5, ground: '#c9a878', pool: [112, -88, 4.5, 3.2, '#8a7a5a'], animals: [['elephant', 2], ['elephant', 1, .38]],
      deco: h => [acacia(h.x + 8, h.z - 6, 1.2), log(h.x + 2, h.z + 5, 4, .3), rock(h.x + 10, h.z + 6, 1.4)], chart: [118 - 13.4, -71.6] },
    { id: 'savanna', ic: '🦒', name: '아프리카 사바나', x: 158.5, z: -83.5, hw: 22.5, hd: 11.5, ground: '#d4c27a', pool: [150, -88, 4, 2.6], animals: [['giraffe', 2], ['giraffe', 1, .64], ['zebra', 4], ['ostrich', 2], ['rhino', 1]],
      deco: h => [acacia(h.x + 10, h.z - 6, 1.3), acacia(h.x - 14, h.z - 7, 1.1), acacia(h.x + 17, h.z + 4, 1), mound(h.x + 3, h.z - 8), mound(h.x - 6, h.z + 6), rock(h.x + 14, h.z - 2, 1.1)], chart: [158.5 - 21.9, -71.6] },
    { id: 'flamingo', ic: '🦩', name: '홍학 호수', x: 62, z: -47, hw: 9, hd: 9, ground: '#b9cf8e', pool: [62, -46, 7, 6.2, '#8fc4cc'], animals: [['flamingo', 10]], wade: true,
      deco: h => { for (let i = 0; i < 14; i++) { const a = i * .45 + 3.6, x = h.x + Math.cos(a) * 7.5, z = h.z + 1 + Math.sin(a) * 6.8; mesh(CYL, '#6f9a4a', x, .7, z, .03, 1.4, .03); } return []; } },
    { id: 'kangaroo', ic: '🦘', name: '캥거루 들판', x: 84, z: -47, hw: 9, hd: 9, ground: '#c98f62', animals: [['kangaroo', 3]], deco: h => [euca(h.x - 5, h.z + 5), euca(h.x + 5, h.z + 6), rock(h.x + 4, h.z - 3, 1.2, '#a8765a')] },
    { id: 'panda', ic: '🐼', name: '판다 대나무숲', x: 105, z: -47, hw: 8, hd: 9, ground: '#9fbf78', animals: [['panda', 1], ['panda', 1, 1, true]],
      deco: h => { mesh(BOX, '#8a6240', h.x + 3, 1.2, h.z + 4, 3, .25, 2.2); for (const [dx, dz] of [[-1.3, -1], [1.3, -1], [-1.3, 1], [1.3, 1]]) mesh(CYL, '#7a5236', h.x + 3 + dx, .6, h.z + 4 + dz, .12, 1.2, .12); return [bamboo(h.x - 5, h.z - 5), bamboo(h.x - 6, h.z + 3), bamboo(h.x + 5, h.z - 5), { x: h.x + 3, z: h.z + 4, r: 2 }]; } },
    { id: 'bear', ic: '🐻', name: '반달가슴곰 숲', x: 124, z: -47, hw: 7, hd: 9, ground: '#8fa868', pool: [126, -42, 2.2, 1.8], animals: [['bear', 2]], deco: h => [pine(h.x - 4, h.z + 5, .9), log(h.x + 1, h.z - 4, 3, .4), rock(h.x - 3, h.z - 4, 1.2)] },
    { id: 'polar', ic: '🐻‍❄️', name: '북극곰 얼음 바다', x: 145, z: -47, hw: 10, hd: 9, ground: '#eef3f5', pool: [147, -45, 6, 4.6, '#5aa2c8'], animals: [['polar', 2]], deco: h => [ice(h.x - 7, h.z - 5, 1.6), ice(h.x - 6, h.z + 5, 1.2), ice(h.x + 7, h.z - 6, 1.4)] },
    { id: 'penguin', ic: '🐧', name: '펭귄 바닷가', x: 169, z: -47, hw: 10, hd: 9, ground: '#b7b4aa', pool: [171, -45, 6, 4.4, '#4f98c0'], animals: [['penguin', 8]], deco: h => [rock(h.x - 7, h.z - 5, 1.6, '#8a8780'), rock(h.x - 7, h.z + 4, 1.2, '#8a8780'), rock(h.x + 8, h.z - 6, 1.1, '#8a8780')] },
  ];
  const animals = [];
  for (const h of HABS) {
    plane(h.ground, h.x, h.z, h.hw * 2, h.hd * 2, .03); fence(h.x, h.z, h.hw, h.hd); W.SOLID.push({ x: h.x, z: h.z, hw: h.hw + .1, hd: h.hd + .1 });
    h.obs = h.deco(h) || []; if (h.pool) { const [x, z, rx, rz, c] = h.pool; disc(c || '#79b8c8', x, z, rx, rz, .05, true); disc('#a59d8e', x, z, rx + .35, rz + .35, .04); h.water = { x, z, rx, rz }; }
    const north = h.z < PZ; h.view = { x: h.x, z: north ? h.z + h.hd + 2.6 : h.z - h.hd - 2.6 };
    const s = sprite([[`${h.ic} ${h.name}`, 48, '#28533e'], [h.animals.map(([k]) => FACTS[k].name).filter((v, i, a) => a.indexOf(v) === i).join(' · '), 26, '#725334']], 460, 120, undefined, .62);
    s.position.set(h.x + h.hw * .55, 3.3, north ? h.z + h.hd + .4 : h.z - h.hd - .4); root.add(s); mesh(CYL, '#6a4a2a', s.position.x, 1.3, s.position.z, .08, 2.6, .08);   // 안내판은 옆으로 — 관람 자리에서 동물을 가리지 않게
    if (h.chart) { const [cx, cz] = h.chart; mesh(BOX, '#fffaf0', cx, 6.2 * M / 2, cz, .3, 6.2 * M, .3); for (let m = 1; m <= 6; m++) { mesh(BOX, m % 5 ? '#c9852a' : '#d6402a', cx, m * M, cz + .16, .6, .08, .05); const t = sprite([[`${m} m`, 46]], 150, 70, 'rgba(255,251,242,.9)', .35); t.position.set(cx + .55, m * M, cz + .2); root.add(t); } W.SOLID.push({ x: cx, z: cz, hw: .25, hd: .25 }); }
    for (const [kind, n, sc = 1, sit] of h.animals) for (let i = 0; i < n; i++) {
      const A = makeAnimal(T, kind, Object.assign(actx, { sit: !!sit })); delete actx.sit; const g = new T.Group(); g.add(A.g); root.add(g); A.g.scale.setScalar(M * sc);
      const a = { A, g, h, kind, sc, sit: !!sit, wait: rnd(0, 6), ph: rnd(0, 6), yaw: rnd(0, 6), tx: 0, tz: 0, moving: false, act: ACT[kind] };
      pick(a, true); g.position.set(a.tx, 0, a.tz); g.rotation.y = a.yaw; animals.push(a);
    }
  }
  function inside(h, x, z, sw) { if (Math.abs(x - h.x) > h.hw - 1.2 || Math.abs(z - h.z) > h.hd - 1.2) return false; for (const o of h.obs) if (Math.hypot(x - o.x, z - o.z) < o.r + .8) return false;
    const w = h.water; if (w && !sw && ((x - w.x) / (w.rx + .5)) ** 2 + ((z - w.z) / (w.rz + .5)) ** 2 < 1) return false; return true; }
  function pick(a, first) { const h = a.h, sw = SWIM.has(a.kind) || h.wade; for (let k = 0; k < 20; k++) { const x = h.x + rnd(-h.hw, h.hw), z = h.z + rnd(-h.hd, h.hd); if (inside(h, x, z, sw)) { a.tx = x; a.tz = z; return; } } if (first) { a.tx = h.x; a.tz = h.z + h.hd * .5; } }
  const inWater = (a, x, z) => { const w = a.h.water; return w && ((x - w.x) / w.rx) ** 2 + ((z - w.z) / w.rz) ** 2 < .8; };

  /* ── 울타리 · 벤치 · 가로등을 한 번에 그리기 ── */
  const benches = []; for (let x = 56; x <= 176; x += 15) for (const s of [-1, 1]) benches.push([x + 7, PZ + s * 3.8]);
  const IM = (geo, c, n) => { const m = new T.InstancedMesh(geo, lam(c), n); m.castShadow = !low; m.receiveShadow = true; root.add(m); return m; };
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), SC = new T.Vector3();
  { const pm = IM(BOX, '#7a5236', posts.length); posts.forEach(([x, z, hh], i) => { M4.compose(V.set(x, hh / 2, z), Q.identity(), SC.set(.14, hh, .14)); pm.setMatrixAt(i, M4); });
    const rm = IM(BOX, '#a4774e', rails.length); rails.forEach(([x, y, z, l, a], i) => { Q.setFromEuler(E.set(0, a, 0)); M4.compose(V.set(x, y, z), Q, SC.set(.08, .1, l)); rm.setMatrixAt(i, M4); });
    const bs = IM(BOX, '#8a5a2b', benches.length * 2); benches.forEach(([x, z], i) => { const r = z > PZ ? 0 : Math.PI; Q.setFromEuler(E.set(0, r, 0)); M4.compose(V.set(x, .5, z), Q, SC.set(2.2, .12, .6)); bs.setMatrixAt(i * 2, M4); M4.compose(V.set(x, .82, z + (z > PZ ? .3 : -.3)), Q, SC.set(2.2, .5, .1)); bs.setMatrixAt(i * 2 + 1, M4); }); }

  /* 이 종의 첫 동물: 세계 위치와 키(카메라 맞추기용) */
  const WP = new T.Vector3();
  const API = { pens: HABS.map(h => ({ x: h.x, z: h.z, hw: h.hw, hd: h.hd })), HABS, animals, GATE: { x: 47, z: -38.5 }, CENTER: ZOO_ZONE,
    species: h => [...new Set(h.animals.map(([k]) => k === 'lioness' ? 'lion' : k))],
    focus(kind) { const a = animals.find(a => (a.kind === kind || (kind === 'lion' && a.kind === 'lioness')) && a.sc === 1) || animals.find(a => a.kind === kind); if (!a) return null; a.g.getWorldPosition(WP); return { x: WP.x, y: FACTS[kind].h * M * .6, z: WP.z }; },
    tick };
  let time = 0;
  function tick(dt, p) {
    time += dt; if (Math.hypot(p.x - ZOO_ZONE.x, p.z - ZOO_ZONE.z) > 150) return;
    for (const a of animals) { const R = a.A, [spd0, w0, w1, rest] = a.act, k = a.kind;
      if (a.sit) { R.head.rotation.x = Math.sin(time * 1.6 + a.ph) * .12; continue; }
      let sp = 0;
      if (a.wait > 0) { a.wait -= dt; if (a.wait <= 0) { pick(a); a.moving = true; } }
      else { const dx = a.tx - a.g.position.x, dz = a.tz - a.g.position.z, d = Math.hypot(dx, dz);
        if (d < .3) { a.moving = false; a.wait = rnd(w0, w1); }
        else { const want = Math.atan2(dx, dz); let dy = Math.atan2(Math.sin(want - a.yaw), Math.cos(want - a.yaw)); a.yaw += dy * Math.min(1, dt * 1.6);
          sp = spd0 * (Math.abs(dy) > 1.2 ? .35 : 1); const st = Math.min(d, sp * M * a.sc ** .3 * dt); a.g.position.x += Math.sin(a.yaw) * st; a.g.position.z += Math.cos(a.yaw) * st; } }
      a.g.rotation.y = a.yaw;
      const moving = sp > 0, legL = (R.legL || .6) * a.sc; a.ph += dt * (moving ? sp / Math.max(.25, legL) * 1.9 : .8);
      const w = inWater(a, a.g.position.x, a.g.position.z), sink = w && k !== 'flamingo' ? (k === 'penguin' ? .55 : k === 'elephant' ? .25 : .45) * FACTS[k].h * M * a.sc : 0;
      a.g.position.y += (-sink - a.g.position.y) * Math.min(1, dt * 3);
      if (R.bird) {   /* 새: 두 다리 번갈아 · 펭귄은 뒤뚱 · 홍학은 쉴 때 한 다리 */
        const s = Math.sin(a.ph); if (k === 'penguin') { R.body.rotation.z = moving ? s * .12 : 0; R.legs[0].rotation.x = moving ? s * .4 : 0; R.legs[1].rotation.x = -R.legs[0].rotation.x; R.body.rotation.x = w ? 1.2 : 0; if (R.legs[2]) { R.legs[2].rotation.z = moving ? .3 + s * .2 : .15; R.legs[3].rotation.z = -R.legs[2].rotation.z; } }
        else { R.legs[0].rotation.x = moving ? s * .45 : 0; R.legs[1].rotation.x = moving ? -s * .45 : (k === 'flamingo' && !moving && a.wait > 0 ? -2.3 : 0); }
        R.hp.rotation.x = moving ? Math.sin(a.ph * 2) * .08 : (k === 'flamingo' && !moving ? (Math.sin(time * .3 + a.ph) > .4 ? .9 : 0) : Math.sin(time * .7 + a.ph) * .1); R.head.rotation.y = Math.sin(time * .5 + a.ph) * .4;
        continue; }
      if (R.kangaroo) { const hop = moving ? Math.abs(Math.sin(a.ph * .5)) : 0; a.g.position.y = hop * .55 * M * a.sc; for (const l of R.legs) l.rotation.x = moving ? -.6 + hop * .9 : 0; R.tail.rotation.x = moving ? -.2 + hop * .3 : 0; R.hp.rotation.x = !moving && a.wait > 0 ? .5 + Math.sin(time + a.ph) * .05 : 0; continue; }
      /* 네발: 대각선 다리끼리 같이 · 쉴 때 풀 뜯기 / 엎드리기 */
      const s = Math.sin(a.ph), amp = moving ? .32 : 0, lie = !moving && rest === 'lie' && a.wait > 2;
      R.legs[0].rotation.x = s * amp; R.legs[3].rotation.x = s * amp; R.legs[1].rotation.x = -s * amp; R.legs[2].rotation.x = -s * amp;
      const ly = lie ? -R.legL * .82 : 0; R.body.position.y += (ly - R.body.position.y) * Math.min(1, dt * 2); if (lie) for (const l of R.legs) l.rotation.x = l === R.legs[0] || l === R.legs[1] ? -1.35 : 1.35;
      for (const l of R.legs) l.position.y = R.cy + R.body.position.y;
      R.hp.userData.y0 ??= R.hp.position.y; R.hp.position.y = R.hp.userData.y0 + R.body.position.y; if (R.neck) { R.neck.userData.y0 ??= R.neck.position.y; R.neck.position.y = R.neck.userData.y0 + R.body.position.y; } R.tail.userData.y0 ??= R.tail.position.y; R.tail.position.y = R.tail.userData.y0 + R.body.position.y;
      const graze = !moving && (rest === 'graze' || rest === 'browse') && Math.sin(time * .25 + a.ph) > -.2;
      const tgt = graze ? (rest === 'browse' ? -.25 : R.neck ? .9 : .45) : moving ? Math.sin(a.ph * 2) * .04 : Math.sin(time * .4 + a.ph) * .08;
      const H = R.neck || R.head; H.rotation.x += (tgt - H.rotation.x) * Math.min(1, dt * 1.5); R.head.rotation.y = graze ? 0 : Math.sin(time * .35 + a.ph) * .35;
      R.tail.rotation.z = Math.sin(time * 2.2 + a.ph) * .25;
      if (R.ears) for (const [i, e] of R.ears.entries()) e.rotation.y = (i ? -1 : 1) * (.15 + Math.sin(time * 1.8 + a.ph) * .25);
      if (R.trunk) R.trunk.rotation.x = Math.sin(time * 1.1 + a.ph) * .25 + (graze ? .3 : 0);
    }
  }
  return API;
}
