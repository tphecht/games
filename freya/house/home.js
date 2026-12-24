// The rules of Freya's house. It uses the clock, the walking and the furniture places of Wildhearth, but there are only
// four needs (food, sleep, play, wash), nothing goes wrong, nobody gets ill, and nothing costs anything.
// No drawing in here, so check.mjs can play it without a screen.
import { Sim, NEEDS, LOT } from '../../violet/wildhearth/sim.js';
import { ACTS } from '../../violet/wildhearth/acts.js';
import { BY } from '../../violet/wildhearth/catalog.js';
import { BEASTS } from '../../violet/wildhearth/beasts-data.js';
import { KINDS, KIDS, rideable } from './looks.js';

Object.assign(LOT, { x0: 2, z0: 1, x1: 23, z1: 19, w: 21, d: 18 });
export const WANTS = ['food', 'rest', 'fun', 'clean'];
NEEDS.p = WANTS; NEEDS.b = WANTS;
export const LOW = 45, VERY_LOW = 20; // below the first they ask for help, below the second they help themselves
export const MAXKIDS = 5, MAXPETS = 8;
const PI = Math.PI, kindOf = id => KINDS.findIndex(k => k.id === id);

// ---------- Presents ----------
// What each full row of stars brings. 'friend' and 'egg' let her choose. Saved games count along this list, so only add at the end.
export const GIFTS = [
  'friend', ['trampoline', 6, 13], 'egg', ['bubbler', 14, 12], ['ballpit', 17, 11], 'friend', ['seesaw', 9, 15], 'egg', ['harp', 9, 9], ['pool', 18, 14], 'friend', ['tunnel', 3, 12], 'egg', ['dollhouse', 14, 7],
  ['fountain', 8, 17], 'egg', 'friend', ['hoops', 20, 11], 'egg', ['lanterntree', 3, 16], ['cushions', 7, 8], 'egg', ['statue', 13, 16], 'egg', ['crystals', 14, 17],
];
export const starsFor = n => n < 1 ? 3 : n < 3 ? 4 : n < 8 ? 5 : 6;

// What a child does at each thing, and what a pet does there
const KID_USE = { pantry: 'eat', stove: 'eat', counter: 'eat', table: 'eat', chair: 'eat', sink: 'hands', basin: 'hands', bed: 'bedtime', grandbed: 'bedtime', tub: 'bath', sofa: 'rest', armchair: 'rest', shelf: 'read', musicbox: 'musicbox', swing: 'swing', harp: 'harp', trampoline: 'bouncep', seesaw: 'seesawp', bubbler: 'bubblesp', dollhouse: 'pretend', fountain: 'admire', flowers: 'smell', appletree: 'apple', mirror: 'mirror', easel: 'easel', dresser: 'dressing', statue: 'admire', lanterntree: 'admire', crystals: 'admire', pond: 'feedfish' };
const PET_USE = { basket: 'petbed', bignest: 'petbed', cushions: 'petbed', bed: 'petbed', grandbed: 'petbed', sofa: 'petbed', rug: 'petbed', hide: 'petbed', trampoline: 'bounce', bubbler: 'popbubbles', ballpit: 'ballpit', seesaw: 'seesaw', pool: 'poolplay', tunnel: 'crawlthrough', hoops: 'hoops', flowers: 'chasebugs', pond: 'splash', fountain: 'drinkbath' };
const PET_FUN = ['bounce', 'popbubbles', 'ballpit', 'seesaw', 'poolplay', 'crawlthrough', 'hoops', 'chasebugs'], KID_FUN = ['swing', 'bouncep', 'bubblesp', 'seesawp', 'musicbox', 'read', 'harp', 'pretend', 'easel'];

// ---------- What they do ----------
const add = (id, o) => { ACTS[id] = { id, name: id, icon: 'star', for: 'none', ...o }; };
const FRUIT = { cat: 'plate', wingcat: 'plate', dog: 'plate', fox: 'plate', owl: 'plate' };
const closest = (S, a, list) => list.slice().sort((p, q) => dist(S, a, p) - dist(S, a, q));
const dist = (S, a, it) => { const [x, z] = it.k ? S.middle(it) : [it.x, it.z]; return Math.hypot(x - a.x, z - a.z); };
const things = (S, ...ids) => S.items.filter(i => ids.includes(i.k.id));
const free = (S, it) => it.k.slots.some((s, i) => S.slotFree(it, i));
// Try each of these things in turn until one has room
function* at(S, a, list, inside) { for (const it of list.slice(0, 5)) if (free(S, it) && (yield* S.use(a, it, function* (slot, i) { yield* inside(it, slot, i); }))) return true; return false; }

