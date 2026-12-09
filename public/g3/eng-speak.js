/* 영어관 · 말하기 도로 (3D) — 그림 낱말을 영어로 소리 내어 말해야 벽이 열린다(음성 인식 en-US). 틀은 speak-road.js.
   낱말: 중1 기본 어휘 가운데 그림으로 뜻이 분명하고, 우리말에 없는 소리(r · l · f · v · th · z)와 강세를 연습할 만한 것. 소리가 같은 낱말(pear/pair 등)은 뺐다. */
import { makeSpeakRoad } from './speak-road.js';
const R = 'r — 혀끝을 어디에도 대지 말고 안쪽으로 둥글게 말아요', L = 'l — 혀끝을 윗니 뒤 잇몸에 꼭 붙여요', F = 'f — 윗니를 아랫입술에 살짝 대고 바람을 내보내요(ㅍ 아님)',
  V = 'v — f 입 모양에 목소리를 얹어요(ㅂ 아님)', TH = 'th — 혀끝을 윗니와 아랫니 사이로 살짝 내밀어요', Z = 'z — 이 사이로 «즈~» 하고 떨리는 소리(ㅈ 아님)';
export const WORDS = [
  { w: 'apple', em: '🍎', ko: '사과', tip: 'a — 입을 크게 벌려 «애»에 가깝게, 끝 l 은 혀를 붙여요' }, { w: 'banana', em: '🍌', ko: '바나나', tip: '강세 ba-NA-na — 가운데를 세고 길게' },
  { w: 'rabbit', em: '🐰', ko: '토끼', tip: R }, { w: 'lemon', em: '🍋', ko: '레몬', tip: L }, { w: 'frog', em: '🐸', ko: '개구리', tip: F + ' · ' + R },
  { w: 'fish', em: '🐟', ko: '물고기', tip: F }, { w: 'violin', em: '🎻', ko: '바이올린', tip: V + ' · 강세 vi-o-LIN' }, { w: 'zebra', em: '🦓', ko: '얼룩말', tip: Z },
  { w: 'thumb', em: '👍', ko: '엄지손가락', tip: TH + ' · 끝 b 는 소리 내지 않아요' }, { w: 'mouth', em: '👄', ko: '입', tip: TH }, { w: 'tiger', em: '🐯', ko: '호랑이', tip: '강세 TI-ger — 앞을 세게, 끝은 «거»가 아니라 혀를 만 «걸»' },
  { w: 'rocket', em: '🚀', ko: '로켓', tip: R }, { w: 'umbrella', em: '☂️', ko: '우산', tip: '강세 um-BREL-la · ' + R + ' · ' + L }, { w: 'butterfly', em: '🦋', ko: '나비', tip: F + ' · 강세 BUT-ter-fly' },
  { w: 'penguin', em: '🐧', ko: '펭귄', tip: '강세 PEN-guin — «펭귄»이 아니라 «펭-귄»의 앞을 세게' }, { w: 'elephant', em: '🐘', ko: '코끼리', tip: 'ph 는 f 소리 — ' + F }, { w: 'giraffe', em: '🦒', ko: '기린', tip: '강세 gi-RAFFE · ' + R + ' · ' + F },
  { w: 'carrot', em: '🥕', ko: '당근', tip: R }, { w: 'tomato', em: '🍅', ko: '토마토', tip: '강세 to-MA-to — 가운데를 «메이»로' }, { w: 'pencil', em: '✏️', ko: '연필', tip: '끝 l — 혀를 붙인 채 끝내요' },
  { w: 'bicycle', em: '🚲', ko: '자전거', tip: '강세 BI-cy-cle · 끝 l' }, { w: 'chocolate', em: '🍫', ko: '초콜릿', tip: '두 마디로 CHOC-let — «초콜릿» 세 마디가 아니에요' }, { w: 'watermelon', em: '🍉', ko: '수박', tip: '강세 WA-ter-mel-on · ' + L },
  { w: 'strawberry', em: '🍓', ko: '딸기', tip: 'str 를 한 번에 붙여서 · ' + R }, { w: 'balloon', em: '🎈', ko: '풍선', tip: '강세 bal-LOON · ' + L }, { w: 'coffee', em: '☕', ko: '커피', tip: F + ' · 앞 o 는 입을 크게 «아»에 가깝게' },
  { w: 'volcano', em: '🌋', ko: '화산', tip: V + ' · 강세 vol-CA-no' }, { w: 'lion', em: '🦁', ko: '사자', tip: L }, { w: 'robot', em: '🤖', ko: '로봇', tip: R + ' · 강세 RO-bot' },
];
export const create = makeSpeakRoad({
  id: 'eng-speak', title: '🗣️ 영어 말하기 도로', lang: 'en-US', words: WORDS,
  sub: '아스팔트 길의 <b>그림 낱말</b>을 영어로 소리 내어 말해요. 원어민 말소리로 배운 음성 인식이 알아들어야 벽이 부서져요 · 로봇 러너와 결승 경주',
  how: ['마이크와 스피커를 켜 주세요 🎤🔊 처음 한 번 «마이크 사용»을 물으면 [허용]을 눌러요.', '길바닥 그림이 지나가면 같은 그림의 <b>벽</b> 앞에서 멈춰요. 그림의 영어 낱말을 <b>또박또박 소리 내어</b> 말해요.',
    '음성 인식이 그 낱말로 알아들으면 벽이 부서지고 다시 달려요. 아래 띠가 다 줄기 전에 말해요. 위에 <b>들린 말</b>이 보여요 — 다르게 들렸으면 다시!',
    '[🔊 듣기](S 키)로 본보기 소리를 다시 들어요(듣지 않고 통과하면 점수 +20). [⏭ 넘기기](N 키)는 정답을 듣고 넘어가요.'],
  modes: [{ name: '🔤 낱말 보고 말하기', short: '낱말', tip: '그림 · 낱말 · 뜻이 보이고 본보기 소리를 먼저 들려줘요 · 8초', show: 'word', auto: true, strict: false, conf: 0, sec: 8, p: .82 },
    { name: '🖼️ 그림만 보고 말하기', short: '그림만', tip: '그림만 보고 영어 낱말을 떠올려 말해요 · 8초', show: 'pic', auto: false, strict: false, conf: 0, sec: 8, p: .72 },
    { name: '🗽 원어민 도전', short: '원어민', tip: '본보기 소리 없이 · 인식기의 첫 번째 답이 그 낱말이고 확신도 75% 이상일 때만 통과 · 6초', show: 'word', auto: false, strict: true, conf: .75, sec: 6, p: .6 }],
  cap: ['아스팔트 길을 달리는 영어 말하기 도로!', '길바닥 그림을 지나면 같은 그림의 벽이 막아서요', '그림 낱말을 영어로 말하면 벽이 부서져요 — 로봇 러너보다 먼저 결승으로'],
  note: '판정: 브라우저 음성 인식(영어 · 미국)이 알아들었는지 — 발음 점수기가 아니에요 · 녹음은 저장하지 않아요',
  learn: ['r · l · f · v · th · z 는 우리말에 없는 소리예요. 입 모양을 바꿔야 인식기가 알아들어요.', '영어는 <b>강세</b>가 중요해요 — ba-NA-na 처럼 센 마디를 세고 길게.',
    '«알아들은 정도»는 음성 인식기가 밝힌 확신도예요(브라우저마다 다르고 안 주는 곳도 있어요). 원어민 발음 점수와 같지 않아요.'],
  theme: { sky: ['#5aa0e8', '#e8f2fb'], grass: '#8cbf66', road: '#4a4d52', blds: ['#e8d8c0', '#c8d8e8', '#f0e0d0', '#d8e0c8', '#e0c8c8'], lamp: '#fff3c0', leaf: '#4f9a4a', arch: '#3a7a5a', startTxt: 'SPEAK ROAD' },
});
