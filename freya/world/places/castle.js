// The castle: a bedroom, a bathroom and a playroom upstairs, a ballroom and a kitchen downstairs.
import { E, O, R, P, L, G, star, heart, flower, cloud, many, tint } from '../gfx.js';
import { wall, floor, tree, hills, balloon, box, table, shelf, lamp, windowPane, bed, cooker, roast, fire, player } from '../kit.js';
import { W, make, remove, release, burst, after, rand, feel, info, changed, attach } from '../world.js';
import { light } from '../world.js';
import { sound } from '../sound.js';
import { friends } from '../actions.js';
import { isBeing } from '../actors.js';

const WH = '#fff', D = '#4b2a5b', UP = 470, DOWN = 900;
const tower = (x, w, top, c) => R(x, top, w, 1000 - top, 0, '#f3e6fb') + R(x + w - 26, top, 26, 1000 - top, 0, '#dcc8ee') + P(`M${x - 22} ${top}L${x + w / 2} ${top - 210}L${x + w + 22} ${top}Z`, c) + P(`M${x + w / 2} ${top - 210}L${x + w + 22} ${top}H${x + w * .6}Z`, tint(c, -.12));

const look = () => R(0, 0, 2900, 1000, 0, 'url(#day)') + cloud(120, 210, 1) + cloud(330, 110, .7) + cloud(2830, 160, .8) + hills(830, 2900, '#a8e08a') + R(0, 850, 2900, 150, 0, 'url(#grass)') + tree(64, 880, 1) + tree(2850, 890, .9)
  + many(7, i => flower(30 + i * 58, 905 + (i % 3) * 30, 11, ['#ff8fc4', WH, '#ffd24a'][i % 3])) + tower(392, 70, 60, '#ff8fc4') + tower(2716, 70, 60, '#ff8fc4')
  + R(440, 24, 2300, 976, 0, '#e9d8f7') + many(24, i => R(446 + i * 97, 0, 56, 34, 6, '#e9d8f7'))
  // upstairs
  + wall(456, 52, 1296, 430, '#ffd3e6', 'hearts') + floor(456, 428, 1296, 482, '#e3b184', 'boards') + E(700, 458, 210, 15, '#ff9fc9') + E(700, 458, 170, 11, '#ffc4de')
  + wall(1312, 52, 1846, 430, '#c4ecf7', 'tiles') + floor(1312, 428, 1846, 482, '#a9d8ee', 'tiles')
  + wall(1862, 52, 2724, 430, '#fff0c4', 'stars') + floor(1862, 428, 2724, 482, '#c9e8b8', 'boards') + E(2330, 458, 230, 15, '#8fd0ff') + E(2330, 458, 180, 10, '#c4e8ff')
  + many(9, i => P(`M${1880 + i * 94} 66q47 40 94 0Z`, ['#ff6fae', '#5fb8ff', '#ffc93c', '#5fcf80'][i % 4]))
  // downstairs
  + R(440, 482, 2300, 22, 0, '#cdb4e6')
  + wall(456, 504, 1476, 872, '#d9c6fb', 'stripes') + floor(456, 870, 1476, 1000, '#f4dcc0', 'tiles') + P('M640 876H880L960 1000H560Z', '#f25a7a') + P('M656 876H864L936 1000H584Z', '#ff7a94')
  + [540, 1130].map(x => R(x - 22, 504, 44, 366, 0, '#f7eeff') + R(x - 32, 504, 64, 20, 6, '#ffd98a') + R(x - 32, 850, 64, 22, 6, '#ffd98a')).join('')
  + P('M660 512H900V640Q780 700 660 640Z', '#ff8fc4') + heart(780, 588, 34, '#ffe08a')
  + wall(1492, 504, 2724, 872, '#d2f3dc', 'dots') + floor(1492, 870, 2724, 1000, '#ffe3b0', 'tiles') + R(1492, 740, 640, 130, 0, '#fff', 'opacity=".5"')
  + R(1296, 52, 16, 430, 0, '#cdb4e6') + R(1846, 52, 16, 430, 0, '#cdb4e6') + R(1476, 504, 16, 496, 0, '#cdb4e6');

