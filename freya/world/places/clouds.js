// Cloud land: bouncy clouds, a rainbow slide, a star cannon, a potion cauldron, a thunder drum and a dragon's nest.
import { E, O, R, P, L, G, star, heart, flower, cloud, many, tint } from '../gfx.js';
import { balloon, box, shaker, sky, stars, slide, swing, shelf } from '../kit.js';
import { W, make, remove, release, attach, burst, after, rand, pick, feel, changed, info } from '../world.js';
import { sound } from '../sound.js';
import { friends, enchant } from '../actions.js';
import { POTIONS } from '../things.js';
import { isBeing } from '../actors.js';

const WH = '#fff', D = '#4b2a5b';
const RAIN = ['#ff6b8f', '#ffab4a', '#ffe066', '#6fdc8c', '#5fb8ff', '#a77bff'];
const puffs = (y, w, c, r, step) => many(Math.ceil(w / step) + 1, i => O(i * step, y + (i % 3) * r * .14, r * (1 + (i % 2) * .22), c));
const look = () => R(0, 0, 3000, 1000, 0, 'url(#dusk)') + many(50, i => star((i * 517) % 2980 + 10, (i * 191) % 620 + 10, 3 + i % 5, WH, 'opacity=".75"')) + many(9, i => cloud(120 + i * 350, 160 + (i * 137) % 400, .6 + (i % 3) * .3, '#fff', 'opacity=".45"'))
  + G('translate(1500 700) scale(1.15)', R(-46, -150, 92, 160, 0, '#ffe6f5') + R(-100, -96, 40, 110, 0, '#f5d6ee') + R(60, -96, 40, 110, 0, '#f5d6ee') + P('M-58-150L0-240L58-150ZM-108-96L-80-160L-52-96ZM52-96L80-160L108-96Z', '#b48af5') + P('M-18 10V-20Q0-44 18-20V10Z', '#c98bff') + star(0, -112, 14, '#ffd24a'), 'opacity=".75"')
  + puffs(800, 3000, '#f3e0ff', 90, 118) + puffs(850, 3000, '#fbeeff', 84, 104) + R(0, 850, 3000, 150, 0, '#fff') + puffs(872, 3000, WH, 62, 88) + many(20, i => E(80 + i * 152, 930 + (i % 3) * 22, 54, 9, '#efe0fb'));

const puffy = (id, x, y, s, bounce) => ({ id, x, y, z: 500 + y / 10, s: {}, hit: [-150 * s, -20 * s, 300 * s, 80 * s], shelves: [{ x0: -130 * s, x1: 130 * s, y: 0, big: true, bounce }], offset: f => { f.s.dip = (f.s.dip || 0) * .9; return [0, f.s.dip * 16]; },
  look: () => G(`scale(${s})`, E(0, 22, 150, 36, bounce ? '#ffd3ea' : WH) + O(-90, 20, 40, bounce ? '#ffd3ea' : WH) + O(-30, 34, 48, bounce ? '#ffc4e2' : '#f3e6ff') + O(44, 32, 50, bounce ? '#ffc4e2' : '#f3e6ff') + O(100, 20, 36, bounce ? '#ffd3ea' : WH) + E(0, 6, 128, 14, WH) + (bounce ? O(-22, 30, 5, D) + O(22, 30, 5, D) + L('M-10 40q10 9 20 0', D, 4) : '')),
  tap(f) { f.s.dip = 1; sound.boing(.5); for (const o of W.all) if (!o.at && o.on?.f === f && o.rest) release(o, 0, -900); } });
