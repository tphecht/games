// The mermaid lagoon: a beach on the left, and the sea on the right where people turn into mermaids.
import { E, O, R, P, L, G, star, heart, flower, cloud, many, tint } from '../gfx.js';
import { hills, balloon, box, shaker, sky, stars, slide, shelf } from '../kit.js';
import { W, make, remove, release, burst, after, rand, pick, feel, changed, inWater } from '../world.js';
import { sound } from '../sound.js';
import { friends, look as anyLook } from '../actions.js';
import { THINGS } from '../things.js';
import { isBeing } from '../actors.js';

const WH = '#fff', D = '#4b2a5b', TOP = 440, SEA = 1230;
const coral = (x, y, s, c) => G(`translate(${x} ${y}) scale(${s})`, L('M0 0V-70M0-34Q-34-40-36-84M0-26Q32-34 36-70M0-60Q-14-80-10-104M0-60Q16-78 14-98M-34-64Q-52-70-54-90M34-52Q52-56 56-76', c, 15));
const weed = (x, y, h, c) => L(`M${x} ${y}q-22 ${-h * .25} 0 ${-h * .5}t0 ${-h * .5}`, c, 13);
const look = () => R(0, 0, 3100, 1000, 0, 'url(#day)') + cloud(520, 210, 1) + cloud(1500, 130, 1.1) + cloud(2380, 200, .9) + cloud(2850, 110, .8) + P('M2500 442C2560 330 2620 300 2690 300C2780 300 2840 380 2900 442Z', '#a3dd8a') + P('M2690 300C2720 340 2700 400 2760 442H2900C2840 380 2780 300 2690 300Z', '#8ccc77')
  + R(0, 430, 1400, 300, 0, '#5fd3e8') + many(9, i => L(`M${40 + i * 150} ${480 + (i % 3) * 44}q20-9 40 0t40 0`, WH, 4, 'opacity=".6"'))
  + R(SEA, TOP, 1870, 560, 0, 'url(#sea)') + P('M0 700C300 660 640 690 900 700C1080 706 1180 720 1230 800C1260 870 1300 930 1400 960V1000H0Z', '#ffefc9') + P('M0 730C300 690 640 716 900 730C1080 736 1160 750 1200 830C1230 900 1290 950 1390 976V1000H0Z', 'url(#sand)')
  + P('M1300 1000C1500 930 1800 940 2100 950C2500 962 2800 930 3100 940V1000Z', '#f2d9a0') + many(7, i => P(`M${1450 + i * 240} ${TOP}L${1380 + i * 240} 1000H${1470 + i * 240}L${1490 + i * 240} ${TOP}Z`, WH, 'opacity=".09"'))
  + P('M1290 960C1330 860 1420 850 1450 960Z', '#6f8fc9') + P('M2360 960C2400 800 2560 790 2600 960Z', '#5b78b8') + P('M2540 960C2580 870 2690 870 2720 960Z', '#6f8fc9')
  + coral(1390, 962, 1, '#ff8fa8') + coral(1760, 965, .8, '#ffb04a') + coral(2290, 965, 1.1, '#c98bff') + coral(2990, 958, 1.2, '#ff8fa8') + weed(1560, 965, 210, '#4fbf8a') + weed(1590, 965, 150, '#3fa87a') + weed(2030, 965, 180, '#4fbf8a') + weed(2700, 960, 230, '#3fa87a') + weed(2735, 960, 160, '#4fbf8a')
  + many(16, i => E((i * 173) % 1180 + 20, 790 + (i * 71) % 190, 5, 3, '#e3b56a')) + [[90, 770], [1010, 985]].map(([x, y]) => G(`translate(${x} ${y}) rotate(20) scale(.6)`, THINGS.starfish.a('0'))).join('');

