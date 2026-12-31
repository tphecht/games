// What the workshop sells: weapons, heads, backs, bases and paint. The numbers here and in units.js are the whole
// balance of the game: after changing any, run check.mjs.
// An effect is a list of plain numbers; army.js adds them up and fight.js acts on them.
//
// A miniature has room for one of each kind. A weapon is made for hand-to-hand fighters or for shooters (use).
// `match: [paint, effect]` is an extra that switches on when the miniature is painted that color.
import { FACTIONS, FACTION_IDS, UNITS } from './units.js';

export const PAINTS = {
  ember: { name: 'Ember Red', hex: '#d8452e', short: 'Ember',
    one: { dmg: 25 }, two: { haste: 15 }, four: { frenzy: 1 },
    words: ['+25% damage', '+15% attack speed', 'Strikes again at once after a kill'] },
  moss: { name: 'Moss Green', hex: '#5f9a3c', short: 'Moss',
    one: { hpPct: 22 }, two: { regen: 2 }, four: { stubborn: 1 },
    words: ['+22% health', 'Heals 2 a second', 'Survives the first deadly blow'] },
  cobalt: { name: 'Cobalt Blue', hex: '#3a72d8', short: 'Cobalt',
    one: { shield: 40 }, two: { armor: 1 }, four: { ward: 1 },
    words: ['Starts with a 40 point shield', '+1 armor', 'Shield refills once when it breaks'] },
  bone: { name: 'Bone White', hex: '#e6dcc0', short: 'Bone',
    one: { boom: 28 }, two: { gore: 6 }, four: { revive: 25 },
    words: ['Bursts for 28 when it falls', '+6% damage for every fallen miniature', 'Gets back up once with 25% health'] },
};
export const PAINT_IDS = Object.keys(PAINTS);
export const SLOTS = ['weapon', 'head', 'back', 'base', 'paint'];
export const PRICE = { 1: 2, 2: 3, 3: 5 }, KNIFE_PRICE = 4;

const part = (kind, more = {}) => (id, name, fx, o = {}) => ({ id, name, kind, tier: 1, fx, ...more, ...o });
const blade = part('weapon', { use: 'melee' }), shot = part('weapon', { use: 'ranged' });
const head = part('head'), back = part('back'), base = part('base');

