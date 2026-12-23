// The painted places in Violet's games: layered ridges, pines and mist, with the light low and warm.
// placeArt() draws the six places in Dragon Spelling. roomArt() draws the five rooms in Pet Den.

// The same seed always gives the same hills and trees
function seeded(seed) {
  let n = seed * 9301 + 49297;
  return () => (n = (n * 9301 + 49297) % 233280) / 233280;
}

function ridge(y, height, seed, color, bottom, rough = 1) {
  const r = seeded(seed), a = r() * 6, b = r() * 6, points = [];
  for (let x = -20; x <= 820; x += 20) {
    points.push(`${x} ${(y - height * (0.5 + 0.32 * Math.sin(x / 118 + a) + 0.18 * Math.sin(x / 47 + b)) + (r() - 0.5) * 7 * rough).toFixed(1)}`);
  }
  return `<path d="M-20 ${bottom} L${points.join(' L')} L820 ${bottom}Z" fill="${color}"/>`;
}

function peaks(y, height, seed, color, snow, bottom) {
  const r = seeded(seed);
  let out = '';
  for (let x = -60; x < 860; x += 95 + r() * 60) {
    const h = height * (0.55 + r() * 0.45), w = h * (0.75 + r() * 0.3);
    out += `<path d="M${x - w} ${bottom} L${x - w * 0.3} ${y - h * 0.6} L${x} ${y - h} L${x + w * 0.35} ${y - h * 0.55} L${x + w} ${bottom}Z" fill="${color}"/>`;
    if (snow) out += `<path d="M${x} ${y - h} L${x - w * 0.2} ${y - h * 0.73} L${x - w * 0.06} ${y - h * 0.78} L${x + w * 0.04} ${y - h * 0.64} L${x + w * 0.13} ${y - h * 0.76} L${x + w * 0.24} ${y - h * 0.72}Z" fill="${snow}"/>`;
  }
  return out;
}

function pine(x, y, h, color) {
  let d = '';
  for (let i = 0; i < 5; i++) {
    const top = y - h + i * h * 0.17, w = h * (0.07 + i * 0.045), low = top + h * 0.27;
    d += `M${x} ${top.toFixed(1)} L${(x + w).toFixed(1)} ${low.toFixed(1)} L${(x + w * 0.35).toFixed(1)} ${(low - 3).toFixed(1)} L${(x - w * 0.4).toFixed(1)} ${(low - 2).toFixed(1)} L${(x - w).toFixed(1)} ${(low + 2).toFixed(1)}Z`;
  }
  return `<path d="${d}M${x - h * 0.02} ${y - h * 0.15} h${h * 0.04} V${y} h${-h * 0.04}Z" fill="${color}"/>`;
}

function pines(y, h, seed, color, gap = 34, skip = () => false) {
  const r = seeded(seed);
  let out = '';
  for (let x = -10; x < 815; x += gap * (0.6 + r() * 0.8)) {
    const tall = h * (0.6 + r() * 0.6), low = y + r() * 10;
    if (!skip(x)) out += pine(Math.round(x), low, tall, color);
  }
  return out;
}

function grass(y, seed, color, tall = 16) {
  const r = seeded(seed);
  let d = '';
  for (let x = 0; x < 800; x += 9 + r() * 22) {
    const h = tall * (0.5 + r());
    d += `M${x.toFixed(0)} ${y} q${(r() * 8 - 4).toFixed(1)} ${(-h * 0.6).toFixed(1)} ${(r() * 14 - 7).toFixed(1)} ${(-h).toFixed(1)} q0 ${(h * 0.6).toFixed(1)} ${(2 + r() * 3).toFixed(1)} ${h.toFixed(1)}Z`;
  }
  return `<path d="${d}" fill="${color}"/>`;
}

