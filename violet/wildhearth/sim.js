// The rules of the house: time, places, needs, and how everybody decides what to do. No drawing in here, so that
// check.mjs can play whole weeks without a screen. What can be done is in acts.js, what happens to the house in story.js.
//
// A task is a generator. It runs one step for every tick of the clock and tidies up in "finally" when it is cut short.
import { THINGS, BY, FOODS, FOOD_IDS } from './catalog.js';
import { BEASTS, KIND_IDS } from './beasts-data.js';
import { TRAITS, NAMES, PET_NAMES, NEIGHBORS } from './people-data.js';
import { ACTS } from './acts.js';

// The garden, in tiles. It grows when land is bought; the old corner stays at 0, 0, so new land has numbers below 0.
export const LOT = { x0: 0, z0: 0, x1: 27, z1: 21, w: 27, d: 21 };
export const LANDS = [
  { id: 'e', name: 'The meadow', price: 500, icon: 'flower', x1: 8, about: 'Flowers, a stream of butterflies, and room to run. Eight steps more to the east.', items: [['flowers', 28, 3], ['flowers', 31, 6], ['flowers', 33, 12], ['flowers', 29, 16], ['flowers', 34, 18], ['birdbath', 31, 11], ['birch', 34, 1], ['birch', 34, 8], ['hedge', 28, 19]] },
  { id: 'w', name: 'The old orchard', price: 700, icon: 'apple', x0: 8, about: 'Three apple trees and a beehive that somebody forgot. Eight steps more to the west.', items: [['appletree', -7, 3], ['appletree', -4, 7], ['appletree', -7, 11], ['hive', -3, 15], ['planter', -6, 16], ['planter', -5, 16], ['pumpkins', -2, 18]] },
  { id: 'n', name: 'The ring of stones', price: 900, icon: 'ruin', z0: 8, about: 'A clearing in the wood behind the house. At night the mushrooms glow there. Eight steps more to the north.', items: [['glowshroom', 6, -6], ['glowshroom', 12, -3], ['crystals', 9, -5], ['rock', 5, -4], ['rock', 13, -6], ['rock', 11, -7], ['pine', 1, -7], ['pine', 22, -7], ['glowshroom', 19, -4], ['birch', 25, -3]] },
];
export function setLot(land = '') { let x0 = 0, z0 = 0, x1 = 27, z1 = 21; for (const l of LANDS) if (land.includes(l.id)) { x0 -= l.x0 || 0; z0 -= l.z0 || 0; x1 += l.x1 || 0; } Object.assign(LOT, { x0, z0, x1, z1, w: x1 - x0, d: z1 - z0 }); }
const spotOf = (x, z) => (z - LOT.z0) * LOT.w + x - LOT.x0;
export const NEEDS = { p: ['food', 'rest', 'fun', 'pals', 'clean', 'loo'], b: ['food', 'rest', 'fun', 'love', 'clean'] };
export const NEED_NAMES = { food: 'Food', rest: 'Sleep', fun: 'Fun', pals: 'Company', clean: 'Clean', loo: 'Privy', love: 'Love' };
const DROP = { food: 5.2, rest: 5.1, fun: 7.4, pals: 6, clean: 3.2, loo: 6.5, love: 5.6 }; // an hour
export const SKILLS = { cook: 'Cooking', garden: 'Gardening', art: 'Art', music: 'Music', beast: 'Beastkeeping', craft: 'Crafting', brave: 'Adventuring', mind: 'Wisdom' };
export const TRICKS = [{ id: 'sit', name: 'Sit', pose: 'sit' }, { id: 'spin', name: 'Spin', pose: 'spin' }, { id: 'beg', name: 'Give a paw', pose: 'beg' }, { id: 'roll', name: 'Roll over', pose: 'roll' }, { id: 'bow', name: 'Take a bow', pose: 'bow' }, { id: 'call', name: 'Speak', pose: 'call' }];
export const WEARS = [{ name: 'Nothing', icon: 'none' }, { name: 'Red scarf', c: '#b8432a' }, { name: 'Blue scarf', c: '#3b6fa8' }, { name: 'Gold bell', c: '#e0b040' }, { name: 'Flower crown', c: '#e08ab0' }, { name: 'Saddle', c: '#7a4a2a' }];
export const MAX = { p: 8, b: 12 };

// Feelings that last a while: [words, how good it feels, hours]
export const FEELINGS = {
  slept: ['Slept wonderfully', 10, 6], dream: ['Had a good dream', 14, 8], rough: ['Slept on the floor', -10, 4], tasty: ['Ate something tasty', 8, 4], feast: ['Had a real feast', 16, 7], bath: ['Fresh from the bath', 7, 4], creature: ['Time with a creature', 9, 3],
  laugh: ['Laughed out loud', 9, 3], hurt: ['Had an argument', -14, 5], proud: ['Learned something new', 12, 5], made: ['Made something good', 11, 5], flew: ['Flew above the house', 24, 9], quest: ['Came back from an adventure', 15, 8], gift: ['Got a present', 13, 6], hug: ['Got a hug', 11, 4],
  won: ['Won a game', 8, 3], lost: ['Lost a game', -4, 2], pretty: ['Loves this room', 7, 1], mess: ['The house is a mess', -7, 1], music: ['Heard lovely music', 7, 3], wish: ['A wish came true', 20, 10], soot: ['Soot in the face', -5, 2], scare: ['Got a fright', -7, 2], stars: ['Saw the stars up close', 12, 6],
  baby: ['A new creature came home', 22, 14], alone: ['Feels left out', -9, 2], warm: ['Warm by the fire', 6, 2], played: ['Had a good game', 10, 3], praise: ['Was praised', 9, 3], scold: ['Was told off', -8, 2], treat: ['Got a treat', 9, 3], friend: ['Made a real friend', 18, 12], cold: ['Out in the rain', -5, 1], trust: ['Feels safe here', 15, 10],
};
export const clamp = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x));
const PI = Math.PI;