const LIST = [
  // Weapons for hand-to-hand fighters
  blade('sword', 'Sword', { dmg: 24 }, { match: ['ember', { haste: 14 }] }),
  blade('dagger', 'Dagger', { crit: 28 }, { match: ['bone', { poison: 1 }] }),
  blade('axe', 'Hand Axe', { rage: 55 }),
  blade('mace', 'Mace', { stun: 18 }, { match: ['cobalt', { armor: 1 }] }),
  blade('shield', 'Shield', { armor: 2, shield: 35 }, { match: ['cobalt', { shield: 45 }] }),
  blade('torch', 'Torch', { burn: 7 }, { match: ['ember', { burn: 5 }] }),
  blade('spear', 'Long Spear', { long: 1, dmg: 15 }),
  blade('buckler', 'Spiked Buckler', { armor: 2, thorns: 11 }, { tier: 2, match: ['moss', { thorns: 6 }] }),
  blade('greatsword', 'Greatsword', { dmg: 20, cleave: 45 }, { tier: 2, match: ['ember', { cleave: 30 }] }),
  blade('hammer', 'Great Hammer', { dmg: 20, shove: 30 }, { tier: 2 }),
  blade('scythe', 'Scythe', { dmg: 12, leech: 35 }, { tier: 2, match: ['bone', { leech: 20 }] }),
  blade('rapier', 'Rapier', { haste: 45, dodge: 14 }, { tier: 3 }),
  // Weapons for shooters and spell casters
  shot('longbow', 'Longbow', { dmg: 18, reach: 1 }, { match: ['moss', { dmg: 15 }] }),
  shot('crossbow', 'Crossbow', { dmg: 14, pierce: 1 }, { match: ['cobalt', { haste: 15 }] }),
  shot('pistol', 'Pistol', { dmg: 26 }),
  shot('knives', 'Throwing Knives', { haste: 22 }, { match: ['bone', { poison: 1 }] }),
  shot('wand', 'Mending Wand', { heal: 16 }, { match: ['moss', { heal: 8 }] }),
  shot('staff', 'Storm Staff', { chain: 1, dmg: 10 }, { tier: 2 }),
  shot('cannon', 'Hand Cannon', { dmg: 25, splash: 65 }, { tier: 3 }),
  // Heads
  head('greathelm', 'Great Helm', { armor: 2 }),
  head('horns', 'Horned Helm', { rage: 60 }, { match: ['ember', { rage: 25 }] }),
  head('hood', 'Hood', { dodge: 16 }, { match: ['bone', { dodge: 8 }] }),
  head('goggles', 'Goggles', { reach: 1, shot: 25 }),
  head('crown', 'Crown', { cheer: 16 }, { match: ['cobalt', { cheer: 8 }] }),
  head('leafcap', 'Mossy Cap', { hp: 30, regen: 3 }, { match: ['moss', { regen: 3 }] }),
  head('mask', 'Plague Mask', { poison: 1 }, { tier: 2 }),
  head('skull', 'Skull Helm', { gore: 8 }, { tier: 2, match: ['bone', { gore: 4 }] }),
  head('wizard', 'Wizard Hat', { haste: 30 }, { tier: 2 }),
  head('halo', 'Halo', { hpPct: 28, dmg: 25 }, { tier: 3 }),
  // Backs
  back('cape', 'Cape', { hp: 55 }, { match: ['ember', { dmg: 14 }] }),
  back('quiver', 'Quiver', { shot: 32 }, { match: ['moss', { shot: 15 }] }),
  back('keg', 'Powder Keg', { boom: 60 }, { match: ['bone', { boom: 50 }] }),
  back('satchel', 'Medic Satchel', { heal: 13 }),
  back('banner', 'War Banner', { cheer: 18 }, { match: ['cobalt', { guard: 1 }] }),
  back('wings', 'Wings', { leap: 1, dmg: 35, shield: 45 }, { tier: 2 }),
  back('servo', 'Servo Arm', { dmg: 14, haste: 16 }, { tier: 2 }),
  back('shell', 'Spiked Shell', { armor: 2, thorns: 8 }, { tier: 2, match: ['moss', { thorns: 6 }] }),
  back('drum', 'War Drum', { tempo: 15 }, { tier: 2, match: ['ember', { tempo: 6 }] }),
  back('spikes', 'Trophy Spikes', { trophy: 14, hp: 30 }, { tier: 2 }),
  back('pack', 'Travel Pack', { hpPct: 26 }, { tier: 2, match: ['moss', { regen: 3 }] }),
  back('crystals', 'Mana Crystals', { mana: 20, flow: 9 }, { tier: 2, need: 'spell', match: ['cobalt', { focus: 20 }] }),
  back('reactor', 'Reactor', { haste: 45 }, { tier: 3 }),
  // Bases
  base('cobbles', 'Cobblestones', { hp: 50 }),
  base('grass', 'Tall Grass', { regen: 6 }, { match: ['moss', { hp: 40 }] }),
  base('bones', 'Bone Pile', { gore: 7 }, { match: ['bone', { gore: 4 }] }),
  base('rock', 'Rocky Outcrop', { reach: 1, hp: 40 }),
  base('ice', 'Ice Sheet', { chill: 18 }, { match: ['cobalt', { chill: 10 }] }),
  base('lava', 'Lava Flow', { scorch: 8 }, { tier: 2, match: ['ember', { scorch: 5 }] }),
  base('ruin', 'Ruined Wall', { shield: 80, armor: 1 }, { tier: 2, match: ['cobalt', { shield: 40 }] }),
  base('plinth', 'Display Plinth', { hp: 50, full: 70 }, { tier: 3 }),
];
// A crest makes any miniature count as one more faction. Only the factions of this game turn up.
for (const f of FACTION_IDS) LIST.push(back('crest_' + f, `${FACTIONS[f].name} Crest`, { as: f }, { tier: 3, price: 6, crest: f }));
for (const id of PAINT_IDS) LIST.push({ id, name: PAINTS[id].name, kind: 'paint', paint: id, tier: 1, fx: {} });
// The knife is not a part: it lets you take two miniatures from one sprue, and stays on that sprue for the next person
LIST.push({ id: 'knife', name: 'Hobby Knife', kind: 'tool', tier: 1, fx: {} });

export const PARTS = Object.fromEntries(LIST.map(p => [p.id, p]));
export const ALL = LIST;
export const KIND_NAMES = { weapon: 'Weapon', head: 'Head', back: 'Back', base: 'Base', paint: 'Paint', tool: 'Tool' };
export const priceOf = id => id === 'knife' ? KNIFE_PRICE : PARTS[id].price ?? PRICE[PARTS[id].tier];

