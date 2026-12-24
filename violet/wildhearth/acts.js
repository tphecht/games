// Everything somebody can do. The clock and the choosing are in sim.js.
//
// for: thing (with furniture), person (a housemate with a person), beast (a housemate with a creature), self,
//      petthing, petperson, petpet, petself (the same for creatures)
// need: what it gives in all      auto: how much they like doing it unasked (leave out: only when told to)
// can: true, or why not           options: a list to choose from first       say: what the menu calls it
import { BY, FOODS, FOOD_IDS, CROPS, RECIPES, POTIONS } from './catalog.js';
import { BEASTS } from './beasts-data.js';
import { MANNERS, TRICKS, WEARS, LOT, MAX } from './sim.js';

export const ACTS = {};
const PI = Math.PI, clamp = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x));
const add = (id, name, icon, kind, o) => { ACTS[id] = { id, name, icon, for: kind, ...o }; };
const mannerOf = b => MANNERS[b.manner]?.id;
const talent = b => BEASTS[b.kind].talent;

// ---------- With furniture ----------
function thing(id, name, icon, o) {
  add(id, name, icon, o.pet ? 'petthing' : 'thing', {
    *run(S, a, it, arg) {
      return yield* S.use(a, it, function* (slot) {
        const base = slot.k === 'sit' ? (o.seat || 'sit') : slot.k === 'lie' ? 'lie' : '';
        if (o.before && o.before(S, a, it, arg) === false) return false;
        yield* S.act(a, { pose: o.pose ? (base && !o.whole ? `${base}+${o.pose}` : o.pose) : base || 'idle', mins: o.mins, need: o.need, prop: o.prop, fx: o.fx, noise: o.noise, every: o.every, each: o.each && ((d, t) => o.each(S, a, it, d, t)), until: o.until && (() => o.until(S, a, it)) });
        if (o.skill) S.learn(a, o.skill, o.xp || 10);
        o.done?.(S, a, it, arg);
      });
    }, ...o,
  });
}
const lateBonus = S => S.night ? .9 : -.6;
add('sleep', 'Sleep', 'sleep', 'thing', {
  need: { rest: 90 }, auto: (S, a) => (a.needs.rest < 78 || !S.night ? 0 : -.4) + lateBonus(S) + (S.night && a.needs.rest < 78 ? 1.2 : 0) - (a.needs.rest > 60 && !S.night ? 9 : 0), home: 1,
  *run(S, a, it) {
    return yield* S.use(a, it, function* () {
      a.pose = 'lie'; yield* S.wait(a, 6); a.asleep = true; const soft = 1 + (it.k.comfy || 0) * .12, from = S.t;
      try { while (!a.wake) { yield; S.give(a, 'rest', S.dt / 60 * 13 * soft); if (S.chance(S.dt * .06)) S.fx('zzz', a); if (a.needs.rest >= 99 && (!S.night || S.t - from > 540)) break; if (Math.min(a.needs.loo, a.needs.food) < 5 && a.needs.rest > 40) break; } } finally { a.asleep = false; }
      if (S.t - from > 200) { const moon = S.pets.some(p => talent(p) === 'dream' && Math.hypot(p.x - a.x, p.z - a.z) < 6); S.feel(a, moon ? 'dream' : 'slept'); S.count('nights'); }
      a.pose = 'idle+yawn'; yield* S.wait(a, 3);
    });
  },
});
thing('nap', 'Take a nap', 'sleep', { need: { rest: 24 }, mins: 60, auto: (S, a) => a.needs.rest < 50 && !S.night ? .15 : -9, like: ['sleepy'], fx: 'zzz', every: 14, pose: '', whole: 0, before: (S, a) => { a.asleep = true; if (a.on?.k === 'sit') a.poseO = { eyes: 0 }; }, done: (S, a) => { a.asleep = false; } });
thing('daydream', 'Watch the clouds', 'cloud', { need: { fun: 20, rest: 6 }, mins: 40, auto: .15, like: ['sleepy', 'quiet'], poseO: { awake: 1 } });
add('pillow', 'Pillow fight!', 'pillow', 'thing', {
  need: { fun: 40, pals: 25 }, auto: (S, a) => S.people.length > 1 && S.hour > 18 ? .1 : -9, like: ['joker'], home: 1, can: S => S.people.length > 1 || 'It takes two for a pillow fight.',
  *run(S, a, it) {
    const b = S.pick(S.people.filter(p => p !== a && S.free(p, a)) || []); if (!b) return false;
    S.join(b, a); const [x, z] = S.beside(it)[0] || [a.x, a.z];
    if (!(yield* S.go(a, x, z))) return false; if (!(yield* bring(S, a, b))) return false;
    a.prop = b.prop = 'pillow'; b.pose = 'idle+spar'; yield* S.act(a, { pose: 'idle+spar', mins: 25, fx: 'feather', every: 3, noise: 'thud', each: d => { S.give(a, 'fun', d * 1.4); S.give(b, 'fun', d * 1.4); S.give(a, 'pals', d); S.give(b, 'pals', d); } });
    b.prop = null; for (const p of [a, b]) S.feel(p, 'laugh'); S.like(a, b, 8); S.count('social');
  },
});
thing('sit', 'Sit down', 'chair', { need: { rest: 5, fun: 3 }, mins: 30, auto: .06 });
thing('sitrock', 'Sit in the sun', 'sun', { need: { fun: 14, rest: 4 }, mins: 30, auto: S => S.night ? -9 : .08, like: ['quiet'] });

// Food. A meal is put on the nearest table and everybody takes a plate from there.
export function findMeal(S) { return S.items.find(i => i.meal && i.meal.n > 0); }
add('cook', 'Cook a meal', 'pot', 'thing', {
  need: { food: 20 }, home: 1, auto: (S, a) => findMeal(S) ? -9 : (a.needs.food < 60 ? .7 : -.2) + S.level(a, 'cook') * .04, like: ['cook'], can: S => findMeal(S) ? 'There is still food on the table.' : true,
  options: (S, a) => RECIPES.map((r, i) => ({ arg: i, name: r.name, icon: 'bowl', note: Object.entries(r.needs).map(([k, n]) => `${n} ${FOODS[k].name.toLowerCase()}`).join(', ') || `${r.cost} coins`, no: S.level(a, 'cook') < r.lvl ? `Needs Cooking level ${r.lvl}` : !S.has(r.needs) ? 'Missing: ' + Object.entries(r.needs).filter(([k, n]) => (S.stock[k] || 0) < n).map(([k]) => FOODS[k].name.toLowerCase()).join(', ') : '' })),
  *run(S, a, it, arg) {
    const lvl = S.level(a, 'cook'), r = RECIPES[arg ?? Math.max(...RECIPES.map((q, i) => q.lvl <= lvl && S.has(q.needs) && S.chance(.75) ? i : 0))];
    return yield* S.use(a, it, function* () {
      if (!S.pay(r.cost)) S.toast('Out of coins, so it is plain soup today.', 'coin', a); else S.take(S.has(r.needs) ? r.needs : {});
      it.lit = true; S.hooks.change('light');
      try { yield* S.act(a, { pose: 'idle+cook', prop: 'spoon', mins: 34 - lvl, fx: 'steam', every: 3, noise: 'sizzle' }); } finally { it.lit = false; S.hooks.change('light'); }
      const burnt = S.chance(.16 - lvl * .03), great = !burnt && S.chance(.08 + lvl * .05), q = { r: RECIPES.indexOf(r), n: 4 + (S.household.length > 6 ? 2 : 0), q: burnt ? 0 : great ? 2 : 1, by: a.id, slot: 0 };
      S.learn(a, 'cook', 14); S.count('cooked'); if (burnt) { S.fx('smoke', a); S.bubble(a, 'fire'); } if (great) { S.feel(a, 'made'); S.fx('sparkle', a); }
      const spots = S.items.filter(i => i.k.surf && !i.meal).sort((x, y) => (x.k.id === 'table' ? 0 : x.k.id === 'smalltable' ? 4 : x === it ? 30 : 9) + Math.hypot(x.x - it.x, x.z - it.z) * .3 - ((y.k.id === 'table' ? 0 : y.k.id === 'smalltable' ? 4 : y === it ? 30 : 9) + Math.hypot(y.x - it.x, y.z - it.z) * .3));
      const to = spots[0] || it; to.meal = q; S.hooks.change('items'); a.prop = null;
      S.toast(`${r.name} is ready.`, 'bowl', a); S.sound('bell', a);
    });
  },
});
add('eat', 'Eat', 'bowl', 'thing', {
  need: { food: 60 }, auto: (S, a, it) => it.meal?.n > 0 ? (a.needs.food < 70 ? .5 : -.3) : -9, menu: 'meal', can: (S, a, it) => it.meal?.n > 0 || 'Nothing to eat here.',
  *run(S, a, it) {
    const near = S.beside(it).sort((p, q) => Math.hypot(p[0] - a.x, p[1] - a.z) - Math.hypot(q[0] - a.x, q[1] - a.z)); if (!near.length) return false;
    if (!(yield* S.go(a, near[0][0], near[0][1]))) return false;
    if (!it.meal || it.meal.n < 1) return false; const m = it.meal, r = RECIPES[m.r]; m.n--; if (m.n < 1) it.meal = null; S.hooks.change('items');
    a.prop = 'plate'; a.pose = 'idle+carry';
    const [cx, cz] = S.middle(it), chairs = S.items.filter(i => ['chair', 'bench', 'armchair', 'sofa'].includes(i.k.id) && S.roomAt(i.x, i.z) === S.roomAt(it.x, it.z) && Math.hypot(i.x + .5 - cx, i.z + .5 - cz) < 6 && i.k.slots.some((s, j) => S.slotFree(i, j))).sort((x, y) => Math.hypot(x.x + .5 - cx, x.z + .5 - cz) - Math.hypot(y.x + .5 - cx, y.z + .5 - cz));
    const eat = function* () { const pals = S.people.filter(p => p !== a && p.prop === 'plate' && Math.hypot(p.x - a.x, p.z - a.z) < 4); yield* S.act(a, { pose: a.on ? 'sit+eat' : 'idle+eat', prop: 'plate', mins: 18, need: { food: r.food * [.7, 1, 1.15][m.q], fun: (r.joy || 0) * 4, pals: pals.length * 8 }, noise: 'munch' }); for (const p of pals) S.like(a, p, 1.5); };
    let sat = false;
    for (const c of chairs.slice(0, 3)) { if (yield* S.use(a, c, eat)) { sat = true; break; } a.prop = 'plate'; }
    if (!sat) yield* eat();
    if (m.q === 2 || r.joy > 2) S.feel(a, 'feast'); else if (r.joy) S.feel(a, 'tasty'); if (m.q === 0) S.bubble(a, 'sad');
    if (r.name === 'Dragonfire chili') { S.fx('fire', a); S.bubble(a, 'fire'); }
    S.count('meals'); if (S.chance(.12)) S.mess('crumbs', a.x, a.z);
  },
});
thing('snack', 'Grab a snack', 'apple', { need: { food: 28 }, mins: 9, auto: (S, a) => a.needs.food < 45 ? 0 : -.5, pose: 'eat', prop: 'apple', noise: 'munch', before: (S) => { S.pay(2); } });
thing('drink', 'Make hot cocoa', 'cup', { need: { food: 8, fun: 12, rest: 4 }, mins: 14, auto: S => S.weather !== 'clear' || S.night ? .15 : -.05, pose: 'drink', prop: 'cup', fx: 'steam', before: S => { S.pay(2); }, done: (S, a) => S.feel(a, 'warm') });
thing('washup', 'Wash the dishes', 'broom', { mins: 14, need: { fun: -4 }, auto: -.12, like: ['neat'], home: 1, pose: 'wash', fx: 'bubbles', noise: 'splash', done: S => S.count('cleaned') });
add('brew', 'Brew a potion', 'cauldron', 'thing', {
  home: 1, need: { fun: 10 }, auto: false,
  options: (S, a) => POTIONS.map((p, i) => ({ arg: i, name: p.name, icon: 'potion', note: p.about + ' ' + Object.entries(p.needs).map(([k, n]) => `${n} ${FOODS[k].name.toLowerCase()}`).join(', ') + '.', no: S.level(a, 'garden') + S.level(a, 'mind') < p.lvl ? 'Needs more Gardening or Wisdom' : !S.has(p.needs) ? 'Missing: ' + Object.entries(p.needs).filter(([k, n]) => (S.stock[k] || 0) < n).map(([k]) => FOODS[k].name.toLowerCase()).join(', ') : '' })),
  *run(S, a, it, arg) {
    const p = POTIONS[arg ?? 0]; if (!S.has(p.needs)) return false;
    return yield* S.use(a, it, function* () { S.take(p.needs); it.lit = true; try { yield* S.act(a, { pose: 'idle+cook', prop: 'spoon', mins: 30, fx: 'magic', every: 2.5, noise: 'bubble' }); } finally { it.lit = false; } S.potions = S.potions || {}; S.potions[p.id] = (S.potions[p.id] || 0) + 1; S.learn(a, 'mind', 14); S.count('potions'); S.feel(a, 'made'); S.toast(`${p.name} is ready. Use it on a creature or a housemate.`, 'potion', a); S.hooks.change('stock'); });
  },
});

// Washing
thing('bathe', 'Take a bath', 'bath', { need: { clean: 80, fun: 10, rest: 4 }, mins: 34, auto: 0, seat: 'tub', like: ['neat'], pose: '', fx: 'bubbles', every: 2, noise: 'splash', done: (S, a, it) => { S.feel(a, 'bath'); if (S.chance(.2)) S.mess('puddle', a.x, a.z); }, before: (S, a) => { a.pose = 'tub'; } });
thing('washface', 'Wash up', 'drop', { need: { clean: 28 }, mins: 8, auto: 0, pose: 'wash', fx: 'splash', noise: 'splash' });
thing('brushteeth', 'Brush teeth', 'tooth', { need: { clean: 12 }, mins: 6, auto: S => S.hour > 20 || S.hour < 9 ? .1 : -.4, like: ['neat'], pose: 'scrub', prop: 'brush' });
thing('privy', 'Use the privy', 'privy', { need: { loo: 100 }, mins: 7, auto: .1, before: (S, a) => { a.needs.loo = Math.max(a.needs.loo, 12); }, done: (S, a) => { a.needs.loo = 100; a.needs.clean = Math.max(0, a.needs.clean - 4); S.sound('splash', a); } });