export class Sim {
  constructor(data) {
    this.hooks = { toast() {}, popup: (e, done) => done(0), fx() {}, sound() {}, panel() {}, change() {} };
    this.rnd = Math.random;
    this.t = 0; this.day = 1; this.min = 7 * 60; this.coins = 600; this.endless = false; this.will = true; this.weather = 'clear'; this.name = 0;
    this.rooms = []; this.gaps = {}; this.items = []; this.people = []; this.pets = []; this.stray = null; this.guest = null; this.ids = 1;
    this.rel = {}; this.stock = Object.fromEntries(FOOD_IDS.map(f => [f, 0])); this.tally = {}; this.goals = {}; this.seen = {}; this.haven = null; this.met = {}; this.news = []; this.flags = {}; this.trips = [];
    this.dt = 0;
    Object.assign(this, data);
  }
  // ---------- Small helpers ----------
  chance(p) { return this.rnd() < p; }
  pick(list) { return list[Math.floor(this.rnd() * list.length)]; }
  range(a, b) { return a + this.rnd() * (b - a); }
  get hour() { return this.min / 60; }
  get night() { return this.hour >= 21 || this.hour < 5.5; }
  get all() { const l = this.people.concat(this.pets); if (this.guest) l.push(this.guest); if (this.stray) l.push(this.stray); return l; }
  get household() { return this.people.concat(this.pets); }
  who(id) { return this.all.find(a => a.id === id); }
  item(id) { return this.items.find(i => i.id === id); }
  pay(n) { if (this.endless) return true; if (this.coins < n) return false; this.coins -= n; this.hooks.change('coins'); return true; }
  earn(n, a) { n = Math.round(n); this.coins += n; this.count('earned', n); this.hooks.change('coins'); if (a) this.fx('coin', a, { n }); }
  add(food, n = 1, a) { this.stock[food] = Math.min(99, (this.stock[food] || 0) + n); if (a) this.fx('gain', a, { icon: FOODS[food].icon, n }); this.hooks.change('stock'); }
  has(needs) { return Object.entries(needs).every(([k, n]) => (this.stock[k] || 0) >= n); }
  take(needs) { for (const [k, n] of Object.entries(needs)) this.stock[k] -= n; this.hooks.change('stock'); }
  count(what, n = 1) { this.tally[what] = (this.tally[what] || 0) + n; this.onCount?.(what, n); }
  toast(text, icon, who) { this.hooks.toast(text, icon, who); }
  fx(kind, at, o) { this.hooks.fx(kind, at, o); }
  sound(name, at) { this.hooks.sound(name, at); }
  bubble(a, icon, mins = 5) { a.bubble = { icon, until: this.t + mins }; }
  traits(a) { return (a.traits || []).map(i => TRAITS[i].id); }
  is(a, trait) { return (a.traits || []).some(i => TRAITS[i].id === trait); }
  // How two of them get along, from -50 to 100
  bond(a, b) { return this.rel[a.id < b.id ? `${a.id}-${b.id}` : `${b.id}-${a.id}`] || 0; }
  like(a, b, n) {
    const k = a.id < b.id ? `${a.id}-${b.id}` : `${b.id}-${a.id}`, was = this.rel[k] || 0;
    if (n > 0) { if (a.type === 'p' && b.type === 'p') { if (this.is(a, 'chatty') || this.is(b, 'chatty')) n *= 1.3; if (this.is(a, 'quiet') && was < 40) n *= .7; } else if (a.type !== b.type) { const p = a.type === 'p' ? a : b; n *= (this.is(p, 'beast') ? 1.4 : 1) * (1 + this.level(p, 'beast') * .05); } }
    const now = this.rel[k] = clamp(was + n, -50, 100);
    if (was < 60 && now >= 60) { this.fx('hearts', a, { big: 1 }); this.fx('hearts', b, { big: 1 }); this.count('friends'); this.feel(a, 'friend'); this.feel(b, 'friend'); this.toast(`${a.name} and ${b.name} are real friends now.`, 'heart', a); }
    if (was > -20 && now <= -20 && a.type === 'p') this.toast(`${a.name} and ${b.name} can't stand each other right now.`, 'storm', a);
  }
  feel(a, id) { if (!FEELINGS[id]) return; a.feels = (a.feels || []).filter(f => f[0] !== id); a.feels.push([id, this.t + FEELINGS[id][2] * 60]); if (a.feels.length > 8) a.feels.shift(); }
  give(a, need, n) { if (need in a.needs) a.needs[need] = clamp(a.needs[need] + n); }
  level(a, skill) { return Math.min(10, Math.floor(Math.sqrt((a.skills?.[skill] || 0) / 12))); }
  learn(a, skill, xp) {
    if (a.type !== 'p') return;
    const was = this.level(a, skill), t = { cook: 'cook', garden: 'green', art: 'artist', music: 'artist', beast: 'beast', brave: 'bold', mind: 'book' }[skill];
    a.skills[skill] = (a.skills[skill] || 0) + xp * (this.is(a, t) ? 1.5 : 1) * (this.is(a, 'book') ? 1.2 : 1) * (this.mood(a) > 75 ? 1.2 : 1);
    const now = this.level(a, skill);
    if (now > was) { this.feel(a, 'proud'); this.fx('sparkle', a, { big: 1 }); this.sound('level', a); this.count('levels'); if (!a.visitor) this.toast(`${a.name} reached ${SKILLS[skill]} level ${now}.`, 'star', a); }
  }
  mood(a) {
    const L = NEEDS[a.type].map(n => a.needs[n]), low = Math.min(...L), avg = L.reduce((x, y) => x + y, 0) / L.length;
    let m = avg * .7 + low * .3 + (a.feels || []).reduce((s, f) => s + (FEELINGS[f[0]]?.[1] || 0), 0) * .55;
    if (a.ill) m -= 25;
    return clamp(m);
  }
  moodName(a) {
    const n = a.needs, m = this.mood(a);
    if (a.ill) return ['Not feeling well', 'ill'];
    const low = NEEDS[a.type].reduce((x, y) => n[y] < n[x] ? y : x);
    if (n[low] < 18) return [{ food: 'Starving', rest: 'Exhausted', fun: 'Bored stiff', pals: 'Lonely', clean: 'Filthy', loo: 'Needs the privy', love: 'Lonely' }[low], low];
    if (m > 88) return ['Overjoyed', 'joy']; if (m > 72) return ['Happy', 'happy']; if (m > 55) return ['Fine', 'fine']; if (m > 38) return [{ food: 'Hungry', rest: 'Sleepy', fun: 'Bored', pals: 'Wants company', clean: 'Feels grubby', loo: 'Needs the privy', love: 'Wants cuddles' }[low], low];
    return ['Miserable', 'sad'];
  }
  stage(b) { return b.g < .3 ? 'baby' : b.g < 1 ? 'young' : 'grown'; }
  small(b) { return b.g < .28 || (b.g <= 1 && ['cat', 'rabbit', 'owl', 'fox', 'jackalope', 'wingcat'].includes(b.kind)); }

