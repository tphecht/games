// The meadow: a stable, trees to shake, a swing, a trampoline, a pond, a garden to grow, a campfire and a slide.
import { E, O, R, P, L, G, star, heart, flower, cloud, many, tint } from '../gfx.js';
import { tree, hills, balloon, box, shaker, swing, trampoline, slide, sky, stars, roast, fire } from '../kit.js';
import { W, make, remove, release, burst, after, rand, pick, feel, info, changed, place, where } from '../world.js';
import { sound } from '../sound.js';
import { friends, look as anyLook } from '../actions.js';
import { FLOWERS } from '../things.js';

const WH = '#fff', D = '#4b2a5b', LINE = 800;
const mushroom = (x, y, s, c) => G(`translate(${x} ${y}) scale(${s})`, P('M-12 0C-14-20-12-30-10-40H10C12-30 14-20 12 0Z', '#fff3dc') + P('M-40-36C-40-84 40-84 40-36Q0-24-40-36Z', c) + O(-16, -54, 7, WH) + O(14, -58, 8, WH) + O(2, -42, 5, WH));

const look = () => R(0, 0, 3100, 1000, 0, 'url(#day)') + cloud(420, 180, 1.1) + cloud(1750, 130, .9) + cloud(2350, 220, 1.2) + cloud(2900, 120, .8)
  + hills(700, 3100, '#c4ecb0', 640, 190) + G('translate(2280 590)', R(-34, -70, 68, 90, 0, '#f3e6fb') + R(-60, -44, 26, 64, 0, '#e6d6f5') + R(34, -44, 26, 64, 0, '#e6d6f5') + P('M-42-70L0-130L42-70ZM-66-44L-47-86L-28-44ZM28-44L47-86L66-44Z', '#ff9fcb'))
  + hills(760, 3100, '#a3dd8a', 520, 130) + many(14, i => tree(60 + i * 233, 740 + (i % 3) * 14, .34 + (i % 3) * .06, ['#7fcf78', '#6cc268', '#8ed67a'][i % 3]))
  + R(0, 770, 3100, 230, 0, 'url(#grass)') + P('M0 772' + many(62, i => `q12-22 25 0q12-16 25 0`) + 'V800H0Z', '#8edb74')
  + P('M150 1000C500 900 900 960 1300 880C1700 810 2100 930 3100 850V900C2300 980 1900 880 1500 930C1100 980 800 1000 600 1000Z', '#e9d9a0', 'opacity=".75"')
  + many(46, i => flower((i * 271) % 3080 + 10, 810 + (i * 67) % 180, 8 + i % 4, ['#ff8fc4', WH, '#ffd24a', '#c9a6ff'][i % 4])) + many(30, i => L(`M${(i * 419) % 3060 + 20} ${830 + (i * 83) % 160}l-5-16m7 16l4-18m2 18l9-13`, '#4aa851', 4));

