import { makeAnimal } from './animals.js';
import { locker, nodes, wildlife, roaming } from './grove.js';

export const colors = ['#e5939e', '#4ab2d1', '#ed9e37', '#85b44a', '#628cc9', '#d38459'];
export function field(T, S, W, me) {
  const cube = new T.BoxGeometry(),
    ball = new T.IcosahedronGeometry(1, 1);
  const group = (p, x = 0, y = 0, z = 0) => {
    const g = new T.Group();
    p.add(g);
    g.position.set(x, y, z);
    return g;
  };
  function mesh(p, c, x, y, z, w, h, d, geo = cube) {
    const m = new T.Mesh(geo, typeof c === 'string' ? W.lam(c) : c);
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    p.add(m);
    return m;
  }
  function sign(p, title, x, y, z) {
    const m = W.sprite([[title, 44]], 410, 85, undefined, 0.68);
    p.add(m);
    m.position.set(x, y, z);
    return m;
  }
  const wall = group(S, locker.x, 0, locker.z);
  wall.rotation.y = Math.PI;
  W.SOLID.push({ ...locker, hw: 2.8, hd: 0.53 });
  mesh(wall, '#e4ded0', 0, 1.93, 0, 5.6, 3.86, 0.98);
  mesh(wall, '#665b50', 0, 1.93, 0.5, 5.43, 3.63, 0.04);
  sign(wall, '🔐 학교 사물함', 0, 4.35, 0);
  const doors = [],
    lockGeo = new T.CylinderGeometry(0.067, 0.067, 0.046, 16);
  for (let i = 0; i < 30; i++) {
    const x = ((i % 6) - 2.5) * 0.9,
      y = 3.37 - Math.floor(i / 6) * 0.72;
    const g = group(wall, x + 0.44, y, 0.54);
    doors.push(g);
    mesh(g, '#f6f0e1', -0.44, 0, 0, 0.882, 0.698, 0.05);
    const label = W.sprite([[String(i + 1).padStart(2, '0'), 64, 'white']], 172, 84, colors[i % 6], 0.19);
    label.position.set(-0.44, 0.19, 0.04);
    g.add(label);
    mesh(g, '#c7a465', -0.74, -0.03, 0.05, 1, 1, 1, lockGeo).rotation.x = Math.PI / 2;
    mesh(g, '#352c29', -0.74, -0.03, 0.076, 0.023, 0.055, 0.01);
  }
  const grove = group(S);
  sign(grove, '🌿 채집 숲', 0, 2.5, -87);
  sign(grove, '🐾 야생동물 주의', 10, 2.6, -86);
  const plants = nodes.map(({ k, x, z }) => {
    const g = group(grove, x, 0, z);
    if (k === 'tree') {
      mesh(g, '#88502d', 0, 1.4, 0, 0.32, 1.35, 0.32, new T.CylinderGeometry(0.7, 1, 2, 9));
      for (let j = 0; j < 3; j++)
        mesh(
          g,
          ['#357455', '#569744', '#8ab847'][j],
          0,
          2 + j * 0.8,
          0,
          1.5 - j * 0.24,
          2,
          1.5 - j * 0.24,
          new T.ConeGeometry(1, 1, 9),
        );
      mesh(grove, '#ab794d', x, 0.16, z, 0.36, 0.16, 0.36, new T.CylinderGeometry(1, 1, 2, 9));
    } else if (k === 'fruit') {
      mesh(g, '#4d984c', 0, 0.43, 0, 0.91, 0.61, 0.76, ball);
      for (let j = -1; j <= 1; j++)
        mesh(g, '#ed4731', j * 0.46, 0.86 - Math.abs(j) * 0.16, 0.48, 0.155, 0.17, 0.155, ball);
    } else if (k === 'stone') mesh(g, '#94939e', 0, 0.2, 0, 0.5, 0.33, 0.39, ball);
    else {
      mesh(g, '#844420', 0, 0.13, 0, 1.25, 0.15, 0.14).rotation.y = 0.45;
      mesh(g, '#844420', 0.2, 0.13, 0.14, 0.58, 0.12, 0.12).rotation.y = -0.7;
    }
    return g;
  });
  function beast(kind) {
    if (kind === '곰') {
      const a = makeAnimal(T, 'bear', { low: true });
      grove.add(a.g);
      return { g: a.g, legs: [] };
    }
    const g = group(grove),
      hen = kind === '닭',
      c = hen ? '#fff1cf' : '#704635',
      legs = [];
    mesh(g, c, 0, 0.69, 0, 0.46, 0.46, 0.68, ball);
    mesh(g, c, 0, hen ? 1.13 : 0.78, 0.5, 0.36, 0.37, 0.36, ball);
    mesh(g, hen ? '#ec9e28' : '#ae725c', 0, hen ? 1.08 : 0.68, 0.84, 0.2, 0.14, 0.14, ball);
    if (hen) mesh(g, '#d43620', 0, 1.5, 0.51, 0.09, 0.16, 0.21, ball);
    for (const side of [-1, 1]) {
      mesh(g, '#201916', side * 0.18, hen ? 1.22 : 0.88, 0.81, 0.05, 0.05, 0.05, ball);
      if (!hen) mesh(g, c, side * 0.22, 1.1, 0.41, 0.12, 0.23, 0.1, ball);
      else mesh(g, '#efcfa4', side * 0.4, 0.76, 0, 0.14, 0.27, 0.39, ball);
      for (const z of hen ? [0] : [-0.31, 0.31])
        legs.push(mesh(g, hen ? '#df9126' : c, side * 0.21, 0.26, z, 0.13, 0.49, 0.13));
    }
    if (hen) g.scale.setScalar(0.76);
    return { g, legs };
  }
  const animals = wildlife.map(beast);
  const pack = group(me.g.userData.av.body, 0, 0.67, -0.26);
  mesh(pack, '#285f59', 0, 0, 0, 0.48, 0.51, 0.2);
  mesh(pack, '#d99743', 0, -0.085, -0.115, 0.39, 0.21, 0.08);
  mesh(pack, '#73b39c', 0, 0.115, -0.11, 0.46, 0.16, 0.06);
  mesh(pack, '#ffdf8b', 0, 0.04, -0.16, 0.075, 0.11, 0.04);
  const lost = new Map();
  const marker = sign(new T.Group(), '🎒 내 가방', 0, 1.6, 0);
  const tipMarker = sign(new T.Group(), '🔸 화살촉', 0, 1.1, 0);
  const gem = mesh(new T.Group(), '#ffc44c', 0, 0, 0, 0.24, 0.38, 0.24, new T.OctahedronGeometry(1));
  function sync(drops) {
    for (const [id, g] of lost)
      if (!drops.some((d) => d.id === id)) {
        S.remove(g);
        lost.delete(id);
      }
    for (const d of drops)
      if (!lost.has(d.id)) {
        const g = group(S, d.x, 0.46, d.z),
          bag = pack.clone();
        bag.position.set(0, 0, 0);
        bag.scale.setScalar(1.8);
        if (d.kind === 'tip') g.add(gem.clone(), tipMarker.clone());
        else g.add(bag, marker.clone());
        lost.set(d.id, g);
      }
  }
  return {
    sync,
    aim(ray) {
      const hit = ray.intersectObjects(
        animals.filter((a) => a.g.visible).map((a) => a.g),
        true,
      )[0];
      if (!hit) return;
      let g = hit.object;
      while (g.parent && g.parent !== grove) g = g.parent;
      return g.position;
    },
    tick(state, time, opened) {
      if (pack.parent !== me.g.userData.av.body) me.g.userData.av.body.add(pack);
      wall.visible = me.holder.position.distanceTo(wall.position) < 38;
      doors.forEach((g, i) => (g.rotation.y += ((opened === i + 1 ? 1.35 : 0) - g.rotation.y) * 0.15));
      grove.visible = me.holder.position.z < -48 && Math.abs(me.holder.position.x) < 70;
      if (!grove.visible) return;
      plants.forEach((g, i) => (g.visible = !(state.cool[i] > time)));
      animals.forEach(({ g, legs }, i) => {
        const p = roaming(i, time);
        g.visible = !(state.cool['a' + i] > time);
        g.position.set(p.x, 0.04 * Math.abs(Math.sin(time / 160)), p.z);
        g.rotation.y = p.angle;
        legs.forEach((leg, j) => (leg.rotation.x = Math.sin(time / 160 + j * 2) * 0.44));
      });
    },
  };
}
