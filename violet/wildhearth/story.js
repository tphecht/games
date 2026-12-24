// What happens to the house: new creatures, visitors, weather, adventures, goals, and saving the game.
import { Sim, LOT, MANNERS, clamp } from './sim.js';
import { THINGS, BY, FOODS, FOOD_IDS } from './catalog.js';
import { BEASTS, KIND_IDS } from './beasts-data.js';
import { NAMES, NEIGHBORS, PET_NAMES, TRAITS } from './people-data.js';
import { ADVENTURES, EVENTS, LETTERS, HAVEN, GOALS, WISHES } from './tales.js';

export const HOUSES = ['Wildhearth', 'Thistledown', 'Ravenhollow', 'Emberlea', 'Mossgate', 'Starling House', 'Foxglove End', 'Dragonrest', 'Willowmere', 'The Crooked Chimney', 'Moonfall', 'Bramblewick'];
export const houseName = S => typeof S.name === 'number' ? HOUSES[S.name] : S.name;
const P = Sim.prototype, DRAGONS = KIND_IDS.filter(k => BEASTS[k].dragon && !BEASTS[k].rareKind), MYTHS = KIND_IDS.filter(k => BEASTS[k].myth && !BEASTS[k].rareKind), COMMON = KIND_IDS.filter(k => !BEASTS[k].myth);

