export const tipLife = 5;
export const items = {
  twig: '🌿 나뭇가지',
  stone: '🪨 돌',
  wood: '🪵 나무',
  fruit: '🍎 열매',
  axe: '🪓 돌도끼',
  bench: '🛠️ 작업대',
  arrow: '🏹 화살',
  tip: '🔸 화살촉',
  knife: '🗡️ 돌칼',
  hammer: '🔨 망치',
  fire: '🔥 화롯대',
  food: '🍖 고기',
};
export const recipes = {
  axe: { twig: 3, stone: 3 },
  bench: { wood: 10 },
  arrow: { twig: 1, stone: 1 },
  tip: { stone: 1 },
  hammer: { wood: 2, stone: 2 },
  knife: { twig: 1, stone: 2 },
  fire: { wood: 3, stone: 4 },
};
export const power = { axe: 25, arrow: 25, knife: 25 };
export const locker = { x: -62, z: -26.1 };
export const nodes = [];
for (let i = 0; i < 8; i++) {
  for (const [k, z] of [
    ['twig', -89],
    ['stone', -92],
    ['tree', -97],
  ])
    nodes.push({ k, x: i * 4 - 23, z: z + (i % 2) * 0.7 });
  if (i % 2 === 0) nodes.push({ k: 'fruit', x: i * 4 - 21, z: -94 });
}
export const wildlife = ['닭', '멧돼지', '곰', '닭', '멧돼지'];
export const hitsNeeded = (i) => ({ 닭: 2, 멧돼지: 5, 곰: 8 })[wildlife[i]];
export function roaming(i, time) {
  const t = time / 2400 + i;
  return {
    x: 10 + i * 5 + 2.4 * Math.sin(t),
    z: -92 + 4 * Math.cos(t),
    angle: Math.atan2(2.4 * Math.cos(t), -4 * Math.sin(t)),
  };
}

// Game-space sweep shared by the renderer and the inventory transaction.
// Only roaming NPCs participate. The client never supplies a target ID.
export function inWild(p) {
  return Number.isFinite(p.x) && Number.isFinite(p.z) && p.x >= 6 && p.x <= 34 && p.z >= -100 && p.z <= -85;
}
export function trace(p, angle, k, start, cool) {
  const ranged = k === 'arrow',
    length = ranged ? 8 : 2.65,
    duration = ranged ? 470 : 180;
  const dx = Math.sin(angle),
    dz = Math.cos(angle);
  for (let j = 0; j <= 48; j++) {
    const f = j / 48,
      x = p.x + length * f * dx,
      z = p.z + length * f * dz;
    const i = wildlife.findIndex((_, index) => {
      if (cool['a' + index] > start) return false;
      const q = roaming(index, start + duration * f);
      return Math.hypot(q.x - x, q.z - z) < [0.55, 0.78, 1, 0.55, 0.78][index];
    });
    if (i >= 0 || j === 48) return { i, x, z, ms: Math.max(65, duration * f) };
  }
}