// ---------- upstairs ----------
const wardrobe = box('wardrobe', 1000, UP - 32, 210, 310, {
  z: 430, shelves: [-24, -196],
  closed: R(-105, -310, 210, 304, 16, '#b98ae0') + R(-94, -296, 90, 276, 10, '#cda4ee') + R(4, -296, 90, 276, 10, '#cda4ee') + O(-14, -150, 7, '#ffd24a') + O(14, -150, 7, '#ffd24a') + heart(-49, -210, 18, '#f3e2ff') + heart(49, -210, 18, '#f3e2ff') + P('M-60-310Q0-350 60-310Z', '#b98ae0'),
  open: R(-105, -310, 210, 304, 16, '#b98ae0') + R(-92, -298, 184, 280, 8, '#7a55a3') + R(-92, -198, 184, 9, 0, '#b98ae0') + P('M-105-308L-168-322V6L-105-8Z', '#cda4ee') + P('M105-308L168-322V6L105-8Z', '#cda4ee') + P('M-60-310Q0-350 60-310Z', '#b98ae0'),
});
const chest = box('chest', 1210, UP, 130, 116, {
  z: 466, shelves: [-34],
  closed: R(-65, -74, 130, 74, 10, '#5fb8e8') + P('M-65-70Q-65-112 0-112Q65-112 65-70Z', '#7fcdf5') + R(-65, -76, 130, 10, 0, '#ffd24a') + R(-12, -86, 24, 28, 6, '#ffd24a') + star(-38, -36, 13, WH) + star(38, -36, 13, WH),
  open: P('M-65-74Q-65-150 0-150Q65-150 65-74Z', '#4a9fd0') + P('M-55-76Q-55-138 0-138Q55-138 55-76Z', '#357fae') + R(-60, -80, 120, 50, 0, '#357fae') + R(-65, -36, 130, 36, 8, '#5fb8e8') + star(-38, -18, 10, WH) + star(38, -18, 10, WH),
});
const tub = {
  id: 'tub', x: 1460, y: UP, keep: true, s: { on: false }, key: s => s.on ? 1 : 0, hit: [-130, -200, 260, 200],
  look: s => L('M104-96V-168Q104-186 86-186H78V-170', '#b9c5dd', 11) + O(104, -112, 11, '#ff6fae') + E(0, -96, 118, 18, s.on ? '#8fdcf7' : '#dfe9f5'),
  front: s => (s.on ? E(0, -94, 104, 14, '#a8e6fa') : '') + P('M-124-100H124C124-34 96-14 60-14H-60C-96-14-124-34-124-100Z', WH) + P('M-118-60C-108-30-90-14-60-14H60C90-14 108-30 118-60Q0-30-118-60Z', '#e3ecf7') + R(-132, -108, 264, 17, 8, '#f7fbff') + O(-74, -8, 11, '#ffd24a') + O(74, -8, 11, '#ffd24a') + heart(0, -58, 15, '#ffb3d1')
    + (s.on ? [[-86, 20], [-54, 26], [-18, 20], [20, 26], [56, 20], [88, 24]].map(([x, r]) => O(x, -108, r, '#f4fcff') + O(x - 6, -114, r * .3, WH)).join('') : ''),
  seats: [{ x: -44, y: -74, pose: 'sit' }, { x: 40, y: -74, pose: 'sit' }],
  tap(f) { f.s.on = !f.s.on; sound[f.s.on ? 'pour' : 'flush'](); burst('drop', f.x + 80, f.y - 160, 9); for (const k of f.kids) feel(k, 'laugh'); },
  tick(f, dt) { if (f.s.on && Math.random() < dt * 3) burst('bubble', f.x + rand(-90, 90), f.y - 120, 1); if (f.s.on) for (const k of f.kids) if (Math.random() < dt * .4) feel(k, 'happy'); },
  sat: f => { if (f.s.on) { sound.splash(); burst('drop', f.x, f.y - 110, 12); } },
};
const toilet = {
  id: 'toilet', x: 1664, y: UP - 10, hit: [-46, -170, 92, 170], s: {},
  look: () => R(-38, -168, 76, 78, 12, '#f4f8ff') + R(-46, -176, 92, 17, 8, WH) + O(24, -146, 7, '#ffd24a') + P('M-44-78H44Q42-34 24-24L28 0H-28L-24-24Q-42-34-44-78Z', WH) + P('M-40-60Q-30-30-24-24L-28 0H28L24-24Q16-20 0-20Q-30-22-40-60Z', '#e3ecf7') + E(0, -80, 50, 13, '#ffb3d1') + E(0, -80, 34, 7, '#8fd0ff'),
  seats: [{ x: 0, y: -78, pose: 'sit' }],
  sat: (f, o) => { after(.8, () => { if (!f.kids.includes(o)) return; sound.toot(); burst('puff', f.x, f.y - 50, 5, { color: '#d9f0b0' }); feel(o, 'silly', 2); }); },
  tap(f) { sound.flush(); burst('drop', f.x, f.y - 84, 14); for (const k of f.kids) feel(k, 'laugh', 2); },
  take: [-44, -120, 88, 66], takes: o => o.k === 'toiletroll' || info(o).food, put(f, o) { remove(o); sound.flush(); burst('drop', f.x, f.y - 84, 18); },
};
const sink = {
  id: 'sink', x: 1778, y: UP - 24, z: 440, hit: [-50, -330, 100, 330], shelves: [{ x0: -46, x1: 46, y: -112 }],
  look: () => E(0, -240, 44, 58, '#ffd24a') + E(0, -240, 36, 50, '#e3f6ff') + L('M-14-262L6-282M-10-240L18-268', WH, 6) + P('M-12-90H12L18 0H-18Z', '#f4f8ff') + P('M-52-114H52Q48-72 0-70Q-48-72-52-114Z', WH) + L('M0-114V-142Q0-152 16-150V-140', '#b9c5dd', 9),
  tap(f) { f.on = 1.2; sound.pour(); }, tick(f, dt) { if (f.on > 0) { f.on -= dt; if (Math.random() < dt * 30) burst('drop', f.x + 16, f.y - 138, 1, { v: 15, vy: 60, life: .25 }); } },
};
const NOTES = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76];
const key = (f, x) => { const i = Math.max(0, Math.min(9, Math.floor((x + 100) / 20))); if (f.last === i && W.t - f.rang < .25) return; f.last = i; f.rang = W.t; sound.piano(NOTES[i]); burst('note', f.x - 90 + i * 20, f.y - 140, 1); for (const o of friends()) if (Math.abs(o.x - f.x) < 420 && Math.random() < .3) feel(o, 'happy'); };
const piano = {
  id: 'piano', x: 2010, y: UP - 24, z: 440, hit: [-116, -200, 232, 190], shelves: [{ x0: -108, x1: 108, y: -196 }],
  look: () => L('M-96-60V-4M96-60V-4', '#b04a86', 14) + R(-116, -198, 232, 100, 12, '#e86aa8') + R(-104, -186, 208, 48, 8, '#f78fc2') + heart(0, -162, 15, WH) + R(-116, -112, 232, 52, 10, '#c9558f') + R(-101, -108, 202, 34, 3, WH) + many(9, i => L(`M${-80 + i * 20}-108V-75`, '#c9b9d9', 2)) + [0, 1, 3, 4, 5, 7, 8].map(i => R(-87 + i * 20, -108, 13, 19, 2, D)).join(''),
  tap(f, x) { f.last = -1; key(f, x); }, slide: (f, x) => key(f, x),
  seats: [{ x: 0, y: -44, pose: 'sit', reach: 90 }], sat: f => { for (let i = 0; i < 5; i++) after(i * .09, () => { f.last = -1; key(f, -90 + i * 40); }); },
  auto(f, n) { f.last = [0, 8, 2, 9, 1, 7, 0, 9][n % 8]; f.rang = W.t; }, // the keys either side of the player light up
  front: () => R(-44, -46, 88, 12, 6, '#7a4a8f') + L('M-32-36V-2M32-36V-2', '#5f3a75', 9),
  paint(c, f) { if (W.t - (f.rang ?? -9) < .16) { c.fillStyle = '#ffe066'; c.fillRect(-100 + f.last * 20, -88, 18, 13); } },
};
const rocker = {
  id: 'rocker', x: 2300, y: UP, s: { a: .04 }, hit: [-90, -190, 180, 190],
  look: () => '<g/>',
  // It rolls on its curved feet, so it tips and slides at the same time
  turn: f => f.r = Math.sin(W.t * 4.4) * f.s.a, offset: f => [Math.sin(W.t * 4.4) * f.s.a * 80, 0],
  seats: [{ x: -12, y: -112, pose: 'ride' }],
  sat: f => { f.s.a = .3; sound.neigh(); }, tap(f) { f.s.a = .4; sound.neigh(); for (const k of f.kids) feel(k, 'laugh', 2); }, tick(f, dt) { f.s.a = Math.max(f.kids.length ? .22 : .03, f.s.a - dt * .05); },
};
rocker.look = () => L('M-90-24Q0 24 90-24', '#b87838', 12) + L('M-46-60L-56-8M42-60L52-8', '#f3e2ff', 17) + E(-4, -86, 62, 36, WH) + P('M24-92C30-140 44-160 62-168L92-128C76-116 72-100 62-78Z', WH) + E(74, -156, 34, 27, WH) + E(96, -146, 18, 14, '#ffd3e2') + P('M76-180L94-228L94-176Z', 'url(#gold)') + O(78, -160, 5, D) + P('M62-186C30-184 34-150 22-138C12-120 30-110 40-112C52-130 58-150 70-158Z', '#a77bff') + P('M-62-104C-96-106-100-70-92-46C-80-52-68-66-56-82Z', '#a77bff') + R(-36, -124, 50, 20, 9, '#ff6fae');
const cradle = {
  id: 'cradle', x: 2520, y: UP, hit: [-90, -120, 180, 120], s: { a: 0 },
  look: () => P('M-84-116Q-96-190-40-196Q-16-180-24-112Z', '#a8dcff') + E(0, -80, 80, 22, WH),
  front: () => P('M-86-92H86Q78-24 40-20H-40Q-78-24-86-92Z', '#8fcdf5') + L('M-74-6Q0 18 74-6', '#5fa8d8', 11) + many(3, i => star(-42 + i * 42, -52, 12, '#fff3b8')) + P('M-30-104Q30-116 82-96L78-72Q20-84-34-76Z', '#ffd3e6'),
  seats: [{ x: 70, y: -92, pose: 'lie', small: true, reach: 120 }], offset: f => [Math.sin(W.t * 3) * f.s.a * 14, 0], turn: f => Math.sin(W.t * 3) * f.s.a * .09,
  tap(f) { f.s.a = 1; [76, 72, 79, 72].forEach((n, i) => after(i * .28, () => sound.xylo(n))); }, tick(f, dt) { f.s.a = Math.max(f.kids.length ? .4 : 0, f.s.a - dt * .15); },
};

