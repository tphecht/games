// Your collection and your army: merging, what fits where, faction bonuses, and a fair try at arranging it automatically.
// Runs in the browser, on the server and in check.mjs.
//
// A miniature is { u, id, lv, cell, weapon, head, back, base, paint }. u is its own number, cell its place on the
// battlefield (0 to 5 is the front row from left to right, 6 to 11 the middle, 12 to 17 the back) or null on the bench.
// Bought parts are a separate list, gear. A part on a miniature is still in that list, so nothing is lost by merging or selling.
import { UNITS, FACTIONS, FACTION_IDS, CALLINGS, CALLING_IDS, SIDES } from './units.js';
import { PARTS, PAINTS, SLOTS } from './parts.js';
import { FIELDS } from './fields.js';

export const W = 6, CELLS = 18, BENCH = 8, LEVELS = 3;
export const NEED = { 1: 3, 2: 2 }; // how many of a level make one of the next
export const capOf = round => 4 + round; // five miniatures in the first round, one more each round
// What levels do depends on rarity: a rare at level 2 stands above a common at level 3
const GROWTH = { 1: { hp: [0, 1, 1.5, 2.3], dmg: [0, 1, 1.4, 2], fx: [0, 1, 1.4, 1.9] }, 2: { hp: [0, 1, 1.62, 2.65], dmg: [0, 1, 1.5, 2.3], fx: [0, 1, 1.5, 2.2] }, 3: { hp: [0, 1, 1.75, 3], dmg: [0, 1, 1.6, 2.6], fx: [0, 1, 1.6, 2.5] } };
GROWTH[4] = GROWTH[3];
export const growth = id => GROWTH[UNITS[id].rarity];
const GROWS = ['heal', 'boom', 'burn', 'scorch', 'thorns', 'poison', 'shield', 'regen'];

export const newMini = (id, u, lv = 1) => ({ u, id, lv, cell: null, weapon: null, head: null, back: null, base: null, paint: null });
export const onField = army => army.filter(m => m.cell !== null);
export const onBench = army => army.filter(m => m.cell === null);
export const isRanged = id => UNITS[id].range > 2;
export const fits = (m, part) => { const p = PARTS[part]; return !!p && SLOTS.includes(p.kind) && !UNITS[m.id].no.includes(p.kind) && (p.need !== 'spell' || !!UNITS[m.id].spell) && (p.kind !== 'weapon' || (p.use === 'ranged') === isRanged(m.id)); };
export function count(list) { const n = {}; for (const id of list) n[id] = (n[id] || 0) + 1; return n; }
export function spare(gear, army) { const n = count(gear); for (const m of army) for (const k of SLOTS) if (m[k]) n[m[k]] = (n[m[k]] || 0) - 1; return n; }
export const sellPrice = m => UNITS[m.id].rarity * [0, 1, 3, 6][m.lv];

// Adds a drafted character and merges whatever can be merged. Returns the level reached, 1 if nothing merged.
export function join(army, id, u) {
  army.push(newMini(id, u));
  let top = 1;
  for (let lv = 1; lv < LEVELS; lv++) {
    const same = army.filter(m => m.id === id && m.lv === lv);
    if (same.length < NEED[lv]) break;
    // The one on the battlefield stays, or the one with the most parts
    const worth = m => (m.cell !== null) * 10 + SLOTS.filter(k => m[k]).length;
    same.sort((a, b) => worth(b) - worth(a)); const keep = same[0], gone = same.slice(1, NEED[lv]);
    keep.lv = lv + 1; for (const g of gone) { for (const k of SLOTS) keep[k] ||= g[k]; army.splice(army.indexOf(g), 1); }
    top = lv + 1;
  }
  return top;
}
// How many copies of level 1 a player holds, counting what is inside merged ones
export const copies = (army, id) => army.reduce((n, m) => n + (m.id === id ? [0, 1, 3, 6][m.lv] : 0), 0);
// What clipping one more would do: the level it would reach, or 0
export function wouldMerge(army, id) { const a = army.filter(m => m.id === id).map(m => ({ ...m })); const lv = join(a, id, -1); return lv > 1 ? lv : 0; }

// Sends the best ones from the bench to any free places on the battlefield, new characters first. Nobody else moves.
export function fill(army, cap) {
  const mid = [2, 3, 1, 4, 0, 5];
  while (onField(army).length < cap && onBench(army).length) {
    const field = onField(army), has = m => field.some(o => o.id === m.id), used = new Set(field.map(m => m.cell));
    const m = onBench(army).sort((a, b) => has(a) - has(b) || sellPrice(b) - sellPrice(a))[0], row = isRanged(m.id) ? 2 : 0;
    m.cell = [row, 1, 2 - row].flatMap(y => mid.map(x => y * W + x)).find(c => !used.has(c));
  }
}

