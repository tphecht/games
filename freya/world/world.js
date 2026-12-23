// The world: every friend and thing, where it is, how it falls, and how it all gets drawn.
//
// A "thing" (o) is anything that can be picked up, people and animals included. It either stands in a place
// (o.at is null) or is attached to something: a hand, a head, a chair, a plate.
// A "fixture" (f) is a part of a place that stays put, like the bed or the oven. places/ describes them.
import { sprite, stamp, bitten, starPath, setResolution, resolution, forget, ready } from './gfx.js';
import { THINGS } from './things.js';
import { read } from './people.js';
import { drawBeing, isBeing, isHorse, isPerson, tall } from './actors.js';
import { sound } from './sound.js';
import { flutter } from './moves.js';

export const H = 1000;
export const W = {
  t: 0, place: null, places: {}, all: [], night: false, dark: 0, party: {}, cam: 0, camV: 0, scale: 1, viewW: 1500, top: 0,
  bits: [], focus: null, glow: null, lift: 0, sharp: 2, changed: false, timers: [], hits: [],
};
export const rand = (a, b) => a + Math.random() * (b - a);
export const pick = list => list[Math.floor(Math.random() * list.length)];
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const changed = () => { W.changed = true; };
export const after = (seconds, act) => W.timers.push({ at: W.t + seconds, act, place: W.place });

// ---------- making, attaching, removing ----------
let count = 0;
export function make(k, v = '', x = 0, y = 0, place = W.place) {
  const o = { n: ++count, k, v: String(v), x, y, vx: 0, vy: 0, r: 0, place, at: null, kids: [], st: 0, ph: Math.random() * 6, grow: 1, growTo: 1, spot: {}, rest: false, z: y, age: W.t };
  if (k === 'p') o.who = read(o.v);
  W.all.push(o);
  changed();
  return o;
}
export const info = o => THINGS[o.k] || {};
export const place = o => { while (o.at) o = o.at.to; return o.place; };
export function detach(o) {
  if (!o.at) return;
  const kids = o.at.to.kids;
  kids.splice(kids.indexOf(o), 1);
  o.at = null;
}
export function attach(o, to, slot, dx = 0) {
  detach(o);
  o.at = { to, slot, dx };
  to.kids.push(o);
  o.vx = o.vy = o.r = 0; o.rest = true; o.on = null;
  changed();
}
export function remove(o) {
  detach(o);
  for (const k of [...o.kids]) remove(k);
  const i = W.all.indexOf(o);
  if (i >= 0) W.all.splice(i, 1);
  o.gone = true;
  changed();
}
export const kid = (o, slot) => o.kids.find(k => k.at.slot === slot);
export const toWorld = ([px, py]) => [px / W.scale + W.cam, (py - W.top) / W.scale];
export const toScreen = ([x, y]) => [(x - W.cam) * W.scale, y * W.scale + W.top];
export const where = o => o.m ? toWorld([o.m.e, o.m.f]) : [o.x, o.y];
export const pictureOf = o => sprite(`${o.k}:${o.v}`, () => THINGS[o.k].a(o.v || undefined));
export const height = o => isBeing(o) ? tall(o) : pictureOf(o).h - 14;
// Lets go of something so that it falls from where it is now
export function release(o, vx = 0, vy = 0) {
  if (o.at) { [o.x, o.y] = where(o); o.place = place(o); detach(o); }
  o.vx = vx; o.vy = vy; o.rest = false; o.on = null; o.goal = null; o.r = 0; o.from = o.y;
  changed();
}
export const feel = (o, mood, time = 1.6) => { o.mood = mood; o.moodT = time; };

