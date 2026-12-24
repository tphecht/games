// Journeys through the Moongate: who goes, how far they are, what they come across, and what they bring home.
// realm.js draws them, realms.js and tales.js hold the texts.
import { Sim, clamp } from './sim.js';
import { ADVENTURES } from './tales.js';
import { REALMS, STOPS } from './realms.js';
import { BEASTS } from './beasts-data.js';
import { FOODS } from './catalog.js';

// Saved journeys name their stops by their place in this list, so new ones go at the end of STOPS.
export const ALL_STOPS = [...ADVENTURES, ...STOPS];
export const LEG = 30, FINDS = 4, STRONG = 3; // minutes from stop to stop, things lying along the way, how many mishaps they can take
const P = Sim.prototype;

P.realmOpen = function (i) { return !i || !!this.flags.hearts?.[REALMS[i - 1].id]; };
P.company = function (a) { return this.household.filter(b => b !== a && !b.away && !b.riding && !this.household.some(r => r.riding === b.id) && !(b.type === 'b' && b.g < .3)); };
P.companyNo = function (a, b) { return b.ill ? 'Not feeling well' : b.needs.rest < 20 ? 'Too tired' : b.needs.food < 15 ? 'Too hungry' : b.type === 'b' && this.bond(a, b) < 20 ? 'Does not trust you enough yet' : ''; };
P.party = function (trip) { return trip.who.map(id => this.who(id)).filter(Boolean); };