// ---------- A new house ----------
P.newHouse = function () {
  const r = (x, z, w, d, f, l) => this.rooms.push({ x, z, w, d, f, l });
  r(3, 3, 5, 5, 2, 0); r(8, 3, 7, 7, 0, 1); r(15, 3, 6, 5, 1, 3); r(15, 8, 3, 3, 3, 5);
  for (const [k, v] of Object.entries({ 'v,8,5': 'a', 'v,8,6': 'a', 'v,15,5': 'd', 'v,15,9': 'd', 'h,11,10': 'd', 'h,5,8': 'd', 'h,5,3': 'w', 'h,9,3': 'w', 'h,13,3': 'w', 'h,17,3': 'w', 'h,19,3': 'w', 'v,3,5': 'w', 'h,9,10': 'w', 'h,13,10': 'w', 'v,21,5': 'w', 'h,3,8': 'w' })) this.gaps[k] = v;
  const p = (id, x, z, q = 0, o) => this.place(id, x, z, q, o);
  p('pantry', 3, 3); p('stove', 4, 3); p('counter', 5, 3); p('sink', 6, 3); p('smalltable', 3, 7, 1); p('fern', 7, 3);
  p('fireplace', 10, 3); p('rug', 10, 4); p('sofa', 10, 6, 2); p('shelf', 13, 3); p('candles', 8, 3); p('eggnest', 12, 3); p('table', 12, 8); p('chair', 12, 7); p('chair', 13, 7); p('chair', 12, 9, 2); p('basket', 8, 8); p('bowl', 9, 8); p('armchair', 8, 4, 1);
  p('bed', 16, 3); p('bed', 19, 3); p('dresser', 18, 3); p('hide', 17, 5); p('candles', 15, 3); p('banner', 20, 6, 3);
  p('privy', 16, 8); p('basin', 17, 8); p('tub', 16, 10, 2);
  p('planter', 3, 12); p('planter', 4, 12); p('planter', 5, 12); p('appletree', 1, 15); p('pond', 18, 14); p('campfire', 7, 15); p('bench', 7, 17, 2); p('lamp', 9, 11); p('lamp', 13, 11); p('bignest', 22, 9); p('rock', 22, 15); p('flowers', 9, 12); p('flowers', 14, 12); p('flowers', 17, 16); p('flowers', 23, 5);
  p('arch', 23, 1); p('board', 14, 16); p('birch', 0, 9); p('pine', 0, 1); p('pine', 26, 7); p('birch', 25, 12); p('pine', 1, 19); p('pine', 5, 0); p('birch', 25, 19); p('hedge', 0, 13); p('hedge', 26, 16);
  this.rebuild();
  this.newHaven(); this.nextGuest = 2; this.nextStray = 2; this.nextEvent = 2;
};
P.addPerson = function (look) { const a = this.person(look); const n = this.people.length % 4; [a.x, a.z] = this.freeSpot(11.5 + [0, 1.1, -1.1, .4][n], 13 + [0, .3, .4, 1.3][n], 0); a.dir = .4; this.people.push(a); this.wishFor(a); for (const b of this.people) if (b !== a) this.rel[`${b.id}-${a.id}`] = 18; return a; };
P.addPet = function (kind, coat, o = {}) {
  if (this.pets.length >= 8) return null;
  const b = this.beast(kind, coat, o); if (o.x === undefined) [b.x, b.z] = this.freeSpot(11.5 + this.range(-1.6, 1.6), 14.6, 0);
  this.pets.push(b); this.met[kind] = Math.max(this.met[kind] || 0, 1); this.count('homes'); for (const a of this.people) this.feel(a, 'baby'); this.hooks.change('who'); this.checkGoals(); return b;
};
P.randomCoat = function (kind) { const c = BEASTS[kind].coats; return this.chance(.09) ? c.length - 1 : Math.floor(this.rnd() * (c.length - 1)); };
P.eggKind = function (sort) { return sort === 'dragon' ? this.pick(DRAGONS) : sort === 'myth' ? this.pick(MYTHS) : sort; };
// Put an egg into an empty nest, or bring a nest along
P.layEgg = function (kind, coat = this.randomCoat(kind)) {
  let nest = this.items.find(i => i.k.id === 'eggnest' && !i.egg);
  if (!nest) { for (let n = 0; n < 200 && !nest; n++) { const x = Math.floor(this.rnd() * LOT.w), z = Math.floor(this.rnd() * LOT.d), inside = this.roomAt(x, z) >= 0; if ((inside || n > 120) && !this.blocked(BY.eggnest, x, z, 0)) nest = this.place('eggnest', x, z, 0); } this.rebuild(); }
  if (!nest) return null;
  nest.egg = { k: kind, c: coat, p: 0, love: 45 }; this.hooks.change('items'); return nest;
};
P.onHatch = function (it) {
  if (this.pets.length >= 8) { it.egg.ready = false; it.egg.p = 96; if (!this.flags.full || this.t - this.flags.full > 600) { this.flags.full = this.t; this.toast('The egg is waiting. There is no room for another creature right now.', 'egg'); } return; }
  const e = it.egg, [x, z] = this.beside(it)[0] || this.middle(it), care = e.care || {}; it.egg = null;
  // How it was looked after shows in what it is like
  const top = Object.keys(care).sort((a, b) => care[b] - care[a])[0], ways = { warmegg: ['cuddly', 'brave'], singegg: ['cheeky', 'cuddly'], readegg: ['clever', 'shy'], turnegg: ['wild', 'greedy'] }[top] || ['wild', 'shy', 'lazy'], m = MANNERS.findIndex(q => q.id === this.pick(ways));
  const b = this.addPet(e.k, e.c, { x, z, g: 0, manner: m }); if (!b) return;
  for (const [id, n] of Object.entries(e.pals || {})) { const a = this.who(+id); if (a) this.like(a, b, 14 + n * 9); }
  this.count('hatched'); this.fx('hatch', b, { big: 1 }); this.sound('crack', b); this.hooks.change('items'); this.checkGoals(); this.hooks.panel('hatch', b);
};
P.onGrow = function (b) { this.met[b.kind] = b.g >= 1 ? 2 : this.met[b.kind]; this.toast(b.g >= 1 ? `${b.name} is grown up${BEASTS[b.kind].fly && BEASTS[b.kind].ride ? '. Big enough to fly with you!' : BEASTS[b.kind].ride ? '. Big enough to ride!' : '!'}` : `${b.name} is growing. Look at those legs!`, 'paw', b); this.hooks.change('who'); this.checkGoals(); };

