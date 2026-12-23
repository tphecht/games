// The dress-up salon: makeover chairs, a bubble spa, racks of clothes, a photo booth and a stage.
import { E, O, R, P, L, G, star, heart, flower, cloud, many, tint } from '../gfx.js';
import { wall, floor, tree, hills, balloon, shelf, lamp, windowPane, player, hooks } from '../kit.js';
import { W, make, remove, release, burst, after, rand, pick, feel, changed } from '../world.js';
import { sound } from '../sound.js';
import { friends } from '../actions.js';
import { isPerson } from '../actors.js';

const WH = '#fff', D = '#4b2a5b', LINE = 868;
const look = () => R(0, 0, 2900, 1000, 0, 'url(#dusk)') + cloud(110, 170, .9, '#ffeef8') + cloud(330, 280, .7, '#ffeef8') + hills(810, 460, '#b8d99a', 460) + R(0, 840, 460, 160, 0, '#cfc6e3') + R(0, 836, 460, 16, 0, '#e9e2f5') + many(5, i => R(20 + i * 92, 924, 54, 10, 4, WH)) + tree(390, 850, .7, '#7fcf78')
  + wall(440, 0, 1850, 850, '#d9c9fb', 'stars') + wall(1850, 0, 2900, 850, '#4b3f8f', 'stars') + R(440, 0, 22, 1000, 0, '#9b6bf0') + R(1838, 0, 22, 850, 0, '#9b6bf0') + R(462, 610, 1376, 240, 0, '#f3ecff') + many(17, i => R(474 + i * 81, 630, 66, 200, 12, '#e6dafb')) + R(462, 602, 1376, 14, 0, '#ffd24a')
  + floor(462, 850, 1850, 1000, '#ffe3ef', 'tiles') + floor(1850, 850, 2900, 1000, '#7a5bb8', 'boards')
  + many(16, i => O(490 + i * 90, 40, 12, '#fff3b8') + O(490 + i * 90, 40, 20, '#fff3b8', 'opacity=".35"')) + R(462, 16, 1376, 10, 0, '#ffd24a')
  + G('translate(690 250)', R(-190, -70, 380, 140, 70, '#ff8fc4') + R(-176, -58, 352, 116, 58, '#ffb3d9') + heart(0, 0, 42, WH) + star(-90, 0, 28, '#ffe08a') + star(90, 0, 28, '#ffe08a'));

