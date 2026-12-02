/* 마스코트 그리기 (2026-11-02) — 선생님 기준: '포도당의 여행' 캐릭터 이상의 완성도.
   굵은 외곽선 · 입체 음영(빛은 왼쪽 위) · 광택 · 반짝이는 큰 눈(눈빛 두 개) · 눈썹 · 볼터치 · 표정 · 장갑 낀 팔 · 신발 신은 다리 · 소품.
   AI 그림이 아니라 직접 그린 SVG 이므로 저작권 걱정이 없고, 색·표정·자세를 코드로 바꿀 수 있다.
   사용: Mascot.svg({shape, color, face, pose, label, prop, pattern, size}) → SVG 문자열,  Mascot.el(opts) → 요소
   shape: round(공)·drop(물방울)·blob(말랑)·hex(육각 고리 무늬 공)·star(별)·bolt(번개)·leaf(잎)
   face: smile·happy·wow·wink·cool·worry   pose: stand·wave·cheer·run·point   prop: none·helmet·cap·goggles·sprout·hardhat·lab(보안경)
   label: 몸에 쓰는 글자(예: 'O₂', 'e⁻', 'H⁺')   pattern: none·hex·dots·spots */
(function(){
  const hex = c => { c = c.replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); };
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  let uid = 0;
  const BODY = {
    round: 'M100 37a68 68 0 1 1 0 136a68 68 0 1 1 0-136z',
    hex: 'M100 37a68 68 0 1 1 0 136a68 68 0 1 1 0-136z',
    blob: 'M100 40c44 0 70 22 70 64c0 44-26 70-70 70s-70-26-70-70c0-42 26-64 70-64z',
    drop: 'M100 24c22 34 68 64 68 104a68 50 0 0 1-136 0c0-40 46-70 68-104z',
    star: 'M100 30l20 44 48 6-35 33 9 48-42-23-42 23 9-48-35-33 48-6z',
    bolt: 'M118 28L60 112h34l-16 66 66-92H108l20-58z',
    leaf: 'M100 30c46 20 66 58 60 96c-6 34-32 52-60 52s-54-18-60-52c-6-38 14-76 60-96z'
  };
  const FACE_Y = {round: 100, hex: 100, blob: 102, drop: 118, star: 104, bolt: 104, leaf: 106};
  function eyes(f, y, ink){ const E = [78, 122];
    if (f === 'cool') return `<path d="M60 ${y - 10}h80v14c0 8-8 12-16 12h-12c-8 0-12-6-12-10c0 4-4 10-12 10h-12c-8 0-16-4-16-12z" fill="#1d2433" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/><path d="M68 ${y - 5}l14 0" stroke="#8fd1ff" stroke-width="4" stroke-linecap="round"/><path d="M110 ${y - 5}l14 0" stroke="#8fd1ff" stroke-width="4" stroke-linecap="round"/>`;
    return E.map((x, i) => { if (f === 'wink' && i === 1) return `<path d="M${x - 11} ${y + 1}q11-10 22 0" fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>`;
      const ry = f === 'wow' ? 19 : 17.5, rx = f === 'wow' ? 14 : 12.5;
      return `<g class="m-eye" style="transform-origin:${x}px ${y}px"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#2a1a12"/><ellipse cx="${x}" cy="${y + 6}" rx="${rx * .7}" ry="${ry * .45}" fill="#5a3a2a" opacity=".55"/><circle cx="${x + 4.5}" cy="${y - 7}" r="5.6" fill="#fff"/><circle cx="${x - 4.5}" cy="${y + 7}" r="2.6" fill="#fff"/></g>`; }).join(''); }
  function brows(f, y, ink){ const up = f === 'wow' ? -6 : f === 'worry' ? -2 : 0, t = f === 'worry' ? 1 : f === 'cool' ? 99 : 0; if (t === 99) return '';
    return [[66, 90], [110, 134]].map(([a, b], i) => { const tilt = t ? (i ? -4 : 4) : 0; return `<path d="M${a} ${y - 22 + up + tilt}q${(b - a) / 2} ${-6} ${b - a} ${-tilt * 2}" fill="none" stroke="${ink}" stroke-width="4.5" stroke-linecap="round"/>`; }).join(''); }
  function mouth(f, y, ink){ const m = y + 26;
    if (f === 'happy') return `<path d="M84 ${m - 2}q16 22 32 0z" fill="#7a2b2b" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/><path d="M92 ${m + 6}q8-6 16 0q-8 6-16 0z" fill="#ff7d8a"/>`;
    if (f === 'wow') return `<ellipse cx="100" cy="${m + 2}" rx="8" ry="10" fill="#7a2b2b" stroke="${ink}" stroke-width="4"/>`;
    if (f === 'worry') return `<path d="M88 ${m + 4}q12-8 24 0" fill="none" stroke="${ink}" stroke-width="4.5" stroke-linecap="round"/>`;
    if (f === 'cool') return `<path d="M88 ${m}q14 10 26-4" fill="none" stroke="${ink}" stroke-width="4.5" stroke-linecap="round"/>`;
    return `<path d="M86 ${m - 2}q14 14 28 0" fill="none" stroke="${ink}" stroke-width="4.5" stroke-linecap="round"/>`; }
  function limbs(o, base, ink, dk){ const sw = 'stroke="' + ink + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"';
    const hand = o.hand || dk, glove = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a || 0})"><path d="M-13 2c-2-10 4-17 13-17c9 0 15 6 14 15c-1 9-7 14-14 14c-7 0-12-4-13-12z" fill="${hand}" ${sw}/><path d="M-12 -2c-8-4-12 2-9 7c2 4 7 4 10 1" fill="${hand}" ${sw}/><path d="M-2-14c0 6 0 10 1 13M7-11c0 6-1 9-1 12" stroke="${ink}" stroke-width="2.6" stroke-linecap="round" opacity=".5" fill="none"/><ellipse cx="-3" cy="-6" rx="4" ry="2.4" fill="#fff" opacity=".45"/></g>`;
    const arm = (d, w) => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${w + 9}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${dk}" stroke-width="${w}" stroke-linecap="round"/>`;
    const P = o.pose, L = P === 'cheer' ? 'M40 112Q22 92 20 66' : P === 'run' ? 'M40 118Q20 112 16 92' : 'M38 120Q18 132 18 152', LG = P === 'cheer' ? [20, 62] : P === 'run' ? [16, 88] : [18, 156],
      R = P === 'wave' || P === 'cheer' ? 'M160 112Q180 92 182 66' : P === 'point' ? 'M160 118Q182 116 196 110' : P === 'run' ? 'M160 122Q182 132 186 150' : 'M162 120Q182 132 182 152', RG = P === 'wave' || P === 'cheer' ? [182, 62] : P === 'point' ? [198, 108] : P === 'run' ? [186, 154] : [182, 156];
    const legs = P === 'run' ? [['M82 166Q74 184 62 194', [58, 200]], ['M118 166Q128 182 140 186', [146, 190]]] : [['M82 168Q80 186 78 198', [72, 204]], ['M118 168Q120 186 122 198', [128, 204]]];
    const shoe = ([x, y]) => `<path d="M${x - 20} ${y + 5}c0-12 8-18 20-18c14 0 22 8 22 16c0 5-4 8-10 8h-28c-3 0-4-3-4-6z" fill="${o.shoe || '#e8574a'}" ${sw}/><path d="M${x - 18} ${y + 6}h36" stroke="#fff" stroke-width="4" stroke-linecap="round"/><ellipse cx="${x + 4}" cy="${y - 5}" rx="6" ry="3" fill="#fff" opacity=".5"/>`;
    return {back: legs.map(([d, s]) => arm(d, 18) + shoe(s)).join(''), front: `<g class="m-armL">${arm(L, 15)}${glove(LG[0], LG[1], P === 'cheer' ? -20 : 10)}</g><g class="m-armR" style="transform-origin:160px 116px">${arm(R, 15)}${glove(RG[0], RG[1], P === 'wave' || P === 'cheer' ? 200 : P === 'point' ? 250 : 170)}</g>`}; }
  function prop(p, ink, c){ const sw = `stroke="${ink}" stroke-width="4.5" stroke-linejoin="round"`;
    if (p === 'helmet') return `<path d="M34 92c0-40 30-60 66-60s66 20 66 60c-20-10-44-14-66-14s-46 4-66 14z" fill="#fff" ${sw}/><path d="M42 84c18-8 38-11 58-11s40 3 58 11" fill="none" stroke="${c}" stroke-width="8"/><path d="M46 92c16-6 34-8 54-8s38 2 54 8l-4 10c-16-5-32-7-50-7s-34 2-50 7z" fill="#9ad8ff" opacity=".7" ${sw}/>`;
    if (p === 'cap') return `<path d="M40 60l60-26 60 26-60 24z" fill="#243a6b" ${sw}/><path d="M66 70v16c20 10 48 10 68 0V70" fill="#243a6b" ${sw}/><path d="M160 60v26" stroke="#f6c945" stroke-width="4"/><circle cx="160" cy="90" r="6" fill="#f6c945" ${sw}/>`;
    if (p === 'goggles' || p === 'lab') return `<path d="M50 74h100" stroke="#4a3f6b" stroke-width="8"/><rect x="58" y="60" width="38" height="28" rx="12" fill="#c9f0ff" fill-opacity=".85" ${sw}/><rect x="104" y="60" width="38" height="28" rx="12" fill="#c9f0ff" fill-opacity=".85" ${sw}/><path d="M66 68l8-4M112 68l8-4" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
    if (p === 'sprout') return `<path d="M100 40c0-14 4-22 8-28" fill="none" stroke="#3f8a3a" stroke-width="5" stroke-linecap="round"/><path d="M106 18c10-12 28-12 34-4c-8 10-22 12-34 4z" fill="#8fd16a" ${sw}/><path d="M104 22c-10-10-26-10-32-2c8 8 22 10 32 2z" fill="#a6e07a" ${sw}/>`;
    if (p === 'hardhat') return `<path d="M38 82c0-34 28-50 62-50s62 16 62 50z" fill="#f6c945" ${sw}/><path d="M28 84h144" stroke="${ink}" stroke-width="10" stroke-linecap="round"/><path d="M28 84h144" stroke="#f6c945" stroke-width="5" stroke-linecap="round"/><path d="M100 34v46" stroke="#e0a91f" stroke-width="6"/>`;
    return ''; }
  function svg(o){ o = Object.assign({shape: 'round', color: '#f6c945', face: 'smile', pose: 'stand', prop: 'none', pattern: 'none', size: 200}, o || {}); const id = 'm' + (++uid), c = o.color,
    ink = o.ink || mix(c, '#1a0f08', .72), dk = mix(c, '#2a1a10', .22), lt = mix(c, '#ffffff', .55), body = BODY[o.shape] || BODY.round, fy = FACE_Y[o.shape] || 100, L = limbs(o, c, ink, dk);
    const pat = o.pattern === 'hex' || o.shape === 'hex' ? Array.from({length: 14}, (_, k) => { const x = 58 + (k % 4) * 28 + (Math.floor(k / 4) % 2) * 14, y = 66 + Math.floor(k / 4) * 26; return `<path d="M${x} ${y - 13}l11 6.5v13l-11 6.5-11-6.5v-13z" fill="${dk}" opacity=".18"/>`; }).join('')
      : o.pattern === 'dots' ? Array.from({length: 9}, (_, k) => `<circle cx="${62 + (k % 3) * 38 + (k * 7) % 11}" cy="${72 + Math.floor(k / 3) * 34}" r="${5 + (k % 3)}" fill="${dk}" opacity=".2"/>`).join('')
      : o.pattern === 'spots' ? `<circle cx="64" cy="140" r="9" fill="${dk}" opacity=".22"/><circle cx="140" cy="70" r="7" fill="${dk}" opacity=".22"/><circle cx="146" cy="138" r="11" fill="${dk}" opacity=".22"/>` : '';
    const label = o.label ? `<text x="100" y="${fy + 64}" text-anchor="middle" font-family="'Black Han Sans','Jua',sans-serif" font-size="${o.label.length > 3 ? 22 : 28}" fill="${mix(c, '#0b2a6b', .6)}" stroke="${lt}" stroke-width="4" paint-order="stroke">${o.label}</text>` : '';
    return `<svg class="mascot m-${o.pose}" xmlns="http://www.w3.org/2000/svg" viewBox="-6 0 212 222" width="${o.size}" height="${o.size * 222 / 212}" role="img" aria-label="${o.alt || '마스코트'}">
<style>.mascot .m-eye{animation:m-blink 4.2s infinite}.m-wave .m-armR{animation:m-wave 1.2s ease-in-out infinite}@keyframes m-blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}@keyframes m-wave{0%,100%{transform:rotate(0)}50%{transform:rotate(-14deg)}}@media (prefers-reduced-motion:reduce){.mascot *{animation:none!important}}</style>
<defs><radialGradient id="${id}g" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="${lt}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${dk}"/></radialGradient><clipPath id="${id}c"><path d="${body}"/></clipPath></defs>
<ellipse cx="100" cy="212" rx="58" ry="8" fill="#000" opacity=".14"/>
${L.back}<path d="${body}" fill="url(#${id}g)"/><g clip-path="url(#${id}c)">${pat}<ellipse cx="128" cy="168" rx="80" ry="34" fill="${dk}" opacity=".25"/></g>
<path d="${body}" fill="none" stroke="${ink}" stroke-width="7" stroke-linejoin="round"/>
<ellipse cx="66" cy="62" rx="18" ry="11" fill="#fff" opacity=".55" transform="rotate(-32 66 62)"/><circle cx="84" cy="50" r="4.5" fill="#fff" opacity=".7"/>
${label}${o.prop === 'goggles' || o.prop === 'lab' ? '' : eyes(o.face, fy, ink)}${brows(o.face, fy, ink)}
<ellipse cx="62" cy="${fy + 22}" rx="11" ry="7" fill="#ff7f8a" opacity=".45"/><ellipse cx="138" cy="${fy + 22}" rx="11" ry="7" fill="#ff7f8a" opacity=".45"/>
${mouth(o.face, fy, ink)}${L.front}${prop(o.prop, ink, c)}${o.prop === 'goggles' || o.prop === 'lab' ? eyes(o.face, fy + 2, ink) : ''}</svg>`; }
  function el(o){ const d = document.createElement('div'); d.className = 'mascot-wrap'; d.innerHTML = svg(o); return d; }
  window.Mascot = {svg, el, mix};
})();