// Fun and skills
thing('read', 'Read a story', 'book', { need: { fun: 34 }, mins: 40, auto: .1, like: ['book', 'quiet'], pose: 'read', prop: 'book', skill: 'mind', xp: 8 });
thing('study', 'Study creatures', 'paw', { need: { fun: 6 }, mins: 40, auto: -.1, like: ['book', 'beast'], pose: 'read', prop: 'book', skill: 'beast', xp: 14 });
add('readaloud', 'Read to everyone', 'book', 'thing', {
  need: { fun: 20, pals: 30 }, auto: S => S.household.length > 2 ? .05 : -9, like: ['book', 'chatty'], home: 1,
  *run(S, a, it) {
    return yield* S.use(a, it, function* () {
      const near = S.household.filter(b => b !== a && S.free(b, a) && Math.hypot(b.x - a.x, b.z - a.z) < 9 && (!b.task || !b.task.user)).slice(0, 5);
      for (const b of near) { if (b.task) S.stop(b); S.start(b, 'listen', a); }
      const f = a.dir; yield* S.act(a, { pose: 'idle+tell', prop: 'book', mins: 40, need: { fun: 22, pals: 30 }, each: () => { a.dir = f + PI; }, fx: 'story', every: 6 }); S.learn(a, 'mind', 10); S.count('stories');
    });
  },
});
add('listen', 'Listen', 'book', 'none', {
  *run(S, a, b) { const i = S.all.indexOf(a), ang = b.dir + PI + (i % 5 - 2) * .5; let x = b.x + Math.sin(ang) * 1.8, z = b.z + Math.cos(ang) * 1.8; if (!S.walkable(Math.floor(x), Math.floor(z)) || S.roomAt(x, z) !== S.roomAt(b.x, b.z)) [x, z] = S.freeSpot(b.x, b.z, 1); if (!(yield* S.go(a, x, z))) return false; while (b.task && ['readaloud', 'firestory', 'harp', 'perform'].includes(b.task.act)) { S.look(a, b.x, b.z); a.pose = a.type === 'p' ? 'floor+listen' : 'sit'; S.give(a, 'fun', S.dt * .7); S.give(a, a.type === 'p' ? 'pals' : 'love', S.dt * .6); yield; } S.like(a, b, 3); },
});
function madeArt(S, a, it, what) {
  const lvl = S.level(a, 'art'), q = clamp(18 + lvl * 9 + S.range(-10, 22) + (S.mood(a) - 60) * .3, 5, 130); S.learn(a, 'art', 14); S.count('painted'); if (q > 70 || S.chance(.3)) S.feel(a, 'made');
  S.art = (S.art || []).concat([[Math.round(q), Math.floor(S.rnd() * 999), what]]).slice(-12); S.toast(`${a.name} finished ${q > 90 ? 'a masterpiece' : q > 55 ? 'a fine painting' : 'a painting'}. Hang it or sell it from the Things menu.`, 'palette', a); S.hooks.change('stock');
}
thing('paint', 'Paint a picture', 'palette', { need: { fun: 40 }, mins: 55, auto: .05, like: ['artist'], home: 1, pose: 'paint', prop: 'brush', done: (S, a, it) => madeArt(S, a, it, -1) });
add('paintpet', 'Paint a creature', 'palette', 'thing', {
  home: 1, need: { fun: 34 }, can: S => S.pets.length > 0 || 'You need a creature to paint.', options: S => S.pets.map(p => ({ arg: p.id, name: p.name, icon: 'paw' })),
  *run(S, a, it, id) { const b = S.who(id) || S.pets[0]; return yield* S.use(a, it, function* () { if (b && S.free(b, a)) { if (b.task) S.stop(b); S.start(b, 'model', a); } yield* S.act(a, { pose: 'idle+paint', prop: 'brush', mins: 60, need: { fun: 34 } }); if (b) S.like(a, b, 5); madeArt(S, a, it, b ? [b.kind, b.coat] : -1); }); },
});
add('model', 'Pose for a picture', 'palette', 'none', { *run(S, b, a) { const [x, z] = S.nearTo(b, a, 2); if (!(yield* S.go(b, x, z))) return false; while (a.task?.act === 'paintpet') { S.look(b, a.x, a.z); b.pose = 'show'; yield; } } });
add('harp', 'Play the harp', 'harp', 'thing', {
  need: { fun: 34 }, auto: .02, like: ['artist'], mins: 40,
  *run(S, a, it) { return yield* S.use(a, it, function* () { const l = S.level(a, 'music'); yield* S.act(a, { pose: 'idle+harp', mins: 40, need: { fun: 34 }, fx: 'notes', every: 2.5, noise: 'harp', each: d => { for (const b of S.all) if (b !== a && Math.hypot(b.x - a.x, b.z - a.z) < 6) S.give(b, 'fun', d * (.1 + l * .05)); } }); S.learn(a, 'music', 14); for (const b of S.household) if (b !== a && !b.asleep && Math.hypot(b.x - a.x, b.z - a.z) < 7) { S.feel(b, 'music'); if (l > 2) S.like(a, b, 2); } S.count('music'); }); },
});
thing('drum', 'Bang the drums', 'drum', { need: { fun: 40 }, mins: 25, auto: S => S.night ? -.8 : .02, like: ['joker', 'bold'], pose: 'drum', fx: 'notes', every: 2, noise: 'drum', skill: 'music', done: (S, a) => { for (const b of S.household) if (b.asleep && Math.hypot(b.x - a.x, b.z - a.z) < 8) { b.wake = true; S.bubble(b, 'angry'); if (b.type === 'p') S.like(a, b, -5); } } });
add('chess', 'Play chess', 'chess', 'thing', {
  need: { fun: 34, pals: 26 }, auto: S => S.people.length > 1 || S.guest ? .05 : -9, like: ['book'], can: S => S.people.length > 1 || !!S.guest || 'Chess needs two players.',
  *run(S, a, it) {
    const b = S.people.concat(S.guest || []).filter(p => p !== a && S.free(p, a)).sort((x, y) => S.bond(a, y) - S.bond(a, x))[0]; if (!b) { S.bubble(a, 'busy'); return false; }
    S.join(b, a);
    return yield* S.use(a, it, function* (slot, i) {
      const o = it.k.slots[1 - i], [x, z] = S.toWorld(it, ...o.p); it.use[1 - i] = b.id;
      try {
        if (!(yield* bring(S, a, b, 1.6))) return false;
        b.x = x; b.z = z; b.dir = it.r * PI / 2 + o.f; b.on = { it: it.id, k: 'sit', y: 0 }; b.pose = 'sit+chess';
        yield* S.act(a, { pose: 'sit+chess', mins: 45, each: d => { for (const p of [a, b]) { S.give(p, 'fun', d * .75); S.give(p, 'pals', d * .6); } } });
        const odds = .5 + (S.level(a, 'mind') - S.level(b, 'mind')) * .08, win = S.chance(odds) ? a : b, lose = win === a ? b : a;
        S.feel(win, 'won'); S.feel(lose, 'lost'); S.learn(a, 'mind', 10); S.learn(b, 'mind', 10); win.pose = 'sit+cheer'; lose.pose = 'sit+think'; S.bubble(win, 'crown'); S.sound('good', a); yield* S.wait(a, 4); S.like(a, b, S.is(lose, 'grump') ? -2 : 5); S.count('games');
      } finally { if (it.use[1 - i] === b.id) delete it.use[1 - i]; b.on = null; }
    });
  },
});
// The task of the partner, as long as they are still taking part
const part = (a, b) => b.task?.joint === a.id ? b.task : {};
// Bring the partner here
function* bring(S, a, b, gap = .9) {
  part(a, b).gen = (function* () { yield* S.reach(b, a, gap); b.here = true; while (a.task && a.task.partner === b.id) yield; })();
  b.here = false; let n = 0;
  while (!b.here) { if (!b.task || b.task.joint !== a.id || ++n > 900) return false; a.pose = a.on ? a.pose : 'idle+wave'; yield; }
  S.look(a, b.x, b.z); S.look(b, a.x, a.z); return true;
}
add('stargaze', 'Look at the stars', 'stars', 'thing', { need: { fun: 36 }, auto: S => S.night && S.weather === 'clear' ? .5 : -9, like: ['sleepy', 'book'], can: S => S.night ? true : 'The stars come out after nine in the evening.', *run(S, a, it) { return yield* S.use(a, it, function* () { yield* S.act(a, { pose: 'idle+scope', mins: 35, need: { fun: 38 }, fx: 'stars', every: 6 }); S.learn(a, 'mind', 14); S.feel(a, 'stars'); S.count('stars'); if (S.chance(.1)) { S.add('gem', 1, a); S.toast('A falling star landed in the grass. It is a gem!', 'gem', a); } }); } });
add('musicbox', 'Dance party', 'note', 'thing', {
  need: { fun: 44, pals: 22 }, auto: S => S.night ? -.6 : .03, like: ['joker', 'chatty'],
  *run(S, a, it) {
    return yield* S.use(a, it, function* () {
      yield* S.act(a, { pose: 'idle+wash', mins: 3 }); it.lit = true; S.count('parties');
      const [cx, cz] = [a.x, a.z];
      for (const b of S.all) if (b !== a && !b.stray && S.free(b, a) && Math.hypot(b.x - cx, b.z - cz) < 9 && !(b.task?.user) && S.chance(.85)) { if (b.task) S.stop(b); S.start(b, 'joindance', it); }
      try { yield* S.act(a, { pose: 'dance', mins: 34, need: { fun: 46, pals: 22 }, fx: 'notes', every: 2, noise: 'dance' }); } finally { it.lit = false; }
      S.feel(a, 'played');
    });
  },
});
add('joindance', 'Dance along', 'note', 'none', { *run(S, a, it) { const [mx, mz] = S.middle(it), [x, z] = S.freeSpot(mx, mz, 1 + Math.floor(S.rnd() * 2)); if (!(yield* S.go(a, x, z))) return false; let n = 0; while (it.lit && n < 60) { n += S.dt; a.pose = a.type === 'p' ? 'dance' : ['play', 'spin', 'bow', 'show'][Math.floor(S.t / 6 + a.id) % 4]; S.give(a, 'fun', S.dt * 1.3); S.give(a, 'pals', S.dt * .7); S.give(a, 'love', S.dt * .5); yield; } S.feel(a, 'played'); } });
const FORTUNES = ['A stranger with fur will find your door.', 'Somebody nearby is hungrier than they admit.', 'The next egg will not be the color you expect.', 'Rain soon. Take the washing in.', 'A quiet friend is thinking about you.', 'What the fox stole is under the bed.', 'You will fly before the week is over.', 'Something glitters behind the Moongate.', 'Be kind to the one with claws.', 'Tomorrow is a good day for soup.'];
thing('fortune', 'Ask the crystal', 'crystal', { need: { fun: 28 }, mins: 16, auto: .02, like: ['sleepy'], pose: 'cast', fx: 'magic', every: 2, skill: 'mind', xp: 6, done: (S, a) => S.toast(`The crystal says: “${S.pick(FORTUNES)}”`, 'crystal', a) });
thing('train', 'Practice', 'sword', { need: { fun: 24, rest: -6, clean: -8 }, mins: 30, auto: .02, like: ['bold'], pose: 'spar', prop: 'sword', noise: 'thud', skill: 'brave', xp: 14 });
thing('archery', 'Shoot arrows', 'bow', { need: { fun: 32, rest: -3 }, mins: 30, auto: .02, like: ['bold'], pose: 'bow', prop: 'bow', fx: 'arrow', every: 6, skill: 'brave', xp: 14, done: (S, a) => { if (S.chance(.3)) { S.feel(a, 'proud'); S.bubble(a, 'crown'); } } });
thing('craft', 'Make things to sell', 'hammer', { need: { fun: 8 }, mins: 50, auto: .02, home: 1, pose: 'write', prop: 'hammer', noise: 'hammer', every: 3, skill: 'craft', xp: 14, done: (S, a) => { const n = 14 + S.level(a, 'craft') * 7 + S.range(0, 12); S.earn(n, a); S.count('crafted'); S.toast(`${a.name} carved something and sold it for ${Math.round(n)} coins.`, 'coin', a); } });
thing('crafttoy', 'Carve a toy for a creature', 'ball', { need: { fun: 20 }, mins: 40, home: 1, pose: 'write', prop: 'hammer', noise: 'hammer', every: 3, skill: 'craft', xp: 14, can: S => S.pets.length > 0 || 'There is no creature to carve for yet.', done: (S, a) => { const b = S.pets.slice().sort((x, y) => x.needs.fun - y.needs.fun)[0]; if (!b) return; S.give(b, 'fun', 50); S.feel(b, 'gift'); S.like(a, b, 10); S.fx('hearts', b); S.toast(`${b.name} loves the new toy.`, 'ball', b); } });
thing('swing', 'Swing high', 'swing', { need: { fun: 40 }, mins: 25, auto: S => S.night || S.weather === 'rain' ? -9 : .1, fx: 'notes', every: 9, done: (S, a) => S.feel(a, 'played') });
thing('roast', 'Roast marshmallows', 'fire', { need: { food: 14, fun: 26, pals: 6 }, mins: 25, auto: S => S.hour > 17 ? .3 : -.2, pose: 'roast', prop: 'stick', before: (S, a, it) => { light(S, it); }, done: (S, a) => { S.feel(a, 'warm'); if (S.chance(.2)) { S.fx('fire', a); S.bubble(a, 'fire'); } } });
function light(S, it, on = true) { if (it.lit !== on) { it.lit = on; it.litAt = S.t; S.hooks.change('light'); if (on) S.sound('whoosh', { x: it.x, z: it.z }); } }
add('firestory', 'Tell a story by the fire', 'fire', 'thing', {
  need: { fun: 24, pals: 34 }, auto: S => S.hour > 18 && S.household.length > 2 ? .3 : -9, like: ['chatty', 'joker'],
  *run(S, a, it) {
    return yield* S.use(a, it, function* () {
      light(S, it); for (const b of S.all) if (b !== a && !b.stray && S.free(b, a) && !(b.task?.user) && Math.hypot(b.x - a.x, b.z - a.z) < 12) { if (b.task) S.stop(b); S.start(b, 'listen', a); }
      const f = a.dir; yield* S.act(a, { pose: 'idle+tell', mins: 40, need: { fun: 24, pals: 34 }, fx: 'story', every: 5, each: () => { a.dir = f + PI; } }); S.count('stories'); S.learn(a, 'mind', 8); for (const b of S.household) if (b.task?.act === 'listen') S.feel(b, S.chance(.25) ? 'scare' : 'warm');
    });
  },
});
thing('warm', 'Warm up by the fire', 'fire', { need: { rest: 5, fun: 12 }, mins: 25, auto: S => S.night || S.weather !== 'clear' ? .25 : -.1, pose: 'offer', before: (S, a, it) => light(S, it), done: (S, a) => { S.feel(a, 'warm'); a.feels = a.feels.filter(f => f[0] !== 'cold'); } });
thing('toast', 'Make toast', 'bowl', { need: { food: 22, fun: 5 }, mins: 14, auto: (S, a) => a.needs.food < 50 ? .1 : -9, pose: 'roast', prop: 'stick', before: (S, a, it) => { light(S, it); S.pay(1); } });
thing('watchfish', 'Watch the fish', 'fish', { need: { fun: 18 }, mins: 20, auto: .03, like: ['quiet', 'sleepy'], pose: 'think', fx: 'bubbles', every: 8 });
thing('admire', 'Admire it', 'eye', { need: { fun: 10 }, mins: 8, auto: -.02, pose: 'think', done: (S, a) => S.feel(a, 'pretty') });
thing('wish', 'Make a wish', 'coin', { need: { fun: 14 }, mins: 6, auto: -.1, pose: 'throw', before: S => { S.pay(1); }, fx: 'splash', done: (S, a) => { if (S.chance(.12)) { S.earn(60, a); S.toast('The fountain gave back sixty coins. Nobody knows why.', 'coin', a); } else if (S.chance(.2)) S.feel(a, 'wish'); } });
thing('mirror', 'Make faces', 'joker', { need: { fun: 16 }, mins: 8, auto: 0, like: ['joker'], pose: 'laugh' });
add('dressup', 'Change clothes and hair', 'shirt', 'thing', { panel: 'look', home: 1, *run(S, a, it) { return yield* S.use(a, it, function* () { a.pose = 'idle+scrub'; yield* S.wait(a, 2); S.hooks.panel('look', a); }); } });
thing('pretend', 'Play kings and dragons', 'castle', { need: { fun: 32 }, mins: 30, auto: .03, like: ['joker', 'sleepy'], pose: 'kneel+offer' });
thing('kite', 'Fly a kite', 'kite', { need: { fun: 38 }, mins: 30, auto: S => S.night || S.weather === 'storm' ? -9 : .06, pose: 'wave', fx: 'kite', every: 2 });
thing('birdwatch', 'Watch the birds', 'feather', { need: { fun: 18 }, mins: 20, auto: S => S.night ? -9 : 0, like: ['quiet', 'green'], pose: 'think', done: (S, a) => S.learn(a, 'beast', 5) });

// Garden
const cropOf = it => it.crop && FOODS[it.crop.f];
add('plant', 'Plant seeds', 'seed', 'thing', {
  home: 1, need: { fun: 8 }, auto: (S, a, it) => it.crop ? -9 : .25, like: ['green'], can: (S, a, it) => !it.crop || 'Something is growing here already.',
  options: S => CROPS.map(f => ({ arg: f, name: FOODS[f].name, icon: FOODS[f].icon, note: `Ready in about ${Math.round(FOODS[f].crop / 24 * 10) / 10} days. ${Math.ceil(FOODS[f].sell / 2)} coins.`, no: f === 'moonberry' && !S.seen.moonberry ? 'Moonberry seeds are found behind the Moongate' : '' })),
  *run(S, a, it, f) { f ||= S.pick(['carrot', 'berries', 'pepper', 'herb', 'pumpkin']); return yield* S.use(a, it, function* () { if (!S.pay(Math.ceil(FOODS[f].sell / 2))) return false; yield* S.act(a, { pose: 'kneel+pick', mins: 10, need: { fun: 8 } }); it.crop = { f, g: 0, w: 60, boost: 1 + S.level(a, 'garden') * .06 + (S.is(a, 'green') ? .25 : 0) }; S.learn(a, 'garden', 8); S.count('planted'); S.hooks.change('crop', it); }); },
});
thing('water', 'Water it', 'water', { need: { fun: 5 }, mins: 7, auto: (S, a, it) => it.crop && it.crop.w < 35 && it.crop.g < 100 ? .4 : -9, like: ['green'], home: 1, can: (S, a, it) => !!it.crop || 'Nothing is planted here.', pose: 'water', prop: 'can', fx: 'splash', every: 2, noise: 'splash', done: (S, a, it) => { if (it.crop) it.crop.w = 100; S.learn(a, 'garden', 6); S.hooks.change('crop', it); } });
thing('harvest', 'Harvest', 'basket', { need: { fun: 14 }, mins: 9, auto: (S, a, it) => it.crop?.g >= 100 ? .7 : -9, home: 1, can: (S, a, it) => it.crop?.g >= 100 || 'It is not ripe yet.', pose: 'kneel+pick', done: (S, a, it) => { if (!it.crop) return; const n = 2 + Math.floor(S.level(a, 'garden') / 3) + (S.chance(.3) ? 1 : 0); S.add(it.crop.f, n, a); it.crop = null; S.learn(a, 'garden', 12); S.count('harvested', n); S.hooks.change('crop', it); S.sound('pop', a); } });
thing('talkplant', 'Talk to the plant', 'chat', { need: { pals: 10, fun: 6 }, mins: 10, auto: (S, a, it) => it.crop && a.needs.pals < 40 ? .05 : -9, like: ['green'], can: (S, a, it) => !!it.crop || 'Nothing is planted here.', pose: 'talk', done: (S, a, it) => { if (it.crop) it.crop.g = Math.min(100, it.crop.g + 6); S.hooks.change('crop', it); } });
thing('pickapple', 'Pick apples', 'apple', { need: { fun: 8, food: 4 }, mins: 10, auto: (S, a, it) => (it.pickedOn || 0) < S.day ? .2 : -9, home: 1, can: (S, a, it) => (it.pickedOn || 0) < S.day || 'No more apples until tomorrow.', pose: 'cheer', done: (S, a, it) => { it.pickedOn = S.day; S.add('apple', 3 + (S.is(a, 'green') ? 1 : 0), a); S.learn(a, 'garden', 6); S.hooks.change('crop', it); } });
thing('honey', 'Collect honey', 'honey', { need: { fun: 6 }, mins: 14, auto: (S, a, it) => (it.pickedOn || 0) < S.day ? .1 : -9, home: 1, can: (S, a, it) => (it.pickedOn || 0) < S.day || 'The bees need until tomorrow.', pose: 'pick', done: (S, a, it) => { it.pickedOn = S.day; S.add('honey', 1 + (S.chance(.4) ? 1 : 0), a); if (S.chance(.12)) { S.bubble(a, 'angry'); S.feel(a, 'scare'); S.fx('smoke', a); } } });
thing('fish', 'Go fishing', 'fish', { need: { fun: 28 }, mins: 35, auto: .08, like: ['quiet', 'green'], home: 1, pose: 'roast', prop: 'rod', done: (S, a) => { const n = S.chance(.75) ? 1 + (S.chance(.35) ? 1 : 0) : 0; if (n) S.add('fish', n, a); else S.bubble(a, 'boot'); if (S.chance(.05)) { S.add('gem', 1, a); S.toast('There was a gem in the fish!', 'gem', a); } S.count('fished', n); } });
thing('wade', 'Splash about', 'water', { need: { fun: 30, clean: 14 }, mins: 20, auto: S => S.night || S.weather !== 'clear' ? -9 : .02, like: ['joker'], pose: 'jump', whole: 1, fx: 'splash', every: 1.5, noise: 'splash' });
thing('feedfish', 'Feed the fish', 'fish', { need: { fun: 10 }, mins: 8, auto: 0, pose: 'offer' });
thing('smell', 'Smell the flowers', 'flower', { need: { fun: 10 }, mins: 6, auto: S => S.night ? -9 : -.02, pose: 'kneel+offer' });
thing('pickflowers', 'Pick a bouquet for someone', 'flower', { need: { fun: 8 }, mins: 10, home: 1, pose: 'kneel+pick', options: (S, a) => S.people.concat(S.guest || []).filter(p => p !== a).map(p => ({ arg: p.id, name: p.name, icon: 'heart' })), can: S => S.people.length > 1 || !!S.guest || 'There is nobody to give them to.', done: (S, a, it, id) => { const b = S.who(id); if (b) S.order(a, 'giveflowers', b); } });
add('clean', 'Clean it up', 'broom', 'thing', { need: { fun: -2 }, home: 1, auto: (S, a) => S.is(a, 'neat') ? .7 : .12, *run(S, a, it) { const [x, z] = [it.x + .5, it.z + .5]; const p = S.nearTo(a, { x, z }, .75); if (!(yield* S.go(a, ...p))) return false; S.look(a, x, z); yield* S.act(a, { pose: 'idle+sweep', prop: 'broom', mins: 7, noise: 'sweep' }); S.items = S.items.filter(i => i !== it); S.hooks.change('items'); S.fx('sparkle', { x, z, y: .1 }); S.count('cleaned'); } });