const palmArt = P('M-20 0C-14-120 0-220 44-330L76-318C40-220 28-110 28 0Z', '#b98652') + many(6, i => L(`M${-14 + i * 9} ${-40 - i * 48}q20 8 38-2`, '#9a6a42', 5)) + many(6, i => P('M0 0Q60-70 170-30Q90-34 0 0Z', i % 2 ? '#5fbd62' : '#4aa851', `transform="translate(60 -326) rotate(${-200 + i * 45})"`)) + O(40, -312, 17, '#8a5a3b') + O(74, -308, 17, '#7a4f30') + O(56, -296, 15, '#9a6a42');
const palm = shaker('palm', 610, 830, () => palmArt, [-90, -440, 300, 440], [['coconut'], ['coconut'], ['banana']], 'leaves', 800);
const hammock = {
  id: 'hammock', x: 830, y: 850, z: 806, hit: [-150, -200, 300, 120], s: {}, offset: f => [Math.sin(W.t * 1.4) * (f.kids.length ? 16 : 6), 0], look: () => L('M170 0V-250', '#b98652', 20) + L('M-232-210L-150-150M170-210L140-150', '#fff3dc', 6) + P('M-160-160Q0-50 150-160L140-140Q0-80-150-140Z', '#ffb3d9'), front: () => P('M-160-160Q0-56 150-160C120-60 60-46 0-46C-60-46-130-60-160-160Z', '#ff8fc4') + L('M-120-116Q0-60 114-116M-96-88Q0-52 90-88', '#ffe08a', 7),
  seats: [{ x: 122, y: -122, pose: 'lie', reach: 150 }], tap: f => { sound.sea(); for (const k of f.kids) feel(k, 'happy'); },
};
const castle = {
  id: 'sandcastle', x: 990, y: 930, z: 925, keep: true, s: { n: 1 }, key: s => s.n, hit: [-110, -220, 220, 220],
  look: s => { const c = '#f0c479', d = '#dba95c', t = (x, w, h) => R(x, -h, w, h, 4, c) + R(x + w - 12, -h, 12, h, 3, d) + many(3, i => R(x + i * w / 3 + 1, -h - 12, w / 3 - 5, 15, 2, c)); return E(0, 0, 118, 16, d) + (s.n > 0 ? R(-60, -56, 120, 56, 6, c) + P('M-16 0V-22Q0-40 16-22V0Z', '#a8753a') : E(0, -8, 60, 16, c)) + (s.n > 1 ? t(-94, 50, 100) + t(44, 50, 100) : '') + (s.n > 2 ? t(-30, 60, 130) + O(0, -98, 10, '#a8753a') : '') + (s.n > 3 ? L('M0-140V-196', '#8a5a3b', 5) + P('M0-196L44-182L0-168Z', '#ff6fae') + G('translate(-70 -112) scale(.6)', THINGS.shell.a('0')) + G('translate(70 -112) scale(.6)', THINGS.starfish.a('2')) : ''); },
  tap(f) { f.s.n = (f.s.n + 1) % 5; sound.dig(); burst('dust', f.x, f.y - 50, 14); if (f.s.n === 4) { sound.tada(); burst('star', f.x, f.y - 190, 14); for (const o of friends()) if (Math.abs(o.x - f.x) < 500) { o.cheer = 1; feel(o, 'star'); } } else if (!f.s.n) sound.splash(); changed(); },
};
const mound = (i, x, y) => ({ id: `mound${i}`, x, y, z: y - 5, s: { d: 0 }, key: s => s.d, hit: [-60, -46, 120, 56], look: s => s.d ? E(0, 0, 60, 14, '#dba95c') + E(0, 0, 44 + s.d * 3, 9, '#a8753a') + (s.d > 1 ? star(0, -4, 11, '#ffd24a') : '') : P('M-60 2Q0-62 60 2Q0 14-60 2Z', '#f0c479') + L('M-12-30L12-12M12-30L-12-12', '#d9534f', 6),
  tap(f) { sound.dig(); burst('dust', f.x, f.y - 10, 14); if (++f.s.d < 3) return; f.s.d = 0; const k = pick(['gem', 'coin', 'shell', 'starfish', 'pearl', 'crown', 'coin', 'dragonegg', 'gem', 'bone']); if (W.all.filter(o => o.place === f.place && !o.at && o.k === k).length > 3) return; const o = make(k, anyLook(THINGS[k].n), f.x, f.y - 20); release(o, rand(-140, 140), -820); sound.tada(); burst('star', f.x, f.y - 40, 10); } });
