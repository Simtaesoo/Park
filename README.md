# 쉼표 공원

02(학교 업무 시스템)에 등록된 우리 학교 선생님만 들어오는 3D 놀이공원 · 쉼터 · 수업 콘텐츠 체험관.

- 화면: `public/` (Three.js · 캐릭터 `public/chibi.js` · 꾸미기 값 `public/look.js`)
- 서버: `worker.js` (Cloudflare 워커) · 같이 놀기 방 `park-room.js` (Durable Object, 저장 없이 전달만) · 입장권/세션 `pass.js`
- 들어오는 길: 02 교사 화면 [🎡 쉼표 공원] → 02 가 5분 가명 입장권 → 공원이 확인 후 12시간 쿠키. 이름 · 교사 번호는 공원에 오지 않는다.
- 비밀 값: `PARK_KEY` — Cloudflare `park` 워커 Secret 과 Vercel 02 환경 변수에 같은 값.
- 계획: `tasks/plan.md` · 할 일: `tasks/todo.md`

## 점검
- `npm test` — 방 · 입장권 점검 (Cloudflare 없이)
- 확인 1(로컬 전체 흐름): `.dev.vars` 에 `PARK_KEY=아무값` → `npx wrangler dev --port 8787` → `NODE_PATH=$(npm root -g) PARK_KEY=같은값 node tests/e2e.local.mjs ../02`
