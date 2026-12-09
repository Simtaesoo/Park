/* 말하기 도로 (3D) — 영어관 · 중국어관 공통 «소리 내어 말해야 길이 열리는» 발음 게임
   - 내 캐릭터가 아스팔트 길을 달린다. 길바닥에 그림이 그려져 다가오고, 그 앞에 같은 그림을 붙인 벽돌 벽이 막아선다.
     벽 앞에서 멈추면 마이크가 듣는다. 그림의 낱말을 소리 내어 말해 음성 인식이 그 낱말로 알아들으면 벽이 부서지고 다시 달린다.
     시간 안에 못 하면 벽에 정답이 뜨고 본보기 소리가 난 뒤 벽이 가라앉는다(점수 없음). 로봇 러너가 옆 길에서 같은 벽을 풀며 결승 경주.
   - 알아듣기: 브라우저 음성 인식(Web Speech API · 크롬 · 엣지 · 사파리). 영어는 en-US, 중국어는 zh-CN 으로 듣는다 —
     원어민 말소리로 배운 인식기가 그 낱말로 알아들어야 통과하므로 «원어민에 가까운 발음»을 재는 놀이용 잣대다(발음 점수기가 아님 · 화면에 밝힘).
     [원어민 도전]은 첫 번째 후보가 그 낱말이고 인식기가 밝힌 확신도가 기준 이상일 때만 통과(확신도를 주지 않는 브라우저는 첫 후보만 본다).
   - 본보기 소리: 브라우저 말하기(speechSynthesis). 소리가 나는 동안은 마이크를 쉰다(스피커 소리를 듣고 저절로 통과하지 않게).
   - 음성 인식이 없는 브라우저(파이어폭스 등)나 마이크를 막았으면 [✔ 말했어요](스스로 확인)로 한다 — 이때 기록은 남기지 않는다.
   - 녹음은 저장하지 않는다. 기록(최고 점수)은 이 브라우저에만. */
import { hud, stage, label, rec, flyover, tex } from './kit.js';

const NN = 12, GAP = 34, Z0 = 26, STOP = 6.5, VEL = 9, LANE = [0, 6.5], FIN = Z0 + (NN - 1) * GAP + 26;
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = (a, b) => a + Math.random() * (b - a);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ── 알아들은 말이 그 낱말인지 ── */
export function norm(lang, s) {
  s = String(s || '').toLowerCase();
  return lang.startsWith('zh') ? s.replace(/[\s，。！？、,.!?'"“”‘’·…:;：；-]/g, '') : ' ' + s.replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
}
export function hit(lang, word, text) {
  const t = norm(lang, text), ws = [word.w, ...(word.ok || [])];
  if (lang.startsWith('zh')) return ws.some(w => t.includes(norm(lang, w)));
  return ws.some(w => { const n = norm(lang, w).trim(); return t.includes(' ' + n + ' ') || t.includes(' ' + n + 's ') || t.includes(' ' + n + 'es ') || t.replace(/ /g, '').trim() === n.replace(/ /g, ''); });
}
/* alts = [{ t: 알아들은 글, c: 확신도(0~1, 모르면 0) }] · strict = 원어민 도전(첫 후보 + 확신도 기준) */
export function judge(lang, word, alts, strict, minConf) {
  if (!alts || !alts.length) return { ok: false, heard: '', conf: 0 };
  const top = alts[0];
  if (strict) { const ok = hit(lang, word, top.t) && (!top.c || top.c >= minConf); return { ok, heard: top.t, conf: top.c || 0, low: hit(lang, word, top.t) && !ok }; }
  const m = alts.find(a => hit(lang, word, a.t));
  return m ? { ok: true, heard: m.t, conf: m.c || 0 } : { ok: false, heard: top.t, conf: top.c || 0 };
}

/* ── 마이크(브라우저 음성 인식) ── */
function makeMic(lang, onRes, onState) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let r = null, want = false, held = false, tm = 0;
  const start = () => { if (!SR || !want || held || r) return; try { r = new SR(); } catch (e) { r = null; return; }
    r.lang = lang; r.continuous = true; r.interimResults = true; r.maxAlternatives = 5;
    r.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) { const res = e.results[i], alts = []; for (let k = 0; k < res.length; k++) alts.push({ t: res[k].transcript, c: res[k].confidence || 0 }); onRes(alts, res.isFinal); } };
    r.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'audio-capture') { want = false; onState('deny', e.error); } };
    r.onend = () => { r = null; clearTimeout(tm); if (want && !held) tm = setTimeout(start, 200); else onState('off'); };
    try { r.start(); onState('on'); } catch (e) { r = null; } };
  return { ok: !!SR, on() { want = true; held = false; start(); }, off() { want = false; clearTimeout(tm); if (r) try { r.abort(); } catch (e) {} },
    hold() { held = true; clearTimeout(tm); if (r) try { r.abort(); } catch (e) {} }, free() { held = false; start(); }, get live() { return !!r; } };
}
/* ── 본보기 소리(브라우저 말하기) ── */
function say(lang, text, rate, done) {
  const sy = window.speechSynthesis; if (!sy || typeof SpeechSynthesisUtterance === 'undefined') { done && setTimeout(done, 10); return false; }
  try { sy.cancel(); const u = new SpeechSynthesisUtterance(text), vs = sy.getVoices().filter(v => v.lang && v.lang.replace('_', '-').toLowerCase().startsWith(lang.toLowerCase().slice(0, 2)));
    u.voice = vs.find(v => v.lang.replace('_', '-').toLowerCase() === lang.toLowerCase()) || vs[0] || null; u.lang = lang; u.rate = rate;
    let fired = false; const fin = () => { if (fired) return; fired = true; done && done(); }; u.onend = fin; u.onerror = fin; setTimeout(fin, 2600 + text.length * 120); sy.speak(u); return true; }
  catch (e) { done && setTimeout(done, 10); return false; } }