// For creatures, by people
thing('fillbowl', 'Fill the bowl', 'bowl', { mins: 5, home: 1, auto: (S, a, it) => (it.full || 0) < 1 && S.pets.length ? .5 : -9, like: ['beast'], can: (S, a, it) => (it.full || 0) < 3 || 'The bowl is full.', pose: 'kneel+offer', before: S => { S.pay(3); }, done: (S, a, it) => { it.full = 4; S.learn(a, 'beast', 4); S.hooks.change('items'); S.sound('pour', a); } });
const EGG = (S, a, it) => !!it.egg || 'There is no egg in this nest.';
const egg = (id, name, icon, o) => thing(id, name, icon, { home: 1, can: (S, a, it) => !it.egg ? 'There is no egg in this nest.' : it.egg.ready ? 'It is hatching!' : true, auto: (S, a, it) => it.egg && !it.egg.ready && (it.egg.love ?? 50) < 60 ? .3 : -9, like: ['beast'], ...o, done: (S, a, it) => { if (!it.egg) return; it.egg.p = Math.min(100, it.egg.p + o.p); it.egg.love = Math.min(100, (it.egg.love ?? 50) + 25); it.egg.pals = it.egg.pals || {}; it.egg.pals[a.id] = (it.egg.pals[a.id] || 0) + 1; it.egg.care = it.egg.care || {}; it.egg.care[id] = (it.egg.care[id] || 0) + 1; S.learn(a, 'beast', 8); S.fx('hearts', a); S.bubble(a, S.pick(['heart', 'paw', 'star'])); S.count('eggcare'); if (S.chance(.4)) S.toast(S.pick(EGGSAYS), 'egg', a); } });
const EGGSAYS = ['Something inside the egg tapped back.', 'The egg rocked a little.', 'It is warm. Warmer than before.', 'A tiny scratch, and then silence.', 'The egg hums when you hum.', 'You can see a shadow curled up in there.'];
egg('warmegg', 'Keep the egg warm', 'warm', { mins: 25, p: 7, pose: 'kneel+hug', need: { fun: 8 } });
egg('singegg', 'Sing to the egg', 'note', { mins: 16, p: 5, pose: 'kneel+tell', fx: 'notes', every: 3, need: { fun: 14 } });
egg('turnegg', 'Turn the egg', 'turn', { mins: 6, p: 3, pose: 'kneel+wash' });
egg('readegg', 'Read to the egg', 'book', { mins: 25, p: 5, pose: 'kneel+read', prop: 'book', need: { fun: 18 } });
add('groompet', 'Brush a creature here', 'brush', 'thing', { home: 1, can: S => S.pets.length > 0 || 'You have no creature yet.', options: S => S.pets.map(p => ({ arg: p.id, name: p.name, icon: 'paw', note: p.needs.clean < 40 ? 'Needs it badly' : '' })), *run(S, a, it, id) { const b = S.who(id); if (!b || b.asleep || b.away) return false; const near = S.beside(it)[0]; if (!near || !S.free(b, a)) { S.bubble(a, 'busy'); return false; } S.join(b, a); if (!(yield* S.go(a, near[0], near[1])) || !(yield* bring(S, a, b, .8))) return false; b.pose = 'purr'; yield* S.act(a, { pose: 'idle+brush', prop: 'brush', mins: 20, fx: 'sparkle', every: 4, each: d => { S.give(b, 'clean', d * 3.6); S.give(b, 'love', d * 1.2); } }); S.like(a, b, 7); S.learn(a, 'beast', 10); } });
add('playpets', 'Call everyone to play', 'ball', 'thing', { home: 1, need: { fun: 34 }, can: S => S.pets.length > 0 || 'You have no creature yet.', *run(S, a, it) { return yield* S.use(a, it, function* () { yield* S.act(a, { pose: 'idle+call', mins: 3, noise: 'whistle' }); for (const b of S.pets) if (S.free(b, a)) { if (b.task) S.stop(b); S.start(b, 'joinplay', it); } yield* S.act(a, { pose: 'idle+throw', prop: 'ball', mins: 25, need: { fun: 34 } }); for (const b of S.pets) if (b.task?.act === 'joinplay') { S.like(a, b, 4); S.feel(b, 'played'); } S.count('playpet'); }); } });
add('joinplay', 'Play along', 'ball', 'none', { *run(S, b, it) { const [mx, mz] = S.middle(it), [x, z] = S.freeSpot(mx, mz, 1 + b.id % 2); if (!(yield* S.go(b, x, z, { run: 1 }))) return false; yield* S.act(b, { pose: S.pick(['play', 'spin', 'bow']), mins: 20, need: { fun: 45, love: 12 } }); } });
add('haven', 'See who needs a home', 'paw', 'thing', { panel: 'haven', *run(S, a, it) { return yield* S.use(a, it, function* () { a.pose = 'idle+think'; yield* S.wait(a, 1.5); S.hooks.panel('haven', a); }); } });
add('explore', 'Go through the Moongate', 'gate', 'thing', {
  home: 1, can: (S, a) => a.needs.rest < 20 ? 'Too tired for an adventure.' : a.needs.food < 15 ? 'Too hungry for an adventure.' : true,
  *run(S, a, it) { return yield* S.use(a, it, function* () { yield* S.act(a, { pose: 'idle+cast', mins: 4, fx: 'magic', every: 1 }); S.sound('magic', a); S.fx('portal', it); S.hooks.panel('gate', a); }); },
});

add('borrow', 'Fly on the gate griffin', 'wing', 'thing', {
  home: 1, auto: -9, can: (S, a) => S.weather === 'storm' ? 'Not in a storm.' : a.needs.rest < 10 ? 'Too tired.' : true,
  *run(S, a, it) { return yield* S.use(a, it, function* () { yield* S.act(a, { pose: 'idle+call', mins: 3, noise: 'whistle' }); S.fx('feather', it); S.hooks.panel('soar', { a, b: { kind: 'griffin', coat: 1, g: 1 } }); }); },
});