const mist = (y, color, o = 0.45) => `<ellipse cx="250" cy="${y}" rx="420" ry="20" fill="${color}" opacity="${o}"/><ellipse cx="620" cy="${y + 12}" rx="360" ry="16" fill="${color}" opacity="${o * 0.8}"/>`;
const stars = (seed, count, low) => { const r = seeded(seed); return Array.from({ length: count }, () => `<circle cx="${(r() * 800).toFixed(0)}" cy="${(r() * low).toFixed(0)}" r="${(0.8 + r() * 1.5).toFixed(1)}" fill="#fff6dc" opacity="${(0.4 + r() * 0.6).toFixed(2)}"/>`).join(''); };
const glow = (x, y, r, color, id) => `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity=".75"/><stop offset=".45" stop-color="${color}" stop-opacity=".22"/><stop offset=".75" stop-color="${color}" stop-opacity=".05"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient><circle cx="${x}" cy="${y}" r="${r * 4}" fill="url(#${id})"/><circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const fireflies = (seed, count, y1, y2) => { const r = seeded(seed); return Array.from({ length: count }, () => { const x = (r() * 800).toFixed(0), y = (y1 + r() * (y2 - y1)).toFixed(0); return `<circle cx="${x}" cy="${y}" r="7" fill="#ffd76a" opacity=".22"/><circle cx="${x}" cy="${y}" r="2.2" fill="#fff0b8"/>`; }).join(''); };
const crystal = (x, y, h, lean, light, dark) => `<g transform="translate(${x} ${y}) rotate(${lean})"><path d="M0 0 L${-h * 0.16} ${-h * 0.2} L${-h * 0.13} ${-h * 0.8} L0 ${-h}Z" fill="${light}"/><path d="M0 0 L${h * 0.17} ${-h * 0.24} L${h * 0.12} ${-h * 0.76} L0 ${-h}Z" fill="${dark}"/></g>`;

// Landmarks stand around x=500 with their feet near y=322
const LANDMARKS = {
  harbor: `<path d="M560 60 L-60 -10 L-60 90Z" fill="#fff0c0" opacity=".28"/>
    <path d="M400 336 C420 290 452 262 482 252 L590 246 C640 262 690 290 820 300 V400 H400Z" fill="#34484d"/><path d="M400 336 C420 290 452 262 482 252 L520 250 L500 290 L462 336Z" fill="#4d6466"/>
    <path d="M530 252 L543 86 H577 L592 252Z" fill="#e6d6b8"/><path d="M566 252 L562 86 H577 L592 252Z" fill="#a8947a"/><path d="M540 122 L580 122 L583 156 L537 156Z M534 194 L586 194 L589 226 L531 226Z" fill="#a2442f"/><path d="M563 122 H580 L583 156 H564Z M565 194 H586 L589 226 H566Z" fill="#6f2a20"/>
    <path d="M536 86 h48 v-7 h-48Z" fill="#2a2a30"/><path d="M546 79 V52 h28 v27Z" fill="#ffe9a0"/><path d="M553 79 V52 M567 79 V52" stroke="#2a2a30" stroke-width="2.5"/><path d="M540 52 L560 30 L580 52Z" fill="#2a2a30"/><path d="M600 252 V226 L618 212 L638 226 V250Z" fill="#6b5a4a"/><path d="M612 250 v-14 h9 v14Z" fill="#ffd37a"/>`,
  cave: `<path d="M370 330 C368 250 408 170 470 134 C510 108 572 112 606 150 C654 190 676 260 680 330Z" fill="#46595a"/><path d="M370 330 C368 250 408 170 470 134 C500 116 536 114 566 124 C520 150 480 200 462 330Z" fill="#647a76"/>
    <path d="M452 330 C446 264 470 206 512 194 C560 184 598 246 598 330Z" fill="#101a1f"/><path d="M476 212 L484 250 L494 204 M520 194 L530 236 L542 196 M560 206 L566 240 L574 220" fill="#46595a"/>
    ${crystal(478, 330, 54, -10, '#9fe4e4', '#3f93a4')}${crystal(498, 330, 34, 8, '#9fe4e4', '#3f93a4')}${crystal(574, 330, 66, 9, '#b9f0e8', '#4aa0ad')}
    <path d="M440 158 C470 140 520 122 560 126 C540 140 520 138 508 152 C494 144 470 160 440 158Z M600 150 C622 170 640 196 650 224 C636 214 630 200 618 196 C616 180 606 170 600 150Z" fill="#5f7f45"/>`,
  meadow: `<path d="M470 330 L486 160 H554 L572 330Z" fill="#cbb48a"/><path d="M528 330 L526 160 H554 L572 330Z" fill="#8e7650"/><path d="M478 162 C480 118 558 118 562 162Z" fill="#5c3a2a"/><path d="M526 128 C546 132 560 144 562 162 H526Z" fill="#40261d"/>
    <path d="M508 330 v-40 a13 13 0 0 1 26 0 v40Z" fill="#3a251c"/><path d="M500 222 h16 v22 h-16Z" fill="#ffdf8a"/>
    <g class="blades" stroke="#4a3022" stroke-width="5" stroke-linecap="round"><path d="M520 150 L470 44 M520 150 L626 100 M520 150 L570 256 M520 150 L414 200"/><g fill="#f0e2bd" stroke-width="1.5" opacity=".95"><path d="M470 44 L492 34 L530 132 L518 138Z M626 100 L636 122 L538 160 L532 148Z M570 256 L548 266 L510 168 L522 162Z M414 200 L404 178 L502 140 L508 152Z"/></g></g><circle cx="520" cy="150" r="7" fill="#40261d"/>`,
  bridges: `<path d="M330 400 L342 262 L388 252 L404 400Z M640 400 L652 250 L760 240 L790 400Z" fill="#4a3541"/><path d="M640 400 L652 250 L690 247 L676 400Z M330 400 L342 262 L360 258 L356 400Z" fill="#745262"/>
    <path d="M340 262 C420 236 600 232 700 252 L700 274 C680 272 664 276 654 292 C640 262 600 258 580 292 C560 260 530 258 514 292 C496 258 462 258 446 294 C430 264 396 262 384 292 C374 276 356 280 340 286Z" fill="#8d6a68"/><path d="M340 262 C420 236 600 232 700 252 V258 C600 240 420 244 340 269Z" fill="#dba27c"/>
    <path d="M446 290 V400 h-12 V290Z M514 290 V400 h-14 V290Z M580 290 V400 h-14 V290Z" fill="#5d4350"/>
    <path d="M280 190 C400 158 640 150 830 176 V194 C780 184 752 186 736 206 C716 178 676 178 656 206 C636 176 596 174 574 204 C552 174 512 176 492 206 C472 180 436 182 416 210 C398 190 340 196 280 206Z" fill="#6c5060" opacity=".85"/><path d="M416 206 V252 h-9 V206Z M492 204 V244 h-9 V204Z M574 202 V240 h-9 V202Z M656 204 V244 h-9 V204Z M736 204 V244 h-9 V204Z" fill="#6c5060" opacity=".85"/>`,
  tower: `<path d="M462 332 L476 236 H562 L574 332Z" fill="#5d5478"/><path d="M526 332 L528 236 H562 L574 332Z" fill="#37304f"/><path d="M468 238 L480 142 H556 L572 238Z" fill="#6d6289"/><path d="M526 238 L530 142 H556 L572 238Z" fill="#403859"/><path d="M490 142 L510 66 H572 L560 142Z" fill="#7c709a"/><path d="M540 142 L550 66 H572 L560 142Z" fill="#4a4166"/>
    <path d="M500 68 L560 -14 L584 68Z" fill="#8a3b3f"/><path d="M548 68 L560 -14 L584 68Z" fill="#57232f"/><path d="M560 -14 V-34 L586 -26 L560 -18" fill="#e3a23e" stroke="#2a2238" stroke-width="2"/>
    <path d="M462 236 h114 v8 h-114Z M474 140 h98 v8 h-98Z" fill="#332c49"/><g fill="#ffcf6e"><path d="M524 88 a8 8 0 0 1 16 0 v20 h-16Z M500 170 a8 8 0 0 1 16 0 v22 h-16Z M512 272 a8 8 0 0 1 16 0 v20 h-16Z"/></g>
    <path d="M462 332 C470 290 478 262 474 226 C488 236 482 262 490 270 C500 258 506 240 500 206 C514 226 510 262 502 284 C496 304 496 318 500 332Z" fill="#46663f"/>`,
  mountain: `<path d="M300 340 L440 150 L474 176 L540 34 L590 112 L614 100 L800 340Z" fill="#3b4569"/><path d="M540 34 L590 112 L614 100 L800 340 H560 L586 230 L552 160Z" fill="#232a48"/>
    <path d="M540 34 L506 106 L524 98 L530 130 L548 104 L560 134 L572 108 L588 110Z" fill="#dfe8f4"/><path d="M440 150 L410 192 L428 188 L440 206 L452 180 L472 174Z" fill="#b9c8de"/>
    <path d="M652 -10 L620 54 L640 54 L606 126 L668 40 L646 42 L676 -10Z" fill="#fff3bd"/><path d="M520 332 L528 292 h22 l10 40Z" fill="#10152a"/><path d="M534 332 l4 -26 h7 l5 26Z" fill="#ffcf6e"/>`
};

const water = (y, color, light) => `<path d="M-10 ${y} H810 V400 H-10Z" fill="${color}"/><path d="M40 ${y + 16} h120 M210 ${y + 28} h90 M60 ${y + 44} h70 M330 ${y + 18} h60 M300 ${y + 52} h120" stroke="${light}" stroke-width="3" opacity=".5" stroke-linecap="round"/>`;

const PLACE_LOOKS = {
  harbor: { sky: ['#5f7f8c', '#e6b98c'], back: i => glow(230, 205, 26, '#ffe2a8', `${i}g`) + ridge(268, 60, 3, '#8ba0a0', 400) + ridge(288, 40, 8, '#6d888c', 400) + water(286, '#4a6f78', '#e9c79c'), front: mist(300, '#f1d9b6', 0.4), ground: ['#3d5450', '#22332f'], tuft: '#2b403a' },
  cave: { sky: ['#6fa0a4', '#dfe3bd'], back: i => glow(240, 100, 24, '#fff3c6', `${i}g`) + ridge(260, 110, 5, '#94b3a4', 400) + pines(290, 90, 2, '#6f9488', 26) + mist(280, '#dfe3bd', 0.5) + pines(312, 130, 9, '#476d62', 40, x => x > 380 && x < 680), front: mist(322, '#cfdcbc', 0.25), ground: ['#48683f', '#22361f'], tuft: '#2c4526' },
  meadow: { sky: ['#5e9bb5', '#f4dfa4'], back: i => glow(300, 110, 28, '#fff2bd', `${i}g`) + peaks(250, 130, 4, '#9db5b4', '#dfe8dc', 400) + ridge(276, 60, 6, '#a4b36c', 400) + pines(296, 50, 3, '#6c8a4c', 60) + ridge(306, 40, 2, '#87994a', 400), front: '', ground: ['#b39a45', '#5e5a26'], tuft: '#7d722f' },
  bridges: { sky: ['#7a4a63', '#f2a766'], back: i => glow(300, 170, 32, '#ffe3a4', `${i}g`) + peaks(262, 150, 7, '#a7687a', null, 400) + ridge(290, 60, 3, '#83505f', 400) + mist(300, '#f2b483', 0.45), front: '', ground: ['#5a3f3c', '#2c1e25'], tuft: '#3a272b' },
  tower: { sky: ['#2c2c55', '#c47e86'], back: i => stars(4, 40, 160) + glow(270, 120, 20, '#ffe9cf', `${i}g`) + ridge(270, 100, 9, '#6d5380', 400) + pines(300, 80, 5, '#4c3f66', 28) + mist(296, '#c98f98', 0.4), front: '', ground: ['#34434a', '#171f2b'], tuft: '#222f38' },
  mountain: { sky: ['#0e1430', '#4b5684'], back: i => stars(8, 60, 200) + glow(240, 90, 26, '#eef0dc', `${i}g`) + peaks(290, 170, 2, '#39436b', '#8896ba', 400), front: mist(318, '#7583ae', 0.35), ground: ['#2b3a50', '#101828'], tuft: '#1b273a' },
  list: { sky: ['#4f7f86', '#e8d7a0'], back: i => glow(520, 110, 28, '#fff0c0', `${i}g`) + peaks(260, 140, 6, '#7ea09c', '#dfe8dc', 400) + pines(300, 90, 7, '#4d7664', 30) + mist(300, '#e8dfb4', 0.4) + pines(318, 130, 12, '#325444', 70, x => x > 200 && x < 620), front: '', ground: ['#4a6a3c', '#22371f'], tuft: '#2e4826' }
};

function placeArt(id, { box = '0 0 800 400', fit = 'xMidYMax slice', key = 's' } = {}) {
  const p = PLACE_LOOKS[id], i = `${key}-${id}`;
  return `
