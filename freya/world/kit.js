// Furniture and machines that more than one place uses. Each returns a fixture:
//   x, y       where it stands (its bottom middle)      z       what it is in front of (its y, unless given)
//   look(s)    its picture, front(s) what covers whoever sits in it, key(s) the parts of its state that change the picture
//   s          its state; saved with the world if keep is set
//   hit        [x, y, w, h] that can be tapped, tap(f, x, y)
//   shelves    flat tops where things can stand; in: only while open
//   seats      { x, y, pose } for sitting, lying, standing
//   take       [x, y, w, h] that swallows things for which takes(o) is true, put(f, o)
import { E, O, R, P, L, G, star, heart, flower, cloud, many, tint } from './gfx.js';
import { W, make, remove, release, burst, after, rand, pick, feel, place, info, changed, where } from './world.js';
import { sound } from './sound.js';
import { JUICE, THINGS } from './things.js';
import { friends, look as anyLook, surprise } from './actions.js';
import { isBeing, tall } from './actors.js';

export const hooks = { travel: () => {}, makeover: () => {} };
const D = '#4b2a5b', WH = '#fff';

export const wall = (x0, y0, x1, y1, c, pattern) => R(x0, y0, x1 - x0, y1 - y0, 0, c) + ({
  stripes: () => many(Math.floor((x1 - x0) / 70), i => R(x0 + 18 + i * 70, y0, 30, y1 - y0, 0, tint(c, .3))),
  dots: () => many(Math.floor((x1 - x0) / 60) * Math.floor((y1 - y0) / 60), i => { const n = Math.floor((x1 - x0) / 60), r = Math.floor(i / n); return O(x0 + 30 + (i % n) * 60 + (r % 2) * 24, y0 + 30 + r * 60, 6, tint(c, .4)); }),
  hearts: () => many(Math.floor((x1 - x0) / 90) * Math.floor((y1 - y0) / 80), i => { const n = Math.floor((x1 - x0) / 90), r = Math.floor(i / n); return heart(x0 + 40 + (i % n) * 90 + (r % 2) * 40, y0 + 40 + r * 80, 10, tint(c, .4)); }),
  stars: () => many(Math.floor((x1 - x0) / 100) * Math.floor((y1 - y0) / 80), i => { const n = Math.floor((x1 - x0) / 100), r = Math.floor(i / n); return star(x0 + 40 + (i % n) * 100 + (r % 2) * 46, y0 + 36 + r * 80, 10, tint(c, .45)); }),
  tiles: () => many(Math.floor((x1 - x0) / 50), i => L(`M${x0 + i * 50} ${y0}V${y1}`, tint(c, .45), 3)) + many(Math.floor((y1 - y0) / 50), i => L(`M${x0} ${y0 + i * 50}H${x1}`, tint(c, .45), 3)),
}[pattern]?.() || '');
export const floor = (x0, y0, x1, y1, c, how) => R(x0, y0, x1 - x0, y1 - y0, 0, c) + R(x0, y0 - 12, x1 - x0, 14, 0, WH, 'opacity=".75"') + (how === 'boards' ? many(Math.floor((x1 - x0) / 130), i => L(`M${x0 + 90 + i * 130} ${y0 + 3}L${x0 + 60 + i * 130} ${y1}`, tint(c, -.14), 3)) + L(`M${x0} ${(y0 + y1) / 2}H${x1}`, tint(c, -.1), 2) : how === 'tiles' ? many(Math.floor((x1 - x0) / 80), i => i % 2 ? '' : P(`M${x0 + 20 + i * 80} ${y0 + 2}h80l-10 ${(y1 - y0) / 2}h-80Z`, tint(c, .4)) + P(`M${x0 + 90 + i * 80} ${y0 + (y1 - y0) / 2 + 2}h80l-10 ${(y1 - y0) / 2 - 2}h-80Z`, tint(c, .4))) : '');

