// The sweet shop: an ice cream machine, a cake maker, a donut belt, popcorn, prize capsules and a till.
import { E, O, R, P, L, G, star, heart, flower, cloud, many, tint } from '../gfx.js';
import { wall, floor, tree, hills, balloon, box, table, shelf, windowPane, player, cooker } from '../kit.js';
import { W, make, remove, release, attach, burst, after, rand, pick, feel, info, changed, kid } from '../world.js';
import { sound } from '../sound.js';
import { friends } from '../actions.js';
import { isBeing } from '../actors.js';
import { COLORS, SCOOPS } from '../things.js';

const WH = '#fff', D = '#4b2a5b', LINE = 868;
const look = () => R(0, 0, 2900, 1000, 0, 'url(#day)') + cloud(110, 190, 1) + cloud(330, 100, .7) + hills(800, 460, '#a8e08a', 460) + R(0, 840, 460, 160, 0, '#cfc6e3') + R(0, 836, 460, 16, 0, '#e9e2f5') + many(5, i => R(20 + i * 92, 924, 54, 10, 4, WH)) + tree(40, 850, .8)
  + L('M404 850V560', '#7a5be0', 12) + O(404, 540, 27, '#fff0b0') + P('M376 536L404 498L432 536Z', '#7a5be0')
  + wall(440, 0, 2900, 850, '#ffe0ee', 'stripes') + R(440, 0, 22, 1000, 0, '#ff9fc9') + R(462, 560, 2438, 290, 0, '#fff', 'opacity=".45"') + R(462, 552, 2438, 12, 0, '#ff9fc9') + floor(462, 850, 2900, 1000, '#c9f0ea', 'tiles')
  + many(23, i => P(`M${462 + i * 106} 0h106v64a53 46 0 0 1-106 0Z`, i % 2 ? WH : '#ff6fae')) + R(462, 0, 2438, 14, 0, '#e0588f')
  + G('translate(1395 250)', E(0, 0, 150, 74, '#9b6bf0') + E(0, 0, 136, 62, '#b48af5') + G('scale(1.5) translate(-46 24)', O(0, -20, 0, WH)) + star(-96, 0, 18, '#ffe08a') + star(96, 0, 18, '#ffe08a') + P('M-22 4H22L0 52Z', '#e8a85a') + O(-13, -8, 19, '#ff9ecb') + O(13, -8, 19, '#a8ecd0') + O(0, -28, 19, '#fff1cf'));