// ---------- standing on things ----------
const surfaces = p => p.surfaces ??= p.fixtures.flatMap(f => (f.shelves || []).map(s => ({ ...s, x0: f.x + s.x0, x1: f.x + s.x1, y: f.y + s.y, z: f.z, f })));
export const resurface = p => { p.surfaces = null; };
const fits = (o, s) => o.x >= s.x0 && o.x <= s.x1 && (s.big || !isBeing(o) || (tall(o) < 175 && !s.in)) && !(s.in && !s.f.s.open);
const surfaceBetween = (o, y0, y1) => surfaces(o.place).filter(s => s.y >= y0 && s.y <= y1 && fits(o, s)).sort((a, b) => a.y - b.y)[0];
const floorFor = o => {
  const list = o.place.floors.filter(f => o.x >= f.x0 && o.x <= f.x1);
  return list.find(f => o.y <= f.y1 + 2) || list.at(-1) || o.place.floors.at(-1);
};
export const inWater = o => { const w = o.place?.water; return w && !o.at && o.x > w.x0 && o.x < w.x1 && o.y > w.y0 + 10; };
const settle = (o, y, s) => {
  o.y = y; o.vy = 0; o.rest = true; o.on = s || null;
  o.z = s ? s.z + .5 + (s.in ? 0 : .2) : y;
};
// Put down gently: it stays on the floor right there, or goes on a shelf or table top just above
export function setDown(o) {
  const f = floorFor(o);
  o.vy = 0;
  if (o.y >= f.y0) o.goal = Math.min(o.y, f.y1);
  o.y -= Math.min(26, height(o) * .4);
}
// Puts a loaded thing back on whatever it was standing on
export function resettle(o) {
  o.place.surfaces ??= null;
  const s = surfaces(o.place).find(q => Math.abs(q.y - o.y) < 4 && o.x >= q.x0 - 2 && o.x <= q.x1 + 2);
  settle(o, s ? s.y : o.y, s);
}
const holds = (o, k) => o.kids.filter(q => q.k === k && q.at.slot !== 'back').length;
export const lifted = o => isBeing(o) && holds(o, 'balloon') > 1; // a balloon in each hand carries them off
const glides = o => isBeing(o) && (holds(o, 'parasol') || holds(o, 'balloon') || o.kids.some(k => k.k === 'wings' || k.k === 'cape'));
function fall(o, dt) {
  const d = info(o), p = o.place, being = isBeing(o);
  if (o.toss) return;
  if (d.fly && kid(o, 'seat')) return swoop(o, dt);
  if (d.floaty || o.fx === 'float' || lifted(o)) {
    const roof = (p.roof?.(o) ?? 60) + (d.floaty ? 150 : tall(o)) + Math.sin(W.t * 1.4 + o.ph) * 12;
    o.vy += ((o.y > roof + 10 ? -130 : (roof - o.y) * 2) - o.vy) * Math.min(1, dt * 3);
    o.y += o.vy * dt; o.x = clamp(o.x + (o.vx + Math.sin(W.t * .7 + o.ph) * 10) * dt, 40, p.w - 40); o.vx *= 1 - dt;
    o.rest = false; o.z = 5000;
    return;
  }
  if (inWater(o) && !(o.rest && o.on)) {
    const w = p.water, up = d.buoy || o.k === 'balloon' || o.k === 'duck' || o.k === 'ball';
    o.vx *= 1 - 2.5 * dt; o.vy *= 1 - 4 * dt;
    o.vy += (up ? (w.y0 + 30 - o.y) * 8 : being ? 0 : o.y < w.y1 - 20 - (o.n % 5) * 9 ? 260 : -o.vy * 5) * dt;
    if (being && !up) o.vy += Math.max(0, w.y0 + 70 - o.y) * 6 * dt;
    o.x = clamp(o.x + o.vx * dt, w.x0 + 30, w.x1 - 30); const from = o.y; o.y = Math.min(o.y + o.vy * dt, w.y1);
    const s = !being && o.vy > 0 && surfaceBetween(o, from - 1, o.y);
    if (s) { settle(o, s.y, s); o.floating = false; return; }
    if (o.y <= w.y0 + 12) o.y = w.y0 + 12;
    o.z = up ? 940 : o.y; o.rest = !being; o.floating = true;
    return;
  }
  o.floating = false;
  if (o.rest) {
    if (!o.vx) return;
    const drag = d.roll ? 160 : d.bouncy ? 260 : 3200, s = Math.sign(o.vx);
    o.vx = s * Math.max(0, Math.abs(o.vx) - drag * dt);
    o.x += o.vx * dt;
    if (d.bouncy) o.r += o.vx * dt / 27;
    if (o.x < 40 || o.x > p.w - 40) { o.x = clamp(o.x, 40, p.w - 40); o.vx *= -.6; }
    if (o.on && !(o.x >= o.on.x0 && o.x <= o.on.x1)) { o.rest = false; o.goal = null; }
    if (!o.vx) changed();
    return;
  }
  o.vy = Math.min(o.vy + 2500 * dt, being && glides(o) ? 210 : 2200);
  const y0 = o.y, y1 = o.y + o.vy * dt;
  o.x = clamp(o.x + o.vx * dt, 40, p.w - 40);
  if (d.bouncy || o.flip2) o.r += (o.flip2 || o.vx / 27) * dt;
  o.z = 5000;
  if (o.vy <= 0) { o.y = y1; return; }
  const s = surfaceBetween(o, y0 - 1, y1), f = floorFor(o);
  if (o.goal == null || o.goal < f.y0 || o.goal > f.y1) o.goal = o.y >= f.y0 ? Math.min(o.y, f.y1) : f.y0 + (f.y1 - f.y0) * (.25 + (o.n % 5) * .1);
  if (!s && y1 < o.goal) { o.y = y1; if (p.water && inWater(o)) { sound.splash(); burst('drop', o.x, p.water.y0, 14); if (being) feel(o, 'laugh'); } return; }
  const speed = o.vy;
  if (s?.bounce && being) { o.y = s.y; o.vy = -Math.min(1500, Math.max(900, speed * .98)); o.flip2 = Math.random() < .4 ? pick([-1, 1]) * Math.PI * 2 / (2 * -o.vy / 2500) : 0; o.r = 0; o.sq = .25; sound.boing(); feel(o, 'laugh', 1); s.f.s.dip = 1; if (++o.hops > 9) { o.vy = -200; o.vx = 420; } return; }
  o.flip2 = 0;
  if (d.bouncy && speed > 260) { o.y = s ? s.y : o.goal; o.vy = -speed * d.bouncy; o.vx *= .8; sound.boing(speed / 1500); return; }
  settle(o, s ? s.y : o.goal, s);
  o.hops = 0; if (!d.bouncy) o.r = 0;
  if (!d.roll && !d.bouncy) o.vx *= .25;
  o.sq = Math.min(.3, speed / 5000);
  if (being) { sound.land(); if (o.y - (o.from ?? o.y) > 330) { feel(o, 'laugh', 1.4); burst('star', o.x, o.y - tall(o), 5); } } else sound[d.says === 'clink' ? 'clink' : d.says === 'squeak' ? 'squeak' : 'tick']?.();
  changed();
}

