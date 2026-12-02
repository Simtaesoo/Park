/* 실험·게임 앱 공통 도구 (AppKit)
   - 시작 화면(방법·옵션) → 놀이 화면(무대 캔버스 + 옆 패널) → 결과 화면
   - 효과음, 색종이, 말풍선, 점수·레벨·여러 명 차례, 최고 기록 저장
   - 시범(2026-11-02): app.demo = [{say, drag: () => [[x0, y0], [x1, y1]]} | {say, tap: () => [x, y]} | {say, click: '#단추'} | {say}, ...]
     (좌표는 무대 기준, wait: 다음 단계까지 ms, ms: 끄는 시간, hold: () => 참이 될 때까지 누른 채로, until: () => 참이 될 때까지 기다림 — 둘 다 최대 12초, do: () => 단계 시작 때 실행)
     app.onDemo(true/false): 시범이 시작·끝날 때(예: 자동 운전 켜고 끄기). 유령 손이 실제 게임을 조작하며 자막을 띄운다 — 영상 파일 없이 '하는 방법 영상'처럼.
     처음 시작할 때 한 번 저절로, 그 뒤로는 [▶ 시범 보기]·머리 줄 [▶ 시범]으로. 주소에 ?demo=1 이면 칠판용으로 되풀이. 움직임 줄이기 설정이면 손이 순간 이동. */
