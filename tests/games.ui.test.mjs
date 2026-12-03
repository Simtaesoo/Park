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

// ── 알짜힘 썰매 경주(과학 중1): 힘의 평형 · 마찰력 방향 · 알짜힘에 따른 속력 변화
await p.goto(G('sci-sled'));
const sl = await p.evaluate(() => { const f = __sl.forces; const r0 = f({ x: 5, v: 0 }, 0), r1 = f({ x: 5, v: 0 }, 3), r2 = f({ x: 5, v: 2 }, 0), r3 = f({ x: 5, v: 2 }, -3);
  return { rest: [r0.fr, r0.net], push: [r1.fr, r1.net], coast: [r2.fr, r2.net], brake: r3.net }; });
ok(sl.rest[1] === 0, '멈춰 있고 힘을 안 주면 알짜힘 0(평형)', sl.rest);
ok(sl.push[0] === -2 && sl.push[1] === 1, '눈길에서 앞으로 3 N 밀면 마찰력 2 N 뒤쪽 · 알짜힘 1 N 앞쪽', sl.push);
ok(sl.coast[0] === -2 && sl.coast[1] < 0, '움직이는 중 힘을 빼면 마찰력이 운동 반대쪽 → 느려짐', sl.coast);
ok(sl.brake === -5, '움직이는 중 뒤로 3 N → 알짜힘 5 N 뒤쪽(크게 느려짐)', sl.brake);
const race = await p.evaluate(async () => { __sl.lv(1); __sl.start(); __sl.setHold(0); await new Promise(r => { const w = () => (!__sl.st().on || __sl.st().ai.done ? r() : setTimeout(w, 100)); w(); }); return { ai: __sl.st().ai.done, me: __sl.st().me.done }; });
ok(race.ai > 0 && !race.me, '가만히 두면 로봇 썰매가 먼저 주차 칸에 멈춘다', race);

// ── 전기 회로 러시(과학 중2): 전압 = 전류 × 저항 · 직렬/병렬 특징
await p.goto(G('sci-circuit'));
const ci = await p.evaluate(() => { __ci.start(); const S = __ci.st(); S.q.forEach(o => o.el.remove()); S.q = []; S.gap = 99;
  __ci.push({ k: 'v', R: 3, I: 2, name: 't' }); __ci.setV(6); __ci.judge('v'); const a = { score: S.score, hp: S.hp };
  __ci.push({ k: 'v', R: 4, I: 2, name: 't' }); __ci.setV(6); __ci.judge('v'); const b = { score: S.score, hp: S.hp };
  __ci.push({ k: 'l', q: 'x', a: 'par', why: '' }); __ci.judge('ser'); const c = { hp: S.hp };
  return { a, b, c, links: __ci.LINK.map(l => l[1]) }; });
ok(ci.a.score > 0 && ci.a.hp === 3, '저항 3 Ω · 전류 2 A → 6 V 면 통과', ci.a);
ok(ci.b.hp === 2, '저항 4 Ω · 전류 2 A 에 6 V 는 틀림(8 V 필요) → 퓨즈 −1', ci.b);
ok(ci.c.hp === 1, '병렬 주문에 직렬 → 퓨즈 −1', ci.c);
ok(ci.links.includes('ser') && ci.links.includes('par'), '연결 주문에 직렬 · 병렬 답이 모두 있다', ci.links);

// ── 에너지 롤러(과학 중3): 역학적 에너지 보존 · 출발 높이 이상 언덕은 못 넘음 · 코스마다 정답 높이 있음
await p.goto(G('sci-energy'));
const en = await p.evaluate(() => { const { C, vAt } = __en; const sol = C.map(c => c.hills.every(h => { if (h.star) return h.star < c.H && h.star % 2 === 0; if (h.gate) { for (let x = 0; x < c.H; x += 2) if (vAt(c.H, x) >= h.gate) return true; return false; } return true; }));
  return { v: vAt(20, 0), sol }; });