// ---------- The days ----------
P.onHour = function (h) {
  if (this.weatherUntil && this.t > this.weatherUntil) this.setWeather('clear');
  if (!this.weatherUntil && this.chance(.045)) this.setWeather(this.pick(['rain', 'rain', 'cloud', 'cloud', 'storm', 'snow']), this.range(120, 420));
  for (const it of this.items) if (it.lit && it.k.fire && this.t - (it.litAt || 0) > 200) { it.lit = false; this.hooks.change('light'); }
  if (!this.people.length || this.quiet) return;
  if (h === 10 && this.day >= this.nextGuest && !this.guest) this.visit();
  if (h === 19 && this.guest) this.guest.leaving = true;
  if ((h === 8 || h === 16) && this.day >= this.nextStray && !this.stray && this.pets.length < 8) this.newStray();
  if (this.day >= this.nextEvent && !this.busyEvent && (h === 11 || h === 15 || h === 21)) this.happen(h >= 20);
};
P.onDay = function () {
  this.newHaven(); const n = 30 + this.people.length * 10; this.coins += n; this.hooks.change('coins'); if (!this.quiet) this.toast(`A new day. ${n} coins from the village for looking after the old house.`, 'coin');
  for (const a of this.people) if (this.day - (a.wish?.since || 0) > 2) this.wishFor(a);
  // Two of a kind that are fond of each other
  const nest = this.items.find(i => i.k.id === 'eggnest' && !i.egg);
  if (nest && this.pets.length < 8) for (const a of this.pets) for (const b of this.pets) if (a.id < b.id && a.kind === b.kind && a.g >= 1 && b.g >= 1 && this.bond(a, b) >= 60 && nest && !nest.egg && this.chance(.4)) { this.layEgg(a.kind, this.chance(.2) ? BEASTS[a.kind].coats.length - 1 : this.pick([a, b]).coat); this.count('laid'); this.toast(`There is an egg in the nest! ${a.name} and ${b.name} look very pleased.`, 'egg', a); }
  this.hooks.change('day');
};
P.setWeather = function (w, mins) { this.weather = w; this.weatherUntil = w === 'clear' ? 0 : this.t + (mins || 240); this.hooks.change('weather'); };
P.newHaven = function () {
  const mk = myth => { const kind = this.pick(myth ? MYTHS : COMMON); return { kind, coat: this.randomCoat(kind), manner: Math.floor(this.rnd() * MANNERS.length), g: this.pick([0, .15, .35, .6, 1]), name: this.pick(PET_NAMES), why: this.pick(HAVEN[myth ? 'myth' : 'common']) }; };
  const egg = k => ({ kind: k, coat: this.randomCoat(k) });
  this.haven = { pets: [mk(), mk(), mk(this.chance(.4)), mk(true)], eggs: [egg(this.pick(DRAGONS)), egg(this.pick(MYTHS)), egg(this.chance(.12) ? 'night' : this.pick(KIND_IDS.filter(k => !BEASTS[k].rareKind)))] };
};
export const adoptPrice = p => Math.round(BEASTS[p.kind].price * (p.g >= 1 ? .45 : .6) / 5) * 5;
export const eggPrice = e => Math.round(BEASTS[e.kind].price * .6 / 5) * 5;
P.adopt = function (i) { const p = this.haven.pets[i]; if (!p || p.gone) return 'Already gone.'; if (this.pets.length >= 8) return 'Your house is full. Eight creatures is a lot.'; if (!this.pay(adoptPrice(p))) return 'Not enough coins.'; p.gone = 1; const b = this.addPet(p.kind, p.coat, { g: p.g, manner: p.manner, name: this.pets.some(q => q.name === p.name) ? this.petName() : p.name }); b.needs.love = 30; this.count('adopted'); this.fx('hearts', b, { big: 1 }); return b; };
P.buyEgg = function (i) { const e = this.haven.eggs[i]; if (!e || e.gone) return 'Already gone.'; if (this.items.filter(q => q.egg).length >= 3) return 'Three eggs at a time are enough.'; if (!this.pay(eggPrice(e))) return 'Not enough coins.'; e.gone = 1; const n = this.layEgg(e.kind, e.coat); return n || 'There is no room for a nest.'; };