const lounger = { id: 'lounger', x: 385, y: 850, z: 815, hit: [-150, -70, 300, 70], look: () => L('M130 0V-330', '#fff', 9) + P('M-50-300C-30-420 290-420 310-300Q270-318 220-300Q175-318 130-300Q85-318 40-300Q-10-318-50-300Z', '#ff6fae') + P('M40-300C50-380 110-390 130-390C150-390 210-380 220-300Q175-318 130-300Q85-318 40-300Z', '#fff3c4') + L('M-120-40L-130 0M110-40L120 0', WH, 9) + P('M-190-96L-130-52H140V-34H-140L-206-84Z', '#5fc8e8'), seats: [{ x: 116, y: -74, pose: 'lie', reach: 130 }], tap: () => sound.sea() };
const shack = { id: 'shack', x: 1080, y: 776, z: 760, hit: [-20, -60, 40, 50], look: () => R(-120, -260, 14, 260, 4, '#b98652') + R(106, -260, 14, 260, 4, '#b98652') + R(-130, -112, 260, 112, 8, '#d9a066') + many(5, i => L(`M${-104 + i * 52}-100V-8`, '#c4854a', 5)) + R(-142, -124, 284, 18, 8, '#f2c98a') + R(-116, -204, 232, 12, 4, '#c4854a') + P('M-160-252L-110-330H110L160-252' + many(8, () => 'q-20 26-40 0') + 'Z', '#ffd97a') + L('M-90-320L-120-262M-30-320L-42-262M30-320L42-262M90-320L120-262', '#e8b84a', 5) + heart(0, -56, 20, '#ff8fc4'), shelves: [{ x0: -130, x1: 130, y: -122 }, { x0: -110, x1: 110, y: -202 }], tap: () => sound.ding() };

