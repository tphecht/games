// Plays the house without a screen: node freya/house/check.mjs [minutes of play]
// It taps like a child would, opens every present, and says what went wrong.
import { Home, GIFTS, WANTS } from './home.js';
import { KINDS } from './looks.js';

const mins = +process.argv[2] || 60, S = new Home(), acts = {}, fails = {}; let bad = 0, hugs = 0;
const wrong = t => { bad++; if (bad < 15) console.log('  wrong:', t); }, error = console.error; console.error = (...a) => { wrong(a.map(q => q?.stack || q).join(' ')); };
S.build(); S.addKid(0); S.addPet(0); const done = S.onDone.bind(S); S.onDone = (a, t) => { acts[t.act] = (acts[t.act] || 0) + 1; done(a, t); };
for (const it of S.items) { const why = S.items.some(o => o !== it && !!o.k.flat === !!it.k.flat && S.tiles(o).some(p => S.tiles(it).some(q => q[0] === p[0] && q[1] === p[1]))); if (why) wrong(`${it.k.id} at ${it.x},${it.z} overlaps`); if (S.roomAt(it.x, it.z) >= 0 && it.k.slots.length && !S.beside(it).length) wrong(`${it.k.id} cannot be reached`); }
const from = Date.now(); let night = 0;
for (let t = 0; t < mins * 60; t++) { // one second at a time
  for (let i = 0; i < 10; i++) S.tick(.22);
  if (S.full) { const { g, i } = S.nextGift(); S.opened(i); if (g === 'friend') S.addKid(S.pick(S.strangers())); else if (g === 'egg') { if (!S.putEgg(Math.floor(S.rnd() * KINDS.length), 0)) wrong('no room for an egg'); } else if (g !== 'shower') { const it = S.putThing(g); if (!it) wrong('no room for ' + g[0]); else if (it.x !== g[1] || it.z !== g[2]) wrong(`${g[0]} did not fit at its place, now at ${it.x},${it.z}`); } }
  if (t % 9 === 0) { const a = S.pick(S.household), r = S.rnd(); if (r < .5) S.care(a, S.pick(WANTS)); else if (r < .65) S.hug(a); else if (r < .9) S.useThing(a, S.pick(S.items)); else if (r < .95) S.meet(a, S.pick(S.household.filter(b => b !== a))); else S.walkTo(a, S.range(3, 22), S.range(2, 18)); }
  const egg = S.items.find(i => i.egg); if (egg && t % 20 === 5) S.useThing(S.people[0], egg);
  if (t % 400 === 399) { S.setNight(true); night = t; } if (night && t === night + 60) S.setNight(false);
  if (night && t === night + 50) { const up = S.household.filter(a => !a.asleep).length; if (up > S.household.length / 2) wrong(`${up} of ${S.household.length} are awake at night`); }
  for (const a of S.household) { if (![a.x, a.z, ...Object.values(a.needs)].every(Number.isFinite)) throw new Error('lost somebody ' + a.kind); if (a.y > 9) wrong('too high'); const k = a.task?.act; if (a.task && S.t - a.task.since > 220 && !a.asleep && !a.stuck) { a.stuck = 1; fails[k] = (fails[k] || 0) + 1; } if (!a.task) a.stuck = 0; }
}
const again = Home.from(JSON.parse(JSON.stringify(S.pack()))); if (again.items.length !== S.items.length || again.pets.length !== S.pets.length) wrong('the save is not the same');
console.log(`${mins} minutes in ${Date.now() - from} ms: ${S.people.length} children, ${S.pets.length} pets, ${S.gifts} of ${GIFTS.length} presents, save ${JSON.stringify(S.pack()).length} characters`);
console.log('done:', Object.entries(acts).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', ')); console.log('too long:', JSON.stringify(fails), ' wrong:', bad); process.exitCode = bad ? 1 : 0;