// ---------- Strays ----------
P.newStray = function (sort) {
  const kind = sort === 'dragon' ? this.pick(DRAGONS) : sort === 'any' ? this.pick(KIND_IDS.filter(k => !BEASTS[k].rareKind)) : this.chance(.45) ? this.pick(MYTHS) : this.pick(COMMON);
  const b = this.beast(kind, this.randomCoat(kind), { stray: true, trust: 0, g: this.pick([.1, .3, .5]), manner: 1, days: 0 }); [b.x, b.z] = this.strayHome(); b.homeX = b.x; b.homeZ = b.z; b.since = this.day; this.stray = b; this.hooks.change('who'); this.hooks.panel('stray', b);
};
P.strayHome = function () { for (let i = 0; i < 80; i++) { const [x, z] = this.pick([[25.5, 14.5], [24.5, 17.5], [2.5, 18.5], [1.5, 11.5], [25.5, 4.5], [22.5, 18.5]]), p = [x + this.range(-1.4, 1.4), z + this.range(-1.4, 1.4)]; if (this.walkable(Math.floor(p[0]), Math.floor(p[1])) && this.roomAt(...p) < 0) return p; } return [25.5, 14.5]; };
P.strayLives = function (b, d) {
  if (b.task) return; const near = this.people.filter(a => Math.hypot(a.x - b.x, a.z - b.z) < 3.2 && a.pose === 'run');
  if (near.length && b.trust < 60 && !b.fled) { b.trust = Math.max(0, b.trust - 2); b.fled = true; this.bubble(b, 'scared'); }
  if (b.fled) { b.fled = false; const [x, z] = this.strayHome(); b.homeX = x; b.homeZ = z; this.start(b, 'dash', { x, z }); return; }
  b.pose = b.trust < 30 ? 'shy' : b.trust < 65 ? 'sit' : 'lie';
  if (this.chance(d * .008)) this.start(b, 'amble', null);
  if (this.day - b.since > 4 && b.trust < 40) { this.stray = null; this.nextStray = this.day + 1; this.toast('The shy visitor has moved on. Maybe it will be back.', 'paw'); this.hooks.change('who'); }
};
P.strayTrusts = function (b, a) { this.hooks.panel('trust', b, a); };
P.keepStray = function (b, yes) {
  if (this.stray !== b) return; this.stray = null; this.nextStray = this.day + 2 + Math.floor(this.rnd() * 2);
  if (!yes) { this.toast('It understands. The Haven has found it a good home.', 'heart'); this.hooks.change('who'); return; }
  if (b.task) this.stop(b); delete b.stray; b.needs = { food: 45, rest: 70, fun: 50, love: 60, clean: 40 }; b.manner = Math.floor(this.rnd() * MANNERS.length); this.pets.push(b); this.met[b.kind] = Math.max(this.met[b.kind] || 0, 1); this.count('befriended'); this.count('homes'); for (const a of this.people) this.feel(a, 'baby'); this.feel(b, 'trust'); this.fx('hearts', b, { big: 1 }); this.hooks.change('who'); this.checkGoals();
};