// ---------- With creatures ----------
// The housemate walks up, the creature waits, and both do their part.
function beast(id, name, icon, o) {
  add(id, name, icon, 'beast', {
    can: (S, a, b) => b.stray ? 'It is too shy for that.' : b.asleep && !o.asleep ? `${b.name} is asleep.` : b.away ? 'Not at home.' : o.if ? o.if(S, a, b) : true,
    *run(S, a, b, arg) {
      if (!o.asleep && !S.free(b, a)) { S.bubble(a, 'busy'); return false; }
      if (!(yield* S.reach(a, b, o.gap || (.45 + .5 * BEASTS[b.kind].size * (.4 + b.g * .6))))) return false;
      if (!o.asleep) { if (!S.free(b, a)) return false; S.join(b, a); S.look(b, a.x, a.z); }
      S.look(a, b.x, b.z); if (o.whole) return yield* o.whole(S, a, b, arg);
      if (!o.asleep) b.pose = typeof o.pet === 'function' ? o.pet(b) : o.pet || 'purr';
      if (o.before && o.before(S, a, b, arg) === false) return false;
      const low = S.small(b) || b.g < .35;
      yield* S.act(a, { pose: o.pose || (low ? 'kneel+pet' : 'idle+pet'), prop: o.prop, mins: o.mins || 12, need: o.need, fx: o.fx || 'hearts', every: o.every || 4, noise: o.noise, each: d => { for (const n in o.gives || {}) S.give(b, n, o.gives[n] * d / (o.mins || 12)); } });
      const m = mannerOf(b); S.like(a, b, (o.bond ?? 5) * (o.loves?.includes(m) ? 1.6 : o.hates?.includes(m) ? .4 : 1)); S.learn(a, 'beast', o.xp || 6); S.feel(a, 'creature'); S.count('petcare');
      o.done?.(S, a, b, arg);
    }, ...o, if: undefined, options: o.options,
  });
}
const want = (S, a, b, n) => (100 - b.needs[n]) / 100;
beast('petit', 'Pet', 'hand', { mins: 10, need: { fun: 14, pals: 10 }, gives: { love: 26 }, auto: (S, a, b) => .1 + want(S, a, b, 'love') * .5, like: ['beast', 'grump'], loves: ['cuddly'], hates: ['shy'], noise: 'pet', every: 5 });
beast('cuddle', 'Cuddle', 'heart', { mins: 16, need: { fun: 16, pals: 16 }, gives: { love: 42 }, auto: (S, a, b) => S.small(b) && S.bond(a, b) > 20 ? .1 + want(S, a, b, 'love') * .6 : -9, like: ['beast'], loves: ['cuddly'], hates: ['wild'], if: (S, a, b) => !S.small(b) ? `${b.name} is too big to pick up.` : S.bond(a, b) >= 15 || `${b.name} does not trust you enough yet.`, pose: 'idle+cuddle', pet: 'sleep', bond: 8, before: (S, a, b) => { b.held = a.id; }, done: (S, a, b) => { b.held = null; S.feel(a, 'hug'); }, noise: 'pet' });
beast('hugbig', 'Hug its neck', 'heart', { mins: 10, need: { fun: 14, pals: 16 }, gives: { love: 34 }, auto: (S, a, b) => !S.small(b) && S.bond(a, b) > 30 ? .1 + want(S, a, b, 'love') * .5 : -9, if: (S, a, b) => S.small(b) ? 'Too small. Try a cuddle.' : S.bond(a, b) >= 25 || `${b.name} does not trust you enough yet.`, pose: 'idle+hug', pet: 'nuzzle', bond: 7, gap: .8, noise: 'pet' });
beast('fetch', 'Play fetch', 'ball', {
  need: { fun: 26 }, gives: { fun: 50 }, auto: (S, a, b) => .05 + want(S, a, b, 'fun') * .7, like: ['beast', 'joker'],
  *whole(S, a, b) {
    for (let i = 0; i < 3; i++) {
      S.look(a, b.x, b.z); b.pose = 'bow'; yield* S.act(a, { pose: 'idle+throw', prop: 'ball', mins: 2 });
      let spot = null; for (let k = 0; k < 12 && !spot; k++) { const t = S.range(0, PI * 2), r = S.range(3, 6), x = a.x + Math.sin(t) * r, z = a.z + Math.cos(t) * r; if (S.walkable(Math.floor(x), Math.floor(z)) && S.roomAt(x, z) === S.roomAt(a.x, a.z) && S.route(b.x, b.z, x, z)) spot = [x, z]; }
      if (!spot) spot = S.freeSpot(a.x, a.z, 1); S.look(a, ...spot); S.fx('ball', a, { to: spot }); S.sound('throw', a);
      part(a, b).gen = (function* () { yield* S.go(b, spot[0], spot[1], { run: 1 }); b.prop = 'ball'; b.pose = 'eat'; yield* S.wait(b, 1); yield* S.reach(b, a, .8); b.prop = null; b.got = true; while (a.task?.partner === b.id) yield; })(); b.got = false;
      let n = 0; while (!b.got && n++ < 400) { a.pose = 'idle+cheer'; S.look(a, b.x, b.z); yield; }
      S.give(b, 'fun', 17); S.give(b, 'love', 5); S.give(a, 'fun', 9); S.fx('hearts', b);
    }
    S.like(a, b, 7); S.learn(a, 'beast', 8); S.feel(a, 'creature'); S.feel(b, 'played'); S.count('playpet'); S.count('petcare');
  },
});
beast('tease', 'Play tug and wrestle', 'claw', { mins: 14, need: { fun: 24, clean: -8 }, gives: { fun: 40 }, auto: (S, a, b) => want(S, a, b, 'fun') * .5 - .05, like: ['bold', 'joker'], loves: ['wild', 'brave', 'cheeky'], hates: ['shy', 'lazy'], pose: 'idle+spar', pet: 'play', done: (S, a, b) => { S.feel(b, 'played'); S.count('playpet'); } });
beast('feed', 'Give a treat', 'treat', {
  mins: 7, gives: { food: 26, love: 10 }, auto: (S, a, b) => b.needs.food < 35 ? .6 : -9, like: ['beast', 'cook'], loves: ['greedy'], pet: 'beg', pose: 'idle+offer',
  options: (S, a, b) => { const fav = BEASTS[b.kind].eats; return [{ arg: '', name: 'Biscuit', icon: 'treat', note: '2 coins' }, ...FOOD_IDS.filter(f => !['gem', 'herb'].includes(f) && S.stock[f] > 0).map(f => ({ arg: f, name: FOODS[f].name, icon: FOODS[f].icon, note: f === fav && b.knows?.fav ? 'Favorite!' : '' }))]; },
  before: (S, a, b, f) => { if (f) S.stock[f]--; else S.pay(2); S.hooks.change('stock'); },
  done: (S, a, b, f) => { b.pose = 'eat'; S.sound('munch', b); S.feel(b, 'treat'); if (f && f === BEASTS[b.kind].eats) { S.like(a, b, 9); S.give(b, 'love', 20); S.fx('hearts', b, { big: 1 }); if (!b.knows?.fav) { b.knows = { ...b.knows, fav: 1 }; S.toast(`${b.name} loves ${FOODS[f].name.toLowerCase()}!`, FOODS[f].icon, b); } } },
});
beast('brushit', 'Brush', 'brush', { mins: 16, need: { fun: 6 }, gives: { clean: 45, love: 14 }, auto: (S, a, b) => want(S, a, b, 'clean') * .7 - .1, like: ['beast', 'neat'], prop: 'brush', pose: 'idle+brush', fx: 'sparkle' });
beast('washpet', 'Give a bath', 'bath', { mins: 22, need: { clean: -10, fun: 8 }, gives: { clean: 95 }, auto: (S, a, b) => b.needs.clean < 30 ? .5 : -9, like: ['beast', 'neat'], pose: 'kneel+wash', fx: 'bubbles', every: 1.5, noise: 'splash', pet: b => ['cat', 'fox', 'wingcat', 'ember', 'phoenix'].includes(b.kind) ? 'sad' : 'purr', bond: 3, done: (S, a, b) => { b.pose = 'shake'; S.fx('splash', b); S.feel(b, 'bath'); if (['cat', 'wingcat'].includes(b.kind)) { S.bubble(b, 'angry'); S.like(a, b, -2); } if (S.chance(.3)) S.mess('puddle', b.x, b.z); } });
beast('trick', 'Teach a trick', 'whistle', {
  need: { fun: 16 }, auto: (S, a, b) => b.g > .2 && Object.keys(b.tricks).length < 6 ? .0 : -9, like: ['beast', 'book'],
  options: (S, a, b) => TRICKS.map((t, i) => ({ arg: i, name: t.name, icon: 'star', note: (b.tricks[t.id] || 0) >= 100 ? 'Knows it well' : b.tricks[t.id] ? `Learned ${Math.round(b.tricks[t.id])} out of 100` : 'New' })),
  *whole(S, a, b, arg) {
    const t = TRICKS[arg ?? S.pick(TRICKS.map((q, i) => i).filter(i => (b.tricks[TRICKS[i].id] || 0) < 100)) ?? 0], m = mannerOf(b);
    for (let i = 0; i < 4; i++) {
      S.look(a, b.x, b.z); b.pose = i ? 'sit' : 'idle'; yield* S.act(a, { pose: 'idle+point', mins: 2.5, noise: 'whistle', every: 9 });
      const got = S.chance(.3 + (b.tricks[t.id] || 0) / 130 + S.bond(a, b) / 400 + S.level(a, 'beast') * .03 + (m === 'clever' ? .25 : m === 'lazy' ? -.15 : 0));
      if (got) { b.pose = t.pose; if (t.id === 'call') S.sound(BEASTS[b.kind].sound, b); yield* S.act(a, { pose: 'idle+clap', mins: 3 }); b.tricks[t.id] = Math.min(100, (b.tricks[t.id] || 0) + 9 + S.level(a, 'beast') + (m === 'clever' ? 6 : 0)); S.fx('sparkle', b); }
      else { b.pose = S.pick(['groom', 'sniff', 'lie', 'play']); S.bubble(b, 'question'); yield* S.act(a, { pose: 'idle+think', mins: 3 }); b.tricks[t.id] = Math.min(100, (b.tricks[t.id] || 0) + 3); }
    }
    S.give(b, 'fun', 14); S.give(b, 'love', 8); S.give(b, 'rest', -4); S.give(a, 'fun', 14); S.like(a, b, 5); S.learn(a, 'beast', 14); S.count('taught');
    if (b.tricks[t.id] >= 100 && !b.knows?.[t.id]) { b.knows = { ...b.knows, [t.id]: 1 }; S.toast(`${b.name} has mastered “${t.name}”!`, 'star', b); S.count('mastered'); S.feel(a, 'proud'); S.sound('level', a); }
  },
});
beast('perform', 'Put on a show', 'crown', {
  need: { fun: 24, pals: 10 }, if: (S, a, b) => Object.values(b.tricks).filter(v => v >= 40).length >= 2 || 'Teach it at least two tricks first.',
  *whole(S, a, b) {
    for (const p of S.people) if (p !== a && S.free(p, a) && !p.task?.user && Math.hypot(p.x - a.x, p.z - a.z) < 14) { if (p.task) S.stop(p); S.start(p, 'listen', a); }
    let score = 0; const known = TRICKS.filter(t => (b.tricks[t.id] || 0) >= 40);
    for (const t of known.slice(0, 5)) { yield* S.act(a, { pose: 'idle+cheer', mins: 1.5 }); const ok = S.chance((b.tricks[t.id] || 0) / 100 + .1); b.pose = ok ? t.pose : 'groom'; if (ok) { score++; S.fx('sparkle', b, { big: 1 }); S.sound('good', b); } else S.bubble(b, 'question'); yield* S.act(a, { pose: 'idle+point', mins: 3 }); }
    b.pose = 'bow'; yield* S.act(a, { pose: 'idle+cheer', mins: 3 }); const n = score * 14 + (b.g >= 1 ? 10 : 0); S.earn(n, a); S.like(a, b, 6); S.feel(b, 'praise'); S.feel(a, 'proud'); S.give(b, 'rest', -10); S.count('shows'); S.toast(`What a show! ${b.name} earned ${n} coins.`, 'crown', b);
  },
});
beast('praise', 'Praise', 'star', { mins: 5, gives: { love: 14 }, need: { pals: 4 }, auto: 0, pet: 'show', pose: 'idle+clap', bond: 3, done: (S, a, b) => S.feel(b, 'praise') });
beast('scoldit', 'Tell off', 'no', { mins: 5, auto: (S, a, b) => b.naughty > S.t - 30 ? .8 : -9, like: ['neat', 'grump'], pet: 'shy', pose: 'idle+argue', fx: 'puff', bond: -4, loves: [], done: (S, a, b) => { b.naughty = 0; b.goodUntil = S.t + 1440; S.feel(b, 'scold'); } });
beast('sing', 'Sing a lullaby', 'note', { mins: 14, gives: { rest: 12, love: 18 }, need: { fun: 10 }, auto: (S, a, b) => S.night && b.needs.rest < 50 ? .4 : -9, like: ['artist'], pet: 'lie', pose: 'kneel+tell', fx: 'notes', noise: 'hum', done: (S, a, b) => { S.learn(a, 'music', 6); if (b.needs.rest < 70) b.needs.rest -= 25, S.toast(`${b.name} can hardly keep its eyes open.`, 'sleep', b); } });
beast('secret', 'Tell it a secret', 'chat', { mins: 10, gives: { love: 16 }, need: { pals: 20 }, auto: (S, a, b) => S.bond(a, b) > 40 ? .05 : -9, like: ['quiet', 'grump'], pet: 'sit', pose: 'kneel+talk', bond: 6, fx: 'story' });
beast('dress', 'Put something on it', 'bow2', { mins: 6, options: (S, a, b) => WEARS.map((w, i) => ({ arg: i, name: w.name, icon: i ? 'bow2' : 'no', note: i && b.wear !== i ? '15 coins' : '', no: i === 5 && !BEASTS[b.kind].ride ? 'Only for creatures you can ride' : '' })), pet: 'sit', done: (S, a, b, i) => { if (i && b.wear !== i && !S.pay(15)) return; b.wear = i || 0; S.hooks.change('wear', b); S.fx('sparkle', b); S.count('dressed'); } });
beast('heal', 'Give medicine', 'herb', { mins: 10, auto: (S, a, b) => b.ill && (S.potions?.mend || S.stock.herb > 0) ? 2.5 : -9, if: (S, a, b) => !b.ill ? `${b.name} is perfectly well.` : S.potions?.mend || S.stock.herb > 0 || 'You need herbs from the garden, or a mending potion.', pet: 'sad', pose: 'kneel+offer', before: S => { if (S.potions?.mend) S.potions.mend--; else S.stock.herb--; S.hooks.change('stock'); }, done: (S, a, b) => { b.ill = false; for (const n of ['food', 'love', 'clean']) b.needs[n] = Math.max(b.needs[n], 45); S.like(a, b, 12); S.fx('magic', b); S.count('healed'); S.toast(`${b.name} feels better already.`, 'herb', b); } });
beast('potion', 'Use a potion', 'potion', { mins: 6, if: S => POTIONS.some(p => S.potions?.[p.id]) || 'Brew a potion in a cauldron first.', options: (S, a, b) => POTIONS.map((p, i) => ({ arg: p.id, name: p.name, icon: 'potion', note: p.about, no: !S.potions?.[p.id] ? 'None left' : p.id === 'grow' && b.g >= 1 ? 'Already grown' : p.id === 'mend' && !b.ill ? 'Not ill' : '' })), pose: 'idle+offer', pet: 'eat', fx: 'magic', done: (S, a, b, id) => { if (!S.potions?.[id]) return; S.potions[id]--; S.sound('magic', b); if (id === 'grow') { b.g = Math.min(1, b.g + .25); S.toast(`${b.name} grew right before your eyes.`, 'potion', b); S.onGrow?.(b); } if (id === 'mend') b.ill = false; if (id === 'spark') b.needs.rest = 100; if (id === 'coat') { const c = BEASTS[b.kind].coats; b.coat = (b.coat + 1 + Math.floor(S.rnd() * (c.length - 1))) % c.length; S.hooks.change('coat', b); } S.hooks.change('stock'); } });
beast('askgift', 'Ask for its gift', 'magic', { mins: 4, need: {}, auto: false, if: (S, a, b) => b.g < .3 ? 'It is still too little.' : S.bond(a, b) < 25 ? `${b.name} does not trust you enough yet.` : (b.giftAt || -999) > S.t - 240 ? `${b.name} needs a rest from that.` : true, pose: 'idle+point', done: (S, a, b) => { S.free(b, a); a.task.partner = null; b.queue.unshift({ act: 'gift', target: null, icon: 'magic', name: 'Use its gift' }); } });
const rideCheck = (S, a, b, fly) => !BEASTS[b.kind].ride ? 'Nobody can ride that.' : fly && !BEASTS[b.kind].fly ? 'It cannot fly.' : b.g < 1 ? `${b.name} is not grown up yet.` : S.bond(a, b) < 35 ? `${b.name} does not trust you enough yet.` : b.needs.rest < 15 ? 'Too tired.' : true;
beast('ride', 'Ride', 'saddle', {
  need: { fun: 40 }, auto: (S, a, b) => rideCheck(S, a, b) === true && !S.night ? .1 : -9, like: ['bold', 'beast'], if: (S, a, b) => rideCheck(S, a, b),
  *whole(S, a, b) {
    a.riding = b.id; a.pose = 'ride+reins'; const back = () => { a.x = b.x; a.z = b.z; a.dir = b.dir; };
    part(a, b).gen = (function* () { for (let i = 0; i < 7; i++) { let p = null; for (let k = 0; k < 20 && !p; k++) { const x = S.range(LOT.x0 + 1, LOT.x1 - 1), z = S.range(LOT.z0 + 1, LOT.z1 - 1); if (S.walkable(Math.floor(x), Math.floor(z)) && S.roomAt(x, z) < 0 && Math.hypot(x - b.x, z - b.z) > 6) p = [x, z]; } if (p) yield* S.go(b, p[0], p[1], { run: 1 }); } b.rode = true; while (a.task?.partner === b.id) { b.pose = 'idle'; yield; } })(); b.rode = false;
    let n = 0; try { while (!b.rode && n++ < 2500) { back(); a.pose = 'ride+reins'; S.give(a, 'fun', S.dt * 1.2); S.give(b, 'fun', S.dt * .8); S.give(b, 'rest', -S.dt * .15); yield; } } finally { a.riding = null; [a.x, a.z] = S.nearTo(b, b, .9); }
    S.like(a, b, 8); S.learn(a, 'brave', 10); S.feel(a, 'creature'); S.count('rides');
  },
});
beast('soar', 'Take the reins and fly', 'reins', {
  auto: -9, if: (S, a, b) => S.weather === 'storm' ? 'Not in a storm.' : rideCheck(S, a, b, 1),
  *whole(S, a, b) { b.pose = 'show'; S.sound('wings', b); S.fx('sparkle', b); yield* S.wait(a, 2); S.hooks.panel('soar', { a, b }); },
});
beast('fly', 'Fly together', 'wing', {
  need: { fun: 60 }, auto: (S, a, b) => rideCheck(S, a, b, 1) === true && S.weather !== 'storm' ? .15 : -9, like: ['bold', 'sleepy'], if: (S, a, b) => S.weather === 'storm' ? 'Not in a storm.' : rideCheck(S, a, b, 1),
  *whole(S, a, b) {
    if (S.roomAt(b.x, b.z) >= 0) { // out of the house first
      const door = outside(S, b); if (!door) return false; part(a, b).gen = (function* () { yield* S.go(b, door[0], door[1]); b.out = true; while (a.task?.partner === b.id) yield; })(); b.out = false; let n = 0; while (!b.out && n++ < 1500) yield; if (!(yield* S.reach(a, b, 1))) return false;
    }
    a.riding = b.id; part(a, b).gen = flight(S, b, 55, () => a.task?.partner === b.id); b.landed = false; S.sound('wings', b);
    let n = 0; try { while (!b.landed && n++ < 3000) { a.x = b.x; a.z = b.z; a.dir = b.dir; a.pose = b.high ? (Math.floor(S.t / 9) % 3 ? 'ride+reins' : 'ride+cheer') : 'ride+reins'; S.give(a, 'fun', S.dt * 1.3); S.give(b, 'fun', S.dt); S.give(b, 'rest', -S.dt * .2); yield; } } finally { a.riding = null; [a.x, a.z] = S.nearTo(b, b, .95); }
    S.like(a, b, 10); S.learn(a, 'brave', 16); S.feel(a, 'flew'); S.feel(b, 'flew'); S.count('flights');
  },
});
function outside(S, b) { for (let k = 0; k < 60; k++) { const x = S.range(LOT.x0 + 1, LOT.x1 - 1), z = S.range(12, 20); if (S.walkable(Math.floor(x), Math.floor(z)) && S.roomAt(x, z) < 0 && S.route(b.x, b.z, x, z)) return [x, z]; } return null; }
// Up, twice around the house, and down again
function* flight(S, b, mins, on) {
  const x0 = b.x, z0 = b.z, cx = 13, cz = 10, r0 = Math.hypot(x0 - cx, z0 - cz) || 1, a0 = Math.atan2(x0 - cx, z0 - cz), turns = 2 * PI * 2; let t = 0; const top = S.range(4.6, 6.2);
  while (t < 1) {
    yield; t = Math.min(1, t + S.dt / mins); const up = Math.min(1, t / .16), down = Math.min(1, (1 - t) / .16), h = Math.min(up, down), e = h * h * (3 - 2 * h), q = a0 + turns * t, r = r0 + (10.5 + Math.sin(t * 9) * 1.4 - r0) * e;
    const X = cx + Math.sin(q) * r * 1.15 * (1 - (1 - e) * .13), Z = cz + Math.cos(q) * r * .86 + (z0 - cz - Math.cos(a0) * r0 * .86) * (1 - e); if (t < 1) b.dir = Math.atan2(X - b.x || .001, Z - b.z || .001);
    b.x = t < 1 ? X : x0; b.z = t < 1 ? Z : z0; b.y = e * top + Math.sin(t * 40) * .15 * e; b.pose = 'fly'; b.high = e > .8; b.poseO = { flap: .55 + .45 * Math.sin(t * 17) };
  }
  b.y = 0; b.high = false; b.poseO = null; b.landed = true; b.pose = 'idle'; S.sound('land', b); while (on()) yield;
}
beast('wakeit', 'Wake up', 'sun', { asleep: 1, mins: 3, auto: false, if: (S, a, b) => b.asleep || 'It is awake.', bond: -1, pose: 'kneel+pet', done: (S, a, b) => { b.wake = true; } });
beast('tuck', 'Tuck in', 'sleep', { asleep: 1, mins: 6, auto: (S, a, b) => b.asleep && S.night && a.tucked !== S.day + '-' + b.id ? .15 : -9, like: ['beast'], if: (S, a, b) => b.asleep || 'It is not asleep.', pose: 'kneel+pet', bond: 5, done: (S, a, b) => { a.tucked = S.day + '-' + b.id; S.feel(b, 'trust'); } });
beast('followme', 'Come with me', 'paw', { mins: 1, pose: 'idle+call', noise: 'whistle', bond: 0, done: (S, a, b) => { a.task.partner = null; S.stop(b); S.start(b, 'follow', a, { user: true }); } });
beast('rubbelly', 'Rub its belly', 'paw', { mins: 11, need: { fun: 16, pals: 12 }, gives: { love: 34, fun: 10 }, auto: (S, a, b) => S.bond(a, b) > 40 && b.kind !== 'pony' && b.kind !== 'unicorn' ? .08 + want(S, a, b, 'love') * .5 : -9, if: (S, a, b) => S.bond(a, b) >= 35 || `${b.name} does not trust you that much yet.`, loves: ['cuddly', 'lazy'], pose: 'kneel+pet', pet: 'belly', bond: 7, noise: 'pet', done: (S, a, b) => { if (mannerOf(b) === 'cheeky' && S.chance(.5)) { b.pose = 'play'; S.bubble(b, 'claw'); } } });
beast('dancepet', 'Dance with it', 'note', { mins: 16, need: { fun: 30 }, gives: { fun: 34, love: 12 }, auto: (S, a, b) => S.mood(a) > 60 ? .06 : -9, like: ['artist', 'joker'], pose: 'dance', pet: b => S_BIG(b) ? 'spin' : 'beg', fx: 'notes', every: 2.5, noise: 'dance', bond: 5, done: (S, a, b) => { b.pose = 'bow'; S.feel(b, 'played'); S.count('playpet'); } });
const S_BIG = b => BEASTS[b.kind].size > 1.3 || b.g > .6;
beast('hideseek', 'Play hide and seek', 'eye', {
  need: { fun: 36 }, gives: { fun: 46 }, auto: (S, a, b) => S.night ? -9 : .02 + want(S, a, b, 'fun') * .4, like: ['joker', 'beast'], loves: ['cheeky'],
  *whole(S, a, b) {
    const to = far(S, b); b.hid = false; part(a, b).gen = (function* () { yield* S.go(b, ...to, { run: 1 }); b.hid = true; while (a.task?.partner === b.id) { b.pose = 'crouch'; yield; } })();
    let n = 0; a.pose = 'idle+count'; while (!b.hid && n++ < 300) yield; yield* S.wait(a, 2);
    for (let i = 0; i < 2; i++) { const p = far(S, a); if (Math.hypot(p[0] - b.x, p[1] - b.z) < 2.5) continue; yield* S.go(a, ...p); yield* S.act(a, { pose: 'idle+shade', mins: 4 }); S.bubble(a, 'question'); }
    if (!(yield* S.reach(a, b, 1.1))) return false; S.look(a, b.x, b.z); S.bubble(b, 'star'); S.fx('sparkle', b); b.pose = 'play'; yield* S.act(a, { pose: 'idle+cheer', mins: 4 }); S.give(a, 'fun', 32); S.give(b, 'fun', 42); S.like(a, b, 7); S.feel(b, 'played'); S.count('playpet');
  },
});
beast('race', 'Race it', 'flag', { need: { fun: 34, rest: -8 }, auto: (S, a, b) => S.roomAt(a.x, a.z) < 0 ? .02 : -9, like: ['bold'], *whole(S, a, b) { let p = null; for (let k = 0; k < 30 && !p; k++) { const x = S.range(LOT.x0 + 1, LOT.x1 - 1), z = S.range(LOT.z0 + 1, LOT.z1 - 1); if (S.walkable(Math.floor(x), Math.floor(z)) && S.roomAt(x, z) < 0 && Math.hypot(x - a.x, z - a.z) > 8 && S.route(a.x, a.z, x, z)) p = [x, z]; } if (!p) return false; b.pose = 'bow'; yield* S.act(a, { pose: 'idle+cheer', mins: 2 }); b.first = false; part(a, b).gen = (function* () { yield* S.go(b, p[0], p[1], { run: 1 }); b.first = true; while (a.task?.partner === b.id) yield; })(); yield* S.go(a, p[0] + .4, p[1] + .3, { run: 1 }); const won = !b.first; a.pose = won ? 'jump' : 'idle+clap'; b.pose = won ? 'sit' : 'play'; S.bubble(won ? a : b, 'crown'); yield* S.wait(a, 4); S.give(a, 'fun', 30); S.give(b, 'fun', 40); S.like(a, b, 6); S.feel(won ? a : b, 'won'); S.count('playpet'); } });

// Strays: somebody new at the edge of the garden, who has to learn to trust first
function stray(id, name, icon, o) {
  add(id, name, icon, 'stray', { ...o, *run(S, a, b) {
    if (!b.stray) return false; const [x, z] = S.nearTo(a, b, o.dist); if (!(yield* S.go(a, x, z, { slow: .6, run: 0, pose: 'sneak' }))) return false; S.look(a, b.x, b.z);
    yield* S.act(a, { pose: o.pose, mins: o.mins, prop: o.prop, fx: 'story', every: 6 }); if (S.stray !== b) return false; if (o.cost) S.pay(o.cost);
    const again = b.lastWay === id ? .35 : 1; b.lastWay = id; const n = (o.trust + S.level(a, 'beast') * 1.6 + (S.is(a, 'beast') ? 6 : 0)) * again * S.range(.75, 1.25);
    if (o.bold && b.trust < o.bold) { b.trust = Math.max(0, b.trust - 8); b.fled = true; S.bubble(b, 'scared'); S.toast('Too soon! It darted back into the bushes.', 'paw', b); } else { b.trust = Math.min(100, b.trust + n); S.bubble(b, b.trust > 60 ? 'heart' : 'eye'); S.fx(b.trust > 50 ? 'hearts' : 'sparkle', b); if (again < 1) S.toast('It has seen that before. Try something different.', 'question', b); }
    S.learn(a, 'beast', 10); S.like(a, b, n * .3); S.count('coaxed'); if (b.trust >= 100) S.strayTrusts?.(b, a); } });
}
stray('leavefood', 'Leave food and step back', 'bowl', { dist: 2.6, pose: 'kneel+offer', mins: 7, trust: 16, cost: 2 });
stray('sitnear', 'Sit down quietly', 'moon', { dist: 2.4, pose: 'floor+meditate', mins: 18, trust: 14 });
stray('softtalk', 'Talk softly', 'chat', { dist: 2, pose: 'kneel+talk', mins: 10, trust: 13 });
stray('humtune', 'Hum a tune', 'note', { dist: 2.2, pose: 'floor+tell', mins: 10, trust: 14 });
stray('holdhand', 'Hold out your hand', 'hand', { dist: 1, pose: 'kneel+offer', mins: 8, trust: 24, bold: 45 });