window.AppKit = (cfg) => {
  const $ = s => document.querySelector(s);
  const el = (tag, attrs, html) => { const e = document.createElement(tag); Object.entries(attrs || {}).forEach(([k, v]) => k === 'class' ? e.className = v : e.setAttribute(k, v)); if (html != null) e.innerHTML = html; return e; };
  const store = { get(k, d){ try { const v = localStorage.getItem('sciapp:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v){ try { localStorage.setItem('sciapp:' + k, JSON.stringify(v)); } catch (e) {} } };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 소리 ---------- */
  let ac = null, muted = store.get('muted', false);
  function tone(f, d, type, vol, slide, delay){ if (muted) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d); g.gain.setValueAtTime(vol || .12, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .02); } catch (e) {} }
  function noise(d, vol){ if (muted) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const n = ac.sampleRate * d, buf = ac.createBuffer(1, n, ac.sampleRate), ch = buf.getChannelData(0); for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; g.gain.value = vol || .08; s.connect(g).connect(ac.destination); s.start(); } catch (e) {} }
  const sfx = {
    click(){ tone(660, .06, 'triangle', .08); }, pop(){ tone(880, .08, 'sine', .1, 1320); },
    ok(){ tone(660, .1, 'triangle', .12); tone(990, .16, 'triangle', .12, null, .09); },
    bad(){ tone(180, .25, 'sawtooth', .07, 110); }, tick(){ tone(1200, .03, 'square', .04); },
    win(){ [523, 659, 784, 1046].forEach((f, i) => tone(f, .22, 'triangle', .12, null, i * .1)); },
    whoosh(){ noise(.3, .06); }, drip(){ tone(1400, .12, 'sine', .08, 500); }, bubble(){ tone(300 + Math.random() * 300, .1, 'sine', .06, 900); },
    zap(){ tone(1600, .15, 'square', .05, 200); }
  };

  /* ---------- 테마·몰입형 (2026-11-02) ----------
     cfg.theme: chalk·pit·blueprint·bench·botanic·cosmos — 없으면 단원 폴더로 정한다(생명 → 숲, 화학 → 실험대, 지구·우주 → 밤하늘, 물리 → 설계 도면).
     cfg.intro = {mascot: {Mascot 옵션} 또는 person: {Person 옵션(assets/person.js, 사람 캐릭터)}, say: ['첫 줄', ...], symbols: ['F', 'v²', ...]}: 소개 영상(로고 배지·마스코트 인사·게임 종류 칩·시작하기, 건너뛰기). 한 번 본 뒤에는 이 탭에서 다시 안 나옴.
     cfg.modes = [{key, name, desc, icon}]: 시작 화면에서 '게임 종류' 카드로 고름 → app.opts.mode
     cfg.immersive: 무대가 화면을 채우고 옆 패널은 서랍(📘)으로. app.attract(g, W, H, t)를 정하면 타이틀 뒤에서 살아 움직이는 장면. */
  const dir = (location.pathname.match(/\/([a-z]\d?\/[a-z]+)\/[^/]*$/) || [])[1] || '';
  const AREA = {botanic: /^(g1\/life|g2\/plant|g2\/body|g3\/stimulus|g3\/genetics|g3\/heredity|h1\/life|h2\/eco|h2\/geo|h2\/future)$/, bench: /^(g1\/state|g1\/gas|g2\/atom|g2\/matter|g3\/react|h1\/bond|h1\/material|h2\/redox)$/, cosmos: /^(g1\/solar|g2\/earth|g2\/space|g3\/ocean|g3\/weather|h1\/earthsys|h1\/origin|h2\/climate|m\/orbit)$/, blueprint: /^(g1\/force|g1\/heat|g2\/elec|g2\/light|g3\/energy|g3\/motion|h1\/mech|h1\/base|h2\/power|m\/\w+|p\/\w+|q\/\w+)$/};
  document.body.dataset.theme = cfg.theme || Object.keys(AREA).find(k => AREA[k].test(dir)) || 'chalk';
  if (cfg.immersive) document.body.classList.add('immersive');
  /* ---------- 뼈대 ---------- */
  /* 모형 한계(11-03, 지시 20 오개념 금지): cfg.limit 이 없으면 페이지 머리 주석의 '모형 한계: …'를 읽어 시작·결과 화면에 보여 준다 */
  const LIMIT = cfg.limit || (() => { for (const n of document.body.childNodes) if (n.nodeType === 8) { const m = /모형 한계:\s*([\s\S]+?)(?:-->|$)/.exec(n.textContent); if (m) return m[1].replace(/\s+/g, ' ').trim(); } return ''; })();
  const limitHTML = LIMIT ? `<p class="model-limit"><b>⚠ 모형 한계</b> ${LIMIT.replace(/[<>&]/g, c => ({'<': '&lt;', '>': '&gt;', '&': '&amp;'}[c]))}</p>` : '';
  document.body.innerHTML = '';
  const hud = el('header', {class: 'hud'});
  hud.innerHTML = `<a class="back" href="${cfg.back || '../../index.html'}">← 목록</a><div class="ttl"></div><div class="chips"><span class="chip" id="cLevel" hidden>레벨 <b>1</b></span><span class="chip" id="cScore" hidden>점수 <b>0</b></span><span class="chip" id="cTime" hidden>⏱ <b>0</b></span><button class="iconbtn" id="mute" aria-label="소리 켜기/끄기"></button></div>`;
  hud.querySelector('.ttl').textContent = cfg.title;
  document.body.appendChild(hud);
  const sStart = el('main', {class: 'screen', id: 'sStart'}), sPlay = el('main', {class: 'screen', id: 'sPlay', hidden: ''}), sEnd = el('main', {class: 'screen', id: 'sEnd', hidden: ''});
  document.body.append(sStart, sPlay, sEnd);
  const fx = el('canvas', {class: 'fx', 'aria-hidden': 'true'}); document.body.appendChild(fx);
  const muteBtn = $('#mute'), setMute = m => { muted = m; store.set('muted', m); muteBtn.textContent = m ? '🔇' : '🔊'; };
  setMute(muted); muteBtn.onclick = () => { setMute(!muted); sfx.click(); };
  let drawerBtn = null; if (cfg.immersive) { drawerBtn = el('button', {class: 'chip drawer-chip', type: 'button', 'aria-expanded': 'false', hidden: ''}, '📘 설명·기록'); drawerBtn.onclick = () => { const o = !document.body.classList.contains('drawer-open'); document.body.classList.toggle('drawer-open', o); drawerBtn.setAttribute('aria-expanded', String(o)); sfx.click(); }; hud.querySelector('.chips').prepend(drawerBtn); }

  const squiggle = '<svg class="squiggle" viewBox="0 0 180 14" aria-hidden="true"><path d="M2 9 C 20 2, 30 13, 48 7 S 78 2, 96 8 S 128 13, 146 6 S 170 4, 178 8" fill="none" stroke="#f6d365" stroke-width="4" stroke-linecap="round"/></svg>';
  const opts = {}; (cfg.options || []).forEach(o => opts[o.key] = store.get(cfg.id + ':' + o.key, o.def)); if (cfg.modes) { opts.mode = store.get(cfg.id + ':mode', cfg.modes[0].key); if (!cfg.modes.some(m => m.key === opts.mode)) opts.mode = cfg.modes[0].key; }
  function renderStart(){
    const best = store.get(cfg.id + ':best', null);
    sStart.innerHTML = `<div class="card"><span class="unit-tag">${cfg.unit || ''}</span><h1 class="title-big"></h1>${squiggle}<p class="lead"></p><ol class="howto"></ol>${cfg.recap ? `<details class="concept-pre"><summary>📘 이 게임에서 쓰는 개념 먼저 보기</summary><div>${cfg.recap}${limitHTML}</div></details>` : ''}<div id="optBox"></div><button class="go" id="goBtn">${cfg.startLabel || '시작하기'}</button>${api.demo ? '<button class="ghost demo-btn" id="demoBtn" type="button">▶ 시범 보기 <small>(하는 방법을 먼저 봐요)</small></button>' : ''}${best != null ? `<div class="best">이 기기 최고 기록: ${best}</div>` : ''}</div>`;
    if (api.attract) { const ac = el('canvas', {class: 'attract', 'aria-hidden': 'true'}); sStart.prepend(ac); }
    if (cfg.immersive) { const c = sStart.querySelector('.card'), ol = c.querySelector('.howto'), cp = c.querySelector('.concept-pre'), go = c.querySelector('#goBtn'), db = c.querySelector('#demoBtn'), best = c.querySelector('.best'), row = el('div', {class: 'go-row'});   /* 몰입형: 고르고 → 바로 출발, 방법은 그 아래 */
      row.append(go); if (db) row.append(db); c.querySelector('#optBox').after(row); if (best) row.after(best); const hw = el('details', {class: 'howto-fold'}); hw.innerHTML = '<summary>하는 방법</summary>'; hw.append(ol); if (cp) hw.append(cp); c.append(hw); }
    sStart.querySelector('.title-big').textContent = cfg.title; sStart.querySelector('.lead').innerHTML = cfg.lead || '';
    const ol = sStart.querySelector('.howto'); (cfg.howto || []).forEach(h => { const li = el('li'); li.innerHTML = h; ol.appendChild(li); });
    const box = sStart.querySelector('#optBox');
    if (cfg.modes) { const mb = el('div', {class: 'modes', role: 'radiogroup', 'aria-label': '게임 종류'}); mb.appendChild(el('div', {class: 'modes-h'}, '게임 종류'));
      cfg.modes.forEach(m => { const b = el('button', {class: 'mode', type: 'button', role: 'radio', 'aria-checked': String(opts.mode === m.key)}, `<span class="mode-i">${m.icon || '🎮'}</span><b>${m.name}</b><small>${m.desc || ''}</small>`); b.onclick = () => { opts.mode = m.key; store.set(cfg.id + ':mode', m.key); mb.querySelectorAll('.mode').forEach(x => x.setAttribute('aria-checked', String(x === b))); sfx.click(); }; mb.appendChild(b); });
      box.before(mb); }
    if (cfg.intro && ((window.Person && cfg.intro.person) || (window.Mascot && cfg.intro.mascot))) { const mm = el('div', {class: 'card-mascot', 'aria-hidden': 'true'}); mm.innerHTML = window.Person && cfg.intro.person ? Person.svg(Object.assign({}, cfg.intro.person, {pose: 'wave', size: 106})) : Mascot.svg(Object.assign({}, cfg.intro.mascot, {pose: 'wave', size: 120})); sStart.querySelector('.card').appendChild(mm); }
    (cfg.options || []).forEach(o => { const row = el('div', {class: 'opt'}); row.appendChild(el('span', {class: 'lbl'}, o.label));
      o.choices.forEach(([v, n]) => { const b = el('button', {class: 'pill', type: 'button', 'aria-pressed': String(opts[o.key] === v)}, n); b.onclick = () => { opts[o.key] = v; store.set(cfg.id + ':' + o.key, v); row.querySelectorAll('.pill').forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); sfx.click(); }; row.appendChild(b); });
      box.appendChild(row); });
    sStart.querySelector('#goBtn').onclick = () => { sfx.ok(); start(); if (api.demo && !store.get('demo:' + cfg.id, false)) setTimeout(() => demo(), 350); };
    const db = sStart.querySelector('#demoBtn'); if (db) db.onclick = () => { sfx.click(); start(); setTimeout(() => demo(), 350); };
  }

  /* 놀이 화면 */
  sPlay.innerHTML = `<div class="stage-wrap"><div><div class="stage${cfg.dark ? ' dark' : ''}" id="stage"><canvas id="cv"></canvas><div class="toast" id="toast"></div></div></div><aside class="side" id="side"></aside></div>`;
  const stage = sPlay.querySelector('#stage'), cv = sPlay.querySelector('#cv'), side = sPlay.querySelector('#side'), toastEl = sPlay.querySelector('#toast');
  const S = {cv, g: cv.getContext('2d'), w: 0, h: 0};
  function fit(){ const r = stage.getBoundingClientRect(), d = devicePixelRatio || 1; if (!r.width) return; cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); S.g.setTransform(d, 0, 0, d, 0, 0); S.w = r.width; S.h = r.height; api.onResize && api.onResize(); }
  new ResizeObserver(fit).observe(stage);

  /* 포인터: 무대 좌표로 변환, 길게 누르기 지원 */
  const handlers = [];
  function pointer(h){ handlers.push(h); let down = null, lp = null, pid = null;   /* pid: 누르고 있는 손가락 하나만 따라간다(다른 손가락·조이스틱이 끼어들지 않게, 11-06) */
    const pos = e => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    stage.addEventListener('pointerdown', e => { stage.setPointerCapture(e.pointerId); pid = e.pointerId; down = pos(e); const p = down; lp = setTimeout(() => { lp = null; h.long && h.long(...p); down = null; }, 550); h.down && h.down(...p, e); });
    stage.addEventListener('pointermove', e => { if (down && e.pointerId !== pid) return; const p = pos(e); if (down && lp && Math.hypot(p[0] - down[0], p[1] - down[1]) > 8) { clearTimeout(lp); lp = null; } h.move && h.move(...p, !!down, e); });
    const up = e => { if (down && e.pointerId !== pid) return; if (lp) { clearTimeout(lp); lp = null; if (down) h.tap && h.tap(...down, e); } if (down) h.up && h.up(...pos(e), e); down = null; };
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', e => { if (down && e.pointerId !== pid) return; if (lp) clearTimeout(lp); down = null; });
  }

  /* 패널 */
  function panel(title, html){ const p = el('section', {class: 'panel-c'}); if (title) p.appendChild(el('h3', {}, title)); const body = el('div'); if (html != null) body.innerHTML = html; p.appendChild(body); side.appendChild(p); return body; }

  /* 말풍선·색종이 */
  let tt = null; function toast(msg, kind){ toastEl.textContent = msg; toastEl.className = 'toast on ' + (kind || ''); clearTimeout(tt); tt = setTimeout(() => toastEl.className = 'toast', kind === 'info' ? 4500 : 1600); }
  const fg = fx.getContext('2d'); let parts = [];
  function confetti(n){ if (reduce) return; const W = innerWidth, H = innerHeight, d = devicePixelRatio || 1; fx.width = W * d; fx.height = H * d; fg.setTransform(d, 0, 0, d, 0, 0); const cols = ['#f6d365', '#f28c7a', '#8ecdf2', '#9be3b5', '#c7b3f2', '#f2efe4'];
    for (let i = 0; i < (n || 120); i++) parts.push({x: W / 2 + (Math.random() - .5) * 200, y: H * .35, vx: (Math.random() - .5) * 12, vy: -Math.random() * 12 - 4, r: Math.random() * 6, c: cols[i % 6], a: Math.random() * 6, s: 4 + Math.random() * 6}); }
  (function fxLoop(){ if (parts.length) { fg.clearRect(0, 0, innerWidth, innerHeight); parts.forEach(p => { p.vy += .35; p.x += p.vx; p.y += p.vy; p.a += .2; fg.save(); fg.translate(p.x, p.y); fg.rotate(p.a); fg.fillStyle = p.c; fg.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); fg.restore(); }); parts = parts.filter(p => p.y < innerHeight + 20); if (!parts.length) fg.clearRect(0, 0, innerWidth, innerHeight); } requestAnimationFrame(fxLoop); })();

  /* 점수·차례·시간 */
  const state = {players: [], turn: 0, level: 0, t0: 0, timer: null, running: false};
  const cL = $('#cLevel'), cS = $('#cScore'), cT = $('#cTime');
  function setLevel(i, total){ state.level = i; cL.hidden = false; cL.querySelector('b').textContent = total ? `${i + 1}/${total}` : i + 1; }
  function addScore(n){ const p = state.players[state.turn]; p.score += n; cS.hidden = false; cS.querySelector('b').textContent = p.score; renderPlayers(); }
  let playersBox = null;
  function renderPlayers(){ if (!playersBox) return; playersBox.innerHTML = state.players.map((p, i) => `<div class="p${i === state.turn && state.players.length > 1 ? ' turn' : ''}"><span>${p.name}</span><b>${p.score}</b></div>`).join(''); }
  function nextTurn(){ if (state.players.length < 2) return; state.turn = (state.turn + 1) % state.players.length; cS.querySelector('b').textContent = state.players[state.turn].score; renderPlayers(); toast(`${state.players[state.turn].name} 차례!`); }
  function startTimer(){ state.t0 = performance.now(); cT.hidden = false; clearInterval(state.timer); state.timer = setInterval(() => cT.querySelector('b').textContent = Math.floor((performance.now() - state.t0) / 1000), 250); }
  function elapsed(){ return (performance.now() - state.t0) / 1000; }
  function stopTimer(){ clearInterval(state.timer); return elapsed(); }

  /* 시작·종료 */
  function start(){ side.innerHTML = ''; playersBox = null; const n = +(opts.players || 1);
    state.players = Array.from({length: n}, (_, i) => ({name: n > 1 ? ['🟡 1모둠', '🔴 2모둠', '🔵 3모둠', '🟢 4모둠', '🟣 5모둠', '🟠 6모둠'][i] : '나', score: 0})); state.turn = 0;
    cS.querySelector('b').textContent = 0; cL.hidden = cS.hidden = cT.hidden = true;
    sStart.hidden = true; sEnd.hidden = true; sPlay.hidden = false; window.scrollTo(0, 0); if (drawerBtn) { drawerBtn.hidden = false; document.body.classList.remove('drawer-open'); drawerBtn.setAttribute('aria-expanded', 'false'); }
    if (n > 1) { playersBox = panel('점수판'); playersBox.className = 'players'; renderPlayers(); }
    requestAnimationFrame(() => { fit(); api.onStart && api.onStart(Object.assign({}, opts));
      if ((cfg.howto || []).length && !side.querySelector('.howto-mini')) { const hw = el('details', {class: 'panel-c howto-mini'}); if (store.get('howto-mini', '1') === '1') hw.open = true;   /* 놀이 중에도 방법을 다시 볼 수 있게(게임이 패널을 비운 뒤에 맨 위에) */
        hw.innerHTML = `<summary>❓ 하는 방법</summary><ol>${cfg.howto.map(h => `<li>${h}</li>`).join('')}</ol>`; hw.addEventListener('toggle', () => store.set('howto-mini', hw.open ? '1' : '0')); side.insertBefore(hw, side.firstChild); } });
  }
  function finish(r){ stopTimer(); r = r || {}; sPlay.hidden = true; sEnd.hidden = false; window.scrollTo(0, 0); if (drawerBtn) { drawerBtn.hidden = true; document.body.classList.remove('drawer-open'); }
    const stars = r.stars == null ? 3 : r.stars, multi = state.players.length > 1;
    if (r.best != null) { const prev = store.get(cfg.id + ':best', null); if (prev == null || (cfg.bestLower ? r.bestValue < store.get(cfg.id + ':bestv', 1e9) : r.bestValue > store.get(cfg.id + ':bestv', -1e9))) { store.set(cfg.id + ':best', r.best); store.set(cfg.id + ':bestv', r.bestValue); } }
    const ranked = state.players.slice().sort((a, b) => b.score - a.score);
    sEnd.innerHTML = `<div class="card"><span class="unit-tag">${cfg.unit || ''}</span><h1 class="title-big">${r.title || (stars >= 3 ? '완벽해요!' : stars >= 2 ? '잘했어요!' : '조금 더 해 볼까요?')}</h1>${squiggle}
      ${multi ? '' : `<div class="stars">${[0, 1, 2].map(i => `<span class="${i < stars ? 'on' : ''}">⭐</span>`).join('')}</div>`}
      <p class="lead">${r.summary || ''}</p>${limitHTML}
      ${multi ? `<table class="rank">${ranked.map((p, i) => `<tr><td>${['🥇', '🥈', '🥉', '4위'][i]} ${p.name}</td><td>${p.score}</td></tr>`).join('')}</table>` : ''}
      ${cfg.recap ? `<div class="recap">${cfg.recap}</div>` : ''}
      <div class="result-row"><button class="go" id="again">다시 하기</button><button class="ghost" id="toStart">처음 화면</button>${cfg.sim ? `<a class="ghost" href="${cfg.sim}" style="text-decoration:none;display:inline-flex;align-items:center">시뮬레이션으로 개념 보기</a>` : ''}</div></div>`;
    sEnd.querySelector('#again').onclick = () => { sfx.click(); start(); }; sEnd.querySelector('#toStart').onclick = () => { sfx.click(); sEnd.hidden = true; renderStart(); sStart.hidden = false; };
    if (stars >= 2 || multi) { sfx.win(); confetti(stars >= 3 ? 180 : 90); } }

  /* 반복 그리기 */
  let last = performance.now();
  function loop(now){ const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now; if (!sPlay.hidden && S.w) { api.step && api.step(dt); api.draw && api.draw(S.g, S.w, S.h); }
    else if (!sStart.hidden && api.attract) { const ac = sStart.querySelector('.attract'); if (ac) { const r = ac.getBoundingClientRect(), d = devicePixelRatio || 1; if (ac.width !== Math.round(r.width * d)) { ac.width = Math.round(r.width * d); ac.height = Math.round(r.height * d); } const ag = ac.getContext('2d'); ag.setTransform(d, 0, 0, d, 0, 0); api.attract(ag, r.width, r.height, now / 1000); } }
    requestAnimationFrame(loop); }
  requestAnimationFrame(loop);   /* 첫 그림은 api 가 만들어진 뒤에 */

  /* 객관식 질문: 보기를 섞어서 보여 주고, 맞히면 onRight */
  function quiz(target, q, choices, ans, cb){ cb = cb || {}; const ord = choices.map((_, i) => i).sort(() => Math.random() - .5);
    target.innerHTML = `<p style="margin-bottom:8px">${q}</p>` + ord.map(i => `<button class="tool" style="width:100%;margin:4px 0;text-align:left;justify-content:flex-start" data-i="${i}" type="button">${choices[i]}</button>`).join('');
    let tries = 0; target.querySelectorAll('button').forEach(b => b.onclick = () => { const i = +b.dataset.i; tries++;
      if (i === ans) { sfx.ok(); toast('정답!', 'good'); target.innerHTML = `<p>✔ ${choices[ans]}</p>${cb.explain ? `<p class="note-c" style="margin-top:6px">${cb.explain}</p>` : ''}`; cb.onRight && cb.onRight(tries); }
      else { sfx.bad(); b.disabled = true; toast('다시 생각해 보세요', 'bad'); cb.onWrong && cb.onWrong(); } }); }

  /* 소개 영상: 수학오락실처럼 — 떠다니는 기호, 로고 배지가 튀어나오고, 마스코트가 인사하고, 게임 종류 칩이 하나씩, [시작하기 ▶] */
  function intro(){ const I = cfg.intro; if (!I || /[?&]demo=1/.test(location.search)) return; try { if (sessionStorage.getItem('intro:' + cfg.id)) return; } catch (e) {}
    const ov = el('div', {class: 'intro', role: 'dialog', 'aria-label': cfg.title + ' 소개'}), syms = (I.symbols || ['✦', '★', '•']).slice(0, 12);
    ov.innerHTML = `<div class="intro-sky">${Array.from({length: 18}, (_, k) => `<span style="left:${(k * 53) % 96 + 2}%;top:${(k * 37) % 88 + 4}%;animation-delay:${(k % 6) * -.9}s;color:${['var(--yellow)', 'var(--sky)', 'var(--mint)', 'var(--coral)', 'var(--lilac)'][k % 5]}">${syms[k % syms.length]}</span>`).join('')}</div>
      <button class="intro-skip" type="button">건너뛰기 ✕</button>
      <div class="intro-stage"><div class="intro-logo"><span class="intro-star">★</span><b>${cfg.title}</b><small>${cfg.unit || ''}</small></div>
      <div class="intro-bubble" aria-live="polite"></div><div class="intro-mascot">${window.Person && I.person ? Person.svg(Object.assign({pose: 'wave', size: 170}, I.person)) : window.Mascot && I.mascot ? Mascot.svg(Object.assign({pose: 'wave', size: 190}, I.mascot)) : ''}</div>
      <div class="intro-modes">${(cfg.modes || []).map(m => `<span>${m.icon || ''} ${m.name}</span>`).join('')}</div><button class="go intro-go" type="button">시작하기 ▶</button></div>`;
    document.body.appendChild(ov); const bub = ov.querySelector('.intro-bubble'), lines = I.say || [], chips = [...ov.querySelectorAll('.intro-modes span')], go = ov.querySelector('.intro-go');
    let alive = true; const close = () => { if (!alive) return; alive = false; try { sessionStorage.setItem('intro:' + cfg.id, '1'); } catch (e) {} ov.classList.add('out'); setTimeout(() => ov.remove(), reduce ? 0 : 380); sfx.click(); };
    ov.querySelector('.intro-skip').onclick = close; go.onclick = () => { close(); sfx.ok(); }; addEventListener('keydown', function k(e){ if (e.key === 'Escape' && alive) { close(); removeEventListener('keydown', k); } });
    const sleep = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
    (async () => { await sleep(500); ov.classList.add('s1'); sfx.pop(); await sleep(700); ov.classList.add('s2'); sfx.whoosh();
      for (const ln of lines) { if (!alive) return; bub.classList.add('on'); bub.innerHTML = ''; for (let i = 0; i <= ln.length && alive; i++) { bub.innerHTML = ln.slice(0, i).replace(/\n/g, '<br>'); if (i % 3 === 0) sfx.tick(); await sleep(38); } await sleep(1100); }
      for (const c of chips) { if (!alive) return; c.classList.add('on'); sfx.pop(); await sleep(260); } ov.classList.add('s3'); go.focus(); })(); }

  /* 시범: 유령 손 + 자막. 게임 처리기(pointer)를 좌표로 직접 불러 실제 게임이 움직인다 */
  let demoOn = false, demoPause = false;
  const dOv = el('div', {class: 'demo-ov', hidden: ''}), hand = el('div', {class: 'demo-hand', 'aria-hidden': 'true'}, '<svg viewBox="0 0 40 48" width="40" height="48"><path d="M14 4c2.2 0 4 1.8 4 4v13l2-.4V12c0-2.2 1.8-4 4-4s4 1.8 4 4v9l1.6-.2c2-.2 3.9 1.1 4.3 3.1l2 10c1 5-2.2 9.8-7.2 10.8L24 45.7c-3.3.7-6.7-.5-8.8-3.1L4.7 30c-1.3-1.6-1.1-4 .5-5.3 1.5-1.2 3.6-1.1 5 .2L10 25V8c0-2.2 1.8-4 4-4z" fill="#fff" stroke="#1d2b28" stroke-width="2.2" stroke-linejoin="round"/></svg>'),
    dBar = el('div', {class: 'demo-bar', role: 'status', 'aria-live': 'polite'});
  dBar.innerHTML = '<span class="demo-tag">▶ 시범</span><span class="demo-say"></span><span class="demo-n"></span><button type="button" class="demo-pause">⏸</button><button type="button" class="demo-skip">건너뛰기 (Esc)</button>';
  dOv.append(dBar, hand);   /* 손이 자막 막대 위로 보이게 */ stage.appendChild(dOv);
  const dSay = dBar.querySelector('.demo-say'), dN = dBar.querySelector('.demo-n'), dPb = dBar.querySelector('.demo-pause');
  dPb.onclick = () => { demoPause = !demoPause; dPb.textContent = demoPause ? '▶' : '⏸'; dPb.setAttribute('aria-label', demoPause ? '이어 보기' : '잠깐 멈춤'); };
  const stopDemo = () => { if (!demoOn) return; demoOn = false; };
  dBar.querySelector('.demo-skip').onclick = stopDemo; addEventListener('keydown', e => { if (e.key === 'Escape') stopDemo(); });
  const wait = ms => new Promise(res => { let t = 0, lst = performance.now(); (function tk(now){ if (!demoOn) return res(); if (!demoPause) t += now - lst; lst = now; t >= ms ? res() : requestAnimationFrame(tk); })(lst); });
  const handAt = (x, y, press) => { hand.style.opacity = 1; hand.style.transform = `translate(${x - 12}px, ${y - 4}px) scale(${press ? .88 : 1})`; };
  const call = (k, x, y, dn) => handlers.forEach(h => h[k] && h[k](x, y, dn, {clientX: x, clientY: y, preventDefault(){}}));
  async function glide(a, b, ms, press){ const n = reduce ? 1 : Math.max(6, Math.round(ms / 16)); for (let i = 1; i <= n && demoOn; i++) { await wait(ms / n); const f = Draw.ease(i / n), x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f; handAt(x, y, press); if (press) call('move', x, y, true); } }
  let hp = [40, 40];
  async function demo(loop){ if (!api.demo || demoOn) return; if (sPlay.hidden) start(); await new Promise(r => setTimeout(r, 120)); demoOn = true; demoPause = false; dPb.textContent = '⏸'; dOv.hidden = false; hand.style.opacity = 0;   /* 손은 조작하는 단계에서만 보인다 */ const steps = api.demo; api.onDemo && api.onDemo(true);
    do { for (let i = 0; i < steps.length && demoOn; i++) { const s = steps[i]; dSay.innerHTML = s.say || ''; dN.textContent = `${i + 1}/${steps.length}`; if (s.do) s.do();
        if (s.drag) { const [a, b] = s.drag(); await glide(hp, a, 600, false); if (!demoOn) break; handAt(a[0], a[1], true); call('down', a[0], a[1]); await wait(250); await glide(a, b, s.ms || 1100, true); if (s.hold) { let k = 0; while (demoOn && !s.hold() && k++ < 240) await wait(50); } if (!demoOn) break; await wait(150); call('up', b[0], b[1]); handAt(b[0], b[1], false); hp = b; }
        else if (s.tap) { const a = s.tap(); await glide(hp, a, 600, false); if (!demoOn) break; handAt(a[0], a[1], true); call('down', a[0], a[1]); await wait(120); call('up', a[0], a[1]); ['tap'].forEach(k => call(k, a[0], a[1])); handAt(a[0], a[1], false); hp = a; }
        else if (s.click) { const b = document.querySelector(s.click); if (b) { const r = b.getBoundingClientRect(), sr = stage.getBoundingClientRect(), a = [r.left + r.width / 2 - sr.left, r.top + r.height / 2 - sr.top]; await glide(hp, a, 600, false); if (!demoOn) break; handAt(a[0], a[1], true); await wait(150); b.click(); handAt(a[0], a[1], false); hp = a; } }
        if (s.until) { let k = 0; while (demoOn && !s.until() && k++ < 240) await wait(50); }
        await wait(s.wait || 1600); }
      if (demoOn) { dSay.innerHTML = '이제 <b>직접</b> 해 보세요!'; dN.textContent = ''; await wait(1400); }
      if (loop && demoOn) { start(); await new Promise(r => setTimeout(r, 300)); }
    } while (loop && demoOn);
    demoOn = false; dOv.hidden = true; api.onDemo && api.onDemo(false); store.set('demo:' + cfg.id, true); if (!sPlay.hidden) start(); }

  const api = {S, stage, quiz, side, panel, pointer, toast, confetti, sfx, store, el, opts, state, setLevel, addScore, nextTurn, startTimer, stopTimer, elapsed, finish, start, reduce,
    get player(){ return state.players[state.turn]; }, get multi(){ return state.players.length > 1; }, onStart: null, step: null, draw: null, onResize: null, demo: null, onDemo: null, attract: null, runDemo: l => demo(l), get demoOn(){ return demoOn; }};
  /* 머리 줄 [▶ 시범]: 게임 스크립트가 app.demo 를 정한 뒤(다음 틱)에 붙이고, 시작 화면도 다시 그린다 */
  setTimeout(() => { if (api.demo || api.attract) renderStart(); if (!api.demo) return; const b = el('button', {class: 'chip demo-chip', type: 'button', title: '하는 방법 시범 보기'}, '▶ 시범'); b.onclick = () => { if (sPlay.hidden) start(); setTimeout(() => demo(), 200); }; hud.querySelector('.chips').prepend(b);
    if (/[?&]demo=1/.test(location.search)) { start(); setTimeout(() => demo(true), 500); } }, 0);
  renderStart(); setTimeout(intro, 0);
  return api;
};