add('eat', { *run(S, a) {
  yield* at(S, a, closest(S, a, things(S, 'pantry')), function* () { yield* S.act(a, { pose: 'idle+pick', mins: 3, noise: 'pop', every: 9 }); });
  a.prop = 'plate'; a.pose = 'idle+carry'; const meal = { prop: 'plate', mins: 13, need: { food: 75 }, noise: 'munch', every: 3 };
  if (!(yield* at(S, a, closest(S, a, things(S, 'chair', 'sofa')), function* () { a.prop = 'plate'; yield* S.act(a, { ...meal, pose: 'sit+eat' }); }))) { a.prop = 'plate'; yield* S.act(a, { ...meal, pose: 'idle+eat' }); }
  S.fx('hearts', a);
} });
add('apple', { *run(S, a, it) { return yield* at(S, a, [it], function* () { yield* S.act(a, { pose: 'idle+cheer', mins: 3, fx: 'leaf', every: 2 }); a.prop = 'apple'; yield* S.act(a, { pose: 'idle+eat', prop: 'apple', mins: 9, need: { food: 55 }, noise: 'munch', every: 3 }); }); } });
add('hands', { *run(S, a, it) { return yield* at(S, a, [it], function* () { yield* S.act(a, { pose: 'idle+wash', mins: 9, need: { clean: 40 }, fx: 'bubbles', every: 1.5, noise: 'splash' }); }); } });
function* dream(S, a, rest) {
  a.asleep = true; let n = 0;
  try { while (n < 24 || S.dark && !a.wake) { yield; n += S.dt; S.give(a, 'rest', S.dt * rest / 24); if (S.chance(S.dt * .16)) S.fx('zzz', a); if (a.wake) break; } } finally { a.asleep = false; a.wake = false; }
}
add('bedtime', { *run(S, a, it) {
  const beds = closest(S, a, things(S, 'bed', 'grandbed')), list = it ? [it, ...beds.filter(b => b !== it)] : beds;
  if (yield* at(S, a, list, function* () { a.pose = 'lie'; yield* S.wait(a, 2); yield* dream(S, a, 95); a.pose = 'idle+yawn'; yield* S.wait(a, 3); })) return true;
  return yield* at(S, a, closest(S, a, things(S, 'sofa', 'armchair')), function* () { a.pose = 'sit'; a.poseO = { eyes: 0 }; yield* dream(S, a, 95); });
} });
add('rest', { *run(S, a, it) { return yield* at(S, a, [it], function* () { yield* S.act(a, { pose: 'sit', mins: 14, need: { rest: 30 } }); }); } });
add('petbed', { *run(S, a, it) {
  const beds = closest(S, a, things(S, 'basket', 'bignest', 'cushions')).filter(i => a.big ? i.k.w > 1 : true), snooze = function* () { a.pose = 'lie'; yield* S.wait(a, 2); a.pose = 'sleep'; yield* dream(S, a, 95); a.pose = 'stretch'; yield* S.wait(a, 3); };
  if (it && !it.k.flat && free(S, it) && (yield* at(S, a, [it], snooze))) return true;
  if (it?.k.flat) { const [x, z] = S.middle(it); yield* S.go(a, x, z); yield* snooze(); return true; }
  if (yield* at(S, a, beds, snooze)) return true; yield* snooze();
} });
add('bath', { *run(S, a, it) { return yield* at(S, a, it ? [it] : closest(S, a, things(S, 'tub')), function* () { a.pose = 'tub'; S.sound('splash', a); yield* S.act(a, { pose: 'tub', mins: 18, need: { clean: 100 }, fx: 'bubbles', every: 1, noise: 'splash' }); S.fx('sparkle', a, { big: 1 }); }); } });
add('easel', { *run(S, a, it) { return yield* at(S, a, [it], function* () { yield* S.act(a, { pose: 'idle+paint', prop: 'brush', mins: 14, need: { fun: 50 }, fx: 'story', every: 3 }); S.fx('sparkle', a, { big: 1 }); }); } });
add('dressing', { *run(S, a, it) { return yield* at(S, a, [it], function* () { a.pose = 'idle+cheer'; yield* S.wait(a, 1); S.hooks.panel('dress', a); }); } });
add('boogie', { *run(S, a) { yield* S.act(a, { pose: a.type === 'p' ? 'dance' : 'spin', mins: 12, need: { fun: 40 }, fx: 'notes', every: 2, noise: 'dance' }); } });