// ---------- Visitors ----------
P.visit = function () {
  const free = NEIGHBORS.map((n, i) => i).filter(i => !this.people.some(p => p.look.n === i)); if (!free.length) return; const i = this.lastGuest !== undefined && this.chance(.35) && free.includes(this.lastGuest) ? this.lastGuest : this.pick(free); this.lastGuest = i;
  const g = this.person({ ...NEIGHBORS[i], n: i }, { id: 900 + i, visitor: true, x: 11.5, z: 20.4, dir: Math.PI }); this.ids--; g.needs = { food: 60, rest: 95, fun: 50, pals: 25, clean: 90, loo: 85 }; this.guest = g; this.nextGuest = this.day + 1 + Math.floor(this.rnd() * 2); this.start(g, 'arrive', null); this.toast(`${g.name} has come to visit.`, 'hand', g); this.hooks.change('who');
};
P.moveIn = function (b) {
  if (this.guest !== b || this.people.length >= 6) return; if (b.task) this.stop(b); this.guest = null; const old = b.id; b.id = this.ids++; delete b.visitor; delete b.leaving; b.skills = b.skills || {}; this.people.push(b);
  for (const k of Object.keys(this.rel)) { const [x, y] = k.split('-').map(Number); if (x === old || y === old) { const o = x === old ? y : x; if (o !== b.id) this.rel[o < b.id ? `${o}-${b.id}` : `${b.id}-${o}`] = this.rel[k]; delete this.rel[k]; } }
  this.wishFor(b); this.count('movedin'); this.toast(`${b.name} has moved in!`, 'house', b); this.hooks.change('who');
};
P.moveOut = function (a) { if (a.type === 'p' && this.people.length < 2) return; if (a.task) this.stop(a); this.people = this.people.filter(p => p !== a); this.pets = this.pets.filter(p => p !== a); for (const k of Object.keys(this.rel)) if (k.split('-').map(Number).includes(a.id)) delete this.rel[k]; for (const p of this.all) if (p.task?.target === a) this.stop(p); this.hooks.change('who'); };