// ---------- People with people ----------
function person(id, name, icon, o) {
  add(id, name, icon, 'person', {
    can: (S, a, b) => b.asleep ? `${b.name} is asleep.` : b.away ? 'Not at home.' : o.min !== undefined && S.bond(a, b) < o.min ? `You need to be better friends first.` : o.max !== undefined && S.bond(a, b) > o.max ? 'You like each other too much for that.' : o.if ? o.if(S, a, b) : true,
    *run(S, a, b, arg) {
      // Somebody who is busy can still be talked to, but not dragged away
      const loose = S.free(b, a);
      if (!loose && !o.light) { S.bubble(a, 'busy'); return false; }
      if (!(yield* S.reach(a, b, .95))) return false; if (b.asleep) return false;
      const join = S.free(b, a); if (!join && !o.light) return false; if (join) { S.join(b, a); S.look(b, a.x, a.z); } S.look(a, b.x, b.z);
      const odds = clamp((o.odds ?? .85) + S.bond(a, b) / 300 + (S.mood(b) - 55) / 200 + (o.good?.some(t => S.is(b, t)) ? .2 : 0) - (o.bad?.some(t => S.is(b, t)) ? .3 : 0) - (S.is(b, 'grump') ? .12 : 0), .05, .98), ok = S.chance(odds), take = o.mins || 14;
      if (o.whole) { const r = yield* o.whole(S, a, b, ok, join); S.count('social'); return r; }
      for (let i = 0; i < 2; i++) { // first one, then the other
        if (join) b.pose = i ? `idle+${o.reply || 'talk'}` : `idle+${o.hear || 'listen'}`; if (o.topics !== false) S.bubble(i ? b : a, S.pick(o.topics || TOPICS), take / 2);
        yield* S.act(a, { pose: `idle+${i ? o.hear || 'listen' : o.pose || 'talk'}`, mins: take / 2, noise: i ? 'talk2' : 'talk', every: 2.5, each: d => { for (const p of [a, b]) for (const n in o.need) S.give(p, n, o.need[n] * d / take); } });
      }
      if (join) b.pose = `idle+${ok ? o.yes || 'laugh' : o.no || 'angry'}`; S.fx(ok ? o.fx || 'hearts' : 'puff', b); S.bubble(b, ok ? 'heart' : 'storm', 4);
      S.like(a, b, ok ? o.bond || 4 : o.lose || -4); yield* S.act(a, { pose: `idle+${ok ? o.glad || 'laugh' : 'sad'}`, mins: 3 }); S.count('social'); if (ok) S.count('friendly'); o.done?.(S, a, b, ok);
    }, ...o, if: undefined,
  });
}
const TOPICS = ['paw', 'pot', 'stars', 'book', 'gem', 'cloud', 'flower', 'dragon', 'castle', 'note', 'fish', 'egg', 'apple', 'moon', 'sword'];
const lonely = (S, a, b) => (S.bond(a, b) > 20 ? .15 : .02) - (S.bond(a, b) < -10 ? .3 : 0);
person('chat', 'Chat', 'chat', { light: 1, need: { pals: 28, fun: 8 }, auto: lonely, like: ['chatty'], dislike: ['quiet'], bond: 4, odds: .92, no: 'think', lose: -1 });
person('joke', 'Tell a joke', 'joker', { light: 1, need: { pals: 18, fun: 22 }, auto: lonely, like: ['joker'], pose: 'tell', reply: 'laugh', bond: 6, odds: .68, good: ['joker'], topics: ['joker'], done: (S, a, b, ok) => { if (ok) { S.feel(a, 'laugh'); S.feel(b, 'laugh'); } } });
person('praisep', 'Say something nice', 'star', { light: 1, need: { pals: 18 }, auto: lonely, bond: 6, odds: .88, topics: ['heart', 'star'], done: (S, a, b, ok) => ok && S.feel(b, 'praise') });
person('deep', 'Talk about dreams', 'cloud', { need: { pals: 42, fun: 10 }, min: 30, auto: (S, a, b) => S.bond(a, b) > 40 ? .1 : -.1, like: ['quiet', 'sleepy'], mins: 26, bond: 8, topics: ['cloud', 'moon', 'stars', 'wing', 'heart'], odds: .9 });
person('adventuretale', 'Boast about an adventure', 'sword', { light: 1, need: { pals: 20, fun: 14 }, like: ['bold'], auto: -.05, pose: 'tell', topics: ['sword', 'dragon', 'gate', 'crown'], odds: .7, good: ['bold', 'sleepy'], bad: ['grump'], bond: 5 });
person('gossip', 'Talk about the creatures', 'paw', { light: 1, need: { pals: 26, fun: 10 }, auto: (S, a, b) => S.pets.length ? lonely(S, a, b) : -9, like: ['beast'], topics: ['paw', 'dragon', 'egg', 'bowl', 'claw'], good: ['beast', 'grump'], bond: 5, done: (S, a, b) => { S.learn(a, 'beast', 4); S.learn(b, 'beast', 4); } });
person('hug', 'Hug', 'heart', { need: { pals: 26 }, min: 25, auto: (S, a, b) => S.bond(a, b) > 45 ? .1 + (S.mood(b) < 45 ? .3 : 0) : -.2, *whole(S, a, b, ok) { a.x = b.x + (a.x - b.x) * .5; a.z = b.z + (a.z - b.z) * .5; b.pose = 'idle+hug'; yield* S.act(a, { pose: 'idle+hug', mins: 7, fx: 'hearts', every: 2, each: d => { S.give(a, 'pals', d * 3.5); S.give(b, 'pals', d * 3.5); } }); S.feel(a, 'hug'); S.feel(b, 'hug'); S.like(a, b, 6); S.count('hugs'); } });
person('cheerup', 'Cheer up', 'sun', { need: { pals: 20 }, auto: (S, a, b) => S.mood(b) < 40 && S.bond(a, b) > 0 ? .5 : -9, if: (S, a, b) => S.mood(b) < 62 || `${b.name} is happy already.`, pose: 'tell', bond: 8, odds: .85, topics: ['sun', 'flower', 'heart'], done: (S, a, b, ok) => { if (ok) { S.feel(b, 'laugh'); b.feels = b.feels.filter(f => !['hurt', 'lost', 'alone', 'scare'].includes(f[0])); } } });
person('gift', 'Give a present', 'gift', { need: { pals: 16 }, bond: 14, odds: .95, topics: ['gift'], pose: 'offer', yes: 'cheer', options: (S, a, b) => FOOD_IDS.filter(f => S.stock[f] > 0 && f !== 'herb').map(f => ({ arg: f, name: FOODS[f].name, icon: FOODS[f].icon })).concat([{ arg: '', name: 'A small surprise', icon: 'gift', note: '20 coins' }]), *whole(S, a, b, ok) { const f = a.task.arg; if (f) S.stock[f]--; else if (!S.pay(20)) return false; S.hooks.change('stock'); yield* S.act(a, { pose: 'idle+offer', prop: 'gift', mins: 5 }); b.pose = 'idle+cheer'; S.fx('hearts', b, { big: 1 }); S.sound('good', b); yield* S.act(a, { pose: 'idle+clap', mins: 4 }); S.like(a, b, f === 'gem' ? 26 : 14); S.feel(b, 'gift'); S.give(a, 'pals', 14); S.give(b, 'pals', 18); S.count('gifts'); } });
person('giveflowers', 'Give flowers', 'flower', { odds: .97, menu: false, *whole(S, a, b) { yield* S.act(a, { pose: 'idle+offer', prop: 'flowers', mins: 5 }); b.pose = 'idle+cheer'; S.fx('hearts', b, { big: 1 }); yield* S.act(a, { pose: 'idle+wave', mins: 3 }); S.like(a, b, 12); S.feel(b, 'gift'); S.count('gifts'); } });
person('dancewith', 'Dance together', 'note', { need: { fun: 34, pals: 24 }, min: 15, auto: (S, a, b) => S.bond(a, b) > 30 ? .05 : -9, like: ['artist', 'joker'], *whole(S, a, b, ok) { b.pose = 'dance'; yield* S.act(a, { pose: 'dance', mins: 22, fx: 'notes', every: 2, noise: 'dance', each: d => { for (const p of [a, b]) { S.give(p, 'fun', d * 1.6); S.give(p, 'pals', d); } } }); S.like(a, b, 7); S.feel(a, 'played'); S.feel(b, 'played'); } });
person('highfive', 'High five', 'hand', { light: 1, need: { pals: 14, fun: 8 }, auto: (S, a, b) => S.bond(a, b) > 15 && S.mood(a) > 55 ? .06 : -9, like: ['joker', 'bold'], *whole(S, a, b) { b.pose = 'idle+five'; yield* S.act(a, { pose: 'idle+five', mins: 3 }); S.sound('tap', a); S.fx('spark', a, { big: 1 }); b.pose = 'idle+laugh'; yield* S.act(a, { pose: 'idle+laugh', mins: 3 }); S.give(b, 'pals', 10); S.like(a, b, 4); S.count('social'); } });
person('tag', 'Play tag', 'run', {
  need: { fun: 38, pals: 18, rest: -8 }, auto: (S, a, b) => S.night ? -9 : S.bond(a, b) > 10 ? .05 : -.2, like: ['bold', 'joker'],
  *whole(S, a, b) { let it = a, other = b; for (let i = 0; i < 4; i++) { const [x, z] = far(S, other); const run = other === b ? null : 1; part(a, b).gen = (function* () { if (it === b) { yield* S.reach(b, a, .7); b.tagged = true; } else { yield* S.go(b, x, z, { run: 1 }); b.tagged = true; } while (a.task?.partner === b.id) yield; })(); b.tagged = false; if (it === a) { let n = 0; while (n++ < 5) { yield* S.go(a, ...S.nearTo(a, b, .6), { run: 1, until: () => Math.hypot(a.x - b.x, a.z - b.z) < 1 }); if (Math.hypot(a.x - b.x, a.z - b.z) < 1.3) break; } } else yield* S.go(a, x, z, { run: 1 }); S.fx('sparkle', other); S.sound('pop', other); S.bubble(other, 'run', 3); for (const p of [a, b]) { S.give(p, 'fun', 10); S.give(p, 'pals', 5); S.give(p, 'rest', -2); } [it, other] = [other, it]; yield* S.wait(a, 1); } for (const p of [a, b]) S.feel(p, 'played'); S.like(a, b, 7); S.count('games'); },
});
function far(S, a) { for (let k = 0; k < 40; k++) { const x = S.range(LOT.x0 + 1, LOT.x1 - 1), z = S.range(LOT.z0 + 1, LOT.z1 - 1), d = Math.hypot(x - a.x, z - a.z); if (d > 4 && d < 10 && S.walkable(Math.floor(x), Math.floor(z)) && S.route(a.x, a.z, x, z)) return [Math.floor(x) + .5, Math.floor(z) + .5]; } return S.freeSpot(a.x, a.z, 2); }
person('sparwith', 'Practice sword fighting', 'sword', { need: { fun: 28, pals: 12, rest: -8, clean: -10 }, auto: -.05, like: ['bold'], *whole(S, a, b) { a.prop = b.prop = 'sword'; b.pose = 'idle+spar'; yield* S.act(a, { pose: 'idle+spar', prop: 'sword', mins: 18, noise: 'clang', fx: 'spark', every: 3, each: d => { for (const p of [a, b]) { S.give(p, 'fun', d * 1.5); S.give(p, 'pals', d * .7); } } }); b.prop = null; const win = S.chance(.5 + (S.level(a, 'brave') - S.level(b, 'brave')) * .08) ? a : b, lose = win === a ? b : a; win.pose = 'idle+cheer'; lose.pose = 'floor+laugh'; S.bubble(win, 'crown'); S.feel(win, 'won'); for (const p of [a, b]) S.learn(p, 'brave', 12); yield* S.wait(a, 4); S.like(a, b, 5); S.count('games'); } });
person('teach', 'Teach a skill', 'book', { need: { pals: 16 }, auto: -.1, like: ['book'], options: (S, a, b) => Object.entries({ cook: 'Cooking', garden: 'Gardening', art: 'Art', music: 'Music', beast: 'Beastkeeping', craft: 'Crafting', brave: 'Adventuring', mind: 'Wisdom' }).map(([k, n]) => ({ arg: k, name: n, icon: 'star', note: `Level ${S.level(a, k)}`, no: S.level(a, k) <= S.level(b, k) ? `${b.name} knows as much as you` : '' })), *whole(S, a, b) { const k = a.task.arg || 'mind'; b.pose = 'idle+think'; yield* S.act(a, { pose: 'idle+point', mins: 28, each: d => { S.give(a, 'pals', d * .6); S.give(b, 'pals', d * .6); } }); S.learn(b, k, 34); S.like(a, b, 6); b.pose = 'idle+cheer'; yield* S.wait(a, 3); } });
person('perform2', 'Sing a duet', 'harp', { need: { fun: 28, pals: 24 }, min: 10, auto: -.05, like: ['artist'], *whole(S, a, b) { b.pose = 'idle+tell'; yield* S.act(a, { pose: 'idle+strum', prop: 'lute', mins: 20, fx: 'notes', every: 2, noise: 'harp', each: d => { for (const p of S.all) if (Math.hypot(p.x - a.x, p.z - a.z) < 7) { S.give(p, 'fun', d * (p === a || p === b ? 1.4 : .5)); if (p === a || p === b) S.give(p, 'pals', d); } } }); S.learn(a, 'music', 12); S.learn(b, 'music', 12); S.like(a, b, 8); S.count('music'); } });
person('trickp', 'Play a trick on', 'joker', { need: { fun: 30 }, auto: -.08, like: ['joker'], odds: .5, good: ['joker'], bad: ['neat', 'grump'], *whole(S, a, b, ok) { yield* S.act(a, { pose: 'idle+offer', prop: 'gift', mins: 3 }); S.fx('smoke', b); S.sound('pop', b); b.pose = ok ? 'idle+laugh' : 'idle+angry'; S.bubble(b, ok ? 'joker' : 'angry'); yield* S.act(a, { pose: 'idle+laugh', mins: 6 }); S.give(a, 'fun', 28); S.like(a, b, ok ? 8 : -10); S.feel(b, ok ? 'laugh' : 'soot'); if (S.chance(.4)) S.mess('soot', b.x, b.z); } });
person('argue', 'Argue', 'storm', { need: {}, auto: (S, a, b) => (S.mood(a) < 35 ? .3 : -9) + (S.bond(a, b) < 0 ? .5 : -.3), like: ['grump'], *whole(S, a, b) { for (let i = 0; i < 3; i++) { b.pose = i % 2 ? 'idle+argue' : 'idle+angry'; S.bubble(i % 2 ? b : a, 'storm', 4); yield* S.act(a, { pose: i % 2 ? 'idle+angry' : 'idle+argue', mins: 5, fx: 'puff', every: 3, noise: 'grumble' }); } S.like(a, b, -12); S.feel(a, 'hurt'); S.feel(b, 'hurt'); S.count('fights'); } });
person('sorry', 'Say sorry', 'flower', { need: { pals: 14 }, auto: (S, a, b) => (a.feels || []).some(f => f[0] === 'hurt') || S.bond(a, b) < -5 ? .5 : -9, odds: .8, bad: ['grump'], pose: 'offer', topics: ['heart', 'flower'], bond: 14, lose: -2, yes: 'hug', done: (S, a, b, ok) => { if (ok) for (const p of [a, b]) p.feels = p.feels.filter(f => f[0] !== 'hurt'); } });
person('invite', 'Ask to move in', 'house', { odds: 1, if: (S, a, b) => !b.visitor ? 'Lives here already.' : S.people.length >= MAX.p ? 'The house is full.' : S.bond(a, b) >= 45 || `Become better friends with ${b.name} first.`, *whole(S, a, b) { yield* S.act(a, { pose: 'idle+tell', mins: 6 }); b.pose = 'jump'; S.fx('hearts', b, { big: 1 }); yield* S.act(a, { pose: 'idle+cheer', mins: 5 }); S.moveIn?.(b); } });
person('saybye', 'Say goodbye', 'hand', { odds: 1, light: 1, if: (S, a, b) => b.visitor ? true : 'Lives here.', *whole(S, a, b) { b.pose = 'idle+wave'; yield* S.act(a, { pose: 'idle+wave', mins: 4 }); S.like(a, b, 2); b.leaving = true; } });
person('wakep', 'Wake up', 'sun', { can: (S, a, b) => b.asleep || `${b.name} is awake.`, *run(S, a, b) { if (!(yield* S.reach(a, b, 1.1))) return false; yield* S.act(a, { pose: 'idle+call', mins: 3 }); b.wake = true; S.like(a, b, S.is(b, 'grump') ? -5 : -1); } });

// ---------- Alone ----------
const spot = (S, a, out) => { for (let k = 0; k < 16; k++) { const x = clamp(a.x + S.range(-7, 7), LOT.x0 + .5, LOT.x1 - .6), z = clamp(a.z + S.range(-6, 6), LOT.z0 + .5, LOT.z1 - .6); if (S.walkable(Math.floor(x), Math.floor(z)) && (!out || S.roomAt(x, z) < 0)) return [x, z]; } return S.freeSpot(a.x, a.z); };
add('goto', 'Go here', 'walk', 'ground', { *run(S, a, t) { return yield* S.go(a, t.x, t.z, { run: Math.hypot(a.x - t.x, a.z - t.z) > 6 }); } });
add('flyto', 'Fly here', 'wing', 'ground', { *run(S, a, t) { return yield* hop(S, a, t.x, t.z); } });
function* hop(S, a, x, z) { if (!S.walkable(Math.floor(x), Math.floor(z))) return false; const x0 = a.x, z0 = a.z, L = Math.hypot(x - x0, z - z0) || .1, mins = L / 2.6 + 1.5; a.dir = Math.atan2(x - x0, z - z0); let t = 0; S.sound('wings', a); while (t < 1) { yield; t = Math.min(1, t + S.dt / mins); const e = t * t * (3 - 2 * t); a.x = x0 + (x - x0) * e; a.z = z0 + (z - z0) * e; a.y = Math.sin(t * PI) * Math.min(3.4, 1 + L * .4); a.pose = 'fly'; } a.y = 0; a.pose = 'idle'; }
add('wander', 'Wander about', 'walk', 'self', { auto: .12, need: { fun: 2 }, *run(S, a) { yield* S.go(a, ...spot(S, a)); yield* S.act(a, { pose: 'idle' + S.pick(['', '+think', '+yawn', '']), mins: S.range(3, 9) }); } });
add('puddlejump', 'Jump in the puddles', 'water', 'self', { auto: (S, a) => (S.weather === 'rain' && S.roomAt(a.x, a.z) < 0 ? .3 : S.weather === 'rain' ? .03 : -9), like: ['joker', 'bold'], can: S => ['rain', 'storm'].includes(S.weather) || 'There are no puddles today.', need: { fun: 32, clean: -14 }, *run(S, a) { const p = S.roomAt(a.x, a.z) < 0 ? null : outside(S, a); if (p && !(yield* S.go(a, ...p, { run: 1 }))) return false; for (let i = 0; i < 4; i++) { yield* S.act(a, { pose: 'jump', mins: 2.4, fx: 'splash', every: .8, noise: 'splash' }); yield* S.go(a, ...S.nearTo(a, { x: a.x + S.range(-2, 2), z: a.z + S.range(-2, 2) }, .4)); } yield* S.act(a, { pose: 'idle+laugh', mins: 3 }); S.give(a, 'fun', 32); S.give(a, 'clean', -14); S.feel(a, 'laugh'); } });
add('floorsleep', 'Sleep on the floor', 'sleep', 'self', { need: { rest: 40 }, auto: (S, a) => a.needs.rest < 10 ? 1.5 : -9, *run(S, a) { a.asleep = true; yield* S.act(a, { pose: 'lie', mins: 150, need: { rest: 45 }, fx: 'zzz', every: 14, until: () => a.wake }); a.asleep = false; S.feel(a, 'rough'); } });
add('dance', 'Dance', 'note', 'self', { need: { fun: 16 }, auto: (S, a) => S.mood(a) > 70 ? .02 : -.3, like: ['joker', 'artist'], *run(S, a) { yield* S.act(a, { pose: 'dance', mins: 14, need: { fun: 16 }, fx: 'notes', every: 3 }); } });
add('playlute', 'Play the lute', 'harp', 'self', { need: { fun: 24 }, auto: .0, like: ['artist'], *run(S, a) { yield* S.act(a, { pose: 'idle+strum', prop: 'lute', mins: 25, need: { fun: 24 }, fx: 'notes', every: 2.5, noise: 'harp' }); S.learn(a, 'music', 10); S.count('music'); } });
add('meditate', 'Sit and breathe', 'moon', 'self', { need: { fun: 10, rest: 8 }, auto: -.05, like: ['quiet'], *run(S, a) { yield* S.act(a, { pose: 'floor+meditate', mins: 25, need: { fun: 10, rest: 8 } }); a.feels = a.feels.filter(f => !['hurt', 'scare', 'soot'].includes(f[0])); } });
add('grumble', 'Grumble', 'storm', 'self', { need: { fun: 6 }, auto: (S, a) => S.mood(a) < 45 ? .15 : -.3, like: ['grump'], *run(S, a) { S.bubble(a, 'storm'); yield* S.act(a, { pose: 'idle+angry', mins: 8, need: { fun: 6 }, fx: 'puff', every: 4, noise: 'grumble' }); } });
add('snowplay', 'Throw snowballs', 'snow', 'self', { need: { fun: 30 }, auto: (S, a) => S.weather === 'snow' ? .3 : -9, can: S => S.weather === 'snow' || 'There is no snow.', *run(S, a) { yield* S.go(a, ...spot(S, a, 1)); yield* S.act(a, { pose: 'idle+throw', prop: 'snowball', mins: 18, need: { fun: 30 } }); } });
add('sparkself', 'Drink a bright-eyes potion', 'potion', 'self', { can: S => S.potions?.spark > 0 || 'You have no bright-eyes potion.', *run(S, a) { S.potions.spark--; yield* S.act(a, { pose: 'idle+drink', prop: 'cup', mins: 4, fx: 'magic', every: 1 }); a.needs.rest = 100; } });
add('with', '', 'chat', 'none', { *run() {} });

