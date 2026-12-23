// Saves the whole town: every friend and thing with its place, look, and what it is on or holding.
// It all has to fit in one save of about 17,000 characters, so each thing is a short list:
//   [kind, look, place, x, y, state, grown, holder, slot, offset]   (empty ends are left off)
// place is a number in the list of places, or -1 for the bag. holder is another thing's number, or a fixture's name.
import { W, make, attach, detach, resettle, info } from './world.js';
import { isBeing } from './actors.js';

const LIMIT = 16500;
const top = o => { while (o.at) o = o.at.to; return o; };

function pack(places) {
  const list = W.all, index = new Map(list.map((o, i) => [o, i]));
  const rows = list.map(o => {
    const home = o.at ? top(o).place : o.place, a = o.at;
    const row = [o.k, o.v, home ? places.indexOf(home) : -1, Math.round(o.x) || 0, Math.round(o.y) || 0, o.st || 0, Math.round(o.growTo * 100) === 100 ? 0 : o.growTo];
    if (a) row.push(a.to.fixture ? a.to.id : index.get(a.to), a.slot, Math.round(a.dx) || 0);
    while (!row.at(-1)) row.pop();
    return row;
  });
  const fixtures = {};
  for (const p of places) for (const f of p.fixtures) if (f.keep && JSON.stringify(f.s) !== f.s0) (fixtures[p.id] ??= {})[f.id] = f.s;
  return { v: 1, calm: 1, things: rows, fixtures, seen: places.filter(p => p.seen).map(p => p.id), at: W.place?.id, night: W.night, gift: W.gift, music: W.music };
}
export function save(places) {
  let data = pack(places);
  // Too much stuff: the oldest loose snacks go first
  while (JSON.stringify(data).length > LIMIT) {
    const spare = W.all.filter(o => !isBeing(o) && !o.drag && !o.kids.length && (!o.at || o.at.slot === 'top') && o.place !== W.place).concat(W.all.filter(o => !isBeing(o) && !o.drag && !o.kids.length && !o.at)).slice(0, 15);
    if (!spare.length) break;
    for (const o of spare) { if (o.at) o.at.to.kids.splice(o.at.to.kids.indexOf(o), 1); W.all.splice(W.all.indexOf(o), 1); o.gone = true; }
    data = pack(places);
  }
  return GameProgress.save('freya', 'world', data);
}
export function load(data, places, known) {
  if (data?.v !== 1) return false;
  const made = data.things.map(([k, v, home = 0, x = 0, y = 0, st = 0, grow = 0]) => {
    if (!known(k)) return null;
    const o = make(k, v, x, y, home < 0 ? null : places[home] || places[0]);
    o.st = st; if (grow) o.grow = o.growTo = grow;
    return o;
  });
  data.things.forEach((row, i) => {
    const o = made[i], [, , home = 0, , , , , to, slot, dx = 0] = row;
    if (!o || to === undefined) return;
    const holder = typeof to === 'string' ? places[home]?.fixtures.find(f => f.id === to) : made[to];
    if (holder && (!holder.fixture || holder.seats?.[slot ?? 0])) attach(o, holder, slot ?? 0, dx);
  });
  for (const p of places) { p.seen = data.seen.includes(p.id); for (const f of p.fixtures) { const s = data.fixtures?.[p.id]?.[f.id]; if (s) Object.assign(f.s, s); } }
  for (const o of W.all) if (!o.at && o.place) resettle(o);
  if (!data.calm) quieten(places);
  Object.assign(W, { night: !!data.night, gift: data.gift, music: data.music !== false });
  return true;
}
// Towns saved before places opened with fewer friends: whoever was never moved goes to wait with the others.
// Anyone who has been moved, dressed up or given something stays.
function quieten(places) {
  for (const p of places) for (const [k, v, x, y, seat, wearing = []] of p.waiting) {
    const o = W.all.find(o => o.k === k && o.v === v && (seat ? o.at?.to.fixture && o.at.to.id === seat && o.at.to.place === p : !o.at && o.place === p && Math.abs(o.x - x) < 4 && Math.abs(o.y - y) < 4));
    if (o && o.growTo === 1 && o.kids.length === wearing.length && o.kids.every((q, i) => q.k === wearing[i][0])) wait(o);
  }
}
const wait = o => { detach(o); o.place = null; o.on = null; o.rest = true; };
// Fills a place with what belongs there. A few friends are there to begin with; the others wait to be fetched.
export function furnish(p, friendsToo) {
  p.seen = true;
  for (const [k, v, x, y] of p.stuff) resettle(make(k, v, x, y, p));
  if (friendsToo) for (const [k, v, x, y, seat, wearing = []] of [...p.folk, ...p.waiting]) {
    const o = make(k, v, x, y, p), f = seat && p.fixtures.find(q => q.id === seat);
    if (f) attach(o, f, 0); else resettle(o);
    for (const [thing, look, slot] of wearing) attach(make(thing, look, x, y, p), o, slot);
    if (p.waiting.some(q => q[0] === k && q[1] === v)) wait(o);
  }
}