// A broom with a rider flies loops above the spot where it took off
function swoop(o, dt) {
  const q = o.sky ??= { x: o.x, y: o.y, t: 0 };
  if (Math.abs(o.vx) > 1) { q.x = clamp(q.x + o.vx * dt * 1.4, 380, o.place.w - 380); o.vx *= Math.max(0, 1 - dt * 2); }
  q.t += dt;
  const k = Math.min(1, dt * 2.6), to = q.x + Math.sin(q.t * .9) * 300, was = o.x;
  o.x += (clamp(to, 90, o.place.w - 90) - o.x) * k; o.y += (q.y - 230 - Math.sin(q.t * 1.8) * 90 - o.y) * k;
  o.flip = o.x < was; o.r = clamp((o.x - was) / dt / 1500, -.25, .25); o.rest = false; o.z = 5000; o.vy = 0;
}
// ---------- each frame ----------
export function pose(o) {
  if (o.drag) return 'dangle';
  if (o.at) {
    const { to, slot } = o.at;
    if (slot === 'ride') return 'ride';
    if (slot === 'hat' || slot === 'hl' || slot === 'hr') return 'sit';
    if (to.fixture) return to.seats[slot].pose;
    return THINGS[to.k]?.stand && !isHorse(o) ? 'stand' : 'sit';
  }
  if (o.fx === 'float') return 'swim';
  if (lifted(o)) return 'dangle';
  if (inWater(o)) return 'swim';
  return o.rest ? 'stand' : 'fall';
}
export function step(dt) {
  W.t += dt;
  W.dark += ((W.night ? 1 : 0) - W.dark) * Math.min(1, dt * 2.5);
  for (const q of W.timers.filter(q => q.at <= W.t)) { W.timers.splice(W.timers.indexOf(q), 1); if (q.place === W.place) q.act(); }
  for (const f of W.place.fixtures) f.tick?.(f, dt);
  for (const o of [...W.all]) {
    if (o.gone || place(o) !== W.place) continue;
    if (o.sky && (o.drag || o.at || !kid(o, 'seat'))) { o.sky = null; o.flip = false; o.r = 0; }
    if (!o.at && !o.drag) fall(o, dt);
    o.sq = (o.sq || 0) * Math.max(0, 1 - dt * 9);
    o.lag = (o.lag || 0) * Math.max(0, 1 - dt * 5);
    if (o.use > 0) o.use -= dt;
    if (!isBeing(o)) continue;
    o.pose = o.fx === 'float' && !o.drag && !o.at ? 'dangle2' : pose(o);
    if (o.pose === 'dangle2') o.pose = 'swim';
    o.grow += (o.growTo - o.grow) * Math.min(1, dt * 5);
    for (const k of ['chew', 'moodT', 'wave', 'cheer', 'sip', 'gallop']) if (o[k] > 0) o[k] -= dt;
    if (o.neck && !o.pull) { o.neckV = (o.neckV || 0) + ((1 - o.neck) * 130 - (o.neckV || 0) * 8) * dt; o.neck += o.neckV * dt; }
    if (o.fxT > 0 && (o.fxT -= dt) <= 0) { o.fx = null; o.goal = null; o.rest = false; if (o.at) o.rest = true; puff(o); }
    trail(o, dt);
    if (!o.at && o.rest && Math.random() < dt * .05) { o.wave = 1.2; if (Math.random() < .5) feel(o, 'happy', 1.2); }
  }
  for (const b of W.bits) { b.life -= dt; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; }
  W.bits = W.bits.filter(b => b.life > 0);
}
function trail(o, dt) {
  const [x, y] = where(o), mid = y - tall(o) * .5;
  if (o.fx === 'rainbow' && Math.random() < dt * 12) burst('star', x + rand(-50, 50), mid + rand(-60, 60), 1, { color: pick(['#ff6b8f', '#ffab4a', '#ffe066', '#6fdc8c', '#5fb8ff', '#a77bff']) });
  if (o.fx === 'hearts' && Math.random() < dt * 7) burst('heart', x + rand(-50, 50), mid - 40, 1);
  if (o.pose === 'lie' && Math.random() < dt * .9) burst('zzz', x - tall(o) * .8, y - 70, 1);
  if (o.pose === 'swim' && inWater(o) && Math.random() < dt * 1.4) burst('bubble', x + rand(-20, 20), y - tall(o) * .7, 1);
  if (W.party[W.place.id] && Math.random() < dt * .35) burst('note', x + rand(-40, 40), y - tall(o), 1);
}
export const puff = o => { const [x, y] = where(o); burst('puff', x, y - height(o) / 2, 9); burst('star', x, y - height(o) / 2, 7); sound.magic(); };