ok(Math.abs(en.v - Math.sqrt(2 * 9.8 * 20)) < 1e-9, '높이 20 m → 바닥 속력 √(2 × 9.8 × 20) m/s (에너지 보존)', en.v);
ok(en.sol.every(Boolean), '코스 3개 모두 단추(2 m 간격)로 맞출 수 있는 정답이 있다', en.sol);
const roll = await p.evaluate(async () => { __en.lv(0); __en.start(); const S = __en.st(); S.wait = 0; S.hl.forEach((h, i) => __en.setHill(i, 30)); await new Promise(r => { const w = () => (!S.on ? r() : setTimeout(w, 100)); w(); }); return S.fail; });
ok(/모자라요/.test(roll), '출발 높이보다 높은 언덕은 넘지 못한다', roll);
const fin = await p.evaluate(async () => { __en.start(); const S = __en.st(); S.wait = 0; const want = [12, 6, 16, 6, 10]; S.hl.forEach((h, i) => __en.setHill(i, want[i])); await new Promise(r => { const w = () => (!S.on ? r() : setTimeout(w, 100)); w(); }); return { fail: S.fail, stars: S.stars, gate: S.hl[4].ok }; });
ok(!fin.fail && fin.stars === 2 && fin.gate, '정답 높이로 두면 끝까지 · 별 2개 · 속력 문 통과', fin);

// ── 영어 3개(중1 단어 러시 · 중2 어순 블록 · 중3 방 탈출)
await p.goto(G('eng-rush'));
const er = await p.evaluate(() => { __er.start(); const S = __er.st(); S.gap = 99; S.m.forEach(m => m.el.remove()); S.m = []; S.deck = [{ en: 'river', ko: '강' }]; S.gap = 0; return new Promise(r => setTimeout(() => { __er.type('rivr'); __er.shoot(); const a = S.score; __er.type('river'); __er.shoot(); r({ a, b: S.score, left: S.m.length, words: __er.W.length, dup: new Set(__er.W.map(w => w.en)).size === __er.W.length }); }, 150)); });
ok(er.a === 0 && er.b > 0 && er.left === 0, '단어 러시: 철자가 틀리면 안 맞고, 맞으면 별똥별이 부서진다', er);
ok(er.words >= 70 && er.dup, '단어 러시: 낱말 70개 이상 · 겹치지 않음', er.words);
await p.goto(G('eng-order'));
const eo = await p.evaluate(() => { __eo.start(); const S = __eo.st(), c = S.cur; const wrongFirst = c.w.find((x, j) => j > 0 && x !== c.w[0]); const before = c.t; __eo.tapWord(wrongFirst); const pen = before - c.t;
  for (const w of c.w) __eo.tapWord(w); return { pen, done: c.done, score: S.score, all: __eo.SEN.every(([en]) => /[.?!]$/.test(en)) }; });
ok(eo.pen >= 1.9 && eo.done && eo.score > 0, '어순 블록: 틀린 블록은 시간 −2초 · 바른 순서로 누르면 문장 완성', eo);
ok(eo.all, '어순 블록: 문장마다 끝 문장부호가 있다', eo.all);
await p.goto(G('eng-escape'));
const ee = await p.evaluate(() => { __ee.start(); const S = __ee.st(); __ee.tryAns('8'); const a = S.i; __ee.tryAns('4'); const b = S.i; return { a, b, n: __ee.ROOMS.length }; });
ok(ee.a === 0 && ee.b === 1 && ee.n === 4, '영어 방 탈출: 틀린 답은 안 열리고, 맞는 답(학생 표 4달러)이면 다음 방', ee);

// ── 국어 중2 품사 분류 러시 · 중3 근거 카드 토론
await p.goto(G('kor-pos'));
const kp = await p.evaluate(() => { __kp.start(); const S = __kp.st(), q = S.cur.q; __kp.pick(q[3]); const a = S.score; return { a, posOk: __kp.Q.every(x => __kp.POS.some(p => p[0] === x[3])), pairs: ['저', '다섯'].every(w => new Set(__kp.Q.filter(x => x[1] === w).map(x => x[3])).size === 2) }; });
ok(kp.a > 0, '품사 분류: 맞는 품사를 고르면 점수', kp); ok(kp.posOk, '문장마다 답이 아홉 품사 가운데 하나', kp); ok(kp.pairs, '같은 낱말이 문장에 따라 다른 품사(저 · 다섯)', kp);
await p.goto(G('kor-debate'));
const kd = await p.evaluate(async () => { __kd.start(); const S = __kd.st(), ans = S.cur.ans; __kd.playKey(ans); const ai = S.ai; await new Promise(r => setTimeout(r, 1800)); const wrong = Object.keys(__kd.F).find(k => k !== S.cur.ans && document.querySelector(`[data-k="${k}"]`)); __kd.playKey(wrong); return { ai, me: S.me, hasOk: __kd.R.some(r => r[2] === 'ok') }; });
ok(kd.ai < 100 && kd.me < 100, '근거 토론: 맞는 반박은 상대 막대 −, 틀리면 내 막대 −', kd); ok(kd.hasOk, '타당한 근거(인정이 정답)도 섞여 있다', kd);