// Checks an arrangement sent by a player against what they own. Returns a clean army, or null.
export function checkArmy(own, gear, cap, sent) {
  if (!Array.isArray(sent) || sent.length !== own.length) return null;
  const cells = new Set(), seen = new Set(), clean = [];
  for (const s of sent) {
    const m = s && own.find(o => o.u === s.u);
    if (!m || seen.has(s.u)) return null;
    seen.add(s.u);
    const c = { ...newMini(m.id, m.u, m.lv), cell: s.cell ?? null };
    if (c.cell !== null) { if (!Number.isInteger(c.cell) || c.cell < 0 || c.cell >= CELLS || cells.has(c.cell)) return null; cells.add(c.cell); }
    for (const k of SLOTS) { const id = s[k] ?? null; if (id === null) continue; if (typeof id !== 'string' || !Object.hasOwn(PARTS, id) || PARTS[id].kind !== k || !fits(c, id)) return null; c[k] = id; }
    clean.push(c);
  }
  return cells.size <= cap && Object.values(spare(gear, clean)).every(n => n >= 0) ? clean : null;
}

// ---------- Bonuses ----------
// Which factions a miniature counts for
export const factionsOf = m => { const a = [UNITS[m.id].faction], c = m.back && PARTS[m.back].crest; if (c && c !== a[0]) a.push(c); return a; };
// Different characters count, not copies. Returns { faction: { n, tier } } and the side the army is on.
export function bonds(field) {
  const who = {}, called = {}, sides = { good: new Set(), evil: new Set(), neutral: new Set() };
  for (const m of field) { for (const f of factionsOf(m)) (who[f] ||= new Set()).add(m.id); sides[FACTIONS[UNITS[m.id].faction].side].add(m.id); (called[UNITS[m.id].calling] ||= new Set()).add(m.id); }
  const out = {};
  for (const f of FACTION_IDS) if (who[f]) { const n = who[f].size; out[f] = { n, tier: FACTIONS[f].at.filter(a => n >= a).length }; }
  const callings = {}; for (const c of CALLING_IDS) if (called[c]) { const n = called[c].size; callings[c] = { n, tier: CALLINGS[c].at.filter(a => n >= a).length }; }
  // Neutral ones join whichever side is bigger, Good on a tie
  const side = sides.good.size >= sides.evil.size ? 'good' : 'evil', n = sides[side].size + sides.neutral.size;
  return { factions: out, callings, side, n, tier: SIDES[side].at.filter(a => n >= a).length, good: sides.good.size, evil: sides.evil.size, neutral: sides.neutral.size };
}
export const freeRerolls = field => { const d = bonds(field).factions.dwarves; return d?.tier ? FACTIONS.dwarves.rerolls[d.tier - 1] : 0; };

const add = (to, fx, k = 1) => { for (const i in fx) if (i !== 'as') to[i] = (to[i] || 0) + (k === 1 ? fx[i] : Math.round(fx[i] * k)); };
export const paintCount = (field, paint) => field.reduce((n, m) => n + (m.paint === paint), 0);
export const isFull = m => SLOTS.every(k => m[k] || UNITS[m.id].no.includes(k));

// The effects on one miniature, before its neighbors help
export function effects(m, field, place = 'plain', b = bonds(field)) {
  const u = UNITS[m.id], fx = {}, FX = growth(m.id).fx;
  for (const i in u.fx) fx[i] = GROWS.includes(i) ? Math.round(u.fx[i] * FX[m.lv]) : u.fx[i];
  if (fx.spawn) fx.spawn = u.fx.spawn + m.lv - 1;
  if (u.spell) fx.cast = u.spell.kind === 'raise' ? u.spell.n + m.lv - 1 : u.spell.n * FX[m.lv];
  if (fx.cheer) fx.cheer = Math.round(fx.cheer * [0, 1, 1.4, 1.9][m.lv]);
  for (const k of SLOTS) if (m[k] && k !== 'paint') { const p = PARTS[m[k]]; add(fx, p.fx); if (p.match && p.match[0] === m.paint) add(fx, p.match[1]); }
  if (m.paint) { const n = paintCount(field, m.paint), p = PAINTS[m.paint]; add(fx, p.one); if (n >= 2) add(fx, p.two); if (n >= 4) add(fx, p.four); }
  const mine = factionsOf(m);
  for (const f in b.factions) { const t = b.factions[f].tier; if (!t) continue; if (mine.includes(f)) add(fx, FACTIONS[f].fx[t - 1]); if (FACTIONS[f].all) add(fx, FACTIONS[f].all[t - 1]); }
  const c = b.callings[u.calling]; if (c?.tier) add(fx, CALLINGS[u.calling].fx[c.tier - 1]);
  if (b.callings.hero?.tier) add(fx, CALLINGS.hero.all[b.callings.hero.tier - 1]);
  if (b.tier) add(fx, SIDES[b.side].fx[b.tier - 1]);
  add(fx, FIELDS[place].fx(m));
  if (fx.full && isFull(m)) { fx.hpPct = (fx.hpPct || 0) + fx.full; fx.dmg = (fx.dmg || 0) + fx.full; }
  if (fx.cast) fx.cast = u.spell.kind === 'raise' ? fx.cast + (fx.focus ? 1 : 0) : Math.round(fx.cast * (100 + (fx.focus || 0)) / 100);
  return fx;
}