// ---------- What creatures do ----------
thing('eatbowl', 'Eat', 'bowl', { pet: 1, need: { food: 62 }, mins: 10, auto: (S, a, it) => it.full > 0 ? .3 : -9, can: (S, a, it) => it.full > 0 || 'The bowl is empty.', pose: 'eat', whole: 1, noise: 'munch', done: (S, a, it) => { it.full = Math.max(0, (it.full || 0) - 1); S.hooks.change('items'); } });
add('petsleep', 'Curl up here', 'sleep', 'petthing', {
  need: { rest: 80 }, auto: (S, a, it) => (a.needs.rest > 72 ? -9 : 0) + ((S.night && a.kind !== 'owl') || (!S.night && a.kind === 'owl') ? .8 : -.35) + (it.k.comfy || 0) * .1 - (a.g > .6 && BEASTS[a.kind].size > 1.3 && it.k.w < 2 ? .8 : 0) + (it.k.id === 'hoard' && BEASTS[a.kind].dragon ? .6 : 0) + (it.k.id === 'stall' && BEASTS[a.kind].ride && !BEASTS[a.kind].dragon ? .6 : 0),
  *run(S, a, it) { return yield* S.use(a, it, function* () { yield* petSleep(S, a, it.k.comfy || 1); }); },
});
function* petSleep(S, a, soft) { a.pose = 'lie'; yield* S.wait(a, 4); a.asleep = true; a.pose = 'sleep'; const from = S.t; try { while (!a.wake && a.needs.rest < 99) { yield; S.give(a, 'rest', S.dt / 60 * (15 + soft * 2)); if (S.chance(S.dt * .05)) S.fx('zzz', a); } } finally { a.asleep = false; } if (S.t - from > 120) S.feel(a, 'slept'); a.pose = 'stretch'; yield* S.wait(a, 4); }
thing('hoard', 'Roll in the treasure', 'gem', { pet: 1, need: { fun: 34 }, mins: 14, auto: (S, a) => BEASTS[a.kind].dragon || a.kind === 'griffin' ? .25 : -9, pose: 'roll', whole: 1, fx: 'coins', every: 3, noise: 'coins' });
thing('guardegg', 'Guard the egg', 'egg', { pet: 1, need: { fun: 6, love: 10 }, mins: 40, auto: (S, a, it) => it.egg && (BEASTS[a.kind].dragon || talent(a) === 'warm' || mannerOf(a) === 'cuddly') ? .25 : -9, can: (S, a, it) => !!it.egg || 'No egg here.', pose: 'lie', whole: 1, done: (S, a, it) => { if (it.egg) it.egg.p = Math.min(100, it.egg.p + 6); } });
thing('scratch', 'Scratch', 'claw', { pet: 1, need: { fun: 28 }, mins: 8, auto: (S, a) => ['cat', 'wingcat', 'griffin'].includes(a.kind) || BEASTS[a.kind].dragon ? .15 : -9, pose: 'scratch', whole: 1, noise: 'scratch' });
thing('toy', 'Get a toy', 'ball', { pet: 1, need: { fun: 46 }, mins: 16, auto: .15, pose: 'play', whole: 1, prop: 'ball', noise: 'squeak', every: 5, done: (S, a) => S.count('played') });
thing('splash', 'Splash about', 'water', { pet: 1, need: { clean: 60, fun: 26 }, mins: 16, auto: (S, a) => ['cat', 'fox', 'phoenix', 'ember', 'wingcat', 'owl'].includes(a.kind) ? -9 : a.kind === 'tide' ? .4 : -.05, pose: 'swim', whole: 1, fx: 'splash', every: 1.5, noise: 'splash', done: (S, a) => { a.pose = 'shake'; } });
add('hoops', 'Fly through the hoops', 'wing', 'petthing', { need: { fun: 50, rest: -6 }, auto: (S, a) => a.g > .3 ? .15 : -9, *run(S, a, it) { return yield* S.use(a, it, function* () { const [mx, mz] = S.middle(it), f = it.r * PI / 2, fly = BEASTS[a.kind].fly && a.g > .3, x0 = a.x, z0 = a.z; for (let i = 0; i < 4; i++) { const s = i % 2 ? -1 : 1, X = q => mx + Math.sin(f) * q * s, Z = q => mz + Math.cos(f) * q * s; let t = 0; a.dir = f + (s < 0 ? PI : 0); while (t < 1) { yield; t = Math.min(1, t + S.dt / 3.2); a.x = X(-2 + 4 * t); a.z = Z(-2 + 4 * t); a.y = Math.sin(t * PI) * (fly ? 1.5 : .95); a.pose = fly ? 'fly' : t > .15 && t < .85 ? 'play' : 'run'; } a.y = 0; S.fx('sparkle', a); } a.x = x0; a.z = z0; S.give(a, 'fun', 45); S.give(a, 'rest', -6); S.feel(a, 'played'); S.count('hoops'); }); } });
add('perch', 'Sit up there', 'wing', 'petthing', { need: { fun: 12, rest: 10 }, auto: (S, a) => BEASTS[a.kind].fly && (S.small(a) || a.g < .4) ? .15 : -9, can: (S, a) => !BEASTS[a.kind].fly ? 'It cannot fly up there.' : S.small(a) || a.g < .4 || 'Too big for the perch.', *run(S, a, it) { return yield* S.use(a, it, function* (s) { a.y = s.y; yield* S.act(a, { pose: S.chance(.5) ? 'sit' : 'groom', mins: 30, need: { fun: 12, rest: 10 } }); }); } });
thing('nibble', 'Nibble the plants', 'carrot', { pet: 1, need: { food: 22, fun: 10 }, mins: 8, auto: (S, a, it) => it.crop && it.crop.g > 40 && ['rabbit', 'jackalope', 'pony', 'unicorn', 'leaf'].includes(a.kind) && mannerOf(a) !== 'shy' && !(a.goodUntil > S.t) ? .1 : -9, can: (S, a, it) => !!it.crop || 'Nothing to nibble.', pose: 'eat', whole: 1, noise: 'munch', done: (S, a, it) => { if (it.crop) { if (a.kind === 'leaf') it.crop.g = Math.min(100, it.crop.g + 20); else { it.crop.g = Math.max(10, it.crop.g - 18); naughty(S, a, 'nibbled the garden'); } S.hooks.change('crop', it); } } });
thing('chasebugs', 'Chase butterflies', 'butterfly', { pet: 1, need: { fun: 36 }, mins: 12, auto: S => S.night ? 0 : .15, pose: 'play', whole: 1, fx: 'butterfly', every: 2 });
thing('sun', 'Lie in the sun', 'sun', { pet: 1, need: { rest: 14, fun: 10 }, mins: 40, auto: (S, a) => S.night || S.weather !== 'clear' ? -9 : mannerOf(a) === 'lazy' ? .4 : .05, pose: 'lie', whole: 1 });
thing('drinkbath', 'Have a drink', 'water', { pet: 1, need: { food: 8, fun: 8 }, mins: 6, auto: .02, pose: 'eat', whole: 1, fx: 'splash', every: 3 });
thing('warmpet', 'Lie by the fire', 'fire', { pet: 1, need: { rest: 12, fun: 14 }, mins: 40, auto: (S, a, it) => (it.lit ? .4 : -.05) + (talent(a) === 'fire' ? .2 : 0), pose: 'lie', whole: 1, before: (S, a, it) => { if (talent(a) === 'fire' && !it.lit) { S.fx('breath', a, { c: 'fire' }); light(S, it); } }, done: (S, a) => S.feel(a, 'warm') });
thing('mirrorpet', 'Look in the mirror', 'eye', { pet: 1, need: { fun: 20 }, mins: 8, auto: .02, pose: 'show', whole: 1, done: (S, a) => S.bubble(a, S.pick(['angry', 'heart', 'question'])) });
ACTS.watchfish.can = undefined;

// ---------- The playthings of creatures ----------
// Walk, hop or crawl along a line of points on a thing: [x, z, height, how high it jumps on the way there, pose]
function* along(S, a, it, pts, pose, speed = 2) {
  for (const [x, z, y = 0, hop = 0, ps = pose] of pts) {
    const [X, Z] = S.toWorld(it, x, z), x0 = a.x, z0 = a.z, y0 = a.y || 0, far = Math.hypot(X - x0, Z - z0, y - y0) || .01; let t = 0; if (Math.hypot(X - x0, Z - z0) > .05) a.dir = Math.atan2(X - x0, Z - z0); a.pose = ps;
    while (t < 1) { yield; t = Math.min(1, t + S.dt / 1.5 * speed / far); a.x = x0 + (X - x0) * t; a.z = z0 + (Z - z0) * t; a.y = y0 + (y - y0) * t + Math.sin(t * PI) * hop; }
  }
}
const fits = (S, a) => S.small(a) || a.g < .45, tooBig = what => (S, a) => fits(S, a) || `Too big for the ${what}.`;
const play = (id, name, icon, o, inside) => add(id, name, icon, 'petthing', { ...o, *run(S, a, it) { return yield* S.use(a, it, function* (slot, i) { try { const r = yield* inside(S, a, it, slot, i); if (r === false) return false; for (const n in o.need) S.give(a, n, o.need[n] * (o.given ? 0 : 1)); S.feel(a, 'played'); S.count('played'); S.count('gear'); } finally { it.move = 0; } }); } });
const lively = (S, a) => ['wild', 'brave', 'cheeky'].includes(mannerOf(a)) ? .12 : 0;
play('jumpcourse', 'Jump over everything', 'run', { need: { fun: 46, rest: -7 }, auto: (S, a) => .12 + lively(S, a) + (['dog', 'jackalope', 'rabbit', 'pony', 'unicorn'].includes(a.kind) ? .12 : 0) }, function* (S, a, it, slot, i) {
  for (let k = 0; k < 2; k++) { const back = (i + k) % 2, xs = back ? [3, 2, 1] : [1, 2, 3], s = back ? -1 : 1, up = BEASTS[a.kind].fly && a.g > .3 ? 1.1 : .62; for (const x of xs) { yield* along(S, a, it, [[x - s * .42, .5]], 'run', 3.4); if (S.chance(.08)) { a.pose = 'roll'; S.sound('thud', a); S.bubble(a, 'question'); yield* S.wait(a, 3); } yield* along(S, a, it, [[x + s * .42, .5, 0, up]], 'leap', 2.6); S.sound('thud', a); } yield* along(S, a, it, [[back ? -.4 : 4.4, .5]], 'run', 3.4); a.pose = 'play'; yield* S.wait(a, 2); }
  S.fx('sparkle', a); a.pose = 'show'; yield* S.wait(a, 3);
});
play('crawlthrough', 'Crawl through', 'tunnel', { need: { fun: 38 }, can: tooBig('tunnel'), auto: (S, a) => fits(S, a) ? .16 + lively(S, a) : -9 }, function* (S, a, it, slot, i) {
  for (let k = 0; k < 2; k++) { const back = (i + k) % 2; a.pose = 'crouch'; yield* S.wait(a, 2); yield* along(S, a, it, [[back ? 1.5 : 1.4, .5, .04]], 'crawl', 1.3); if (S.chance(.4)) { a.pose = 'lie'; S.bubble(a, 'question'); yield* S.wait(a, 4); } yield* along(S, a, it, [[back ? -.4 : 3.4, .5]], 'crawl', 1.5); S.sound('squeak', a); a.pose = k ? 'shake' : 'play'; yield* S.wait(a, 3); }
});
const tilt = (S, it) => { if (it.tiltAt !== S.t) { it.tiltAt = S.t; it.ph = (it.ph || 0) + S.dt / 1.5 * 2.3; it.move = Math.sin(it.ph) * .3; } return it.move; };
function* rocking(S, a, it, i, mins, two) { let left = mins; const side = i ? 1 : -1; while (left > 0) { yield; left -= S.dt; const m = tilt(S, it); a.y = .1 + (a.type === 'b' ? .5 : -.02) + Math.sin(m) * side * 1.15; a.pose = a.type === 'b' ? (m * side > .1 ? 'show' : 'sit') : m * side > .12 ? 'sit+cheer' : 'sit'; if (S.chance(S.dt * .05)) S.sound('squeak', a); two?.(S.dt); } }
play('seesaw', 'Ride the see-saw', 'ball', { need: { fun: 40, love: 6 }, can: (S, a) => a.g < .7 || BEASTS[a.kind].size < 1.35 && !BEASTS[a.kind].ride || 'Too heavy for the see-saw.', auto: (S, a, it) => (a.g < .7 || !BEASTS[a.kind].ride) ? .1 + (it.use[0] || it.use[1] ? .25 : 0) : -9 }, function* (S, a, it, slot, i) { yield* rocking(S, a, it, i, 18, d => { const o = S.who(it.use[1 - i]); if (o?.on?.it === it.id) S.like(a, o, d * .25); }); });
add('seesawp', 'Ride the see-saw', 'ball', 'thing', { need: { fun: 34, pals: 8 }, auto: (S, a, it) => .02 + (it.use[0] || it.use[1] ? .3 : 0), like: ['joker'], *run(S, a, it) { return yield* S.use(a, it, function* (s, i) { try { yield* rocking(S, a, it, i, 18, d => { S.give(a, 'fun', d * 1.9); const o = S.who(it.use[1 - i]); if (o?.on?.it === it.id) { S.like(a, o, d * .3); S.give(a, 'pals', d); } }); S.count('gear'); } finally { it.move = 0; } }); } });
play('climbtower', 'Climb to the top', 'ladder', { need: { fun: 40, rest: 4 }, can: (S, a) => fits(S, a) || BEASTS[a.kind].size < 1.2 && !BEASTS[a.kind].ride || 'Too big for the tower.', auto: (S, a) => (fits(S, a) ? .14 : -9) + (['cat', 'wingcat', 'owl'].includes(a.kind) ? .2 : 0) }, function* (S, a, it) {
  yield* along(S, a, it, [[1.55, 1.55, .63, .3, 'leap'], [1, 1.55, 1.0, .1, 'climb'], [.45, 1.55, 1.14, .1, 'climb']], 'climb', 1.7); a.pose = 'crouch'; yield* S.wait(a, 2); yield* along(S, a, it, [[1.0, 1.0, 1.3, .3, 'leap'], [1.55, .45, 1.54, .3, 'leap'], [.5, .5, 2.08, .35, 'leap']], 'leap', 2); a.dir = it.r * PI / 2 + .4; a.pose = 'show'; S.fx('sparkle', a); yield* S.wait(a, 4); a.pose = S.pick(['sit', 'groom', 'lie']); yield* S.wait(a, 16); yield* along(S, a, it, [[1.55, .45, 1.54, .15], [.45, 1.55, 1.14, .15], [1.55, 1.55, .63, .15], [1.6, 2.4, 0, .2]], 'leap', 2.6);
});
play('ballpit', 'Dive into the balls', 'ball', { need: { fun: 48 }, auto: (S, a) => .16 + (a.g < .6 ? .12 : 0) }, function* (S, a, it) { const x = a.x, z = a.z; a.y = 1; a.pose = 'leap'; yield* S.wait(a, .8); a.y = .1; S.fx('balls', a, { big: 1 }); S.sound('pop', a); for (let i = 0; i < 5; i++) { yield* S.act(a, { pose: ['roll', 'swim', 'bounce', 'roll', 'dig'][i], mins: 4, fx: 'balls', every: 1.2, noise: i % 2 ? 'pop' : null }); a.x = x + S.range(-.3, .3); a.z = z + S.range(-.3, .3); a.dir += S.range(-1.5, 1.5); } a.pose = 'shake'; yield* S.wait(a, 2); });
play('poolplay', 'Play in the water', 'water', { need: { clean: 50, fun: 40 }, auto: (S, a) => ['cat', 'fox', 'phoenix', 'wingcat', 'owl'].includes(a.kind) ? -9 : (S.weather === 'snow' ? -.3 : .06) + (a.kind === 'tide' || a.kind === 'dog' ? .25 : 0) }, function* (S, a, it) { a.y = .9; a.pose = 'leap'; yield* S.wait(a, .8); a.y = .16; S.fx('splash', a, { big: 1 }); for (const p of ['swim', 'bounce', 'swim', 'roll', 'soak']) { yield* S.act(a, { pose: p, mins: 5, fx: 'splash', every: p === 'soak' ? 9 : 1.4, noise: 'splash' }); a.dir += S.range(-1, 1); } a.pose = 'shake'; S.fx('splash', a, { big: 1 }); yield* S.wait(a, 3); a.muddy = false; });
play('runwheel', 'Run in the wheel', 'wheel', { need: { fun: 44, rest: -10 }, can: tooBig('wheel'), auto: (S, a) => fits(S, a) ? .12 + lively(S, a) : -9 }, function* (S, a, it) { it.move = 2; yield* S.act(a, { pose: 'walk', mins: 3 }); it.move = 6; yield* S.act(a, { pose: 'run', mins: 14, noise: 'squeak', every: 3 }); if (S.chance(.3)) { a.pose = 'roll'; it.move = 4; S.bubble(a, 'question'); yield* S.wait(a, 4); } it.move = 1; yield* S.act(a, { pose: 'walk', mins: 3 }); });
function* bouncing(S, a, it, n, base, tricks) { for (let i = 0; i < n; i++) { const high = .35 + Math.min(1, i / 4) * (S.small(a) || a.type === 'p' ? .75 : .45); let t = 0; const trick = tricks && i > 2 && i % 3 === 0; a.pose = a.type === 'b' ? trick ? 'flip' : 'bounce' : trick ? 'jump+cheer' : 'jump'; while (t < 1) { yield; t = Math.min(1, t + S.dt / 1.5 * 1.15); a.y = base + 4 * t * (1 - t) * high; it.move = t < .12 ? 1 - t / .12 : t > .9 ? (t - .9) * 10 : 0; if (trick && a.type === 'p') a.dir += S.dt * 2.8; } if (i % 2) S.sound('thud', a); } a.y = base; }
play('bounce', 'Bounce', 'bouncy', { need: { fun: 52, rest: -8 }, auto: (S, a) => .14 + lively(S, a) }, function* (S, a, it) { yield* bouncing(S, a, it, 11, .43, 1); a.pose = 'show'; S.fx('sparkle', a); yield* S.wait(a, 2); });
add('bouncep', 'Bounce', 'bouncy', 'thing', { need: { fun: 44, rest: -8 }, auto: .1, like: ['joker', 'brave'], *run(S, a, it) { return yield* S.use(a, it, function* () { try { a.on = null; a.y = .43; yield* bouncing(S, a, it, 13, .43, 1); S.give(a, 'fun', 44); S.give(a, 'rest', -8); S.learn(a, 'body', 8); S.feel(a, 'laugh'); S.count('gear'); } finally { it.move = 0; } }); } });
play('popbubbles', 'Chase bubbles', 'bubbles', { need: { fun: 42 }, auto: .13 }, function* (S, a, it) { const [mx, mz] = S.middle(it), up = { x: mx, z: mz, y: .8, dir: it.r * PI / 2 }; it.move = 1; for (let i = 0; i < 5; i++) { it.move = 1; S.fx('bubbles', up, { big: 1 }); yield* S.act(a, { pose: S.pick(['play', 'beg', 'crouch', 'bounce']), mins: 3 }); S.fx('bubbles', a); S.sound('pop', a); } });
add('bubblesp', 'Turn the handle', 'bubbles', 'thing', { need: { fun: 24 }, auto: .04, *run(S, a, it) { return yield* S.use(a, it, function* () { const [x, z] = S.middle(it); try { it.move = 1; yield* S.act(a, { pose: 'idle+cook', mins: 16, need: { fun: 24 }, noise: 'pop', every: 4, each: () => { it.move = 1; if (S.chance(S.dt * .5)) S.fx('bubbles', { x, z, y: .8, dir: 0 }, { big: 1 }); } }); for (const b of S.pets) if (S.free(b, a) && !b.away && Math.hypot(b.x - x, b.z - z) < 7) { S.start(b, 'popbubbles', it); break; } } finally { it.move = 0; } }); } });
play('digpit', 'Dig for treasure', 'claw', { need: { fun: 44, clean: -14 }, auto: (S, a) => .1 + (['dog', 'fox', 'rabbit', 'jackalope', 'moonfox'].includes(a.kind) || BEASTS[a.kind].dragon ? .15 : 0) }, function* (S, a, it) { for (let i = 0; i < 3; i++) { yield* S.act(a, { pose: 'dig', mins: 6, fx: 'sand', every: .7, noise: 'scratch' }); a.dir += S.range(-1.4, 1.4); a.pose = 'sniff'; yield* S.wait(a, 2); } if (S.chance(.3)) { const f = S.pick(['gem', 'carrot', 'herb', 'honey']); S.add(f, 1, a); S.toast(`${a.name} dug up something: ${FOODS[f].name.toLowerCase()}!`, f, a); a.pose = 'show'; } else a.pose = 'shake'; yield* S.wait(a, 3); });
play('soak', 'Soak in the hot water', 'water', { need: { rest: 26, clean: 34, fun: 18 }, auto: (S, a) => (['cat', 'phoenix', 'owl'].includes(a.kind) ? -9 : .12) + (S.weather === 'snow' ? .3 : 0) }, function* (S, a) { yield* S.act(a, { pose: 'swim', mins: 4, fx: 'splash' }); yield* S.act(a, { pose: 'soak', mins: 34, fx: 'steam', every: 2.5 }); S.feel(a, 'warm'); a.pose = 'shake'; yield* S.wait(a, 3); a.muddy = false; });
thing('soakp', 'Soak in the hot water', 'water', { need: { rest: 22, clean: 40, fun: 26 }, mins: 40, auto: S => .05 + (S.weather === 'snow' ? .3 : 0), seat: 'tub', fx: 'steam', every: 2.5, done: (S, a) => S.feel(a, 'warm') });
play('bask', 'Bask in the sun', 'sun', { need: { rest: 22, fun: 16 }, auto: (S, a) => S.night || S.weather !== 'clear' ? -9 : .12 + (BEASTS[a.kind].dragon || a.kind.includes('cat') ? .22 : 0) }, function* (S, a) { yield* S.act(a, { pose: 'bask', mins: 45 }); a.pose = 'stretch'; yield* S.wait(a, 4); });
play('treatpuzzle', 'Solve the puzzle', 'question', { need: { food: 16, fun: 30 }, auto: (S, a) => .1 + (mannerOf(a) === 'greedy' || a.kind === 'fox' ? .2 : 0) }, function* (S, a, it) { for (let i = 0; i < 3; i++) { yield* S.act(a, { pose: 'sniff', mins: 3 }); yield* S.act(a, { pose: 'tap', mins: 4, noise: 'tap', every: 1.5 }); if (S.chance(.3)) { a.pose = 'hiss'; S.bubble(a, 'angry'); yield* S.wait(a, 2); } } S.fx('sparkle', a); yield* S.act(a, { pose: 'eat', mins: 4, noise: 'munch' }); a.gift = Math.min(100, (a.gift || 0) + 2); });
play('tugrope', 'Pull the rope', 'rope', { need: { fun: 36, rest: -4 }, auto: (S, a) => .1 + (a.kind === 'dog' || BEASTS[a.kind].dragon ? .15 : 0) + lively(S, a) }, function* (S, a, it) { yield* S.act(a, { pose: 'tug', prop: 'rope', mins: 13, noise: 'growl', every: 5 }); if (S.chance(.4)) { a.pose = 'roll'; S.fx('dirt', a); yield* S.wait(a, 3); } a.pose = 'show'; yield* S.wait(a, 2); });
play('launch', 'Fire the ball cannon', 'target', { need: { fun: 48, rest: -5 }, auto: (S, a) => .13 + (a.kind === 'dog' ? .3 : 0) }, function* (S, a, it) {
  const [mx, mz] = S.middle(it), f = it.r * PI / 2, x0 = a.x, z0 = a.z; for (let i = 0; i < 3; i++) { a.dir = Math.atan2(mx - a.x, mz - a.z); a.pose = 'tap'; yield* S.wait(a, 2); it.shots = (it.shots || 0) + 1; S.sound('thud', a); S.fx('puff', { x: mx, z: mz, y: .8, dir: f }); let p = null; for (let k = 0; k < 14 && !p; k++) { const r = 5.5 - k * .3, g = f + S.range(-.5, .5), X = mx + Math.sin(g) * r, Z = mz + Math.cos(g) * r; if (S.walkable(Math.floor(X), Math.floor(Z)) && S.route(x0, z0, X, Z)) p = [X, Z]; } if (!p) p = far(S, a); S.fx('ball', { x: mx, z: mz, y: .9, dir: f }, { to: p }); a.pose = 'crouch'; yield* S.wait(a, 1); if (!(yield* S.go(a, p[0], p[1], { run: 1 }))) return false; a.prop = 'ball'; a.pose = 'play'; yield* S.wait(a, 1.5); yield* S.go(a, x0, z0, { run: 1 }); a.prop = null; }
  a.x = x0; a.z = z0; a.pose = 'play'; yield* S.wait(a, 2);
});
play('breathaim', 'Breathe at the target', 'target', { need: { fun: 40, rest: -4 }, can: (S, a) => !BEASTS[a.kind].dragon && a.kind !== 'phoenix' ? 'Only dragons and phoenixes can do that.' : a.g >= .25 || 'It is still too little.', auto: (S, a) => (BEASTS[a.kind].dragon || a.kind === 'phoenix') && a.g >= .25 ? .22 : -9 }, function* (S, a, it) { const [x, z] = S.middle(it); let hit = 0; for (let i = 0; i < 3; i++) { a.pose = 'crouch'; yield* S.wait(a, 2.5); const ok = S.chance(.35 + a.g * .25 + (a.gift || 0) * .004); yield* S.act(a, { pose: 'breathe', mins: 4, fx: 'breath', every: .35, noise: 'breath' }); if (ok) { hit++; S.fx({ fire: 'fire', warm: 'fire', snow: 'sparkle', grow: 'leaf', water: 'splash', rain: 'splash' }[talent(a)] || 'magic', { x, z, y: 1.1, dir: 0 }, { big: 1 }); S.sound('magic', a); a.pose = 'show'; } else { S.fx('smoke', a); a.pose = 'shy'; } yield* S.wait(a, 3); } a.gift = Math.min(100, (a.gift || 0) + 3 + hit * 2); if (hit === 3) { S.toast(`${a.name} hit the target three times in a row!`, 'target', a); S.count('bullseye'); } });
play('chimes', 'Play the chimes', 'note', { need: { fun: 36 }, auto: .11 }, function* (S, a, it) { yield* S.act(a, { pose: 'tap', mins: 16, fx: 'notes', every: 1.5, noise: 'harp', each: () => { it.move = 1 + Math.floor(S.t * 1.3 % 6); } }); a.pose = 'call'; S.sound(BEASTS[a.kind].sound, a); yield* S.wait(a, 3); for (const p of S.people) if (!p.away && Math.hypot(p.x - a.x, p.z - a.z) < 6) S.give(p, 'fun', 8); });
thing('burrow', 'Burrow into the cushions', 'pillow', { pet: 1, need: { fun: 28, rest: 8 }, mins: 12, auto: (S, a) => S.night ? -.1 : .12, pose: 'dig', whole: 1, fx: 'feather', every: 2.5, done: (S, a) => { a.pose = 'roll'; } });
thing('moondrink', 'Drink moonlight', 'moon', { pet: 1, need: { food: 10, love: 12, rest: 10 }, mins: 10, auto: S => S.night ? .25 : .02, pose: 'eat', whole: 1, fx: 'magic', every: 2, done: (S, a) => { a.gift = Math.min(100, (a.gift || 0) + 4); a.pose = 'show'; S.fx('starfall', a); } });