  // ---------- The place ----------
  rebuild() {
    const { w, d } = LOT, room = this.room = new Int8Array(w * d).fill(-1), solid = this.solid = new Uint8Array(w * d);
    this.rooms.forEach((r, i) => { for (let z = r.z; z < r.z + r.d; z++) for (let x = r.x; x < r.x + r.w; x++) room[spotOf(x, z)] = i; });
    for (const it of this.items) if (!it.k.flat && !it.k.mess) for (const [x, z] of this.tiles(it)) solid[spotOf(x, z)] = 1;
    // Openings where there is no wall any more are forgotten
    for (const k of Object.keys(this.gaps)) { const [o, x, z] = k.split(','); if (!this.isWall(o, +x, +z)) delete this.gaps[k]; }
    this.plan = (this.plan || 0) + 1;
    this.beauty = null;
  }
  roomAt(x, z) { x = Math.floor(x); z = Math.floor(z); return x < LOT.x0 || z < LOT.z0 || x >= LOT.x1 || z >= LOT.z1 ? -1 : this.room[spotOf(x, z)]; }
  isWall(o, x, z) { return this.roomAt(x, z) !== (o === 'h' ? this.roomAt(x, z - 1) : this.roomAt(x - 1, z)); }
  open(o, x, z) { return !this.isWall(o, x, z) || ['d', 'a'].includes(this.gaps[`${o},${x},${z}`]); }
  size(it) { return it.r % 2 ? [it.k.d, it.k.w] : [it.k.w, it.k.d]; }
  tiles(it) { const [w, d] = this.size(it), l = []; for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) l.push([it.x + x, it.z + z]); return l; }
  // From a place on the thing to a place on the lot
  toWorld(it, x, z) { const { w, d } = it.k; return [[it.x + x, it.z + z], [it.x + z, it.z + w - x], [it.x + w - x, it.z + d - z], [it.x + d - z, it.z + x]][it.r]; }
  middle(it) { const [w, d] = this.size(it); return [it.x + w / 2, it.z + d / 2]; }
  walkable(x, z) { return x >= LOT.x0 && z >= LOT.z0 && x < LOT.x1 && z < LOT.z1 && !this.solid[spotOf(x, z)]; }
  // One step between neighboring tiles, not through walls
  pass(x, z, X, Z) {
    if (!this.walkable(X, Z)) return false;
    if (X !== x && Z !== z) return this.pass(x, z, X, z) && this.pass(x, z, x, Z) && this.pass2(X, z, X, Z) && this.pass2(x, Z, X, Z);
    return this.pass2(x, z, X, Z);
  }
  pass2(x, z, X, Z) { return X !== x ? this.open('v', Math.max(x, X), z) : this.open('h', x, Math.max(z, Z)); }
  // The way from one place to another, as a list of points
  route(ax, az, bx, bz) {
    const W = LOT.w, D = LOT.d, { x0, z0 } = LOT; let sx = Math.floor(clamp(ax, x0, LOT.x1 - .01)), sz = Math.floor(clamp(az, z0, LOT.z1 - .01)); const ex = Math.floor(bx), ez = Math.floor(bz);
    if (!this.walkable(ex, ez)) return null;
    if (sx === ex && sz === ez) return [[bx, bz]];
    const cost = new Float32Array(W * D).fill(1e9), from = new Int16Array(W * D).fill(-1), open = [[0, sx, sz]]; cost[spotOf(sx, sz)] = 0;
    const est = (x, z) => { const a = Math.abs(x - ex), b = Math.abs(z - ez); return Math.max(a, b) + Math.min(a, b) * .414; };
    while (open.length) {
      let bi = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[bi][0]) bi = i;
      const [, x, z] = open.splice(bi, 1)[0], c = cost[spotOf(x, z)];
      if (x === ex && z === ez) break;
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dz) continue; const X = x + dx, Z = z + dz;
        if (!this.pass(x, z, X, Z)) continue;
        const n = c + (dx && dz ? 1.414 : 1), i = spotOf(X, Z);
        if (n < cost[i] - .001) { cost[i] = n; from[i] = spotOf(x, z); open.push([n + est(X, Z), X, Z]); }
      }
    }
    if (cost[spotOf(ex, ez)] > 1e8) return null;
    const pts = [[bx, bz]]; let i = from[spotOf(ex, ez)];
    while (i >= 0 && i !== spotOf(sx, sz)) { pts.push([i % W + x0 + .5, Math.floor(i / W) + z0 + .5]); i = from[i]; }
    pts.push([ax, az]); pts.reverse();
    // Straighten the way wherever nothing is in between
    const out = []; let at = 0;
    while (at < pts.length - 1) { let far = at + 1; for (let j = Math.min(pts.length - 1, at + 12); j > at + 1; j--) if (this.clear(pts[at], pts[j])) { far = j; break; } out.push(pts[far]); at = far; }
    return out;
  }
  clear(a, b) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / .15), px = -(b[1] - a[1]) / L * .24, pz = (b[0] - a[0]) / L * .24;
    for (const s of [-1, 1]) { let x = Math.floor(a[0] + px * s), z = Math.floor(a[1] + pz * s); for (let i = 1; i <= n; i++) { const X = Math.floor(a[0] + px * s + (b[0] - a[0]) * i / n), Z = Math.floor(a[1] + pz * s + (b[1] - a[1]) * i / n); if ((X !== x || Z !== z) && !this.pass(x, z, X, Z)) return false; if (!this.walkable(X, Z)) return false; x = X; z = Z; } }
    return true;
  }
  // Free tiles beside a thing, on the same side of the wall
  beside(it) {
    const [w, d] = this.size(it), out = [], x0 = it.x, z0 = it.z, own = new Set(this.tiles(it).map(t => t.join()));
    for (const [tx, tz] of this.tiles(it)) for (const [dx, dz] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const X = tx + dx, Z = tz + dz; if (!own.has(`${X},${Z}`) && this.walkable(X, Z) && this.pass2(tx, tz, X, Z)) out.push([X + .5, Z + .5, tx + .5, tz + .5]); }
    return out;
  }
  freeSpot(x, z, near = 1, same = true) { // a free place to stand close to x, z
    const X0 = Math.floor(x), Z0 = Math.floor(z), room = this.roomAt(x, z), list = [];
    for (let r = 0; r <= 6 && !list.length; r++) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) if (Math.max(Math.abs(dx), Math.abs(dz)) === r && r >= near && this.walkable(X0 + dx, Z0 + dz) && (!same || this.roomAt(X0 + dx, Z0 + dz) === room)) list.push([X0 + dx + .5, Z0 + dz + .5]);
    return list.length ? this.pick(list) : same ? this.freeSpot(x, z, near, false) : [x, z];
  }
  // Can a thing stand there? Returns '' or what is in the way
  blocked(k, x, z, r, except) {
    const it = { k, x, z, r }, t = this.tiles(it), room = this.roomAt(x, z);
    for (const [X, Z] of t) {
      if (X < LOT.x0 || Z < LOT.z0 || X >= LOT.x1 || Z >= LOT.z1) return 'Outside the garden.';
      if (this.roomAt(X, Z) !== room) return 'There is a wall in the way.';
    }
    if (k.out && room >= 0 && !(k.green && this.rooms[room].f === 4)) return k.green ? 'This belongs outside, or in a room with a moss floor.' : 'This belongs outside.';
    const set = new Set(t.map(p => p.join()));
    for (const o of this.items) { if (o === except || !!o.k.flat !== !!k.flat || o.k.mess) continue; for (const p of this.tiles(o)) if (set.has(p.join())) return 'Something is already there.'; }
    if (!k.flat) for (const [X, Z] of t) for (const [o, a, b] of [['h', X, Z], ['h', X, Z + 1], ['v', X, Z], ['v', X + 1, Z]]) if (['d', 'a'].includes(this.gaps[`${o},${a},${b}`])) return 'It would block a door.';
    return '';
  }
  place(id, x, z, r = 0, extra) { const it = { id: this.ids++, k: BY[id], x, z, r, use: {}, ...extra }; if (id === 'planter') it.crop ??= null; this.items.push(it); return it; }
  remove(it) { this.items = this.items.filter(i => i !== it); for (const a of this.all) if (a.task?.target === it) this.stop(a); }
  mess(kind, x, z) {
    if (this.items.filter(i => i.k.mess).length >= 9) return;
    const [X, Z] = [Math.floor(x), Math.floor(z)]; if (!this.walkable(X, Z)) return;
    this.items.push({ id: this.ids++, k: { id: 'mess', name: { mud: 'Muddy paw prints', soot: 'Pile of soot', puddle: 'Puddle', fur: 'Tufts of fur', crumbs: 'Crumbs', dug: 'Dug-up dirt' }[kind], mess: 1, w: 1, d: 1, slots: [], acts: ['clean'], nice: -3 }, x: X, z: Z, r: 0, use: {}, mess: kind });
    this.hooks.change('items');
  }
  // How lovely a room is
  charm(room) {
    if (!this.beauty) { this.beauty = {}; for (const it of this.items) { const q = this.roomAt(it.x, it.z); this.beauty[q] = (this.beauty[q] || 0) + (it.k.nice || 0); } }
    const r = this.rooms[room], area = r ? r.w * r.d : 200;
    return (this.beauty[room] || 0) / area * 25;
  }

  // ---------- Someone new ----------
  person(look, o = {}) {
    const a = { id: this.ids++, type: 'p', name: look.name, look, traits: look.traits, x: 12, z: 17, y: 0, dir: PI, pose: 'idle', needs: { food: 75, rest: 88, fun: 62, pals: 55, clean: 80, loo: 80 }, skills: {}, feels: [], queue: [], task: null, wait: 1, ...o };
    return a;
  }
  beast(kind, coat, o = {}) {
    return { id: this.ids++, type: 'b', name: this.petName(), kind, coat, g: 0, x: 12, z: 17, y: 0, dir: PI, pose: 'idle', needs: { food: 70, rest: 85, fun: 60, love: 45, clean: 80 }, manner: Math.floor(this.rnd() * MANNERS.length), tricks: {}, gift: 0, wear: 0, feels: [], queue: [], task: null, wait: 1, ...o };
  }
  petName() { const used = this.pets.map(p => p.name); return this.pick(PET_NAMES.filter(n => !used.includes(n))); }

  // ---------- Doing things ----------
  start(a, act, target, o = {}) {
    const def = ACTS[act]; if (!def) throw new Error('No act ' + act);
    a.task = { act, def, target, user: !!o.user, arg: o.arg, icon: def.icon, name: def.name, since: this.t };
    a.task.gen = def.run(this, a, target, o.arg);
    if (o.user) a.wait = 0;
  }
  // An order from the player. It waits for its turn behind other orders, but not behind things done from boredom.
  order(a, act, target, arg) {
    if (a.queue.length >= 5) return;
    a.queue.push({ act, target, arg, icon: ACTS[act].icon, name: ACTS[act].name });
    if (a.task && !a.task.user) this.stop(a);
    if (a.asleep) a.wake = true;
  }
  stop(a) {
    const t = a.task; if (!t) return;
    a.task = null;
    try { t.gen.return(); } catch (e) { console.error(e); }
    this.settle(a);
  }
  settle(a) {
    a.prop = null; a.pose = 'idle'; a.asleep = false; a.y = 0; a.path = null; a.face = null; a.hidden = false; a.riding = null; a.held = null; a.poseO = null; a.fast = false; a.wake = false; a.doing = null;
    if (!this.walkable(Math.floor(a.x), Math.floor(a.z))) [a.x, a.z] = this.freeSpot(a.x, a.z, 0);
  }
  // Someone who is asked to join in. They wait, and the one who asked moves them like a puppet.
  join(b, a) {
    if (b.task) this.stop(b);
    const s = this;
    b.task = { act: 'with', def: ACTS.with, target: a, icon: a.task?.icon, name: a.task?.name, joint: a.id, user: false, gen: (function* () { while (a.task && a.task.partner === b.id) yield; })() };
    a.task.partner = b.id;
  }
  free(b, by) { return !b.asleep && !b.away && !b.riding && !b.held && !(b.task && (b.task.user || b.task.joint) && b.task.target !== by && b.task.act !== 'follow'); }

  // The parts that tasks are made of
  *go(a, x, z, o = {}) {
    if (a.away) return false;
    const r = this.route(a.x, a.z, x, z);
    if (!r) return false;
    const run = o.run ?? (a.task?.user && r.length && Math.hypot(a.x - x, a.z - z) > 7);
    a.path = r; a.fast = !!run;
    let guard = 0;
    while (a.path.length) {
      a.pose = run ? 'run' : o.pose || 'walk';
      let left = this.dt * this.speed(a) * (run ? 1.9 : o.slow || 1);
      while (left > 0 && a.path.length) {
        const [px, pz] = a.path[0], d = Math.hypot(px - a.x, pz - a.z);
        if (d > .01) a.dir = Math.atan2(px - a.x, pz - a.z);
        if (d <= left) { a.x = px; a.z = pz; a.path.shift(); left -= d; } else { a.x += (px - a.x) / d * left; a.z += (pz - a.z) / d * left; left = 0; }
      }
      if (o.until?.()) { a.path = null; break; }
      if (++guard > 6000) break;
      if (a.path?.length) yield; else break;
      if (!a.path) break;
    }
    a.path = null; a.pose = 'idle'; a.fast = false;
    return true;
  }
  speed(a) { return a.type === 'p' ? 1.22 : (BEASTS[a.kind].size > 1.3 || ['pony', 'unicorn', 'dog'].includes(a.kind) ? 1.5 : 1.15) * (.62 + .38 * a.g); }
  look(a, x, z) { if (Math.hypot(x - a.x, z - a.z) > .05) a.dir = Math.atan2(x - a.x, z - a.z); }
  // Walk up to somebody, who may be moving
  *reach(a, b, gap = .85) {
    if (b.away) return false;
    for (let i = 0; i < 9; i++) {
      const d = Math.hypot(b.x - a.x, b.z - a.z);
      if (d < gap + .5 && this.sees(a, b)) { this.look(a, b.x, b.z); return true; }
      const [x, z] = this.nearTo(a, b, gap), bx = b.x, bz = b.z;
      if (!(yield* this.go(a, x, z, { until: () => Math.hypot(b.x - bx, b.z - bz) > 2 }))) return false;
      if (b.away || (b.type === 'b' && b.gone)) return false;
    }
    return Math.hypot(b.x - a.x, b.z - a.z) < gap + 1.6;
  }
  sees(a, b) { const r = this.roomAt(a.x, a.z); return r === this.roomAt(b.x, b.z); }
  nearTo(a, b, gap) {
    let best = null, bd = 1e9; const room = this.roomAt(b.x, b.z);
    for (let i = 0; i < 12; i++) { const t = i / 12 * PI * 2, x = b.x + Math.sin(t) * gap, z = b.z + Math.cos(t) * gap; if (!this.walkable(Math.floor(x), Math.floor(z)) || this.roomAt(x, z) !== room) continue; const d = Math.hypot(x - a.x, z - a.z); if (d < bd) { bd = d; best = [x, z]; } }
    return best || this.freeSpot(b.x, b.z, 1);
  }
  *wait(a, mins, o = {}) { let left = mins; while (left > 0) { yield; left -= this.dt; o.each?.(this.dt); if (o.until?.()) return; } }
  // Do something for a while. "need" is what it gives in all; "each" runs all along.
  *act(a, o) {
    if (o.pose) a.pose = o.pose; if (o.prop !== undefined) a.prop = o.prop; if (o.poseO) a.poseO = o.poseO;
    const mins = o.mins || 10; let left = mins, tick = 0;
    a.doing = { of: mins, left };
    while (left > 0) {
      yield; const d = Math.min(left, this.dt); left -= d; if (a.doing) a.doing.left = left;
      for (const n in o.need || {}) this.give(a, n, o.need[n] * d / mins);
      tick -= d; if (tick <= 0 && (o.fx || o.noise)) { tick = o.every || 4; if (o.fx) this.fx(o.fx, a); if (o.noise) this.sound(o.noise, a); }
      o.each?.(d, 1 - left / mins);
      if (o.until?.()) break;
    }
    a.doing = null; if (o.prop !== undefined && !o.keep) a.prop = null; a.poseO = null;
  }
  slotFree(it, i) { const u = it.use[i]; if (!u) return true; const w = this.who(u); if (!w || w.task?.target !== it && w.task?.seat !== it) { delete it.use[i]; return true; } return false; }
  // Go to a thing and hold a place at it while "inside" runs
  *use(a, it, inside, o = {}) {
    let slots = it.k.slots.map((s, i) => i).filter(i => this.slotFree(it, i) && (!o.slot || o.slot(it.k.slots[i], i)));
    if (!slots.length) { if (a.task?.user) this.bubble(a, 'busy'); return false; }
    const far = i => { const s = it.k.slots[i]; if (!s.p) return 0; const [x, z] = this.toWorld(it, ...s.p); return Math.hypot(x - a.x, z - a.z); };
    slots.sort((x, y) => far(x) - far(y));
    for (const i of slots) {
      const s = it.k.slots[i], f = it.r * PI / 2 + (s.f || 0); let at, enter;
      if (s.k === 'front') { at = this.toWorld(it, ...s.p); enter = at; if (!this.walkable(Math.floor(at[0]), Math.floor(at[1]))) continue; if (!s.far && !this.reachFront(it, at)) continue; }
      else { const b = this.beside(it).sort((p, q) => Math.hypot(p[0] - a.x, p[1] - a.z) - Math.hypot(q[0] - a.x, q[1] - a.z)); if (!b.length) continue; const taken = b.filter(p => !this.all.some(o2 => o2 !== a && Math.hypot(o2.x - p[0], o2.z - p[1]) < .45)); enter = null; for (const p of (taken.length ? taken : b).slice(0, 4)) if (this.route(a.x, a.z, p[0], p[1])) { enter = p; break; } if (!enter) continue; at = s.p ? this.toWorld(it, ...s.p) : [enter[0] + (enter[2] - enter[0]) * .28, enter[1] + (enter[3] - enter[1]) * .28]; }
      if (!this.route(a.x, a.z, enter[0], enter[1])) continue;
      it.use[i] = a.id; if (a.task && a.task.target !== it) a.task.seat = it;
      try {
        if (!(yield* this.go(a, enter[0], enter[1]))) continue;
        if (!this.items.includes(it)) return false;
        a.x = at[0]; a.z = at[1]; a.dir = s.k === 'any' ? Math.atan2(enter[2] - enter[0], enter[3] - enter[1]) : f; a.y = s.y || 0;
        if (s.k === 'sit' || s.k === 'lie') a.on = { it: it.id, k: s.k, y: s.y };
        const r = yield* inside(s, i);
        return r === undefined ? true : r;
      } finally { if (it.use[i] === a.id) delete it.use[i]; a.on = null; a.y = 0; if (s.k !== 'front' && s.k !== 'any') { a.x = enter[0]; a.z = enter[1]; } else if (s.k === 'any') { a.x = enter[0]; a.z = enter[1]; } }
    }
    if (a.task?.user) this.bubble(a, 'blocked');
    return false;
  }
  reachFront(it, at) { const [x, z] = [Math.floor(at[0]), Math.floor(at[1])]; return this.beside(it).some(b => Math.floor(b[0]) === x && Math.floor(b[1]) === z); }

  // ---------- Deciding ----------
  wantOf(n) { return n < 15 ? 4.2 : n < 30 ? 2.7 : n < 48 ? 1.5 : n < 65 ? .75 : n < 82 ? .28 : .04; }
  value(a, need) { let v = 0; for (const n in need) if (n in a.needs) v += need[n] > 0 ? this.wantOf(a.needs[n]) * Math.min(need[n], 100 - a.needs[n] + 12) / 45 : need[n] / 120; return v; }
  // Everything this one could do now, as [score, act, target]
  options(a) {
    const out = [], tr = this.traits(a), last = a.last || [], beast = a.type === 'b', home = !a.visitor;
    const consider = (id, target, x, z) => {
      const def = ACTS[id]; if (!def || def.auto === undefined || def.auto === false) return;
      if (def.can && def.can(this, a, target) !== true) return;
      if (def.home && !home) return;
      let s = this.value(a, def.need || {});
      const base = typeof def.auto === 'function' ? def.auto(this, a, target) : def.auto; if (base <= -5) return;
      s += base; if (def.like) for (const t of def.like) if (tr.includes(t)) s += .45; if (def.dislike) for (const t of def.dislike) if (tr.includes(t)) s -= .4;
      if (s <= .05) return;
      s /= 1 + Math.hypot(x - a.x, z - a.z) / 26;
      if (last.includes(id)) s *= last[0] === id ? .3 : .55;
      out.push([s * this.range(.7, 1.3), id, target]);
    };
    if (a.stray) return [];
    for (const it of this.items) { const list = beast ? it.k.pet : it.k.acts; if (!list?.length) continue; if (it.meal) { if (!beast) consider('eat', it, it.x + .5, it.z + .5); } if (it.k.slots.length && !it.k.slots.some((s, i) => this.slotFree(it, i))) continue; for (const id of list) consider(id, it, it.x + .5, it.z + .5); }
    for (const b of this.all) { if (b === a || b.away || b.asleep || b.stray) continue; for (const id of beast ? (b.type === 'p' ? PETP : PETB) : b.type === 'p' ? PP : PB) consider(id, b, b.x, b.z); }
    for (const id of beast ? PSELF : SELF) consider(id, null, a.x, a.z);
    return out;
  }
  think(a) {
    const list = this.options(a).sort((x, y) => y[0] - x[0]).slice(0, 4);
    if (!list.length) { this.start(a, a.type === 'p' ? 'wander' : 'roam', null); return; }
    let sum = 0; const w = list.map(l => { const v = Math.pow(l[0] / list[0][0], 4); sum += v; return v; });
    let r = this.rnd() * sum, i = 0; while (i < list.length - 1 && (r -= w[i]) > 0) i++;
    a.last = [list[i][1], ...(a.last || [])].slice(0, 3);
    this.start(a, list[i][1], list[i][2]);
  }

  // ---------- The clock ----------
  // mins: how many minutes of the day go by
  tick(mins) {
    while (mins > 0) { const d = Math.min(mins, .35); this.step(d); mins -= d; }
  }
  step(d) {
    this.dt = d; this.t += d; this.min += d;
    if (this.min >= 1440) { this.min -= 1440; this.day++; this.onDay?.(); }
    const h = Math.floor(this.min / 60); if (h !== this.lastHour) { this.lastHour = h; this.onHour?.(h); }
    for (const a of this.all) this.live(a, d);
    for (const t of this.trips.slice()) this.travel(t, d);
    for (const it of this.items) { if (it.crop) this.sprout(it, d); if (it.egg) this.hatchling(it, d); }
  }
  sprout(it, d) { const c = it.crop, f = FOODS[c.f].crop * 60; if (this.weather === 'rain' || this.weather === 'storm') c.w = Math.min(100, c.w + d * .4); c.w = Math.max(0, c.w - d * .07); if (c.w > 0 && c.g < 100) { const was = c.g; c.g = Math.min(100, c.g + d / f * 100 * (c.boost || 1)); if (was < 100 && c.g >= 100 || Math.floor(was / 34) !== Math.floor(c.g / 34)) this.hooks.change('crop', it); } }
  hatchling(it, d) {
    const e = it.egg; let warm = 1; const [x, z] = this.middle(it);
    for (const o of this.items) if (o.k.fire && o.lit && Math.hypot(o.x - x, o.z - z) < 4) { warm += .5; break; }
    if (this.pets.some(p => BEASTS[p.kind].talent === 'warm' && Math.hypot(p.x - x, p.z - z) < 3.5)) warm += 1;
    e.p = Math.min(100, e.p + d / 60 * 3.1 * warm); e.love = Math.max(0, (e.love ?? 50) - d / 60 * 2.5);
    if (e.p >= 100 && !e.ready) { e.ready = true; this.onHatch?.(it); }
  }
  live(a, d) {
    if (a.away) return;
    const N = NEEDS[a.type], slow = a.asleep ? .35 : 1;
    if (!a.stray) for (const n of N) {
      let k = DROP[n] / 60 * d * slow * (a.type === 'b' ? .85 : 1) * (a.visitor ? .5 : 1);
      if (n === 'rest' && a.asleep) continue; if (n === 'food' && this.is(a, 'cook')) k *= 1.15; if (n === 'pals' && this.is(a, 'quiet')) k *= .5; if (n === 'pals' && this.is(a, 'chatty')) k *= 1.35; if (n === 'rest' && this.is(a, 'sleepy')) k *= 1.15; if (n === 'clean' && this.is(a, 'neat')) k *= .8;
      a.needs[n] = Math.max(0, a.needs[n] - k);
    }
    if (a.type === 'b' && !a.stray) this.growUp(a, d);
    if (a.feels.length) a.feels = a.feels.filter(f => f[1] > this.t);
    if (a.bubble && a.bubble.until < this.t) a.bubble = null;
    a.senseIn = (a.senseIn ?? this.range(0, 20)) - d; if (a.senseIn < 0) { a.senseIn = 20; if (!a.stray) this.sense(a); }
    if (a.stray) { this.strayLives?.(a, d); }
    if (a.task) {
      let r; const t = a.task;
      try { r = t.gen.next(); } catch (e) { console.error(`${a.name}: ${t.act}`, e); this.failed = e; r = { done: true }; }
      if (r.done && a.task === t) { a.task = null; const fine = r.value !== false; this.settle(a); a.wait = this.range(.5, 3); if (fine && t.act !== 'with') { this.count('act:' + t.act); this.onDone?.(a, t); } else if (!fine) a.wait = 1.5; }
      return;
    }
    if (a.queue.length) { const q = a.queue.shift(); const def = ACTS[q.act]; const ok = def.can ? def.can(this, a, q.target) : true; if (ok !== true || (q.target?.k && !this.items.includes(q.target))) { this.bubble(a, 'blocked'); if (typeof ok === 'string') this.toast(ok, 'no', a); } else this.start(a, q.act, q.target, { user: true, arg: q.arg }); return; }
    if (a.leaving && a === this.guest) { this.start(a, 'leave', null); return; }
    a.wait -= d;
    if (a.wait > 0 || a.stray) return;
    const low = Math.min(...N.map(n => a.needs[n]));
    if (!this.will && low > 16 && a !== this.guest) { a.wait = 6; return; }
    if (a.chosen && this.t - (a.told || 0) < 12 && low > 25) { a.wait = 2; return; } // the one you are playing waits a little for orders
    this.think(a);
  }
  // Now and then everybody notices what is around them
  sense(a) {
    const room = this.roomAt(a.x, a.z);
    if (a.type === 'p') {
      if (room >= 0 && this.charm(room) > 22 && !a.asleep) this.feel(a, 'pretty');
      if (this.items.some(i => i.k.mess && this.roomAt(i.x, i.z) === room && room >= 0) && !a.asleep && (this.is(a, 'neat') || this.chance(.3))) this.feel(a, 'mess');
      const near = this.all.filter(b => b !== a && !b.asleep && !b.away && !b.stray && Math.hypot(b.x - a.x, b.z - a.z) < 3 && this.roomAt(b.x, b.z) === room);
      if (near.length && !a.asleep) { this.give(a, 'pals', .9 * Math.min(3, near.length)); for (const b of near) if (this.chance(.3) && this.bond(a, b) < 70) this.like(a, b, .4); }
    }
    if ((this.weather === 'rain' || this.weather === 'storm') && room < 0 && a.y < 2) { this.give(a, 'clean', a.type === 'p' ? 1 : 2); if (a.type === 'p') this.feel(a, 'cold'); else if (this.chance(.2) && a.kind !== 'tide') a.muddy = true; }
    if (a.type === 'b') {
      if (a.muddy && room >= 0 && !a.asleep) { a.muddy = false; this.mess('mud', a.x, a.z); }
      if (a.needs.clean < 25 && this.chance(.12) && room >= 0) this.mess('fur', a.x, a.z);
      const low = Math.min(a.needs.food, a.needs.love, a.needs.clean);
      if (!a.ill && low < 6 && this.chance(.03)) { a.ill = true; this.toast(`${a.name} is not feeling well. Herbs or a mending potion will help.`, 'ill', a); }
    }
  }
  growUp(b, d) {
    if (b.g >= 1) { b.age = (b.age || 0) + d / 1440; return; }
    const care = (b.needs.food + b.needs.love + b.needs.rest) / 300, was = this.stage(b);
    b.age = (b.age || 0) + d / 1440; b.g = Math.min(1, b.g + d / 1440 / BEASTS[b.kind].days * (.45 + care * .85) * (b.ill ? .3 : 1));
    if (this.stage(b) !== was) { this.fx('sparkle', b, { big: 1 }); this.sound('level', b); this.count(b.g >= 1 ? 'grown' : 'grew'); this.onGrow?.(b); }
  }
}

// How a creature behaves
export const MANNERS = [
  { id: 'brave', name: 'Brave', about: 'First through every door.' }, { id: 'shy', name: 'Shy', about: 'Hides at first, then never leaves your side.' }, { id: 'cheeky', name: 'Cheeky', about: 'Steals things and looks proud of it.' },
  { id: 'cuddly', name: 'Cuddly', about: 'Always in someone\'s lap, even when it no longer fits.' }, { id: 'greedy', name: 'Greedy', about: 'Hears a food bowl from three rooms away.' }, { id: 'lazy', name: 'Lazy', about: 'Has a favorite sunny spot and defends it.' },
  { id: 'clever', name: 'Clever', about: 'Learns tricks quickly. Opens cupboards too.' }, { id: 'wild', name: 'Wild', about: 'Runs, climbs, digs, and crashes into things.' },
];
export const manner = b => MANNERS[b.manner].id;

// Which acts go with whom. Filled from acts.js, by what each one is for.
const of = kind => Object.keys(ACTS).filter(id => ACTS[id].for === kind);
export const PP = of('person'), PB = of('beast'), SELF = of('self'), PETP = of('petperson'), PETB = of('petpet'), PSELF = of('petself');