export function unitOf(m, fx) {
  const b = UNITS[m.id], hp = Math.round((b.hp * growth(m.id).hp[m.lv] + (fx.hp || 0)) * (100 + (fx.hpPct || 0)) / 100);
  const range = b.range > 2 ? Math.max(3, b.range + (fx.reach || 0)) : fx.long ? 2 : b.range;
  return { u: m.u, id: m.id, lv: m.lv, cell: m.cell, hp, max: hp, armor: b.armor + (m.lv - 1) + (fx.armor || 0), step: b.step, shield: fx.shield || 0, fx, spell: b.spell, mana: fx.mana || 0, power: b.dmg * growth(m.id).dmg[m.lv], cd: b.cd, range, dmg: fx.dmg || 0 };
}
export function muster(army, place) {
  const field = onField(army), b = bonds(field), units = field.map(m => unitOf(m, effects(m, field, place, b)));
  // Neighbors at the start, corners included
  for (const u of units) if (u.fx.cheer || u.fx.guard || u.fx.tempo) for (const v of units) {
    if (u === v || Math.abs(u.cell % W - v.cell % W) > 1 || Math.abs((u.cell / W | 0) - (v.cell / W | 0)) > 1) continue;
    v.dmg += u.fx.cheer || 0; v.armor += u.fx.guard || 0; if (u.fx.tempo) v.fx = { ...v.fx, haste: (v.fx.haste || 0) + u.fx.tempo };
  }
  return units;
}

// A rough guess at how strong an army is. Only used to arrange and draft automatically, never in a fight.
export function guess(army, place) {
  let life = 0, hurt = 0, side = 0;
  const units = muster(army, place);
  for (const u of units) {
    const f = u.fx, ranged = u.range > 2;
    let d = u.power * (100 + u.dmg + (ranged ? f.shot || 0 : 0) + (f.rage || 0) * .4 + (f.gore || 0) * 2.5 + (f.charge || 0) * .12 + (f.trophy || 0) * .8 + (f.crit || 0)) / 100;
    if (!f.pierce) d = Math.max(1, d - 2);
    d *= 10 / u.cd * (100 + (f.haste || 0)) / 100;
    d *= 1 + ((f.cleave || 0) * .5 + (f.splash || 0) * .8) / 100 + (f.chain || 0) * .3 + (f.stun || 0) / 180 + (f.shove || 0) / 220 + (f.hook ? .12 : 0);
    if (ranged) d *= 1.12; else if (u.range === 2) d *= 1.06;
    d += Math.min(3, 10 / u.cd * 2) * (f.poison || 0) * 1.6 + (f.burn || 0) * .8 + (f.scorch || 0) * 1.4 + (f.thorns || 0) * .7 + (f.frenzy ? 2 : 0);
    let hp = (u.hp + u.shield + (f.ward ? 25 : 0) + (f.revive || 0) * u.hp / 120 + (f.stubborn ? 22 : 0) + (f.regen || 0) * 9 + (f.leech || 0) * d * .08) * (1 + u.armor * .1) / (1 - Math.min(60, f.dodge || 0) / 100);
    if (f.cast) { // a cast every few blows, and the first one sooner
      const s = u.spell, often = (15 + (f.flow || 0)) / s.cost * 10 / u.cd * (100 + (f.haste || 0)) / 100 * (1 + (f.mana || 0) / 90), k = (100 + u.dmg) / 100, n = f.cast;
      if (s.kind === 'mend') side += n * 2 * often * 5; else if (s.kind === 'runes') side += n * 3 * often * 5; else if (s.kind === 'raise') side += 45 * n * .7;
      else if (s.kind === 'call') side += n * often * 14; else if (s.kind === 'cloud') d += n * 4 * 2 * often * k; else d += n * { beam: 3.4, blast: 2.3, drain: 3, wave: 6.5, quake: 4.5, trade: 2.4, stampede: 3.5, erupt: 4.5, grasp: 3.8, legion: 5, vortex: 5 }[s.kind] * often * k;
    }
    if (f.leap) hp *= .88;
    hp *= 1 + (f.chill || 0) / 90;
    life += hp ** .75 * 2.7; hurt += d;
    side += (f.boom || 0) * .8 + (units.length > 1 ? (f.heal || 0) * 4 : 0) + (f.spawn || 0) * 45;
  }
  return Math.sqrt(Math.max(1, life + side * .6) * Math.max(.5, hurt));
}