/* 그리기 도우미 */
window.Draw = {
  rr(g, x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); },
  text(g, t, x, y, o){ o = o || {}; g.font = `${o.weight || 400} ${o.size || 14}px ${o.display ? "'Jua'," : ''}'IBM Plex Sans KR',sans-serif`; g.fillStyle = o.color || '#2b2a26'; g.textAlign = o.align || 'center'; g.textBaseline = o.base || 'middle'; if (o.stroke) { g.lineWidth = o.strokeW || 4; g.strokeStyle = o.stroke; g.lineJoin = 'round'; g.strokeText(t, x, y); } g.fillText(t, x, y); },
  arrow(g, x0, y0, x1, y1, col, w){ const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), hd = Math.min(12, L * .4); g.strokeStyle = g.fillStyle = col; g.lineWidth = w || 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - Math.cos(a) * hd * .6, y1 - Math.sin(a) * hd * .6); g.stroke(); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - Math.cos(a - .45) * hd, y1 - Math.sin(a - .45) * hd); g.lineTo(x1 - Math.cos(a + .45) * hd, y1 - Math.sin(a + .45) * hd); g.closePath(); g.fill(); },
  glow(g, x, y, r, rgb, a){ const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); },
  lerp: (a, b, f) => a + (b - a) * f, clamp: (v, a, b) => Math.max(a, Math.min(b, v)), ease: f => f < .5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2,
  rng(seed){ let s = seed || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
};