// ---------- little bits that fly about ----------
const BIT = {
  star: { g: 260, v: 260, life: 1, size: 13, color: '#ffd93d' }, heart: { g: -120, v: 60, life: 1.5, size: 12, color: '#ff4f8b' }, bubble: { g: -60, v: 50, life: 2.6, size: 13, color: '#fff' },
  note: { g: -70, v: 50, life: 1.7, size: 17, color: '#7a4fc4' }, puff: { g: -30, v: 130, life: .6, size: 30, color: '#fff' }, drop: { g: 1300, v: 330, life: .8, size: 7, color: '#7fd0f5' },
  dream: { g: 0, v: 0, life: 3.4, size: 1, color: '' },
  crumb: { g: 1100, v: 190, life: .6, size: 6, color: '#f2c27a' }, zzz: { g: -12, v: 20, life: 2.4, size: 20, color: '#fff' }, confetti: { g: 380, v: 420, life: 1.9, size: 9, color: '' },
  steam: { g: -30, v: 24, life: 1.5, size: 18, color: '#fff' }, leaf: { g: 90, v: 90, life: 2.2, size: 10, color: '#7ccf5a' }, snow: { g: 40, v: 70, life: 2.4, size: 6, color: '#fff' }, spark: { g: -160, v: 60, life: .9, size: 5, color: '#ffb52e' }, dust: { g: 500, v: 200, life: .6, size: 8, color: '#e9c68a' },
};
const BRIGHT = ['#ff6fae', '#9b6bf0', '#4fb3f0', '#ffc93c', '#5fcf80', '#ff8b3d'];
export function burst(type, x, y, n = 8, more = {}) {
  if (W.bits.length > 260) return;
  const b = { ...BIT[type], ...more };
  for (let i = 0; i < n; i++) {
    const a = rand(0, 7), v = rand(.3, 1) * b.v, life = b.life * rand(.7, 1.2);
    W.bits.push({ type, x, y, vx: Math.cos(a) * v + (b.vx || 0), vy: Math.sin(a) * v * .8 + (b.vy || (b.g > 200 ? -b.v * .6 : -20)), g: b.g, life, max: life, size: b.size * rand(.7, 1.3), color: b.color || pick(BRIGHT), r: ['star', 'confetti', 'leaf'].includes(type) ? rand(0, 6) : rand(-.2, .2), vr: ['star', 'confetti', 'leaf'].includes(type) ? rand(-6, 6) : 0 });
  }
}
let shapes;
function drawBit(c, b) {
  shapes ??= { star: new Path2D(starPath(1, .5)), heart: new Path2D('M0 .9C-1.2 .1-1-.9-.45-.9C-.15-.9 0-.6 0-.45C0-.6 .15-.9 .45-.9C1-.9 1.2 .1 0 .9Z'), note: new Path2D('M-.3 .9a.4 .3 0 1 1 .1-.55L-.2-.9L.7-1.1V.6a.4 .3 0 1 1-.2-.5V-.6L0-.5V.7Z'), leaf: new Path2D('M-1 0Q0-1 1 0Q0 1-1 0Z') };
  c.save();
  c.translate(b.x, b.y); c.rotate(b.r);
  const k = b.life / b.max;
  c.globalAlpha = Math.min(1, k * 2.2);
  c.fillStyle = b.color;
  if (b.type === 'dream') {
    const [k, v] = b.color.split(':'), s = sprite(`${k}:${v || ''}`, () => THINGS[k].a(v)), z = Math.min(1, (b.max - b.life) * 3);
    c.rotate(-b.r); c.scale(z, z); c.fillStyle = '#fff';
    for (const [x, y, r] of [[-34, 0, 34], [34, 0, 34], [0, -20, 42], [0, 16, 38], [38, 52, 10], [54, 72, 6]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    const f = Math.min(.8, 62 / s.h); c.translate(0, 28); c.scale(f, f); stamp(c, s);
  } else if (shapes[b.type]) { c.scale(b.size, b.size); c.fill(shapes[b.type]); }
  else if (b.type === 'bubble') { c.globalAlpha *= .85; c.beginPath(); c.arc(0, 0, b.size, 0, 7); c.fillStyle = 'rgba(220,245,255,.45)'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); c.beginPath(); c.arc(-b.size * .35, -b.size * .35, b.size * .22, 0, 7); c.fillStyle = '#fff'; c.fill(); }
  else if (b.type === 'zzz') { c.lineWidth = 4.5; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#7a5be0'; const s = b.size * (1.3 - k * .7); c.beginPath(); c.moveTo(-s / 2, -s / 2); c.lineTo(s / 2, -s / 2); c.lineTo(-s / 2, s / 2); c.lineTo(s / 2, s / 2); c.stroke(); }
  else if (b.type === 'confetti') c.fillRect(-b.size / 2, -b.size / 4, b.size, b.size / 2);
  else { c.globalAlpha = Math.min(.8, k * 1.4); c.beginPath(); c.arc(0, 0, b.size * (['puff', 'steam'].includes(b.type) ? 1.4 - k * .6 : 1), 0, 7); c.fill(); }
  c.restore();
}

// ---------- drawing ----------
export const party = () => !!W.party[W.place.id];
export const hidden = o => !!(o.on?.in && !o.on.f.s.open);
function drawKid(k, slot) {
  const c = W.c, d = info(k);
  if (!isBeing(k)) {
    const [fx, fy] = d.fit || [0, 0];
    if (d.wear && slot === d.wear) { c.translate(fx, fy); const m = flutter(k.k, W.t + (k.at.to.ph || 0), k.busy > 0); if (m) c.transform(...m); }
    else if (slot === 'hl' || slot === 'hr' || slot === 'hold') {
      const b = pictureOf(k), g = d.grip || [0, -(b.h - 14) * .45], flip = slot === 'hl' ? -1 : 1;
      c.scale(flip, 1); c.translate(-g[0], -g[1]);
    }
  } else if (slot === 'hl' || slot === 'hr') { c.scale(.8, .8); c.translate(0, 30); }
  else if (slot === 'hat') { c.scale(.6, .6); c.translate(0, 6); }
  drawThing(k);
}
export function drawThing(o) {
  const c = W.c, d = info(o);
  o.m = c.getTransform();
  W.hits.push(o);
  if (isBeing(o)) {
    if (o.fx === 'glow') light(c, 0, -tall(o) / 2, 190, '#ffe98a', .8);
    drawBeing(c, o, W.t, W.env, drawKid);
    return;
  }
  const s = pictureOf(o), seated = o.kids.filter(k => k.at.slot === 'seat'), cover = d.roll && !d.stand || d.buoy;
  c.save();
  if (o.sq) c.scale(1 + o.sq, 1 - o.sq);
  if (o.flip) c.scale(-1, 1);
  if (o.use > 0 && !o.at) c.rotate(Math.sin(W.t * 22) * .12);
  if (d.buoy && seated.length) c.rotate(Math.sin(W.t * 2.2) * .07);
  if (d.glow && (W.dark > .3 || o.lit)) light(c, 0, -25, 150, d.glow, .7);
  if (cover) for (const k of seated) { c.save(); c.translate(...d.seat); drawKid(k, 'seat'); c.restore(); }
  if (d.blades && o.whirl) { stamp(c, sprite(`${o.k}:stick`, d.stick)); c.save(); c.translate(0, -56); c.rotate(o.whirl); stamp(c, sprite(`${o.k}:blades${o.v}`, () => d.blades(o.v))); c.restore(); }
  else if (d.open && o.at && o.at.to.show > 0) stamp(c, sprite(`${o.k}:open${o.v}`, () => d.open(o.v)));
  else stamp(c, d.food && o.k !== 'marshmallow' ? bitten(s, o.st) : s);
  if (!cover) for (const k of seated) { c.save(); c.translate(...d.seat); drawKid(k, 'seat'); c.restore(); }
  for (const k of o.kids) if (k.at.slot === 'top') { c.save(); c.translate(k.at.dx, d.top[1]); drawKid(k, 'top'); c.restore(); }
  c.restore();
}
export const light = (c, x, y, r, color, a = .6) => {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, color + '00');
  c.save(); c.globalAlpha *= a; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore();
};
function drawFixture(f) {
  const c = W.c;
  c.save();
  c.translate(f.x, f.y);
  if (f.offset) c.translate(...f.offset(f));
  if (f.turn) c.rotate(f.turn(f));
  f.m = c.getTransform();
  if (f.hit) W.hits.push(f);
  if (f.look) { const key = `${f.place.id}/${f.id}:${f.key ? f.key(f.s) : ''}`; stamp(c, sprite(key, () => f.look(f.s))); }
  f.paint?.(c, f, W.t);
  for (const k of [...f.kids]) {
    const s = f.seats[k.at.slot];
    c.save(); c.translate(...(s.move ? s.move(f, W.t, k) : [s.x, s.y])); if (s.r) c.rotate(s.r); if (s.scale) c.scale(s.scale, s.scale);
    drawThing(k);
    c.restore();
  }
  if (f.front) { const key = `${f.place.id}/${f.id}/front:${f.key ? f.key(f.s) : ''}`; const s = sprite(key, () => f.front(f.s) || '<g/>'); if (s.w > 15) stamp(c, s); }
  f.over?.(c, f, W.t);
  c.restore();
}
export function draw(c) {
  const p = W.place, S = W.scale;
  W.c = c;
  W.env = { party: party(), focus: W.focus };
  W.hits = [];
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = p.color; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
  c.setTransform(S, 0, 0, S, -W.cam * S, W.top);
  stamp(c, backdrop(p));
  p.behind?.(c, W.t);
  const list = [...p.fixtures.filter(f => !f.gone), ...W.all.filter(o => !o.at && o.place === p && !o.drag && !hidden(o))];
  list.sort((a, b) => a.z - b.z);
  for (const o of list) {
    if (o.fixture) { drawFixture(o); continue; }
    c.save(); c.translate(o.x, o.y);
    const bob = o.floating ? Math.sin(W.t * 1.8 + o.ph) * 6 : 0, mid = o.r ? (info(o).bouncy ? 27 : height(o) / 2) : 0;
    c.translate(0, bob - mid); if (o.r) c.rotate(o.r); c.translate(0, mid);
    if (!o.floating && !o.drag && isBeing(o) && o.rest) { c.fillStyle = 'rgba(29,20,64,.15)'; c.beginPath(); c.ellipse(0, 2, (isHorse(o) ? 78 : 44) * o.grow, 8, 0, 0, 7); c.fill(); }
    drawThing(o);
    c.restore();
  }
  p.over?.(c, W.t);
  for (const o of W.all) if (o.drag) {
    c.save(); c.translate(o.x, o.y); const h = height(o); c.translate(0, -h); c.rotate(-(o.lag || 0) * (isBeing(o) ? .9 : .5)); c.translate(0, h);
    drawThing(o);
    c.restore();
  }
  if (W.dark > .02) {
    const m = p.outdoors ? [130, 128, 60] : [105, 110, 50];
    c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgb(${m.map(v => Math.round(255 - v * W.dark)).join()})`; c.fillRect(W.cam - 5, -W.top / S - 5, W.viewW + 10, H + 2 * W.top / S + 10); c.restore();
  }
  c.save(); c.globalCompositeOperation = 'screen';
  for (const f of p.fixtures) if (f.light) { const l = f.light(f); if (l) light(c, f.x + l[0], f.y + l[1], l[2], l[3], (l[4] ?? .5) * (.35 + .65 * W.dark)); }
  if (party()) for (let i = 0; i < 5; i++) { const x = W.cam + W.viewW * (.5 + .45 * Math.sin(W.t * (.6 + i * .17) + i * 2)); light(c, x, 500 + 330 * Math.cos(W.t * (.7 + i * .13) + i), 260, BRIGHT[(i + Math.floor(W.t * 1.9)) % 6], .5); }
  c.restore();
  if (W.glow) { const [x, y, r] = W.glow; c.save(); c.translate(x, y); c.rotate(W.t * 1.5); c.lineWidth = 6; c.setLineDash([14, 12]); c.strokeStyle = '#fff'; c.beginPath(); c.arc(0, 0, r + Math.sin(W.t * 8) * 4, 0, 7); c.stroke(); c.restore(); }
  for (const b of W.bits) drawBit(c, b);
}
const backdrop = p => sprite(`bg/${p.id}`, p.look, [0, 0, p.w, H]);

// ---------- screen size and changing place ----------
export function resize(canvas) {
  const dpr = Math.min(W.sharp, devicePixelRatio || 1), w = innerWidth, h = innerHeight;
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  W.dpr = dpr;
  frame(canvas);
}
function frame(canvas) {
  const p = W.place, wide = p?.w || 2400;
  W.scale = Math.max(canvas.height / H, canvas.width / wide);
  W.top = Math.round((canvas.height - H * W.scale) * .8);
  W.viewW = canvas.width / W.scale;
  setResolution(Math.min(2, Math.ceil(W.scale * 10) / 10));
  W.cam = clamp(W.cam, 0, Math.max(0, wide - W.viewW));
}
export async function enter(p, canvas, cam) {
  forget(k => k.startsWith('bg/') && k !== `bg/${p.id}`);
  W.place = p; W.entered = W.t; W.bits = []; W.timers = []; W.camV = 0;
  W.cam = 0; frame(canvas);
  W.cam = clamp((cam ?? p.start ?? 0) - W.viewW / 2, 0, Math.max(0, p.w - W.viewW));
  W.env = {};
  const c = canvas.getContext('2d');
  draw(c); // asks for every picture this place needs
  await ready();
}
export { resolution };