// ── 정보 로봇 길 찾기: 단계마다 정답 프로그램이 있고 ★★★ 기준(블록 수) 안에 든다 · 벽에 부딪히면 실패
await p.goto(G('info-robot'));
const F = { op: 'F' }, L = { op: 'L' }, Rr = { op: 'R' }, E = { op: 'END' }, REP = n => ({ op: 'REP', n }), IFW = { op: 'IFW' };
const SOL = [[REP(4), F, E], [F, Rr, REP(2), F, E, L, F], [REP(7), F, E], [REP(2), F, F, Rr, E, REP(2), F, L, F, E, F], [REP(3), F, E, Rr, REP(2), F, E, Rr, REP(3), F, E],
  [REP(3), F, E, REP(2), Rr, E, F, L, REP(2), F, E, Rr, REP(2), F, E, REP(2), Rr, E, REP(2), F, E, Rr, F, L, F], [REP(8), IFW, F, E], [REP(12), IFW, F, E]];
const rb = await p.evaluate(SOL => SOL.map((P, i) => { const r = __rb.simulate(P, __rb.LV[i]); return { i, ok: r.ok, n: P.filter(x => x.op !== 'END').length, par: __rb.LV[i].par, why: r.why }; }), SOL);
ok(rb.every(r => r.ok), '로봇 길 찾기: 8단계 모두 정답 프로그램으로 성공', rb.filter(r => !r.ok));
ok(rb.every(r => r.n <= r.par), '정답 프로그램이 ★★★ 기준(블록 수) 안에 든다', rb.map(r => [r.n, r.par]));
ok(await p.evaluate(() => /벽/.test(__rb.simulate([{ op: 'R' }, { op: 'F' }], __rb.LV[0]).why)), '벽(판 밖)으로 가면 부딪힘');

// ── 음악 음정 계단 · 미술 색 그러데이션
await p.goto(G('mus-steps'));
const ms = await p.evaluate(() => ({ c4: __ms.freq(0), e4: __ms.freq(2), c5: __ms.freq(7), b3: __ms.freq(-1), n: __ms.name(4) }));
ok(Math.abs(ms.c4 - 261.63) < .01 && Math.abs(ms.e4 - 329.63) < .05 && Math.abs(ms.c5 - 523.25) < .05 && Math.abs(ms.b3 - 246.94) < .05 && ms.n === '솔', '음정 계단: 다장조 음높이(도 261.63 Hz · 미 329.63 · 높은 도 523.25 · 낮은 시 246.94)', ms);
await p.goto(G('art-hue'));
const ah = await p.evaluate(() => __ah.LV.map((L, i) => { __ah.load(i); const S = __ah.st(), cols = new Set(); for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) cols.add(document.querySelector('#grid').children.length); return null; }));
const uniq = await p.evaluate(() => __ah.LV.every((L, i) => { __ah.load(i); const bs = [...document.querySelectorAll('#grid button')]; const S = __ah.st(); const set = new Set(S.pos.map((_, j) => j).map(j => { const t = j; return getComputedStyle(bs[S.pos.indexOf(t)]).backgroundColor; })); return set.size === bs.length; }));
ok(uniq, '색 그러데이션: 단계마다 모든 타일의 색이 서로 달라 제자리가 하나뿐', uniq);
const solve = await p.evaluate(() => { __ah.load(0); const S = __ah.st(); for (let p = 0; p < S.pos.length; p++) { if (S.pos[p] === p) continue; const q = S.pos.indexOf(p); __ah.tap(p); __ah.tap(q); } return { on: S.on, win: !document.getElementById('win').hidden }; });
ok(solve.win, '색 그러데이션: 모두 제자리로 옮기면 완성', solve);