// ---------- on the water ----------
const ship = {
  id: 'ship', x: 1790, y: TOP + 46, z: 700, hit: [-230, -140, 460, 160], s: {}, turn: f => Math.sin(W.t * 1.1) * (f.kids.length ? .045 : .012), offset: f => [Math.sin(W.t * .7) * (f.kids.length ? 46 : 7), Math.sin(W.t * 1.4) * 7 + (f.rock > 0 ? Math.sin(W.t * 14) * 9 * f.rock : 0)],
  look: () => L('M0-60V-400', '#8a5a3b', 16) + P('M12-392C130-370 150-250 124-172H12Z', WH) + P('M-12-380C-110-350-120-240-104-172H-12Z', '#ffe3f0') + heart(66, -270, 32, '#ff8fc4') + P('M0-430L80-408L0-386Z', '#9b6bf0') + R(-190, -126, 380, 12, 5, '#d9a066') + L('M-190-124V-160M190-124V-160', '#d9a066', 9),
  front: () => P('M-250-134C-220-120-200-110-196-100H204C216-120 236-150 270-160C262-60 216 20 150 20H-140C-206 20-240-60-250-134Z', '#c4753a') + P('M-228-60C-210 0-180 20-140 20H150C200 20 230-10 250-66C100-40-120-40-228-60Z', '#a85c2c') + L('M-196-98H206', '#ffd24a', 11) + [-120, -40, 40, 120].map(x => O(x, -52, 19, '#ffd24a') + O(x, -52, 12, '#6b3a24')).join('') + P('M262-162Q300-190 292-214Q276-196 256-180Z', '#ffd24a'),
  seats: [-130, -44, 44, 130].map(x => ({ x, y: -112, pose: 'sit', reach: 95 })), shelves: [], tick(f, dt) { if (f.rock > 0) f.rock -= dt * .7; }, sat: f => { f.rock = .6; },
  tap(f) { f.rock = 1; sound.boom(); burst('confetti', f.x - 160, f.y - 120, 24); burst('confetti', f.x + 160, f.y - 120, 24); for (const k of f.kids) { feel(k, 'laugh', 2); k.cheer = 1; } },
};
const dolphin = {
  id: 'dolphin', x: 2280, y: TOP + 20, z: 690, s: {}, hit: [-110, -60, 220, 120], light: () => null,
  paint(c, f, t) {
    const j = f.jump, k = j ? (f.jump += .011) : 0; if (k >= 1) { f.jump = 0; burst('drop', f.x + 170, TOP, 18); sound.splash(); }
    c.save(); if (j) { c.translate(-170 + k * 340, -Math.sin(k * Math.PI) * 300); c.rotate(-.9 + k * 1.8); } else c.translate(0, 16 + Math.sin(t * 1.6) * 6);
    const s = f.dol ??= new Path2D('M-104 4C-80-50 20-70 84-22C100-20 122-12 124-4C116 6 96 6 82 6C50 34-30 40-70 20C-86 30-104 46-124 44C-114 28-116 14-132 0C-118-6-108-2-104 4Z');
    c.fillStyle = '#7fb0e8'; c.fill(s); c.fillStyle = '#6a9bd6'; c.beginPath(); c.moveTo(-20, -48); c.quadraticCurveTo(-34, -86, -58, -92); c.quadraticCurveTo(-54, -60, -56, -36); c.fill(); c.fillStyle = '#e3f0ff'; c.beginPath(); c.ellipse(20, 14, 52, 12, -.08, 0, 7); c.fill(); c.fillStyle = D; c.beginPath(); c.arc(76, -16, 5.5, 0, 7); c.fill(); c.strokeStyle = '#4f7fbf'; c.lineWidth = 3; c.beginPath(); c.moveTo(118, -4); c.quadraticCurveTo(100, 4, 88, -2); c.stroke(); c.restore();
  },
  seats: [{ x: -10, y: -34, pose: 'ride', reach: 120, move(f) { const k = f.jump || 0; return k ? [-170 + k * 340, -Math.sin(k * Math.PI) * 300 - 46] : [-10, -30 + Math.sin(W.t * 1.6) * 6]; } }], sat: f => leap(f), tap: f => leap(f),
};
const leap = f => { if (f.jump) return; f.jump = .001; sound.squeak(); sound.splash(); burst('drop', f.x - 170, TOP, 16); for (const k of f.kids) feel(k, 'laugh', 2.5); };

// ---------- under the water ----------
const chest = box('treasure', 1540, 958, 170, 130, { z: 940, shelves: [-34], says: 'sparkle', light: f => f.s.open ? [0, -70, 180, '#ffe680', .7] : null,
  closed: R(-85, -80, 170, 80, 8, '#a8692a') + P('M-85-76Q-85-126 0-126Q85-126 85-76Z', '#c4854a') + R(-85, -84, 170, 12, 0, '#ffd24a') + R(-60, -122, 14, 120, 3, '#ffd24a') + R(46, -122, 14, 120, 3, '#ffd24a') + R(-15, -96, 30, 34, 6, '#ffd24a') + O(0, -80, 5, D),
  open: P('M-85-80Q-85-176 0-176Q85-176 85-80Z', '#c4854a') + P('M-70-82Q-70-160 0-160Q70-160 70-82Z', '#6b3a24') + R(-78, -84, 156, 54, 0, '#6b3a24') + many(9, i => E(-64 + i * 16, -40 - (i % 3) * 5, 14, 9, i % 2 ? '#ffd24a' : '#ffc02e')) + R(-85, -38, 170, 38, 8, '#a8692a') + R(-60, -38, 14, 38, 3, '#ffd24a') + R(46, -38, 14, 38, 3, '#ffd24a'),
  opened(f) { burst('bubble', f.x, f.y - 90, 14); if (f.s.open && !W.all.some(o => o.on?.f === f)) { const o = make(pick(['gem', 'coin', 'pearl', 'crown']), '0', f.x, f.y - 90); o.y = f.y - 34; o.on = f.place.surfaces?.find(s => s.f === f); o.rest = true; o.z = 940.5; } } });