// Two together: the first walks up, the second waits, and "inside" moves both
function* together(S, a, b, gap, inside) {
  if (!S.free(b, a)) S.freeUp(b); if (!(yield* S.reach(a, b, gap))) return false; if (b.grab) return false; if (!S.free(b, a)) S.freeUp(b);
  S.join(b, a); S.look(b, a.x, a.z); S.look(a, b.x, b.z); return yield* inside();
}
const gapOf = b => b.type === 'p' ? .75 : .45 + .5 * BEASTS[b.kind].size * (.4 + b.g * .6);
const kneel = b => S0(b) ? 'kneel' : 'idle', S0 = b => !['unicorn', 'giraffe', 'pony'].includes(b.kind) && !(b.kind === 'ember' && b.g > .6);
add('feedpet', { *run(S, a, b) {
  yield* at(S, a, closest(S, a, things(S, 'pantry')), function* () { yield* S.act(a, { pose: 'idle+pick', mins: 2 }); }); const prop = FRUIT[b.kind] || 'apple'; a.prop = prop;
  return yield* together(S, a, b, gapOf(b), function* () { a.prop = prop; b.pose = 'beg'; yield* S.act(a, { pose: kneel(b) + '+offer', prop, mins: 3 }); a.prop = null; b.pose = 'eat'; yield* S.act(a, { pose: kneel(b) + '+pet', mins: 9, noise: 'munch', every: 2.5, each: d => S.give(b, 'food', d * 80 / 9) }); b.pose = 'purr'; S.fx('hearts', b, { big: 1 }); S.sound(BEASTS[b.kind].sound, b); yield* S.act(a, { pose: 'idle+cheer', mins: 3 }); });
} });
add('washpet2', { *run(S, a, b) {
  const tub = things(S, 'pettub')[0], scrub = function* () { b.pose = 'swim'; S.fx('splash', b, { big: 1 }); yield* S.act(a, { pose: kneel(b) + '+wash', mins: 18, fx: 'bubbles', every: 1, noise: 'splash', each: d => { S.give(b, 'clean', d * 100 / 18); if (S.chance(d * .5)) S.fx('bubbles', b, { big: 1 }); } }); };
  S.freeUp(b); if (!(yield* S.reach(a, b, gapOf(b) + .3)) || b.grab) return false; S.freeUp(b); S.join(b, a); let inTub = 0;
  if (tub && free(S, tub)) {
    b.task.gen = (function* () { const ok = yield* S.use(b, tub, function* () { inTub = 1; while (a.task?.partner === b.id) { b.pose = 'swim'; yield; } b.pose = 'shake'; S.fx('splash', b, { big: 1 }); yield* S.wait(b, 2); }); if (!ok) { inTub = 2; while (a.task?.partner === b.id) yield; } })();
    a.pose = 'idle+cheer'; const near = S.beside(tub).sort((p, q) => q[1] - p[1])[0]; if (near) yield* S.go(a, near[0], near[1]); let n = 0; while (!inTub && n++ < 700 && b.task) { a.pose = 'idle+wave'; yield; } S.look(a, b.x, b.z);
  }
  yield* scrub(); S.fx('sparkle', b, { big: 1 }); a.task.partner = null; yield* S.act(a, { pose: 'idle+cheer', mins: 3 });
} });
add('hugpet', { *run(S, a, b) { return yield* together(S, a, b, Math.min(1, gapOf(b)), function* () { const lap = S0(b) && b.g < .75 && BEASTS[b.kind].size < 1.6 && b.kind !== 'ember'; if (lap) b.held = a.id; b.pose = lap ? 'sleep' : 'nuzzle'; try { yield* S.act(a, { pose: lap ? 'idle+cuddle' : 'idle+hug', mins: 11, need: { fun: 18 }, fx: 'hearts', every: 1.6, noise: 'pet', each: d => S.give(b, 'fun', d * 2.5) }); } finally { b.held = null; } b.pose = 'purr'; S.sound(BEASTS[b.kind].sound, b); }); } });
add('hugkid', { *run(S, a, b) { return yield* together(S, a, b, .55, function* () { b.pose = 'idle+hug'; yield* S.act(a, { pose: 'idle+hug', mins: 7, need: { fun: 18 }, fx: 'hearts', every: 1.6, each: d => S.give(b, 'fun', d * 2.5) }); b.pose = 'jump'; yield* S.act(a, { pose: 'jump', mins: 3, noise: 'talk' }); }); } });
add('dancekid', { *run(S, a, b) { return yield* together(S, a, b, .95, function* () { b.pose = 'dance'; yield* S.act(a, { pose: 'dance', mins: 14, need: { fun: 45 }, fx: 'notes', every: 2, noise: 'dance', each: d => S.give(b, 'fun', d * 3) }); }); } });
add('chatkid', { *run(S, a, b) { return yield* together(S, a, b, .9, function* () { for (let i = 0; i < 2; i++) { b.pose = i ? 'idle+talk' : 'idle+listen'; yield* S.act(a, { pose: i ? 'idle+laugh' : 'idle+tell', mins: 6, need: { fun: 8 }, noise: 'talk', every: 3 }); } S.fx('hearts', b); }); } });
add('throwball', { *run(S, a, b) { S.freeUp(b); return yield* ACTS.fetch.run(S, a, b); } });
// A ride goes round the front garden, where the house is never in the way
const TRACK = [[6, 12.5], [4.5, 16], [10, 16.8], [16, 16], [20.5, 16.5], [20, 12], [15, 12.5], [11, 14]];
add('ridepet', { *run(S, a, b) {
  S.calls(b); if (!(yield* S.reach(a, b, .9)) || b.grab) return false; S.freeUp(b); S.join(b, a); let rode = false; const from = TRACK.map(([x, z], i) => [Math.hypot(x - b.x, z - b.z), i]).sort((p, q) => p[0] - q[0])[0][1];
  a.riding = b.id; b.task.gen = (function* () { for (let i = 0; i < TRACK.length; i++) { const [x, z] = TRACK[(from + i) % TRACK.length], [gx, gz] = S.freeSpot(x, z, 0); yield* S.go(b, gx, gz, { run: 1 }); } rode = true; while (a.task?.partner === b.id) { b.pose = 'idle'; yield; } })();
  let n = 0; try { while (!rode && n++ < 2500 && b.task) { a.x = b.x; a.z = b.z; a.dir = b.dir; a.pose = 'ride+reins'; S.give(a, 'fun', S.dt * 1.5); S.give(b, 'fun', S.dt * 1.5); yield; } } finally { a.riding = null; [a.x, a.z] = S.nearTo(b, b, .9); }
  S.fx('hearts', b, { big: 1 }); a.pose = 'idle+cheer'; yield* S.wait(a, 3);
} });
add('flypet', { *run(S, a, b) { S.freeUp(b); return yield* ACTS.fly.run(S, a, b); } });
add('warm', { *run(S, a, it) { return yield* at(S, a, [it], function* () { yield* S.act(a, { pose: 'kneel+hug', mins: 9, need: { fun: 10 }, fx: 'hearts', every: 1.6, noise: 'hum' }); if (it.egg) { it.egg.warm = (it.egg.warm || 0) + 1; it.egg.p = Math.min(96, it.egg.warm * 32); S.sound('crack', a); S.fx('sparkle', it, { big: 1 }); if (it.egg.warm >= 3) S.hatch(it); } }); } });
export const flies = b => rideable(b) && !!BEASTS[b.kind].fly;