const rainbow = slide('rainbow', 800, 470, many(17, i => { const a = Math.PI * (1.06 + i / 16 * .9); return `${Math.round(Math.cos(a) * 330 + 330)},${Math.round(Math.sin(a) * 330 + 330)};`; }).split(';').filter(Boolean).map(q => q.split(',').map(Number)).slice(3), {
  z: 700, look: () => RAIN.map((c, i) => P(`M${-20 + i * 17} 400A${350 - i * 17} ${350 - i * 17} 0 0 1 ${680 - i * 17} 400`, 'none', `stroke="${c}" stroke-width="18"`)).join(''),
  hit: [40, -40, 570, 170], tap(f) { sound.magic(); for (let i = 0; i < 9; i++) burst('star', f.x + 60 + i * 65, f.y + 60 - Math.sin(i / 8 * 3.1) * 70, 2, { color: RAIN[i % 6] }); },
});
const cannon = {
  id: 'cannon', x: 2210, y: 930, z: 905, s: {}, hit: [-120, -230, 240, 230], offset: f => f.kick > 0 ? [-26 * f.kick, 10 * f.kick] : [0, 0],
  look: () => '<g/>', seats: [{ x: 66, y: -150, pose: 'sit', reach: 130 }],
  front: () => P('M-96-60L20-196L112-124L-20 6Q-70 20-100-14Q-114-40-96-60Z', '#7a5be0') + P('M10-206L126-116L108-92L-10-184Z', '#ffd24a') + star(-6, -84, 28, '#ffe08a') + O(-50, -34, 46, '#ffc93c') + O(-50, -34, 30, '#ff8fc4') + star(-50, -34, 16, WH),
  sat(f, o) { feel(o, 'wow', 1.4); sound.crackle(); after(.5, sound.tick); after(1, () => fire(f)); }, tap: f => fire(f), tick(f, dt) { if (f.kick > 0) f.kick -= dt * 3; if (f.kids.length && Math.random() < dt * 14) burst('spark', f.x - 100, f.y - 50, 1); },
};
const fire = f => { f.kick = 1; sound.boom(); const x = f.x + 90, y = f.y - 200; burst('puff', x, y, 12); burst('star', x, y, 22, { v: 700 }); burst('confetti', x, y, 16); const o = f.kids[0]; if (o) { release(o, 60, -1900); o.vx = f.x > 1500 ? -640 : 640; o.flip2 = 5; o.r = 0; feel(o, 'laugh', 3); after(.1, sound.whoosh); } else { const s = make('starling', '', x, y); if (W.all.filter(q => q.k === 'starling' && q.place === f.place).length > 7) remove(s); else release(s, -400, -1400); } };
// Three things make a potion. What goes in decides what comes out.
const cauldron = {
  id: 'cauldron', x: 1760, y: 940, z: 915, keep: true, s: { n: 0, sum: 0 }, key: s => s.n ? s.sum % 8 : 'e', hit: [-100, -190, 200, 190], light: f => f.s.n ? [0, -130, 210, '#c9ffb0', .6] : null,
  look: s => L('M-54-20L-70 0M54-20L70 0', '#3a3354', 14) + P('M-96-120C-120-40-70 0 0 0C70 0 120-40 96-120Z', '#4b3f7a') + P('M-60-96C-80-50-50-20-30-14', 'none', 'stroke="#6f61a8" stroke-width="10" stroke-linecap="round"') + E(0, -126, 104, 24, '#6f61a8') + E(0, -126, 88, 17, s.n ? POTIONS[s.sum % 8].c : '#2a2350') + many(3, i => i < s.n ? star(-34 + i * 34, -56, 15, '#ffe08a') : star(-34 + i * 34, -56, 15, '#3a3062')),
  take: [-100, -250, 200, 170], takes: o => !isBeing(o) && !info(o).big, put(f, o) {
    f.s.sum += [...o.k].reduce((a, ch) => a + ch.charCodeAt(0), 0) + (parseInt(o.v, 36) || 0); remove(o); f.s.n++; sound.splash(); sound.bubble(); burst('bubble', f.x, f.y - 140, 10); burst('star', f.x, f.y - 150, 6, { color: '#c9ffb0' });
    if (f.s.n >= 3) after(.8, () => { const v = f.s.sum % 8; f.s = { n: 0, sum: 0 }; sound.magic(); sound.tada(); burst('puff', f.x, f.y - 160, 14); release(make('potion', String(v), f.x, f.y - 150), 270, -720); });
  }, tap(f) { sound.bubble(); f.mix = 1; burst('bubble', f.x, f.y - 140, 7); for (const b of friends()) if (Math.abs(b.x - f.x) < 300) feel(b, 'wow'); },
  over(c, f, t) { c.save(); c.translate(Math.sin(t * (f.mix > 0 ? 9 : 1.5)) * 34, -130); c.rotate(Math.sin(t * (f.mix > 0 ? 9 : 1.5)) * .2 + .2); c.fillStyle = '#c98a4a'; c.beginPath(); c.roundRect(-6, -120, 12, 122, 6); c.fill(); c.restore(); }, tick(f, dt) { if (f.mix > 0) f.mix -= dt; if (f.s.n && Math.random() < dt * 4) burst('bubble', f.x + rand(-60, 60), f.y - 140, 1); },
};
const tower = { id: 'tower', x: 1990, y: 880, z: 760, hit: [-60, -460, 120, 80], look: () => R(-116, -400, 232, 400, 10, '#c9a6ff') + R(74, -400, 42, 400, 8, '#b48af5') + P('M-150-396Q-60-470 20-660Q50-470 150-396Q0-350-150-396Z', '#5b3fb0') + star(-10, -452, 20, '#ffe08a') + star(50, -430, 12, '#ffe08a') + star(20, -664, 24, '#ffd24a') + R(-96, -364, 192, 300, 10, '#3f2f73') + many(6, i => star(-70 + i * 28, -340 + (i % 2) * 16, 5, '#8f7be0')) + R(-100, -254, 200, 11, 4, '#e0b884') + R(-100, -154, 200, 11, 4, '#e0b884') + R(-100, -66, 200, 13, 4, '#e0b884'), shelves: [{ x0: -92, x1: 92, y: -252 }, { x0: -92, x1: 92, y: -152 }, { x0: -92, x1: 92, y: -64 }], light: () => [0, -200, 190, '#ffd9ff', .4], tap: () => { sound.magic(); burst('star', 1990, 430, 12); } };
const drum = {
  id: 'thunder', x: 560, y: 300, z: 480, s: {}, hit: [-130, -80, 260, 130], offset: f => f.zap > 0 ? [Math.sin(W.t * 60) * 6 * f.zap, 0] : [0, Math.sin(W.t) * 6], look: () => cloud(0, 0, 1.5, '#8f8fc9') + O(-26, -14, 6, WH) + O(26, -14, 6, WH) + O(-26, -13, 3.5, D) + O(26, -13, 3.5, D) + L('M-38-28L-16-22M38-28L16-22', D, 5) + E(0, 6, 9, 7, D),
  tap(f) { f.zap = 1; sound.thunder(); W.flash = .35; for (const o of friends()) { feel(o, pick(['wow', 'laugh'])); if (!o.at && o.rest && Math.abs(o.x - f.x) < 450) release(o, 0, -520); } }, tick(f, dt) { if (f.zap > 0) f.zap -= dt * 1.4; },
  over(c, f) { if (!(f.zap > .2)) return; c.fillStyle = '#ffe066'; c.strokeStyle = WH; c.lineWidth = 5; c.beginPath(); c.moveTo(-10, 40); c.lineTo(34, 40); c.lineTo(8, 130); c.lineTo(46, 130); c.lineTo(-34, 270); c.lineTo(-6, 160); c.lineTo(-40, 160); c.closePath(); c.fill(); c.stroke(); },
};
const xylo = {
  id: 'xylophone', x: 1330, y: 930, z: 900, s: {}, hit: [-150, -120, 300, 124], look: () => '<g/>', front: () => L('M-140-20L136-34M-140-90L136-74', '#c98a4a', 12) + many(8, i => R(-142 + i * 36, -112 + i * 4, 30, 112 - i * 8, 9, [...RAIN, '#ff8fc4', '#fff3c4'][i]) + O(-127 + i * 36, -98 + i * 4, 4, WH) + O(-127 + i * 36, -14 - i * 4, 4, WH)),
  tap(f, x) { f.last = -1; ping(f, x); }, slide: (f, x) => ping(f, x),
  seats: [{ x: 0, y: -62, pose: 'sit', reach: 105 }], sat: f => { for (let i = 0; i < 8; i++) after(i * .07, () => { f.last = -1; ping(f, -130 + i * 36); }); },
  auto(f, n) { const i = [0, 5, 2, 7, 1, 6, 3, 4][n % 8]; f.hot = { i, at: W.t }; burst('star', f.x - 127 + i * 36, f.y - 100, 1, { color: RAIN[i % 6] }); },
  over(c, f) { if (!f.hot || W.t - f.hot.at > .2) return; c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.roundRect(-142 + f.hot.i * 36, -112 + f.hot.i * 4, 30, 112 - f.hot.i * 8, 9); c.fill(); },
};
const ping = (f, x) => { const i = Math.max(0, Math.min(7, Math.floor((x + 145) / 36))); if (f.last === i) return; f.last = i; sound.xylo([72, 74, 76, 77, 79, 81, 83, 84][i]); burst('star', f.x - 127 + i * 36, f.y - 90, 2, { color: RAIN[i % 6] }); for (const o of friends()) if (Math.abs(o.x - f.x) < 400 && Math.random() < .25) o.cheer = .5; };
const nest = { id: 'nest', x: 2720, y: 900, z: 880, s: {}, hit: [-160, -80, 320, 90], shelves: [{ x0: -120, x1: 120, y: -44 }], look: () => E(0, -46, 150, 26, '#8a5a3b'), front: () => P('M-168-50Q0-14 168-50C160 10 90 20 0 20C-90 20-160 10-168-50Z', '#b98652') + many(12, i => L(`M${-146 + i * 25} ${-30 + (i % 3) * 12}l34 ${i % 2 ? 14 : -10}`, i % 2 ? '#d9a878' : '#9a6a42', 7)), seats: [{ x: 60, y: -40, pose: 'sit', small: true, reach: 80 }, { x: -70, y: -40, pose: 'sit', small: true, reach: 80 }],
  tap(f) { sound.roar(); if (!W.all.some(o => o.k === 'dragonegg' && o.place === f.place) && W.all.filter(o => o.k === 'dragon').length < 7) { const o = make('dragonegg', '', f.x, f.y - 90); release(o, 0, -400); sound.tada(); } } };