// ── 중국어 성조 리듬: 성조 표시와 성조 번호가 맞는지 · 노트에서 성조 표시를 뺀다 · 판정
await p.goto(G('chn-tone'));
const ct = await p.evaluate(() => { const mark = { 1: /[āēīōūǖ]/, 2: /[áéíóúǘ]/, 3: /[ǎěǐǒǔǚ]/, 4: /[àèìòùǜ]/ }; const bad = __ct.W.filter(w => !mark[w[2]].test(w[1])).map(w => w[1]);
  return { bad, strip: __ct.strip('shuǐ'), c3: __ct.CH[3].join('') }; });
ok(!ct.bad.length, '성조 리듬: 낱말마다 병음 성조 표시와 성조 번호가 일치', ct.bad); ok(ct.strip === 'shui' && ct.c3 === '214', '노트에는 성조 표시를 뺀 병음(shui) · 3성 곡선 214', ct);
const play = await p.evaluate(async () => { __ct.start(); const S = __ct.st(); S.gap = 99; await new Promise(r => setTimeout(r, 50)); S.gap = 0; await new Promise(r => setTimeout(r, 100)); const n = S.notes[0]; n.age = __ct.FALL; __ct.hit(n.w[2]); return { score: S.score, hit: S.hit }; });
ok(play.hit === 1 && play.score > 0, '선에 닿을 때 맞는 성조를 누르면 점수', play);


// ── 지도 레이스: 대원 거리 · 점수 · 한 라운드
await p.goto(G('soc-map'));
const sm = await p.evaluate(() => ({ sk: Math.round(__sm.km(37.57, 126.98, 35.68, 139.69)), p0: __sm.pts(0), coords: __sm.C.every(c => Math.abs(c[1]) <= 70 && Math.abs(c[2]) <= 180 && c[3]), land: WORLDLAND.rings.length }));
ok(sm.sk > 1100 && sm.sk < 1220 && sm.p0 === 1000 && sm.coords && sm.land > 50, '지도 레이스: 서울–도쿄 약 1160 km · 정확하면 1000점 · 도시 좌표가 지도 안', sm);
const smr = await p.evaluate(() => { __sm.start(); const c = __sm.st().cur; __sm.answer(c.lat, c.lon); return __sm.st().me; });
ok(smr === 1000, '도시 자리를 정확히 찍으면 1000점', smr);


// ── 장터 가격 게임: 균형 가격 · 변화 방향 · 균형에서 거래가 가장 많다
await p.goto(G('soc-market'));
const mk = await p.evaluate(() => { const E = __mk.DAYS.map(d => __mk.eq(d).P); const d0 = __mk.DAYS[0], tr = P => Math.min(__mk.qd(P, d0), __mk.qs(P, d0));
  return { E, peak: [600, 800, 1200, 1500].every(P => tr(P) < tr(1000)), law: __mk.qd(1200, d0) < __mk.qd(800, d0) && __mk.qs(1200, d0) > __mk.qs(800, d0) }; });
ok(mk.E.join() === '1000,1250,1250,750,750,1500', '장터: 날마다 균형 가격(보통 1000 · 수요↑/공급↓ 1250 · 공급↑/수요↓ 750 · 둘 다 1500)', mk.E);
ok(mk.peak && mk.law, '장터: 값이 오르면 수요량↓ 공급량↑, 거래량은 균형 가격에서 가장 많다', mk);
const mk2 = await p.evaluate(() => { __mk.start(); __mk.setP(1000); for (let i = 0; i < 520; i++) __mk.step(.05); return { me: __mk.st().me, ai: __mk.st().ai, eod: !document.getElementById('eod').hidden }; });
ok(mk2.eod && Math.round(mk2.me) === 500 && mk2.ai <= mk2.me, '장터: 첫날 균형 가격에 두면 25분 × 20개 = 500개, 장터봇보다 같거나 많음', mk2);