export class Home extends Sim {
  constructor(data) { super(data); this.endless = true; this.stars = 0; this.gifts = 0; this.dark = false; this.clock = 11 * 60; this.min = this.clock; this.presents = 0; }
  // Things of Wildhearth that this house leaves out
  mess() {} sense() {} toast() {} earn() {} hatchling() {} feel() {} learn() {} growUp() {} like() {}
  mood(a) { const l = WANTS.map(n => a.needs[n]); return Math.min(...l) * .5 + l.reduce((x, y) => x + y) / 8 + 12; }
  is() { return false; } bond() { return 50; }

  build() {
    const r = (x, z, w, d, l, f) => this.rooms.push({ x, z, w, d, f, l }), p = (id, x, z, q = 0, o) => this.place(id, x, z, q, o);
    r(4, 3, 5, 7, 4, 7); r(9, 3, 6, 7, 0, 0); r(15, 3, 6, 4, 1, 1); r(15, 7, 6, 3, 2, 3);
    for (const [k, v] of Object.entries({ 'v,9,5': 'a', 'v,9,6': 'a', 'v,9,7': 'a', 'v,15,5': 'a', 'v,15,6': 'a', 'v,15,8': 'a', 'v,15,9': 'a', 'h,11,10': 'a', 'h,12,10': 'a', 'h,5,3': 'w', 'h,7,3': 'w', 'h,10,3': 'w', 'h,13,3': 'w', 'h,16,3': 'w', 'h,19,3': 'w', 'v,4,5': 'w', 'v,4,8': 'w', 'v,21,5': 'w', 'v,21,8': 'w', 'h,6,10': 'w', 'h,17,10': 'w', 'h,19,10': 'w' })) this.gaps[k] = v;
    p('stove', 4, 3); p('counter', 5, 3); p('sink', 6, 3); p('pantry', 8, 3); p('table', 5, 6); p('chair', 5, 5); p('chair', 6, 5); p('chair', 5, 7, 2); p('chair', 6, 7, 2); p('fern', 4, 9);
    p('sofa', 11, 3, 0, { tint: '#ff8fbf' }); p('rug', 11, 5, 0, { tint: '#58b8f2' }); p('musicbox', 9, 3); p('shelf', 14, 3); p('dresser', 10, 3); p('basket', 13, 7); p('hide', 11, 7, 0, { tint: '#c39bff' });
    p('bed', 15, 3, 0, { tint: '#ff8fbf' }); p('grandbed', 17, 3, 0, { tint: '#a583f2' }); p('bed', 20, 3, 0, { tint: '#58b8f2' });
    p('tub', 16, 7); p('basin', 18, 7); p('pettub', 19, 9 - 1);
    p('swing', 3, 14, 0); p('bignest', 21, 6 + 7); p('appletree', 2, 11); p('appletree', 22, 2); p('birch', 2, 2); p('birch', 21, 17); p('appletree', 5, 18); for (const [x, z] of [[9, 11], [14, 11], [9, 13], [14, 14], [7, 11], [16, 17], [6, 16], [19, 18], [22, 10]]) p('flowers', x, z);
    this.rebuild();
  }
  addKid(i, x = 12, z = 12) { const k = KIDS[i], a = this.person({ ...k.look, name: '', traits: [] }, { kid: i, x, z }); [a.x, a.z] = this.freeSpot(x, z, 0); a.dir = .3; this.fresh(a); this.people.push(a); this.hooks.change('who'); return a; }
  addPet(kind, coat = 0, g = .3, x = 11, z = 12) { const b = this.beast(KINDS[kind].id, coat, { g, name: '', x, z, manner: 3 }); [b.x, b.z] = this.freeSpot(x, z, 0); b.dir = .3; this.fresh(b); this.pets.push(b); this.grown(b); this.hooks.change('who'); return b; }
  petName() { return ''; }
  fresh(a) { a.needs = { food: this.range(50, 80), rest: this.range(70, 95), fun: this.range(50, 80), clean: this.range(55, 90) }; }
  grown(b) { b.big = b.g > .6 && ['unicorn', 'giraffe', 'pony', 'ember'].includes(b.kind); }