// ---------- Things that happen ----------
P.reward = function (o, a, b) {
  const got = []; if (!o) return got; const list = a ? [a] : this.people;
  if (o.coins) { this.earn(o.coins); got.push(['coin', `${o.coins} coins`]); }
  for (const [f, n] of Object.entries(o.food || {})) { this.add(f, n); got.push([FOODS[f].icon, `${n} ${n > 1 ? FOODS[f].name.toLowerCase() : FOODS[f].name.toLowerCase().replace(/ies$/, 'y').replace(/s$/, '')}`]); }
  if (o.seed && !this.seen.moonberry) { this.seen.moonberry = 1; got.push(['moonberry', 'Moonberry seeds: you can plant them now']); }
  if (o.egg) { const n = this.items.filter(i => i.egg).length < 3 && this.layEgg(this.eggKind(o.egg)); if (n) got.push(['egg', 'An egg! It is in a nest at home']); else { this.earn(120); got.push(['coin', 'No nest was free, so the Haven took the egg and gave you 120 coins']); } }
  if (o.stray && !this.stray && this.pets.length < 8) { this.newStray(o.stray); got.push(['paw', 'Somebody followed you home']); }
  if (o.feel) for (const p of list) this.feel(p, o.feel); if (o.feelAll) for (const p of this.household) this.feel(p, o.feelAll);
  if (o.xp && a) { this.learn(a, o.xp[0], o.xp[1]); got.push(['star', `Better at ${{ beast: 'beastkeeping', mind: 'wisdom', craft: 'crafting', garden: 'gardening', music: 'music', brave: 'adventuring' }[o.xp[0]]}`]); }
  if (o.xpAll) for (const p of this.people) this.learn(p, ...o.xpAll); if (o.bond && a && b) { this.like(a, b, o.bond); got.push(['heart', 'You two are closer now']); } if (o.bondAll) for (const p of this.people) for (const q of this.pets) this.like(p, q, o.bondAll);
  if (o.grow && b) { b.g = Math.min(1, b.g + o.grow); got.push(['paw', 'It grew a little']); } if (o.garden) for (const i of this.items) if (i.crop) i.crop.g = Math.min(100, i.crop.g + o.garden); if (o.clean) { this.items = this.items.filter(i => !i.k.mess); this.hooks.change('items'); }
  if (o.weather) this.setWeather(o.weather, 300); if (o.sellAll) { let n = 0; for (const f of FOOD_IDS) if (FOODS[f].crop) { n += this.stock[f] * FOODS[f].sell * o.sellAll; this.stock[f] = 0; } if (n) { this.earn(n); got.push(['coin', `${n} coins`]); } this.hooks.change('stock'); }
  if (o.gain) { const k = this.pick(o.gain), q = this.addPet(k, this.randomCoat(k), { g: 1 }); if (q) { this.count('adopted'); got.push(['paw', `${q.name} lives with you now`]); } }
  this.hooks.change('items'); return got;
};
// Which help the two of them bring to a choice
P.helps = function (h, a, b) {
  if (!h) return 0; const B = b && BEASTS[b.kind];
  if (h.trait) return this.is(a, h.trait) ? .35 : 0; if (h.skill) return this.level(a, h.skill) * .07; if (!B) return 0; if (h.talent) return B.talent === h.talent ? .6 : 0; if (h.fly) return B.fly && b.g >= .5 ? .92 : 0; if (h.small) return this.small(b) ? .2 : 0; return 0;
};
P.adventure = function (a, b) {
  const last = this.flags.adv || [], list = ADVENTURES.map((x, i) => i).filter(i => !last.includes(i)), i = this.pick(list); this.flags.adv = [i, ...last].slice(0, 7); const ad = ADVENTURES[i];
  a.away = { until: 1e12 }; a.hidden = true; if (b) { b.away = { until: 1e12 }; if (b.task) { b.task = null; } }
  const picks = ad.picks.map((p, n) => ({ n, t: p.t, no: p.beast && !b ? 'Only with a creature' : p.cost && !this.endless && this.coins < p.cost ? 'Not enough coins' : '', note: [p.cost && `${p.cost} coins`, this.helps(p.help, a, b) > .15 && 'Good chance'].filter(Boolean).join(', ') }));
  this.hooks.popup({ kind: 'adventure', title: ad.title, place: ad.place, text: ad.text, picks, who: [a, b].filter(Boolean) }, n => {
    const p = ad.picks[n]; if (p.cost) this.pay(p.cost); const ok = this.chance(clamp(p.odds + this.helps(p.help, a, b), 0, 1)), res = ok ? p.win : p.lose; this.count('quests'); this.learn(a, 'brave', ok ? 20 : 12);
    const got = this.reward(res, a, b); if (!res.feel) this.feel(a, 'quest'); if (b) { this.like(a, b, 5); this.feel(b, 'quest'); } const back = this.t + this.range(70, 130); a.away.until = back; if (b) b.away = { until: back + 1 };
    this.checkGoals(); return { text: res.text, got, ok };
  });
};
P.comeBack = function (a) { a.away = null; a.hidden = false; const g = this.items.find(i => i.k.id === 'arch'); if (g) { const [x, z] = this.toWorld(g, 1, 1.4); [a.x, a.z] = this.walkable(Math.floor(x), Math.floor(z)) ? [x + this.range(-.4, .4), z] : this.freeSpot(x, z); } a.dir = 0; this.settle(a); for (const n of ['rest', 'food']) a.needs[n] = Math.max(12, a.needs[n] - 14); a.needs.clean = Math.max(10, a.needs.clean - 22); this.give(a, 'fun', 40); a.wait = 2; if (g) this.fx('portal', g); this.toast(`${a.name} is back.`, 'gate', a); };
P.happen = function (late) {
  const seen = this.flags.ev || [], ok = EVENTS.filter(e => !seen.includes(e.id) && !!e.night === !!late && (!e.pets || this.pets.length)); if (!ok.length) { this.flags.ev = seen.slice(0, 3); return; }
  const e = this.pick(ok); this.flags.ev = [e.id, ...seen].slice(0, 8); this.nextEvent = this.day + 1 + Math.floor(this.rnd() * 2); if (e.weather) this.setWeather(e.weather, 600); this.busyEvent = true;
  this.hooks.popup({ kind: 'event', title: e.title, icon: e.icon, text: e.text, picks: e.picks.map((p, n) => ({ n, t: p.t, no: p.cost && !this.endless && this.coins < p.cost ? 'Not enough coins' : p.if === 'room' && this.pets.length >= 8 ? 'Your house is full' : '', note: p.cost ? `${p.cost} coins` : '' })) }, n => {
    this.busyEvent = false; const p = e.picks[n]; if (p.cost) this.pay(p.cost); let r = p.roll ? this.pick(p.roll) : p, ok2 = true;
    if (p.odds) ok2 = this.chance(p.odds + Math.max(0, ...this.people.map(a => this.level(a, p.skill))) * .06);
    if (p.test) { const best = this.pets.map(b => p.test === 'bond' ? Math.max(0, ...this.people.map(a => this.bond(a, b))) : p.test === 'trick' ? Math.max(0, ...Object.values(b.tricks)) : b.wear ? 80 : 20); ok2 = this.chance(Math.max(...best) / 100 + .1); }
    if (!ok2) return { text: p.lose, got: [], ok: false }; const got = this.reward(r); this.checkGoals(); return { text: r.text, got, ok: true };
  });
};
P.letter = function (b) { const i = Math.floor(this.rnd() * LETTERS.length), coin = this.chance(.4) ? 15 + Math.floor(this.rnd() * 20) : 0; if (coin) this.earn(coin); else if (this.chance(.25)) { this.seen.moonberry = 1; this.add('moonberry', 1); } this.hooks.popup({ kind: 'letter', title: 'Night Post', icon: 'feather', text: LETTERS[i], picks: [{ n: 0, t: 'Keep the letter' }], who: [b] }, () => null); };