const clam = box('clam', 1960, 960, 170, 120, { z: 941, shelves: [-30], light: f => f.s.open ? [0, -44, 130, '#ffe3ff', .7] : null,
  closed: P('M-86-14C-90-80-40-106 0-106C40-106 90-80 86-14Z', '#ff9ecb') + L('M0-102V-22M-26-98L-40-22M26-98L40-22M-52-82L-70-24M52-82L70-24', '#e87fb0', 5) + P('M-88-20Q0 6 88-20Q80 6 40 6H-40Q-80 6-88-20Z', '#ffc4de'),
  open: P('M-86-30C-100-120-46-150 0-150C46-150 100-120 86-30Z', '#ff9ecb') + P('M-72-34C-80-108-38-134 0-134C38-134 80-108 72-34Z', '#d9609c') + P('M-88-34Q0-14 88-34Q84 6 40 6H-40Q-84 6-88-34Z', '#ffc4de') + E(0, -32, 74, 9, '#fff0f8') });
const octopus = {
  id: 'octopus', x: 2480, y: 800, z: 930, s: {}, hit: [-130, -160, 260, 230], offset: f => [0, Math.sin(W.t * 1.1) * 8],
  paint(c, f, t) { const notes = f.notes ??= Array(8).fill(0); c.lineCap = 'round'; for (let i = 0; i < 8; i++) { notes[i] = Math.max(0, notes[i] - .03); const x = -84 + i * 24, up = notes[i]; c.strokeStyle = i % 2 ? '#ff9f6b' : '#ff8656'; c.lineWidth = 25; c.beginPath(); c.moveTo(x * .55, -36); c.quadraticCurveTo(x * 1.1, 10, x * 1.25 + Math.sin(t * 2 + i) * 6, 50 - up * 26); c.stroke(); c.fillStyle = ['#ff6fae', '#ffab4a', '#ffe066', '#6fdc8c', '#5fd3e8', '#5fb8ff', '#a77bff', '#ff8fc4'][i]; c.beginPath(); c.ellipse(x * 1.25, 68, 14, 7, 0, 0, 7); c.fill(); } },
  front: () => P('M-74-40C-96-170 96-170 74-40Q0 6-74-40Z', '#ff9f6b') + E(-28, -124, 20, 11, '#ffc4a0', 'opacity=".8" transform="rotate(-24 -28 -124)"') + O(-25, -74, 14, WH) + O(25, -74, 14, WH) + O(-23, -72, 8, D) + O(27, -72, 8, D) + O(-20, -76, 3, WH) + O(30, -76, 3, WH) + L('M-15-48Q0-34 15-48', '#a83f2e', 5) + E(-44, -54, 10, 7, '#ff6f7f', 'opacity=".6"') + E(44, -54, 10, 7, '#ff6f7f', 'opacity=".6"'),
  tap(f, x) { play(f, x); }, slide(f, x) { const i = arm(x); if (f.last !== i || W.t - f.rang > .3) play(f, x); },
};
const arm = x => Math.max(0, Math.min(7, Math.round((x / 1.25 + 84) / 24)));
const play = (f, x) => { const i = arm(x); f.last = i; f.rang = W.t; f.notes[i] = 1; sound.xylo([72, 74, 76, 77, 79, 81, 83, 84][i]); burst('note', f.x + (-84 + i * 24) * 1.25, f.y + 20, 1); for (const o of friends()) if (Math.abs(o.x - f.x) < 500 && Math.random() < .2) feel(o, 'happy'); };
const jelly = (i, x, y, c) => ({ id: `jelly${i}`, x, y, z: 650, s: {}, hit: [-46, -60, 92, 130], offset: f => [Math.sin(W.t * .5 + i) * 30, Math.sin(W.t * 1.2 + i * 2) * 22], light: f => [Math.sin(W.t * .5 + i) * 30, Math.sin(W.t * 1.2 + i * 2) * 22 - 20, f.lit > 0 ? 170 : 100, c, .7],
  paint(cx, f, t) { cx.strokeStyle = c; cx.lineWidth = 6; cx.lineCap = 'round'; for (let k = 0; k < 4; k++) { cx.beginPath(); cx.moveTo(-26 + k * 17, -4); cx.quadraticCurveTo(-26 + k * 17 + Math.sin(t * 3 + k) * 14, 26, -26 + k * 17 + Math.sin(t * 3 + k + 1) * 10, 58); cx.stroke(); } if (f.lit > 0) f.lit -= .016; },
  front: () => P('M-44 0C-50-76 50-76 44 0Q33 11 22 0Q11 11 0 0Q-11 11-22 0Q-33 11-44 0Z', c) + E(-14, -36, 11, 7, WH, 'opacity=".6"') + O(-13, -14, 4, D) + O(13, -14, 4, D) + L('M-6-8q6 6 12 0', D, 3), tap(f) { f.lit = 4; sound.sparkle(); burst('bubble', x, y, 6); } });