  // ---------- The clock ----------
  setNight(on) {
    if (this.dark === on) return; this.dark = on;
    for (const a of this.household) { if (on) { if (!a.task?.user) { this.freeUp(a); a.wait = this.range(1, 5); } } else if (a.asleep) a.wake = true; }
  }
  // The day stands still at noon and the night at ten; the button moves between them
  step(d) {
    super.step(d); const to = this.dark ? 22.2 * 60 : 11 * 60, left = (to - this.clock + 1440) % 1440; this.clock = left < 1 || left > 1439 ? to : (this.clock + Math.min(left, d * 42)) % 1440; this.min = this.clock;
  }
  act(a, o) { return super.act(a, { ...o, mins: Math.min(o.mins || 10, 18) }); } // nothing takes long
  go(a, x, z, o = {}) { return super.go(a, x, z, { ...o, run: o.run ?? (!!a.hurry && !a.riding && Math.hypot(a.x - x, a.z - z) > 3 && (!a.prop || !!a.task?.user)) }); }
  live(a, d) {
    if (a.grab) return; const was = { ...a.needs }; super.live(a, d);
    for (const n of WANTS) { const lost = was[n] - a.needs[n]; if (lost > 0 && lost < d * .2) a.needs[n] = Math.max(8, was[n] - lost * (this.dark ? .15 : .5)); }
    a.hurry = !!a.task?.user;
  }
  // Take somebody away from what they are doing, and whoever is doing it with them
  freeUp(a) { const t = a.task; if (t?.joint) { const o = this.who(t.joint); if (o?.task?.partner === a.id) this.stop(o); } if (a.held) { const o = this.who(a.held); if (o) this.stop(o); a.held = null; } a.queue = []; if (a.task) this.stop(a); a.wait = Math.max(a.wait, .5); }