const stable = {
  id: 'stable', x: 560, y: LINE + 16, z: 790, hit: [-90, -200, 180, 200], shelves: [{ x0: -170, x1: 170, y: -234, big: true }], light: () => W.night ? [0, -300, 260, '#ffd98a', .6] : null,
  look: () => R(-200, -330, 400, 330, 6, '#f2667a') + many(9, i => L(`M${-178 + i * 44}-330V0`, '#d94f66', 4)) + P('M-236-322L-150-440L0-500L150-440L236-322L210-300L136-408L0-462L-136-408L-210-300Z', WH) + P('M-196-326L-134-410L0-464L134-410L196-326Z', '#e85870')
    + P('M-190-240V-322L-128-400L0-446L128-400L190-322V-240Z', '#7a3a4f') + O(0, -400, 17, '#ffe08a') + R(-196, -240, 392, 16, 5, '#c98a4a') + many(9, i => E(-160 + i * 40, -240, 28, 12, i % 2 ? '#ffd97a' : '#f2c45a'))
    + R(-112, -206, 224, 206, 0, '#6b3347') + E(0, -4, 104, 26, '#f2c45a') + E(-40, -14, 50, 18, '#ffd97a') + P('M-112-206H-190V0H-112Z', '#fff') + P('M112-206H190V0H112Z', '#fff') + [-151, 151].map(x => R(x - 31, -198, 62, 88, 3, '#f2667a') + R(x - 31, -98, 62, 90, 3, '#f2667a') + L(`M${x - 28}-194L${x + 28}-114M${x + 28}-194L${x - 28}-114M${x - 28}-94L${x + 28}-12M${x + 28}-94L${x - 28}-12`, WH, 7)).join('') + star(0, -350, 0, WH),
  tap(f) { sound[pick(['neigh', 'moo', 'chirp'])](); burst('leaf', f.x, f.y - 80, 9, { color: '#ffd97a' }); },
};
const appleTree = shaker('appletree', 1030, LINE + 30, () => tree(0, 0, 1.55, '#5fbd62') + [[-70, -290], [-20, -340], [50, -300], [90, -250], [-100, -240], [10, -260]].map(([x, y]) => O(x, y, 15, '#f2495c') + O(x - 4, y - 5, 4, '#ff8f9c')).join(''), [-130, -430, 260, 300], [['apple'], ['apple'], ['apple'], ['goldapple']]);
const swingTree = { id: 'swingtree', x: 1330, y: LINE + 8, z: 780, look: () => P('M-190 0C-176-160-190-320-180-420H-140C-146-300-136-160-120 0Z', '#9a6a42') + P('M-170-380C-60-440 60-430 190-396L184-374C60-400-60-404-160-340Z', '#9a6a42') + O(-190, -450, 90, '#53aa57') + O(-90, -500, 104, '#5fbd62') + O(40, -490, 92, '#53aa57') + O(140, -440, 72, '#5fbd62') + O(-150, -400, 50, '#6cc96c') + O(-30, -440, 60, '#6cc96c') + E(-110, -550, 44, 20, '#8edb84', 'opacity=".7"'), shelves: [] };
const owlHole = box('owlhole', 1174, LINE - 170, 70, 80, { z: 781, shelves: [-10], hit: [-34, -76, 68, 76], closed: E(0, -38, 30, 36, '#7a4f30') + E(0, -38, 22, 28, '#b8834f') + O(12, -36, 4, '#ffd24a'), open: E(0, -38, 30, 36, '#7a4f30') + E(0, -38, 24, 30, '#3d2418') });
const canopy = {
  id: 'canopy', x: 1800, y: 330, z: 778, hit: [-190, -120, 380, 180], s: {},
  look: () => P('M-22 490C-10 330-14 200-70 40L-40 30C-10 110 0 150 4 190C16 130 40 80 72 30L98 44C50 160 36 320 46 490Z', '#a8744a') + P('M-250 40C-290-50-170-110-110-84C-70-150 80-150 112-84C190-110 290-40 246 40C200 74-200 74-250 40Z', '#4aa851') + P('M-196 20C-216-40-140-76-92-56C-52-110 60-110 88-56C150-70 210-30 190 20C120 44-120 44-196 20Z', '#63c05f') + many(7, i => E(-160 + i * 54, 46 + (i % 2) * 10, 20, 11, '#8edb74')),
  graze(f, o) { burst('leaf', ...where(o), 1); burst('leaf', f.x + rand(-60, 60), f.y + 40, 8); feel(o, 'love', 2); }, tap(f, x, y) { sound.leaves(); burst('leaf', f.x + x, f.y + y, 8); if (W.all.filter(o => o.k === 'leaf' && o.place === f.place).length < 5) release(make('leaf', '', f.x + x, f.y + 60), 0, 0); },
};
const rainCloud = {
  id: 'raincloud', x: 1560, y: 170, z: 2, s: {}, hit: [-110, -70, 220, 110], offset: () => [Math.sin(W.t * .3) * 40, 0], key: f => 0,
  look: () => cloud(0, 0, 1.25, '#e9f0ff') + O(-20, -8, 5, D) + O(22, -8, 5, D) + L('M-8 6q9 9 18 0', D, 4) + E(-36, 4, 8, 5, '#ffa9c8') + E(38, 4, 8, 5, '#ffa9c8'),
  tap(f) { if (f.rain > 0) return; f.rain = 5; f.bow = 0; sound.thunder(); for (const o of friends()) feel(o, 'wow'); },
  tick(f, dt) {
    if (f.rain > 0) {
      f.rain -= dt;
      for (let i = 0; i < 3; i++) burst('drop', W.cam + rand(0, W.viewW), rand(150, 260), 1, { v: 20, vy: 600, life: .75 });
      if (Math.random() < dt * 1.2) sound.rain();
      if (Math.random() < dt * 2) for (const g of f.place.fixtures) if (g.water && Math.random() < .3) g.water(g);
      if (f.rain <= 0) { f.bow = 16; sound.tada(); for (const o of friends()) { feel(o, 'star', 2); o.cheer = 1; } }
    } else if (f.bow > 0) f.bow -= dt;
  },
};
const drawRainbow = c => {
  const a = Math.min(1, rainCloud.bowNow?.() || 0);
  if (a <= 0) return;
  c.save(); c.globalAlpha = a * .75; c.lineWidth = 26;
  ['#ff6b8f', '#ffab4a', '#ffe066', '#6fdc8c', '#5fb8ff', '#a77bff'].forEach((k, i) => { c.strokeStyle = k; c.beginPath(); c.arc(W.cam + W.viewW / 2, 800, 640 - i * 25, Math.PI, 0); c.stroke(); });
  c.restore();
};
const pond = {
  id: 'pond', x: 2060, y: 905, z: 785, hit: [-250, -56, 500, 112], s: {},
  look: () => E(0, 4, 262, 66, '#d9c48a') + E(0, 0, 248, 58, '#4fb8e8') + E(-20, -8, 200, 40, '#73cdf2') + L('M-140-4q18-9 36 0M60 18q18-9 36 0M-20-24q18-9 36 0', WH, 4, 'opacity=".7"') + E(-170, 18, 40, 12, '#5fbf58') + E(150, -14, 44, 13, '#5fbf58') + flower(-186, 10, 14, '#ff9ecb') + L('M232 6V-84M248 10V-60M-240 0V-70', '#5fa84a', 6) + E(232, -90, 7, 20, '#8a5a3b') + E(248, -68, 6, 17, '#8a5a3b') + E(-240, -78, 7, 18, '#8a5a3b'),
  seats: [{ x: 152, y: -22, pose: 'sit', small: true, reach: 70 }, { x: -166, y: 10, pose: 'sit', small: true, reach: 70 }],
  tap(f, x) {
    sound.splash(); burst('drop', f.x + x, f.y - 6, 16);
    const rod = W.all.find(o => o.k === 'fishingrod' && place(o) === f.place && Math.abs(where(o)[0] - f.x) < 460);
    const o = rod ? make(pick(['fish', 'fish', 'fish', 'starfish', 'gem', 'shell', 'crown']), '', f.x + x, f.y - 20) : null;
    if (o) { o.v = ['crown'].includes(o.k) ? '0' : String(Math.floor(rand(0, 6))); rod.use = .5; release(o, x > 0 ? 330 : -330, -900); after(.2, sound.tada); for (const q of friends()) if (Math.abs(q.x - f.x) < 500) { feel(q, 'star'); q.cheer = 1; } }
    else f.jump = { x, t: 0, c: pick(['#ff8b3d', '#ff6fae', '#ffd24a']) };
  },
  over(c, f, t) {
    if (!f.jump) return;
    const j = f.jump, k = (j.t += 1 / 60) / .8;
    if (k >= 1) { f.jump = null; burst('drop', f.x + j.x + 70, f.y - 4, 10); return; }
    c.save(); c.translate(j.x + k * 70, -Math.sin(k * Math.PI) * 150); c.rotate(-1 + k * 2.2); c.fillStyle = j.c; c.beginPath(); c.ellipse(0, 0, 30, 15, 0, 0, 7); c.moveTo(-24, 0); c.lineTo(-48, -15); c.lineTo(-48, 15); c.fill(); c.fillStyle = D; c.beginPath(); c.arc(16, -4, 3, 0, 7); c.fill(); c.restore();
  },
};
const CROPS = ['flower', 'flower', 'flower', 'flower', 'carrot', 'pumpkin', 'strawberry', 'corn'];
const plot = (i, x) => ({
  id: `plot${i}`, x, y: 890, z: 786, keep: true, s: { p: '', g: 0 }, key: s => s.p + s.g, hit: [-48, -110, 96, 116],
  look: s => { const c = FLOWERS[+s.p % 6]; return E(0, 0, 50, 16, '#8a5a3b') + E(0, -4, 42, 11, '#a5714a') + (s.p === '' ? many(3, i => E(-18 + i * 18, -5, 5, 2.5, '#7a4a2f')) : s.g === 0 ? O(-12, -7, 4, '#ffe39a') + O(4, -5, 4, '#ffe39a') + O(16, -8, 4, '#ffe39a') : s.g === 1 ? L('M0-4V-26', '#5fae52', 6) + P('M0-24Q-20-40-24-22Q-14-14 0-24Q20-40 24-22Q14-14 0-24Z', '#6bc95a') : L('M0-4V-68', '#5fae52', 7) + P('M0-20Q-26-44-34-20Q-18-8 0-20Q26-44 34-20Q18-8 0-20Z', '#6bc95a') + (s.g === 2 ? O(0, -72, 13, '#8edb74') + O(0, -78, 7, c) : flower(0, -84, 30, c))); },
  take: [-60, -120, 120, 140], takes: (o, f) => o.k === 'seeds' && f.s.p === '',
  put(f, o) { f.s = { p: o.v || '0', g: 0 }; sound.dig(); burst('dust', f.x, f.y - 10, 8, { color: '#a5714a' }); release(o, 160, -420); },
  water(f) { if (f.s.p === '' || f.s.g >= 3) return; if (W.t - (f.wet ?? -9) < .9) return; f.wet = W.t; f.s.g++; sound.sparkle(); burst('star', f.x, f.y - 50, 8); changed(); },
  tap(f) {
    if (f.s.p === '') { sound.dig(); burst('dust', f.x, f.y - 6, 8, { color: '#a5714a' }); return; }
    if (f.s.g < 3) { sound.leaves(); f.wob = 1; return; }
    const o = make('flower', f.s.p, f.x, f.y - 30); release(o, rand(-150, 150), -640); f.s = { p: f.s.p, g: 1 }; sound.pop(); burst('leaf', f.x, f.y - 50, 8); changed();
  },
});
const veg = (id, x, k, draw) => ({ id, x, y: 962, z: 962, s: {}, hit: [-44, -60, 88, 66], look: () => E(0, 0, 46, 14, '#8a5a3b') + E(0, -4, 38, 9, '#a5714a') + draw, tap(f) { if (W.all.filter(o => o.k === k && o.place === f.place).length > 5) return sound.leaves(); sound.pop(); burst('dust', f.x, f.y - 6, 10, { color: '#a5714a' }); release(make(k, '', f.x, f.y - 20), rand(-160, 160), -760); } });
const campfire = {
  id: 'campfire', x: 800, y: 945, z: 940, keep: true, s: { on: true }, hit: [-60, -100, 120, 110], light: f => f.s.on ? [0, -40, 380, '#ffa04a', .8] : null,
  look: () => many(7, i => E(-54 + i * 18, 4 + (i % 2) * 5, 13, 9, i % 2 ? '#b9b2cc' : '#a39bb8')) + L('M-36 0L34-18M-34-18L36 0', '#8a5a3b', 15), paint(c, f) { if (f.s.on) { c.save(); c.translate(0, -8); fire(c, W.t, 1); c.restore(); } },
  tap(f) { f.s.on = !f.s.on; sound[f.s.on ? 'whoosh' : 'steam'](); burst(f.s.on ? 'spark' : 'steam', f.x, f.y - 40, 12); }, tick(f, dt) { if (!f.s.on) return; roast(f, 125); if (Math.random() < dt * 4) burst('spark', f.x + rand(-20, 20), f.y - 60, 1); if (Math.random() < dt * 1.2) sound.crackle(); }, warm(f, x) { if (Math.abs(x - f.x) < 300) f.s.on = true; },
};
const log = (id, x) => ({ id, x, y: 925, z: 915, look: () => R(-90, -44, 180, 42, 20, '#a8744a') + E(-82, -23, 13, 21, '#d9a878') + E(-82, -23, 7, 12, '#b98652') + L('M-40-34H30M-10-16H60', '#8a5a3b', 4), hit: [-90, -46, 180, 46], tap: () => sound.tick(), seats: [{ x: -36, y: -42, pose: 'sit' }, { x: 40, y: -42, pose: 'sit' }] });
const house = box('mushroomhouse', 2560, LINE + 16, 230, 300, {
  z: 784, hit: [-46, -110, 92, 110], shelves: [-10],
  closed: '', open: '', light: () => W.night ? [40, -140, 130, '#ffdf8a', .8] : null,
  look: s => P('M-84 0C-96-80-84-130-76-170H76C84-130 96-80 84 0Z', '#fff3dc') + P('M-170-150C-170-330 170-330 170-150Q0-100-170-150Z', '#f25a6a') + [[-94, -200, 24], [-10, -250, 28], [84, -210, 25], [30, -172, 15], [-46, -166, 14]].map(([x, y, r]) => O(x, y, r, WH)).join('') + O(58, -104, 17, '#a8e2fb') + L('M58-120V-88M42-104H74', '#c98a4a', 4) + P('M-46 0V-64Q-46-108-4-108Q38-108 38-64V0Z', s.open ? '#5a3346' : '#9b6bf0') + (s.open ? P('M-46 0V-64Q-46-108-20-106L-84-96V10Z', '#b48af5') : O(24, -48, 5, '#ffd24a') + heart(-4, -76, 11, '#ffd3e6')),
});
const hive = { id: 'hive', x: 960, y: 560, z: 832, hit: [-44, -80, 88, 90], look: () => L('M0-74V-96', '#8a5a3b', 5) + E(0, -62, 24, 14, '#f2b83a') + E(0, -44, 36, 17, '#ffc94a') + E(0, -24, 38, 17, '#f2b83a') + E(0, -6, 27, 13, '#ffc94a') + E(0, -22, 9, 10, '#6b4229'),
  tap(f) { sound.fizz(); f.buzz = 3; if (W.all.filter(o => o.k === 'honey' && o.place === f.place).length < 3) release(make('honey', '', f.x, f.y + 20), 70, 0); },
  over(c, f, t) { for (let i = 0; i < 3 + (f.buzz > 0 ? 4 : 0); i++) { const a = t * (1.4 + i * .23) + i * 2, x = Math.cos(a) * (60 + i * 9), y = -30 + Math.sin(a * 1.7) * 46; c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(x, y - 8, 5, 8, 0, 0, 7); c.fill(); c.fillStyle = '#ffd24a'; c.beginPath(); c.ellipse(x, y, 10, 7, 0, 0, 7); c.fill(); c.fillStyle = D; c.fillRect(x - 3, y - 6, 3, 12); c.fillRect(x + 3, y - 5, 3, 10); } }, tick(f, dt) { if (f.buzz > 0) f.buzz -= dt; } };
