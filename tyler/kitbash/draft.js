// The sprues, the shop, the money, and how the computer players think.
import { ALL_UNITS, CALLINGS, FACTIONS, FACTION_IDS, UNITS } from './units.js';
import { ALL, PARTS, priceOf } from './parts.js';
import { BENCH, autofield, copies, fits, guess, onBench, onField, sellPrice, spare, wouldMerge } from './army.js';
import { WORTH } from './worth.js';

export const ROUNDS = 5, PICKS = 8, SHOP = 5, REROLL = 1, IN_PLAY = 5;
// One rare, two uncommon and five common characters on every sprue. In the last two rounds a hero takes the place of a common
export const HEROES = 4, MAKEUP = { 4: 0, 3: 1, 2: 2, 1: 5 }, LATE = { 4: 1, 3: 1, 2: 2, 1: 4 };
// Which way sprues travel in each round: 1 is to the left (the next seat), -1 to the right
export const wayOf = round => round % 2 ? 1 : -1;
export const pointsFor = round => [0, 1, 1, 2, 2, 3][round];
export const incomeOf = (round, gold, lost) => ({ wage: 5 + round, interest: Math.min(3, gold / 5 | 0), comfort: round > 1 ? Math.min(3, lost) : 0 });

const deal = (r, list) => list[r() * list.length | 0];
const shuffle = (r, a) => { for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Five of the eight factions are in each game, with at least one good, one evil and one neutral
export function drawFactions(r) {
  const of = side => shuffle(r, FACTION_IDS.filter(f => FACTIONS[f].side === side)), first = [of('good')[0], of('evil')[0], of('neutral')[0]];
  const rest = shuffle(r, FACTION_IDS.filter(f => !first.includes(f))).slice(0, IN_PLAY - 3);
  return FACTION_IDS.filter(f => first.includes(f) || rest.includes(f));
}
// Characters come out of a shuffled bag, so over a game every character of a rarity turns up about equally often
export function sprue(r, bags, factions, round = 1) {
  const out = [];
  const make = round >= HEROES ? LATE : MAKEUP;
  for (const rarity of [4, 3, 2, 1]) for (let n = 0; n < make[rarity]; n++) {
    const bag = bags[rarity] ||= [];
    let i = bag.findIndex(id => !out.includes(id));
    if (i < 0) { bag.push(...shuffle(r, ALL_UNITS.filter(u => u.rarity === rarity && factions.includes(u.faction)).flatMap(u => [u.id, u.id]))); i = bag.findIndex(id => !out.includes(id)); }
    out.push(bag.splice(i, 1)[0]);
  }
  return shuffle(r, out);
}

const TIERS = [0, [.85, .15], [.65, .32], [.5, .4], [.36, .46], [.25, .47]];
export function rollShop(r, round, factions) {
  const out = [];
  while (out.length < SHOP) {
    const x = r(), a = r(), tier = a < TIERS[round][0] ? 1 : a < TIERS[round][0] + TIERS[round][1] ? 2 : 3;
    let id;
    if (x < .06) id = 'knife';
    else if (x < .28) id = deal(r, ALL.filter(p => p.kind === 'paint')).id;
    else if (x < .34 && round > 1) id = 'crest_' + deal(r, factions);
    else { const kind = x < .58 ? 'weapon' : deal(r, ['head', 'back', 'base']), from = ALL.filter(p => p.kind === kind && p.tier === tier && !p.crest); id = deal(r, from).id; }
    if (!out.includes(id)) out.push(id);
  }
  return out;
}

// ---------- Computer players ----------
// Each likes two factions and a paint and leans that way, so what they pass on tells you what they are not after.
export const BOTS = [
  { name: 'Drybrush Dana', likes: 'Orcs, Fiends and red paint', loves: ['orcs', 'fiends'], paint: 'ember' },
  { name: 'Inkwash Nate', likes: 'Undead, Fiends and white paint', loves: ['undead', 'fiends'], paint: 'bone' },
  { name: 'Mossy Marguerite', likes: 'Elves, Wildkin and green paint', loves: ['elves', 'wild'], paint: 'moss' },
  { name: 'Superglue Sam', likes: 'Kingdom, Dwarves and blue paint', loves: ['kingdom', 'dwarves'], paint: 'cobalt' },
  { name: 'Big Base Bruno', likes: 'Wildkin, Orcs and anything huge', loves: ['wild', 'orcs'], paint: 'moss' },
  { name: 'Pinvise Pia', likes: 'Drakes, Elves and setting things on fire', loves: ['drakes', 'elves'], paint: 'ember' },
];
const CLUMSY = 6;
// Relaxed computers misjudge characters, never use the knife and arrange in a hurry
export const relaxed = bot => ({ ...bot, clumsy: CLUMSY });

const POWER = { 1: 10, 2: 14, 3: 18.5, 4: 21.5 };
// What a character is worth to somebody with this army
export function pickValue(army, id, round, bot) {
  const u = UNITS[id], had = copies(army, id), left = ROUNDS - round;
  let s = POWER[u.rarity] + (WORTH[id] || 0);
  const lv = wouldMerge(army, id);
  if (lv === 2) s += 8 + 4 * u.rarity; else if (lv === 3) s += 8 + 6 * u.rarity;
  else if (had % 3 === 1) s += 1 + left * 1.3; else if (had) s += left;
  // A third or fourth plain one late in the game never gets to fight
  if (!lv && round > 2) s -= (round - 2) * 2.5;
  const mine = {}; for (const m of army) (mine[UNITS[m.id].faction] ||= new Set()).add(m.id);
  const f = mine[u.faction], n = f ? f.size : 0;
  const [toF, toC] = bot?.mind || [1, 1]; // how much this drafter cares about factions and about callings
  if (!f?.has(id)) s += toF * ([0, 3.5, 3, 5.5, 3.5, 6][n] ?? 0); else s += toF * Math.min(4, n);
  const kin = new Set(army.filter(m => UNITS[m.id].calling === u.calling).map(m => m.id)), at = CALLINGS[u.calling].at; if (!kin.has(id)) s += toC * (at.includes(kin.size + 1) ? 4 : kin.size < at[1] ? 2 : 0);
  const side = FACTIONS[u.faction].side, dir = army.reduce((k, m) => k + ({ good: 1, evil: -1 }[FACTIONS[UNITS[m.id].faction].side] || 0), 0);
  if (side === 'neutral') s += .8; else s += Math.max(-2.5, Math.min(2.5, dir * (side === 'good' ? .5 : -.5)));
  if (bot?.loves?.includes(u.faction)) s += Math.max(0, 3.5 - round);
  return s;
}
export function botPick(army, choices, bot, r, round, pick, knives = 0) {
  const list = choices.map(id => ({ id, s: id === 'knife' ? 11 : pickValue(army, id, round, bot) + r() * (1.5 + (bot?.clumsy || 0)) })).sort((a, b) => b.s - a.s);
  const [one, two] = list;
  return knives > 0 && !bot?.clumsy && two && one.id !== 'knife' && two.id !== 'knife' && two.s > (round < 3 ? 22 : 19) ? [one.id, two.id] : [one.id];
}

// One turn at the shop. s is the seat: { army, gear, gold, shop, free, knives }. roll() gives a new shop.
export function botShop(s, bot, r, cap, place, round, roll) {
  const hurry = bot?.clumsy ? 80 : 260;
  // Sell what will never fight, but keep pairs that may still merge
  const spareOnes = () => onBench(s.army).filter(m => m.lv === 1 && (round === ROUNDS || copies(s.army, m.id) % 3 === 1)).sort((a, b) => pickValue(s.army, a.id, round, bot) - pickValue(s.army, b.id, round, bot));
  const sell = m => { s.army.splice(s.army.indexOf(m), 1); s.gold += sellPrice(m); };
  s.army = autofield(s.army, s.gear, cap, r, place, hurry);
  for (const m of spareOnes()) if (round === ROUNDS || onBench(s.army).length > BENCH - 3) sell(m);
  while (onBench(s.army).length > BENCH) sell(onBench(s.army).sort((a, b) => sellPrice(a) - sellPrice(b))[0]);
  for (let go = 0; go < 30; go++) {
    const now = guess(s.army, place), field = onField(s.army), loose = spare(s.gear, s.army);
    let best = null;
    s.shop.forEach((id, i) => {
      if (!id || priceOf(id) > s.gold) return;
      if (id === 'knife') { if (!bot?.clumsy && round < 4 && s.gold >= 7) best = best && best.v > 1.7 ? best : { i, v: 1.7 }; return; }
      const k = PARTS[id].kind; let gain = 0;
      for (const m of field) { if (!fits(m, id)) continue; const old = m[k]; if (old && r() < .5) continue; m[k] = id; gain = Math.max(gain, guess(s.army, place) - now); m[k] = old; }
      const v = (gain + (WORTH[id] || 0) * .4) * (id === bot?.paint ? 1.25 : 1) * (1 + r() * (bot?.clumsy ? .8 : .1)) / priceOf(id);
      if (v > .9 && (!best || v > best.v)) best = { i, v };
    });
    if (best) {
      const id = s.shop[best.i]; s.shop[best.i] = null; s.gold -= priceOf(id);
      if (id === 'knife') s.knives++;
      else { s.gear.push(id); const k = PARTS[id].kind; let top = null; for (const m of field) if (fits(m, id)) { const old = m[k]; m[k] = id; const g = guess(s.army, place); m[k] = old; if (!top || g > top.g) top = { m, g }; } if (top && top.g > now) top.m[k] = id; }
      continue;
    }
    const lastGold = round === ROUNDS ? 2 : bot?.clumsy ? 5 : 4;
    if (s.free > 0) { s.free--; s.shop = roll(); } else if (s.gold >= REROLL + lastGold) { s.gold -= REROLL; s.shop = roll(); } else break;
  }
  s.army = autofield(s.army, s.gear, cap, r, place, hurry * 2);
}

// Everyone meets everyone once: a list of rounds, each a list of [seat, seat]
export function schedule(seats) {
  const n = seats + seats % 2, s = [...Array(n).keys()], out = [];
  for (let k = 0; k < n - 1; k++) {
    const pairs = [];
    for (let i = 0; i < n / 2; i++) { const a = s[i], b = s[n - 1 - i]; if (a < seats && b < seats) pairs.push(a < b ? [a, b] : [b, a]); }
    out.push(pairs); s.splice(1, 0, s.pop());
  }
  return out;
}