  // ---------- Left alone ----------
  think(a) {
    const kid = a.type === 'p', low = WANTS.slice().sort((x, y) => a.needs[x] - a.needs[y])[0];
    if (this.dark) return this.start(a, kid ? 'bedtime' : 'petbed', null);
    if (a.needs[low] < VERY_LOW && this.care(a, low, false)) return;
    const near = l => l.filter(b => b !== a && this.free(b, a) && !b.grab && !b.task && Math.hypot(b.x - a.x, b.z - a.z) < 9), roll = this.rnd();
    if (kid) {
      const pet = this.pick(near(this.pets)), pal = this.pick(near(this.people));
      if (pet && roll < .22) return this.start(a, this.pick(['hugpet', 'hugpet', 'throwball']), pet); if (pal && roll < .4) return this.start(a, this.pick(['chatkid', 'dancekid', 'hugkid']), pal); if (roll < .6 && this.playAlone(a, false)) return; return this.start(a, 'wander', null);
    }
    if (roll < .25 && this.playAlone(a, false)) return; const own = ['roam', 'groomself', 'rollover', 'stretch'].filter(i => ACTS[i]); this.start(a, roll < .7 ? 'roam' : this.pick(own), null);
  }
  playAlone(a, user) {
    const use = a.type === 'p' ? KID_USE : PET_USE, list = a.type === 'p' ? KID_FUN : PET_FUN, can = this.items.filter(it => list.includes(use[it.k.id]) && free(this, it) && this.allowed(a, use[it.k.id], it)); if (!can.length) return false;
    const fresh = can.filter(it => it.id !== a.lastToy), it = this.pick(fresh.length ? fresh : can); a.lastToy = it.id; this.start(a, use[it.k.id], it, { user }); return true;
  }
  allowed(a, act, it) { const can = ACTS[act]?.can; return !can || a.type === 'p' || can(this, a, it) === true; }

