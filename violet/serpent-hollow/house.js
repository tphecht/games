// The rules of Serpent Hollow: days, cages, care, breeding, eggs, new homes, money. Runs without a browser (see check.mjs).
import { SPECIES, FOODS, foodFor, SNAKE_NAMES, KIN, ORDER } from './species.js';
import { child, stranger, birthK, seen, shows, nameOf, lookKey, worth, pick, carries, lociOf, known, allelesOf } from './gene.js';
import { DECOR, GROUNDS, MAXDECOR, WALLS, RUGS, BANNERS, HALLPLANTS } from './decor.js';
import { PLOTS, CAGES, KINDS, fits } from './places.js';
import { GOALS, LETTERS, makeAsk, meets } from './goals.js';
const { min, max, round, random, floor, abs } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), any = pick;
export const LEVELS = [0, 20, 48, 85, 135, 200, 280, 375, 490, 620, 770, 950, 1200, 1500, 1900];
export const TUBS = 16, CLUTCHES = 4, WAKE = 7, NIGHT = 21, TIMES = { court: 8, carry: 34, hatch: 56, young: 1.6, grown: 4.2, rest: 3 };
export const STAGES = ['Hatchling', 'Young', 'Grown'];

export class House {
  constructor(save) { this.hooks = {}; this.level = 1; if (save) this.load(save); else this.fresh(); this.level = this.levelAt(this.hearts); }
  fresh() {
    Object.assign(this, { day: 1, hour: 8, coins: 90, hearts: 0, next: 1, snakes: [], plots: PLOTS.map(() => null), clutches: [], food: { small: 6, mouse: 8, rat: 0, fish: 0, berry: 0 }, learnt: {}, found: { corn: ['classic', 'amel'] }, goals: {}, asks: [], offers: [], letters: [0], look: { wall: 0, rug: 0, banner: 0, plant: 0 }, owned: { wall: [0], rug: [0], banner: [0], plant: [0] }, skins: [], gone: [], shards: 0, moon: 0, stats: {}, read: {}, asked: 0, plate: '' });
    const a = this.add({ ...stranger('corn', { hides: ['amel', 'anery'], q: [5, 5, 4, 6] }), sex: 'f', name: 'Juniper' }, { age: 9 }), b = this.add({ ...stranger('corn', { shows: ['amel'], hides: ['anery'], q: [6, 5, 5, 6] }), sex: 'm', name: 'Copper' }, { age: 9 });
    this.build(0, 'wide', true); this.build(1, 'wide', true); this.move(a, 0); this.move(b, 1); a.food = .35; b.food = .3; a.trust = 46; b.trust = 40;
    const A = this.plots[0], B = this.plots[1]; A.decor = [{ t: 0, x: -.3, z: -.12, r: 1, s: 1 }, { t: this.item('bowl'), x: .33, z: .2, r: 0, s: 1 }]; B.decor = [{ t: 1, x: .3, z: -.1, r: 0, s: 1 }, { t: this.item('bowl'), x: -.34, z: .22, r: 0, s: 1 }]; A.water = .2; B.water = .5; B.mess = [[.05, .2], [-.12, -.2]]; A.dirt = .6; B.ground = 0; B.back = 1; A.damp = B.damp = 42; A.temp = 86; B.temp = 80; this.morning();
  }
  item(id) { return DECOR.findIndex(d => d.id === id); }
  say(t, i, o) { this.hooks.say?.(t, i, o); } change(k, v) { this.dirty = true; this.hooks.change?.(k, v); } sound(n) { this.hooks.sound?.(n); }
  count(k, n = 1) { this.stats[k] = (this.stats[k] || 0) + n; this.checkSoon = true; }
  get time() { return this.day * 24 + this.hour; }
  // ---------- Snakes ----------
  by(id) { return this.snakes.find(s => s.id === id); }
  add(c, o = {}) { const s = { id: this.next++, name: '', food: .7, trust: 25, health: 90, shed: random() * 60, stuck: 0, ill: 0, rest: 0, at: 't', age: 0, gen: 0, ...c, ...o }; s.k = seen(s.sp, s.g, s.k); if (!s.name) s.name = this.newName(); this.snakes.push(s); return s; }
  newName() { const used = new Set(this.snakes.map(s => s.name)); return any(SNAKE_NAMES.filter(n => !used.has(n))) || 'Noodle'; }
  stage(s) { return s.age < TIMES.young ? 0 : s.age < TIMES.grown ? 1 : 2; }
  size(s) { return clamp(.36 + .64 * (s.age / TIMES.grown) ** .8, .36, 1); }
  title(s) { return nameOf(s.sp, s.g, s.q); }
  in(plot) { return this.snakes.filter(s => s.at === plot || s.visit === plot); }
  // Who is really lying in that cage now: a father on a visit is not at home, though the cage stays his
  here(plot) { return this.snakes.filter(s => (s.visit ?? s.at) === plot); }
  get tubs() { return this.snakes.filter(s => s.at === 't'); }
  get carried() { return this.snakes.find(s => s.at === 'c') || null; }
  get carriedEggs() { return this.clutches.find(c => c.at === 'c') || null; }
  // Why this snake cannot live in that cage, or ''
  misfit(s, plot) { const C = this.plots[plot]; if (!C) return 'There is no cage here.'; const S = SPECIES[s.sp], others = this.in(plot).filter(o => o !== s); if (others.length && !(s.sp === 'garter' && others.every(o => o.sp === 'garter') && others.length < 3)) return s.sp === 'garter' ? 'This cage is taken. Garter snakes can share, but only with each other.' : `Someone already lives here, and ${s.sp === 'star' ? 'Moonborn' : S.name.toLowerCase() + 's'} live alone.`; if (S.real && PLOTS[plot].room === 'moon') return 'The Moon Garden is only for Moonborn.'; return ''; }
  move(s, plot) { const old = s.at; s.at = plot; if (typeof plot === 'number') s.food = min(s.food, 1); this.change('home', { s, old }); return true; }
  lift(s) { if (this.carried || this.carriedEggs) { this.say('Your hands are full.', 'no'); return false; } if (s.court || s.visit !== undefined) { this.say('Not now. These two are together.', 'heart'); return false; } s.was = s.at; this.move(s, 'c'); return true; }
  putBack() { const s = this.carried; if (s) this.move(s, typeof s.was === 'number' && !this.misfit(s, s.was) ? s.was : 't'); const c = this.carriedEggs; if (c) { c.at = c.was; this.change('eggs'); } }
  // ---------- Cages ----------
  cagePrice(kind) { const n = this.plots.filter(Boolean).length; return round(CAGES[kind].price * (1 + max(0, n - 3) * .06) / 5) * 5; }
  build(plot, kind, free) { const p = free ? 0 : this.cagePrice(kind); if (this.plots[plot] || !this.pay(p)) return false; this.plots[plot] = { kind, decor: [], ground: kind === 'moon' ? 4 : 0, back: 0, light: 0, frame: kind === 'moon' ? 6 : 0, temp: 86, damp: 45, water: 0, mess: [], dirt: 0, skin: 0, sign: '' }; this.count('cages'); this.change('cage', plot); this.sound('build'); return true; }
  scrap(plot) { const C = this.plots[plot]; if (!C || this.in(plot).length || this.clutches.some(c => c.at === plot)) return false; let back = round(CAGES[C.kind].price * .5); for (const d of C.decor) back += DECOR[d.t].price; this.coins += back; this.plots[plot] = null; this.change('cage', plot); return true; }
  open(d) { return (d.level || 1) <= this.level && (!d.myth || this.moon); }
  place(plot, t, x, z, r = 0, s = 1) { const C = this.plots[plot], d = DECOR[t]; if (C.decor.length >= MAXDECOR || !this.pay(d.price)) return null; const o = { t, x: clamp(x, -.5, .5), z: clamp(z, -.5, .5), r, s }; C.decor.push(o); if (d.does.includes('water')) C.water = max(C.water, .02); this.count('placed'); this.change('decor', plot); return o; }
  unplace(plot, o) { const C = this.plots[plot], i = C.decor.indexOf(o); if (i < 0) return; C.decor.splice(i, 1); this.coins += DECOR[o.t].price; this.change('decor', plot); }
  has(C, what) { return C.decor.filter(d => DECOR[d.t].does.includes(what)); }
  baseDamp(C) { return min(96, GROUNDS[C.ground].damp + min(10, this.has(C, 'plant').length * 2) + min(16, this.has(C, 'wet').length * 6)); }
  // How well a snake lives here: a list of parts, each 0 to 1, with words
  comfort(plot, s) {
    const C = this.plots[plot], S = SPECIES[s.sp]; if (!C) return { total: 0, parts: [] }; const parts = [], add = (id, icon, w, v, good, bad) => parts.push({ id, icon, w, v: clamp(v), text: v > .8 ? good : bad });
    const [h0, h1] = S.heat, off = max(h0 - C.temp, C.temp - h1, 0); add('heat', 'heat', 18, 1 - off / 9, `The warm side is just right at ${C.temp}°F.`, C.temp < h0 ? `Too cool. The warm side should be ${h0} to ${h1}°F.` : `Too hot. The warm side should be ${h0} to ${h1}°F.`);
    const [d0, d1] = S.damp, o2 = max(d0 - C.damp, C.damp - d1, 0); add('damp', 'damp', 14, 1 - o2 / 26, `The air is right: ${round(C.damp)}% damp.`, C.damp < d0 ? `Too dry at ${round(C.damp)}%. It should be ${d0} to ${d1}%. Mist it, or use damper ground and plants.` : `Too damp at ${round(C.damp)}%. It should be ${d0} to ${d1}%. Try drier ground.`);
    const hides = this.has(C, 'hide'), warm = hides.some(d => d.x < 0), cool = hides.some(d => d.x >= 0); add('hide', 'hide', 16, warm && cool ? 1 : hides.length ? .55 : 0, 'There is a hiding place on both sides.', hides.length ? `It can hide only on the ${warm ? 'warm' : 'cool'} side. Add one on the ${warm ? 'right, the cool side' : 'left, the warm side'}.` : 'There is nowhere to hide.');
    const bowl = this.has(C, 'water').length; add('water', 'water', 14, !bowl ? 0 : C.water > .18 ? 1 : C.water > .02 ? .5 : 0, 'There is fresh water.', bowl ? 'The water needs to be filled.' : 'There is no water bowl.');
    add('clean', 'clean', 12, 1 - C.mess.length * .3 - C.dirt * .35, 'Clean and tidy.', C.mess.length ? 'It needs cleaning.' : 'The glass is dirty.');
    add('room', 'room', 10, this.stage(s) < 2 && C.kind !== 'moon' ? 1 : fits(C.kind, S.grown) ? 1 : .3, 'Enough room to stretch out.', `A grown ${S.name} needs a bigger home: ${{ wide: 'a wide cage', tall: 'a tall or grand cage', grand: 'a grand cage', moon: 'a moon cage or a wide one' }[S.grown]}.`);
    const L = S.likes, want = L.includes('dig') ? [GROUNDS[C.ground].dig, 'The ground is good for digging.', 'It loves to dig. Give it loose ground.'] : L.includes('perch') ? [this.has(C, 'perch').length, 'It has a perch to drape itself over.', 'It lives in trees. It needs a forked branch or a perch.'] : L.includes('friends') ? [this.in(plot).length > 1, 'It has company.', 'Garter snakes like company. Up to three can share a cage.'] : L.includes('glow') ? [this.has(C, 'glow').length, 'Something glows here, as it should for a Moonborn.', 'A Moonborn wants something that glows.'] : L.includes('climb') ? [this.has(C, 'climb').length, 'It has something to climb.', 'It likes to climb. Add a branch.'] : [this.has(C, 'hide').length > 1 || this.has(C, 'look').length, 'It has something to explore.', 'It would like something new to explore, like a stone or driftwood.'];
    add('wish', 'wish', 10, want[0] ? 1 : .1, want[1], want[2]); const kinds = new Set(C.decor.map(d => d.t)).size; add('explore', 'explore', 6, kinds / 6, 'Lots to explore.', 'A few more different things would make it more interesting.');
    return { total: round(parts.reduce((n, p) => n + p.v * p.w, 0)), parts };
  }
  hungry(s) { return s.food < .5; }
  mood(s) { if (s.ill) return 'Poorly'; if (s.stuck) return 'Itchy: old skin is stuck'; if (this.blue(s)) return 'About to shed'; if (s.food < .2) return 'Very hungry'; if (this.hungry(s)) return 'Hungry'; const c = typeof s.at === 'number' ? this.comfort(s.at, s).total : 70; return c > 85 ? 'Very content' : c > 65 ? 'Content' : c > 45 ? 'Restless' : 'Unhappy'; }
  blue(s) { return s.shed > this.cycle(s) - 16; } cycle(s) { return this.stage(s) < 2 ? 60 : 108; }
  // What a cage needs now, the most pressing first: [{ act, name, icon }]
  needs(plot) {
    const C = this.plots[plot], n = []; if (!C) return n; const L = this.in(plot), eggs = this.clutches.find(c => c.at === plot); if (eggs) n.push({ act: 'eggs', name: SPECIES[eggs.sp].eggs ? 'Collect the eggs' : 'Meet the babies', icon: 'egg' }); for (const s of L) if (s.visit === undefined && this.hungry(s) && !s.court) n.push({ act: 'feed', name: `Feed ${s.name}`, icon: 'feed', s }); if (L.length && this.has(C, 'water').length && C.water < .3) n.push({ act: 'water', name: 'Fill the water', icon: 'water' }); if (C.mess.length) n.push({ act: 'scoop', name: 'Clean up', icon: 'scoop' }); if (C.skin) n.push({ act: 'skin', name: 'Take the old skin', icon: 'skin' }); for (const s of L) if (s.stuck) n.push({ act: 'soak', name: `Help ${s.name} shed`, icon: 'skin', s }); for (const s of L) if (s.ill) n.push({ act: 'heal', name: `Look after ${s.name}`, icon: 'heal', s }); if (C.dirt > .55) n.push({ act: 'wipe', name: 'Wipe the glass', icon: 'wipe' }); if (L.length && L.some(s => C.damp < SPECIES[s.sp].damp[0] - 2)) n.push({ act: 'mist', name: 'Mist the cage', icon: 'mist' }); return n;
  }
  // ---------- Care ----------
  pay(n) { if (this.coins < n) { this.say(`That costs ${n} coins, and you have ${this.coins}.`, 'coin'); this.sound('no'); return false; } this.coins -= n; return true; }
  love(s, n) { s.trust = clamp(s.trust + n, 0, 100); }
  // Feeding. Returns 'eaten', or why not: 'none', 'wrong', 'big', 'small', 'full', 'blue'
  feed(s, f) {
    const right = foodFor(s.sp, this.stage(s)); if (s.food > .75) return 'full'; if (this.blue(s) && random() < .5 && s.food > .3) return 'blue'; if (!this.food[f]) return 'none'; if (FOODS[f].kind !== FOODS[right].kind) return 'wrong'; if (f !== right) return FOODS[f].size > FOODS[right].size ? 'big' : 'small';
    this.food[f]--; s.food = 1; s.fed = this.time; this.love(s, 3); this.learnt[s.sp + this.stage(s)] = 1; this.count('fed'); this.change('fed', s); return 'eaten';
  }
  usual(s) { return this.learnt[s.sp + this.stage(s)] ? foodFor(s.sp, this.stage(s)) : null; }
  buyFood(f, n = 5) { if (!this.pay(FOODS[f].price * n)) return false; this.food[f] += n; this.sound('coin'); this.change('stock'); return true; }
  water(plot) { const C = this.plots[plot]; if (!this.has(C, 'water').length) return false; C.water = 1; this.count('watered'); this.change('care', plot); return true; }
  scoop(plot, i = 0) { const C = this.plots[plot]; if (!C.mess.length) return false; C.mess.splice(i, 1); this.count('cleaned'); this.change('care', plot); return true; }
  wipe(plot) { this.plots[plot].dirt = 0; this.count('wiped'); this.change('care', plot); }
  mist(plot) { const C = this.plots[plot]; C.damp = min(100, C.damp + 24); this.count('misted'); this.change('care', plot); }
  soak(s) { s.stuck = 0; this.love(s, 6); this.count('soaked'); this.change('look', s); this.say(`${s.name} is free of the old skin. In damp air it comes off by itself.`, 'skin'); }
  heal(s) { if (!this.pay(6)) return false; s.ill = 0; s.health = max(s.health, 70); this.love(s, 5); this.count('healed'); this.change('look', s); return true; }
  takeSkin(plot) { const C = this.plots[plot], id = C.skin; if (!id) return null; const s = this.by(id); C.skin = 0; this.count('skins'); this.change('care', plot); if (!s) return { coins: this.coins += 2 }; this.skins = this.skins.filter(k => k !== id); this.skins.push(id); if (this.skins.length > 12) this.skins.shift(); return s; }
  // The laboratory reads the genes from a piece of old skin
  test(id) { const s = this.by(id); if (!s || !this.pay(10)) return null; this.skins = this.skins.filter(k => k !== id); s.k = lociOf(s.sp).map(() => '1').join(''); this.count('tested'); this.change('genes', s); return s; }
  held(s, good) { this.love(s, good ? 9 : -2); s.held = this.day; if (good) this.count('held'); this.change('trust', s); }
  canHold(s) { if (s.held === this.day) return `${s.name} has been held enough for today.`; if (this.blue(s)) return `${s.name} is about to shed and cannot see well. Better to wait.`; if (s.fed && this.time - s.fed < 6) return `${s.name} has just eaten. A full snake should rest.`; if (s.court || s.visit !== undefined) return 'These two want to be left alone.'; if (s.sp === 'tree') return 'A tree python does not like to be held. Watch it on its branch instead.'; if (s.eggs) return `${s.name} is carrying babies and needs rest.`; return ''; }
  // ---------- Breeding ----------
  notReady(s) { if (this.stage(s) < 2) return 'not grown yet'; if (typeof s.at !== 'number') return 'needs a cage of its own'; if (s.court || s.visit !== undefined) return 'is with a partner'; if (s.eggs) return 'is carrying babies'; if (s.rest > 0) return `needs ${Math.ceil(s.rest)} more ${Math.ceil(s.rest) === 1 ? 'day' : 'days'} of rest`; if (s.ill || s.stuck) return 'is not well'; if (s.food < .35) return 'is too hungry'; const c = this.comfort(s.at, s).total; if (c < 60) return 'does not feel at home yet'; return ''; }
  related(a, b) { return a.ma && (a.ma === b.ma || a.pa === b.pa) || a.ma === b.id || a.pa === b.id || b.ma === a.id || b.pa === a.id; }
  court(ma, pa) { if (ma.sp !== pa.sp || ma.sex !== 'f' || pa.sex !== 'm' || this.notReady(ma) || this.notReady(pa) || this.in(ma.at).length > 1 && ma.sp !== 'garter') return false; ma.court = TIMES.court; ma.with = pa.id; pa.visit = ma.at; this.count('pairs'); this.change('home', { s: pa }); return true; }
  mated(ma) { const pa = this.by(ma.with); ma.court = 0; delete ma.with; if (!pa) return; delete pa.visit; pa.rest = 1; const rel = this.related(ma, pa); ma.eggs = { g: pa.g, q: pa.q, k: pa.k, id: pa.id, name: pa.name, rel: rel ? 1 : 0, t: TIMES.carry }; this.say(`${pa.name} is back home. ${ma.name} is going to be a mother!`, 'heart', { big: 1 }); this.change('home', { s: pa }); this.change('look', ma); }
  lay(ma) {
    const e = ma.eggs, S = SPECIES[ma.sp], C = this.plots[ma.at], cozy = C && (!S.eggs || this.has(C, 'lay').length); let n = 3 + (random() * 2 | 0) + (cozy ? 1 : 0) + (ma.health > 85 ? random() * 2 | 0 : 0) - (e.rel ? 1 : 0); const pa = { ...e, sp: ma.sp }, kids = []; for (let i = 0; i < n; i++) { const c = child(ma.sp, ma, pa); c.k = birthK(c, ma, pa); if (S.eggs && random() < (cozy ? .05 : .16)) c.dud = 1; kids.push(c); }
    if (kids.every(k => k.dud)) delete kids[0].dud; const c = { sp: ma.sp, ma: ma.id, pa: e.id, names: [ma.name, e.name], kids, at: typeof ma.at === 'number' ? ma.at : 'c', temp: 84, warm: 0, off: 0 }; if (!S.eggs) c.live = 1; this.clutches.push(c); delete ma.eggs; ma.rest = TIMES.rest; ma.food = min(ma.food, .3); this.count('clutches'); this.say(S.eggs ? `${ma.name} has laid ${n} eggs!` : `${ma.name} has had ${n} babies!`, 'egg', { big: 1 }); this.sound('found'); this.change('eggs'); return c;
  }
  get warming() { return this.clutches.filter(c => c.at === 'i'); }
  incubate(c) { if (this.warming.length >= CLUTCHES) { this.say('The incubator is full.', 'egg'); return false; } c.at = 'i'; this.change('eggs'); return true; }
  eggsRight(c) { const [a, b] = SPECIES[c.sp].hatch || [82, 88]; return c.temp >= a && c.temp <= b; }
  ready(c) { return c.live || c.warm >= TIMES.hatch; }
  // One egg opens: the new snake moves to a drawer in the nursery
  hatch(c, i) {
    const k = c.kids[i]; if (!k || !this.ready(c)) return null; if (this.tubs.length >= TUBS) { this.say('All the drawers are full. Move someone to a cage, or find a new home for them.', 'no'); return null; } if (this.snakes.length >= 48) { this.say('The house is full. Find new homes for some of your snakes first.', 'no'); return null; } c.kids[i] = null; if (k.dud) { if (c.kids.every(x => !x)) this.clutches.splice(this.clutches.indexOf(c), 1); this.change('eggs'); return { dud: 1 }; }
    const ma = this.by(c.ma), pa = this.by(c.pa), s = this.add({ sp: c.sp, g: k.g, k: k.k, q: k.q, sex: k.sex, seed: k.seed }, { ma: c.ma, pa: c.pa, from: c.names, gen: max(ma?.gen || 0, pa?.gen || 0) + 1, food: .6, trust: 30 + (this.eggsRight(c) ? 5 : 0) }); this.count('hatched'); const fresh = this.discover(s), proved = [];
    // a baby that shows a recessive color proves what its parents carry
    lociOf(s.sp).forEach((l, n) => { if (+s.g[n * 2] && +s.g[n * 2 + 1] && allelesOf(l).some(x => x.kind === 'rec')) for (const p of [ma, pa]) if (p && p.k[n] !== '1') { p.k = p.k.slice(0, n) + '1' + p.k.slice(n + 1); proved.push([p, allelesOf(l)[+s.g[n * 2] - 1].name]); this.count('proved'); } });
    if (c.kids.every(x => !x)) { this.clutches.splice(this.clutches.indexOf(c), 1); } this.change('eggs'); return { s, fresh, proved };
  }
  discover(s) { const k = lookKey(s.sp, s.g, s.q), l = this.found[s.sp] ||= []; if (l.includes(k)) return false; l.push(k); this.gain(k === 'classic' ? 3 : 7, `New in the book: ${this.title(s)}`); this.checkSoon = true; return true; }
  // ---------- New homes ----------
  value(s) { return round((12 + 9 * worth(s) * (SPECIES[s.sp].price ? .7 + SPECIES[s.sp].price / 160 : 1.6)) * [.6, .8, 1][this.stage(s)] * (.55 + s.trust / 160) * (.5 + s.health / 200)); }
  canGo(s) { if (s.court || s.visit !== undefined || s.eggs) return 'Not now: a family is on the way.'; if (s.stuck || s.ill) return `${s.name} should be well first.`; if (this.snakes.filter(o => o !== s).length < 2) return 'Keep at least two snakes in the house.'; return ''; }
  rehome(s, ask) {
    const pay = round(this.value(s) * (ask ? 1.7 : 1)) + (ask ? 10 : 0), h = ask ? 6 + min(8, ask.want.length * 2) : 2; this.snakes = this.snakes.filter(o => o !== s); this.coins += pay; this.gone.unshift({ n: s.name, sp: s.sp, g: s.g, q: s.q, seed: s.seed, to: ask ? ask.who : any(['a kind family', 'a school', 'a small zoo', 'a retired teacher', 'a young keeper', 'a library with a big window']), day: this.day }); this.gone.length = min(this.gone.length, 24); this.count('homes'); if (ask) { this.asks = this.asks.filter(a => a !== ask); this.count('asks'); } this.gain(h, `${s.name} has a new home`); this.change('home', { s, old: s.at }); this.sound('love'); this.mailNext = { n: s.name, who: this.gone[0].to, sp: s.sp }; return pay;
  }
  matches(ask) { return this.snakes.filter(s => meets(this, ask, s) && !this.canGo(s)); }
  buy(o) { if (o.sold) return null; if (this.tubs.length >= TUBS) { this.say('All the drawers are full.', 'no'); return null; } if (!this.pay(o.price)) return null; o.sold = 1; const s = this.add({ ...o.s, name: '' }, { age: o.age, trust: 20 }); this.discover(s); this.count('bought'); this.change('home', { s }); this.sound('coin'); return s; }
  // ---------- Hearts and levels ----------
  levelAt(h) { let n = 1; while (n < LEVELS.length && h >= LEVELS[n]) n++; return n; }
  gain(n, why) { this.hearts += n; this.hooks.gain?.(n, why); const l = this.levelAt(this.hearts); while (this.level < l) { this.level++; this.sound('level'); this.change('level', this.level); if (this.level === 6 && this.moon) this.moonEgg('thorn'); if (this.level === 7 && this.moon) this.moonEgg('sky'); if (this.level === 8 && this.moon) this.moonEgg('glass'); } }
  news(l) { const o = []; for (const k of ORDER) if (SPECIES[k].level === l && k !== 'star') o.push({ icon: 'snake', text: `You can now keep the ${SPECIES[k].name}.` }); if (l === 5) o.push({ icon: 'gate', text: 'The gate to the Rain Wing is open.' }); const d = DECOR.filter(x => x.level === l && (!x.myth || this.moon)); if (d.length) o.push({ icon: 'decorate', text: 'New for cages: ' + d.map(x => x.name.toLowerCase()).join(', ') + '.' }); return o; }
  can(sp) { return sp === 'star' ? !!this.moon : SPECIES[sp].level <= this.level; }
  // The Moon Door
  shard(why) { if (this.shards >= 3) return; this.shards++; this.change('shard', { n: this.shards, why }); this.sound('found'); }
  openMoon() { if (this.moon || this.shards < 3) return false; this.moon = this.day; this.food.berry += 10; const kid = (kin, sex) => ({ ...stranger('star', { kin: [kin], sex }), k: '' }); this.clutches.push({ sp: 'star', ma: 0, pa: 0, names: ['the moon', 'the garden'], at: 'c', temp: 80, warm: TIMES.hatch * .4, off: 0, kids: [{ ...kid('ember', 'f'), g: '110100000000' }, { ...kid('tide', 'm'), g: '220001010000' }] }); this.gain(10, 'The Moon Garden'); this.change('moon'); this.change('eggs'); if (this.level >= 6) this.moonEgg('thorn'); if (this.level >= 7) this.moonEgg('sky'); if (this.level >= 8) this.moonEgg('glass'); return true; }
  moonEgg(kin) { const n = KIN.indexOf(kin) + 1, tail = { thorn: ['00', '00', '01', '00', '01'], sky: ['01', '00', '00', '00', '01'], glass: ['00', '01', '01', '01', '00'] }[kin].join(''); this.gifts = (this.gifts || []).concat(kin); this.giftK = { ...(this.giftK || {}), [kin]: '' + n + n + tail }; this.change('gift', kin); }
  // Gift eggs lie in the Moon Garden until they are picked up
  takeGift() { if (!this.gifts?.length || this.carried || this.carriedEggs) return false; const kin = this.gifts.shift(), g = this.giftK[kin]; this.clutches.push({ sp: 'star', ma: 0, pa: 0, names: ['the moon', 'the garden'], at: 'c', temp: 80, warm: TIMES.hatch * .4, off: 0, kids: [0, 1].map(i => ({ ...stranger('star', { kin: [kin], sex: i ? 'm' : 'f' }), g, k: '' })) }); this.change('eggs'); this.change('gift'); return true; }
  // ---------- Time ----------
  tick(h) {
    if (this.hour >= NIGHT) return; const was = this.hour; this.pass(h); this.hour = min(NIGHT, this.hour + h); if (was < 18 && this.hour >= 18) this.say('Evening. The lamps are lit.', 'moon'); if (this.hour >= NIGHT) { this.say('It is late. Go to the front door to end the day.', 'moon', { big: 1 }); this.change('night'); }
    this.settle();
  }
  // Looks if a goal is done, also while the clock stands still
  settle() { if (this.checkSoon) { this.checkSoon = false; this.checkGoals(); } }
  pass(h) {
    const d = h / 24;
    this.plots.forEach((C, i) => {
      if (!C) return; const L = this.in(i), base = this.baseDamp(C); C.damp += (base - C.damp) * min(1, h / 14); if (!L.length) return; C.water = max(0, C.water - d * .55); C.dirt = min(1, C.dirt + d * .14 * L.length); if (random() < d * .75 * min(2, L.length) && C.mess.length < 4) { C.mess.push([(random() - .5) * .8, (random() - .1) * .5]); this.change('mess', i); }
    });
    for (const s of this.snakes) {
      if (s.at === 'c') continue; const inCage = typeof s.at === 'number', c = inCage ? this.comfort(s.visit ?? s.at, s).total : 74; const old = this.stage(s); s.age += d; if (this.stage(s) !== old) { this.change('look', s); if (this.stage(s) === 2) this.say(`${s.name} is fully grown.`, 'snake'); } s.food = max(0, s.food - d * (this.stage(s) < 2 ? .5 : .34)); s.rest = max(0, s.rest - d);
      s.health = clamp(s.health + ((c - 55) * .3 + (s.food > .25 ? 6 : -16) - (s.ill ? 5 : 0)) * d, 15, 100); s.trust = clamp(s.trust + (c > 70 ? 1.6 : c < 45 ? -2.5 : 0) * d, 0, 100); const S = SPECIES[s.sp], C = inCage && this.plots[s.at];
      if (C && !s.ill && s.health < 52 && random() < d * .5 && (C.temp < S.heat[0] - 6 || C.damp > S.damp[1] + 15 || s.food <= .05)) { s.ill = 1; this.say(`${s.name} is not well. A bit of care will help.`, 'heal'); this.change('look', s); }
      if (!s.stuck) { const b = this.blue(s); s.shed += h; if (!b && this.blue(s)) this.change('look', s); if (s.shed >= this.cycle(s)) { s.shed = 0; if (C && C.damp < S.damp[0] - 8 && !this.has(C, 'lay').length) { s.stuck = 1; this.say(`${s.name} has old skin stuck. The air is too dry.`, 'skin'); } else if (C) { C.skin = s.id; this.count('sheds'); this.change('mess', s.at); } this.change('look', s); } }
      if (s.court) { s.court = max(0, s.court - h); if (!s.court) this.mated(s); } if (s.eggs) { s.eggs.t -= h; if (s.eggs.t <= 0) this.lay(s); }
    }
    for (const c of this.clutches) if (c.at === 'i' && !this.ready(c)) { if (this.eggsRight(c)) c.warm += h; else { c.warm += h * .35; c.off += h; } if (this.ready(c)) { c.warm = TIMES.hatch; this.say('Something is moving in the incubator!', 'egg', { big: 1 }); this.sound('found'); this.change('eggs'); } }
  }
  // Ends the day. Returns what is written in the evening book.
  sleep() {
    const left = NIGHT - this.hour, r = { day: this.day, cozy: [], hungry: [], gifts: 0, hearts: 0 }; for (let i = 0; i < 6; i++) this.pass(left / 6 * .75); for (const s of this.snakes) if (typeof s.at === 'number') { const c = this.comfort(s.visit ?? s.at, s).total; if (c >= 80 && s.food > .15) r.cozy.push(s.name); }
    r.gifts = round(this.appeal() * 1.2 + 8); this.coins += r.gifts; if (r.cozy.length) { r.hearts = min(8, 1 + floor(r.cozy.length / 2)); } this.day++; this.hour = WAKE; for (let i = 0; i < 5; i++) this.pass(2); if (r.hearts) this.gain(r.hearts, 'A good day'); this.count('days'); if (this.mailNext && random() < .85) { this.mail = this.mailNext; this.mailNext = null; } this.morning(); this.checkGoals(); return r;
  }
  appeal() { let n = 0; this.plots.forEach((C, i) => { if (!C) return; const L = this.in(i); if (!L.length) return; const s = L.reduce((a, b) => worth(a) > worth(b) ? a : b); n += (2 + worth(s) * 1.5) * this.comfort(i, s).total / 100 + new Set(C.decor.map(d => d.t)).size * .35; }); return n + this.look.rug * 0 + ['wall', 'rug', 'banner', 'plant'].filter(k => this.look[k]).length * 1.5; }
  morning() { this.asks = this.asks.filter(a => (a.till || 99) > this.day); let guard = 0; while (this.asks.length < min(5, 2 + (this.level >> 1)) && guard++ < 30) { const a = makeAsk(this); if (a && !this.asks.some(b => b.key === a.key)) this.asks.push(a); } this.offers = this.stock(); }
  stock() { const l = ORDER.filter(k => this.can(k)), o = []; const used = new Set(); for (let i = 0; i < 4; i++) { const newest = l.filter(k => !this.found[k]), sp = i === 0 && newest.length ? newest[0] : i === 1 && newest.length ? newest[0] : any(l), genes = lociOf(sp).flatMap(g => allelesOf(g)).filter(a => a.kind !== 'kin'), n = random() < .25 + this.level * .03 ? 2 : random() < .7 ? 1 : 0, sh = [], hi = []; for (let k = 0; k < n && genes.length; k++) (random() < .55 ? sh : hi).push(any(genes).id); const s = stranger(sp, { shows: sh, hides: hi, sex: i === 0 ? 'f' : i === 1 ? 'm' : undefined, kin: sp === 'star' ? [any(KIN.slice(0, clamp(this.level - 3, 2, 5)))] : undefined }); if (SPECIES[sp].line) s.q = s.q.map(v => clamp(v + (random() * 4 | 0) - 1, 0, 8)); s.k = seen(sp, s.g, ''); if (hi.length && random() < .7) s.k = lociOf(sp).map(() => '1').join(''); const grown = random() < .5; o.push({ s, age: grown ? 6 : 1.2, price: round((SPECIES[sp].price || 90) * (.5 + worth(s) * .5) * (grown ? 1.25 : .85) * (s.k.includes('?') ? 1 : 1 + hi.length * .2) / 5) * 5 }); } return o; }
  // ---------- Goals ----------
  goal() { return GOALS.find(g => !this.goals[g.id] && g.main); }
  checkGoals() { for (const g of GOALS) { if (this.goals[g.id]) continue; if (g.main && g !== this.goal()) continue; if (!g.done(this)) continue; this.goals[g.id] = this.day; if (g.coins) this.coins += g.coins; this.change('goal', g); this.sound('goal'); if (g.letter !== undefined) { this.letters.push(g.letter); this.change('letter', g.letter); } if (g.shard) this.shard(g.name); this.gain(g.hearts || 4, g.name); } }
  buyLook(k, i) { const L = { wall: WALLS, rug: RUGS, banner: BANNERS, plant: HALLPLANTS }[k]; if (!this.owned[k].includes(i)) { if (!this.pay(L[i].price)) return false; this.owned[k].push(i); } this.look[k] = i; this.count('styled'); this.change('style'); return true; }
  // ---------- Saving ----------
  pack() {
    const r1 = v => round(v * 100) / 100, sn = s => { const o = [s.id, s.sp, s.g, s.k, s.q.join(''), s.sex, s.seed, s.name, r1(s.age), r1(s.food), round(s.trust), round(s.health), round(s.shed), s.at === 'c' ? 't' : s.at, s.gen, s.ma || 0, s.pa || 0, r1(s.rest)], x = {}; for (const k of ['stuck', 'ill', 'court', 'with', 'visit', 'eggs', 'from', 'held', 'star', 'fed']) if (s[k]) x[k] = typeof s[k] === 'number' ? r1(s[k]) : s[k]; if (s.visit === 0) x.visit = 0; return Object.keys(x).length ? [...o, x] : o; };
    const code = n => n.toString(36).padStart(2, '0'), cg = C => C && [C.kind, C.decor.map(d => code(d.t) + code(round((d.x + .5) * 200)) + code(round((d.z + .5) * 200)) + (((d.r % 6.2832 + 6.2832) % 6.2832) / 6.2832 * 32 + .5 & 31).toString(36) + round(d.s * 10).toString(36)).join(''), C.ground, C.back, C.light, C.frame, C.temp, round(C.damp), r1(C.water), C.mess.map(m => m.map(r1)), r1(C.dirt), C.skin, C.sign];
    return { v: 1, day: this.day, hour: r1(this.hour), coins: this.coins, hearts: this.hearts, next: this.next, snakes: this.snakes.map(sn), plots: this.plots.map(cg), clutches: this.clutches.map(c => ({ ...c, at: c.at === 'c' ? (c.was ?? (this.warming.length < CLUTCHES ? 'i' : 0)) : c.at, warm: r1(c.warm), off: r1(c.off), kids: c.kids.map(k => k && [k.g, k.k, k.q.join(''), k.sex, k.seed, k.dud || 0]) })), food: this.food, learnt: Object.keys(this.learnt).join(' '), found: this.found, goals: this.goals, asks: this.asks, offers: this.offers.map(o => [o.s.sp, o.s.g, o.s.k, o.s.q.join(''), o.s.sex, o.s.seed, o.age, o.price, o.sold || 0]), letters: this.letters, look: this.look, owned: this.owned, skins: this.skins, gone: this.gone.map(g => [g.n, g.sp, g.g, g.q.join(''), g.seed, g.to, g.day]), shards: this.shards, moon: this.moon, gifts: this.gifts, giftK: this.giftK, stats: this.stats, read: Object.keys(this.read).join(' '), mail: this.mail, mailNext: this.mailNext, plate: this.plate };
  }
  load(o) {
    this.fresh(); const q = t => [...t].map(Number), num = v => typeof v === 'number' ? v : 0;
    Object.assign(this, { ...o, learnt: Object.fromEntries((o.learnt || '').split(' ').filter(Boolean).map(k => [k, 1])), read: Object.fromEntries((o.read || '').split(' ').filter(Boolean).map(k => [k, 1])) });
    this.snakes = o.snakes.filter(a => SPECIES[a[1]]).map(a => ({ id: a[0], sp: a[1], g: a[2].padEnd(lociOf(a[1]).length * 2, '0'), k: a[3], q: q(a[4]), sex: a[5], seed: a[6], name: a[7], age: a[8], food: a[9], trust: a[10], health: a[11], shed: a[12], at: a[13], gen: a[14], ma: a[15], pa: a[16], rest: a[17], stuck: 0, ill: 0, ...(a[18] || {}) })); for (const s of this.snakes) s.k = seen(s.sp, s.g, s.k);
    const de = t => parseInt(t, 36); this.plots = PLOTS.map((_, i) => { const a = o.plots[i]; if (!a) return null; const decor = []; for (let j = 0; j + 8 <= a[1].length; j += 8) { const w = a[1].substr(j, 8), t = de(w.slice(0, 2)); if (DECOR[t]) decor.push({ t, x: de(w.slice(2, 4)) / 200 - .5, z: de(w.slice(4, 6)) / 200 - .5, r: de(w[6]) / 32 * 6.2832, s: de(w[7]) / 10 }); } return { kind: a[0], decor, ground: a[2], back: a[3], light: a[4], frame: a[5], temp: a[6], damp: a[7], water: a[8], mess: a[9], dirt: a[10], skin: a[11], sign: a[12] || '' }; });
    this.clutches = (o.clutches || []).map(c => ({ ...c, kids: c.kids.map(k => k && { sp: c.sp, g: k[0], k: k[1], q: q(k[2]), sex: k[3], seed: k[4], ...(k[5] ? { dud: 1 } : {}) }) })); this.offers = (o.offers || []).map(a => ({ s: { sp: a[0], g: a[1], k: a[2], q: q(a[3]), sex: a[4], seed: a[5] }, age: a[6], price: a[7], sold: a[8] })); this.gone = (o.gone || []).map(a => ({ n: a[0], sp: a[1], g: a[2], q: q(a[3]), seed: a[4], to: a[5], day: a[6] })); this.stats ||= {}; this.checkSoon = true;
  }
}