P.depart = function (a, realm, others = []) {
  const R = REALMS[realm], all = ALL_STOPS.map((s, i) => i).filter(i => ALL_STOPS[i].realm === R.id), seen = this.flags.seen || [], stops = [];
  while (stops.length < R.of) { const free = all.filter(i => !stops.includes(i)), fresh = free.filter(i => !seen.includes(i)); stops.push(this.pick(fresh.length ? fresh : free)); }
  this.flags.seen = [...stops, ...seen.filter(i => !stops.includes(i))].slice(0, 16);
  const who = [a, ...others.slice(0, 3)], trip = { realm, who: who.map(b => b.id), stops, at: 0, leg: LEG, of: LEG, strong: STRONG + (others.length ? 1 : 0), state: 'walk', got: [], took: 0, line: this.pick(R.trail), told: false };
  for (const b of who) { if (b.task && b !== a) this.stop(b); b.queue = []; b.asleep = false; b.away = { trip }; b.hidden = true; b.pose = 'idle'; this.fx('portal', b); }
  this.trips.push(trip); this.count('quests'); this.sound('magic', a); this.hooks.change('trips', trip); return trip;
};
// Runs with the clock
P.travel = function (trip, d) {
  if (trip.state === 'stop') return; trip.leg -= d;
  if (trip.state === 'walk' && !trip.told && trip.leg < trip.of * .6) { trip.told = true; this.hooks.change('diary', trip); }
  if (trip.leg > 0) return;
  if (trip.state === 'home') return this.arrive(trip);
  for (let i = 0; i < FINDS; i++) if (!(trip.took & 1 << i) && this.chance(.3)) this.find(trip, i, true);
  trip.state = 'stop'; this.meet(trip);
};
// Something small that lies along the way
P.find = function (trip, i, quiet) {
  if (trip.took & 1 << i) return null; trip.took |= 1 << i; const r = this.rnd(), R = REALMS[trip.realm].id; let icon, name;
  if (r < .56) { const n = 3 + Math.floor(this.rnd() * 6) + trip.realm; this.earn(n); trip.coins = (trip.coins || 0) + n; icon = 'coin'; name = `${n} coins`; }
  else { const f = r > .95 ? 'gem' : this.pick({ wood: ['berries', 'herb', 'apple'], peaks: ['herb', 'berries'], coast: ['fish', 'fish', 'herb'], embers: ['pepper', 'herb'], isles: ['apple', 'honey', 'berries'], moon: ['moonberry', 'herb'] }[R].filter(f => FOODS[f])); this.add(f, 1); trip.got.push([FOODS[f].icon, FOODS[f].name, f]); icon = FOODS[f].icon; name = FOODS[f].name; }
  this.count('found'); if (!quiet) this.hooks.change('find', trip); return { icon, name };
};
// The best that anybody in the party can do
P.helpOf = function (h, who) { if (!h) return 0; if (h.dragon) return who.some(b => BEASTS[b.kind]?.dragon && b.g >= .3) ? .6 : 0; const p = who.filter(b => b.type === 'p'), q = who.filter(b => b.type === 'b'); return Math.max(0, ...p.flatMap(a => (q.length ? q : [null]).map(b => this.helps(h, a, b)))); };
P.meet = function (trip) {
  const R = REALMS[trip.realm], who = this.party(trip); if (!who.length) { this.trips = this.trips.filter(t => t !== trip); return; }
  const a = who[0], b = who.find(x => x.type === 'b'), last = trip.at >= trip.stops.length, ad = last ? R.heart : ALL_STOPS[trip.stops[trip.at]];
  const picks = last ? [{ n: 0, t: 'Go closer', no: '', note: '' }] : ad.picks.map((p, n) => ({ n, t: p.t, no: p.beast && !b ? 'Only with a creature' : p.cost && !this.endless && this.coins < p.cost ? 'Not enough coins' : '', note: [p.cost && `${p.cost} coins`, this.helpOf(p.help, who) > .15 && 'Good chance'].filter(Boolean).join(', ') }));
  this.hooks.popup({ kind: 'journey', trip, title: ad.title, place: ad.place, text: last ? R.name === ad.title ? '' : 'You have come to the end of the path. Something is waiting here.' : ad.text, picks, who }, n => {
    let res, ok = true; const p = ad.picks?.[n], first = last && !this.flags.hearts?.[R.id];
    if (last) { this.flags.hearts = { ...this.flags.hearts, [R.id]: (this.flags.hearts?.[R.id] || 0) + 1 }; res = first ? ad : { ...ad, coins: Math.round(ad.coins / 2), egg: this.chance(.35) ? ad.egg : null }; this.count('hearts'); if (first) { this.count('lands'); this.hooks.change('lands', R); } }
    else { if (p.cost) this.pay(p.cost); ok = this.chance(clamp(p.odds + this.helpOf(p.help, who), 0, 1)); res = ok ? p.win : p.lose; if (res.coins) res = { ...res, coins: Math.round(res.coins * (1 + trip.at * .12)) }; }
    for (const x of who) if (x.type === 'p') { this.learn(x, 'brave', ok ? 18 : 11); if (!res.feel) this.feel(x, 'quest'); for (const y of who) if (y !== x) this.like(x, y, 4); } else this.feel(x, 'quest');
    const got = this.reward(res, a, b); if (first) got.push(['shop', 'Something new in the shop']); trip.coins = (trip.coins || 0) + (res.coins || 0); trip.got.push(...got.filter(g => g[0] !== 'coin'));
    if (!ok) trip.strong--; trip.at++; trip.took = 0; trip.told = false; trip.line = this.pick(R.trail.filter(t => t !== trip.line)); trip.state = 'walk'; trip.leg = trip.of = LEG;
    const left = trip.stops.length + 1 - trip.at; if (left <= 0 || trip.strong <= 0) this.callHome(trip);
    this.checkGoals(); this.hooks.change('trips', trip); return { text: res.text, got, ok, first, left, tired: !ok && trip.strong <= 0, trip };
  });
};
P.callHome = function (trip) { if (trip.state === 'home') return; trip.state = 'home'; trip.leg = trip.of = 9; this.hooks.change('trips', trip); };
P.arrive = function (trip) {
  this.trips = this.trips.filter(t => t !== trip); const who = this.party(trip), n = trip.at; who.forEach(a => this.comeBack(a, n)); this.hooks.change('trips', trip); this.checkGoals();
  const names = who.map(a => a.name), text = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]} are back.` : `${names[0]} is back.`;
  if (n && who.length) this.hooks.popup({ kind: 'home', trip, title: 'Home again', who, text, realm: REALMS[trip.realm] }, () => null); else if (who.length) this.toast(text, 'gate', who[0]);
};
P.comeBack = function (a, n = 1) {
  a.away = null; a.hidden = false; const g = this.items.find(i => i.k.id === 'arch');
  if (g) { const [x, z] = this.toWorld(g, 1, 1.4); [a.x, a.z] = this.freeSpot(x + this.range(-.8, .8), z + .5, 0); } a.dir = 0; this.settle(a);
  if (n) { for (const k of ['rest', 'food']) a.needs[k] = Math.max(12, a.needs[k] - 6 - n * 5); a.needs.clean = Math.max(10, a.needs.clean - 8 - n * 5); this.give(a, 'fun', 20 + n * 10); this.give(a, 'pals', 15); this.give(a, 'love', 25); } a.wait = 2; if (g) this.fx('portal', g);
};
P.packTrips = function () { return this.trips.map(t => [t.realm, t.who, t.stops, t.at, Math.round(t.leg), t.strong, t.state === 'home' ? 1 : 0, t.coins || 0, t.got.slice(-14).map(g => g.slice(0, 2)), t.took]); };
P.unpackTrips = function (list) {
  for (const [realm, who, stops, at, leg, strong, home, coins, got, took] of list || []) {
    if (!REALMS[realm] || stops.some(i => !ALL_STOPS[i])) continue;
    const trip = { realm, who: who.filter(id => this.who(id)), stops, at, leg: Math.max(3, leg), of: home ? 9 : LEG, strong, state: home ? 'home' : 'walk', coins, got, took, line: REALMS[realm].trail[0], told: true }; if (!trip.who.length) continue;
    for (const a of this.party(trip)) { a.away = { trip }; a.hidden = true; } this.trips.push(trip);
  }
};