// ---------- ballroom ----------
const throne = (id, x, c) => ({
  id, x, y: DOWN + 6, z: DOWN - 4, look: () => P('M-62-20V-210Q-62-250-34-236Q0-290 34-236Q62-250 62-210V-20Z', '#ffc93c') + P('M-46-34V-200Q-46-224-26-214Q0-252 26-214Q46-224 46-200V-34Z', c) + star(0, -262, 16, '#fff3b8') + R(-66, -84, 132, 30, 12, tint(c, .2)) + R(-72, -122, 20, 90, 9, '#ffc93c') + R(52, -122, 20, 90, 9, '#ffc93c') + R(-62, -56, 124, 56, 8, '#f0a92e') + heart(0, -28, 14, c),
  hit: [-70, -260, 140, 260], seats: [{ x: 0, y: -84, pose: 'sit' }], tap: () => sound.tada(), sat: (f, o) => { sound.tada(); burst('star', f.x, f.y - 250, 10); feel(o, 'star'); },
});
const gramophone = player('gramophone', 1072, DOWN - 8, () => R(-40, -72, 80, 72, 8, '#a8692a') + R(-48, -80, 96, 14, 6, '#c98a4a') + E(0, -82, 38, 8, D) + E(0, -82, 12, 3, '#ff6fae') + P('M14-88C40-110 30-140 6-150C-30-160-64-200-58-236C-10-250 60-210 40-150C36-120 40-100 26-86Z', 'url(#gold)') + E(-34, -206, 34, 24, '#d98a12', 'transform="rotate(-52 -34 -206)"') + heart(0, -34, 15, '#ffe08a'), [-66, -250, 132, 250]);
gramophone.offset = f => W.party.castle ? [0, -Math.abs(Math.sin(W.t * 7.6)) * 8] : [0, 0];
gramophone.tick = (f, dt) => { if (W.party.castle && Math.random() < dt * 2.4) burst('note', f.x - 40, f.y - 200, 1); };
const discoBall = {
  id: 'chandelier', x: 960, y: 510, z: 3, keep: true, s: { on: true }, key: s => s.on ? 1 : 0, hit: [-90, 0, 180, 130], light: f => f.s.on ? [0, 80, 300, '#ffe9a8', .55] : null, tap(f) { f.s.on = !f.s.on; sound.ting(); },
  look: s => L('M0-6V40', '#ffc93c', 6) + L('M-76 66Q-50 104 0 60Q50 104 76 66', '#ffc93c', 8) + O(0, 60, 15, '#ffd24a') + [-76, 0, 76].map(x => R(x - 6, x ? 40 : 72, 12, 28, 3, WH) + (s.on ? P(`M${x} ${x ? 14 : 46}q11 15 0 25q-11-10 0-25Z`, 'url(#fire)') : '')).join('') + many(5, i => O(-60 + i * 30, 98 - Math.abs(i - 2) * 6, 6, '#c4e8ff')),
};
const painting = box('painting', 1235, 742, 150, 200, {
  z: 4, shelves: [-16],
  closed: R(-78, -206, 156, 206, 8, '#ffc93c') + R(-64, -192, 128, 178, 4, '#8fd0ff') + E(0, -30, 60, 30, '#8edb74') + P('M-34-40V-96H-14V-122H14V-96H34V-40Z', '#f3e2ff') + P('M-20-122L0-160L20-122Z', '#ff8fc4') + O(38, -160, 13, '#ffe066'),
  open: R(-78, -206, 156, 206, 8, '#ffc93c') + R(-64, -192, 128, 178, 4, '#3a2a5e') + many(6, i => star([-40, 34, -10, 46, -48, 10][i], [-160, -170, -130, -110, -90, -176][i], 5, '#7a5bb0')) + R(-64, -18, 128, 10, 0, '#6b4a94') + P('M78-206L132-222V16L78 0Z', '#e0a92a'),
  opened(f) { if (f.s.open) { sound.magic(); burst('star', f.x, f.y - 100, 12); for (const o of W.all) if (o.k === 'ghost' && o.on?.f === f) feel(o, 'laugh', 2); } },
});
const fireplace = {
  id: 'fireplace', x: 1385, y: DOWN - 22, z: 874, keep: true, s: { on: true }, hit: [-84, -190, 168, 190], light: f => f.s.on ? [0, -50, 320, '#ff9f4a', .6] : null, shelves: [{ x0: -84, x1: 84, y: -196 }],
  look: () => R(-84, -190, 168, 190, 8, '#c9a6b8') + many(9, i => R(-78 + (i % 3) * 54 + (Math.floor(i / 3) % 2) * 8, -178 + Math.floor(i / 3) * 24, 46, 18, 4, '#d9bccb')) + P('M-56 0V-76Q-56-116 0-116Q56-116 56-76V0Z', '#4a2f45') + R(-96, -204, 192, 18, 7, '#f3e2ff') + L('M-34-8L34-16M-34-16L34-6', '#8a5a3b', 13),
  paint(c, f) { if (f.s.on) { c.save(); c.translate(0, -12); fire(c, W.t, .85); c.restore(); } }, tap(f) { f.s.on = !f.s.on; sound[f.s.on ? 'whoosh' : 'steam'](); },
  tick(f, dt) { if (f.s.on) { roast(f, 140); if (Math.random() < dt * 3) burst('spark', f.x + rand(-30, 30), f.y - 40, 1); if (Math.random() < dt * 1.4) sound.crackle(); } }, warm(f, x) { if (Math.abs(x - f.x) < 260) f.s.on = true; },
};