// Short weapons in front, long ones behind, the toughest in the middle, helpers next to the most friends
export function arrange(army) {
  const list = onField(army).map(m => { const u = UNITS[m.id]; return { m, far: u.range, hp: u.hp * growth(m.id).hp[m.lv] * (1 + u.armor * .1) }; }).sort((a, b) => a.far - b.far || b.hp - a.hp);
  const mid = [2, 3, 1, 4, 0, 5], used = [0, 0, 0], front = list.filter(o => o.far <= 2 && !UNITS[o.m.id].fx.cheer).length;
  for (const o of list) {
    let row = o.far > 2 ? 2 : UNITS[o.m.id].fx.cheer && front > 2 ? 1 : 0;
    if (o.far > 2 && o.far < 5 && front) row = 1;
    while (used[row] >= W) row = (row + 1) % 3;
    o.m.cell = row * W + mid[used[row]++];
  }
  return army;
}

// Picks who fights and hands out the parts: starts sensibly, tries small changes and keeps what helps.
export function autofield(own, gear, cap, r = Math.random, place = 'plain', tries = 300) {
  const army = own.map(m => newMini(m.id, m.u, m.lv));
  const plain = m => { const u = UNITS[m.id]; return Math.sqrt(u.hp * growth(m.id).hp[m.lv] * u.dmg * growth(m.id).dmg[m.lv] / u.cd) * (1 + u.rarity * .05); };
  const seen = new Set(), order = [...army].sort((a, b) => plain(b) - plain(a));
  // Different characters first: they count for factions
  for (const pass of [0, 1]) for (const m of order) if (m.cell === null && onField(army).length < cap && (pass || !seen.has(m.id))) { m.cell = onField(army).length; seen.add(m.id); }
  const loose = spare(gear, []), take = id => loose[id]--, give = id => { if (id) loose[id]++; };
  const have = k => Object.keys(loose).filter(id => loose[id] > 0 && PARTS[id].kind === k), pick = a => a[r() * a.length | 0];
  for (const m of order) if (m.cell !== null) for (const k of SLOTS) { const p = pick(have(k).filter(id => fits(m, id))); if (p) { m[k] = p; take(p); } }
  let best = guess(army, place);
  for (let t = 0; t < tries; t++) {
    const field = onField(army), bench = onBench(army), undo = [];
    const set = (m, k, v) => { undo.push([m, k, m[k]]); m[k] = v; };
    const m = pick(field); if (!m) break;
    const roll = r();
    if (roll < .45 && bench.length) { // someone else fights, and takes over the parts that fit
      const o = pick(bench); set(o, 'cell', m.cell); set(m, 'cell', null);
      for (const k of SLOTS) if (m[k] && fits(o, m[k])) { set(o, k, m[k]); set(m, k, null); }
    } else {
      const k = pick(SLOTS), o = pick(field);
      if (o !== m && r() < .6) { const a = m[k], b = o[k]; if ((a || b) && (!a || fits(o, a)) && (!b || fits(m, b))) { set(m, k, b); set(o, k, a); } }
      else { const p = pick(have(k).filter(id => fits(m, id))); if (p) set(m, k, p); }
    }
    if (!undo.length) continue;
    // Count again: cheap, and never wrong
    const n = spare(gear, army), ok = Object.values(n).every(x => x >= 0), now = ok ? guess(army, place) : -1;
    if (now >= best) { best = now; for (const id in n) loose[id] = n[id]; }
    else for (const [o, k, v] of undo.reverse()) o[k] = v;
  }
  // Parts left on the bench come off, so they can be used
  for (const m of onBench(army)) for (const k of SLOTS) m[k] = null;
  return arrange(army);
}
