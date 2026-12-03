/* 과목관 3D 게임 공통 틀 — 체험관 안에서 따로 꾸민 무대(장면)로 들어가 내 캐릭터로 하는 게임.
   - 무대: 하늘 · 빛 · 안개 · 땅 (게임마다 색을 다르게) · 글씨 팻말 · 화살표(힘 · 방향)
   - 화면: 위 상태 막대 · 가운데 알림 · 시작 카드(소개 · 하는 법 · 모드 고르기 · 내 기록) · 끝 카드(결과 · 배운 것) · 3 · 2 · 1 출발
   - 조작: 키보드 + 휴대폰 단추(누르고 있기) + 왼쪽 막대(필요한 게임만)
   - 기록은 이 브라우저(localStorage)에만. 서버에 보내지 않는다. */
let cssOn = false;
const CSS = `#g3{position:fixed;inset:0;z-index:6;pointer-events:none;font-size:14px;color:#1d2a3a}#g3 [hidden]{display:none!important}#g3 button{pointer-events:auto}
#g3 .gtop{position:absolute;left:50%;transform:translateX(-50%);top:max(8px,env(safe-area-inset-top));display:flex;gap:6px;flex-wrap:wrap;justify-content:center;align-items:center;max-width:calc(100% - 12px);pointer-events:auto}
#g3 .gtop b.t{background:rgba(255,251,242,.95);border-radius:12px;padding:6px 10px}#g3 .gtop span{background:rgba(20,30,50,.72);color:#fff;border-radius:12px;padding:6px 10px;font-weight:700;white-space:nowrap}
#g3 .msg{position:absolute;left:50%;top:18%;transform:translateX(-50%);background:rgba(255,251,242,.95);border-radius:14px;padding:8px 14px;font-weight:800;font-size:16px;box-shadow:0 6px 18px rgba(0,0,0,.18);max-width:calc(100% - 24px);text-align:center}
#g3 .side{position:absolute;left:10px;top:60px;background:rgba(255,251,242,.92);border-radius:12px;padding:8px 10px;font-size:13px;line-height:1.5;max-width:min(300px,48vw);pointer-events:none}
#g3 .count{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);font-size:110px;font-weight:900;color:#fff;text-shadow:0 6px 0 rgba(0,0,0,.25),0 0 30px rgba(0,0,0,.25)}
#g3 .pad{position:absolute;left:0;right:0;bottom:16px;display:flex;justify-content:space-between;align-items:flex-end;padding:0 14px;gap:10px}#g3 .pad>div{display:flex;gap:10px;align-items:flex-end}
#g3 .pad button{min-width:76px;height:76px;border-radius:38px;font-size:16px;font-weight:800;box-shadow:0 6px 16px rgba(0,0,0,.25);user-select:none;-webkit-user-select:none;touch-action:none}#g3 .pad button.on{transform:translateY(3px);filter:brightness(.92)}
#g3 .pad button.big{min-width:96px;height:96px;border-radius:48px;background:#2f8ae0;color:#fff}
#g3 .gcard{position:absolute;inset:0;background:rgba(15,25,40,.5);display:grid;place-items:center;padding:14px;pointer-events:auto}#g3 .gcard>div{background:#fffbf2;border-radius:22px;padding:18px;width:min(500px,100%);max-height:calc(100% - 20px);overflow:auto;display:grid;gap:10px;text-align:center;box-shadow:0 16px 50px rgba(0,0,0,.35)}
#g3 .gcard h2{margin:0;font-size:26px}#g3 .gcard .sub{color:#6a5646;margin:-4px 0 0}#g3 .gcard ol,#g3 .gcard ul{text-align:left;margin:0;padding-left:22px;line-height:1.55}#g3 .gcard .modes{display:grid;gap:8px}#g3 .gcard .modes button{min-height:56px;font-size:16px;text-align:left;padding:8px 14px;background:#fff;color:#1d2a3a;border:2px solid #ead9bd;white-space:normal}#g3 .gcard .modes button:hover,#g3 .gcard .modes button:focus-visible{border-color:#2f8ae0}#g3 .gcard .modes button small{display:block;font-weight:500;color:#6a5646;font-size:12.5px}
#g3 .gcard .row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}#g3 .gcard .row button{min-height:48px;min-width:110px;font-size:16px}#g3 button.soft{background:#f1e4cc;color:#2a1a12}#g3 .gcard .rec{color:#6a5646;font-size:13px}`;
export function hud({ title, exit }) {
  if (!cssOn) { const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); cssOn = true; }
  const root = document.createElement('div'); root.id = 'g3'; root.hidden = true; root.setAttribute('role', 'region'); root.setAttribute('aria-label', title);
  root.innerHTML = `<div class="gtop"><b class="t"></b><span data-k="a" hidden></span><span data-k="b" hidden></span><span data-k="c" hidden></span><span data-k="d" hidden></span><button class="soft" data-x>나가기</button></div>
<div class="side" hidden aria-live="polite"></div><div class="msg" hidden role="status"></div><div class="count" hidden></div><div class="pad"><div class="l"></div><div class="r"></div></div>
<div class="gcard" data-c="s" hidden><div></div></div><div class="gcard" data-c="e" hidden><div></div></div>`;
  document.body.appendChild(root); const q = s => root.querySelector(s); q('.t').textContent = title; q('[data-x]').onclick = exit;
  let mt = 0; const H = {
    root, show(on) { root.hidden = !on; },
    set(k, txt) { const e = q(`[data-k=${k}]`); e.hidden = txt == null || txt === ''; e.textContent = txt ?? ''; },
    side(html) { const e = q('.side'); e.hidden = !html; e.innerHTML = html || ''; },
    msg(t, ms = 1800) { const e = q('.msg'); e.textContent = t; e.hidden = !t; clearTimeout(mt); if (t && ms) mt = setTimeout(() => e.hidden = true, ms); },
    count(cb, n = 3) { const e = q('.count'); e.hidden = false; let k = n; const f = () => { if (k > 0) { e.textContent = k--; setTimeout(f, 700); } else { e.textContent = '출발!'; setTimeout(() => { e.hidden = true; }, 600); cb(); } }; f(); },
    /* 누르고 있는 단추(키보드 키와 같은 이름) */
    btn(side, label, key, opt = {}) { const b = document.createElement('button'); b.innerHTML = label; if (opt.big) b.className = 'big'; else b.className = 'soft'; q('.pad .' + side).appendChild(b);
      const on = e => { e.preventDefault(); b.classList.add('on'); H.keys.add(key); opt.tap && opt.tap(); }, off = () => { b.classList.remove('on'); H.keys.delete(key); };
      b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off); return b; },
    clearPad() { q('.pad .l').innerHTML = q('.pad .r').innerHTML = ''; },
    keys: new Set(),
    start({ sub, how, modes, rec, intro }) { const c = q('[data-c=s]'), d = c.firstChild; d.innerHTML = `<h2>${title}</h2><p class="sub">${sub}</p><ol>${how.map(h => `<li>${h}</li>`).join('')}</ol><div class="modes"></div><p class="rec">${rec || ''}</p><div class="row"><button class="soft" data-i>🎬 소개 다시 보기</button><button class="soft" data-q>나가기</button></div>`;
      for (const m of modes) { const b = document.createElement('button'); b.innerHTML = `${m.name}<small>${m.tip}</small>`; b.onclick = () => { c.hidden = true; m.go(); }; d.querySelector('.modes').appendChild(b); }
      d.querySelector('[data-q]').onclick = exit; const ib = d.querySelector('[data-i]'); ib.hidden = !intro; ib.onclick = () => { c.hidden = true; intro(() => { c.hidden = false; }); }; c.hidden = false; setTimeout(() => d.querySelector('.modes button')?.focus(), 50); },
    end({ head, lines, learn, again, modes }) { const c = q('[data-c=e]'), d = c.firstChild; d.innerHTML = `<h2>${head}</h2>${lines.map(l => `<p>${l}</p>`).join('')}${learn ? `<ul>${learn.map(l => `<li>${l}</li>`).join('')}</ul>` : ''}<div class="row"><button data-a>다시 하기</button><button class="soft" data-m>모드 고르기</button><button class="soft" data-q>나가기</button></div>`;
      d.querySelector('[data-a]').onclick = () => { c.hidden = true; again(); }; d.querySelector('[data-m]').onclick = () => { c.hidden = true; modes(); }; d.querySelector('[data-q]').onclick = exit; c.hidden = false; setTimeout(() => d.querySelector('[data-a]').focus(), 50); },
    hideCards() { root.querySelectorAll('.gcard').forEach(c => c.hidden = true); },
  };
  const kd = e => { if (root.hidden || ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return; const k = e.code === 'Space' ? 'space' : e.key.toLowerCase(); H.keys.add(k); if (H.onKey) H.onKey(k, e); if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'space'].includes(k)) e.preventDefault(); if (k === 'escape') exit(); };
  const ku = e => { const k = e.code === 'Space' ? 'space' : e.key.toLowerCase(); H.keys.delete(k); };
  addEventListener('keydown', kd, true); addEventListener('keyup', ku, true); addEventListener('blur', () => H.keys.clear());
  return H;
}
/* 무대: 하늘 그라데이션 · 빛 · 안개 · 땅 */
export function stage(T, { sky = ['#7fb0e6', '#eef4fa'], ground = '#e8eef4', fog = [60, 220], sun = 2 } = {}) {
  const S = new T.Scene(), cam = new T.PerspectiveCamera(55, innerWidth / innerHeight, .1, 900); S.fog = new T.Fog(sky[1], fog[0], fog[1]); S.background = new T.Color(sky[1]);
  S.add(new T.HemisphereLight(0xffffff, 0x8a9aa8, 1.5)); const L = new T.DirectionalLight(0xfff6e8, sun); L.position.set(30, 60, 20); L.castShadow = true; L.shadow.mapSize.set(2048, 2048);
  const C = L.shadow.camera; C.left = C.bottom = -40; C.right = C.top = 40; C.far = 160; L.shadow.bias = -.0006; S.add(L, L.target);
  S.add(new T.Mesh(new T.SphereGeometry(800, 24, 12), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color(sky[0]) }, b: { value: new T.Color(sky[1]) } },
    vertexShader: 'varying float v; void main(){ v = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: 'uniform vec3 a; uniform vec3 b; varying float v; void main(){ gl_FragColor = vec4(mix(b, a, clamp(pow(max(v,0.)*1.5,.7),0.,1.)),1.); }' })));
  const LM = new Map(), lam = (c, o) => { const k = c + JSON.stringify(o || {}); if (!LM.has(k)) LM.set(k, new T.MeshLambertMaterial(Object.assign({ color: c }, o))); return LM.get(k); };
  const add = (geo, mat, x = 0, y = 0, z = 0, par = S, sh = true) => { const m = new T.Mesh(geo, typeof mat === 'string' ? lam(mat) : mat); m.position.set(x, y, z); if (sh) { m.castShadow = true; m.receiveShadow = true; } par.add(m); return m; };
  if (ground) { const gr = add(new T.PlaneGeometry(1200, 1200), ground, 0, 0, 0, S, false); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; }
  /* 해가 따라다님(그림자 범위) */
  const follow = p => { L.position.set(p.x + 30, 60, p.z + 20); L.target.position.set(p.x, 0, p.z); };
  return { S, cam, L, lam, add, follow };
}
export function tex(T, w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
/* 글씨 팻말(스프라이트). lines = [[글, 크기, 색], …] */
export function label(T, lines, w = 512, h = 140, bg = 'rgba(255,251,242,.95)', scale = 1) {
  const t = tex(T, w, h, g => { if (bg) { g.fillStyle = bg; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 26); g.fill(); } g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach(([s, size, col], i) => { g.font = `800 ${size}px system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif`; g.fillStyle = col || '#1d2a3a'; g.fillText(s, w / 2, h / (lines.length + 1) * (i + 1)); }); });
  const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(w / 100 * scale, h / 100 * scale, 1); s.renderOrder = 3; return s; }
