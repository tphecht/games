// Every part in the box. The numbers here are the whole balance of the game: after changing any, run check.mjs.
// A part's effect is a list of plain numbers; build.js adds them up and fight.js acts on them.
//
// kind: body, hand, head, back, base or paint. hands: how many hands a weapon needs (or a body has).
// tier 1 parts turn up from the first round, tier 2 from the second, tier 3 only in the third.
// `match: [paint, effect]` is an extra that switches on when the miniature is painted that color.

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

const body = (id, name, hp, armor, step, hands, fx = {}, o = {}) => ({ id, name, kind: 'body', hp, armor, step, hands, head: 1, back: 1, tier: 1, fx, ...o });
// cd is tenths of a second between strikes
const hand = (id, name, hands, dmg, cd, range, fx = {}, o = {}) => ({ id, name, kind: 'hand', hands, dmg, cd, range, tier: 1, fx, ...o });
const extra = kind => (id, name, fx, o = {}) => ({ id, name, kind, tier: 1, fx, ...o });
const head = extra('head'), back = extra('back'), base = extra('base');

const LIST = [
  // Bodies
  body('recruit', 'Recruit', 110, 0, 5, 2, {}, { starter: 1 }),
  body('footman', 'Footman', 175, 1, 5, 2),
  body('runner', 'Runner', 150, 0, 3, 2, { dodge: 18 }),
  body('hauler', 'Pack Hauler', 195, 0, 6, 2, { full: 15 }),
  body('priest', 'Field Medic', 150, 0, 5, 1, { heal: 12 }),
  body('ogre', 'Ogre', 255, 0, 7, 2, {}, { tier: 2 }),
  body('fourarms', 'Four-Arms', 132, 0, 5, 4, {}, { tier: 2 }),
  body('automaton', 'Automaton', 185, 3, 7, 2, {}, { head: 0, tier: 2 }),
  body('wraith', 'Wraith', 150, 0, 4, 2, { leap: 1, dodge: 20 }, { back: 0, tier: 2 }),
  body('centaur', 'Centaur', 220, 1, 3, 2, { charge: 100 }, { tier: 3 }),
  body('colossus', 'Colossus', 270, 2, 8, 2, { splash: 12 }, { tier: 3 }),

  // One hand
  hand('club', 'Wooden Club', 1, 9, 12, 1, {}, { starter: 1 }),
  hand('sword', 'Sword', 1, 13, 11, 1, {}, { match: ['ember', { haste: 12 }] }),
  hand('dagger', 'Dagger', 1, 6, 5, 1, {}, { match: ['bone', { poison: 1 }] }),
  hand('axe', 'Hand Axe', 1, 17, 16, 1, { rage: 25 }),
  hand('mace', 'Mace', 1, 14, 16, 1, { stun: 15 }, { match: ['cobalt', { armor: 1 }] }),
  hand('shield', 'Shield', 1, 0, 0, 0, { armor: 2, shield: 24 }, { match: ['cobalt', { shield: 40 }] }),
  hand('torch', 'Torch', 1, 7, 12, 1, { burn: 5 }, { match: ['ember', { burn: 4 }] }),
  hand('pistol', 'Pistol', 1, 17, 20, 4),
  hand('knives', 'Throwing Knives', 1, 9, 10, 3, {}, { match: ['bone', { poison: 1 }] }),
  hand('wand', 'Mending Wand', 1, 10, 15, 3, { heal: 14 }, { match: ['moss', { heal: 6 }] }),
  hand('buckler', 'Spiked Buckler', 1, 0, 0, 0, { armor: 1, thorns: 10 }, { tier: 2, match: ['moss', { thorns: 5 }] }),
  hand('rapier', 'Rapier', 1, 15, 9, 1, { dodge: 10 }, { tier: 3 }),

  // Two hands
  hand('spear', 'Long Spear', 2, 20, 13, 2),
  hand('greatsword', 'Greatsword', 2, 22, 16, 1, { cleave: 35 }, { tier: 2, match: ['ember', { cleave: 30 }] }),
  hand('longbow', 'Longbow', 2, 25, 17, 6, {}, { match: ['moss', { dmg: 15 }] }),
  hand('crossbow', 'Crossbow', 2, 31, 22, 5, { pierce: 1 }, { match: ['cobalt', { haste: 15 }] }),
  hand('hammer', 'Great Hammer', 2, 40, 25, 1, { stun: 35 }, { tier: 2 }),
  hand('scythe', 'Scythe', 2, 26, 15, 1, { leech: 25 }, { tier: 2, match: ['bone', { leech: 20 }] }),
  hand('staff', 'Storm Staff', 2, 18, 18, 4, { chain: 2 }, { tier: 2 }),
  hand('cannon', 'Hand Cannon', 2, 46, 34, 5, { splash: 50 }, { tier: 3 }),

  // Heads
  head('greathelm', 'Great Helm', { armor: 2 }),
  head('horns', 'Horned Helm', { rage: 65 }, { match: ['ember', { rage: 25 }] }),
  head('hood', 'Hood', { dodge: 17 }, { match: ['bone', { dodge: 8 }] }),
  head('goggles', 'Goggles', { reach: 1, shot: 25 }),
  head('crown', 'Crown', { cheer: 20 }, { match: ['cobalt', { cheer: 8 }] }),
  head('leafcap', 'Mossy Cap', { hp: 29, regen: 2 }, { match: ['moss', { regen: 2 }] }),
  head('mask', 'Plague Mask', { poison: 1 }, { tier: 2 }),
  head('skull', 'Skull Helm', { gore: 14 }, { tier: 2, match: ['bone', { gore: 6 }] }),
  head('wizard', 'Wizard Hat', { haste: 28 }, { tier: 2 }),
  head('halo', 'Halo', { hpPct: 25, dmg: 20 }, { tier: 3 }),

  // Backs
  back('cape', 'Cape', { hp: 45 }, { match: ['ember', { dmg: 12 }] }),
  back('quiver', 'Quiver', { shot: 38 }, { match: ['moss', { shot: 15 }] }),
  back('keg', 'Powder Keg', { boom: 42 }, { match: ['bone', { boom: 35 }] }),
  back('satchel', 'Medic Satchel', { heal: 12 }),
  back('banner', 'War Banner', { cheer: 22 }, { match: ['cobalt', { guard: 1 }] }),
  back('wings', 'Wings', { leap: 1, dmg: 35, shield: 45 }, { tier: 2 }),
  back('servo', 'Servo Arm', { hands: 1 }, { tier: 2 }),
  back('shell', 'Spiked Shell', { armor: 2, thorns: 6 }, { tier: 2, match: ['moss', { thorns: 5 }] }),
  back('reactor', 'Reactor', { haste: 35 }, { tier: 3 }),

  // Bases
  base('cobbles', 'Cobblestones', { hp: 42 }),
  base('grass', 'Tall Grass', { regen: 7 }, { match: ['moss', { hp: 32 }] }),
  base('bones', 'Bone Pile', { gore: 14 }, { match: ['bone', { gore: 6 }] }),
  base('rock', 'Rocky Outcrop', { reach: 1, hp: 38 }),
  base('ice', 'Ice Sheet', { chill: 18 }, { match: ['cobalt', { chill: 10 }] }),
  base('lava', 'Lava Flow', { scorch: 6 }, { tier: 2, match: ['ember', { scorch: 4 }] }),
  base('ruin', 'Ruined Wall', { shield: 60, armor: 1 }, { tier: 2, match: ['cobalt', { shield: 32 }] }),
  base('plinth', 'Display Plinth', { full: 48, hp: 30 }, { tier: 3 }),
];

