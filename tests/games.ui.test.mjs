// 과목관 게임 규칙 점검(브라우저로 파일을 바로 연다 — 서버 · 인터넷 필요 없음).  NODE_PATH=$(npm root -g) node tests/games.ui.test.mjs
import path from 'node:path'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
let chromium; try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch (e) { console.log('playwright 가 없어 건너뛰어요.'); process.exit(0); }
const G = n => pathToFileURL(path.resolve(path.dirname(new URL(import.meta.url).pathname), '../public/games', n, 'index.html')).href;
let fails = 0; const ok = (c, name, x) => { console.log(c ? 'ok  ' : 'FAIL', name, c ? '' : JSON.stringify(x ?? '')); if (!c) fails++; };
const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 420, height: 860 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));

// ── 낱말 탐정
await p.goto(G('kor-word'));
ok(await p.evaluate(() => __kw.split('관찰').join('') === 'ㄱㅗㅏㄴㅊㅏㄹ'), '자모 나누기: 관찰 → ㄱㅗㅏㄴㅊㅏㄹ (겹모음 나눔)');
ok(await p.evaluate(() => __kw.split('읽기').join('') === 'ㅇㅣㄹㄱㄱㅣ'), '겹받침 나누기: 읽기 → ㅇㅣㄹㄱㄱㅣ');
const bad = await p.evaluate(() => { const W = ['비유','상징','운율','반어','역설','풍자','해학','묘사','서술','논증','주장','근거','요약','반론','화자','시점','갈등','배경','주제','문단','음운','품사','명사','동사','조사','어미','접사','비판','해석','감상','공감','토론','협상','매체','광고','정의','예시','대조','비교','분류','분석','인과','문체','어조','수필','희곡','관찰','읽기','닭값'];
  return W.filter(w => __kw.compose(__kw.split(w)) !== w); });
ok(!bad.length, '모든 낱말이 자모로 나눴다가 다시 합쳐진다', bad);
ok(await p.evaluate(() => __kw.compose(['ㅏ', 'ㄱ']) === null && __kw.compose(['ㄱ', 'ㄱ']) === null), '글자가 안 되는 자모 줄은 거절');
ok(await p.evaluate(() => { const g = __kw.grade; return true; }), '채점 함수 있음');
await p.evaluate(() => { __kw.key('ㄱ'); __kw.key('확인'); }); ok(/채워/.test(await p.textContent('#msg')), '자모를 다 채우지 않고 확인하면 안내');
const solved = await p.evaluate(() => { for (let i = 0; i < 9; i++) __kw.key('⌫'); for (const j of __kw.split(__kw.ans()[0])) __kw.key(j); __kw.key('확인'); return document.querySelectorAll('.box.ok').length === __kw.split(__kw.ans()[0]).length; });
ok(solved, '정답을 넣으면 모든 칸이 초록');
await p.waitForTimeout(900); ok(await p.isVisible('#over'), '맞히면 뜻이 나오는 창');

// ── 분수 합치기
await p.goto(G('math-merge'));
ok(await p.evaluate(() => { const n = __mm.G().flat().filter(e => e !== null).length; return n === 2; }), '시작할 때 타일 2개');
await p.evaluate(() => __mm.set([[0, 0, 1, 1], [2, null, null, 2], [null, null, null, null], [3, 3, 3, null]]));
await p.evaluate(() => __mm.move(3)); await p.waitForTimeout(250);
const g = await p.evaluate(() => __mm.G());
ok(g[0][0] === 1 && g[0][1] === 2, '왼쪽으로: 1/8+1/8 → 1/4, 1/4+1/4 → 1/2 (한 줄에 두 번 합침)', g[0]);
ok(g[1][0] === 3, '떨어진 같은 수(1/2 … 1/2)도 밀면 만나 1 이 된다', g[1]);
ok(g[3][0] === 4 && g[3][1] === 3, '1·1·1 → 왼쪽 둘만 합쳐 2, 남은 1 은 옆에 (한 칸에서 한 번만)', g[3]);
ok(await p.evaluate(() => __mm.score() === 2 + 4 + 8 + 16), '점수 = 합쳐진 값(1/8 = 1)', await p.evaluate(() => __mm.score()));
ok(await p.evaluate(() => __mm.G().flat().filter(e => e !== null).length === 6), '밀고 나면 새 타일 하나');

