/* Studio-style SVG product renders. Used wherever a product has no uploaded photo. */
let _u = 0;
const LEG = '#2b3142';
function _stand(cx, top, base, spread = 78, w = 6) {
  return `<g stroke="${LEG}" stroke-width="${w}" stroke-linecap="round" fill="none"><path d="M${cx} ${top} L${cx - spread} ${base} M${cx} ${top} L${cx + spread} ${base} M${cx} ${top} L${cx + 6} ${base + 10}"/></g>`;
}
function _box(u, x, y, w, h, depth = 26) {
  // pseudo 3D softbox: front glow face + top + side
  return `<g><polygon points="${x},${y} ${x + w},${y} ${x + w - depth},${y - depth * .8} ${x + depth},${y - depth * .8}" fill="#c5c9de"/>
  <polygon points="${x + w},${y} ${x + w - depth},${y - depth * .8} ${x + w - depth},${y + h - depth * .8} ${x + w},${y + h}" fill="#8f95b0"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="url(#${u}g)" stroke="#aeb3cc"/>
  <path d="M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}" stroke="#d9d3ff" stroke-width="2" opacity=".8"/>
  <rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h - 12}" rx="7" fill="none" stroke="#fff" stroke-width="2" opacity=".9"/></g>`;
}
const DRAW = {
  panel: u => `${_stand(300, 262, 388)}<rect x="294" y="236" width="12" height="56" rx="3" fill="url(#${u}m)"/>
    <path d="M232 200 Q300 262 368 200" stroke="${LEG}" stroke-width="8" fill="none" stroke-linecap="round"/>
    <rect x="276" y="262" width="48" height="22" rx="6" fill="url(#${u}k)"/>
    ${_box(u, 222, 92, 156, 142, 30)}
    <circle cx="300" cy="163" r="22" fill="url(#${u}v)" opacity=".18"/>
    <g transform="translate(402 330)"><rect width="74" height="50" rx="10" fill="url(#${u}k)"/><rect x="10" y="14" width="54" height="6" rx="3" fill="url(#${u}v)"/><rect x="10" y="28" width="34" height="5" rx="2.5" fill="#fff" opacity=".35"/></g>`,
  cob: u => `${_stand(262, 262, 388, 82, 6)}<rect x="256" y="236" width="12" height="56" rx="3" fill="url(#${u}m)"/>
    <path d="M190 190 Q262 262 334 190" stroke="${LEG}" stroke-width="8" fill="none" stroke-linecap="round"/>
    <rect x="236" y="104" width="68" height="70" rx="12" fill="url(#${u}k)"/>
    <ellipse cx="262" cy="104" rx="112" ry="108" fill="url(#${u}m)"/><ellipse cx="262" cy="104" rx="96" ry="92" fill="#e9ebf5"/>
    <ellipse cx="262" cy="104" rx="70" ry="66" fill="url(#${u}g)"/><circle cx="262" cy="104" r="26" fill="#fff"/><circle cx="262" cy="104" r="26" fill="none" stroke="#b8a5ff" stroke-width="3"/>
    <g transform="translate(364 318)"><rect width="112" height="72" rx="14" fill="url(#${u}k)"/><circle cx="34" cy="36" r="18" fill="none" stroke="url(#${u}v)" stroke-width="5"/><rect x="62" y="22" width="36" height="6" rx="3" fill="#fff" opacity=".4"/><rect x="62" y="40" width="22" height="6" rx="3" fill="url(#${u}v)"/></g>
    <path d="M262 174 C300 250 300 330 364 350" stroke="${LEG}" stroke-width="4" fill="none"/>`,
  gimbal: u => `<g>${_stand(300, 330, 392, 64, 5)}
    <rect x="270" y="196" width="60" height="150" rx="26" fill="url(#${u}k)"/><rect x="278" y="226" width="44" height="64" rx="10" fill="#0e1320"/><circle cx="300" cy="316" r="9" fill="url(#${u}v)"/><rect x="287" y="236" width="26" height="6" rx="3" fill="#7e8499"/>
    <path d="M205 190 A95 95 0 0 1 395 190" stroke="url(#${u}m)" stroke-width="14" fill="none" stroke-linecap="round"/>
    <rect x="262" y="176" width="76" height="34" rx="12" fill="url(#${u}k)"/>
    <rect x="228" y="76" width="144" height="82" rx="14" fill="url(#${u}k)"/><rect x="234" y="82" width="132" height="14" rx="7" fill="#fff" opacity=".12"/>
    <circle cx="300" cy="120" r="30" fill="#0b0f19" stroke="#59607a" stroke-width="5"/><circle cx="300" cy="120" r="17" fill="url(#${u}v)"/><circle cx="292" cy="112" r="5" fill="#fff" opacity=".85"/>
    <rect x="196" y="108" width="30" height="32" rx="9" fill="url(#${u}m)"/><rect x="374" y="108" width="30" height="32" rx="9" fill="url(#${u}m)"/>
    <path d="M300 158 V178" stroke="#59607a" stroke-width="10"/></g>`,
  gimbal2: u => `<g>${_stand(300, 340, 392, 60, 5)}
    <rect x="276" y="206" width="48" height="140" rx="22" fill="url(#${u}m)" stroke="#a7adc2"/><circle cx="300" cy="238" r="9" fill="${LEG}"/><rect x="286" y="262" width="28" height="46" rx="8" fill="${LEG}" opacity=".85"/>
    <rect x="130" y="196" width="340" height="22" rx="11" fill="url(#${u}k)"/><rect x="130" y="196" width="44" height="22" rx="11" fill="url(#${u}v)"/><rect x="426" y="196" width="44" height="22" rx="11" fill="url(#${u}v)"/>
    <path d="M214 196 A86 86 0 0 1 386 196" stroke="url(#${u}k)" stroke-width="16" fill="none" stroke-linecap="round"/>
    <rect x="236" y="84" width="128" height="74" rx="12" fill="url(#${u}k)"/><circle cx="300" cy="121" r="28" fill="#0b0f19" stroke="#59607a" stroke-width="5"/><circle cx="300" cy="121" r="15" fill="url(#${u}v)"/><circle cx="293" cy="114" r="4" fill="#fff" opacity=".85"/>
    <rect x="286" y="156" width="28" height="44" rx="8" fill="url(#${u}m)"/></g>`,
  softbox: u => `${_stand(210, 270, 388, 62, 5)}${_stand(400, 270, 388, 62, 5)}
    <rect x="204" y="244" width="12" height="40" rx="3" fill="url(#${u}m)"/><rect x="394" y="244" width="12" height="40" rx="3" fill="url(#${u}m)"/>
    ${_box(u, 130, 110, 160, 138, 28)}${_box(u, 322, 90, 160, 138, 28)}`,
  bundle: u => `${_stand(190, 290, 388, 70, 5)}${_stand(420, 270, 388, 66, 5)}
    <circle cx="190" cy="160" r="86" fill="url(#${u}h)"/><circle cx="190" cy="160" r="80" fill="none" stroke="#fff" stroke-width="22"/><circle cx="190" cy="160" r="80" fill="none" stroke="#d8cfff" stroke-width="26" opacity=".35"/><circle cx="190" cy="160" r="68" fill="none" stroke="#e9e4ff" stroke-width="2"/><rect x="176" y="148" width="28" height="24" rx="6" fill="url(#${u}k)"/>
    <rect x="184" y="240" width="12" height="60" rx="3" fill="url(#${u}m)"/>
    <rect x="414" y="236" width="12" height="40" rx="3" fill="url(#${u}m)"/>
    <rect x="344" y="100" width="150" height="124" rx="12" fill="url(#${u}k)"/><rect x="354" y="110" width="130" height="104" rx="8" fill="url(#${u}g)"/>
    ${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${370 + i * 22}" cy="${130 + (i % 2) * 8}" r="3" fill="#b8a5ff"/>`).join('')}
    <g transform="translate(266 322)"><rect width="76" height="62" rx="12" fill="url(#${u}k)"/><rect x="12" y="16" width="52" height="6" rx="3" fill="url(#${u}v)"/><rect x="12" y="32" width="30" height="5" rx="2.5" fill="#fff" opacity=".35"/></g>`,
  cstand: u => `<g stroke="${LEG}" stroke-width="7" stroke-linecap="round" fill="none"><path d="M300 330 L190 388 M300 330 L410 388 M300 330 L312 398"/></g>
    <rect x="291" y="90" width="18" height="250" rx="6" fill="url(#${u}m)"/><rect x="288" y="150" width="24" height="10" rx="4" fill="${LEG}"/><rect x="288" y="226" width="24" height="10" rx="4" fill="${LEG}"/>
    <rect x="300" y="116" width="170" height="12" rx="6" fill="url(#${u}m)"/><circle cx="470" cy="122" r="16" fill="url(#${u}k)"/><circle cx="470" cy="122" r="6" fill="url(#${u}v)"/><circle cx="300" cy="122" r="12" fill="url(#${u}k)"/>
    <rect x="262" y="76" width="76" height="22" rx="6" fill="url(#${u}k)"/>`,
  reflector: u => `<ellipse cx="300" cy="226" rx="176" ry="152" fill="#1b2133"/><ellipse cx="300" cy="226" rx="160" ry="138" fill="#f4f5f9"/>
    <path d="M300 88 A160 138 0 0 1 300 364 Z" fill="#d6b45f"/><path d="M300 88 A160 138 0 0 0 300 364 Z" fill="url(#${u}m)"/>
    <path d="M300 88 V364" stroke="#fff" stroke-width="3" opacity=".7"/><path d="M168 226 H432" stroke="#fff" stroke-width="2" opacity=".35"/>
    <ellipse cx="300" cy="226" rx="160" ry="138" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/>
    <g transform="translate(60 330) rotate(-8)"><rect width="104" height="56" rx="14" fill="url(#${u}k)"/><rect x="14" y="20" width="44" height="6" rx="3" fill="url(#${u}v)"/></g>`,
  boom: u => `<g transform="rotate(-24 300 230)"><rect x="90" y="222" width="400" height="12" rx="6" fill="url(#${u}k)"/><rect x="90" y="222" width="90" height="12" rx="6" fill="url(#${u}v)"/><rect x="200" y="220" width="8" height="16" fill="#8b91a6"/><rect x="330" y="220" width="8" height="16" fill="#8b91a6"/>
    <ellipse cx="500" cy="228" rx="76" ry="34" fill="#4b5166"/><ellipse cx="500" cy="228" rx="76" ry="34" fill="none" stroke="#7d849c" stroke-width="3" stroke-dasharray="3 5"/><ellipse cx="506" cy="226" rx="52" ry="22" fill="#2b3142" opacity=".6"/>
    <rect x="428" y="212" width="12" height="32" rx="4" fill="url(#${u}m)"/></g>
    <g stroke="${LEG}" stroke-width="5" stroke-linecap="round"><path d="M110 330 L110 392 M96 392 H128"/></g><ellipse cx="300" cy="396" rx="120" ry="10" fill="#101827" opacity=".14"/>`,
  sandbag: u => [0, 1, 2].map(i => `<g transform="translate(${130 + i * 26} ${300 - i * 70})"><rect width="${240 - i * 0}" height="78" rx="30" fill="${['#363d52', '#2b3142', '#444c64'][i]}"/><path d="M30 14 Q120 -8 210 14" stroke="#7e8499" stroke-width="3" fill="none" stroke-dasharray="4 5"/><rect x="92" y="-14" width="56" height="18" rx="9" fill="#59607a"/><rect x="${18 + i * 4}" y="50" width="30" height="9" rx="4" fill="url(#${u}v)" opacity=".9"/></g>`).join(''),
  battery: u => `<g transform="translate(120 160)"><rect width="150" height="190" rx="18" fill="url(#${u}k)"/><rect x="18" y="18" width="114" height="92" rx="10" fill="#0e1320"/><rect x="28" y="30" width="94" height="10" rx="5" fill="url(#${u}v)"/><rect x="28" y="52" width="70" height="8" rx="4" fill="#fff" opacity=".3"/><rect x="28" y="70" width="50" height="8" rx="4" fill="#fff" opacity=".2"/>${[0, 1, 2, 3].map(i => `<rect x="${24 + i * 28}" y="138" width="20" height="26" rx="4" fill="${i < 3 ? '#34d399' : '#3a4157'}"/>`).join('')}</g>
    <g transform="translate(300 130)"><rect width="150" height="190" rx="18" fill="url(#${u}k)"/><rect x="18" y="18" width="114" height="92" rx="10" fill="#0e1320"/><rect x="28" y="30" width="94" height="10" rx="5" fill="url(#${u}v)"/><rect x="28" y="52" width="70" height="8" rx="4" fill="#fff" opacity=".3"/>${[0, 1, 2, 3].map(i => `<rect x="${24 + i * 28}" y="138" width="20" height="26" rx="4" fill="#34d399"/>`).join('')}</g>
    <rect x="130" y="352" width="320" height="26" rx="8" fill="#59607a"/>`,
  backdrop: u => `<g stroke="url(#${u}m)" stroke-width="9" stroke-linecap="round"><path d="M150 110 V386 M450 110 V386 M150 110 H450"/></g>
    <path d="M160 116 H440 V340 Q300 372 160 340 Z" fill="#d8dbe8"/><path d="M160 116 H440 V340 Q300 372 160 340 Z" fill="url(#${u}h)"/>
    <path d="M200 116 V345 M260 116 V356 M320 116 V358 M380 116 V352" stroke="#fff" stroke-width="2" opacity=".45"/>
    <g stroke="${LEG}" stroke-width="6" stroke-linecap="round"><path d="M150 386 L110 400 M150 386 L190 400 M450 386 L410 400 M450 386 L490 400"/></g>`
};
const TAGS = { panel: 'LED monolight', cob: '200W COB', gimbal: '3-axis gimbal', gimbal2: 'Handheld stabiliser', softbox: 'Twin softbox', bundle: 'Creator bundle', cstand: 'C-stand', reflector: '5-in-1 reflector', boom: 'Boom and mic', sandbag: 'Sandbags', battery: 'V-mount duo', backdrop: 'Backdrop set' };

function art(type, v = 0, o = {}) {
  const u = 'a' + (++_u), body = (DRAW[type] || DRAW.panel)(u);
  const defs = `<defs>
    <linearGradient id="${u}m" x1="0" x2="1"><stop offset="0" stop-color="#b9bed0"/><stop offset=".45" stop-color="#f6f7fb"/><stop offset="1" stop-color="#868ca2"/></linearGradient>
    <linearGradient id="${u}k" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b4258"/><stop offset="1" stop-color="#10151f"/></linearGradient>
    <linearGradient id="${u}v" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a794ff"/><stop offset="1" stop-color="#6445ec"/></linearGradient>
    <radialGradient id="${u}g"><stop offset="0" stop-color="#ffffff"/><stop offset=".65" stop-color="#f2eeff"/><stop offset="1" stop-color="#d4caff"/></radialGradient>
    <radialGradient id="${u}h"><stop offset="0" stop-color="#b8a5ff" stop-opacity=".5"/><stop offset="1" stop-color="#b8a5ff" stop-opacity="0"/></radialGradient>
    <linearGradient id="${u}b0" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5f6fc"/><stop offset="1" stop-color="#dfe3f4"/></linearGradient>
    <linearGradient id="${u}b1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d2640"/><stop offset="1" stop-color="#0d1322"/></linearGradient>
    <linearGradient id="${u}b2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141c30"/><stop offset=".72" stop-color="#1c2540"/><stop offset=".72" stop-color="#2a3350"/><stop offset="1" stop-color="#1a2138"/></linearGradient>
    <filter id="${u}f"><feGaussianBlur stdDeviation="9"/></filter></defs>`;
  let vb = '0 0 600 450', bg = '', pre = '', post = '', tr = '';
  if (v === 1) { vb = '120 50 360 270'; bg = `<rect x="0" y="0" width="600" height="450" fill="url(#${u}b1)"/><circle cx="300" cy="190" r="190" fill="url(#${u}h)"/>`; }
  else if (v === 2) {
    bg = `<rect width="600" height="450" fill="url(#${u}b2)"/><polygon points="300,130 120,400 480,400" fill="#b8a5ff" opacity=".14"/><circle cx="470" cy="70" r="46" fill="#7457f5" opacity=".25"/><rect x="60" y="120" width="12" height="140" rx="6" fill="#2d3756"/><circle cx="66" cy="104" r="20" fill="#2d3756"/>`;
    tr = 'translate(58 48) scale(.82)';
  } else if (v === 3) {
    bg = `<rect width="600" height="450" fill="#f4f5fb"/>` + Array.from({ length: 12 }, (_, i) => `<path d="M${i * 50} 0 V450 M0 ${i * 40} H600" stroke="#dfe2f2" stroke-width="1"/>`).join('') +
      `<path d="M100 424 H500" stroke="#7457f5" stroke-width="1.5"/><path d="M100 418 V430 M500 418 V430" stroke="#7457f5" stroke-width="1.5"/><text x="300" y="442" text-anchor="middle" font-family="Manrope,sans-serif" font-size="12" font-weight="600" fill="#7457f5">${TAGS[type] || ''}</text>`;
    tr = 'translate(30 -12) scale(.92)';
  } else bg = `<rect width="600" height="450" fill="url(#${u}b0)"/><circle cx="300" cy="170" r="200" fill="url(#${u}h)" opacity=".6"/>`;
  const floor = v === 3 ? '' : `<ellipse cx="300" cy="396" rx="190" ry="16" fill="#0b1020" opacity="${v === 0 ? .16 : .45}" filter="url(#${u}f)"/>`;
  return `<svg class="art" viewBox="${vb}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(TAGS[type] || 'Equipment')} illustration">${defs}${bg}${floor}<g ${tr ? `transform="${tr}"` : ''}>${body}</g></svg>`;
}

/* Product image: uploaded image > configured photo URL > studio render */
function prodImg(p, v = 0) {
  if (p.imgs && p.imgs[v]) return `<img class="photo" src="${p.imgs[v]}" alt="${esc(p.name)}" loading="lazy" onerror="this.outerHTML=art('${p.art}',${v})">`;
  if (p.photo && v === 0) return `<img class="photo" src="${esc(p.photo)}" alt="${esc(p.name)}" onerror="this.outerHTML=art('${p.art}',0)">`;
  return art(p.art, v);
}
function photoHTML(ph) {
  if (!ph) return '';
  const rp = ph.k === 'art' && typeof S !== 'undefined' && S && S.products.find(x => x.art === ph.type && x.imgs && x.imgs.length);
  const inner = ph.k === 'img' ? `<img class="photo" src="${ph.src}" alt="${esc(ph.note || 'Condition photo')}">` : rp ? `<img class="photo" src="${rp.imgs[ph.v % rp.imgs.length]}" alt="${esc(ph.note || 'Condition photo')}" loading="lazy">` : art(ph.type, ph.v);
  return `<figure class="cphoto">${inner}${ph.note ? `<figcaption>${esc(ph.note)}</figcaption>` : ''}</figure>`;
}