// ---------- Goals and wishes ----------
P.goalNow = function (g) { const c = g.count; if (c[0] !== '=') return this.tally[c] || 0; const kinds = Object.keys(this.met); return { '=pets': this.pets.length, '=dragons': kinds.filter(k => BEASTS[k].dragon).length, '=kinds': kinds.length, '=night': this.met.night ? 1 : 0 }[c]; };
P.checkGoals = function () { for (const g of GOALS) if (!this.goals[g.id] && this.goalNow(g) >= g.n) { this.goals[g.id] = 1; this.coins += g.coins; this.hooks.change('coins'); this.hooks.change('goals', g); } };
P.onCount = function (w) { if (!this.checking && !w.startsWith('act:') && w !== 'earned') { this.checking = true; this.checkGoals(); this.checking = false; } };
P.nextGoal = function () { return GOALS.find(g => !this.goals[g.id]); };
P.wishFor = function (a) {
  const has = id => this.items.some(i => i.k.id === id), able = { flier: () => this.pets.some(p => BEASTS[p.kind].fly && BEASTS[p.kind].ride && p.g >= 1), rider: () => this.pets.some(p => BEASTS[p.kind].ride && p.g >= 1), two: () => this.people.length > 1 };
  const list = WISHES.map((w, i) => i).filter(i => i !== a.wish?.i && (!WISHES[i].need || WISHES[i].need.some(has)) && (!WISHES[i].if || able[WISHES[i].if]()) && (this.pets.length || !['paw', 'ball', 'whistle'].includes(WISHES[i].icon))); a.wish = { i: this.pick(list), since: this.day };
};
P.onDone = function (a, t) { if (a.type !== 'p' || !a.wish || a.visitor) return; const w = WISHES[a.wish.i]; if (w.on.includes(t.act)) { this.feel(a, 'wish'); this.earn(20, a); this.fx('sparkle', a, { big: 1 }); this.sound('good', a); this.count('wishes'); this.toast(`${a.name} got to ${w.w}, just as they wished. 20 coins!`, 'star', a); this.wishFor(a); } };