// ---------- kitchen ----------
const fridge = box('fridge', 1590, DOWN - 20, 176, 330, {
  z: 876, shelves: [-20, -114, -208],
  closed: R(-88, -330, 176, 326, 22, '#8fdcd0') + R(-78, -320, 156, 116, 14, '#a8ece2') + R(-78, -196, 156, 182, 14, '#a8ece2') + R(-66, -276, 9, 44, 4, WH) + R(-66, -170, 9, 60, 4, WH) + star(30, -260, 15, '#ffd24a') + heart(20, -120, 15, '#ff8fc4') + flower(48, -80, 13, WH),
  open: R(-88, -330, 176, 326, 22, '#8fdcd0') + R(-74, -316, 148, 296, 12, '#f0fdff') + [-114, -208].map(y => R(-74, y, 148, 8, 0, '#b9e6ee')).join('') + R(-74, -24, 148, 8, 0, '#b9e6ee') + P('M88-326L150-340V10L88-10Z', '#a8ece2'),
  light: f => f.s.open ? [0, -170, 220, '#d9f8ff', .5] : null,
});
const BAKED = { batter: ['cake', () => `${Math.floor(rand(0, 7))}${Math.floor(rand(0, 5))}`], bread: ['toast', () => ''], marshmallow: ['marshmallow', () => '1'], egg: ['heartcookie', () => '0'], cheese: ['pizza', () => ''], pizza: ['pizza', () => ''], popcorn: ['popcorn', () => ''], corn: ['popcorn', () => ''], cookie: ['heartcookie', () => String(Math.floor(rand(0, 7)))], milk: ['cupcake', () => String(Math.floor(rand(0, 7)))] };
const oven = box('oven', 1795, DOWN - 20, 180, 168, {
  z: 877, hit: [-90, -140, 180, 140], shelves: [-30], light: f => f.hot > 0 ? [0, -70, 170, '#ff9f4a', .8] : null,
  key: s => (s.open ? 1 : 0) + (s.hot ? 2 : 0),
  closed: '', open: '',
  look: s => R(-90, -160, 180, 156, 12, '#ff9fb8') + R(-90, -164, 180, 22, 8, '#fff') + [-60, -30, 30, 60].map(x => O(x, -130, 7, '#fff')).join('') + (s.open ? R(-70, -114, 140, 90, 8, '#5a3a55') + L('M-66-34H66', '#b9a0b8', 5) + P('M-70-24H70L86 14H-86Z', '#ffc4d3') : R(-74, -116, 148, 96, 10, '#ff7f9f') + R(-54, -98, 108, 62, 8, s.hot ? '#ffb04a' : '#7a4a6b') + L('M-50-108H50', WH, 7)),
});
oven.opened = f => { f.s.hot = !f.s.open && W.all.some(o => o.on?.f === f); f.hot = f.s.hot ? 4 : 0; if (f.hot) sound.whirr(); };
oven.tick = (f, dt) => {
  if (!(f.hot > 0)) return;
  if (Math.random() < dt * 4) burst('steam', f.x + rand(-60, 60), f.y - 165, 1);
  if ((f.hot -= dt) > 0) return;
  for (const o of W.all) if (o.on?.f === f && info(o).food || o.on?.f === f && info(o).bake) { const [k, v] = BAKED[o.k] || ['pie', () => String(info(o).juice ?? 5)]; o.v = v(); o.k = k; o.st = 0; }
  f.s.open = true; f.s.hot = false; sound.ding(); sound.steam(); burst('steam', f.x, f.y - 90, 10); burst('star', f.x, f.y - 100, 8); changed();
};
const pot = cooker('pot', 1795, DOWN - 182, {
  z: 878, out: 'soup', spot: -70, hit: [-62, -92, 124, 96], side: 240, busy: 'steam',
  look: c => R(-58, -66, 116, 64, 14, '#6f8fe0') + R(-76, -50, 20, 12, 6, '#4b6fc0') + R(56, -50, 20, 12, 6, '#4b6fc0') + E(0, -66, 58, 14, '#4b6fc0') + E(0, -65, 48, 9, c || '#33508f') + star(0, -32, 14, WH) + L('M22-66L44-122', '#c98a4a', 9),
});
const counter = {
  id: 'counter', x: 2075, y: DOWN - 16, z: 879, shelves: [{ x0: -166, x1: 166, y: -142 }], hit: [-50, -190, 100, 60],
  look: () => R(-166, -136, 332, 132, 8, WH) + many(4, i => R(-158 + i * 81, -122, 73, 108, 7, ['#ffc4de', '#c4e8ff', '#fff0b8', '#d2f3c4'][i]) + O(-122 + i * 81, -104, 6, '#c9a6ff')) + R(-174, -148, 348, 17, 7, '#d9a878') + E(0, -142, 46, 7, '#b9c5dd') + L('M0-146V-190Q0-206 20-202V-190', '#9aa9c4', 9),
  tap(f) { sound.pour(); for (let i = 0; i < 10; i++) after(i * .08, () => burst('drop', f.x + 20, f.y - 186, 1, { v: 12, vy: 80, life: .22 })); },
};
const blender = cooker('blender', 2190, DOWN - 158, {
  z: 880, out: 'smoothie', spot: -100, hit: [-40, -124, 80, 124], side: 250,
  look: c => P('M-34-112H34L24-36H-24Z', 'url(#glass)') + (c ? P('M-30-86H30L23-38H-23Z', c) : '') + R(-38, -120, 76, 12, 5, '#9b6bf0') + P('M-26-38H26L34 0H-34Z', '#9b6bf0') + O(0, -17, 8, '#ffe066') + L('M-10-60L10-50M10-60L-10-50', '#b9c5dd', 4),
  offset: f => f.go > 0 ? [Math.sin(W.t * 70) * 4, 0] : [0, 0],
});

