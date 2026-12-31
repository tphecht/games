// One game at one table, from the first sprue to the last fight, as plain data and plain rules.
// worker/kitbash.js runs it for real players, check.mjs runs thousands of them. Nothing here knows about connections:
// a seat with a token belongs to a person, and auto means the computer plays for them.
import { PARTS, SLOTS, priceOf } from './parts.js';
import { BENCH, capOf, checkArmy, fill, fits, freeRerolls, join, onBench, onField, sellPrice, spare } from './army.js';
import { fight, random } from './fight.js';
import { drawFields } from './fields.js';
import { BOTS, PICKS, REROLL, ROUNDS, botPick, botShop, drawFactions, incomeOf, pointsFor, relaxed, rollShop, schedule, sprue, wayOf } from './draft.js';

export const VERSION = 3;
// Tables from before a change of rules go on with the new ones
export function upgrade(t) {
  if (t?.v === 2) { t.v = 3; for (const s of t.seats) for (const m of [...(s.army || []), ...(s.shown || [])]) for (const k of SLOTS) if (m[k] && !fits(m, m[k])) m[k] = null; }
  return t?.v === VERSION ? t : null;
}
export class Table {
  // seed() gives a fresh random number each time it is called. clock(phase) is told when a phase starts.
  constructor(t, seed, clock = () => {}) { this.t = t; this.seed = seed; this.clock = clock; }

  field(round = this.t.round) { return this.t.fields?.[round - 1] || 'plain'; }
  bot(s) { return s.token || this.t.sharp ? BOTS[s.bot] : relaxed(BOTS[s.bot]); }
  human(s) { return !!s.token && !s.auto; }
  packAt(i) { return this.t.packs.find(p => p.at === i); }

  start() {
    const t = this.t, r = random(this.seed()), want = Math.max(t.size, t.seats.length), crew = [...BOTS.keys()].sort(() => r() - .5);
    while (t.seats.length < want) { const bot = crew.pop(); t.seats.push({ token: null, bot, name: BOTS[bot].name }); }
    for (let i = t.seats.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [t.seats[i], t.seats[j]] = [t.seats[j], t.seats[i]]; }
    for (const s of t.seats) Object.assign(s, { score: 0, army: [], gear: [], gold: 0, shop: [], frozen: false, free: 0, pay: null, record: [], log: [], knives: 1, uid: 1, news: [], shown: null, gone: s.gone ?? null, auto: false });
    t.fields = drawFields(r); t.factions = drawFactions(r); t.bags = {};
    this.openRound(1);
  }
  openRound(n) {
    const t = this.t, r = random(this.seed());
    t.round = n; t.pick = 1; t.phase = 'draft'; t.fights = [];
    t.packs = t.seats.map((_, i) => ({ at: i, parts: sprue(r, t.bags, t.factions, t.round), gone: Array(PICKS).fill(0), seen: {}, swap: {} }));
    this.newPick();
  }
  newPick() { for (const s of this.t.seats) s.picked = s.second = null; this.clock('draft'); }

  // ---------- What a player can do. Each returns a reason when it isn't allowed. ----------
  pick(i, slot, second = null, at) {
    const t = this.t, s = t.seats[i];
    if (t.phase !== 'draft' || s.picked !== null) return 'not now';
    if (at !== undefined && at !== t.round * 10 + t.pick) return 'not now'; // meant for a sprue that has moved on
    const p = this.packAt(i), there = k => Number.isInteger(k) && k in p.parts && !p.gone[k];
    if (!there(slot)) return 'not there';
    if (second !== null && (!there(second) || second === slot || !s.knives || p.parts[second] === 'knife' || p.parts[slot] === 'knife')) return 'not there';
    s.picked = slot; s.second = second;
  }
  arrange(i, army) {
    const t = this.t, s = t.seats[i];
    if (t.phase !== 'build') return 'not now';
    const clean = checkArmy(s.army, s.gear, capOf(t.round), army);
    if (!clean) return 'bad army';
    s.army = clean; s.free = Math.max(s.free, freeRerolls(onField(clean)));
  }
  buy(i, slot) {
    const t = this.t, s = t.seats[i], id = s.shop[slot];
    if (t.phase !== 'build' || s.ready || !Number.isInteger(slot) || !id) return 'not now';
    if (priceOf(id) > s.gold) return 'too dear';
    s.gold -= priceOf(id); s.shop[slot] = null;
    if (id === 'knife') s.knives++; else s.gear.push(id);
  }
  reroll(i) {
    const t = this.t, s = t.seats[i];
    if (t.phase !== 'build' || s.ready) return 'not now';
    const free = s.free > (s.used || 0);
    if (!free && s.gold < REROLL) return 'too dear';
    if (free) s.used = (s.used || 0) + 1; else s.gold -= REROLL;
    s.shop = rollShop(random(this.seed()), t.round, t.factions); s.frozen = false;
  }
  freeze(i) { if (this.t.phase !== 'build') return 'not now'; const s = this.t.seats[i]; s.frozen = !s.frozen; }
  sell(i, u) {
    const t = this.t, s = t.seats[i], m = s.army.find(m => m.u === u);
    if ((t.phase !== 'build' && t.phase !== 'draft') || (t.phase === 'build' && s.ready) || !m) return 'not now';
    s.army.splice(s.army.indexOf(m), 1); s.gold += sellPrice(m);
  }
  // Parts sell for one less than they cost
  scrap(i, id) {
    const t = this.t, s = t.seats[i];
    if (t.phase !== 'build' || s.ready || typeof id !== 'string' || !Object.hasOwn(PARTS, id) || !(spare(s.gear, s.army)[id] > 0)) return 'not now';
    s.gear.splice(s.gear.indexOf(id), 1); s.gold += priceOf(id) - 1;
  }
  ready(i, army) {
    const why = this.arrange(i, army); if (why) return why;
    const s = this.t.seats[i];
    if (!onField(s.army).length) return 'empty';
    if (onBench(s.army).length > BENCH) return 'bench';
    s.ready = true;
  }