  // ---------- Being looked after ----------
  // Who can help this pet: the one she plays with if possible, or whoever is closest
  helper(b, best) { const l = this.people.filter(p => !p.grab && p !== b), calm = l.filter(p => !p.task?.user && !p.asleep); return best && best.type === 'p' && l.includes(best) ? best : closest(this, b, calm.length ? calm : l)[0]; }
  calls(a) { this.freeUp(a); a.asleep = false; a.wait = 30; } // stays where it is until somebody has come
  care(a, need, user = true, best = null) {
    if (a.type === 'p') { if (user) this.freeUp(a); if (need === 'fun') { if (this.playAlone(a, user)) return true; this.start(a, 'boogie', null, { user }); return true; } this.start(a, { food: 'eat', rest: 'bedtime', clean: 'bath' }[need], null, { user }); return true; }
    if (user) this.calls(a);
    if (need === 'rest') { this.start(a, 'petbed', null, { user }); return true; }
    const h = this.helper(a, best); if (need === 'fun' && (!h || this.chance(.5)) && this.playAlone(a, user)) return true;
    if (!h || !user && (h.task || h.asleep)) return false; if (user) this.freeUp(h); this.start(h, { food: 'feedpet', clean: 'washpet2', fun: 'throwball' }[need], a, { user }); return true;
  }
  hug(a, best) { const h = a.type === 'p' ? closest(this, a, this.people.filter(p => p !== a && !p.grab))[0] : this.helper(a, best); this.calls(a); if (!h) { const b = closest(this, a, this.pets.filter(p => !p.grab))[0]; if (!b) return; this.calls(b); this.start(a, 'hugpet', b, { user: true }); return; } this.freeUp(h); this.start(h, a.type === 'p' ? 'hugkid' : 'hugpet', a, { user: true }); }
  ride(b, best) { const h = this.helper(b, best); if (!h) return; this.calls(b); this.freeUp(h); this.start(h, flies(b) ? 'flypet' : 'ridepet', b, { user: true }); return h; }
  // She tapped a thing, or put somebody down on it
  useThing(a, it) {
    if (it.egg) { const h = a.type === 'p' ? a : this.helper(a); if (!h) return false; this.freeUp(h); this.start(h, 'warm', it, { user: true }); return true; }
    if (['tub', 'pettub', 'basin', 'sink'].includes(it.k.id) && a.type === 'b') return this.care(a, 'clean'); if (it.k.id === 'pettub') return false;
    if (['pantry', 'stove', 'counter', 'table', 'chair', 'appletree'].includes(it.k.id) && a.type === 'b') return this.care(a, 'food');
    if (a.type === 'p' && ['ballpit', 'pool', 'tunnel', 'hoops', 'basket', 'bignest', 'cushions'].includes(it.k.id)) { const b = closest(this, it, this.pets.filter(p => !p.grab && this.allowed(p, PET_USE[it.k.id], it)))[0]; if (!b) return false; this.freeUp(b); this.start(b, PET_USE[it.k.id], it, { user: true }); return true; } // these are for the pets
    const act = (a.type === 'p' ? KID_USE : PET_USE)[it.k.id]; if (!act || !ACTS[act] || !this.allowed(a, act, it)) return false; this.freeUp(a); this.start(a, act, it, { user: true }); return true;
  }
  meet(a, b) { // one was put down on the other
    if (a.type === 'b' && b.type === 'b') { this.freeUp(a); this.freeUp(b); this.start(a, 'boogie', null, { user: true }); this.start(b, 'boogie', null); return; }
    const pet = a.type === 'b' ? a : b.type === 'b' ? b : null, kid = a.type === 'p' ? a : b; if (pet && rideable(pet) && a === kid) return this.ride(pet, kid); if (pet) return this.hug(pet, kid); this.freeUp(a); this.freeUp(b); this.start(a, 'dancekid', b, { user: true });
  }
  walkTo(a, x, z) { const [gx, gz] = this.walkable(Math.floor(x), Math.floor(z)) ? [x, z] : this.freeSpot(x, z, 0); this.freeUp(a); this.start(a, 'goto', { x: gx, z: gz }, { user: true }); a.wait = 3; }