/* 3D 화살표(힘): 길이 len(m)만큼, 방향 dir(Vector3, 단위) — set 으로 매 틀 바꾼다 */
export function arrow3(T, col) { const g = new T.Group(), m = new T.MeshBasicMaterial({ color: col, depthTest: false, transparent: true }), sh = new T.Mesh(new T.CylinderGeometry(.06, .06, 1, 8), m), hd = new T.Mesh(new T.ConeGeometry(.17, .38, 12), m);
  sh.renderOrder = hd.renderOrder = 4; g.add(sh, hd); const Y = new T.Vector3(0, 1, 0), Q = new T.Quaternion();
  g.set = (len, dir) => { const L = Math.abs(len); g.visible = L > .04; if (!g.visible) return; const d = dir.clone().multiplyScalar(Math.sign(len) || 1); Q.setFromUnitVectors(Y, d.normalize()); g.quaternion.copy(Q); sh.scale.y = Math.max(.01, L - .3); sh.position.y = (L - .3) / 2; hd.position.y = L - .19; };
  return g; }
/* 기록(이 브라우저에만) */
export const rec = { get: k => { try { return JSON.parse(localStorage.getItem('park-g3-' + k)) || {}; } catch (e) { return {}; } }, set: (k, v) => { try { localStorage.setItem('park-g3-' + k, JSON.stringify(v)); } catch (e) {} } };
/* 소개 영상처럼: 카메라가 정해진 길을 따라 날며 자막을 보여 준다. shots = [{from:[x,y,z], to:[x,y,z], look:[x,y,z], t:초, cap:'자막'}] */
export function flyover(T, cam, H, shots, done) { let i = 0, t = 0, last = performance.now(), stop = false; const A = new T.Vector3(), B = new T.Vector3(), Lk = new T.Vector3();
  const f = now => { if (stop) return; const dt = Math.min(.05, (now - last) / 1000); last = now; const s = shots[i]; t += dt; const k = Math.min(1, t / s.t), e = k * k * (3 - 2 * k);
    A.fromArray(s.from); B.fromArray(s.to); cam.position.copy(A.lerp(B, e)); cam.lookAt(Lk.fromArray(s.look)); if (t === dt) H.msg('🎬 ' + s.cap, 0);
    if (k >= 1) { i++; t = 0; if (i >= shots.length) { H.msg(''); return done(); } } requestAnimationFrame(f); };
  requestAnimationFrame(f); return () => { stop = true; H.msg(''); }; }