export const tree = (x, y, s, c = '#5fbd62', trunk = '#9a6a42') => G(`translate(${x} ${y}) scale(${s})`, P('M-16 0C-10-60-12-90-14-140H14C12-90 10-60 18 0Z', trunk) + O(-46, -168, 52, tint(c, -.1)) + O(46, -168, 52, tint(c, -.1)) + O(0, -212, 64, c) + O(-28, -180, 46, c) + O(32, -184, 44, c) + E(-20, -236, 24, 14, tint(c, .3), 'opacity=".7"'));
export const hills = (y, w, c, step = 700, h = 130) => P(`M0 ${y}` + many(Math.ceil(w / step), i => `Q${i * step + step / 2} ${y - h * (i % 2 ? .6 : 1)} ${(i + 1) * step} ${y}`) + `V1000H0Z`, c);

// ---------- the hot-air balloon that goes everywhere. Whoever is in the basket comes along. ----------
export const balloon = (x, y) => ({
  id: 'balloon', x, y, z: y, hit: [-150, -540, 300, 540],
  // With someone in the basket it floats up and down, and comes low again when another friend is being carried
  tick(f, dt) {
    const waiting = W.all.some(o => o.drag && isBeing(o)), to = f.kids.length && !waiting && !W.lift ? 165 - Math.cos((f.fly = (f.fly || 0) + dt) * .75) * 125 : 0;
    f.up = (f.up || 0) + (to - (f.up || 0)) * Math.min(1, dt * (waiting ? 3 : 1.3));
    if (!f.kids.length) f.fly = 0;
    if (f.puff > 0) { f.puff -= dt; burst('spark', f.x + rand(-10, 10), f.y - f.up - 235, 1, { vy: -120 }); }
  },
  offset: f => [Math.sin(W.t * .8) * (5 + (f.up || 0) * .12), -W.lift * 1150 - (f.up || 0) + Math.sin(W.t * 1.3) * 5 - 6], turn: f => Math.sin(W.t * .8 + 1) * Math.min(.05, (f.up || 0) * .0004),
  paint(c, f) { if (!(f.up > 3)) return; c.save(); c.translate(0, -196); fire(c, W.t, f.puff > 0 ? .75 : .4); c.restore(); },
  look: () => P('M-52-150L-104-270M52-150L104-270', 'none') + L('M-60-148L-112-268M60-148L112-268M-20-148L-36-250M20-148L36-250', '#a8692a', 4)
    + P('M0-560C-120-560-168-470-150-390C-136-326-76-280-44-246H44C76-280 136-326 150-390C168-470 120-560 0-560Z', '#ff8fc4')
    + P('M0-560C-60-560-92-470-80-390C-70-326-40-280-22-246H22C40-280 70-326 80-390C92-470 60-560 0-560Z', '#ffe08a') + P('M0-560C-24-560-34-470-30-390C-26-326-14-280-8-246H8C14-280 26-326 30-390C34-470 24-560 0-560Z', '#a8dcff')
    + star(0, -420, 34, WH) + E(-96, -470, 16, 34, WH, 'opacity=".5" transform="rotate(20 -96 -470)"') + R(-46, -250, 92, 12, 6, '#9b6bf0') + P('M0-226q14 20 0 34q-14-14 0-34Z', 'url(#fire)') + R(-70, -150, 140, 40, 8, '#a8692a'),
  front: () => P('M-84-118H84L70-6Q0 8-70-6Z', '#d99a5a') + many(4, i => L(`M${-80 + i * 2} ${-96 + i * 26}H${80 - i * 2}`, '#b87838', 4)) + many(7, i => L(`M${-60 + i * 20}-112L${-52 + i * 17}-2`, '#c4854a', 3)) + R(-92, -128, 184, 20, 10, '#a8692a') + many(4, i => heart(-60 + i * 40, -88, 11, '#ff6fae')),
  seats: [{ x: -46, y: -96, pose: 'sit', reach: 100 }, { x: 0, y: -100, pose: 'sit', reach: 100 }, { x: 46, y: -96, pose: 'sit', reach: 100 }],
  tap: () => hooks.travel(),
});

