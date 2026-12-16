export const items = {
  twig: '🌿 나뭇가지',
  stone: '🪨 돌',
  wood: '🪵 나무',
  fruit: '🍎 열매',
  axe: '🪓 돌도끼',
  bench: '🛠️ 작업대',
  arrow: '🏹 화살',
  knife: '🗡️ 돌칼',
  hammer: '🔨 망치',
  fire: '🔥 화롯대',
  food: '🍖 고기',
};
export const recipes = {
  axe: { twig: 3, stone: 3 },
  bench: { wood: 10 },
  arrow: { twig: 1, stone: 1 },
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
export function roaming(i, time) {
  const t = time / 2400 + i;
  return {
    x: 10 + i * 5 + 2.4 * Math.sin(t),
    z: -92 + 4 * Math.cos(t),
    angle: Math.atan2(2.4 * Math.cos(t), -4 * Math.sin(t)),
  };
}