// ---------- Saving ----------
// The online store takes 20,000 characters, so numbers are rounded and lists are used in place of names.
const R = n => Math.round(n), R2 = n => Math.round(n * 100) / 100;
P.pack = function () {
  const who = a => [a.id, R2(a.x), R2(a.z), Object.values(a.needs).map(R), a.feels.map(f => [f[0], R(f[1])]), a.name];
  return {
    v: 1, t: R(this.t), day: this.day, min: R(this.min), coins: R(this.coins), endless: +this.endless, free: +this.will, w: [this.weather, R(this.weatherUntil || 0)], name: this.name, ids: this.ids, rooms: this.rooms.map(r => [r.x, r.z, r.w, r.d, r.f, r.l]), gaps: this.gaps,
    items: this.items.map(i => { const x = {}; for (const k of ['crop', 'egg', 'meal', 'full', 'pickedOn', 'art', 'tint']) if (i[k]) x[k] = i[k]; if (x.crop) x.crop = { ...x.crop, g: R(x.crop.g), w: R(x.crop.w) }; if (x.egg) x.egg = { ...x.egg, p: R(x.egg.p), love: R(x.egg.love) }; const b = [i.k.mess ? 'm' + i.mess : i.k.i, i.x, i.z, i.r]; if (Object.keys(x).length) b.push(x); return b; }),
    people: this.people.map(a => [...who(a), a.look, a.traits, Object.fromEntries(Object.entries(a.skills).map(([k, v]) => [k, R(v)])), a.wish]),
    pets: this.pets.map(b => [...who(b), KIND_IDS.indexOf(b.kind), b.coat, Math.round(b.g * 1000) / 1000, b.manner, Object.fromEntries(Object.entries(b.tricks).map(([k, v]) => [k, R(v)])), R(b.gift), b.wear, b.ill ? 1 : 0, b.knows, R2(b.age || 0)]),
    stray: this.stray && [...who(this.stray), KIND_IDS.indexOf(this.stray.kind), this.stray.coat, this.stray.g, R(this.stray.trust), this.stray.since],
    rel: Object.fromEntries(Object.entries(this.rel).filter(([, v]) => Math.abs(v) >= 1).map(([k, v]) => [k, R(v)])), stock: this.stock, potions: this.potions, art: this.art, tally: Object.fromEntries(Object.entries(this.tally).filter(([k]) => !k.startsWith('act:'))), goals: Object.keys(this.goals), seen: this.seen, met: this.met, haven: this.haven, flags: this.flags, next: [this.nextGuest, this.nextStray, this.nextEvent, this.lastGuest],
  };
};
export function unpack(s) {
  const S = new Sim({ t: s.t, day: s.day, min: s.min, coins: s.coins, endless: !!s.endless, will: s.free !== 0, weather: s.w[0], weatherUntil: s.w[1], name: s.name, rooms: s.rooms.map(([x, z, w, d, f, l]) => ({ x, z, w, d, f, l })), gaps: s.gaps, rel: s.rel, stock: { ...Object.fromEntries(FOOD_IDS.map(f => [f, 0])), ...s.stock }, potions: s.potions, art: s.art, tally: s.tally, goals: Object.fromEntries(s.goals.map(g => [g, 1])), seen: s.seen, met: s.met, haven: s.haven, flags: s.flags || {} });
  for (const [k, x, z, r, o] of s.items) if (typeof k === 'string') { S.rebuild(); S.mess(k.slice(1), x, z); } else if (THINGS[k]) S.place(THINGS[k].id, x, z, r, o);
  S.ids = Math.max(s.ids, S.ids); S.rebuild();
  const base = (a, [id, x, z, needs, feels, name]) => { a.id = id; a.x = x; a.z = z; Object.keys(a.needs).forEach((n, i) => { if (needs[i] !== undefined) a.needs[n] = needs[i]; }); a.feels = feels; a.name = name; if (!S.walkable(Math.floor(x), Math.floor(z))) [a.x, a.z] = S.freeSpot(x, z, 0); return a; };
  for (const p of s.people) { const a = base(S.person(p[6]), p); a.traits = p[7]; a.skills = p[8]; a.wish = p[9]; S.people.push(a); }
  for (const p of s.pets) S.pets.push(Object.assign(base(S.beast(KIND_IDS[p[6]], p[7]), p), { g: p[8], manner: p[9], tricks: p[10], gift: p[11], wear: p[12], ill: !!p[13], knows: p[14], age: p[15] }));
  if (s.stray) { const p = s.stray, b = base(S.beast(KIND_IDS[p[6]], p[7]), p); Object.assign(b, { g: p[8], trust: p[9], since: p[10], stray: true, manner: 1 }); S.stray = b; }
  S.ids = Math.max(s.ids, S.ids); [S.nextGuest, S.nextStray, S.nextEvent, S.lastGuest] = s.next; if (S.lastGuest === null) S.lastGuest = undefined; return S;
}