<svg class="backdrop" viewBox="${box}" preserveAspectRatio="${fit}" aria-hidden="true">
  <defs><linearGradient id="${i}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sky[0]}"/><stop offset=".78" stop-color="${p.sky[1]}"/></linearGradient>
  <linearGradient id="${i}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.ground[0]}"/><stop offset="1" stop-color="${p.ground[1]}"/></linearGradient></defs>
  <rect x="-10" y="-300" width="820" height="700" fill="${p.sky[0]}"/><rect x="-10" width="820" height="400" fill="url(#${i}k)"/>${p.back(i)}
  ${id === 'harbor' ? `<g transform="translate(0 6)">${LANDMARKS.harbor}</g>` : LANDMARKS[id] || ''}${p.front}
  ${ridge(338, 22, 11, `url(#${i}f)`, 410, 0.4)}${grass(334, 5, p.tuft, 15)}${grass(396, 21, p.tuft, 34)}
</svg>`;
}

// ---------- Rooms ----------

const trunk = (x, w, color, light) => `<path d="M${x - w} 520 C${x - w * 0.5} 440 ${x - w * 0.45} 300 ${x - w * 0.5} -10 H${x + w * 0.5} C${x + w * 0.45} 300 ${x + w * 0.55} 440 ${x + w * 1.1} 520Z" fill="${color}"/><path d="M${x - w * 0.36} 500 C${x - w * 0.2} 380 ${x - w * 0.3} 200 ${x - w * 0.24} 0 M${x + w * 0.1} 500 C${x + w * 0.05} 360 ${x + w * 0.16} 180 ${x + w * 0.1} 0" stroke="${light}" stroke-width="4" fill="none" opacity=".35"/>`;

const ROOMS = {
  hollow: { sky: ['#6f9a80', '#dfe2a8'], ground: ['#6b5535', '#33261a'], art: i => `
    ${glow(420, 150, 34, '#fff6cf', `${i}g`)}${pines(340, 190, 3, '#7fa584', 34)}${pines(360, 260, 8, '#517a5c', 60)}${ridge(366, 22, 2, '#517a5c', 520)}
    <path d="M420 100 L250 380 H470Z M440 100 L500 380 H650Z" fill="#fff6cf" opacity=".22"/>
    <path fill-rule="evenodd" d="M-10 -10 H810 V400 H690 C716 300 690 150 610 92 C520 30 320 24 220 84 C124 146 96 300 124 400 H-10Z" fill="#2f2318"/>
    <path d="M124 400 C96 300 124 146 220 84 C320 24 520 30 610 92 C690 150 716 300 690 400 H664 C686 300 664 176 594 116 C510 58 330 54 238 106 C156 160 126 300 150 400Z" fill="#5a432b"/>
    <path d="M30 0 C60 100 40 220 70 380 M90 0 C100 60 90 120 100 160 M740 0 C716 120 752 240 730 380 M690 0 C690 40 700 70 712 110" stroke="#4a3623" stroke-width="9" fill="none"/>
    <path d="M200 90 C214 130 204 160 212 196 M300 52 C306 84 298 104 304 130 M560 66 C552 100 562 120 556 156 M630 110 C622 160 634 180 626 220" stroke="#5f7f45" stroke-width="4" fill="none"/><g fill="#7a9c50"><path d="M212 196 q-10 8 -4 20 q12 -6 4 -20 M206 150 q-14 0 -18 12 q14 2 18 -12 M304 130 q-8 8 -2 18 q10 -6 2 -18 M556 156 q-10 8 -3 20 q12 -6 3 -20 M626 220 q-10 8 -3 20 q12 -6 3 -20 M630 170 q14 0 18 12 q-14 2 -18 -12"/></g>` },
  glade: { sky: ['#0f2340', '#4d7a86'], ground: ['#365a48', '#13281f'], art: i => `${stars(5, 60, 220)}${glow(600, 110, 40, '#f4f0d8', `${i}g`)}${peaks(300, 170, 5, '#2f5268', '#7fa0ac', 520)}${pines(340, 130, 4, '#24485a', 26)}${mist(330, '#86b0b0', 0.35)}${pines(366, 280, 10, '#143038', 90, x => x > 210 && x < 620)}${fireflies(3, 16, 210, 400)}` },
  keep: { sky: ['#5a5470', '#e0a583'], ground: ['#6f675f', '#34303a'], art: i => `${glow(610, 190, 30, '#ffe2ae', `${i}g`)}${peaks(330, 150, 9, '#8a6a80', null, 520)}${pines(350, 90, 6, '#5c4a62', 30)}
    <path fill-rule="evenodd" d="M-10 -10 H470 L492 30 L486 70 L520 96 L516 150 L700 150 L720 60 L760 50 L770 -10 H810 V400 H-10Z M150 356 V190 C150 130 180 104 210 96 C240 104 270 130 270 190 V356Z M560 366 V260 C560 214 586 196 614 190 C642 196 668 214 668 260 V366Z" fill="#6e6676"/>
    <path d="M150 356 V190 C150 130 180 104 210 96 C200 110 166 134 166 192 V356Z M560 366 V260 C560 214 586 196 614 190 C604 204 576 218 576 262 V366Z" fill="#443e50"/>
    <path d="M20 60 h70 M60 130 h50 M340 80 h70 M310 170 h60 M390 230 h80 M20 240 h60 M330 310 h70 M700 230 h60 M60 320 h50 M440 140 h40" stroke="#565064" stroke-width="5" stroke-linecap="round"/>
    <path d="M-10 -10 H140 C132 40 116 60 118 110 C104 90 96 60 84 50 C80 90 70 120 58 150 C50 100 30 80 -10 90Z M400 -10 H470 L492 30 L486 70 C470 90 474 120 462 146 C452 110 430 90 432 50 C420 40 408 20 400 -10Z" fill="#4d6b42"/>` },
  crystal: { sky: ['#14183a', '#3a3f7a'], ground: ['#454a80', '#191a3a'], art: i => `<circle cx="400" cy="250" r="5" fill="none"/>${glow(400, 230, 60, '#5f74c4', `${i}g`).replace(/<circle[^>]*r="60"[^>]*>/, '')}
    <path d="M-10 -10 H810 V120 L770 70 L730 160 L690 60 L640 120 L590 40 L540 96 L470 30 L420 70 L350 26 L300 110 L250 50 L200 130 L150 60 L100 190 L60 80 L-10 150Z" fill="#0c0e26"/>
    ${crystal(90, 390, 250, 8, '#8fe6ea', '#2f7fa0')}${crystal(140, 392, 150, 20, '#b6f2ec', '#4aa0b8')}${crystal(40, 392, 170, -8, '#6fc8dc', '#25648a')}${crystal(210, 380, 90, 14, '#c9a7f2', '#6a49b0')}
    ${crystal(720, 390, 270, -9, '#c9a7f2', '#5a3da4')}${crystal(660, 392, 160, -20, '#e2c8fb', '#7c5cc4')}${crystal(775, 392, 180, 6, '#a583e2', '#46308a')}${crystal(590, 380, 86, -12, '#8fe6ea', '#2f7fa0')}${fireflies(7, 8, 130, 330).replace(/#ffd76a/g, '#9fe8ff').replace(/#fff0b8/g, '#e6fbff')}` },
  ledge: { sky: ['#3f74a4', '#f6cf9a'], ground: ['#8a7466', '#40333a'], art: i => `${glow(560, 170, 40, '#fff0c4', `${i}g`)}${peaks(330, 220, 3, '#7e8fac', '#f3ead8', 520)}${mist(300, '#fff0dc', 0.7)}${peaks(390, 170, 8, '#56678a', '#d8dfe6', 520)}${mist(352, '#fdeedd', 0.85)}${mist(326, '#fff6e8', 0.6)}
    <path d="M150 120 q14 -16 30 -4 q14 -14 32 0 q-18 -4 -30 10 q-14 -14 -32 -6Z M250 80 q9 -11 20 -3 q10 -9 21 0 q-12 -3 -20 7 q-9 -9 -21 -4Z" fill="#33405e"/>` }
};

function roomArt(id) {
  const p = ROOMS[id], i = `r-${id}`;
  return `<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs><linearGradient id="${i}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sky[0]}"/><stop offset=".75" stop-color="${p.sky[1]}"/></linearGradient><linearGradient id="${i}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.ground[0]}"/><stop offset="1" stop-color="${p.ground[1]}"/></linearGradient></defs>
  <rect x="-10" y="-400" width="820" height="420" fill="${p.sky[0]}"/><rect x="-10" width="820" height="500" fill="url(#${i}k)"/>${p.art(i)}
  ${ridge(384, 18, 4, `url(#${i}f)`, 510, 0.4)}${['hollow', 'glade'].includes(id) ? grass(382, 9, p.ground[1], 16) + grass(498, 14, p.ground[1], 34) : ''}</svg>`;
}