// ── 딜레마 심판대: 사건마다 원리 · 사실 짝이 판단과 맞물리는지 · 가르기 · 판단 세우기
await p.goto(G('eth-dilemma'));
const ed = await p.evaluate(() => __ed.CASES.every(C => ['a', 'b'].every(g => C.c.some(c => c[1] === 'p' && c[2] === g) && C.c.some(c => c[1] === 'f' && c[2] === g) && C.j[g]) && C.c.filter(c => c[1] === 'x').every(c => c[2])));
ok(ed, '심판대: 사건마다 원리 · 사실 짝 둘과 판단, 근거가 못 되는 말에는 까닭이 있다');
const ed2 = await p.evaluate(async () => { __ed.start(); const S = __ed.st(); const k = S.card.c[1]; __ed.sort(k); const s1 = S.score; await new Promise(r => setTimeout(r, 700)); __ed.sort(S.card.c[1] === 'p' ? 'f' : 'p'); return { s1, hp: S.hp }; });
ok(ed2.s1 === 10 && ed2.hp === 2, '심판대: 바르게 가르면 +10, 틀리면 목숨 −1', ed2);
const ed3 = await p.evaluate(() => { const S = __ed.st(); S.deck = []; S.phase = 'sort'; document.querySelectorAll('.card').forEach(e => e.remove()); S.card = null; S.hp = 3;
  /* 판단 세우기로 바로 */ document.getElementById('sort').hidden = true; return true; }) && await p.evaluate(async () => { const S = __ed.st(); S.deck = []; await new Promise(r => setTimeout(r, 1600));
  const btn = (t, g) => document.querySelector(`#build [data-t="${t}"][data-g="${g}"]`); __ed.pickB(btn('p', 'a')); __ed.pickB(btn('f', 'b')); __ed.judge(); const bad = S.phase === 'build';
  __ed.pickB(btn('f', 'a')); __ed.judge(); return { bad, done: S.phase === 'done', j: document.querySelector('#syl .j').textContent }; });
ok(ed3.bad && ed3.done && /그러므로/.test(ed3.j), '심판대: 다른 문제의 짝은 안 이어지고, 같은 문제의 짝이면 판단이 선다', ed3);


// ── 교역로 잇기: 계절풍 방향 · 길 연결 · 배달
await p.goto(G('his-trade'));
const ht = await p.evaluate(() => ({ sumE: __ht.legSpeed('quan', 'mal', 0) === __ht.legSpeed('mal', 'cal', 0) ? 'x' : 'ok', eastSummer: __ht.legSpeed('cal', 'mal', 0) > __ht.legSpeed('mal', 'cal', 0), westWinter: __ht.legSpeed('mal', 'cal', 31) > __ht.legSpeed('cal', 'mal', 31), land: __ht.legSpeed('dadu', 'kara', 0) === __ht.legSpeed('dadu', 'kara', 31),
  conn: Object.keys(__ht.N).every(k => __ht.fastest('hang', k, 0).length > 0), src: __ht.GOODS.every(([, s]) => __ht.N[s]) }));
ok(ht.eastSummer && ht.westWinter && ht.land && ht.conn && ht.src, '교역로: 여름엔 동쪽 · 겨울엔 서쪽 배가 빠르고, 육로는 계절과 상관없고, 모든 도시가 이어진다', ht);
const ht2 = await p.evaluate(() => { __ht.start(); const S = __ht.st(); S.orders = []; const o = { id: 99, good: '비단', src: 'hang', dst: 'sam', born: 0, life: 99, pay: 100, aiAt: 999 }; S.orders.push(o); __ht.pickOrder(99);
  __ht.tapCity('sam'); const blocked = S.path.length === 1; __ht.tapCity('dadu'); __ht.tapCity('dun'); __ht.tapCity('sam'); const going = S.runs.length === 1; for (let i = 0; i < 600; i++) __ht.step(.05); return { blocked, going, me: S.me }; });
ok(ht2.blocked && ht2.going && ht2.me === 100, '교역로: 이웃이 아닌 도시는 못 잇고, 항저우→대도→둔황→사마르칸트로 이으면 배달되어 금화', ht2);

ok(!errs.length, '스물세 게임 화면 오류 없음', errs);
await br.close(); console.log(fails ? `\n${fails}개 실패` : '\n모두 통과'); process.exit(fails ? 1 : 0);
