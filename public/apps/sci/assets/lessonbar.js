/* '이 차시 자료' 연결 막대 — 시뮬레이션·가상실험·문제·학습지·게임 페이지에서 같은 차시의 자료로 바로 이동.
   catalog.js(CATALOG)를 읽어 현재 페이지가 속한 단원과 차시를 찾는다. 삽입된 화면(iframe, ?embed)과 인쇄에서는 숨긴다. */
(function () {
  const me = document.currentScript; if (!me) return;
  const ROOT = me.src.replace(/assets\/lessonbar\.js.*$/, '');
  if (window.self !== window.top || /[?&]embed\b/.test(location.search)) return;
  const ICON = {sim: '🎛', deck: '📽', lab: '🧪', prob: '✍', past: '🗂', ws: '📄', app: '🎮', quiz: '🏆', doc: '📘'};
  const NAME = {sim: '시뮬레이션', deck: '슬라이드', lab: '가상실험', prob: '문제', past: '기출문제', ws: '학습지', app: '게임', quiz: '퀴즈', doc: '설명서'};
  const lessonOf = it => { if (it.ls) return it.ls; const m = /(\d+)차시/.exec(it.title || ''); return m ? +m[1] : null; };   /* 게임은 catalog 의 ls(차시 번호)로 그 차시에 붙는다 (11-03) */

  function css() {
    if (document.getElementById('lb-css')) return; const s = document.createElement('style'); s.id = 'lb-css';
    s.textContent = `.lb{--lb-bg:#f4f7fa;--lb-ink:#1b2530;--lb-mut:#5b6875;--lb-line:#dbe3ea;--lb-on:#2f6fd1;font:500 13px/1.35 "IBM Plex Sans KR",system-ui,sans-serif;background:var(--lb-bg);color:var(--lb-ink);border-bottom:1px solid var(--lb-line);padding:7px 14px;display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px}
.lb b{font-weight:700}.lb .u{color:var(--lb-mut);margin-right:2px;white-space:nowrap}.lb .sep{width:1px;height:18px;background:var(--lb-line);margin:0 2px}
.lb a{display:inline-flex;align-items:center;gap:4px;padding:4px 9px;border-radius:999px;border:1px solid var(--lb-line);background:#fff;color:var(--lb-ink);text-decoration:none;white-space:nowrap}
.lb a:hover{border-color:var(--lb-on)}.lb a[aria-current="page"]{background:var(--lb-on);border-color:var(--lb-on);color:#fff}
.lb .nav{margin-left:auto;display:flex;gap:6px;min-width:0;max-width:100%}.lb select{font:inherit;max-width:230px;min-width:0;padding:3px 6px;border-radius:8px;border:1px solid var(--lb-line);background:#fff;color:var(--lb-ink)}
.lb-float{position:fixed;left:10px;bottom:10px;z-index:9999;font:600 13px "IBM Plex Sans KR",system-ui,sans-serif}
.lb-float>button{border:0;border-radius:999px;padding:8px 13px;background:#1b2530;color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.3);cursor:pointer;font:inherit}
.lb-float.lb-top{position:relative;left:auto;bottom:auto;z-index:60}.lb-float.lb-top>button{background:inherit;color:inherit;box-shadow:none;padding:6px 12px}.lb-float.lb-top .lb{top:40px;bottom:auto;right:0;left:auto}.lb-float .lb{position:absolute;left:0;bottom:44px;width:min(92vw,560px);border:1px solid var(--lb-line);border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.25)}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .lb{--lb-bg:#151d24;--lb-ink:#e6eef6;--lb-mut:#9fb0c0;--lb-line:#2a3640}:root:not([data-theme="light"]) .lb a,:root:not([data-theme="light"]) .lb select{background:#1d2731}}
:root[data-theme="dark"] .lb{--lb-bg:#151d24;--lb-ink:#e6eef6;--lb-mut:#9fb0c0;--lb-line:#2a3640}:root[data-theme="dark"] .lb a,:root[data-theme="dark"] .lb select{background:#1d2731}
@media print{.lb,.lb-float{display:none!important}}`;
    document.head.appendChild(s);
  }

  function find() {
    const norm = x => x.replace(/\.html$/, '').replace(/\/index$/, '/'), href = location.href.slice(ROOT.length).split('?')[0], path = norm(href.split('#')[0]), hash = location.hash;
    let best = null;
    for (const g of window.CATALOG || []) for (const u of g.units || []) for (const it of u.items || []) {
      if (!it.href) continue; const [p, h] = it.href.split('?')[0].split('#');
      if (norm(p) !== path) continue; const score = h ? ('#' + h === hash ? 3 : 1) : it.pre && hash.startsWith('#' + it.pre) ? 4 : 2;   /* 다른 단원 파일에 든 차시(#04-6)는 그 차시를 맡은 단원으로 */
      if (!best || score > best.score) best = {g, u, it, score};
    }
    return best;
  }

  function build() {
    const f = find(); if (!f) return null; const {g, u, it} = f, items = u.items.filter(x => x.href);
    const wsP0 = items.find(x => x.kind === 'ws' && x.play && !x.les), wsOf = n => items.find(x => x.kind === 'ws' && x.play && x.les && x.les.includes(n)) || wsP0;   /* 화면에서 푸는 학습지(catalog play:1): 주소 #N 이 차시 (11-14). les · pre: 다른 단원 파일에 든 차시 */
    let L = it.kind === 'ws' && it.play && /^#(\d+-)?\d+$/.test(location.hash) ? +location.hash.replace(/^#(\d+-)?/, '') : ['ws', 'quiz', 'chal', 'doc'].includes(it.kind) || (it.kind === 'app' && !it.ls) ? null : lessonOf(it); const lessons = [...new Set(items.map(lessonOf).filter(n => n != null))].sort((a, b) => a - b);
    if (L == null && it.kind === 'prob') { const m = /prob(\d+)\.html/.exec(it.href); if (m) L = +m[1]; }
    const cur = (x) => x === it ? ' aria-current="page"' : '';
    const chal = x => x.kind === 'chal';   /* 2026-11-03: 실험 도전은 목록에 따로 두지 않고, 연결된 시뮬레이션(x.sim)의 '도전 과제'로만 보인다 */
    const simOfChal = x => (x.sim || '').split('#'), chalsFor = sims => items.filter(x => chal(x) && sims.some(s => { const [p, h] = simOfChal(x), [sp, sh] = s.href.split('#'); return p === sp && (!h || !sh || h === sh); }));
    const link = x => `<a href="${ROOT}${x.href}"${cur(x)} title="${(x.title || '').replace(/"/g, '&quot;')}">${chal(x) ? '🧪' : ICON[x.kind] || '•'} ${chal(x) ? '도전 과제' : NAME[x.kind] || x.kind}</a>`;
    const bar = document.createElement('nav'); bar.className = 'lb'; bar.setAttribute('aria-label', '이 차시 자료');
    let h = `<span class="u">${g.grade} · <b>${u.disp || u.no ? (u.disp || u.no) + '단원 ' : ''}${u.title}</b></span>`;
    if (L != null) {
      const ORD = ['sim', 'deck', 'prob', 'past', 'lab', 'app'];   // 메인 목록과 같은 순서, 가상실험은 맨 뒤
      const mine = items.filter(x => lessonOf(x) === L && ORD.includes(x.kind)).sort((a, b) => ORD.indexOf(a.kind) - ORD.indexOf(b.kind));   // 기출은 교사·칠판에서만
      h += `<span class="sep"></span><b>${L}차시</b> ` + mine.map(link).join('') + chalsFor(mine.filter(x => x.kind === 'sim')).map(link).join('')
        + (wsOf(L) ? `<a href="${ROOT}${wsOf(L).href}#${wsOf(L).pre || ''}${L}"${it === wsOf(L) ? ' aria-current="page"' : ''} title="${L}차시 학습지 — 화면에서 바로 풀기">📄 학습지</a>` : '');
    }
    const unitLv = items.filter(x => (x.kind === 'ws' && !x.play) || ['quiz', 'doc'].includes(x.kind) || (x.kind === 'app' && !x.ls) || (chal(x) && x === it)), cnt = {}, idx = {}; unitLv.forEach(x => cnt[chal(x) ? 'chal' : x.kind] = (cnt[chal(x) ? 'chal' : x.kind] || 0) + 1);
    if (unitLv.length) h += `<span class="sep"></span>` + unitLv.map(x => { const l = link(x); const kk = chal(x) ? 'chal' : x.kind; if (cnt[kk] < 2) return l; idx[kk] = (idx[kk] || 0) + 1; return l.replace(/<\/a>$/, ` ${idx[kk]}</a>`); }).join('');
    if (lessons.length > 1) {
      const deckOf = n => items.find(x => x.kind === 'deck' && lessonOf(x) === n) || items.find(x => lessonOf(x) === n);
      const opts = lessons.map(n => { const d = deckOf(n); const t = (d.title || '').replace(/^.*?\d+차시\s*/, '').replace(/\s*\(\d+쪽\)$/, ''); return `<option value="${ROOT}${d.href}"${n === L ? ' selected' : ''}>${n}차시 ${t}</option>`; }).join('');
      const i = lessons.indexOf(L), prev = i > 0 ? deckOf(lessons[i - 1]) : null, next = i >= 0 && i < lessons.length - 1 ? deckOf(lessons[i + 1]) : null;
      h += `<span class="nav">${prev ? `<a href="${ROOT}${prev.href}" title="이전 차시 슬라이드">‹ ${lessons[i - 1]}차시</a>` : ''}<select aria-label="차시 고르기">${L == null ? '<option selected disabled>차시 고르기</option>' : ''}${opts}</select>${next ? `<a href="${ROOT}${next.href}" title="다음 차시 슬라이드">${lessons[i + 1]}차시 ›</a>` : ''}</span>`;
    }
    bar.innerHTML = h; const sel = bar.querySelector('select'); if (sel) sel.onchange = () => { location.href = sel.value; };
    bar._chals = it.kind === 'sim' ? chalsFor([it]) : []; bar._root = ROOT;
    return bar;
  }

  function mount() {
    css(); document.querySelectorAll('.lb, .lb-float').forEach(e => e.remove()); const bar = build(); if (!bar) return;
    /* 시뮬레이션 조작부 안에 '도전 과제' 단추(이 모드에 연결된 실험 도전) */
    document.querySelectorAll('.chal-btn').forEach(e => e.remove()); const ctl = document.querySelector('.controls');
    if (ctl && bar._chals.length) bar._chals.forEach(x => { const a = document.createElement('a'); a.className = 'btn chal-btn'; a.href = bar._root + x.href; a.title = '이 시뮬레이션의 원리로 푸는 도전 과제'; a.textContent = '🧪 도전 과제: ' + x.title.replace(/^실험 도전(\([^)]*\))?:\s*/, '').replace(/\s*\(.*\)$/, ''); a.style.cssText = 'border-color:#e0a030;background:#fff6e0;color:#7a4a00;text-decoration:none'; ctl.appendChild(a); });
    const top = document.querySelector('.topbar'), hud = document.querySelector('.hud, [data-app]');
    if (top) top.insertAdjacentElement('afterend', bar);
    else if (hud && hud.querySelector('.chips')) { /* 게임 머리 줄 안의 칩으로(무대 아래쪽 캐릭터·단추를 가리지 않게, 11-03) */ const w = document.createElement('span'); w.className = 'lb-float lb-top'; w.innerHTML = '<button type="button" class="chip" aria-expanded="false" title="이 차시 자료">📚 차시</button>'; const b = w.firstChild; bar.hidden = true; w.appendChild(bar); b.onclick = () => { bar.hidden = !bar.hidden; b.setAttribute('aria-expanded', String(!bar.hidden)); }; hud.querySelector('.chips').prepend(w); }
    else if (hud || document.body.classList.contains('app')) { const w = document.createElement('div'); w.className = 'lb-float'; w.innerHTML = '<button type="button" aria-expanded="false">📚 이 차시 자료</button>'; const b = w.firstChild; bar.hidden = true; w.appendChild(bar); b.onclick = () => { bar.hidden = !bar.hidden; b.setAttribute('aria-expanded', String(!bar.hidden)); }; document.body.appendChild(w); }
    else document.body.insertAdjacentElement('afterbegin', bar);
  }

  function start() {
    const all = () => mount(); if (window.CATALOG) { all(); window.addEventListener('hashchange', all); window.addEventListener('lessonmode', all); return; }
    const s = document.createElement('script'); s.src = ROOT + 'assets/catalog.js'; s.onload = () => { all(); window.addEventListener('hashchange', all); window.addEventListener('lessonmode', all); }; document.head.appendChild(s);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(start, 0)); else setTimeout(start, 0);
})();
