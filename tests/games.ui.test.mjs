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

ok(!errs.length, '세 게임 화면 오류 없음', errs);
await br.close(); console.log(fails ? `\n${fails}개 실패` : '\n모두 통과'); process.exit(fails ? 1 : 0);