// Never on a new sprue: everyone starts with one, and it stays behind on the sprue it was used on
LIST.push({ id: 'knife', name: 'Hobby Knife', kind: 'tool', tier: 1, starter: 1, fx: {} });
for (const id of PAINT_IDS) LIST.push({ id, name: PAINTS[id].name, kind: 'paint', paint: id, tier: 1, fx: {} });

export const PARTS = Object.fromEntries(LIST.map(p => [p.id, p]));
export const ALL = LIST;
export const KIND_NAMES = { body: 'Body', hand: 'Weapon', head: 'Head', back: 'Back', base: 'Base', paint: 'Paint', tool: 'Tool' };

const WORDS = {
  hp: n => `+${n} health`,
  hpPct: n => `+${n}% health`,
  armor: n => `+${n} armor`,
  shield: n => `Starts with a ${n} point shield`,
  dmg: n => `+${n}% damage`,
  shot: n => `+${n}% damage with ranged weapons`,
  haste: n => `+${n}% attack speed`,
  reach: n => `+${n} range for ranged weapons`,
  dodge: n => `Dodges ${n}% of blows`,
  rage: n => `+${n}% damage below half health`,
  gore: n => `+${n}% damage for every fallen miniature, on either side`,
  regen: n => `Heals ${n} a second`,
  heal: n => `Heals its most hurt neighbor for ${n} every 1.5 seconds`,
  cheer: n => `Neighbors at the start get +${n}% damage`,
  guard: n => `Neighbors at the start get +${n} armor`,
  thorns: n => `Deals ${n} back to melee attackers`,
  burn: n => `Hits burn for ${n} a second, for 3 seconds`,
  poison: n => `Hits poison for ${n} a second, and it adds up`,
  stun: n => `${n}% chance to stun for a second`,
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
  full: n => `+${n}% health and damage if every slot is filled`,
  hands: n => `One extra hand`,
};
// The same, said as an extra on top of what the part already does
const MORE = {
  dodge: n => `+${n}% dodging`, shield: n => `+${n} shield`, burn: n => `+${n} burning a second`, boom: n => `+${n} burst damage`, heal: n => `+${n} healing`,
  regen: n => `+${n} health a second`, thorns: n => `+${n} damage back`, leech: n => `+${n}% healing from damage`, cleave: n => `+${n}% to the target's neighbors`,
  chill: n => `+${n}% slowing`, scorch: n => `+${n} burning a second`, cheer: n => `+${n}% more damage for neighbors`, poison: n => `Hits poison for ${n} a second`,
};
export const describe = fx => Object.entries(fx).map(([k, n]) => WORDS[k](n));