function naughty(S, a, what) { a.naughty = S.t; S.bubble(a, 'joker'); S.count('naughty'); S.toast(`${a.name} ${what}!`, 'joker', a); }
const pself = (id, name, icon, o) => add(id, name, icon, 'petself', { *run(S, a, t, arg) { if (o.move) yield* S.go(a, ...spot(S, a, o.out)); if (o.before?.(S, a) === false) return false; yield* S.act(a, { pose: o.pose, mins: o.mins || 6, need: o.need, fx: o.fx, noise: o.noise, every: o.every, prop: o.prop }); o.done?.(S, a); }, ...o });
pself('roam', 'Roam', 'walk', { auto: .14, need: { fun: 3 }, move: 1, pose: 'sniff', mins: 6 });
pself('sitdown', 'Sit', 'sit', { auto: .08, pose: 'sit', mins: 12 });
pself('stalk', 'Stalk and pounce', 'claw', { auto: (S, a) => ['cat', 'fox', 'wingcat', 'moonfox', 'griffin'].includes(a.kind) || BEASTS[a.kind].dragon || a.g < .4 ? .1 : -9, need: { fun: 26 }, *run(S, a) { const [x, z] = spot(S, a); S.look(a, x, z); yield* S.go(a, x, z, { slow: .4, pose: 'crawl', until: () => Math.hypot(a.x - x, a.z - z) < 1.5 }); a.pose = 'crouch'; yield* S.wait(a, 3); const x0 = a.x, z0 = a.z, L = Math.hypot(x - x0, z - z0); if (L > .2 && S.clear([x0, z0], [x, z])) { let t = 0; a.dir = Math.atan2(x - x0, z - z0); while (t < 1) { yield; t = Math.min(1, t + S.dt / 1); a.x = x0 + (x - x0) * t; a.z = z0 + (z - z0) * t; a.y = Math.sin(t * PI) * .55; a.pose = 'leap'; } a.y = 0; } S.sound('thud', a); S.fx(S.chance(.5) ? 'leaf' : 'butterfly', a); a.pose = 'dig'; yield* S.wait(a, 3); S.give(a, 'fun', 26); a.pose = 'show'; yield* S.wait(a, 2); } });
pself('howl', 'Sing to the moon', 'moon', { auto: (S, a) => S.night && !a.asleep && S.t > (a.sang || 0) ? .1 + (['dog', 'moonfox', 'fox', 'night'].includes(a.kind) ? .2 : 0) : -9, need: { fun: 22, love: 8 }, can: S => S.night || 'The moon is not up yet.', *run(S, a) { a.sang = S.t + 400; a.pose = 'howl'; S.sound(BEASTS[a.kind].sound, a); for (const b of S.pets) if (b !== a && S.free(b, a) && Math.hypot(b.x - a.x, b.z - a.z) < 8 && !b.task && S.chance(.6)) S.start(b, 'chorus', a); yield* S.act(a, { pose: 'howl', mins: 14, fx: 'notes', every: 3, noise: BEASTS[a.kind].sound, need: { fun: 22, love: 8 } }); } });
add('chorus', '', 'note', 'none', { *run(S, b, a) { S.look(b, a.x, a.z); yield* S.wait(b, S.range(1, 4)); S.sound(BEASTS[b.kind].sound, b); yield* S.act(b, { pose: 'howl', mins: 9, fx: 'notes', every: 4, need: { fun: 14, love: 8 } }); S.like(a, b, 3); } });
pself('snowroll', 'Roll in the snow', 'snow', { out: 1, move: 1, auto: (S, a) => S.weather === 'snow' ? (['dog', 'fox', 'frost', 'moonfox', 'pony'].includes(a.kind) ? .4 : .1) : -9, can: S => S.weather === 'snow' || 'There is no snow.', need: { fun: 34, clean: 6 }, pose: 'belly', mins: 9, fx: 'sparkle', every: 2, done: (S, a) => { a.pose = 'shake'; } });
pself('liedown', 'Lie down', 'sleep', { auto: (S, a) => mannerOf(a) === 'lazy' ? .25 : .05, need: { rest: 4 }, pose: 'lie', mins: 20 });
pself('groomself', 'Clean itself', 'brush', { auto: .05, need: { clean: 14, fun: 2 }, pose: 'groom', mins: 10 });
pself('stretchit', 'Stretch', 'wing', { auto: .03, pose: 'stretch', mins: 5 });
pself('zoom', 'Race around', 'run', { auto: (S, a) => ['wild', 'brave', 'cheeky'].includes(mannerOf(a)) || a.g < .5 ? .12 : -.05, need: { fun: 24, rest: -5 }, pose: 'play', mins: 2, *run(S, a) { for (let i = 0; i < 3; i++) yield* S.go(a, ...spot(S, a), { run: 1 }); S.give(a, 'fun', 24); S.give(a, 'rest', -4); a.pose = 'play'; yield* S.wait(a, 3); } });
pself('digup', 'Dig a hole', 'claw', { auto: (S, a) => ['dog', 'fox', 'rabbit', 'jackalope'].includes(a.kind) || mannerOf(a) === 'wild' ? .06 : -9, need: { fun: 28, clean: -12 }, move: 1, out: 1, pose: 'dig', mins: 9, noise: 'scratch', fx: 'dirt', every: 1.5, done: (S, a) => { if (S.roomAt(a.x, a.z) >= 0) return; a.muddy = true; if (S.chance(.18)) { const f = S.pick(['gem', 'carrot', 'herb']); S.add(f, 1, a); S.toast(`${a.name} dug up something: ${FOODS[f].name.toLowerCase()}!`, FOODS[f].icon, a); } else if (S.chance(.4)) S.mess('dug', a.x, a.z); } });
pself('callout', 'Make a noise', 'note', { auto: (S, a) => S.t < (a.said || 0) ? -9 : Math.min(...Object.values(a.needs)) < 25 ? .4 : .02, pose: 'call', mins: 4, before: (S, a) => { a.said = S.t + 50; S.sound(BEASTS[a.kind].sound, a); const n = a.needs, low = Object.keys(n).reduce((x, y) => n[y] < n[x] ? y : x); if (n[low] < 40) S.bubble(a, { food: 'bowl', rest: 'sleep', fun: 'ball', love: 'heart', clean: 'bath' }[low]); } });
pself('chasetail', 'Chase its tail', 'turn', { auto: (S, a) => ['dog', 'cat', 'fox'].includes(a.kind) || a.g < .4 ? .06 : -9, need: { fun: 16 }, pose: 'spin', mins: 5 });
pself('napfloor', 'Nap right here', 'sleep', { need: { rest: 50 }, auto: (S, a) => a.needs.rest < 30 ? .1 : a.needs.rest < 60 && mannerOf(a) === 'lazy' ? 0 : -9, *run(S, a) { yield* petSleep(S, a, 0); } });
pself('soar', 'Fly around the house', 'wing', { need: { fun: 40, rest: -8 }, auto: (S, a) => BEASTS[a.kind].fly && a.g >= .5 && S.weather !== 'storm' ? .12 : -9, can: (S, a) => !BEASTS[a.kind].fly ? 'It has no wings.' : a.g >= .5 || 'Its wings are still too small.', *run(S, a) { if (S.roomAt(a.x, a.z) >= 0) { const p = outside(S, a); if (!p || !(yield* S.go(a, ...p))) return false; } a.landed = false; S.sound('wings', a); const g = flight(S, a, S.range(35, 50), () => false); while (!g.next().done) { S.give(a, 'fun', S.dt); yield; } S.count('soared'); } });
pself('flutter', 'Practice flying', 'wing', { auto: (S, a) => BEASTS[a.kind].fly && a.g < .5 ? .15 : -9, can: (S, a) => !!BEASTS[a.kind].fly || 'It has no wings.', *run(S, a) { for (let i = 0; i < 3; i++) { let t = 0; while (t < 1) { yield; t = Math.min(1, t + S.dt / 3); a.y = Math.sin(t * PI) * (.3 + a.g); a.pose = 'hover'; } a.y = 0; a.pose = i === 1 ? 'roll' : 'shake'; if (i === 1) S.bubble(a, 'question'); yield* S.wait(a, 2.5); } S.give(a, 'fun', 24); S.give(a, 'rest', -4); a.g = Math.min(1, a.g + .004); } });
pself('steal', 'Steal something', 'joker', { auto: (S, a) => (a.kind === 'fox' || a.kind === 'moonfox' || mannerOf(a) === 'cheeky') && !(a.goodUntil > S.t) ? .1 : -9, need: { fun: 34 }, *run(S, a) { const m = S.items.find(i => i.meal?.n > 0); if (m && S.chance(.6)) { const p = S.beside(m)[0]; if (p && (yield* S.go(a, p[0], p[1], { slow: .7 }))) { if (!m.meal) return; m.meal.n--; if (m.meal.n < 1) m.meal = null; S.hooks.change('items'); S.give(a, 'food', 30); a.pose = 'eat'; S.sound('munch', a); yield* S.wait(a, 3); naughty(S, a, 'stole food from the table'); yield* S.go(a, ...far(S, a), { run: 1 }); } } else { a.prop = 'sock'; yield* S.go(a, ...far(S, a), { run: 1 }); a.prop = 'sock'; yield* S.go(a, ...far(S, a), { run: 1 }); naughty(S, a, 'ran off with a sock'); } S.give(a, 'fun', 30); } });
add('follow', 'Follow', 'paw', 'none', { *run(S, b, a) { const from = S.t; while (S.t - from < 150 && !a.away && !a.asleep) { if (Math.hypot(a.x - b.x, a.z - b.z) > 2.2 && a.y < 1) { if (!(yield* S.go(b, ...S.nearTo(b, a, 1.2), { run: Math.hypot(a.x - b.x, a.z - b.z) > 6 }))) yield; } else { S.look(b, a.x, a.z); b.pose = 'sit'; yield; } if (b.queue.length) return; } } });