// Tap a flavor to add a scoop to the cone that is standing under it. The star adds sprinkles.
const iceCream = {
  id: 'icecream', x: 730, y: LINE - 6, z: 852, hit: [-180, -450, 360, 450], seats: [{ x: 0, y: -116, item: true }], shelves: [{ x0: 70, x1: 170, y: -112 }],
  look: () => R(-180, -110, 360, 110, 12, '#5fc8c0') + R(-190, -124, 380, 22, 10, '#8fe3da') + many(5, i => heart(-136 + i * 68, -52, 16, '#a8ece2')) + R(-170, -440, 340, 150, 26, '#ff8fc4') + R(-158, -428, 316, 126, 18, '#ffb3d9') + many(6, i => { const x = -118 + (i % 6) * 41; return O(x, -392, 18, '#fff') + O(x, -392, 14, SCOOPS[i]); }) + star(130, -392, 24, '#ffd24a')
    + R(-46, -300, 92, 34, 8, '#d9e3f2') + P('M-16-268H16L9-244H-9Z', '#b9c5dd') + L('M-150-300V-124M150-300V-124', '#ff8fc4', 22) + O(-120, -336, 0, WH) + R(-120, -350, 236, 28, 14, '#ff8fc4') + many(3, i => star(-66 + i * 66, -336, 9, WH)) + P('M-22-116H22L15-104H-15Z', '#b9c5dd')
    + [[-124, 0], [-124, 1], [-124, 2]].map(([x, i]) => P(`M${x - 20} ${-150 - i * 13}H${x + 20}L${x} ${-116 - i * 13}Z`, i % 2 ? '#f2bc6a' : '#e8a85a')).join(''),
  take: [-60, -270, 120, 180], takes: (o, f) => o.k === 'cone' && !f.kids.length, put(f, o) { attach(o, f, 0); sound.clink(); },
  tap(f, x, y) {
    const cone = f.kids[0];
    if (y > -430 && y < -350 && x > -142 && x < 160) {
      if (!cone) { attach(make('cone', '', f.x, f.y), f, 0); sound.clink(); }
      const o = f.kids[0], i = Math.floor((x + 138) / 41), scoops = o.v.replace('s', '');
      if (i > 5) { o.v = scoops ? scoops + 's' : ''; sound.shake(); burst('confetti', f.x, f.y - 220, 14, { v: 90 }); } else if (scoops.length < 6) { o.v = scoops + i + (o.v.includes('s') ? 's' : ''); o.sq = .3; sound.squeak(); sound.puff(); burst('drop', f.x, f.y - 230, 5, { color: SCOOPS[i], v: 60 }); } else { sound.boing(); o.sq = .3; }
      o.st = 0; changed(); return;
    }
    if (x < -80 && y > -230) { if (W.all.filter(o => o.k === 'cone' && o.place === f.place).length < 7) { const o = make('cone', '', f.x - 124, f.y - 150); if (!cone) attach(o, f, 0); else release(o, -160, -420); } sound.pop(); return; }
    if (cone && y > -300) { release(cone, 190, -420); sound.whoosh(); return; }
    sound.clink();
  },
};
// Three buttons: frosting, topping, and out it comes
const cakeMaker = {
  id: 'cakemaker', x: 1160, y: LINE - 6, z: 852, hit: [-170, -400, 340, 400], keep: true, s: { c: 0, t: 0 }, key: s => `${s.c}${s.t}`, seats: [{ x: 0, y: -140, item: true }],
  look: s => R(-160, -120, 320, 120, 14, '#9b6bf0') + R(-170, -136, 340, 22, 10, '#b48af5') + E(0, -138, 74, 14, '#d9e3f2') + R(-160, -400, 320, 110, 26, '#9b6bf0') + L('M-142-300V-130M142-300V-130', '#9b6bf0', 22) + R(-148, -390, 296, 90, 18, '#c9a6ff') + P('M-34-300H34L18-262H-18Z', COLORS[s.c])
    + O(-94, -345, 34, WH) + O(-94, -345, 27, COLORS[s.c]) + O(0, -345, 34, WH) + G('translate(0 -345)', [G('translate(0 22) scale(.7)', P('M0 0C-26-16-30-44 0-42C30-44 26-16 0 0Z', '#ff4f6d')), R(-5, -18, 10, 38, 3, '#4fb3f0') + P('M0-34q9 10 0 15q-9-5 0-15Z', 'url(#fire)'), star(0, 0, 22, '#ffd24a'), flower(0, 0, 21, '#ff9ecb'), G('translate(0 16) scale(.5)', P('M-34 0L-40-38L-19-20L0-48L19-20L40-38L34 0Q0 9-34 0Z', 'url(#gold)'))][s.t])
    + O(94, -345, 36, WH) + O(94, -345, 29, '#3fb56b') + P('M84-362L110-345L84-328Z', WH) + many(3, i => star(-90 + i * 90, -62, 19, '#ffe08a')),
  take: [-90, -290, 180, 180], takes: (o, f) => ['cake', 'batter'].includes(o.k) && !f.kids.length, put(f, o) { if (o.k === 'batter') { remove(o); bake(f); } else { attach(o, f, 0); sound.clink(); } },
  tap(f, x, y) {
    const cake = f.kids[0];
    if (y < -300) {
      if (x < -47) { f.s.c = (f.s.c + 1) % 7; sound.pop(); if (cake) { cake.v = f.s.c + (cake.v[1] || '0'); cake.sq = .2; burst('drop', f.x, f.y - 240, 8, { color: COLORS[f.s.c] }); } } else if (x < 47) { f.s.t = (f.s.t + 1) % 5; sound.ting(); if (cake) { cake.v = (cake.v[0] || '0') + f.s.t; cake.sq = .2; burst('star', f.x, f.y - 210, 5); } } else if (!cake) bake(f); else { release(cake, 330, -480); sound.whoosh(); after(.6, () => bake(f)); }
      changed(); return;
    }
    if (cake) { cake.sq = .3; sound.boing(.3); } else bake(f);
  },
  offset: f => f.go > 0 ? [Math.sin(W.t * 60) * 3, 0] : [0, 0], tick(f, dt) { if (f.go > 0) f.go -= dt; },
};
const bake = f => { if (f.go > 0 || f.kids.length) return; f.go = 1; sound.whirr(); after(.9, () => { if (f.kids.length) return; const o = make('cake', `${f.s.c}${f.s.t}`, f.x, f.y); attach(o, f, 0); o.sq = .4; sound.ding(); burst('puff', f.x, f.y - 190, 7); burst('star', f.x, f.y - 200, 8); for (const b of friends()) if (Math.abs(b.x - f.x) < 500) feel(b, 'star'); }); };
const till = {
  id: 'till', x: 1520, y: LINE + 4, z: 870, hit: [-60, -260, 120, 124], shelves: [{ x0: 66, x1: 176, y: -128 }, { x0: -176, x1: -66, y: -128 }],
  look: () => R(-180, -122, 360, 122, 12, '#ffc93c') + R(-190, -136, 380, 22, 10, '#fff3c4') + R(-164, -104, 328, 84, 10, '#ffdf7a') + many(5, i => G(`translate(${-128 + i * 64} -34) scale(.72)`, [O(0, -25, 26, '#d99a5a') + O(0, -25, 20, '#ff8fc4') + O(0, -25, 8, '#ffdf7a'), P('M-22-26H22L15 0H-15Z', '#ff9f6b') + O(0, -34, 23, '#a8ecd0')][i % 2])) + P('M-54-134L-44-214H44L54-134Z', '#ff6fae') + R(-38, -250, 76, 40, 8, '#4b4f8f') + R(-30, -243, 60, 26, 4, '#a8ecd0') + many(9, i => R(-30 + (i % 3) * 22, -200 + Math.floor(i / 3) * 18, 16, 12, 3, WH)) + heart(0, -231, 9, '#ff5b9d'),
  take: [-60, -270, 120, 140], takes: o => ['coin', 'gem'].includes(o.k), put(f, o) { remove(o); sound.register(); burst('star', f.x, f.y - 230, 10); for (const b of friends()) if (Math.abs(b.x - f.x) < 400) feel(b, 'happy'); },
  tap(f) { sound.register(); burst('star', f.x, f.y - 230, 5); if (W.all.filter(o => o.k === 'coin' && o.place === f.place).length < 6) release(make('coin', '', f.x, f.y - 200), rand(-1, 1) > 0 ? 330 : -330, -620); },
};
// Donuts ride along and get frosted under the arch
const belt = {
  id: 'belt', x: 2010, y: LINE - 4, z: 854, hit: [-260, -330, 130, 240], shelves: [{ x0: -240, x1: 262, y: -128 }],
  look: () => R(-262, -128, 520, 34, 17, '#6c7599') + many(9, i => O(-236 + i * 59, -111, 11, '#b9c5dd')) + many(3, i => R(-210 + i * 196, -96, 26, 96, 5, '#8f9bb8')) + R(-262, -330, 124, 204, 18, '#5fb8e8') + R(-250, -318, 100, 64, 10, '#a8dcff') + O(-200, -286, 23, '#d99a5a') + O(-200, -286, 8, '#a8dcff') + O(-200, -190, 30, WH) + O(-200, -190, 24, '#f25a6a') + P('M-212-206L-184-190L-212-174Z', WH) + P('M-20-128V-250Q-20-300 40-300Q100-300 100-250V-128H76V-246Q76-272 40-272Q4-272 4-246V-128Z', '#ff8fc4') + star(40, -288, 17, '#ffe08a'),
  front: () => R(4, -262, 72, 34, 8, '#ffb3d9') + many(3, i => P(`M${14 + i * 21}-228h12l-6 16Z`, COLORS[i])),
  tap(f) { if (W.all.filter(o => o.k === 'donut' && o.place === f.place).length > 7) return sound.creak(); sound.crank(); const o = make('donut', '7', f.x - 170, f.y - 150); o.v = '7'; release(o, 0, 0); after(.2, sound.pop); },
  tick(f, dt) { for (const o of W.all) if (o.on?.f === f && o.rest) { const was = o.x; o.x += dt * 95; if (was < f.x + 40 && o.x >= f.x + 40 && !isBeing(o)) { if (['donut', 'cupcake', 'heartcookie', 'lollipop'].includes(o.k)) o.v = String(Math.floor(rand(0, 7))); else if (o.k === 'cake') o.v = Math.floor(rand(0, 7)) + (o.v[1] || '0'); else if (o.k === 'cone' && o.v && !o.v.includes('s')) o.v += 's'; o.sq = .3; sound.shake(); burst('confetti', o.x, o.y - 60, 14, { v: 120 }); changed(); } if (o.x > f.x + 262) { o.rest = false; o.on = null; o.vx = 170; o.goal = null; o.from = o.y; } } },
  over(c, f, t) { c.fillStyle = '#ffe08a'; for (let i = 0; i < 9; i++) { const x = -236 + ((i * 59 + t * 95) % 500); c.fillRect(x, -126, 14, 4); } },
};
const capsules = {
  id: 'capsules', x: 2400, y: LINE + 10, z: 868, s: {}, hit: [-74, -330, 148, 330],
  look: () => R(-54, -34, 108, 34, 8, '#c43a5a') + R(-66, -170, 132, 142, 16, '#f25a6a') + O(0, -240, 78, 'url(#glass)') + many(13, i => { const a = i * 2.4, r = 14 + i * 4.2; return O((Math.cos(a) * r).toFixed(1), (-232 + Math.sin(a) * r * .8).toFixed(1), 15, COLORS[i % 7]) + E((Math.cos(a) * r - 4).toFixed(1), (-238 + Math.sin(a) * r * .8).toFixed(1), 4, 3, WH, 'opacity=".7"'); }) + R(-46, -330, 92, 22, 10, '#f25a6a') + O(0, -126, 25, '#ffd24a') + R(-18, -131, 36, 10, 5, WH) + R(-26, -86, 52, 40, 8, '#7a2a40'),
  take: [-70, -190, 140, 150], takes: o => o.k === 'coin', put(f, o) { remove(o); prize(f); }, tap: f => prize(f), offset: f => f.go > 0 ? [Math.sin(W.t * 50) * 4, 0] : [0, 0], tick(f, dt) { if (f.go > 0) f.go -= dt; },
};
const prize = f => { if (f.go > 0) return; if (W.all.filter(o => o.k === 'capsule' && o.place === f.place).length > 4) return sound.creak(); f.go = .6; sound.crank(); after(.55, () => { const o = make('capsule', String(Math.floor(rand(0, 6))), f.x, f.y - 60); release(o, rand(-190, 190), -380); sound.pop(); }); };
const popcorn = {
  id: 'popcorn', x: 2610, y: LINE - 4, z: 856, s: {}, hit: [-84, -360, 168, 360],
  look: () => many(2, i => O(-50 + i * 100, -18, 20, '#4b4f8f') + O(-50 + i * 100, -18, 9, '#ffd24a')) + R(-80, -110, 160, 86, 10, '#f25a6a') + many(3, i => R(-66 + i * 50, -106, 22, 78, 3, WH)) + R(-74, -300, 148, 192, 6, 'url(#glass)') + E(0, -122, 66, 24, '#fff3c4') + many(8, i => O(-52 + i * 15, -136 - (i % 3) * 8, 11, i % 2 ? '#fff8dc' : '#ffe9a0')) + R(-20, -282, 40, 26, 8, '#d9a02e') + L('M0-300V-282', D, 5) + R(-88, -322, 176, 26, 10, '#f25a6a') + P('M-88-322L-60-366H60L88-322Z', '#ffd24a') + star(0, -342, 13, WH),
  tap(f) { if (f.go > 0) return; f.go = 1.6; for (let i = 0; i < 12; i++) after(i * .12, () => { sound.pop(); burst('crumb', f.x + rand(-20, 20), f.y - 260, 3, { color: '#fff3c4', size: 9 }); }); after(1.5, () => { if (W.all.filter(o => o.k === 'popcorn' && o.place === f.place).length < 5) release(make('popcorn', '', f.x, f.y - 130), -330, -460); sound.ding(); }); }, tick(f, dt) { if (f.go > 0) f.go -= dt; },
};
const jukebox = player('jukebox', 2790, LINE, () => P('M-74 0V-190Q-74-280 0-280Q74-280 74-190V0Z', '#9b6bf0') + P('M-60-10V-186Q-60-264 0-264Q60-264 60-186V-10Z', '#ffd24a') + P('M-46-20V-182Q-46-248 0-248Q46-248 46-182V-20Z', '#ff8fc4') + O(0, -180, 38, D) + O(0, -180, 13, '#ffe08a') + R(-34, -112, 68, 76, 8, '#fff3c4') + many(4, i => L(`M-24 ${-98 + i * 16}H24`, '#e0588f', 6)), [-76, -280, 152, 280]);
jukebox.light = f => W.party[f.place.id] ? [0, -150, 250, '#ff8fc4', .7] : null;