const seahorse = {
  id: 'seahorse', x: 2130, y: 760, z: 660, s: { a: .2 }, hit: [-70, -150, 150, 220],
  look: () => P('M10-138C-34-142-46-96-22-74C-54-40-46 26 2 40C22 48 20 70 4 70C-8 70-10 58-4 54C-22 56-20 84 6 86C38 86 48 46 20 26C-4 8 0-30 14-46C38-60 42-84 34-96L66-88Q74-98 62-106L36-118Q30-136 10-138Z', '#ffc93c') + O(18, -112, 6, D) + O(20, -114, 2, WH) + P('M-30-70C-66-74-70-40-44-30C-46-46-40-58-30-70Z', '#ff9f45') + P('M-12-134L-22-156L2-142L8-162L20-140Z', '#ff9f45') + L('M-26-20Q-10-14 4-20M-28 4Q-12 8 4 0', '#f2a92a', 5),
  offset: f => { const k = W.t * f.s.a * 2, r = f.kids.length || f.s.a > .3 ? 1 : .25; return [Math.sin(k) * 260 * r, Math.sin(k * 2) * 46 * r]; }, seats: [{ x: -34, y: -40, pose: 'ride' }], sat: f => { f.s.a = .6; sound.bubble(); }, tap: f => { f.s.a = f.s.a > .3 ? .2 : .6; sound.bubble(); burst('bubble', f.x, f.y, 9); },
};
const vent = { id: 'vent', x: 2850, y: 958, z: 940, s: {}, hit: [-70, -80, 140, 90], look: () => P('M-64 0C-56-40-40-70-34-74H34C40-70 56-40 64 0Z', '#5b78b8') + E(0, -74, 34, 10, '#2f4a80') + O(-34, -20, 8, '#4a669f') + O(26, -34, 9, '#4a669f'), tap(f) { f.on = 3.5; sound.bubble(); sound.fizz(); },
  tick(f, dt) { if (!(f.on > 0)) { if (Math.random() < dt) burst('bubble', f.x, f.y - 80, 1); return; } f.on -= dt; if (Math.random() < dt * 40) burst('bubble', f.x + rand(-50, 50), f.y - 80, 1, { vy: -420, size: rand(8, 26), life: 1.5 }); for (const o of W.all) if (!o.at && !o.drag && o.place === f.place && inWater(o) && Math.abs(o.x - f.x) < 130) { o.vy -= 1500 * dt; if (isBeing(o)) feel(o, 'laugh', .6); } } };
