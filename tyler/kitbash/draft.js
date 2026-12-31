// The sprues, who passes to whom, and the computer drafters.
import { WORTH } from './worth.js';
import { ALL, PARTS } from './parts.js';
import { STARTER, autobuild, guess } from './build.js';

export const ROUNDS = 3, PICKS = 8;
// With four at the table a sprue holds eight parts, so every sprue comes around exactly twice.
export const sprueSize = seats => seats + 4;
// Which way sprues travel in each round: 1 is to the left (the next seat), -1 to the right
export const wayOf = round => round === 2 ? -1 : 1;
export const pointsFor = round => round;

const deal = (r, list) => list[r() * list.length | 0];
// Every sprue has bodies, weapons, a pot of paint and add-ons, and no part twice.
export function sprue(r, round, seats) {
  const size = sprueSize(seats), out = [];
  const add = kind => {
    // Later sprues lean toward the stronger parts
    const tier = r() < [0, 0, .5, .42][round] ? 2 : 1, best = round === 3 && r() < .24 ? 3 : tier;
    let from = ALL.filter(p => p.kind === kind && !p.starter && p.tier === (kind === 'paint' ? 1 : best) && !out.includes(p.id));
    if (!from.length) from = ALL.filter(p => p.kind === kind && !p.starter && p.tier <= round && !out.includes(p.id));
    out.push(deal(r, from).id);
  };
  ['body', 'hand', 'hand', 'paint', 'head', 'back', 'base'].forEach(add);
  while (out.length < size) add(deal(r, ['body', 'hand', 'hand', 'paint', 'head', 'back', 'base']));
  for (let i = out.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

// Computer drafters each like something, and stick to it, so what they pass on tells you what they are not after.
export const BOTS = [
  { name: 'Drybrush Dana', likes: 'Red paint and big swords', taste: { paint: 'ember' }, loves: { greatsword: 2, horns: 2, axe: 1, torch: 1, cape: 1 } },
  { name: 'Inkwash Nate', likes: 'White paint and things that explode', taste: { paint: 'bone' }, loves: { keg: 3, bones: 2, skull: 2, scythe: 2, dagger: 1 } },
  { name: 'Mossy Marguerite', likes: 'Green paint and longbows', taste: { paint: 'moss', shot: 6 }, loves: { longbow: 3, quiver: 2, grass: 1, leafcap: 1 } },
  { name: 'Superglue Sam', likes: 'Blue paint and heavy armor', taste: { paint: 'cobalt' }, loves: { shield: 2, greathelm: 2, crossbow: 1, ruin: 2, banner: 1 } },
  { name: 'Big Base Bruno', likes: 'The largest bodies on the sprue', taste: { big: .12 }, loves: { ogre: 4, colossus: 5, hauler: 2, plinth: 2 } },
  { name: 'Pinvise Pia', likes: 'Guns, and more guns', taste: { shot: 9 }, loves: { pistol: 2, cannon: 4, crossbow: 2, goggles: 3, rock: 2 } },
];

// What a computer drafter clips: whatever helps its warband most, plus a little for what it loves.
// Returns one part, or two when it uses its hobby knife.
export function botPick(bits, choices, bot, r, left = 0, knives = 0, field = 'plain') {
  const taste = { ...bot?.taste, field }, loves = bot?.loves || {}, all = [...STARTER, ...bits];
  const now = guess(autobuild(all, r, taste, 90), taste);
  const list = [];
  for (const id of choices) {
    const p = PARTS[id];
    if (id === 'knife') { list.push({ id, s: 1.6 + left * .12 }); continue; }
    let s = guess(autobuild([...all, id], r, taste, 90), taste) - now + (WORTH[id] || 0) * .7;
    s += (loves[id] || 0) * 1.5 + r() * (1.5 + (bot?.clumsy || 0)) + (p.kind === 'body' ? Math.min(2, left * .15) : 0) + (p.tier - 1) * .8;
    if (p.kind === 'paint' && taste.paint) s += p.paint === taste.paint ? 1.5 : -1.5;
    list.push({ id, s });
  }
  list.sort((a, b) => b.s - a.s);
  const [one, two] = list;
  return knives > 0 && !bot?.clumsy && two && one.id !== 'knife' && two.id !== 'knife' && two.s > 5 ? [one.id, two.id] : [one.id];
}
export const botBand = (bits, bot, r, field) => autobuild([...STARTER, ...bits], r, { ...bot?.taste, field }, bot?.clumsy ? 60 : 700);
// Relaxed computers misjudge parts, never use the knife and build in a hurry
export const relaxed = bot => ({ ...bot, clumsy: CLUMSY });
const CLUMSY = 9;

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