// ---------- furniture ----------
export const box = (id, x, y, w, h, { shelves = [], closed, open, says, ...more }) => ({
  id, x, y, keep: true, s: { open: false }, key: s => s.open ? 1 : 0, look: s => s.open ? open : closed, hit: [-w / 2, -h, w, h],
  shelves: shelves.map(s => ({ x0: -w / 2 + 24, x1: w / 2 - 24, in: true, y: s })),
  tap(f) { f.s.open = !f.s.open; sound[f.s.open ? 'open' : 'close'](); if (says && f.s.open) sound[says](); f.opened?.(f); }, ...more,
});
export const table = (id, x, y, w, h, c, cloth) => ({
  id, x, y, shelves: [{ x0: -w / 2 + 8, x1: w / 2 - 8, y: -h + 6, big: true }],
  look: () => L(`M${-w / 2 + 36} ${-h + 14}L${-w / 2 + 26}-4M${w / 2 - 36} ${-h + 14}L${w / 2 - 26}-4`, tint(c, -.25), 15) + (cloth ? P(`M${-w / 2} ${-h + 4}H${w / 2}V${-h + 50}` + many(8, i => `q${-w / 32} 20 ${-w / 16} 0q${-w / 32}-12 ${-w / 16} 0`) + 'Z', cloth) + many(6, i => heart(-w / 2 + w / 12 + i * w / 6, -h + 32, 8, WH)) : '') + R(-w / 2, -h, w, 18, 9, cloth ? tint(cloth, .4) : c),
});
export const shelf = (id, x, y, w, c = '#c98a55') => ({ id, x, y, z: 5, look: () => R(-w / 2, 0, w, 12, 5, c) + P(`M${-w / 2 + 20} 12h16l-16 20ZM${w / 2 - 20} 12h-16l16 20Z`, tint(c, -.2)), shelves: [{ x0: -w / 2 + 4, x1: w / 2 - 4, y: 2 }] });
export const lamp = (id, x, y, c, h = 190) => ({
  id, x, y, keep: true, s: { on: false }, key: s => s.on ? 1 : 0, hit: [-46, -h, 92, h],
  look: s => L(`M0-6V${-h + 40}`, '#d9c9e8', 8) + E(0, -5, 30, 8, '#c4b0dc') + P(`M-24 ${-h}H24L46 ${-h + 62}H-46Z`, s.on ? '#fff0a8' : c) + L(`M-45 ${-h + 62}H45`, tint(c, -.15), 6),
  light: f => f.s.on ? [0, -h + 50, 260, '#ffdf8a', .7] : null, tap(f) { f.s.on = !f.s.on; sound.tick(); },
});
export const windowPane = (id, x, y, w = 130, h = 170, c = '#fff') => ({
  id, x, y, z: 2, hit: [-w / 2, -h, w, h], key: () => W.night ? 1 : 0,
  look: () => { const arch = (a, f) => P(`M${-w / 2 + a} ${-a}V${-h + w / 2}A${w / 2 - a} ${w / 2 - a} 0 0 1 ${w / 2 - a} ${-h + w / 2}V${-a}Z`, f); return arch(-10, c) + arch(2, W.night ? '#2d2a6e' : '#a9e2fb') + (W.night ? star(-w * .22, -h * .5, 9, '#ffe680') + star(w * .1, -h * .32, 6, '#ffe680') + P(`M${w * .12} ${-h * .8}a18 18 0 1 0 16 24a15 15 0 0 1-16-24Z`, '#fff3c4') : cloud(-w * .06, -h * .55, .34) + O(w * .22, -h * .74, 15, '#ffe066') + E(-10, -4, w * .4, 26, '#8edb74')) + L(`M0 ${-h + 4}V-4M${-w / 2 + 4} ${-h * .45}H${w / 2 - 4}`, c, 7) + R(-w / 2 - 18, -8, w + 36, 15, 7, tint(c, -.08)); },
  tap: () => { W.night = !W.night; sound[W.night ? 'sparkle' : 'chirp'](); changed(); },
});
export const bed = (id, x, y, c, posts) => ({
  id, x, y, hit: [-170, -130, 340, 130],
  look: () => (posts ? R(-172, -330, 14, 330, 6, '#ffd98a') + R(158, -330, 14, 330, 6, '#ffd98a') + P('M-190-330Q0-420 190-330V-296' + many(8, () => 'q-24 26-47.5 0') + 'Z', c) + P('M-172-316C-150-240-168-170-176-120H-160C-140-180-120-250-128-312ZM172-316C150-240 168-170 176-120H160C140-180 120-250 128-312Z', tint(c, .4)) + O(0, -376, 12, '#ffd24a') : '')
    + P('M-184-10V-150Q-184-176-160-176Q-136-176-136-150V-10Z', tint(c, -.18)) + R(-172, -74, 344, 62, 14, WH) + R(-176, -34, 352, 30, 10, tint(c, -.18)) + P('M-150-112Q-110-124-72-110Q-66-88-74-72H-150Q-158-92-150-112Z', '#fdf6ff') + L('M-164-4V0M164-4V0', D, 12),
  front: () => P('M-52-92Q50-112 166-94Q180-60 172-22Q40-10-58-24Q-64-60-52-92Z', c) + P('M-52-92Q50-112 166-94L168-76Q50-94-56-72Z', tint(c, .5)) + many(5, i => star(-24 + i * 42, -50 + (i % 2) * 14, 9, tint(c, .55))),
  seats: [{ x: 126, y: -98, pose: 'lie', reach: 125 }, { x: 132, y: -76, pose: 'lie', reach: 125 }],
  tap: f => { sound.puff(); for (const k of f.kids) feel(k, 'laugh', 1.2); },
});
export const cooker = (id, x, y, { look, front, out, spot, hit, busy = 'bubble', ...more }) => ({
  id, x, y, hit, keep: true, s: { n: 0, j: '' }, key: s => s.n ? s.j : '-', look: s => look(s.n ? JUICE[blend(s.j)] : null), front,
  take: [-70, spot - 80, 140, 130], takes: o => info(o).food && !info(o).potion && o.k !== out,
  put(f, o) { const j = info(o).juice ?? (['soup', 'smoothie', 'pie'].includes(o.k) ? +o.v || 0 : 5); remove(o); f.s.n = Math.min(6, f.s.n + 1); f.s.j = (f.s.j + j).slice(-6); sound.splash(); burst('drop', f.x, f.y + spot, 9, { color: JUICE[j][0] === '#' ? JUICE[j] : '#ff8fc4' }); },
  tick(f, dt) { if (f.s.n && Math.random() < dt * 1.6) burst(busy, f.x + rand(-20, 20), f.y + spot, 1); if (f.go > 0) f.go -= dt; },
  tap(f) {
    if (!f.s.n) { sound.clink(); return; }
    if (f.go > 0) return;
    f.go = 1.3; sound[id === 'blender' ? 'whirr' : 'pour']();
    after(1, () => { const o = make(out, blend(f.s.j), f.x + 6, f.y + spot - 20); if (--f.s.n <= 0) { f.s.n = 0; f.s.j = ''; } sound.ding(); burst('star', o.x, o.y, 6); release(o, f.side || -260, -560); });
  }, ...more,
});
const blend = j => { const kinds = new Set([...j].filter(k => k !== '7')); return kinds.size > 2 ? 9 : +([...kinds].at(-1) ?? 7); };