// The gift of each kind
export const GIFTS = {
  purr: ['Purring', 'Its purr calms everybody nearby.'], guard: ['Watchfulness', 'Walks its rounds and finds what was lost.'], sneak: ['Sneaking', 'Finds little things that nobody misses. Probably.'], garden: ['Garden nose', 'Digs up seeds and weeds, and the plants thank it.'], letters: ['Night post', 'Brings letters from far away.'], ride: ['Strong back', 'Carries baskets to the market and back.'],
  luck: ['Luck', 'Coins turn up where it sits.'], dream: ['Dream light', 'Good dreams for everybody asleep nearby.'], heal: ['Healing horn', 'Mends creatures and cheers up people.'], treasure: ['Treasure hunting', 'Flies off and comes back with something shiny.'], warm: ['Living flame', 'Warms eggs and lights every fire.'],
  fire: ['Fire breath', 'Lights hearths and fire circles from across the room.'], snow: ['Frost breath', 'Makes it snow, even in summer.'], grow: ['Green breath', 'Plants grow a whole day at once.'], rain: ['Rain calling', 'Calls the rain, and now and then the thunder.'], water: ['Tide singing', 'Waters the garden and washes everything clean.'], stars: ['Star breath', 'Brings the stars down into the room.'],
};
add('gift', 'Use its gift', 'magic', 'petself', {
  auto: (S, a) => a.g >= .3 && (a.giftAt || -9999) < S.t - 1300 ? .12 + a.gift * .0008 : -9, can: (S, a) => a.g < .3 ? 'It is still too little.' : (a.giftAt || -9999) < S.t - 240 || 'It needs a rest from that.', need: { fun: 14 },
  *run(S, a) {
    const g = talent(a), pow = a.gift / 100; a.giftAt = S.t;
    if (S.chance(.3 - pow * .4 - a.g * .1)) { a.pose = 'breathe'; S.fx('smoke', a); S.bubble(a, 'question'); yield* S.wait(a, 4); a.gift = Math.min(100, a.gift + 9); S.give(a, 'fun', 5); if (g === 'fire' && S.chance(.6)) S.mess('soot', a.x, a.z); S.toast(`${a.name} tried its gift, but only a puff of smoke came out.`, 'magic', a); return; }
    const breath = { fire: 'fire', warm: 'fire', snow: 'snow', grow: 'leaf', rain: 'storm', water: 'water', stars: 'star', heal: 'star', dream: 'star' }[g];
    if (['treasure', 'guard', 'sneak', 'ride', 'letters'].includes(g)) { if (['treasure', 'letters'].includes(g) && a.g >= .5) { a.landed = false; if (S.roomAt(a.x, a.z) >= 0) { const p = outside(S, a); if (p) yield* S.go(a, ...p); } const f = flight(S, a, 26, () => false); while (!f.next().done) yield; } else for (let i = 0; i < 2; i++) yield* S.go(a, ...far(S, a), { run: 1 }); a.pose = 'show'; yield* S.wait(a, 3); }
    else yield* S.act(a, { pose: breath && a.kind !== 'moonfox' && a.kind !== 'unicorn' ? 'breathe' : g === 'purr' ? 'purr' : 'show', mins: 9, fx: breath ? 'breath' : 'magic', every: .5, noise: breath ? 'breath' : 'magic' });
    const near = r => S.household.filter(b => b !== a && Math.hypot(b.x - a.x, b.z - a.z) < r), beds = S.items.filter(i => i.crop); let say = '';
    switch (g) {
      case 'purr': for (const b of near(6)) { S.give(b, 'fun', 10); S.give(b, 'pals', 14); S.give(b, 'love', 14); b.feels = b.feels.filter(f => !['hurt', 'scare', 'soot'].includes(f[0])); S.fx('hearts', b); } break;
      case 'guard': S.earn(8 + S.range(0, 14), a); say = 'came back from its rounds with a lost coin purse.'; break;
      case 'sneak': { const f = S.pick(['berries', 'apple', 'fish', 'gem', 'honey']); S.add(f, 1, a); say = `brought something home: ${FOODS[f].name.toLowerCase()}. Better not ask.`; break; }
      case 'garden': for (const i of beds) i.crop.g = Math.min(100, i.crop.g + 10); S.add(S.pick(['carrot', 'herb']), 1, a); say = 'has been looking after the garden.'; break;
      case 'letters': S.letter?.(a); break;
      case 'ride': S.earn(12 + S.range(0, 16), a); say = 'carried a load of baskets to the market.'; break;
      case 'luck': S.earn(6 + S.range(0, 30) * (1 + pow), a); S.fx('coins', a); say = 'was sitting on a pile of coins. How?'; break;
      case 'dream': for (const b of S.household) if (b.asleep) S.feel(b, 'dream'); S.give(a, 'love', 10); say = 'filled the house with moonlight.'; break;
      case 'heal': for (const b of S.pets) if (b.ill) { b.ill = false; S.fx('magic', b); S.toast(`${a.name} healed ${b.name}.`, 'herb', b); S.count('healed'); } for (const b of near(8)) { S.feel(b, 'trust'); S.give(b, 'clean', 20); S.give(b, 'rest', 15); S.fx('sparkle', b); } break;
      case 'treasure': if (S.chance(.4 + pow * .3)) { S.add('gem', 1, a); say = 'brought home a gem and expects praise.'; } else { S.earn(15 + S.range(0, 25), a); say = 'brought home something shiny.'; } break;
      case 'warm': case 'fire': for (const i of S.items) if (i.k.fire && Math.hypot(i.x - a.x, i.z - a.z) < 14) light(S, i); for (const i of S.items) if (i.egg) i.egg.p = Math.min(100, i.egg.p + (g === 'warm' ? 14 : 7)); say = 'lit every fire in the house.'; break;
      case 'snow': S.setWeather?.('snow', 240); say = 'made it snow.'; break;
      case 'grow': for (const i of beds) { i.crop.g = Math.min(100, i.crop.g + 35 + pow * 30); S.fx('leaf', { x: i.x + .5, y: .4, z: i.z + .5 }); } say = beds.length ? 'breathed on the garden, and everything grew.' : 'made moss grow between the floorboards.'; S.hooks.change('crop'); break;
      case 'rain': S.setWeather?.(S.chance(.3) ? 'storm' : 'rain', 200); say = 'called the rain.'; break;
      case 'water': for (const i of beds) i.crop.w = 100; for (const b of near(7)) S.give(b, 'clean', 40); S.items = S.items.filter(i => !i.k.mess); S.hooks.change('items'); say = 'washed everything clean. Everything.'; break;
      case 'stars': for (const b of S.household) if (!b.asleep) { S.feel(b, 'stars'); S.give(b, 'fun', 24); } S.fx('starfall', a); say = 'brought the stars down into the garden.'; break;
    }
    if (say) S.toast(`${a.name} ${say}`, 'magic', a); a.gift = Math.min(100, a.gift + 6); S.give(a, 'fun', 14); S.give(a, 'rest', -5); S.count('gifts:' + g); S.count('magic');
  },
});

// Creatures with people
const pp2 = (id, name, icon, o) => add(id, name, icon, 'petperson', { can: (S, b, a) => a.asleep && !o.asleep ? `${a.name} is asleep.` : true, *run(S, b, a) { if (!(yield* S.reach(b, a, o.gap || .8))) return false; S.look(b, a.x, a.z); if (o.before?.(S, b, a) === false) return false; yield* S.act(b, { pose: o.pose, mins: o.mins || 8, fx: o.fx, every: 4, prop: o.prop, need: o.need, noise: o.noise }); o.done?.(S, b, a); }, ...o });
pp2('nuzzlep', 'Nuzzle', 'heart', { need: { love: 20 }, pose: 'nuzzle', fx: 'hearts', auto: (S, b, a) => (S.bond(a, b) > 25 ? .12 : -.2) + (mannerOf(b) === 'cuddly' ? .3 : 0), done: (S, b, a) => { S.like(a, b, 3); S.give(a, 'pals', 8); S.give(a, 'fun', 6); S.bubble(a, 'heart'); if (S.mood(a) < 45) { S.feel(a, 'creature'); S.toast(`${b.name} noticed that ${a.name} was sad.`, 'heart', b); } } });
pp2('begfood', 'Beg for food', 'bowl', { need: {}, pose: 'beg', mins: 6, auto: (S, b, a) => b.needs.food < 45 ? .5 + (mannerOf(b) === 'greedy' ? .4 : 0) : mannerOf(b) === 'greedy' && a.prop === 'plate' ? .6 : -9, before: (S, b) => S.bubble(b, 'bowl'), done: (S, b, a) => { if (a.prop === 'plate' && S.chance(.6)) { S.give(b, 'food', 18); S.like(a, b, 3); S.fx('hearts', b); } else if (a.type === 'p' && !a.visitor && !a.task?.user && b.needs.food < 45 && S.free(a, b)) { if (a.task) S.stop(a); S.start(a, 'feed', b, { arg: '' }); } } });
pp2('bringtoy', 'Bring a toy', 'ball', { need: { fun: 6 }, pose: 'bow', prop: 'ball', mins: 5, auto: (S, b, a) => b.needs.fun < 60 ? .3 : -.1, before: (S, b) => S.bubble(b, 'ball'), done: (S, b, a) => { if (!a.visitor && !a.task?.user && S.free(a, b) && S.chance(.75)) { if (a.task) S.stop(a); S.start(a, 'fetch', b); } } });
pp2('nudge', 'Climb on the lap', 'sleep', { need: { love: 26, rest: 6 }, pose: 'sleep', mins: 20, auto: (S, b, a) => S.small(b) && a.on?.k === 'sit' ? .5 : -9, gap: .5, done: (S, b, a) => { S.like(a, b, 4); S.feel(a, 'creature'); S.give(a, 'pals', 10); } });
pp2('watchp', 'Watch curiously', 'eye', { need: { fun: 8 }, pose: 'sit', mins: 10, auto: (S, b, a) => a.task && !a.task.joint ? .08 : -9, gap: 1.4 });
pp2('jumpon', 'Wake with a pounce', 'claw', { asleep: 1, need: { fun: 20 }, pose: 'play', mins: 3, auto: (S, b, a) => a.asleep && S.hour > 6.5 && S.hour < 11 && a.needs.rest > 70 ? .6 : -9, done: (S, b, a) => { a.wake = true; S.bubble(a, 'scared'); } });
pp2('greet', 'Greet', 'paw', { need: { fun: 6, love: 8 }, pose: 'play', mins: 4, auto: (S, b, a) => a.visitor ? .15 : -9, done: (S, b, a) => S.like(a, b, 4) });

// Creatures with each other
const pb2 = (id, name, icon, o) => add(id, name, icon, 'petpet', {
  can: (S, a, b) => b.asleep && !o.asleep ? `${b.name} is asleep.` : o.if ? o.if(S, a, b) : true,
  *run(S, a, b) { if (!S.free(b, a) && !o.asleep) { S.bubble(a, 'busy'); return false; } if (!(yield* S.reach(a, b, .55 + .35 * (a.g + b.g)))) return false; if (!o.asleep) { if (!S.free(b, a)) return false; S.join(b, a); S.look(b, a.x, a.z); } if (o.whole) return yield* o.whole(S, a, b); if (o.reply) b.pose = o.reply; yield* S.act(a, { pose: o.pose, mins: o.mins || 10, fx: o.fx, every: 4, noise: o.noise, each: d => { for (const p of [a, b]) for (const n in o.need) S.give(p, n, o.need[n] * d / (o.mins || 10)); } }); S.like(a, b, o.bond ?? 5); o.done?.(S, a, b); }, ...o, if: undefined,
});
pb2('sniffhello', 'Say hello', 'paw', { need: { love: 10, fun: 8 }, pose: 'sniff', reply: 'sniff', mins: 6, auto: (S, a, b) => S.bond(a, b) < 15 ? .15 : .0, done: (S, a, b) => { if (S.chance(.2)) { S.like(a, b, -9); a.pose = b.pose = 'hiss'; S.bubble(b, 'angry'); } } });
pb2('chase', 'Chase', 'run', { need: { fun: 46, rest: -6 }, auto: .12, *whole(S, a, b) { for (let i = 0; i < 3; i++) { const p = far(S, b); part(a, b).gen = (function* () { yield* S.go(b, ...p, { run: 1 }); while (a.task?.partner === b.id) { b.pose = 'bow'; yield; } })(); yield* S.wait(a, .8); yield* S.go(a, ...p, { run: 1 }); S.give(a, 'fun', 14); S.give(b, 'fun', 14); } a.pose = b.pose = 'play'; yield* S.wait(a, 4); S.give(a, 'rest', -5); S.give(b, 'rest', -5); S.like(a, b, 7); S.count('played'); } });
pb2('wrestle', 'Wrestle', 'claw', { need: { fun: 40, clean: -8 }, pose: 'play', reply: 'roll', mins: 12, auto: .1, noise: 'growl', fx: 'dirt', bond: 6, done: (S, a, b) => { if (S.chance(.12)) { S.like(a, b, -10); S.bubble(b, 'angry'); b.pose = 'hiss'; } S.count('played'); } });
pb2('groomeach', 'Groom', 'brush', { need: { clean: 30, love: 24 }, pose: 'nuzzle', reply: 'purr', mins: 14, auto: (S, a, b) => S.bond(a, b) > 25 ? .1 : -9, fx: 'hearts', bond: 6 });
pb2('naptogether', 'Nap together', 'sleep', { need: { rest: 34, love: 24 }, pose: 'sleep', reply: 'sleep', mins: 70, auto: (S, a, b) => S.bond(a, b) > 35 && a.needs.rest < 65 ? .25 : -9, fx: 'zzz', bond: 6 });
pb2('teachfly', 'Teach to fly', 'wing', { need: { fun: 30, love: 16 }, pose: 'hover', reply: 'hover', mins: 14, auto: (S, a, b) => BEASTS[a.kind].fly && a.g >= 1 && BEASTS[b.kind].fly && b.g < 1 ? .3 : -9, if: (S, a, b) => BEASTS[a.kind].fly && a.g >= 1 && BEASTS[b.kind].fly && b.g < 1 || 'A grown flier can teach a young one.', bond: 9, done: (S, a, b) => { b.g = Math.min(1, b.g + .02); S.bubble(b, 'wing'); } });
pb2('showoff', 'Show off', 'crown', { need: { fun: 20, love: 8 }, pose: 'show', reply: 'sit', mins: 8, auto: (S, a) => mannerOf(a) === 'brave' || a.kind === 'griffin' ? .12 : -.05, bond: 3 });
pb2('leapfrog', 'Leap over each other', 'jump', { need: { fun: 40, rest: -6 }, auto: (S, a, b) => S.bond(a, b) > 5 ? .09 : -9, *whole(S, a, b) { let p = a, q = b; b.pose = 'crouch'; for (let i = 0; i < 6; i++) { const f = Math.atan2(q.x - p.x, q.z - p.z), x = q.x + Math.sin(f) * 1.1, z = q.z + Math.cos(f) * 1.1; if (!S.walkable(Math.floor(x), Math.floor(z)) || !S.clear([p.x, p.z], [x, z])) break; const x0 = p.x, z0 = p.z; let t = 0; p.dir = f; q.pose = 'crouch'; while (t < 1) { yield; t = Math.min(1, t + S.dt / 1.5); p.x = x0 + (x - x0) * t; p.z = z0 + (z - z0) * t; p.y = Math.sin(t * PI) * (.5 + .55 * q.g); p.pose = 'leap'; } p.y = 0; S.sound('thud', p); p.pose = 'crouch'; yield* S.wait(a, .8); [p, q] = [q, p]; } a.y = b.y = 0; for (const c of [a, b]) { S.give(c, 'fun', 36); S.give(c, 'rest', -5); c.pose = 'play'; } S.like(a, b, 7); yield* S.wait(a, 3); S.count('played'); } });
pb2('flypair', 'Fly side by side', 'wing', { need: { fun: 44, rest: -8 }, auto: (S, a, b) => BEASTS[a.kind].fly && BEASTS[b.kind].fly && a.g > .5 && b.g > .5 && S.bond(a, b) > 20 && S.weather !== 'storm' ? .1 : -9, if: (S, a, b) => (BEASTS[a.kind].fly && BEASTS[b.kind].fly && a.g > .5 && b.g > .5) || 'Both of them need strong wings.', *whole(S, a, b) { if (S.roomAt(a.x, a.z) >= 0 || S.roomAt(b.x, b.z) >= 0) { const p = outside(S, a); if (!p) return false; part(a, b).gen = (function* () { yield* S.go(b, ...S.freeSpot(p[0], p[1], 1)); while (a.task?.partner === b.id) yield; })(); if (!(yield* S.go(a, ...p))) return false; yield* S.reach(a, b, 1.6); if (S.roomAt(b.x, b.z) >= 0) return false; } a.landed = b.landed = false; S.sound('wings', a); part(a, b).gen = flight(S, b, 40, () => a.task?.partner === b.id); yield* S.wait(a, 1.2); const g = flight(S, a, 40, () => false); while (!g.next().done) { S.give(a, 'fun', S.dt); S.give(b, 'fun', S.dt); yield; } S.like(a, b, 9); S.feel(a, 'flew'); S.feel(b, 'flew'); S.count('soared'); } });
pb2('squabble', 'Squabble', 'storm', { need: { fun: 4 }, pose: 'hiss', reply: 'hiss', mins: 6, auto: (S, a, b) => S.bond(a, b) < -5 || S.mood(a) < 30 ? .25 : -9, noise: 'growl', fx: 'puff', bond: -8 });
pb2('sharetoy', 'Share a toy', 'ball', { need: { fun: 30, love: 14 }, pose: 'bow', reply: 'play', mins: 10, auto: (S, a, b) => S.bond(a, b) > 10 ? .1 : -.05, bond: 6 });
add('dash', '', 'run', 'none', { *run(S, a, t) { yield* S.go(a, t.x, t.z, { run: 1 }); } });
add('amble', '', 'walk', 'none', { *run(S, a) { for (let k = 0; k < 20; k++) { const x = a.homeX + S.range(-2, 2), z = a.homeZ + S.range(-2, 2); if (S.walkable(Math.floor(x), Math.floor(z)) && S.roomAt(x, z) < 0) { yield* S.go(a, x, z, { slow: .7 }); break; } } yield* S.act(a, { pose: S.pick(['sniff', 'sit', 'shy']), mins: 6 }); } });
add('arrive', '', 'hand', 'none', { *run(S, a) { yield* S.go(a, ...S.freeSpot(11.5, 12.5, 0)); yield* S.act(a, { pose: 'idle+wave', mins: 8 }); } });
add('leave', '', 'hand', 'none', { *run(S, a) { yield* S.go(a, 11.5, 20.4); S.guest = null; S.hooks.change('who'); a.gone = true; } });