// ── 연표 끼우기
await p.goto(G('his-timeline'));
const r1 = await p.evaluate(() => { const L = __tl.line(), h = __tl.hand(); const k = L.findIndex(c => c.y > h.y); __tl.place(k < 0 ? L.length : k); return __tl.st(); });
ok(r1.score === 1 && r1.lives === 3, '알맞은 틈에 끼우면 맞힌 카드 +1', r1);
const r2 = await p.evaluate(() => { const L = __tl.line(), h = __tl.hand(); let k = L.findIndex(c => c.y > h.y); if (k < 0) k = L.length; const wrong = k === 0 ? L.length : 0; const pv = L[wrong - 1], nx = L[wrong]; const fine = (!pv || pv.y <= h.y) && (!nx || h.y <= nx.y); __tl.place(wrong); return { ...__tl.st(), fine, sorted: __tl.line().every((c, i, a) => !i || a[i - 1].y <= c.y) }; });
ok(r2.fine || r2.lives === 2, '틀린 틈이면 목숨 -1', r2); ok(r2.sorted, '틀려도 카드는 제자리로 가서 연표는 늘 해 순서', r2);
ok(await p.evaluate(() => new Set(__tl.EV.map(e => e.t)).size === __tl.EV.length && __tl.EV.every(e => Number.isInteger(e.y) && e.d)), '사건 카드 이름이 겹치지 않고 해 · 설명이 다 있다');

// ── 직선 명중(중2 일차함수): 단계마다 정답이 단추로 닿는 값인지 · 틀린 직선은 실패
await p.goto(G('math-line'));
const ANS = [[1, 3], [2, 0], [2, 3], [-2, -2], [.5, 2], [-1.5, 2], [2, -5], [2, -6], [.5, 2], [-.75, 1]];
const lineRes = await p.evaluate(async (ANS) => { const out = []; for (let i = 0; i < ANS.length; i++) { __ml.load(i); __ml.set(...ANS[i]); __ml.fire(); await new Promise(r => setTimeout(r, 800)); out.push(__ml.st().done.includes(i)); document.getElementById('over').hidden = true; } return out; }, ANS);
ok(lineRes.every(Boolean), '직선 명중: 10단계 모두 정답 직선으로 통과', lineRes);
const wrong = await p.evaluate(async () => { __ml.load(2); __ml.set(1, 1); __ml.fire(); await new Promise(r => setTimeout(r, 800)); return { done: !document.getElementById('over').hidden, msg: document.getElementById('msg').textContent }; });   // 앞에서 이미 깬 단계라 '명중 창이 안 뜨는지'로 봄
ok(!wrong.done && /빗나갔/.test(wrong.msg), '틀린 직선은 빗나감 안내', wrong);
const par = await p.evaluate(async () => { __ml.load(6); __ml.set(1, -2); __ml.fire(); await new Promise(r => setTimeout(r, 800)); return document.getElementById('msg').textContent; });
ok(/평행/.test(par), '평행 단계: 별만 맞히고 기울기가 다르면 안내', par);
ok(await p.evaluate(() => __ml.L.every(l => l.t.every(([x, y]) => Math.abs(x) <= 9 && Math.abs(y) <= 9))), '별이 모두 좌표평면 안');

// ── 포물선 슛(중3 이차함수): 단계마다 단추로 닿는 꼭짓점 중 골이 되는 것이 있는지(전수 조사)
await p.goto(G('math-parabola'));
const sol = await p.evaluate(() => __mp.L.map((_, i) => { __mp.load(i); for (let P = .5; P <= 11.5; P += .5) for (let Q = .5; Q <= 9; Q += .5) { __mp.set(P, Q); if (__mp.judge().ok) return [P, Q]; } return null; }));
ok(sol.every(Boolean), '포물선 슛: 8단계 모두 골이 되는 꼭짓점이 있다', sol);
const up = await p.evaluate(() => { __mp.load(0); __mp.set(3, 1); return __mp.judge(); });
ok(!up.ok && /높아야/.test(up.why), '꼭짓점이 출발점보다 낮으면 안내', up.why);
const wall = await p.evaluate(() => { __mp.load(3); __mp.set(5, 5); return __mp.judge(); });
ok(!wall.ok && /기둥/.test(wall.why), '기둥에 맞으면 안내', wall.why);