// Things near something hot slowly toast
export const roast = (f, reach = 130) => {
  if (Math.random() > .02) return;
  for (const o of W.all) if ((o.k === 'marshmallow' || o.k === 'bread') && o.m && place(o) === f.place && Math.hypot(where(o)[0] - f.x, where(o)[1] - f.y + 50) < reach) {
    o.warm = (o.warm || 0) + 1;
    if (o.warm < 4) continue;
    o.warm = 0;
    if (o.k === 'bread') { o.k = 'toast'; sound.ding(); } else if (o.v !== '2') { o.v = String((+o.v || 0) + 1); sound.fizz(); }
    burst('steam', ...where(o), 4);
  }
};
export const fire = (c, t, w = 1) => { for (let i = 0; i < 5; i++) { const h = (60 + 24 * Math.sin(t * 9 + i * 2)) * w * (i % 2 ? .75 : 1), x = (i - 2) * 17 * w; c.fillStyle = ['#ff7a2e', '#ffb02e', '#ff5b3e', '#ffd24a', '#ff8b2e'][i]; c.beginPath(); c.moveTo(x - 15 * w, 0); c.quadraticCurveTo(x - 16 * w, -h * .5, x + Math.sin(t * 7 + i) * 6, -h); c.quadraticCurveTo(x + 16 * w, -h * .5, x + 15 * w, 0); c.fill(); } };

