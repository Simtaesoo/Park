/* 캐릭터 꾸미기 값의 모양 — 화면(app)과 서버(park-room.js)가 함께 쓴다.
   서버는 이 표에 맞지 않는 값을 버리고 기본값으로 바꾼다(남이 보낸 값을 그대로 다른 사람 화면에 그리지 않게). */
export const LOOK = {
  build: ['slim', 'avg', 'soft', 'strong'],
  hairStyle: ['short', 'bun', 'braid', 'curly', 'bald', 'cap'],
  outfit: ['tee', 'suit', 'cardigan', 'hoodie', 'gown', 'apron', 'vest', 'tunic', 'po', 'chima'],
  hat: ['none', 'cap', 'beanie', 'brim', 'field', 'gat'],
  face: ['smile', 'happy', 'wink', 'wow', 'focus', 'worry'],
  beard: ['none', 'mustache', 'short'],
  prop: ['none', 'cup', 'book', 'tablet', 'scroll', 'basket'],
  ride: ['none', 'kick', 'bike', 'carriage', 'horse', 'scooter', 'car', 'skate', 'camel', 'cart', 'hover', 'dino', 'unicorn', 'jeep', 'moto',
    'roller', 'unicycle', 'trike', 'ewheel', 'patrol', 'firetruck', 'tractor', 'train', 'elephant', 'giraffe', 'ostrich', 'turtle', 'panda', 'lion', 'pig', 'snail', 'piggy', 'backride', 'sedan', 'balloon', 'broom', 'carpet', 'duckboat', 'royal'],   /* 탈것(vehicles.js 의 VEH 와 같은 목록) */
};
export const COLORS = ['skin', 'hair', 'color', 'accent', 'pants', 'shoes', 'hatColor'];
export const DEFAULT_LOOK = { h: 165, w: 60, build: 'avg', skin: '#f2c49b', hairStyle: 'short', hair: '#2b1d16', outfit: 'tee', color: '#2e6fe0', accent: '#b5452f',
  pants: '#3a4a6a', shoes: '#5a3a22', hat: 'none', hatColor: '#2e6fe0', glasses: false, face: 'smile', beard: 'none', prop: 'none', ride: 'none' };
export const NICKS = ['이끼', '솔잎', '물결', '구름', '바람', '이슬', '노을', '달빛', '모래', '들꽃', '은행', '단풍', '새벽', '조약돌', '반딧불', '고사리', '보리', '파도', '자갈', '별빛'];

const HEX = /^#[0-9a-f]{6}$/i;
const int = (v, a, b, d) => Number.isInteger(v) && v >= a && v <= b ? v : d;
/* 받은 꾸미기 값 → 안전한 값 (모르는 키는 버림) */
export function cleanLook(o) {
  const L = { ...DEFAULT_LOOK }; if (!o || typeof o !== 'object') return L;
  L.h = int(o.h, 145, 195, L.h); L.w = int(o.w, 40, 120, L.w); L.glasses = o.glasses === true;
  for (const [k, list] of Object.entries(LOOK)) if (list.includes(o[k])) L[k] = o[k];
  for (const k of COLORS) if (typeof o[k] === 'string' && HEX.test(o[k])) L[k] = o[k].toLowerCase();
  return L;
}
/* 별명: 글자 수 6자, 꺾쇠·따옴표·제어 문자 없음. 비면 null */
export function cleanNick(n) {
  const s = String(n == null ? '' : n).normalize('NFC').replace(/[\u0000-\u001f\u007f<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim();
  return s ? [...s].slice(0, 6).join('') : null;
}