  // ---------- The computer ----------
  choose(i) {
    const t = this.t, s = t.seats[i], p = this.packAt(i), open = p.parts.filter((_, k) => !p.gone[k]);
    // For a person who is away, the knife stays in its drawer
    const [one, two] = botPick(s.army, open, this.bot(s), random(this.seed()), t.round, t.pick, s.token ? 0 : s.knives);
    s.second = two ? p.parts.lastIndexOf(two) : null;
    return p.parts.findIndex((id, k) => id === one && !p.gone[k]);
  }
  shopFor(s) {
    const t = this.t, r = random(this.seed());
    s.free -= s.used || 0; s.used = 0;
    botShop(s, this.bot(s), r, capOf(t.round), this.field(), t.round, () => rollShop(r, t.round, t.factions));
    s.free = 0; s.frozen = false;
  }
  // A person ran out of time: take what is there and make it legal, without spending their gold
  tidy(s) {
    const cap = capOf(this.t.round);
    const bench = () => onBench(s.army).sort((a, b) => sellPrice(b) - sellPrice(a));
    fill(s.army, cap);
    while (bench().length > BENCH) { const m = bench().at(-1); s.army.splice(s.army.indexOf(m), 1); s.gold += sellPrice(m); }
    s.ready = true;
  }
  timeUp() {
    const t = this.t;
    if (t.phase === 'draft') t.seats.forEach((s, i) => { if (this.human(s) && s.picked === null) s.picked = this.choose(i); });
    else if (t.phase === 'build') { for (const s of t.seats) if (this.human(s) && !s.ready) this.tidy(s); }
    else if (t.phase === 'battle') for (const s of t.seats) s.ready = true;
  }

  // ---------- Moves on as soon as nobody is left to wait for ----------
  carryOn() {
    const t = this.t;
    if (t.phase === 'draft') {
      if (t.seats.some(s => this.human(s) && s.picked === null)) return;
      t.seats.forEach((s, i) => { if (s.picked === null) s.picked = this.choose(i); });
      t.seats.forEach((s, i) => {
        const p = this.packAt(i), open = [...p.parts.keys()].filter(k => !p.gone[k]);
        p.seen[i] = [...new Set([...(p.seen[i] || []), ...open])];
        s.log.push([open.map(k => p.parts[k]), [s.picked, s.second].filter(k => k !== null).map(k => open.indexOf(k))]);
        s.news = [];
        const take = k => { const id = p.parts[k]; if (id === 'knife') { s.knives++; return; } const lv = join(s.army, id, s.uid++); s.news.push([id, lv]); };
        p.gone[s.picked] = 1; take(s.picked);
        // Two for one knife, which is left on the sprue in place of the second
        if (s.second !== null) { s.knives--; take(s.second); p.swap[s.second] = p.parts[s.second]; p.parts[s.second] = 'knife'; }
      });
      const n = t.seats.length, way = wayOf(t.round);
      for (const p of t.packs) p.at = (p.at + way + n) % n;
      if (t.pick < PICKS) { t.pick++; this.newPick(); return this.carryOn(); }
      this.openShop();
    }
    if (t.phase === 'build') {
      if (t.seats.some(s => this.human(s) && !s.ready)) return;
      for (const s of t.seats) if (!this.human(s) && !s.ready) this.shopFor(s);
      t.fights = schedule(t.seats.length).map(pairs => pairs.map(([a, b]) => {
        const dice = this.seed(), f = fight(t.seats[a].army, t.seats[b].army, dice, false, this.field()), pts = pointsFor(t.round);
        const give = (s, won) => { s.score += won * pts; s.record.push(won); };
        give(t.seats[a], f.winner < 0 ? .5 : +(f.winner === 0)); give(t.seats[b], f.winner < 0 ? .5 : +(f.winner === 1));
        this.watch?.(f, a, b);
        return { a, b, seed: dice, winner: f.winner };
      }));
      for (const s of t.seats) { s.shown = onField(s.army).map(m => ({ ...m })); s.ready = false; }
      t.phase = 'battle'; this.clock('battle');
    }
    if (t.phase === 'battle') {
      if (t.seats.some(s => this.human(s) && !s.ready) || !t.seats.some(s => this.human(s)) && !this.alone) return;
      if (t.round < ROUNDS) return this.openRound(t.round + 1);
      t.phase = 'done'; this.clock('done');
    }
  }
  openShop() {
    const t = this.t, r = random(this.seed());
    t.phase = 'build'; t.packs = [];
    for (const s of t.seats) {
      s.ready = false; s.picked = null; s.used = 0;
      const lost = s.record.slice(-(t.seats.length - 1)).filter(w => w === 0).length;
      s.pay = incomeOf(t.round, s.gold, lost); s.gold += s.pay.wage + s.pay.interest + s.pay.comfort;
      if (this.human(s)) fill(s.army, capOf(t.round));
      s.free = freeRerolls(onField(s.army));
      if (!s.frozen || !s.shop.length) s.shop = rollShop(r, t.round, t.factions);
      else { const more = rollShop(r, t.round, t.factions); s.shop = s.shop.map(id => id || more.pop()); } // a frozen shop only fills its gaps
      s.frozen = false;
    }
    this.clock('build');
  }
}