// Music for dancing. Everyone in the place joins in.
export const player = (id, x, y, look, hit, z) => ({
  id, x, y, z: z ?? y, look, hit, key: () => W.party[W.place?.id] ? 1 : 0,
  tap(f) { const on = W.party[f.place.id] = !W.party[f.place.id]; hooks.dance?.(on); if (on) { sound.tada(); burst('note', x, y - 120, 6); } else sound.close(); },
});
// Slides and other paths: whoever sits at the top travels along the points and hops off at the end
export const slide = (id, x, y, points, more) => {
  const at = k => { const q = Math.min(.9999, k) * (points.length - 1), i = Math.floor(q), a = points[i], b = points[i + 1]; return [a[0] + (b[0] - a[0]) * (q - i), a[1] + (b[1] - a[1]) * (q - i)]; };
  return {
    id, x, y,
    seats: [0, 1, 2].map(() => ({ x: points[0][0], y: points[0][1], pose: 'sit', reach: 120, move: (f, t, o) => at(o ? o.ride || 0 : 0) })),
    sat(f, o) { o.ride = 0; sound.whoosh(); feel(o, 'laugh', 3); },
    tick(f, dt) { for (const o of [...f.kids]) { o.ride = (o.ride || 0) + dt * (.35 + (o.ride || 0) * 1.1); o.cheer = .2; if (Math.random() < dt * 12) burst('star', f.x + at(o.ride)[0], f.y + at(o.ride)[1], 1); if (o.ride >= 1) { o.ride = 0; release(o, (points.at(-1)[0] - points.at(-2)[0] > 0 ? 1 : -1) * 420, -260); } } }, ...more,
  };
};
// A swing that hangs from (x, y)
export const swing = (id, x, y, len, c, z) => {
  const a = f => f.lean = (f.s.a || .08) * Math.sin(W.t * 2.6), pos = f => [Math.sin(a(f)) * len, Math.cos(a(f)) * len];
  return {
    id, x, y, z, s: { a: .08 }, hit: [-70, 0, 140, len + 30],
    paint(ctx, f) { const [px, py] = pos(f), r = -a(f); ctx.strokeStyle = '#b87838'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(px - 40, py); ctx.moveTo(34, 0); ctx.lineTo(px + 40, py); ctx.stroke(); ctx.save(); ctx.translate(px, py); ctx.rotate(r); ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(-52, -6, 104, 16, 8); ctx.fill(); ctx.restore(); },
    seats: [{ x: 0, y: len, pose: 'sit', move: f => { const [px, py] = pos(f); return [px, py - 4]; } }],
    sat(f) { f.s.a = .55; sound.whoosh(); }, tap(f) { f.s.a = Math.min(.95, f.s.a + .3); sound.whoosh(); for (const k of f.kids) feel(k, 'laugh', 2); },
    tick(f, dt) { f.s.a = Math.max(f.kids.length ? .5 : .06, f.s.a - dt * .05); },
  };
};
export const trampoline = (id, x, y, c) => ({
  id, x, y, z: y, s: {}, hit: [-130, -84, 260, 84], look: () => L('M-104-66L-112-2M104-66L112-2M-40-60V-4M40-60V-4', '#8f9bb8', 10) + E(0, -68, 130, 26, c) + E(0, -72, 108, 18, '#4b4f8f'),
  paint(ctx, f) { f.s.dip = (f.s.dip || 0) * .86; ctx.fillStyle = '#6a6fb5'; ctx.beginPath(); ctx.ellipse(0, -72 + f.s.dip * 18, 100, 13, 0, 0, 7); ctx.fill(); },
  shelves: [{ x0: -112, x1: 112, y: -72, bounce: 1, big: true }],
  tap(f) { f.s.dip = 1; sound.boing(); for (const o of W.all) if (!o.at && o.place === f.place && Math.abs(o.x - f.x) < 115 && Math.abs(o.y - f.y + 72) < 16) { o.hops = 0; release(o, 0, isBeing(o) ? -1200 : -900); } },
});
// A clump that gives something when shaken, such as an apple tree
export const shaker = (id, x, y, look, hit, gives, says, z) => ({ id, x, y, z: z ?? y, look, hit, offset: f => f.wob > 0 ? [Math.sin(W.t * 40) * 5 * f.wob, 0] : [0, 0], tick(f, dt) { if (f.wob > 0) f.wob -= dt * 2; }, tap(f, tx, ty) { f.wob = 1; sound[says || 'leaves'](); burst('leaf', f.x + tx, f.y + ty, 7); const near = W.all.filter(o => !o.at && o.place === f.place && gives.some(g => g[0] === o.k) && Math.abs(o.x - f.x) < 330).length; if (near < 7) { const [k, n] = pick(gives), o = make(k, n ? anyLook(n) : '', f.x + tx, f.y + ty); release(o, rand(-120, 120), -160); } } });
// The sun, which a tap swaps for the moon
export const sky = (x, y) => ({
  id: 'sky', x, y, z: 1, hit: [-85, -85, 170, 170], key: () => W.night ? 1 : 0,
  look: () => W.night ? P('M18-66A68 68 0 1 0 62 30A54 54 0 0 1 18-66Z', '#fff3c4') + O(-26, 4, 5, D) + O(6, 14, 5, D) + L('M-22 26q10 10 22 6', D, 4) + star(52, -30, 13, '#ffe680') : many(12, i => R(-6, -92, 12, 26, 6, '#ffd24a', `transform="rotate(${i * 30})"`)) + O(0, 0, 58, '#ffe066') + O(-18, -8, 6, D) + O(18, -8, 6, D) + L('M-16 14Q0 30 16 14', D, 5) + E(-32, 8, 9, 6, '#ffa94a', 'opacity=".6"') + E(32, 8, 9, 6, '#ffa94a', 'opacity=".6"'),
  offset: () => [0, Math.sin(W.t * .9) * 5], light: () => W.night ? [0, 0, 260, '#fff0b8', .5] : null,
  tap() { W.night = !W.night; sound[W.night ? 'sparkle' : 'chirp'](); burst('star', x, y, 12); for (const o of friends()) feel(o, W.night ? 'star' : 'happy'); changed(); },
});
// Twinkling stars behind an outdoor place at night
export const stars = p => {
  const list = Array.from({ length: 70 }, (_, i) => [(i * 733) % p.w, (i * 197) % 480 + 10, 1.5 + (i % 4), i]);
  return (c, t) => { if (W.dark < .05) return; c.save(); const g = c.createLinearGradient(0, 0, 0, p.horizon); g.addColorStop(0, '#1b1650'); g.addColorStop(.45, '#1b1650'); g.addColorStop(1, '#1b165000'); c.fillStyle = g; c.globalAlpha = W.dark * .6; c.fillRect(0, 0, p.w, p.horizon); c.fillStyle = '#fff8d6'; for (const [x, y, r, i] of list) { c.globalAlpha = W.dark * (.55 + .45 * Math.sin(t * 2 + i)); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.restore(); };
};
export { surprise, friends, tall, THINGS };