const chair = (id, x, c) => ({
  id, x, y: 930, z: 905, hit: [-90, -480, 180, 480],
  look: () => R(-88, -486, 176, 250, 88, '#ffd24a') + R(-74, -472, 148, 222, 74, '#e6f8ff') + L('M-40-400L10-446M-34-364L44-436', WH, 9) + many(7, i => { const a = Math.PI * (1 + i / 6); return O((Math.cos(a) * 82).toFixed(1), (-398 + Math.sin(a) * 82).toFixed(1), 9, '#fff8dc'); }) + R(-104, -244, 208, 18, 8, WH)
    + E(0, -6, 56, 12, '#8f9bb8') + R(-10, -70, 20, 62, 5, '#b9c5dd') + R(-58, -200, 116, 130, 26, tint(c, -.1)) + R(-66, -96, 132, 30, 14, c) + R(-78, -134, 20, 52, 10, tint(c, .3)) + R(58, -134, 20, 52, 10, tint(c, .3)),
  shelves: [{ x0: -100, x1: -62, y: -242 }, { x0: 62, x1: 100, y: -242 }],
  seats: [{ x: 0, y: -96, pose: 'sit' }],
  sat(f, o) { sound.sparkle(); burst('star', f.x, f.y - 300, 8); if (isPerson(o)) after(.7, () => { if (f.kids.includes(o)) hooks.makeover(o); }); else { feel(o, 'star'); burst('bubble', f.x, f.y - 200, 12); } },
  tap(f) { const o = f.kids[0]; if (o && isPerson(o)) hooks.makeover(o); else { sound.snip(); burst('star', f.x, f.y - 380, 6); } },
});
const spa = {
  id: 'spa', x: 1190, y: 938, z: 912, hit: [-180, -110, 360, 110], light: () => [0, -90, 220, '#a8f0ff', .4],
  look: () => E(0, -96, 176, 34, '#8fe3f0'), front: () => P('M-184-96Q0-30 184-96C186-20 150 0 100 0H-100C-150 0-186-20-184-96Z', '#ff8fc4') + P('M-184-96Q0-30 184-96L183-78Q0-10-183-78Z', '#ffc4de') + many(5, i => heart(-110 + i * 55, -26 - Math.abs(i - 2) * -2, 13, WH)) + [[-120, -88, 18], [-80, -76, 23], [-30, -70, 19], [16, -70, 25], [66, -74, 19], [110, -84, 22]].map(([x, y, r]) => O(x, y, r, '#f6feff') + O(x - 5, y - 6, r * .28, WH)).join(''),
  seats: [-100, 0, 100].map(x => ({ x, y: -78, pose: 'sit' })), sat(f, o) { sound.splash(); burst('drop', f.x, f.y - 100, 12); feel(o, 'love', 2); },
  tap(f) { sound.bubble(); sound.fizz(); for (let i = 0; i < 16; i++) after(i * .06, () => burst('bubble', f.x + rand(-150, 150), f.y - 110, 1, { size: rand(10, 24) })); for (const k of f.kids) feel(k, 'laugh', 2); }, tick(f, dt) { if (Math.random() < dt * 4) burst('bubble', f.x + rand(-140, 140), f.y - 110, 1); },
};
const rail = (id, x, y, w) => ({ id, x, y, z: 6, look: () => L(`M${-w / 2} -106V-140M${w / 2} -106V-140`, '#ffd24a', 8) + R(-w / 2 - 12, -112, w + 24, 11, 5, '#ffd24a') + O(-w / 2 - 14, -107, 10, '#ffb52e') + O(w / 2 + 14, -107, 10, '#ffb52e'), shelves: [{ x0: -w / 2, x1: w / 2, y: 0 }] });
// Pulls out a surprise outfit every time
const machine = {
  id: 'outfits', x: 1720, y: LINE + 4, z: 860, s: {}, hit: [-96, -370, 192, 370],
  look: () => R(-90, -350, 180, 350, 26, '#ff6fae') + R(-74, -334, 148, 170, 18, '#ffd3e6') + G('translate(0 -190) scale(1.15)', P('M-30-104Q0-112 30-104L52-88L40-66L28-74L46-4Q0 12-46-4L-28-74L-40-66L-52-88Z', '#9b6bf0') + star(0, -48, 15, '#ffe08a')) + R(-60, -84, 120, 60, 10, '#7a2a55') + O(-40, -124, 17, '#ffd24a') + O(4, -124, 12, '#5fcf80') + O(38, -124, 12, '#4fb3f0') + L('M90-220H112V-270', '#b9c5dd', 11) + O(112, -282, 16, '#f25a6a'),
  offset: f => f.go > 0 ? [Math.sin(W.t * 55) * 4, 0] : [0, 0], tick(f, dt) { if (f.go > 0) f.go -= dt; },
  tap(f) { if (f.go > 0) return; f.go = .8; sound.whirr(); after(.8, () => { const old = W.all.filter(o => o.k === 'outfit' && o.place === f.place && !o.at && !o.on); if (old.length > 5) remove(old[0]); const o = make('outfit', Math.floor(rand(0, 15)).toString(36) + Math.floor(rand(0, 10)), f.x, f.y - 60); release(o, rand(-260, -60), -560); sound.ding(); burst('confetti', f.x, f.y - 60, 18); }); },
};
const booth = {
  id: 'booth', x: 1500, y: LINE + 10, z: 862, s: {}, hit: [-130, -400, 260, 400],
  look: () => R(-130, -400, 260, 400, 18, '#4fb3f0') + R(-112, -326, 224, 312, 8, '#fff3c4') + many(9, i => star(-84 + (i % 3) * 84, -286 + Math.floor(i / 3) * 78, 15, ['#ffb3d9', '#c9a6ff', '#a8dcff'][i % 3])) + R(-100, -100, 200, 20, 8, '#ff8fc4') + L('M-80-84V-14M80-84V-14', '#e0588f', 12) + G('translate(0 -364)', R(-32, -18, 64, 38, 8, WH) + O(0, 0, 14, D) + O(-3, -4, 4, WH) + O(23, -10, 4, '#ff5b6b')),
  front: () => P('M-130-330H-76C-84-220-104-140-98-10H-130Z', '#ff6fae') + P('M130-330H76C84-220 104-140 98-10H130Z', '#ff6fae') + L('M-110-320Q-106-160-116-14M110-320Q106-160 116-14', '#e0588f', 5), seats: [{ x: -46, y: -98, pose: 'sit' }, { x: 46, y: -98, pose: 'sit' }],
  sat: f => snap(f), tap: f => snap(f),
};
const snap = f => { if (f.busy) return; f.busy = true; [0, .55, 1.1].forEach((d, i) => after(d, () => { sound.tick(); for (const k of f.kids) feel(k, ['happy', 'silly', 'love'][i], .8); })); after(1.6, () => { f.busy = false; W.flash = .9; sound.flash(); burst('star', f.x, f.y - 200, 14); for (const k of f.kids) { feel(k, 'star', 1.5); k.cheer = 1; } }); };
const stage = {
  id: 'stage', x: 2330, y: LINE + 38, z: 880, s: {}, hit: [-330, -110, 660, 110], shelves: [{ x0: -340, x1: 340, y: -90, big: true }],
  look: () => P('M-340-96H340L372-62H-372Z', '#ffc4de') + R(-372, -64, 744, 64, 8, '#ff6fae') + many(13, i => O(-342 + i * 57, -32, 13, '#fff3b8') + O(-342 + i * 57, -32, 7, '#ffd24a')),
  tap(f) { sound.tada(); for (let i = 0; i < 5; i++) after(i * .2, () => burst('confetti', f.x + rand(-300, 300), 330, 18)); for (const o of friends()) if (Math.abs(o.x - f.x) < 480) { o.cheer = 1.4; feel(o, 'star', 2); } },
};
const curtains = {
  id: 'curtains', x: 2330, y: 250, z: 7, keep: true, s: { open: true }, key: s => s.open ? 1 : 0, hit: [-400, -110, 800, 130],
  look: s => many(s.open ? 0 : 12, i => P(`M${-372 + i * 62} -40h62v560q-31 24-62 0Z`, i % 2 ? '#f25a7a' : '#d9436a')) + [-1, 1].map(k => P(`M${k * 400}-40H${k * 230}C${k * 250} 160 ${k * 300} 300 ${k * 350} 330C${k * 330} 400 ${k * 330} 460 ${k * 336} 540H${k * 400}Z`, '#d9436a') + L(`M${k * 372}-20C${k * 370} 160 ${k * 368} 260 ${k * 372} 320M${k * 320}-20C${k * 324} 120 ${k * 340} 230 ${k * 358} 310`, '#b32f55', 6) + R(k * 360 - 34, 318, 68, 17, 8, '#ffd24a')).join('') + P('M-412-110H412V-30' + many(8, () => 'q-51 62-103 0') + 'Z', '#f25a7a') + R(-412, -116, 824, 16, 8, '#ffd24a') + many(7, i => star(-309 + i * 103, -58, 17, '#ffe08a')),
  tap(f) { f.s.open = !f.s.open; sound.whoosh(); if (f.s.open) sound.tada(); },
};
const spots = [2130, 2530].map((x, i) => ({ id: `spot${i}`, x, y: 300, z: 8, keep: true, s: { on: 1 }, key: s => s.on, hit: [-50, -40, 100, 90], look: s => R(-8, -60, 16, 34, 4, '#8f9bb8') + P('M-32-30H32L42 34H-42Z', '#3a3354') + E(0, 34, 42, 11, ['#6c7599', '#ff9ecb', '#8fe3ff', '#ffe680'][s.on]), tap(f) { f.s.on = (f.s.on + 1) % 4; sound.tick(); },
  over(c, f) { if (!f.s.on) return; const g = c.createLinearGradient(0, 34, 0, 540); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.save(); c.globalAlpha = .55; c.fillStyle = g; const w = Math.sin(W.t * .8 + i * 2) * 60; c.beginPath(); c.moveTo(-38, 34); c.lineTo(-130 + w, 540); c.lineTo(130 + w, 540); c.lineTo(38, 34); c.fill(); c.restore(); }, light: f => f.s.on ? [0, 480, 200, ['', '#ff9ecb', '#8fe3ff', '#ffe680'][f.s.on], .5] : null }));
