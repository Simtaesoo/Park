/* 산사 수행: 정각 범종(벽시계) · 108배 박자 맞추기 · 염주 돌리기 — 화면과 떨어진 순수 계산만(시험하기 쉽게)
   - 정각 범종: 매시 0분 0초 · 9초 · 18초에 세 번. 벽시계로만 정하므로 서버 없이도 모든 화면이 같은 때 친다.
   - 108배: 목탁이 일정한 박자로 울리고, 박자에 맞춰 누르면 절을 한다. 박자마다 한 번만 판정한다.
   - 염주: 한 번 누르면 알 하나. 27알마다 싱잉볼, 108알이면 한 바퀴. */
export const HOURLY = { gap: 9, n: 3, win: 2 };
export function hourlyStrike(d) {
  if (d.getMinutes() !== 0) return null;
  const s = d.getSeconds() + d.getMilliseconds() / 1000, k = Math.floor(s / HOURLY.gap);
  if (k >= HOURLY.n || s - k * HOURLY.gap > HOURLY.win) return null;
  return { key: `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}-${d.getHours()}-${k}`, k, hour: d.getHours() };
}

export const BOW_MODES = [{ n: 27, P: 2.2, name: '27배 · 천천히' }, { n: 54, P: 2, name: '54배' }, { n: 108, P: 1.8, name: '108배' }];
export const BOW_LEAD = 3;   // 시작 뒤 첫 목탁까지(초)
export const GRADE = [[.15, '딱 맞아요', 'p'], [.35, '좋아요', 'g']];
/* 누른 때 t(시작부터 초)를 가장 가까운 박자에 맞춘다. 이미 쓴 박자 · 범위 밖 · 너무 빗나가면 miss */
export function judgeBow(t, P, n, used, lead = BOW_LEAD) {
  const i = Math.round((t - lead) / P); if (i < 0 || i >= n) return { i: -1, err: Infinity, grade: 'm', label: '아직이에요' };
  const err = Math.abs(t - (lead + i * P)); if (used.has(i)) return { i, err, grade: 'm', label: '한 박자에 한 번만' };
  for (const [lim, label, g] of GRADE) if (err <= lim) return { i, err, grade: g, label };
  return { i, err, grade: 'm', label: '조금 빗나갔어요' };
}
export const beatAt = (t, P, lead = BOW_LEAD) => (t - lead) / P;   // 몇째 박자인지(소수) — 화면의 줄어드는 고리용
export const bowDone = (t, P, n, lead = BOW_LEAD) => t > lead + (n - 1) * P + .6;

export const MALA = 108, MALA_STEP = 27;
export const MANTRA = ['나무아미타불', '관세음보살', '고맙습니다', '오늘도 수고했어요'];
export function malaNext(count) { const c = count + 1; return { count: c % MALA, round: c >= MALA, chime: c % MALA_STEP === 0 }; }
