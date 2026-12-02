/* 사람 캐릭터 그리기 (2026-11-03) — 직접 그린 SVG(저작권 걱정 없음). history 저장소 assets/figure.js 의 그림체(굵은 외곽선, 왼쪽 위 빛,
   눈빛 두 개, 눈썹·볼터치·표정, 엄지 있는 손, 신발)를 그대로 쓰고 옷·모자·소품을 과학 단원의 오늘날 인물로 바꿨다.
   선생님 지시(11-03): 마스코트만이 아니라 '캐릭터식 인물형'도, 최대한 다양하게(피부·머리·옷·직업).
   Person.svg(o) → SVG 문자열 (정면 2.2등신)
     o = {size, face: smile·happy·wow·worry·wink·focus, pose: stand·wave·point·cheer·hold, skin, hair,
          hairStyle: short·bun·pony·long·bob·curly·spiky, hat: none·hardhat·straw·chef·cap·fedora·beanie·band·space, hatColor, ribbon,
          eyes: none·goggles·glasses, outfit: lab(흰 가운)·apron(앞치마)·overall(멜빵 작업복)·trench(트렌치코트)·vest(형광 조끼)·uniform(교복)·tee(티셔츠)·space(우주복),
          shirt, color(옷 주 색), pants, shoes, tie, logo, beard: none·mustache,
          prop: none·flask·clipboard·magnifier·wrench·camera·can(물뿌리개)·cup·tablet, liquid}
   Person.img(svg) → 캔버스에 그릴 Image(같은 글이면 캐시) */