const speaker = player('speaker', 2800, LINE + 20, () => R(-62, -250, 124, 250, 14, '#3a3354') + O(0, -78, 44, '#6c7599') + O(0, -78, 28, '#3a3354') + O(0, -78, 11, '#ff6fae') + O(0, -178, 29, '#6c7599') + O(0, -178, 16, '#3a3354') + O(0, -178, 7, '#5fb8ff') + heart(0, -230, 10, '#ff6fae'), [-66, -254, 132, 254]);

export default {
  id: 'salon', w: 2900, start: 1000, color: '#d9a6f5', outdoors: false, look, roof: o => o.x > 460 ? 60 : 20,
  floors: [{ x0: 0, x1: 2900, y0: 872, y1: 980 }],
  fixtures: [balloon(210, 945), chair('chair1', 590, '#ff8fc4'), chair('chair2', 830, '#5fc8e8'), spa, rail('rail1', 1130, 380, 320), rail('rail2', 1130, 565, 320), booth, machine, shelf('hats', 1470, 220, 260, '#9b6bf0'), shelf('hats2', 1740, 220, 170, '#9b6bf0'), shelf('hats3', 1470, 370, 260, '#9b6bf0'), shelf('hats4', 1740, 370, 170, '#9b6bf0'), curtains, ...spots, stage, speaker],
  stuff: [['outfit', '11', 1000, 380], ['outfit', '32', 1086, 380], ['outfit', '56', 1172, 380], ['outfit', '66', 1258, 380], ['outfit', '83', 1000, 565], ['outfit', '93', 1086, 565], ['outfit', 'a4', 1172, 565], ['outfit', 'e8', 1258, 565],
    ['tiara', '1', 1390, 222], ['witchhat', '1', 1470, 222], ['partyhat', '4', 1555, 222], ['piratehat', '', 1740, 222], ['bunnyears', '1', 1380, 372], ['unicornhorn', '', 1470, 372], ['strawhat', '2', 1565, 372], ['sunnies', '0', 1690, 372], ['glasses', '1', 1775, 372],
    ['wings', '1', 1330, 975], ['wings', '0', 2060, 975], ['cape', '2', 1380, 965], ['necklace', '0', 768, 688], ['necklace', '3', 892, 688], ['hairbrush', '0', 528, 688], ['paintbrush', '0', 652, 688], ['paintbrush', '1', 690, 965], ['paintbrush', '2', 730, 972], ['bow', '3', 950, 965], ['mask', '1', 1600, 965], ['moustache', '', 1665, 975], ['clownnose', '', 1010, 972], ['guitar', '1', 2590, 816], ['maraca', '3', 2060, 816], ['headphones', '0', 2700, 970], ['camera', '', 2170, 975], ['phone', '4', 1790, 970]],
  folk: [['p', '36754111', 960, 940], ['gir', '1', 1950, 950]],
  waiting: [['p', '24a30401', 2330, 816], ['p', '49153311', 2480, 816], ['bunny', '', 1290, 955]],
};