const cloudBed = { id: 'cloudbed', x: 2480, y: 520, z: 520, hit: [-170, -60, 340, 130], look: () => cloud(0, 10, 1.9, '#fff'), front: () => cloud(40, 40, 1.35, '#f0e2ff') + star(10, 44, 14, '#ffe08a') + star(70, 40, 10, '#ffe08a'), offset: () => [0, Math.sin(W.t * .8) * 8], seats: [{ x: 124, y: -34, pose: 'lie', reach: 150 }], tap: f => { sound.puff(); [79, 76, 72, 67].forEach((n, i) => after(i * .3, () => sound.xylo(n))); } };
const starTree = shaker('startree', 330, 880, () => tree2(), [-120, -420, 240, 420], [['starling'], ['starling'], ['goldapple'], ['lollipop', 7]], 'sparkle', 760);
const tree2 = () => P('M-18 0C-10-80-14-150-10-200H12C14-150 14-80 24 0Z', '#e6b8e8') + O(-62, -230, 62, '#b48af5') + O(62, -230, 62, '#b48af5') + O(0, -300, 78, '#c9a6ff') + O(0, -220, 60, '#c9a6ff') + [[-70, -240], [-14, -330], [44, -286], [80, -222], [-24, -244], [16, -204]].map(([x, y]) => star(x, y, 20, '#ffe066')).join('');

