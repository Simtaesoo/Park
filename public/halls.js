/* 과목관 목록 — 광장 둘레에 하나씩. 과목마다 학년(중1·중2·중3)별 게임을 전시한다(2022 개정 교육과정 단원 기준).
   kind: grade = 중1·중2·중3 교과서가 따로 있는 과목 · book = ①·②로 나뉘고 학년은 학교가 정하는 과목 · one = 학년군 하나
   games[].dir 가 있으면 [▶]로 체험관 안의 창에서 연다(public/games/<dir>/). 없으면 '준비 중'.
   놀이 방식만 이름난 장르에서 빌리고, 그림 · 이름 · 캐릭터는 모두 새로 만든다. 점수 · 기록은 저장하지 않는다. */
const G = (gr, title, unit, blurb, dir = null) => ({ gr, title, unit, blurb, dir });
export const HALLS = [
  { id: 'kor', name: '국어관', ic: '📜', col: '#8a5a2b', style: 'hanok', kind: 'grade', games: [
    Object.assign(G('중2', '품사 러너', '문법 · 품사', '세 갈래 공책 길을 달리며 밑줄 낱말의 품사 문으로 지나가기 — 로봇 러너와 결승선 경주 (3D)', 'kor-pos'), { g3: 'kor-pos' })] },
  { id: 'math', name: '수학관', ic: '📐', col: '#2f6fae', style: 'pyramid', kind: 'grade', games: [
    Object.assign(G('중1~3', '물풍선 배틀 섬', '학년별 수학 문제 · 서바이벌', '8명이 겨루는 3D 서바이벌 — ? 상자의 수학 문제를 맞혀 물풍선을 모으고, 다가오는 구름을 피해 끝까지 보송보송하기 (3D · 체험관 안)'), { world: 'arena' }),
    Object.assign(G('중3', '포물선 점프 코스', '이차함수와 그래프', '꼭짓점을 정해 내 캐릭터로 무너지는 발판을 건너뛰기 (3D · 체험관 안)'), { world: 'obby' })] },
  { id: 'eng', name: '영어관', ic: '🔤', col: '#3a7a5a', style: 'gable', kind: 'grade', games: [
    Object.assign(G('중1', '단어 카트 레이스', '기본 어휘', '카트를 몰아 뜻에 맞는 철자 풍선을 차례로 지나가기 — 완성하면 부스터, 로봇 카트와 3바퀴 경주 (3D)', 'eng-rush'), { g3: 'eng-rush' }),
    Object.assign(G('중1', '영어 말하기 도로', '말하기 · 발음', '아스팔트 길을 달리다 그림 벽 앞에서 그 낱말을 영어로 소리 내어 말하기 — 음성 인식이 알아들어야 벽이 부서짐 · 로봇 러너와 결승 경주 (3D · 마이크)', 'eng-speak'), { g3: 'eng-speak' })] },
  { id: 'sci', name: '과학관', ic: '🔭', col: '#5a5ad6', style: 'dome', kind: 'grade', games: [
    Object.assign(G('중1', '알짜힘 썰매 레이스', '힘의 작용', '내 캐릭터가 프로펠러 썰매를 타고 눈 계곡을 달려 주차 칸에 멈춰 세우기 — 썰매 위 힘 화살표 · 로봇 썰매와 실시간 경주 (3D)', 'sci-sled'), { g3: 'sci-sled' })] },
  { id: 'soc', name: '사회관', ic: '🌏', col: '#2a8a9a', style: 'globe', kind: 'book', games: [
    Object.assign(G('일반사회', '붕어빵 장터 타이쿤', '시장과 가격', '내 붕어빵 가게의 값과 굽는 양을 실시간으로 정해 줄도 남는 빵도 없는 균형 가격 찾기 — 로봇 상인과 이익 대결 (3D)', 'soc-market'), { g3: 'soc-market' })] },
  { id: 'his', name: '역사관', ic: '🏯', col: '#9a3426', style: 'hanok', kind: 'book', games: [
    Object.assign(G('역사②', '연표 점프 다리', '국가의 형성 ~ 근·현대', '강 위 발판 가운데 먼저 일어난 사건을 차례로 밟아 건너기 — 로봇 탐험가와 경주 (3D)', 'his-timeline'), { g3: 'his-timeline' })] },
  { id: 'eth', name: '도덕관', ic: '⚖️', col: '#6a7a3a', style: 'hanok', kind: 'book', games: [
    Object.assign(G('도덕', '딜레마 심판대', '도덕적 판단과 추론', '떨어지는 말 카드를 집어 도덕 원리 · 사실 판단 · 근거가 못 됨 바구니에 넣고 판단 세우기 — 로봇 심판과 대결 (3D)', 'eth-dilemma'), { g3: 'eth-dilemma' })] },
  { id: 'chn', name: '중국어관', ic: '🀄', col: '#b0302a', style: 'pavilion', kind: 'one', games: [
    Object.assign(G('공통', '성조 리듬 런', '발음 · 성조', '성조 소리를 듣고 박자에 맞춰 1~4성을 누르면 그 모양 언덕을 타고 넘기 — 로봇 러너와 점수 대결 (3D)', 'chn-tone'), { g3: 'chn-tone' }),
    Object.assign(G('공통', '중국어 말하기 도로', '말하기 · 발음 · 성조', '아스팔트 길을 달리다 그림 벽 앞에서 그 낱말을 중국어로 성조를 살려 말하기 — 음성 인식이 그 한자로 알아들어야 벽이 부서짐 · 로봇 러너와 결승 경주 (3D · 마이크)', 'chn-speak'), { g3: 'chn-speak' })] },
  { id: 'info', name: '정보관', ic: '🤖', col: '#3a4a6a', style: 'modern', kind: 'one', games: [
    Object.assign(G('공통', '로봇 공장 탈출', '알고리즘과 프로그래밍', '명령 블록(순차 · 반복 · 조건)을 쌓아 공장 로봇이 배터리를 모으고 깃발에 닿게 — 로봇 코더와 경쟁 (3D)', 'info-robot'), { g3: 'info-robot' })] },
  { id: 'mus', name: '음악관', ic: '🎵', col: '#a0407a', style: 'shell', kind: 'one', games: [
    Object.assign(G('공통', '음정 계단 오르기', '음악 요소 · 가락 · 음정', '두 음을 듣고 몇 도인지 골라 건반 계단 탑을 오르기 — 로봇 연주자와 꼭대기 경주 (3D)', 'mus-steps'), { g3: 'mus-steps' })] },
  { id: 'art', name: '미술관', ic: '🎨', col: '#d6803a', style: 'atelier', kind: 'one', games: [
    Object.assign(G('공통', '색 정원 복원', '조형 요소 · 색의 3요소', '정원 바닥의 색 타일을 집어 바꿔 명도 · 채도 · 색상 그러데이션 되살리기 — 로봇 정원사와 시간 경쟁 (3D)', 'art-hue'), { g3: 'art-hue' })] },
];
export const ready = h => h.games.filter(g => g.dir);
