// Plays the house without a screen and reports anything that goes wrong.
//   node violet/wildhearth/check.mjs [houses] [days] [alone]
import { Sim, NEEDS } from './sim.js';
import { ACTS } from './acts.js';
import { unpack } from './story.js';
import './journeys.js';
import { KITS } from './rooms.js';
import { LANDS, LOT } from './sim.js';
import { REALMS, STOPS } from './realms.js';
import { TRAITS } from './people-data.js';
import { ADVENTURES } from './tales.js';
import { SKILLS } from './sim.js';
import { NEIGHBORS } from './people-data.js';
import { THINGS, CATS } from './catalog.js';
import { ICONS } from './icons.js';
import { BEASTS, KIND_IDS } from './beasts-data.js';
const quiet = process.argv.includes('alone'), [houses = 3, days = 10] = process.argv.slice(2).map(Number).filter(n => n), problems = new Set(), done = {}, log = {};
const err = console.error; console.error = (a, b) => { problems.add(`${String(a).replace(/^\S+ /, '')} ${b?.stack?.split('\n').slice(0, 3).join(' | ')}`); };
for (const t of THINGS) for (const a of [...t.acts, ...(t.pet || [])]) if (!ACTS[a]) problems.add(`${t.id} names an unknown act: ${a}`);
for (const a of [...ADVENTURES, ...STOPS]) { if (!REALMS.some(r => r.id === a.realm)) problems.add('No such land: ' + a.title); for (const p of a.picks) { if (!p.win?.text || !p.lose?.text) problems.add('Missing text: ' + a.title); if (p.help?.trait && !TRAITS.some(t => t.id === p.help.trait)) problems.add('No such trait: ' + p.help.trait); if (p.help?.skill && !SKILLS[p.help.skill]) problems.add('No such skill: ' + p.help.skill); if (p.help?.talent && !Object.values(BEASTS).some(b => b.talent === p.help.talent)) problems.add('No such talent: ' + p.help.talent); } }
for (const [id, a] of Object.entries(ACTS)) if (a.name && !ICONS[a.icon]) problems.add(`${id} has no picture: ${a.icon}`);
for (const t of CATS) if (!ICONS[t.icon]) problems.add(`${t.id} has no picture: ${t.icon}`);
for (const r of REALMS) if (!THINGS.some(t => t.gift === r.id && t.id === r.gift)) problems.add(`The gift of ${r.id} is not in the shop`);
// Ready rooms, more land, and rooms that grow
{
  const S = new Sim(); S.newHouse(); S.coins = 1e6; for (const l of LANDS) { if (!S.buyLand(l.id)) problems.add('Cannot buy ' + l.name); for (const [k, x, z] of l.items) if (!S.items.some(i => i.k.id === k && i.x === x && i.z === z)) problems.add(`${l.name} lacks its ${k}`); }
  const p = S.pack(), n = S.items.length; setAll(unpack(JSON.parse(JSON.stringify(p)))); function setAll(q) { if (q.items.length !== n || LOT.w !== 43 || LOT.d !== 29) problems.add('Land is lost when saving'); }
  if (!S.route(-7, 12, 34, 10)) problems.add('No way across the new land');
  for (const k of KITS) { const S = new Sim(); S.newHouse(); S.items = S.items.filter(i => i.k.fixed); S.rooms = []; S.gaps = {}; S.rebuild(); const why = S.kitWhy(k, 8, 6), lost = why || S.placeKit(k, 8, 6); if (lost.length) problems.add(`${k.name}: ${lost}`); if (!Object.values(S.gaps).includes('d')) problems.add(`${k.name} has no door`); for (const it of S.items) if (it.k.acts.length + (it.k.pet?.length || 0) && it.k.slots.length && !it.k.slots.some(s => (s.p && s.k === 'front' ? [S.toWorld(it, ...s.p)] : S.beside(it)).some(at => S.route(12, 19, at[0], at[1])))) problems.add(`${k.name}: nobody can reach the ${it.k.id}`);
    const q = S.rooms[0], r = { x: q.x, z: q.z, w: q.w + 2, d: q.d + 1 }; if (S.roomWhy(r, 0)) problems.add(`${k.name} cannot grow: ${S.roomWhy(r, 0)}`); else { const g = Object.keys(S.gaps).length; S.growRoom(0, r); if (Object.keys(S.gaps).length < g) problems.add(`${k.name} loses a door when it grows`); } }
}
// Every plaything alone in an empty garden, used by whoever is allowed to
for (const t of THINGS.filter(t => ['play', 'pet', 'far'].includes(t.cat))) for (const id of new Set([...t.acts, ...(t.pet || [])])) {
  const A = ACTS[id]; let tried = 0, did = 0;
  for (const kind of ['dog', 'cat', 'ember', 'griffin', 'owl']) for (const g of [.3, 1]) {
    const S = new Sim(); S.newHouse(); S.items = S.items.filter(i => i.k.fixed); S.addPerson({ ...NEIGHBORS[0], n: 0 }); const it = S.place(t.id, 12, 10, tried % 4); S.rooms = []; S.rebuild(); it.full = 3; if (id.endsWith('egg')) S.layEgg('ember', it);
    const a = A.for === 'thing' ? S.people[0] : S.addPet(kind, 0, { g }); for (const n in a.needs) a.needs[n] = 60; if (A.can && A.can(S, a, it) !== true) continue; a.x = 9.5; a.z = 14.5; a.needs.rest = 95; tried++; const n0 = S.tally['act:' + id] || 0; S.order(a, id, it); for (let i = 0; i < 1600 && (S.tally['act:' + id] || 0) === n0; i++) { S.tick(.25); if (!(a.x > -3 && a.z > -3 && a.y > -1 && a.y < 6)) { problems.add(`${id}: somebody ends up at ${a.x}, ${a.y}, ${a.z}`); break; } }
    if ((S.tally['act:' + id] || 0) > n0) { did++; for (let i = 0; i < 20; i++) S.tick(.1); if (a.y > .2 && !a.on && !a.task) problems.add(`${id}: left hanging in the air`); if (it.move && !Object.keys(it.use).length) problems.add(`${id}: still moving`); } if (A.for === 'thing') break;
  }
  if (tried && did < tried) problems.add(`${t.id}: ${id} worked ${did} of ${tried} times`);
}
const sum = {}; let n = 0;
for (let h = 0; h < houses; h++) {
  let S = new Sim(); S.newHouse(); for (const i of [h % 8, (h + 3) % 8]) S.addPerson({ ...NEIGHBORS[i], n: i });
  S.coins = 3000; if (h % 3) for (const id of ['easel', 'harp', 'chess', 'telescope', 'musicbox', 'toybox', 'hoops', 'perch', 'post', 'cauldron', 'crystal', 'dummy', 'bench2', 'swing', 'tank', 'mirror', 'grandbed', 'groomer', 'hive', 'pettub', 'hoard', 'target', 'kite', 'birdbath', 'dollhouse', 'drum', 'stall']) for (let k = 0; k < 400; k++) { const x = Math.floor(S.rnd() * 27), z = Math.floor(S.rnd() * 21), r = Math.floor(S.rnd() * 4); const T = THINGS.find(t => t.id === id); if (!S.blocked(T, x, z, r)) { S.place(id, x, z, r); S.rebuild(); break; } }
  const hook = s => { s.hooks.popup = (e, d) => { log[e.title] = (log[e.title] || 0) + 1; if (!e.picks) return d(); const ok = e.picks.filter(p => !p.no); const r = d(s.pick(ok).n); if (r && !r.text) problems.add('No text after a choice in ' + e.title); }; s.hooks.panel = (k, b) => { log['panel ' + k] = (log['panel ' + k] || 0) + 1; if (k === 'trust') s.keepStray(b, true); if (k === 'gate') { const open = REALMS.map((r, i) => i).filter(i => s.realmOpen(i)), t = s.depart(b, s.pick(open), s.company(b).filter(x => !s.companyNo(b, x) && s.chance(.4))); if (s.chance(.15)) setTimeout(() => s.callHome(t)); } }; };
  hook(S); S.layEgg(KIND_IDS[6 + h % 12]); S.addPet(KIND_IDS[h % 6], 0, { g: 1 }); S.addPet(KIND_IDS[12 + h % 6], 0, { g: 1 }); S.addPet(KIND_IDS[(h + 2) % 18], 0, { g: .2 });
  for (let d = 0; d < days; d++) {
    for (let m = 0; m < 1440; m += 2) {
      S.tick(2); if (m % 60) continue;
      for (const a of S.household) { for (const q of NEEDS[a.type]) { (sum[q + a.type] ||= [0, 0, 0]); sum[q + a.type][0] += a.needs[q]; sum[q + a.type][1]++; if (a.needs[q] < 8) sum[q + a.type][2]++; if (!(a.needs[q] >= 0)) problems.add('Bad number: ' + q); } if (!(a.x >= -4 && a.x < 32) || !(a.z >= -4)) problems.add(`${a.name} is out of the world`); }
      if (quiet) continue;
      if (m % 480 === 0 && !S.trips.length) { const a = S.people.find(p => !p.away && ACTS.explore.can(S, p) === true), g = S.items.find(i => i.k.id === 'arch'); if (a) S.order(a, 'explore', g); }
      // Orders at random, as a player would give them
      const a = S.pick(S.household), things = S.items.filter(i => (a.type === 'p' ? i.k.acts : i.k.pet)?.length), pickAct = (list, t) => { const ok = list.filter(id => ACTS[id] && ACTS[id].menu !== false && (!ACTS[id].can || ACTS[id].can(S, a, t) === true)); if (!ok.length) return; const id = S.pick(ok); let arg; if (ACTS[id].options) { const o = ACTS[id].options(S, a, t).filter(x => !x.no); if (!o.length) return; arg = S.pick(o).arg; } S.order(a, id, t, arg); };
      if (S.chance(.5) && things.length) { const t = S.pick(things); pickAct(a.type === 'p' ? t.k.acts : t.k.pet, t); }
      else { const b = S.pick(S.all.filter(x => x !== a)); if (b) { const kind = b.stray ? 'stray' : a.type === 'p' ? b.type === 'p' ? 'person' : 'beast' : b.type === 'p' ? 'petperson' : 'petpet'; if (!(a.type === 'b' && b.stray)) pickAct(Object.keys(ACTS).filter(id => ACTS[id].for === kind), b); } }
    }
    for (const [k, v] of Object.entries(S.tally)) if (k.startsWith('act:')) done[k] = (done[k] || 0) + v;
    const s = JSON.stringify(S.pack()); n = Math.max(n, s.length); S = unpack(JSON.parse(s)); hook(S);
    if (JSON.stringify(unpack(JSON.parse(s)).pack()).length < s.length * .97) problems.add('Something is lost when saving');
  }
  console.log(`House ${h + 1}: ${S.people.length} people, ${S.pets.map(p => `${p.kind} ${p.g.toFixed(2)}`).join(', ')}, ${Math.round(S.coins)} coins, goals ${Object.keys(S.goals).length}`);
}
const never = Object.keys(ACTS).filter(a => !done['act:' + a] && !['with'].includes(a));
console.log('Average needs, and how often one is nearly empty:', Object.entries(sum).map(([k, v]) => `${k} ${Math.round(v[0] / v[1])} (${(v[2] / v[1] * 100).toFixed(1)}%)`).join(', '));
console.log('Largest save:', n, 'characters of 20000');
console.log('Acts by count:', Object.entries(done).filter(([k]) => k.startsWith('act:')).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k.slice(4)} ${v}`).join(', '));
console.log('Never finished:', never.join(', ') || 'none'); console.log('Happened:', Object.entries(log).map(([k, v]) => `${k} ${v}`).join(', '));
// Flying: every ring, feather and place can be reached
{ const F = await import('./flights.js'); for (const c of F.COURSES) { const r = F.rings(c); r.forEach((q, i) => { if ([q.x, q.y, q.z].some(v => !Number.isFinite(v)) || q.y - F.over(q.x, q.z) < c.r) problems.add(`Course ${c.id}: ring ${i} touches the ground`); if (Math.hypot(q.x, q.z) > 145) problems.add(`Course ${c.id}: ring ${i} is behind the edge`); if (F.ISLES.some(([x, y, z, k]) => Math.hypot(q.x - x, q.z - z) < k * 3.4 && Math.abs(q.y - y) < c.r)) problems.add(`Course ${c.id}: ring ${i} is inside an island`); const o = r[i - 1]; if (o && Math.hypot(q.x - o.x, q.y - o.y, q.z - o.z) < 20) problems.add(`Course ${c.id}: ring ${i} comes too soon`); }); } for (const [i, [x, y, z, abs]] of F.FEATHERS.entries()) if (Math.hypot(x, z) > 126 || (abs && y < F.over(x, z) + 2)) problems.add(`Feather ${i} cannot be reached`); for (const q of F.SIGHTS) if (q.place && (Math.hypot(q.x, q.z) > 128 || !(await import('./realm-shapes.js')).PLACES[q.place])) problems.add(`${q.name} cannot be found`); }
console.log(problems.size ? `${problems.size} problems:\n` + [...problems].slice(0, 25).join('\n') : 'No problems.'); process.exitCode = problems.size ? 1 : 0;