export default {
  id: 'sweets', w: 2900, start: 1050, color: '#a9e2fb', outdoors: false, look, roof: o => o.x > 460 ? 100 : 20,
  floors: [{ x0: 0, x1: 2900, y0: 872, y1: 980 }],
  fixtures: [balloon(205, 945), windowPane('window', 570, 420, 130, 190, '#ff9fc9'), iceCream, cakeMaker, till, shelf('jars1', 1690, 360, 220, '#ff9fc9'), shelf('jars2', 1690, 500, 220, '#ff9fc9'), belt, shelf('sweets', 2060, 420, 330, '#ff9fc9'), capsules, popcorn, jukebox, table('table', 1390, 965, 250, 104, '#ff9fc9'), table('table2', 930, 970, 230, 100, '#8fe3da')],
  stuff: [['lollipop', '0', 1610, 362], ['lollipop', '2', 1660, 362], ['lollipop', '4', 1710, 362], ['lollipop', '5', 1760, 362], ['heartcookie', '0', 1620, 502], ['heartcookie', '3', 1680, 502], ['cookie', '', 1735, 502], ['cookie', '', 1775, 502], ['cupcake', '0', 1930, 422], ['cupcake', '1', 1985, 422], ['cupcake', '3', 2040, 422], ['pie', '0', 2110, 422], ['cake', '24', 2185, 422],
    ['donut', '0', 1370, 744], ['popsicle', '1', 1670, 744], ['cone', '03', 860, 750], ['plate', '1', 1340, 867], ['plate', '3', 1440, 867], ['smoothie', '5', 900, 876], ['smoothie', '2', 965, 876], ['stool', '0', 1240, 975], ['stool', '2', 1560, 978], ['stool', '4', 790, 975], ['coin', '', 1790, 960], ['coin', '', 1840, 975], ['chefhat', '', 1590, 744], ['balloon', '6', 1880, 300], ['teddy', '3', 2700, 975]],
  folk: [['p', '25a92111', 1655, 950], ['bear', '', 2260, 950]],
  waiting: [['p', '05b05201', 580, 950], ['p', '6a666060', 2060, 960], ['penguin', '', 2500, 950]],
};