export default {
  id: 'castle', w: 2900, start: 1000, color: '#a9e2fb', outdoors: false, look,
  floors: [{ x0: 456, x1: 2724, y0: 432, y1: 476 }, { x0: 0, x1: 2900, y0: 884, y1: 978 }],
  roof: o => o.x > 440 && o.x < 2740 ? (o.y > 490 ? 510 : 52) : 20,
  fixtures: [balloon(212, 950), windowPane('window', 1165, 290, 120, 160), bed('bed', 690, UP, '#ff8fc4', true), wardrobe, lamp('lamp', 482, UP - 20, '#ffb3d1'), chest,
    shelf('towels', 1450, 200, 200, '#8fc8dd'), tub, toilet, sink, piano, rocker, cradle, shelf('toyshelf', 2230, 196, 330), windowPane('window2', 2560, 270, 120, 150), lamp('lamp3', 2684, UP - 20, '#8fd0ff', 170),
    throne('throne', 672, '#e84a7a'), throne('throne2', 880, '#7a5be0'), discoBall, gramophone, painting, fireplace, fridge, oven, pot, counter, blender, shelf('dishes', 2040, 640, 330), shelf('jars', 1800, 610, 120),
    windowPane('window3', 2470, 750, 150, 180), table('table', 2470, DOWN + 30, 330, 118, '#d9a878', '#ff9fc9')],
  stuff: [['outfit', '30', 945, 414], ['outfit', '72', 1000, 414], ['outfit', '41', 1055, 414], ['tiara', '0', 960, 242], ['bow', '1', 1045, 242], ['crown', '1', 1310, 682], ['teddy', '', 1185, 436], ['ball', '2', 1240, 436], ['pillow', '1', 580, 472],
    ['book', '4', 860, 466], ['duck', '', 1390, 202], ['soap', '', 1450, 202], ['toiletroll', '', 1520, 202], ['toothbrush', '2', 1760, 334], ['hairbrush', '0', 1800, 334], ['plushie', '1', 2110, 198], ['drum', '3', 2190, 198], ['maraca', '5', 2260, 198], ['pinwheel', '0', 2330, 198], ['trumpet', '', 2380, 198], ['guitar', '6', 1910, 466], ['snowglobe', '', 1922, 250],
    ['gem', '1', 1185, 726], ['goldapple', '', 1282, 726], ['wand', '0', 1120, 960], ['parasol', '4', 575, 940], ['lantern', '', 1350, 682],
    ['milk', '', 1548, 860], ['cheese', '', 1600, 860], ['watermelon', '', 1640, 860], ['egg', '', 1548, 766], ['strawberry', '', 1580, 766], ['carrot', '', 1612, 766], ['blueberries', '', 1642, 766], ['popsicle', '0', 1555, 672], ['popsicle', '2', 1595, 672], ['fish', '5', 1630, 672],
    ['batter', '', 1960, 742], ['bread', '', 2140, 742], ['banana', '', 1900, 642], ['apple', '', 1945, 642], ['plate', '0', 2010, 642], ['plate', '2', 2090, 642], ['teacup', '1', 2150, 642], ['teacup', '4', 2190, 642], ['honey', '', 1775, 612], ['cookie', '', 1825, 612],
    ['teapot', '', 2440, 818], ['cupcake', '0', 2520, 818], ['donut', '2', 2580, 818], ['chair', '0', 2350, 915], ['chair', '2', 2650, 915], ['stool', '3', 2250, 940], ['chefhat', '', 2370, 818], ['batter', '', 2060, 790]],
  folk: [['p', '1c110101', 1010, 965], ['uni', '0', 1180, 950], ['ghost', '', 1235, 726], ['cat', '', 1105, 472]],
  waiting: [['p', '38076022', 700, 900, 'throne'], ['p', '42011102', 850, 900, 'throne2'], ['p', '570b5002', 2230, 950], ['p', '10243200', 2380, 465, 'cradle']],
};