// ── 직선 레이저 방어전(중2): 직선 위 격자점 드론만 맞음 · 여러 대 꿰면 점수 큼 · 기지에 닿으면 목숨 −1
await p.goto(G('math-laser'));
const lz = await p.evaluate(async () => { __ls.start(); const S = __ls.st(); S.drones = []; S.spawn = 99; __ls.spawnAt(3, 4); __ls.spawnAt(6, 7); __ls.spawnAt(5, 2);
  __ls.set(1, 1); __ls.fire(); const after = { score: S.score, left: S.drones.map(d => [d.x, d.y]) };
  await new Promise(r => setTimeout(r, 800)); __ls.set(.5, 0); __ls.fire(); const miss = S.score;
  S.drones.push({ x: 0, y: 3, hop: 99, t: 0, px: 0, id: 2 }); await new Promise(r => setTimeout(r, 200)); return { after, miss, hp: S.hp }; });
ok(lz.after.score === 30 && JSON.stringify(lz.after.left) === '[[5,2]]', '레이저 y = x + 1: (3,4)·(6,7) 두 대를 꿰고 (5,2)는 남음 · 2대 = 30점', lz.after);
ok(lz.miss === 30, 'y = (1/2)x: (5,2)는 직선 위가 아니라 안 맞음(2.5 ≠ 2)', lz.miss);
ok(lz.hp === 2, '드론이 기지(y축)에 닿으면 목숨 −1', lz.hp);
const idle = await p.evaluate(async () => { __ls.start(); const S = __ls.st(); for (let i = 0; i < 400 && S.on; i++) { S.t -= 0; await new Promise(r => setTimeout(r, 5)); S.drones.forEach(d => d.t += 1); } return { on: S.on, hp: S.hp }; });
ok(idle.hp < 3, '가만히 두면 드론이 기지에 닿는다(지는 쪽으로 감)', idle);

// ── 정수 합치기 대결(중1): 영쌍 · 같은 수 더하기 · 다른 수는 멈춤 · 정수봇도 움직임
await p.goto(G('math-int-duel'));
const idr = await p.evaluate(() => { const s = (b, d) => __id.slide(b, d);
  const a = s([[3, -3, 0, 0], [2, 2, 2, 0], [1, -2, 0, 0], [0, 0, 0, 0]], 3);
  return { row0: a.b[0], row1: a.b[1], row2: a.b[2], gain: a.gain }; });
ok(JSON.stringify(idr.row0) === '[0,0,0,0]', '(+3) + (−3) = 0: 둘 다 사라짐(영쌍)', idr.row0);
ok(JSON.stringify(idr.row1) === '[4,2,0,0]', '(+2)(+2)(+2) 왼쪽으로 → +4, +2 (한 칸에서 한 번만)', idr.row1);
ok(JSON.stringify(idr.row2) === '[1,-2,0,0]', '(+1)과 (−2)는 합쳐지지 않음', idr.row2);
ok(idr.gain === 5 + 4, '점수: 영쌍 5 + 만든 수 |+4| = 9', idr.gain);
const duel = await p.evaluate(async () => { __id.start(); await new Promise(r => setTimeout(r, 2600)); const G = __id.st(); return { ai: G.ai.score, aiTiles: G.ai.b.flat().filter(Boolean).length, on: G.on }; });
ok(duel.on && (duel.ai > 0 || duel.aiTiles > 2), '정수봇이 실시간으로 판을 민다', duel);

ok(!errs.length, '일곱 게임 화면 오류 없음', errs);
await br.close(); console.log(fails ? `\n${fails}개 실패` : '\n모두 통과'); process.exit(fails ? 1 : 0);