// What a card says, line by line
export function lines(part) {
  if (part.kind === 'tool') return ['Use it once to clip two parts from one sprue', 'It then stays on that sprue for someone else to take'];
  if (part.kind === 'paint') {
    const w = PAINTS[part.paint].words;
    return ['Covers two miniatures', w[0], `2 painted: ${w[1]}`, `4 painted: ${w[2]}`];
  }
  const out = [];
  if (part.kind === 'body') {
    out.push(`${part.hp} health${part.armor ? `, ${part.armor} armor` : ''}, ${part.hands} hand${part.hands > 1 ? 's' : ''}`);
    out.push(part.step <= 3 ? 'Fast' : part.step >= 7 ? 'Slow' : 'Average speed');
    if (part.head === 0) out.push('No head slot');
    if (part.back === 0) out.push('No back slot');
  }
  if (part.kind === 'hand') {
    out.push(part.hands > 1 ? 'Two hands' : 'One hand');
    if (part.dmg) out.push(`${part.dmg} damage every ${(part.cd / 10).toFixed(1)}s${part.range > 1 ? `, range ${part.range}` : ''}`);
  }
  return out.concat(describe(part.fx));
}
export const matchLine = part => part.match ? { paint: part.match[0], text: Object.entries(part.match[1]).map(([k, n]) => (MORE[k] || WORDS[k])(n)).join(', ') } : null;