const playSlide = slide('slide', 2880, 915, [[-112, -318], [-80, -312], [-30, -262], [20, -190], [70, -118], [120, -70], [176, -62]], {
  z: 800, look: () => L('M-150 0V-300M-100 0V-300', '#4fb3f0', 11) + many(6, i => L(`M-150 ${-40 - i * 46}H-100`, '#4fb3f0', 8)) + R(-166, -312, 88, 14, 6, '#ffc93c') + P('M-170-312L-122-392L-74-312Z', '#ff6fae') + L('M-164-306V-318M-80-306V-318', '#ffc93c', 8) + L('M40-150V0M150-50V0', '#4fb3f0', 10) + L('M-84-306C-20-290 40-90 190-56', '#ffc93c', 26) + L('M-84-312C-20-296 40-96 190-62', '#ffe08a', 8), hit: [-170, -390, 100, 390], tap: () => sound.boing(),
});

const p = {
  id: 'meadow', w: 3100, start: 900, color: '#a9e2fb', outdoors: true, horizon: 640, look, roof: () => 40,
  floors: [{ x0: 0, x1: 3100, y0: 830, y1: 980 }],
  fixtures: [balloon(205, 940), sky(860, 150), rainCloud, stable, appleTree, hive, swingTree, owlHole, swing('swing', 1420, 412, 330, '#ff6fae', 782), trampoline('trampoline', 1580, 900, '#ff8b3d'), canopy, pond, house, campfire, log('log', 660), plot(1, 2360), plot(2, 2470), plot(3, 2650), plot(4, 2760), veg('carrots', 2420, 'carrot', many(3, i => L(`M${-22 + i * 22}-6l-6-22m6 22v-28m0 28l7-22`, '#5fbf58', 5))), veg('pumpkins', 2560, 'pumpkin', G('scale(.5)', L('M-60-10Q0-70 60-10', '#5fa84a', 10) + O(-30, -20, 22, '#ff9f45') + O(28, -18, 18, '#ff9f45'))), playSlide],
  stuff: [['marshmallow', '0', 640, 968], ['marshmallow', '0', 960, 968], ['carrot', '', 520, 900], ['wagon', '6', 380, 965], ['wateringcan', '', 2330, 975], ['seeds', '0', 2690, 970], ['seeds', '3', 2740, 975], ['seeds', '1', 2640, 975], ['fishingrod', '', 1780, 965], ['ball', '1', 1330, 960], ['book', '1', 470, 582], ['lantern', '', 640, 582], ['strawhat', '0', 560, 582],
    ['tray', '', 1080, 975], ['pizza', '', 1050, 962], ['watermelon', '', 1110, 962], ['balloon', '4', 1240, 230], ['balloon', '0', 2000, 230], ['egg', '', 1174, 620], ['skateboard', '2', 1720, 970], ['cupcake', '1', 2560, 806], ['teapot', '', 2600, 806], ['shovel', '3', 2860, 975], ['parasol', '0', 1180, 965], ['drum', '4', 560, 975], ['flowercrown', '', 2990, 965]],
  folk: [['p', '26224210', 0, 0, 'log'], ['gir', '0', 1700, 900], ['bunny', '', 2530, 806], ['puppy', '', 1240, 940], ['owl', '', 1174, 620]],
  waiting: [['uni', '1', 470, 900], ['p', '14385111', 2960, 940], ['frog', '', 2212, 885, 'pond']],
};
rainCloud.bowNow = () => rainCloud.bow > 0 ? Math.min(1, rainCloud.bow / 3) : 0;
const twinkle = stars(p);
p.behind = (c, t) => { twinkle(c, t); drawRainbow(c); };
export default p;
