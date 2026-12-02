/* 과목관 목록 — 광장 둘레에 하나씩. game 이 있으면 [▶ 들어가기]로 체험관 안의 창에서 연다(public/games/<폴더>/).
   놀이 방식만 이름난 장르에서 빌리고, 그림 · 이름 · 캐릭터는 모두 새로 만든다. 점수 · 기록은 저장하지 않는다. */
export const HALLS = [
  { id: 'kor', name: '국어관', sub: '국어', ic: '📜', col: '#8a5a2b', style: 'hanok', game: 'kor-word', title: '낱말 탐정', blurb: '자모 단서로 6번 안에 낱말 맞히기' },
  { id: 'math', name: '수학관', sub: '수학', ic: '📐', col: '#2f6fae', style: 'pyramid', game: 'math-merge', title: '분수 합치기', blurb: '크기가 같은 분수 타일을 밀어 합치기' },
  { id: 'his', name: '역사관', sub: '역사', ic: '🏯', col: '#9a3426', style: 'hanok', game: 'his-timeline', title: '연표 끼우기', blurb: '사건 카드를 연표의 알맞은 자리에 끼우기' },
  { id: 'eng', name: '영어관', sub: '영어', ic: '🔤', col: '#3a7a5a', style: 'gable', game: null, title: '단어 러시', blurb: '떨어지는 단어를 쳐서 없애는 타자 게임 (준비 중)' },
  { id: 'soc', name: '사회관', sub: '사회', ic: '🌏', col: '#2a8a9a', style: 'globe', game: null, title: '지도 레이스', blurb: '단서를 보고 지도에 위치 찍기 (준비 중)' },
  { id: 'sci', name: '과학관', sub: '과학', ic: '🔭', col: '#5a5ad6', style: 'dome', game: null, title: '궤도 발사대', blurb: '각도와 힘으로 쏘는 중력 퍼즐 (준비 중)' },
  { id: 'eth', name: '도덕관', sub: '도덕', ic: '⚖️', col: '#6a7a3a', style: 'hanok', game: null, title: '딜레마 심판대', blurb: '근거를 보고 판단하는 선택 이야기 (준비 중)' },
  { id: 'chn', name: '중국어관', sub: '중국어', ic: '🀄', col: '#b0302a', style: 'pavilion', game: null, title: '성조 리듬', blurb: '네 줄 리듬으로 성조 듣기 (준비 중)' },
  { id: 'info', name: '정보관', sub: '정보', ic: '🤖', col: '#3a4a6a', style: 'modern', game: null, title: '로봇 길 찾기', blurb: '명령 블록으로 로봇 움직이기 (준비 중)' },
  { id: 'mus', name: '음악관', sub: '음악', ic: '🎵', col: '#a0407a', style: 'shell', game: null, title: '음정 계단', blurb: '소리를 듣고 계단 오르기 (준비 중)' },
  { id: 'art', name: '미술관', sub: '미술', ic: '🎨', col: '#d6803a', style: 'atelier', game: null, title: '색 그러데이션', blurb: '뒤섞인 색 타일을 차례로 맞추기 (준비 중)' },
];