  // ---------- Stars, growing and presents ----------
  onDone(a, t) {
    if (!t.user || ['goto', 'dressing'].includes(t.act)) return; const pet = t.target?.type === 'b' ? t.target : a.type === 'b' ? a : null;
    this.star(pet || a); if (pet && pet.g < 1) { const was = pet.g; pet.g = Math.min(1, pet.g + .07); this.grown(pet); if (was < 1 && pet.g >= 1) { this.fx('sparkle', pet, { big: 1 }); this.sound('level', pet); this.hooks.change('grown', pet); } }
  }
  get full() { return this.stars >= starsFor(this.gifts); }
  star(at) { if (this.full) return; this.stars++; this.hooks.change('star', at); }
  // The present that comes next. Friends and eggs only while there is room; when the list is used up it is a shower of stars.
  nextGift() { for (let i = this.gifts; i < GIFTS.length; i++) { const g = GIFTS[i]; if (g === 'friend' && (this.people.length >= MAXKIDS || this.strangers().length < 1) || g === 'egg' && this.pets.length + this.items.filter(q => q.egg).length >= MAXPETS) continue; return { g, i }; } return { g: 'shower', i: this.gifts }; }
  strangers() { return KIDS.map((k, i) => i).filter(i => !this.people.some(p => p.kid === i)); }
  opened(i) { this.gifts = i + 1; this.stars = 0; this.hooks.change('gift'); }
  putThing([id, x, z]) {
    const k = BY[id]; let spot = [x, z]; if (this.blocked(k, x, z, 0)) { spot = null; const all = []; for (let Z = LOT.z0; Z < LOT.z1; Z++) for (let X = LOT.x0; X < LOT.x1; X++) if (!(X + k.w > 11 && X < 13 && Z > 9) && !this.blocked(k, X, Z, 0)) all.push([X, Z]); all.sort((p, q) => Math.hypot(p[0] - x, p[1] - z) - Math.hypot(q[0] - x, q[1] - z)); spot = all[0]; }
    if (!spot) return null; const it = this.place(id, ...spot); this.rebuild(); for (const a of this.household) if (!this.walkable(Math.floor(a.x), Math.floor(a.z)) && !a.on) [a.x, a.z] = this.freeSpot(a.x, a.z, 0); this.hooks.change('items'); return it;
  }
  putEgg(kind, coat) { const it = this.items.find(i => i.k.id === 'eggnest' && !i.egg) || this.putThing(['eggnest', 13, 9]); if (it) { it.egg = { k: KINDS[kind].id, c: coat, p: 0 }; this.hooks.change('items'); } return it; }
  hatch(it) { const e = it.egg; it.egg = null; const [x, z] = this.middle(it), b = this.addPet(kindOf(e.k), e.c, .05, x, z + 1); this.items = this.items.filter(i => i !== it); this.rebuild(); this.fx('hatch', b, { big: 1 }); this.hooks.change('items'); this.hooks.change('hatch', b); }
  move(it, x, z) { for (const a of this.household) if (a.task && (a.task.target === it || a.task.seat === it)) this.freeUp(a); it.x = x; it.z = z; it.use = {}; this.rebuild(); for (const a of this.household) if (!this.walkable(Math.floor(a.x), Math.floor(a.z)) && !a.on) { this.freeUp(a); [a.x, a.z] = this.freeSpot(a.x, a.z, 0); } this.hooks.change('items'); }

  // ---------- Saving ----------
  pack() {
    const R = Math.round, who = a => [R(a.x * 10) / 10, R(a.z * 10) / 10, WANTS.map(n => R(a.needs[n]))];
    return { v: 1, stars: this.stars, gifts: this.gifts, rooms: this.rooms.map(r => [r.f, r.l]), items: this.items.map(i => [i.k.id, i.x, i.z, i.r, ...(i.tint || i.egg ? [i.tint || 0] : []), ...(i.egg ? [[kindOf(i.egg.k), i.egg.c, i.egg.warm || 0]] : [])]),
      kids: this.people.map(a => { const l = a.look; return [...who(a), a.kid, [l.skin, l.hair, l.style, l.eyes, l.outfit, l.c1, l.c2, l.hat]]; }), pets: this.pets.map(b => [...who(b), kindOf(b.kind), b.coat, R(b.g * 100) / 100, b.wear || 0]) };
  }
  static from(d) {
    const S = new Home(); S.build(); S.items = []; S.stars = d.stars; S.gifts = d.gifts; d.rooms.forEach(([f, l], i) => Object.assign(S.rooms[i], { f, l }));
    for (const [id, x, z, r, tint, egg] of d.items) if (BY[id]) S.place(id, x, z, r, { ...(tint ? { tint } : {}), ...(egg ? { egg: { k: KINDS[egg[0]].id, c: egg[1], warm: egg[2], p: egg[2] * 32 } } : {}) }); S.rebuild();
    const needs = (a, l) => WANTS.forEach((n, i) => { a.needs[n] = Math.max(35, l[i]); }); // nobody is miserable after a break
    for (const [x, z, n, kid, l] of d.kids) { const a = S.addKid(kid, x, z); needs(a, n); const [skin, hair, style, eyes, outfit, c1, c2, hat] = l; a.look = { ...a.look, skin, hair, style, eyes, outfit, c1, c2, hat }; }
    for (const [x, z, n, kind, coat, g, wear] of d.pets) { const b = S.addPet(kind, coat, g, x, z); needs(b, n); b.wear = wear; } return S;
  }
}