const p = {
  id: 'clouds', w: 3000, start: 1450, color: '#8a7bf0', outdoors: true, horizon: 760, look, roof: () => 30,
  floors: [{ x0: 0, x1: 3000, y0: 870, y1: 980 }],
  fixtures: [balloon(150, 950), sky(1370, 130), starTree, drum, puffy('puff1', 580, 640, 1, 1), rainbow, puffy('puff2', 1130, 330, .8), swing('starswing', 1640, 90, 420, '#ffd24a', 490), xylo, cauldron, tower, cannon, puffy('puff3', 2260, 330, .85), cloudBed, puffy('puff4', 2800, 560, 1, 1), nest],
  stuff: [['potion', '0', 1930, 628], ['potion', '1', 1990, 628], ['potion', '3', 2050, 628], ['potion', '4', 1930, 728], ['potion', '2', 1990, 728], ['potion', '5', 2050, 728], ['book', '1', 1925, 816], ['wand', '2', 1985, 816], ['lantern', '', 2050, 816], ['starling', '', 1130, 330], ['broom', '', 1470, 975], ['balloon', '3', 1000, 250], ['balloon', '5', 2640, 220], ['dragonegg', '', 2720, 856], ['pillow', '1', 2380, 965], ['bubblewand', '', 1180, 960], ['gem', '1', 2300, 330], ['snowglobe', '', 2220, 330], ['unicornhorn', '', 740, 960], ['strawberry', '', 1880, 965], ['leaf', '', 1920, 975], ['shell', '2', 1960, 970]],
  folk: [['uni', '2', 1080, 940], ['p', '14700201', 940, 950, 0, [['wings', '0', 'back'], ['flowercrown', '', 'hat']]], ['dragon', '', 2650, 890, 'nest']],
  waiting: [['p', '28ae1022', 1590, 965, 0, [['witchhat', '1', 'hat']]], ['owl', '', 2100, 940], ['p', '46963100', 2480, 960]],
};
p.behind = stars(p);
export default p;