const waterSlide = slide('waterslide', 1130, 470, [[-10, -40], [40, -34], [110, -14], [190, 40], [240, 96]], { z: 640, look: () => R(-70, -14, 70, 300, 6, '#d9a066') + many(5, i => L(`M-62 ${30 + i * 52}H-8`, '#b98652', 9)) + R(-90, -30, 100, 18, 7, '#f2c98a') + L('M-4-26C80-30 150-6 246 100', '#ff8fc4', 38) + L('M-4-32C80-36 150-12 246 94', '#bff0ff', 20), hit: [-90, -40, 100, 300], tap: () => { sound.splash(); burst('drop', 1370, 560, 14); } });

const p = {
  id: 'lagoon', w: 3100, start: 1250, color: '#a9e2fb', outdoors: true, horizon: TOP, look, roof: () => 30, water: { x0: SEA + 20, x1: 3100, y0: TOP, y1: 965 },
  floors: [{ x0: 0, x1: 1240, y0: 800, y1: 980 }, { x0: 1240, x1: 3100, y0: 925, y1: 975 }],
  fixtures: [balloon(165, 960), sky(830, 140), lounger, palm, hammock, shack, castle, mound(1, 560, 930), mound(2, 730, 965), mound(3, 400, 965), waterSlide, ship, dolphin, chest, clam, octopus, jelly(1, 1420, 640, '#ff9ecb'), jelly(2, 2700, 620, '#c9a6ff'), jelly(3, 2960, 700, '#8fffe0'), seahorse, vent],
  stuff: [['bucket', '0', 860, 960], ['shovel', '2', 900, 975], ['ball', '3', 640, 900], ['floatring', '0', 1090, 965], ['floatring', '2', 1480, TOP + 30], ['shell', '1', 300, 975], ['shell', '3', 480, 985], ['sunnies', '3', 380, 900], ['smoothie', '1', 990, 654], ['smoothie', '8', 1050, 654], ['popsicle', '0', 1110, 654], ['popsicle', '3', 1160, 654], ['coconut', '', 1010, 574], ['watermelon', '', 1080, 574], ['banana', '', 1150, 574], ['duck', '', 1590, TOP + 25], ['piratehat', '', 1200, 850],
    ['gem', '2', 1510, 924], ['coin', '', 1570, 924], ['pearl', '', 1960, 930], ['tiara', '2', 2290, 940], ['fish', '0', 2060, 600], ['fish', '3', 2600, 740], ['starfish', '1', 1840, 960], ['shell', '4', 2660, 955], ['trumpet', '', 1700, 958]],
  folk: [['p', '12913111', 1660, 800], ['penguin', '', 700, 890], ['p', '386a0131', 1790, 480, 'ship', [['piratehat', '', 'hat']]]],
  waiting: [['p', '5a2d4101', 2330, 850]],
  over(c, t) {
    c.save(); c.globalAlpha = .13; c.fillStyle = '#3f9fe0'; c.beginPath(); for (const [x, y] of [[SEA + 4, TOP + 8], [SEA + 4, 810], [1262, 880], [1310, 940], [1400, 965], [1500, 1000], [3100, 1000], [3100, TOP + 8]]) c.lineTo(x, y); c.fill(); c.globalAlpha = 1;
    for (const [amp, y, color] of [[7, 0, 'rgba(255,255,255,.75)'], [9, 9, 'rgba(143,227,245,.55)']]) { c.fillStyle = color; c.beginPath(); c.moveTo(SEA - 60, TOP + 30); for (let x = SEA - 60; x <= 3100; x += 26) c.lineTo(x, TOP + y + Math.sin(x * .018 + t * 2 + y) * amp); for (let x = 3100; x >= SEA - 60; x -= 26) c.lineTo(x, TOP + y + 9 + Math.sin(x * .018 + t * 2 + y) * amp); c.fill(); }
    c.restore();
  },
};
p.behind = stars(p);
export default p;