/* cfg = { id, title, lang, words: [{ w, ok?, em, ko, py?, tip? }], modes: [{ name, tip, show: 'word'|'pic', auto: 소리 먼저, strict, conf, sec, p }], theme, how, learn, robot } */
export function makeSpeakRoad(cfg) { return ctx => create(ctx, cfg); }

function create(ctx, cfg) {
  const { T, chibi, look, randLook, animChibi } = ctx, TH = cfg.theme, ZH = cfg.lang.startsWith('zh');
  const W = stage(T, { sky: TH.sky, ground: TH.grass, fog: [70, 240], sun: TH.sun || 2 }), { S, cam, add, lam } = W;
  const H = hud({ title: cfg.title, exit: () => ctx.exit() });
  if (!document.getElementById('sr-css')) { const s = document.createElement('style'); s.id = 'sr-css'; s.textContent = `#g3 .sr{position:absolute;left:50%;top:58px;transform:translateX(-50%);width:min(560px,calc(100% - 14px));pointer-events:none;text-align:center}
#g3 .sr .q{display:inline-flex;gap:12px;align-items:center;background:rgba(255,251,242,.96);border-radius:18px;padding:8px 16px;box-shadow:0 6px 18px rgba(0,0,0,.22)}#g3 .sr .q i{font-style:normal;font-size:44px;line-height:1}#g3 .sr .q b{font-size:clamp(20px,5vw,28px);display:block}#g3 .sr .q small{display:block;color:#6a5646;font-size:13px}
#g3 .sr .bar{height:8px;border-radius:4px;background:rgba(0,0,0,.18);margin:7px auto 0;width:min(320px,80%);overflow:hidden}#g3 .sr .bar>u{display:block;height:100%;background:linear-gradient(90deg,#2fbf71,#f2b134,#e0533f);transform-origin:left}
#g3 .sr .h{margin-top:6px;display:inline-block;border-radius:12px;padding:5px 12px;font-weight:800;font-size:clamp(13px,3.4vw,16px);color:#fff;background:rgba(20,30,50,.78);max-width:100%}#g3 .sr .h.ok{background:#1f9a60}#g3 .sr .h.no{background:#c4453a}#g3 .sr .h.gd{background:#d08a10}
#g3 .sr .note{display:block;margin-top:4px;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.8);font-size:11.5px}#g3 .pad button.mic{background:#e0533f;color:#fff}#g3 .pad button.mic.off{background:#8a8a8a}@media(max-width:620px){#g3 .sr{top:150px}}`; document.head.appendChild(s); }
  const B = document.createElement('div'); B.className = 'sr'; B.hidden = true; H.root.appendChild(B);
  B.innerHTML = `<div class="q" hidden><i></i><div><b></b><small></small></div></div><div class="bar" hidden><u></u></div><div><span class="h" hidden></span></div><span class="note"></span>`;
  const QB = B.querySelector('.q'), QE = QB.querySelector('i'), QW = QB.querySelector('b'), QK = QB.querySelector('small'), BAR = B.querySelector('.bar'), BU = BAR.firstChild, HB = B.querySelector('.h'), NOTE = B.querySelector('.note');
  const M4 = new T.Matrix4(), Qn = new T.Quaternion(), V = new T.Vector3(), SC = new T.Vector3();
  /* ── 아스팔트 길 ── */
  const RL = FIN + 120, asph = tex(T, 256, 256, (g, w, h) => { g.fillStyle = TH.road; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = Math.random(); g.fillStyle = v < .5 ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.07)'; g.fillRect(Math.random() * w, Math.random() * h, rnd(1, 3), rnd(1, 3)); } });
  asph.wrapS = asph.wrapT = T.RepeatWrapping; asph.repeat.set(3, RL / 8); add(new T.BoxGeometry(15, .1, RL), new T.MeshLambertMaterial({ map: asph }), 3.25, .05, -RL / 2 + 30, S, false).receiveShadow = true;
  const lineM = new T.MeshBasicMaterial({ color: '#f4f1e8' }), yelM = new T.MeshBasicMaterial({ color: '#f2c230' });
  for (const x of [-3.9, 10.4]) add(new T.BoxGeometry(.22, .02, RL), lineM, x, .11, -RL / 2 + 30, S, false);
  { const n = Math.ceil(RL / 8), dm = new T.InstancedMesh(new T.BoxGeometry(.22, .02, 3.4), yelM, n); for (let i = 0; i < n; i++) dm.setMatrixAt(i, M4.compose(V.set(3.25, .11, 30 - i * 8), Qn.identity(), SC.set(1, 1, 1))); S.add(dm); }
  for (const x of [-4.8, 11.3]) add(new T.BoxGeometry(1.6, .3, RL), '#b8b2a6', x, .15, -RL / 2 + 30, S, false);
  /* 길가: 건물 · 가로등(중국어는 등롱) · 나무 */
  { const nb = 70, win = tex(T, 128, 256, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { g.fillStyle = Math.random() < .35 ? '#ffe9a8' : '#8fb4d0'; g.fillRect(x * 32 + 7, y * 32 + 8, 18, 18); } });
    const bm = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshLambertMaterial({ map: win }), nb), C = new T.Color();
    for (let i = 0; i < nb; i++) { const side = i % 2 ? 1 : -1, w = rnd(7, 12), h = rnd(9, 26), x = side < 0 ? -rnd(13, 17) : rnd(19.5, 23.5), z = 30 - Math.floor(i / 2) * 14 - rnd(0, 4);
      bm.setMatrixAt(i, M4.compose(V.set(x, h / 2, z), Qn.identity(), SC.set(w, h, rnd(8, 11)))); bm.setColorAt(i, C.set(TH.blds[i % TH.blds.length])); }
    bm.castShadow = true; S.add(bm); }
  { const nL = Math.ceil(RL / 20), pole = new T.InstancedMesh(new T.CylinderGeometry(.1, .14, 5.4, 6), lam('#4a525c'), nL * 2), bulb = new T.InstancedMesh(new T.SphereGeometry(.32, 12, 8), new T.MeshBasicMaterial({ color: TH.lamp }), nL * 2); let n = 0;
    for (let i = 0; i < nL; i++) for (const x of [-5.3, 11.8]) { const z = 24 - i * 20; pole.setMatrixAt(n, M4.compose(V.set(x, 2.7, z), Qn.identity(), SC.set(1, 1, 1))); bulb.setMatrixAt(n++, M4.compose(V.set(x + (x < 0 ? .7 : -.7), 5.4, z), Qn.identity(), SC.set(1, TH.lantern ? 1.3 : 1, 1))); }
    pole.castShadow = true; S.add(pole, bulb);
    const nt = 90, tr = new T.InstancedMesh(new T.CylinderGeometry(.18, .24, 1, 6), lam('#7a5a3a'), nt), lf = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), lam(TH.leaf), nt);
    for (let i = 0; i < nt; i++) { const x = i % 2 ? rnd(12.6, 17.5) : -rnd(6.2, 11), z = 26 - i * (RL / nt), h = rnd(2.2, 3.4); tr.setMatrixAt(i, M4.compose(V.set(x, h / 2, z), Qn.identity(), SC.set(1, h, 1))); lf.setMatrixAt(i, M4.compose(V.set(x, h + .7, z), Qn.identity(), SC.set(1.3, 1.2, 1.3))); }
    tr.castShadow = lf.castShadow = true; S.add(tr, lf); }
  function arch(z, txt, col) { const g = new T.Group(); g.position.z = z; S.add(g); for (const x of [-4.2, 10.7]) add(new T.BoxGeometry(.7, 7.5, .7), col, x, 3.75, 0, g); add(new T.BoxGeometry(15.6, 1.4, .8), col, 3.25, 7.2, 0, g);
    const t = label(T, [[txt, 74, '#fff']], 560, 120, null, 1); t.position.set(3.25, 7.2, .5); g.add(t); }
  arch(8, TH.startTxt, TH.arch); arch(-FIN, '결승', TH.arch);
  const fans = []; for (let i = 0; i < 14; i++) { const c = chibi(randLook()), side = i % 2 ? 1 : -1; c.position.set(side < 0 ? -rnd(5.2, 6) : rnd(12, 12.8), .3, -rnd(10, FIN)); c.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2; c.scale.setScalar(1.1); S.add(c); fans.push(c); }
  /* ── 그림 벽 ── */
  const EMF = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif', INK = ZH ? '"PingFang SC","Noto Sans SC","Microsoft YaHei","Noto Sans CJK SC",system-ui,sans-serif' : 'system-ui,"Segoe UI",sans-serif';
  const brick = (g, w, h) => { g.fillStyle = '#c9c2b4'; g.fillRect(0, 0, w, h); const bw = 64, bh = 30; for (let y = 0; y * bh < h; y++) for (let x = -1; x * bw < w; x++) { g.fillStyle = ['#b5523e', '#a8473a', '#bf5d45', '#9e4235'][(x * 7 + y * 3 + 8) % 4]; g.fillRect(x * bw + (y % 2) * bw / 2 + 2, y * bh + 2, bw - 4, bh - 4); } };
  function wallTex(wd, m, reveal) { return tex(T, 512, 384, (g, w, h) => { brick(g, w, h); g.fillStyle = reveal ? (reveal === 'ok' ? '#e6f7ec' : '#fdeceb') : '#fffbf2'; g.beginPath(); g.roundRect(56, 26, w - 112, h - 52, 30); g.fill();
    g.textAlign = 'center'; g.textBaseline = 'middle'; const word = reveal || m.show === 'word';
    g.font = `${word ? 150 : 200}px ${EMF}`; g.fillText(wd.em, w / 2, word ? 120 : h / 2 + 6);
    if (word) { g.fillStyle = '#1d2a3a'; g.font = `800 ${ZH ? 70 : 60}px ${INK}`; g.fillText(wd.w, w / 2, 240, w - 140); g.fillStyle = '#6a5646'; g.font = `600 34px ${INK}`; g.fillText(ZH ? `${wd.py} · ${wd.ko}` : wd.ko, w / 2, 300, w - 140); } }); }
  const decal = wd => tex(T, 256, 256, (g, w, h) => { g.globalAlpha = .9; g.fillStyle = 'rgba(255,255,255,.82)'; g.beginPath(); g.arc(w / 2, h / 2, 118, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `150px ${EMF}`; g.fillText(wd.em, w / 2, h / 2 + 8); });
  const wallG = new T.BoxGeometry(5.2, 3.6, .5), botTex = tex(T, 256, 192, (g, w, h) => { brick(g, w, h); g.fillStyle = 'rgba(255,251,242,.9)'; g.beginPath(); g.arc(w / 2, h / 2, 50, 0, Math.PI * 2); g.fill(); g.fillStyle = '#1d2a3a'; g.font = '800 70px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🤖', w / 2, h / 2 + 4); });
  const brickM = lam('#b5523e'), botM = new T.MeshLambertMaterial({ map: botTex }), wallsG = new T.Group(); S.add(wallsG); let WL = [];
  function build(words, m) { for (const w of WL) { w.front.map.dispose(); w.dc.material.map.dispose(); w.front.dispose(); w.dc.material.dispose(); } while (wallsG.children.length) wallsG.remove(wallsG.children[0]);
    WL = words.map((wd, i) => { const z = -(Z0 + i * GAP), front = new T.MeshLambertMaterial({ map: wallTex(wd, m) }), mw = new T.Mesh(wallG, [brickM, brickM, brickM, brickM, front, brickM]); mw.position.set(LANE[0], 1.8, z); mw.castShadow = true; wallsG.add(mw);
      const bw = new T.Mesh(wallG, [brickM, brickM, brickM, brickM, botM, brickM]); bw.position.set(LANE[1], 1.8, z); bw.castShadow = true; wallsG.add(bw);
      const dc = new T.Mesh(new T.PlaneGeometry(4.4, 4.4), new T.MeshBasicMaterial({ map: decal(wd), transparent: true, depthWrite: false })); dc.rotation.x = -Math.PI / 2; dc.position.set(LANE[0], .12, z + 12); wallsG.add(dc);
      return { wd, z, mw, bw, dc, st: 'up', fall: 0, bfall: 0, front }; }); }
  function reveal(wl, how) { const t = wallTex(wl.wd, MODES()[mi], how); wl.front.map.dispose(); wl.front.map = t; wl.front.needsUpdate = true; }
  /* 부서지는 조각 */
  const bits = []; for (let i = 0; i < 60; i++) { const m = new T.Mesh(new T.BoxGeometry(.42, .22, .22), new T.MeshLambertMaterial({ color: '#b5523e', transparent: true })); m.visible = false; S.add(m); bits.push({ m, v: new T.Vector3(), life: 0 }); }
  function burst(x, y, z, cols, n = 60) { let k = 0; for (const b of bits) { if (k++ >= n) break; b.life = rnd(.8, 1.4); b.m.visible = true; b.m.position.set(x + rnd(-2.4, 2.4), y + rnd(-1.6, 1.6), z); b.m.material.color.set(cols[Math.floor(Math.random() * cols.length)]); b.m.material.opacity = 1; b.v.set(rnd(-4, 4), rnd(2, 7), rnd(-6, -1)); } }
  /* ── 달리는 둘 ── */
  const me = chibi(look()), bot = chibi(cfg.robot || { skin: '#a9b8c8', hair: '#4a5a6a', hairStyle: 'cap', capColor: '#2f8ae0', robe: '#2f8ae0', pants: '#3a4658', glasses: 1 }); me.rotation.y = bot.rotation.y = Math.PI; me.scale.setScalar(1.2); bot.scale.setScalar(1.2); S.add(me, bot);
  const bl = label(T, [['로봇 러너', 40, '#1d2a3a']], 280, 70, 'rgba(255,251,242,.92)', .55); bl.position.set(0, 3.2, 0); bot.add(bl);
  /* ── 상태 ── */
  const MODES = () => cfg.modes; let mode = 'idle', st = null, mi = 0, stopIntro = null, auto = null, micOn = false, selfCheck = false;
  const mic = makeMic(cfg.lang, (alts, fin) => heard(alts, fin), (s, why) => { micOn = s === 'on'; if (s === 'deny') { selfCheck = true; padUI(); if (st) showH('gd', '마이크가 막혀 있어요 — 주소창 왼쪽 자물쇠에서 마이크를 허용하거나 [✔ 말했어요]로 해요', 4200); } micUI(); });
  const micUI = () => H.set('d', selfCheck ? '✔ 스스로 확인' : mode === 'speak' ? (micOn ? '🎤 듣는 중' : '🎤 준비 중') : '🎤');
  const showH = (k, t, ms = 1600) => { HB.className = 'h ' + k; HB.textContent = t; HB.hidden = false; if (st) st.hT = ms / 1000; };
  const ui = () => { H.set('a', `🧱 ${st.idx}/${NN}`); H.set('b', `⭐ ${st.score}`); H.set('c', `🔥 ${st.combo}`); micUI(); };
  const pickWords = () => { let a = []; while (a.length < NN) a = a.concat(shuffle(cfg.words)); return a.slice(0, NN); };
  function padUI() { H.clearPad();
    H.btn('l', '🔊<br>듣기', 'say', { tap: () => listen() }); H.btn('l', '⏭<br>넘기기', 'skip', { tap: () => fail('넘겼어요') });
    if (selfCheck || !mic.ok) H.btn('r', '✔<br>말했어요', 'self', { big: true, tap: () => selfOk() });
    else { const b = H.btn('r', '🎤<br>다시 듣기', 'mic', { big: true, tap: () => { if (mode === 'speak') { mic.off(); setTimeout(() => mic.on(), 120); showH('gd', '다시 들을게요 — 또박또박 말해요', 1400); } } }); b.classList.add('mic'); } }
  const showStart = () => { mode = 'idle'; B.hidden = true; mic.off(); const R = rec.get(cfg.id);
    H.start({ sub: cfg.sub + (mic.ok ? '' : '<br><b style="color:#c4453a">이 브라우저는 음성 인식이 안 돼요 — 크롬 · 엣지 · 사파리로 열면 말로 해요. 지금은 [✔ 말했어요](스스로 확인)로 해요.</b>'),
      rec: MODES().map((m, i) => R['m' + i] ? `${m.short} 최고 ${R['m' + i]}점` : '').filter(Boolean).join(' · '),
      how: cfg.how, modes: MODES().map((m, i) => ({ name: m.name + (R['m' + i] ? ` · 내 최고 ${R['m' + i]}점` : ''), tip: m.tip, go: () => begin(i) })), intro: cb => intro(cb) }); };
  function intro(cb) { mode = 'intro'; mi = 0; build(pickWords(), MODES()[0]); me.position.set(0, 0, 0); bot.position.set(LANE[1], 0, 0); stopIntro = flyover(T, cam, H, [
    { from: [18, 10, 14], to: [-2, 6, -6], look: [3, 2, -40], t: 2.8, cap: cfg.cap[0] },
    { from: [-3, 3, -14], to: [2, 3.2, -18], look: [0, 1.8, -26], t: 3, cap: cfg.cap[1] },
    { from: [7, 5, 6], to: [3, 4, -2], look: [3, 1.5, -24], t: 2.6, cap: cfg.cap[2] }], () => { stopIntro = null; cb(); }); }
  function begin(i) { mi = i; const m = MODES()[i]; build(pickWords(), m); selfCheck = selfCheck || !mic.ok; padUI(); window.speechSynthesis && speechSynthesis.getVoices();
    /* 로봇: 벽마다 머무는 시간을 미리 정한다(못 풀면 제한 시간을 다 쓴다) */
    const rw = WL.map(() => { const ok = Math.random() < m.p; return { ok, wait: ok ? rnd(1.6, m.sec * .7) : m.sec + 1.2 }; });
    st = { t: 0, z: 0, idx: 0, score: 0, combo: 0, best: 0, ok: 0, miss: 0, wrong: [], hT: 0, left: 0, rw, rz: 0, rIdx: 0, rWait: 0, rT: null, meT: null, said: 0, heard: '', listened: 0 };
    me.position.set(LANE[0], 0, 0); bot.position.set(LANE[1], 0, 0); B.hidden = false; QB.hidden = true; BAR.hidden = true; HB.hidden = true; NOTE.textContent = cfg.note; mode = 'ready'; cam.position.set(4, 5, 10);
    ui(); H.count(() => { mode = 'run'; }); }
  function arrive() { const wl = WL[st.idx], m = MODES()[mi]; mode = 'speak'; st.left = m.sec; st.heard = ''; st.listened = 0; HB.hidden = true;
    QB.hidden = false; BAR.hidden = false; QE.textContent = wl.wd.em; QW.textContent = m.show === 'word' ? wl.wd.w : '?'; QK.textContent = m.show === 'word' ? (ZH ? `${wl.wd.py} · ${wl.wd.ko}` : wl.wd.ko) : (ZH ? `뜻: ${wl.wd.ko} — 중국어로 말해요` : '영어로 말해요');
    if (auto) return;
    if (m.auto) listen(true); else if (!selfCheck) mic.on(); micUI(); }
  /* 본보기 소리: 소리가 나는 동안 마이크를 쉬고 시간도 멈춘다 */
  function listen(first) { if (mode !== 'speak' || !st) return; const wl = WL[st.idx]; if (!first) st.listened++; st.saying = true; mic.hold(); micUI();
    const ok = say(cfg.lang, wl.wd.say || wl.wd.w, MODES()[mi].strict ? .95 : .85, () => { st && (st.saying = false); if (mode === 'speak' && !selfCheck) { mic.free(); mic.on(); } micUI(); });
    if (!ok) showH('gd', '이 브라우저는 본보기 소리를 못 내요', 1500); }
  function heard(alts, fin) { if (mode !== 'speak' || !st || st.saying) return; const wl = WL[st.idx], m = MODES()[mi];
    const j = judge(cfg.lang, wl.wd, alts, m.strict && fin, m.conf); st.heard = j.heard;
    if (j.ok && (fin || !m.strict)) return pass(j);
    if (m.strict && !fin && hit(cfg.lang, wl.wd, alts[0].t)) { showH('gd', `들린 말: «${j.heard.trim()}» …`, 900); return; }
    showH(fin ? 'no' : 'gd', fin ? (j.low ? `«${j.heard.trim()}» — 알아는 들었는데 아직 원어민만큼 또렷하지 않아요 (${Math.round(j.conf * 100)}%) · 다시!` : `들린 말: «${j.heard.trim() || '…'}» — 다시 말해요`) : `들린 말: «${j.heard.trim()}» …`, fin ? 2200 : 900); }
  function pass(j) { const wl = WL[st.idx], m = MODES()[mi]; mic.off(); mode = 'run'; wl.st = 'broken'; wl.mw.visible = false; reveal(wl, 'ok'); burst(LANE[0], 1.8, wl.z, ['#b5523e', '#a8473a', '#fffbf2', TH.arch]);
    st.ok++; st.combo++; st.best = Math.max(st.best, st.combo); const fast = st.left > m.sec * .5; st.score += 100 + Math.round(st.left * 10) + Math.min(10, st.combo) * 10 + (st.listened ? 0 : 20);
    showH('ok', j ? `✔ «${(j.heard || wl.wd.w).trim()}»${j.conf ? ` · 알아들은 정도 ${Math.round(j.conf * 100)}%` : ''}${fast ? ' · 빨라요!' : ''}` : `✔ ${wl.wd.w} (스스로 확인)`, 1800); if (st.combo % 3 === 0) fans.forEach((f, i) => i % 2 === st.combo % 2 && ctx.actChibi(f, 'wave', 1.4));
    next(); }
  function selfOk() { if (mode !== 'speak' || !st) return; pass(null); }
  function fail(why) { if (mode !== 'speak' || !st) return; const wl = WL[st.idx]; mic.off(); mode = 'show'; st.miss++; st.combo = 0; st.wrong.push([wl.wd, st.heard]); reveal(wl, 'no');
    QW.textContent = wl.wd.w; QK.textContent = ZH ? `${wl.wd.py} · ${wl.wd.ko}` : wl.wd.ko; showH('no', `${why} — 정답은 «${wl.wd.w}»${ZH ? ` (${wl.wd.py})` : ''} · 들어 봐요`, 2600);
    st.saying = true; say(cfg.lang, wl.wd.say || wl.wd.w, .85, () => { if (st) st.saying = false; }); st.showT = 2.2; ui(); }
  function next() { st.idx++; QB.hidden = true; BAR.hidden = true; ui(); }
  function end() { mode = 'over'; mic.off(); B.hidden = true; H.clearPad(); const rT = st.rT ?? st.rDone, win = st.meT <= rT, acc = Math.round(st.ok / NN * 100), stars = acc >= 90 ? 3 : acc >= 70 ? 2 : acc >= 40 ? 1 : 0;
    if (win) fans.forEach(f => ctx.actChibi(f, 'wave', 3)); const R = rec.get(cfg.id), k = 'm' + mi, old = R[k], best = !selfCheck && st.score > (old || 0); if (best) { R[k] = st.score; rec.set(cfg.id, R); }
    const wr = [...new Map(st.wrong.map(w => [w[0].w, w])).values()];
    H.end({ head: win ? '🏆 로봇 러너보다 먼저 결승!' : '🤖 로봇 러너가 먼저 왔어요', lines: [`통과 ${st.ok}/${NN} · ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} · 점수 ${st.score}`, `내 기록 ${st.meT.toFixed(1)}초 · 로봇 ${rT.toFixed(1)}초 · 최고 연속 ${st.best}`,
      selfCheck ? '스스로 확인으로 해서 기록은 남기지 않았어요' : best ? '🎉 내 최고 점수! (이 기기에만)' : old ? `내 최고 ${old}점` : ''].filter(Boolean),
      learn: [...(wr.length ? ['다시 말해 볼 낱말: ' + wr.map(([w, h]) => `<b>${esc(w.w)}</b>${ZH ? ` ${esc(w.py)}` : ''}(${esc(w.ko)})${h && h.trim() ? ` — 들린 말 «${esc(h.trim())}»` : ''}${w.tip ? ` · ${esc(w.tip)}` : ''}`).join('<br>')] : ['모든 벽을 말로 열었어요!']), ...cfg.learn],
      again: () => begin(mi), modes: showStart }); }
  /* ── 매 틀 ── */
  function sim(dt) { const m = MODES()[mi]; st.t += dt;
    if (mode === 'run') { const wl = WL[st.idx], stopZ = wl ? wl.z + STOP : -FIN - 4; st.z = Math.max(stopZ, st.z - VEL * dt); if (wl && st.z <= stopZ + 1e-6) arrive(); if (!wl && st.z <= -FIN - 4 + 1e-6 && st.meT == null) st.meT = st.t; }
    else if (mode === 'speak') { if (!st.saying) st.left -= dt; BU.style.transform = `scaleX(${Math.max(0, st.left / m.sec)})`; if (auto && st.left < m.sec - auto.after) { const wl = WL[st.idx]; heard([{ t: auto.right ? wl.wd.w : auto.wrongTxt || 'banana', c: .9 }], true); } if (mode === 'speak' && st.left <= 0) fail('시간이 다 됐어요'); }
    else if (mode === 'show') { st.showT -= dt; if (st.showT <= 0) { WL[st.idx].st = 'sink'; mode = 'run'; next(); } }
    /* 로봇 */
    if (st.rDone == null) { const rwl = WL[st.rIdx]; if (st.rWait > 0) { st.rWait -= dt; if (st.rWait <= 0) { const r = st.rw[st.rIdx]; rwl.bst = r.ok ? 'broken' : 'sink'; if (r.ok) { rwl.bw.visible = false; burst(LANE[1], 1.8, rwl.z, ['#b5523e', '#8fb4d0'], 24); } st.rIdx++; } }
      else { const stopZ = rwl ? rwl.z + STOP : -FIN - 4; st.rz = Math.max(stopZ, st.rz - VEL * dt); if (rwl && st.rz <= stopZ + 1e-6) st.rWait = st.rw[st.rIdx].wait; if (!rwl && st.rz <= -FIN - 4 + 1e-6) st.rDone = st.t; } }
    if (st.hT > 0) { st.hT -= dt; if (st.hT <= 0) HB.hidden = true; }
    if (st.meT != null && (st.rDone != null || st.t > st.meT + .1)) { if (st.rDone == null) st.rT = st.t + (st.rz - (-FIN - 4)) / VEL + st.rw.slice(st.rIdx).reduce((a, r) => a + r.wait, 0) + Math.max(0, st.rWait); end(); } }
  const CV = new T.Vector3(), LK = new T.Vector3();
  const G = {
    S, cam, H,
    enter() { H.show(true); selfCheck = !mic.ok; padUI(); H.onKey = (k, e) => { if (e.repeat) return; if (k === 's') listen(); if (k === 'n') fail('넘겼어요'); if (k === 'enter' && (selfCheck || !mic.ok)) selfOk(); };
      auto = null; st = null; mi = 0; build(pickWords(), MODES()[0]); me.position.set(0, 0, 0); bot.position.set(LANE[1], 0, 0); cam.position.set(18, 10, 14); cam.lookAt(3, 2, -40); showStart(); },
    exit() { if (stopIntro) stopIntro(); mic.off(); try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) {} H.hideCards(); H.show(false); H.onKey = null; B.hidden = true; mode = 'idle'; },
    tick(dt) { fans.forEach(f => animChibi(f, dt, 0, false));
      for (const b of bits) if (b.life > 0) { b.life -= dt; b.v.y -= 12 * dt; b.m.position.addScaledVector(b.v, dt); b.m.rotation.x += dt * 7; b.m.material.opacity = Math.max(0, Math.min(1, b.life * 2)); if (b.life <= 0) b.m.visible = false; }
      for (const w of WL) { if (w.st === 'sink' && w.fall < 1) { w.fall = Math.min(1, w.fall + dt * 1.6); w.mw.position.y = 1.8 - w.fall * 3.7; }
        if (w.bst === 'sink' && w.bfall < 1) { w.bfall = Math.min(1, w.bfall + dt * 1.6); w.bw.position.y = 1.8 - w.bfall * 3.7; } }
      if (!st || mode === 'intro' || mode === 'idle') { animChibi(me, dt, 0); animChibi(bot, dt, 0); return; }
      if (mode !== 'ready' && mode !== 'over') { const n = auto ? 4 : 1; for (let i = 0; i < n && mode !== 'over'; i++) sim(dt); }
      me.position.set(LANE[0], 0, st.z); bot.position.set(LANE[1], 0, st.rz); animChibi(me, dt, mode === 'run' ? 1.5 : 0, false); animChibi(bot, dt, st.rWait > 0 || st.rDone != null ? 0 : mode === 'ready' ? 0 : 1.5, false);
      const nar = cam.aspect < 1; if (cam.fov !== (nar ? 72 : 56)) { cam.fov = nar ? 72 : 56; cam.updateProjectionMatrix(); }
      const sp = mode === 'speak' || mode === 'show'; CV.set(nar ? 3.6 : (sp ? 2.6 : 6.5), sp ? 3.4 : (nar ? 9 : 6.5), st.z + (sp ? 5.2 : nar ? 13 : 10)); cam.position.lerp(CV, Math.min(1, dt * 5)); LK.set(sp ? .4 : 2, sp ? 2 : .8, st.z - (sp ? 7 : 10)); cam.lookAt(LK); W.follow(me.position); },
    /* 점검용: auto = { right: 맞게 말하기, after: 몇 초 뒤 } */
    test: { st: () => st, mode: () => mode, auto: a => { auto = a; }, begin, heard, walls: () => WL, judge: (w, alts, strict) => judge(cfg.lang, w, alts, strict, MODES()[2].conf), self: () => selfCheck },
  };
  return G;
}
