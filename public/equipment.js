import { trace } from './grove.js';
export function equipment(T, S, me) {
  const dart = new T.Group(),
    blade = new T.Group(),
    flash = new T.Group();
  S.add(dart, flash);
  function piece(g, color, w, h, d, x, y, z) {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color }));
    m.position.set(x, y, z);
    g.add(m);
    return m;
  }
  piece(dart, 0xffcf55, 0.075, 0.075, 0.88, 0, 0, -0.44);
  for (const side of [-1, 1])
    piece(dart, 0xfffcdb, 0.09, 0.09, 0.34, 0.1 * side, 0, -0.14).rotation.y = -side * 0.7;
  piece(blade, 0x574538, 0.11, 0.21, 0.1, 0, -0.4, 0);
  piece(blade, 0xe9bc5a, 0.28, 0.06, 0.1, 0, -0.52, 0);
  piece(blade, 0xb6d5ea, 0.15, 0.51, 0.07, 0, -0.8, 0);
  piece(blade, 0xf6ffff, 0.09, 0.13, 0.055, 0, -1.11, 0);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    piece(flash, 0xffdc5c, 0.075, 0.29, 0.07, Math.sin(a) * 0.44, Math.cos(a) * 0.44, 0).rotation.z = -a;
  }
  dart.visible = blade.visible = flash.visible = false;
  let motion;
  return {
    start(k, angle, t, cool) {
      const p = me.holder.position;
      const end = trace(p, angle, k, t, cool);
      motion = { k, angle, end, x: p.x, z: p.z, start: performance.now() };
      dart.rotation.y = angle;
      return end.ms;
    },
    tick(k) {
      const arm = me.g.userData.av.arms[1];
      if (blade.parent !== arm) arm.add(blade);
      blade.visible = k === 'knife';
      dart.visible = flash.visible = false;
      if (!motion) return;
      const { angle, end, x, z, start } = motion,
        elapsed = performance.now() - start;
      const f = Math.min(1, elapsed / end.ms);
      if (elapsed < 300) {
        me.g.rotation.y = angle;
        arm.rotation.z = 0;
        arm.rotation.x = -1.6 * Math.sin((Math.PI * elapsed) / 300);
      }
      if (motion.k === 'arrow' && f < 1) {
        dart.visible = true;
        dart.position.set(x + (end.x - x) * f, 0.94 + 0.25 * Math.sin(f * Math.PI), z + (end.z - z) * f);
      }
      if (end.i >= 0 && f === 1) {
        flash.visible = true;
        flash.position.set(end.x, 1, end.z);
        flash.rotation.y = angle;
        flash.scale.setScalar(0.5 + (elapsed - end.ms) / 180);
      }
      if (elapsed > Math.max(300, end.ms + 165)) motion = null;
    },
  };
}