const WORDS = {
  hp: n => `+${n} health`,
  hpPct: n => `+${n}% health`,
  armor: n => `+${n} armor`,
  shield: n => `Starts with a ${n} point shield`,
  dmg: n => `+${n}% damage`,
  shot: n => `+${n}% damage with ranged attacks`,
  haste: n => `+${n}% attack speed`,
  reach: n => `+${n} range for ranged attacks`,
  dodge: n => `Dodges ${n}% of blows`,
  rage: n => `+${n}% damage below half health`,
  gore: n => `+${n}% damage for every fallen miniature, on either side`,
  regen: n => `Heals ${n} a second`,
  heal: n => `Heals its most hurt neighbor for ${n} every 1.5 seconds`,
  cheer: n => `Neighbors at the start get +${n}% damage`,
  guard: n => `Neighbors at the start get +${n} armor`,
  tempo: n => `Neighbors at the start get +${n}% attack speed`,
  mana: n => `Starts with ${n} mana`,
  flow: n => `Gathers ${n} more mana with every blow`,
  focus: n => `Spells are ${n}% stronger`,
  thorns: n => `Deals ${n} back to melee attackers`,
  burn: n => `Hits burn for ${n} a second, for 3 seconds`,
  poison: n => `Hits poison for ${n} a second, and it adds up`,
  stun: n => `${n}% chance to stun for a second`,
  shove: n => `${n}% chance to knock its target back`,
  hook: () => 'Its first blow drags the farthest enemy to it',
  cleave: n => `Hits the target's neighbors for ${n}%`,
  splash: n => `Blasts around the target for ${n}%`,
  chain: n => `Lightning jumps to ${n} more enemies`,
  leech: n => `Heals for ${n}% of the damage it deals`,
  pierce: () => 'Ignores armor and shields',
  boom: n => `Bursts for ${n} when it falls`,
  chill: n => `Enemies next to it attack ${n}% slower`,
  scorch: n => `Burns enemies next to it for ${n} a second`,
  leap: () => 'Jumps behind the enemy line at the start',
  charge: n => `First hit deals +${n}% damage`,
  taunt: () => 'Enemies go for it first',
  crit: n => `${n}% chance to hit for double`,
  trophy: n => `Every kill adds ${n}% damage`,
  revive: n => `Gets back up once with ${n}% health`,
  raise: n => n > 1 ? `The first ${n} friends to fall come back as skeletons` : 'The first friend to fall comes back as a skeleton',
  spawn: n => `Breaks into ${n} skeletons when it falls`,
  ward: () => 'Its shield comes back once when it breaks',
  frenzy: () => 'Strikes again at once after a kill',
  stubborn: () => 'Survives the first deadly blow',
  long: () => 'Reaches one place further',
  as: f => `Also counts as ${FACTIONS[f].name}`,
  full: n => `+${n}% health and damage if every slot and the paint are filled`,
};
// The same, said as an extra on top of what the part already does
const MORE = {
  tempo: n => `+${n}% more attack speed for neighbors`, focus: n => `spells ${n}% stronger`, dodge: n => `+${n}% dodging`, shield: n => `+${n} shield`, burn: n => `+${n} burning a second`, boom: n => `+${n} burst damage`, heal: n => `+${n} healing`,
  regen: n => `+${n} health a second`, thorns: n => `+${n} damage back`, leech: n => `+${n}% healing from damage`, cleave: n => `+${n}% to the target's neighbors`,
  chill: n => `+${n}% slowing`, scorch: n => `+${n} burning a second`, cheer: n => `+${n}% more damage for neighbors`, poison: n => `Hits poison for ${n} a second`,
};
// id: whose effects these are, to put its spell into words
export const describe = (fx, id) => { const s = id && UNITS[id].spell; return [...(s ? [`${s.name}, ${s.cost} mana: ${s.words(fx.cast ?? s.n)}`] : []), ...Object.entries(fx).filter(([k, n]) => n && WORDS[k]).map(([k, n]) => WORDS[k](n))]; };

// What a card says, line by line
export function lines(part) {
  if (part.kind === 'tool') return ['Take two from one sprue, once. Then it stays there for someone else'];
  if (part.kind === 'paint') { const w = PAINTS[part.paint].words; return [w[0], `2 alike: ${w[1]}`, `4 alike: ${w[2]}`]; }
  return describe(part.fx);
}
export const matchLine = part => part.match ? { paint: part.match[0], text: Object.entries(part.match[1]).map(([k, n]) => (MORE[k] || WORDS[k])(n)).join(', ') } : null;
