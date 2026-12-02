# 할 일: 교사 놀이공원 «쉼표 공원»

자세한 내용은 `tasks/plan.md`.

## 1단계: 바탕
- [ ] T1 저장소 뼈대 + 실시간 방(ParkRoom, 100명, 0.5초 묶음, 타이머 없음) — `node tests/room.test.mjs`
- [ ] T2 입장권: 02 `parkPass`(교사만) ↔ 공원 확인(서명·5분·한 번만) → 12시간 쿠키 — 02 `tests/park.test.mjs` · `tests/server.test.mjs` · park `tests/pass.test.mjs`
- [ ] ✅ 확인 1 — 로컬에서 02 교사로 입장 → 두 브라우저가 서로 보임 · 선생님 검토

## 2단계: 핵심
- [ ] T3 2.5D 광장 + `person.js` 캐릭터 + 별명 + 누르면 이동(키보드 포함)
- [ ] T4 근처 채팅(말풍선 10초·80자·1초 1번·저장 안 함) + [가리기]
- [ ] T5 마을 + 기구 자동 생성(`build-rides.mjs` → `rides.json`) + [타 보기]·[우리 반에서 열기]
- [ ] ✅ 확인 2 — 입장→광장→마을→기구→채팅 한 번에 · 선생님 검토

## 3단계: 마무리
- [ ] T6 내 땅 꾸미기(가명 id당 한 칸) + 기구에 등 달기(하루 1번)
- [ ] T7 사용량 지킴이 — 하루 무료 한도 20% 넘으면 새 입장 막기(UTC 0시 초기화)
- [ ] T8 02 메뉴 [🎡 쉼표 공원] · 설명서 DOC 항목 · manual/helpbot 점검 · main 배포
- [ ] ✅ 확인 3 (선생님) — Cloudflare [Import a repository] → `park` · `PARK_KEY` 를 park 워커 Secret과 Vercel 02에 같은 값으로