(function(){
  const hex = c => { c = c.replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); };
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  let uid = 0;
  const INK = '#2a1a12';

  function grad(id, c){ return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${mix(c, '#ffffff', .32)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, '#1a0f08', .3)}"/></linearGradient>`; }
  function rgrad(id, c){ return `<radialGradient id="${id}" cx=".38" cy=".32" r=".78"><stop offset="0" stop-color="${mix(c, '#ffffff', .28)}"/><stop offset=".6" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, '#5a2a18', .22)}"/></radialGradient>`; }

  /* ---------- 얼굴 ---------- */
  function face(f, cx, cy, ink){
    const E = [cx - 23, cx + 23], ey = cy + 4;
    let eyes = E.map((x, i) => {
      if (f === 'wink' && i === 1) return `<path d="M${x - 9} ${ey + 1}q9-9 18 0" fill="none" stroke="${ink}" stroke-width="4.5" stroke-linecap="round"/>`;
      if (f === 'happy') return `<path d="M${x - 9} ${ey + 3}q9-11 18 0" fill="none" stroke="${ink}" stroke-width="4.8" stroke-linecap="round"/>`;
      const rx = f === 'wow' ? 10.5 : 9, ry = f === 'wow' ? 13.5 : f === 'focus' ? 9.5 : 12.5;
      return `<g class="f-eye" style="transform-origin:${x}px ${ey}px"><ellipse cx="${x}" cy="${ey}" rx="${rx}" ry="${ry}" fill="#2b1a10"/><ellipse cx="${x}" cy="${ey + 5}" rx="${rx * .68}" ry="${ry * .42}" fill="#6b4630" opacity=".6"/><circle cx="${x + 3.4}" cy="${ey - 5}" r="4.2" fill="#fff"/><circle cx="${x - 3.4}" cy="${ey + 5}" r="1.9" fill="#fff"/></g>`;
    }).join('');
    const up = f === 'wow' ? -5 : 0, tilt = f === 'worry' ? 1 : f === 'focus' ? -1 : 0;
    const brows = E.map((x, i) => { const t = tilt * (i ? -4 : 4); return `<path d="M${x - 10} ${ey - 19 + up + t}q10-5 20 ${-t * 2}" fill="none" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>`; }).join('');
    const m = cy + 27;
    const mouth = f === 'happy' || f === 'wave' ? `<path d="M${cx - 11} ${m - 3}q11 17 22 0z" fill="#8a3326" stroke="${ink}" stroke-width="3.4" stroke-linejoin="round"/><path d="M${cx - 5} ${m + 4}q5-4 10 0q-5 4-10 0z" fill="#ff8a8a"/>`
      : f === 'wow' ? `<ellipse cx="${cx}" cy="${m}" rx="6" ry="7.5" fill="#8a3326" stroke="${ink}" stroke-width="3.4"/>`
      : f === 'worry' ? `<path d="M${cx - 9} ${m + 3}q9-7 18 0" fill="none" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>`
      : f === 'focus' ? `<path d="M${cx - 8} ${m}h16" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>`
      : `<path d="M${cx - 10} ${m - 3}q10 11 20 0" fill="none" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>`;
    const nose = `<path d="M${cx - 2} ${cy + 15}q3 3 6 0" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round" opacity=".55"/>`;
    const blush = `<ellipse cx="${E[0] - 6}" cy="${ey + 17}" rx="9" ry="5.5" fill="#ff7f7a" opacity=".42"/><ellipse cx="${E[1] + 6}" cy="${ey + 17}" rx="9" ry="5.5" fill="#ff7f7a" opacity=".42"/>`;
    return blush + eyes + brows + nose + mouth;
  }

  /* ---------- 손: 엄지가 있는 둥근 손 ---------- */
  function hand(x, y, a, skin, ink){ const sk = mix(skin, '#7a3f22', .18);
    return `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-10 -2c0-8 5-12 11-12s11 4 11 11c0 8-5 13-11 13s-11-4-11-12z" fill="${skin}" stroke="${ink}" stroke-width="3.6" stroke-linejoin="round"/><path d="M-9 -4c-6-3-9 2-7 6c2 3 5 3 8 1" fill="${skin}" stroke="${ink}" stroke-width="3.6" stroke-linejoin="round"/><path d="M-1-9v6M5-8v6" stroke="${sk}" stroke-width="2.2" stroke-linecap="round"/></g>`; }

  /* ---------- 모자·머리 장식 ---------- */
  function hat(h, cx, top, ink, o){ const sw = `stroke="${ink}" stroke-width="4.5" stroke-linejoin="round"`;
    if (h === 'hardhat') { const c = o.hatColor || '#ffc21a';   /* 안전모: 둥근 껍데기 + 가운데 등줄 + 앞 챙 */
      return `<path d="M${cx - 60} ${top + 34}c0-38 26-58 60-58s60 20 60 58z" fill="${c}" ${sw}/><path d="M${cx - 8} ${top - 22}h16v56h-16z" fill="${mix(c, '#fff', .25)}" stroke="${ink}" stroke-width="3"/><path d="M${cx - 42} ${top + 4}c8-14 20-20 32-22" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".5"/><path d="M${cx - 70} ${top + 36}h140" stroke="${ink}" stroke-width="12" stroke-linecap="round"/><path d="M${cx - 70} ${top + 36}h140" stroke="${mix(c, '#000', .12)}" stroke-width="6" stroke-linecap="round"/>`; }
    if (h === 'straw') { const c = o.hatColor || '#e8c46a';   /* 밀짚모자: 넓은 챙 + 리본 */
      return `<ellipse cx="${cx}" cy="${top + 32}" rx="92" ry="18" fill="${c}" ${sw}/>${[-60, -30, 0, 30, 60].map(d => `<path d="M${cx + d} ${top + 20}q${d * .1} 10 ${d * .25} 26" stroke="${mix(c, '#7a5a1a', .35)}" stroke-width="2" fill="none"/>`).join('')}<path d="M${cx - 42} ${top + 28}c0-30 16-46 42-46s42 16 42 46z" fill="${c}" ${sw}/><path d="M${cx - 43} ${top + 18}q43 10 86 0v10q-43 10-86 0z" fill="${o.ribbon || '#d4553f'}" stroke="${ink}" stroke-width="3"/>`; }
    if (h === 'chef') return `<path d="M${cx - 44} ${top + 30}v-22c-22-4-30-24-16-38c10-10 24-8 30-2c6-14 24-18 36-8c10-10 30-6 34 8c12 4 16 26-4 38v24z" fill="#fff" ${sw}/><path d="M${cx - 44} ${top + 18}h88" stroke="#d8dde4" stroke-width="3"/><path d="M${cx - 48} ${top + 32}h96" stroke="${ink}" stroke-width="10" stroke-linecap="round"/><path d="M${cx - 48} ${top + 32}h96" stroke="#f4f6fa" stroke-width="5" stroke-linecap="round"/>`;
    if (h === 'cap') { const c = o.hatColor || '#2e6fe0';   /* 야구 모자: 앞챙 */
      return `<path d="M${cx - 56} ${top + 32}c0-36 24-54 56-54s56 18 56 54z" fill="${c}" ${sw}/><path d="M${cx + 18} ${top + 30}c24-4 50 0 64 10c-14 8-40 8-66 2z" fill="${mix(c, '#000', .15)}" ${sw}/><circle cx="${cx}" cy="${top - 22}" r="5" fill="${mix(c, '#fff', .3)}" stroke="${ink}" stroke-width="3"/><path d="M${cx - 36} ${top + 2}c6-12 16-18 26-20" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35"/>`; }
    if (h === 'fedora') { const c = o.hatColor || '#6a5040';   /* 탐정 중절모: 챙 + 움푹한 정수리 + 띠 */
      return `<ellipse cx="${cx}" cy="${top + 32}" rx="78" ry="14" fill="${c}" ${sw}/><path d="M${cx - 44} ${top + 30}c-4-30 6-50 20-52c8 6 16 6 24 0c8 6 16 6 24 0c14 2 24 22 20 52z" fill="${c}" ${sw}/><path d="M${cx - 46} ${top + 18}q46 10 92 0v10q-46 10-92 0z" fill="#2a1a12" stroke="${ink}" stroke-width="2.5"/>`; }
    if (h === 'beanie') { const c = o.hatColor || '#d4553f';
      return `<path d="M${cx - 58} ${top + 34}c0-40 26-60 58-60s58 20 58 60z" fill="${c}" ${sw}/>${[-40, -20, 0, 20, 40].map(d => `<path d="M${cx + d} ${top + 30}q${d * .1}-28 ${d * .2}-50" stroke="${mix(c, '#000', .2)}" stroke-width="2.4" fill="none"/>`).join('')}<path d="M${cx - 60} ${top + 26}h120v14h-120z" fill="${mix(c, '#fff', .2)}" ${sw}/><circle cx="${cx}" cy="${top - 30}" r="12" fill="${mix(c, '#fff', .35)}" ${sw}/>`; }
    if (h === 'band') return `<path d="M${cx - 58} ${top + 30}q58-30 116 0" fill="none" stroke="${ink}" stroke-width="12" stroke-linecap="round"/><path d="M${cx - 58} ${top + 30}q58-30 116 0" fill="none" stroke="${o.hatColor || '#ff6a9a'}" stroke-width="7" stroke-linecap="round"/>`;
    if (h === 'space') return `<circle cx="${cx}" cy="${top + 58}" r="80" fill="#cfe8ff" fill-opacity=".28" stroke="${ink}" stroke-width="5"/><path d="M${cx - 54} ${top + 10}c14-26 40-36 62-34" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/><path d="M${cx - 76} ${top + 84}q76 26 152 0" fill="none" stroke="#9aa6b4" stroke-width="10"/>`;
    return ''; }
  function eyewear(g, cx, cy, ink){ const ey = cy + 4;
    if (g === 'goggles') return `<path d="M${cx - 56} ${ey - 4}h112" stroke="${ink}" stroke-width="8"/><path d="M${cx - 56} ${ey - 4}h112" stroke="#2e6fe0" stroke-width="4"/>${[-23, 23].map(d => `<rect x="${cx + d - 17}" y="${ey - 16}" width="34" height="26" rx="10" fill="#bfe6ff" fill-opacity=".55" stroke="${ink}" stroke-width="4"/><path d="M${cx + d - 10} ${ey - 10}l8-2" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`).join('')}`;
    if (g === 'glasses') return `${[-23, 23].map(d => `<circle cx="${cx + d}" cy="${ey}" r="15" fill="#fff" fill-opacity=".15" stroke="${ink}" stroke-width="3.6"/>`).join('')}<path d="M${cx - 8} ${ey - 2}q8-5 16 0" fill="none" stroke="${ink}" stroke-width="3"/>`;
    return ''; }
  /* ---------- 사람 ---------- */
  function person(o){
    o = Object.assign({size: 160, face: 'smile', pose: 'stand', skin: '#f2c49b', hair: '#2b1d16', hairStyle: 'short', hat: 'none', eyes: 'none', outfit: 'lab', shirt: '#6ab0e8', color: '#2e6fe0', pants: '#3a4a6a', shoes: '#5a3a22', prop: 'none', beard: 'none'}, o || {});
    const id = 'p' + (++uid), ink = INK, cx = 100, cy = 92, R = 58, skin = o.skin, skD = mix(skin, '#8a4a2a', .2), P = o.pose;
    const sw = `stroke="${ink}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
    const OUT = o.outfit;   /* lab(흰 가운) · apron(앞치마) · overall(멜빵 작업복) · trench(트렌치코트) · vest(형광 작업 조끼) · uniform(교복 재킷·넥타이) · tee(티셔츠) · space(우주복) */
    const main = OUT === 'lab' ? '#f4f7fb' : OUT === 'trench' ? '#b8946a' : OUT === 'space' ? '#eef2f6' : OUT === 'uniform' ? (o.color || '#2a3a5a') : OUT === 'overall' ? (o.color || '#3a6aa8') : OUT === 'vest' ? '#ff9a2a' : o.shirt;
    const long = OUT === 'lab' || OUT === 'trench';
    const bodyPath = long ? 'M62 150c-6 26-10 52-14 82h104c-4-30-8-56-14-82c-10-6-24-9-38-9s-28 3-38 9z' : 'M64 150c-6 18-8 34-10 52h92c-2-18-4-34-10-52c-10-6-22-9-36-9s-26 3-36 9z';
    const legs = `<path d="M70 ${long ? 228 : 198}l-2 ${long ? 8 : 36}h28l2-${long ? 8 : 36}zM102 ${long ? 228 : 198}l2 ${long ? 8 : 36}h28l-2-${long ? 8 : 36}z" fill="${OUT === 'overall' ? main : OUT === 'space' ? '#eef2f6' : o.pants}" ${sw}/>`;
    const shoe = x => `<path d="M${x - 18} 250c0-10 6-14 16-14h6c10 0 18 6 18 14c0 4-3 6-8 6h-26c-4 0-6-2-6-6z" fill="${OUT === 'space' ? '#9aa6b4' : o.shoes}" ${sw}/><path d="M${x - 10} 241q8-3 16 0" stroke="#fff" stroke-width="3" opacity=".3" fill="none" stroke-linecap="round"/>`;
    let deco = '';
    if (OUT === 'lab') deco = `<path d="M100 146v86" stroke="#c8d2de" stroke-width="3"/><path d="M84 146l16 26 16-26" fill="${o.shirt}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round"/><path d="M78 146l22 30M122 146l-22 30" stroke="${ink}" stroke-width="3.5" fill="none"/><rect x="112" y="186" width="22" height="20" rx="3" fill="none" stroke="#b8c4d2" stroke-width="3"/><path d="M118 180v14" stroke="#2e6fe0" stroke-width="4" stroke-linecap="round"/><circle cx="103" cy="196" r="2.6" fill="#b8c4d2"/><circle cx="103" cy="212" r="2.6" fill="#b8c4d2"/><path d="M76 206q-4 14-6 22M124 208q4 12 6 20" stroke="#d8e0ea" stroke-width="3" fill="none"/>`;
    if (OUT === 'apron') deco = `<path d="M74 168h52l6 34h-64z" fill="${o.color || '#ff8fb1'}" ${sw}/><path d="M80 168c0-10 8-18 20-18s20 8 20 18" fill="none" stroke="${ink}" stroke-width="3.5"/><rect x="88" y="180" width="24" height="12" rx="3" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/><path d="M68 176h-8M132 176h8" stroke="${o.color || '#ff8fb1'}" stroke-width="6" stroke-linecap="round"/>`;
    if (OUT === 'overall') deco = `<path d="M80 146v30M120 146v30" stroke="${ink}" stroke-width="12" stroke-linecap="round"/><path d="M80 146v30M120 146v30" stroke="${main}" stroke-width="7" stroke-linecap="round"/><rect x="76" y="170" width="48" height="32" rx="6" fill="${main}" ${sw}/><circle cx="80" cy="174" r="4" fill="#e9b949" stroke="${ink}" stroke-width="2"/><circle cx="120" cy="174" r="4" fill="#e9b949" stroke="${ink}" stroke-width="2"/><rect x="90" y="180" width="20" height="12" rx="2" fill="none" stroke="${mix(main, '#fff', .35)}" stroke-width="2.5"/>`;
    if (OUT === 'trench') deco = `<path d="M100 146v86" stroke="${mix(main, '#000', .25)}" stroke-width="3"/><path d="M78 146l22 34 22-34" fill="${mix(main, '#fff', .15)}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round"/>${[184, 200, 216].map(y => `<circle cx="90" cy="${y}" r="3" fill="#3a2a1a"/><circle cx="110" cy="${y}" r="3" fill="#3a2a1a"/>`).join('')}<path d="M56 196q44 8 88 0v10q-44 8-88 0z" fill="${mix(main, '#000', .15)}" ${sw}/>`;
    if (OUT === 'vest') deco = `<path d="M70 150h60l6 52h-72z" fill="${main}" ${sw}/><path d="M66 176h68M64 190h72" stroke="#f4f6fa" stroke-width="6"/><path d="M66 176h68M64 190h72" stroke="#c8ccd2" stroke-width="2"/><path d="M100 150v52" stroke="${ink}" stroke-width="3"/>`;
    if (OUT === 'uniform') deco = `<path d="M84 146l16 22 16-22" fill="#f4f6fa" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round"/><path d="M96 154h8l4 26-8 8-8-8z" fill="${o.tie || '#c0392b'}" stroke="${ink}" stroke-width="3"/><path d="M80 146l20 40M120 146l-20 40" stroke="${ink}" stroke-width="3.5" fill="none"/><rect x="112" y="164" width="14" height="10" rx="2" fill="#e9b949" stroke="${ink}" stroke-width="2"/>`;
    if (OUT === 'tee') deco = `<path d="M86 146q14 10 28 0" fill="none" stroke="${mix(main, '#000', .3)}" stroke-width="4"/>${o.logo ? `<text x="100" y="186" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="20" fill="${mix(main, '#fff', .6)}">${o.logo}</text>` : `<circle cx="100" cy="180" r="10" fill="${mix(main, '#fff', .45)}"/>`}`;
    if (OUT === 'space') deco = `<rect x="80" y="166" width="40" height="26" rx="5" fill="#cfd8e2" ${sw}/><circle cx="90" cy="179" r="4" fill="#e8413a"/><circle cx="102" cy="179" r="4" fill="#3bdc5a"/><rect x="108" y="174" width="8" height="10" rx="2" fill="#2e6fe0"/><path d="M60 196q40 6 80 0" stroke="#e8413a" stroke-width="5" fill="none"/>`;
    const armL = P === 'cheer' ? 'M64 156Q44 134 40 112' : P === 'hold' ? 'M64 158Q52 178 70 188' : 'M64 158Q44 176 46 200';
    const handL = P === 'cheer' ? [40, 106, 160] : P === 'hold' ? [74, 190, 60] : [46, 204, 10];
    const armR = P === 'wave' || P === 'cheer' ? 'M136 156Q156 134 160 112' : P === 'point' ? 'M136 160Q160 160 174 152' : P === 'hold' ? 'M136 158Q148 178 130 188' : 'M136 158Q156 176 154 200';
    const handR = P === 'wave' || P === 'cheer' ? [160, 106, 200] : P === 'point' ? [178, 150, 250] : P === 'hold' ? [126, 190, -60] : [154, 204, -10];
    const sleeveCol = OUT === 'apron' || OUT === 'overall' || OUT === 'vest' ? o.shirt : main;
    const sleeve = d => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="27" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${sleeveCol}" stroke-width="19" stroke-linecap="round"/>`;
    const glove = OUT === 'space';
    const H = (x, y, a) => glove ? `<circle cx="${x}" cy="${y}" r="14" fill="#cfd8e2" ${sw}/>` : hand(x, y, a, skin, ink);
    const pr = o.prop, hx = handR[0], hy = handR[1];
    const propSvg = pr === 'flask' ? `<g transform="translate(${hx + 4} ${hy - 26})"><path d="M-6-22h12v14l16 28c3 6-1 12-8 12h-28c-7 0-11-6-8-12l16-28z" fill="#e8f6ff" fill-opacity=".85" ${sw}/><path d="M-15 12h30l4 8c2 4-1 8-6 8h-26c-5 0-8-4-6-8z" fill="${o.liquid || '#7bd36a'}"/><circle cx="-4" cy="14" r="2.5" fill="#fff"/></g>`
      : pr === 'clipboard' ? `<g transform="translate(${handL[0] + 6} ${handL[1] - 24}) rotate(-12)"><rect x="-20" y="-28" width="40" height="52" rx="5" fill="#c8a06a" ${sw}/><rect x="-14" y="-20" width="28" height="38" fill="#fff"/><path d="M-9-12h18M-9-4h18M-9 4h12" stroke="#9aa6b4" stroke-width="2.5"/><rect x="-8" y="-33" width="16" height="9" rx="3" fill="#9aa6b4" stroke="${ink}" stroke-width="2.5"/></g>`
      : pr === 'magnifier' ? `<g transform="translate(${hx + 10} ${hy - 30})"><circle cx="0" cy="-10" r="20" fill="#cfefff" fill-opacity=".45" stroke="${ink}" stroke-width="6"/><circle cx="0" cy="-10" r="20" fill="none" stroke="#c9a14a" stroke-width="3"/><path d="M-8-18l6-4" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M-12 8l-12 22" stroke="${ink}" stroke-width="9" stroke-linecap="round"/><path d="M-12 8l-12 22" stroke="#6a4a2a" stroke-width="5" stroke-linecap="round"/></g>`
      : pr === 'wrench' ? `<g transform="translate(${hx + 4} ${hy - 24}) rotate(20)"><path d="M0 26V-14" stroke="${ink}" stroke-width="12" stroke-linecap="round"/><path d="M0 26V-14" stroke="#b8c4d2" stroke-width="7" stroke-linecap="round"/><path d="M-12-14c0-10 6-16 12-16s12 6 12 16l-6 2v-8h-12v8z" fill="#b8c4d2" ${sw}/></g>`
      : pr === 'camera' ? `<g transform="translate(100 186)"><rect x="-26" y="-16" width="52" height="34" rx="6" fill="#2a2f3a" ${sw}/><circle cx="0" cy="1" r="11" fill="#5a7aa8" stroke="#cfd8e2" stroke-width="4"/><circle cx="-3" cy="-2" r="3" fill="#fff"/><rect x="12" y="-22" width="10" height="6" rx="2" fill="#2a2f3a" stroke="${ink}" stroke-width="2.5"/></g>`
      : pr === 'can' ? `<g transform="translate(${hx + 10} ${hy - 12})"><path d="M-14-14h22v26h-22z" fill="#3ba36a" ${sw}/><path d="M8-10l18-12" stroke="${ink}" stroke-width="6" stroke-linecap="round"/><path d="M8-10l18-12" stroke="#3ba36a" stroke-width="3" stroke-linecap="round"/><path d="M-14-10c-10 0-12 14 0 14" fill="none" stroke="${ink}" stroke-width="4"/></g>`
      : pr === 'cup' ? `<g transform="translate(${hx + 2} ${hy - 22})"><path d="M-14-18h28l-4 34h-20z" fill="#e8f6ff" fill-opacity=".85" ${sw}/><path d="M-12-6h24l-1 10h-22zM-11 4h22l-1 10h-20z" fill="${o.liquid || '#ff7a8a'}"/><path d="M4-18l8-16" stroke="#ff5a8a" stroke-width="4" stroke-linecap="round"/></g>`
      : pr === 'tablet' ? `<g transform="translate(${hx - 4} ${hy - 26}) rotate(-8)"><rect x="-20" y="-26" width="40" height="52" rx="6" fill="#2a2f3a" ${sw}/><rect x="-15" y="-20" width="30" height="38" rx="2" fill="#7cf0c8"/><path d="M-11 6l8-8 6 4 8-12" stroke="#1d5a4a" stroke-width="3" fill="none"/></g>` : '';
    const top = cy - R, hs = o.hairStyle, hidden = o.hat !== 'none' && o.hat !== 'band';
    const hairBack = hs === 'pony' ? `<path d="M150 70c22 10 28 40 16 66" fill="none" stroke="${ink}" stroke-width="22" stroke-linecap="round"/><path d="M150 70c22 10 28 40 16 66" fill="none" stroke="${o.hair}" stroke-width="14" stroke-linecap="round"/>`
      : hs === 'long' ? `<path d="M46 96c-8 40-2 64 10 78h88c12-14 18-38 10-78z" fill="${o.hair}" ${sw}/>`
      : hs === 'bob' ? `<path d="M42 98c-4 26 2 44 14 50h88c12-6 18-24 14-50z" fill="${o.hair}" ${sw}/>` : '';
    const hairFront = hidden && o.hat !== 'space' ? `<path d="M${cx - R + 4} ${cy - 2}c4-14 10-22 18-26h76c8 4 14 12 18 26c-8-6-14-8-20-8h-72c-6 0-12 2-20 8z" fill="${o.hair}" stroke="${ink}" stroke-width="4.5" stroke-linejoin="round"/>`
      : hs === 'curly' ? `<g fill="${o.hair}" stroke="${ink}" stroke-width="4.5">${[[-46, 6], [-36, -18], [-14, -32], [12, -34], [36, -22], [48, 2]].map(([dx, dy]) => `<circle cx="${cx + dx}" cy="${cy - 30 + dy}" r="20"/>`).join('')}</g>`
      : hs === 'spiky' ? `<path d="M${cx - R + 2} ${cy - 2}l6-30-14-8 22-8-6-20 24 10 8-22 14 20 16-18 4 22 24-8-8 22 18 8-14 10c4 8 4 16 2 22c-10-16-26-24-44-26c-8 8-22 12-40 12c-14 0-22 6-28 14z" fill="${o.hair}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>`
      : `<path d="M${cx - R + 2} ${cy - 4}c-2-38 24-58 58-58s60 20 58 58c-10-16-26-26-44-28c-8 8-22 14-40 14c-14 0-24 4-32 14z" fill="${o.hair}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>${hs === 'bun' ? `<circle cx="${cx}" cy="${top - 6}" r="16" fill="${o.hair}" stroke="${ink}" stroke-width="5"/>` : ''}<path d="M${cx - 30} ${top + 18}q12-10 28-10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".22"/>`;
    const beard = o.beard === 'mustache' ? `<path d="M${cx - 18} ${cy + 22}q9-8 18 0q9-8 18 0" fill="none" stroke="${ink}" stroke-width="8" stroke-linecap="round"/><path d="M${cx - 18} ${cy + 22}q9-8 18 0q9-8 18 0" fill="none" stroke="${o.hair}" stroke-width="4" stroke-linecap="round"/>` : '';
    const ears = `<ellipse cx="${cx - R + 2}" cy="${cy + 8}" rx="9" ry="12" fill="${skin}" ${sw}/><ellipse cx="${cx + R - 2}" cy="${cy + 8}" rx="9" ry="12" fill="${skin}" ${sw}/>`;
    return `<svg class="figure f-${P}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 262" width="${o.size}" height="${o.size * 262 / 200}" role="img" aria-label="${o.alt || '인물'}">
<style>.figure .f-eye{animation:f-blink 4.4s infinite}.f-wave .f-armR{animation:f-wave 1.3s ease-in-out infinite;transform-origin:136px 156px}@keyframes f-blink{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.12)}}@keyframes f-wave{0%,100%{transform:rotate(0)}50%{transform:rotate(-12deg)}}@media (prefers-reduced-motion:reduce){.figure *{animation:none!important}}</style>
<defs>${grad(id + 'r', main)}${rgrad(id + 's', skin)}</defs>
<ellipse cx="100" cy="255" rx="62" ry="7" fill="#000" opacity=".18"/>
${hairBack}${legs}${shoe(76)}${shoe(124)}
<path d="${bodyPath}" fill="url(#${id}r)" ${sw}/>${deco}
<path d="M88 140q12 8 24 0v8q-12 6-24 0z" fill="${skD}" stroke="${ink}" stroke-width="3.5"/>
<g class="f-armL">${sleeve(armL)}${H(handL[0], handL[1], handL[2])}</g>
<g class="f-armR">${sleeve(armR)}${H(handR[0], handR[1], handR[2])}</g>
${ears}<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#${id}s)" stroke="${ink}" stroke-width="5"/>
<ellipse cx="${cx - 26}" cy="${cy - 30}" rx="13" ry="8" fill="#fff" opacity=".35" transform="rotate(-30 ${cx - 26} ${cy - 30})"/>
${hairFront}${face(o.face, cx, cy, ink)}${eyewear(o.eyes, cx, cy, ink)}${beard}${hat(o.hat, cx, top, ink, o)}${propSvg}</svg>`;
  }
  const cache = new Map();
  function img(svgStr){ let im = cache.get(svgStr); if (im) return im; im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr); cache.set(svgStr, im); return im; }
  window.Person = {svg: person, img, mix};
})();
