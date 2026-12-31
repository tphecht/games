// The characters you draft: 56 miniatures in eight factions. The numbers here and in parts.js are the balance of the
// game: after changing any, run check.mjs.
//
// Three of the same character merge into level 2, and two of level 2 into level 3 (see army.js).
// step: tenths of a second for one step. cd: tenths of a second between blows. range 1 and 2 fight hand to hand.
// look is for models.js only.

export const SIDES = {
  good: { name: 'Good', at: [4, 7], fx: [{ regen: 5 }, { regen: 9, shield: 80 }], words: ['Your whole army heals 5 a second', 'Your whole army heals 9 a second and starts with an 80 point shield'] },
  evil: { name: 'Evil', at: [4, 7], fx: [{ dmg: 12 }, { dmg: 28 }], words: ['Your whole army deals +12% damage', 'Your whole army deals +28% damage'] },
};

// Each bonus counts DIFFERENT characters of the faction on the battlefield, and replaces the one before it.
// fx goes to that faction's miniatures, all to everybody.
const at = [2, 4, 6];
export const FACTIONS = {
  kingdom: { name: 'Kingdom', one: 'Knight', side: 'good', hex: '#6fa0ee', at, blurb: 'Shields up, stand together',
    fx: [{ shield: 60 }, { shield: 130, armor: 2 }, { shield: 190, armor: 3 }], all: [{}, {}, { shield: 60 }],
    words: ['Kingdom starts with a 60 point shield', 'A 130 point shield and +2 armor', 'A 190 point shield and +3 armor, and 60 more for everybody'] },
  dwarves: { name: 'Dwarves', side: 'good', hex: '#e2a24a', at, blurb: 'Thick armor and good business',
    fx: [{ armor: 3 }, { armor: 5, dmg: 15 }, { armor: 8, dmg: 40 }], rerolls: [1, 2, 3],
    words: ['Dwarves get +3 armor, and one shop reroll a round is free', '+5 armor, +15% damage and two free rerolls', '+8 armor, +40% damage and three free rerolls'] },
  elves: { name: 'Elves', side: 'good', hex: '#7ddc8a', at, blurb: 'Fast, sharp and hard to hit',
    fx: [{ dodge: 14 }, { dodge: 22, haste: 18 }, { dodge: 28, haste: 33 }],
    words: ['Elves dodge 14% of blows', 'Dodge 22%, +18% attack speed', 'Dodge 28%, +33% attack speed'] },
  wild: { name: 'Wildkin', side: 'neutral', hex: '#c58b5c', at, blurb: 'The pack gets angrier as it hunts',
    fx: [{ haste: 15 }, { haste: 30, trophy: 12 }, { haste: 44, trophy: 20 }],
    words: ['Wildkin get +15% attack speed', '+30% attack speed, and every kill adds 12% damage', '+44% attack speed, and every kill adds 20% damage'] },
  drakes: { name: 'Drakes', side: 'neutral', hex: '#f0693c', at, blurb: 'Set everything on fire',
    fx: [{ burn: 5 }, { burn: 13 }, { burn: 18, splash: 40 }],
    words: ['Drake hits burn for 5 more a second', 'Burn for 13 more a second', 'Burn for 18 more a second, and hits blast around the target'] },
  orcs: { name: 'Orcs', side: 'evil', hex: '#8cb63e', at, blurb: 'Hit first, hit harder',
    fx: [{ dmg: 17 }, { dmg: 32, charge: 50 }, { dmg: 45, charge: 70, frenzy: 1 }],
    words: ['Orcs deal +17% damage', '+32% damage, and first hits deal 50% more', '+45% damage, first hits 70% more, and they strike again after a kill'] },
  undead: { name: 'Undead', side: 'evil', hex: '#cfc7ea', at, blurb: 'Falling over is only the start',
    fx: [{ revive: 25 }, { revive: 50, gore: 4 }, { revive: 70, gore: 7 }],
    words: ['Undead get back up once with 25% more health', 'Back up with 50% more, and +4% damage for every fallen miniature', 'Back up with 70% more, and +7% damage for every fallen miniature'] },
  fiends: { name: 'Fiends', side: 'evil', hex: '#d95c8e', at, blurb: 'Drink deep, never stop',
    fx: [{ leech: 18 }, { leech: 32, dmg: 16 }, { leech: 50, dmg: 38 }],
    words: ['Fiends heal for 18% of the damage they deal', 'Heal for 32%, +16% damage', 'Heal for 50%, +38% damage'] },
};
export const FACTION_IDS = Object.keys(FACTIONS);

// The second thing every character counts for. Callings run across all factions, so a pick can pull an army in two directions.
// They count different characters as well, and fx goes to those of the calling.
export const CALLINGS = {
  guardian: { name: 'Guardian', hex: '#8fb7d9', at: [2, 4], blurb: 'Stand in front and take the blows',
    fx: [{ armor: 2 }, { armor: 4, hpPct: 25 }], words: ['Guardians get +2 armor', '+4 armor and +25% health'] },
  warrior: { name: 'Warrior', hex: '#e0a458', at: [2, 4], blurb: 'Trade blows, hand to hand',
    fx: [{ dmg: 14 }, { dmg: 32 }], words: ['Warriors deal +14% damage', '+32% damage'] },
  shadow: { name: 'Shadow', hex: '#a78bdc', at: [2, 4], blurb: 'Quick, and hard to pin down',
    fx: [{ crit: 18 }, { crit: 38, dodge: 10 }], words: ['Shadows get an 18% chance to hit for double', '38% chance, and they dodge 10% of blows'] },
  shooter: { name: 'Shooter', hex: '#9ccf6a', at: [2, 4], blurb: 'Win before they arrive',
    fx: [{ shot: 18 }, { shot: 40, reach: 1 }], words: ['Shooters deal +18% damage', '+40% damage and +1 range'] },
  mage: { name: 'Mage', hex: '#6fd3e8', at: [2, 4], blurb: 'Gather mana and cast spells',
    fx: [{ mana: 20 }, { mana: 35, focus: 50 }], words: ['Mages start with 20 mana', '35 mana, and spells are 50% stronger'] },
  beast: { name: 'Beast', hex: '#d98c6a', at: [2, 3], blurb: 'Fur, fangs and no manners',
    fx: [{ hpPct: 18 }, { hpPct: 32, rage: 40 }], words: ['Beasts get +18% health', '+32% health, and +40% damage below half health'] },
};
// Heroes only turn up on the sprues of rounds 4 and 5. One is enough for the whole army to notice
CALLINGS.hero = { name: 'Hero', hex: '#ffd97a', at: [1, 2], blurb: 'Turn up late and turn the battle', fx: [{}, {}], all: [{ dmg: 5 }, { dmg: 9, hpPct: 5 }], words: ['Your whole army deals +5% damage', '+9% damage and +5% health'] };
export const CALLING_IDS = Object.keys(CALLINGS);
const CALLED = {
  guardian: 'squire paladin ironclad golem oak scaleguard brute drummer bonegiant tormentor',
  warrior: 'knight captain miner warden boar minotaur lancer grunt berserker warboss skeleton archfiend',
  shadow: 'scout dancer raven raider wraith cultist',
  shooter: 'bowman gunner bomber archer thrower bonearcher imp',
  mage: 'cleric smith moonmage shaman spitter flamepriest necromancer bloodmage',
  hero: 'archmage mountainking starcaller mammoth volcano doomshaman lich voidprince',
  beast: 'wolf bear dragon ghoul hound',
};
const callingOf = Object.fromEntries(Object.entries(CALLED).flatMap(([c, l]) => l.split(' ').map(id => [id, c])));

// Spells. Mages gather mana with every blow they strike or take, and cast instead of striking once they have enough. Spells go
// through armor and shields. n grows with the level. fight.js knows what each kind does.
const SPELLS = {
  cleric: { name: 'Prayer', kind: 'mend', cost: 45, n: 42, words: n => `heals the two most hurt friends for ${n}` },
  smith: { name: 'Rune of Iron', kind: 'runes', cost: 60, n: 40, words: n => `pushes enemies next to it away, and it and its neighbors get a ${n} point shield` },
  moonmage: { name: 'Moonbeam', kind: 'beam', cost: 60, n: 36, words: n => `strikes four enemies for ${n}` },
  shaman: { name: 'Wild Call', kind: 'call', cost: 60, n: 40, words: n => `it and its neighbors attack ${n}% faster for 5 seconds` },
  spitter: { name: 'Cinder Cloud', kind: 'cloud', cost: 45, n: 10, words: n => `burns the target and its neighbors for ${n} a second, for 4 seconds` },
  flamepriest: { name: 'Fireball', kind: 'blast', cost: 60, n: 42, words: n => `hits the target and its neighbors for ${n} and throws them back` },
  necromancer: { name: 'Raise Dead', kind: 'raise', cost: 60, n: 2, words: n => `calls up a skeleton, up to ${n} times` },
  // Heroes move whole battle lines
  archmage: { name: 'Tidal Wave', kind: 'wave', cost: 75, n: 30, words: n => `hits every enemy for ${n} and washes them back two places` },
  mountainking: { name: 'Earthshaker', kind: 'quake', cost: 60, n: 42, words: n => `hits everyone within two places for ${n}, stuns them for a second and throws them back` },
  starcaller: { name: 'Trading Stars', kind: 'trade', cost: 45, n: 53, words: n => `its nearest and farthest enemies trade places and take ${n} each` },
  mammoth: { name: 'Stampede', kind: 'stampede', cost: 60, n: 48, words: n => `charges at the farthest enemy, hits everyone in its path for ${n} and shoves them aside` },
  volcano: { name: 'Eruption', kind: 'erupt', cost: 75, n: 44, words: n => `bursts where enemies stand closest together: ${n} to all of them, burning, and thrown two places outward` },
  doomshaman: { name: 'Grasping Totem', kind: 'grasp', cost: 60, n: 40, words: n => `drags the three farthest enemies to it and hits them for ${n}` },
  lich: { name: 'Endless Legion', kind: 'legion', cost: 70, n: 32, words: n => `calls up two skeletons and drains ${n} health from the two nearest enemies` },
  voidprince: { name: 'Black Star', kind: 'vortex', cost: 75, n: 40, words: n => `pulls every enemy within three places of its target together and hits them for ${n}` },
  bloodmage: { name: 'Blood Tithe', kind: 'drain', cost: 60, n: 28, words: n => `drains ${n} health from the three nearest enemies` },
};
// Four legs and no hands
const HANDLESS = { mammoth: ['weapon'], hound: ['weapon'], dragon: ['weapon'] };
export const RARITY = { 1: 'Common', 2: 'Uncommon', 3: 'Rare', 4: 'Hero' };

const LIST = [];
let faction;
const u = (id, name, rarity, [hp, armor, step], [dmg, cd, range], fx, look) => LIST.push({ id, name, faction, calling: callingOf[id], spell: SPELLS[id], no: HANDLESS[id] || [], rarity, hp, armor, step, dmg, cd, range, fx, look });

faction = 'kingdom';
u('squire', 'Squire', 1, [205, 2, 5], [12, 13, 1], { taunt: 1 }, { body: 'footman', head: 'kettle', hands: ['sword', 'shield'] });
u('bowman', 'Bowman', 1, [120, 0, 5], [19, 17, 6], {}, { body: 'recruit', head: 'cap', hands: ['longbow'], back: 'quiver' });
u('cleric', 'Cleric', 1, [140, 0, 5], [9, 15, 3], {}, { body: 'priest', head: 'bare', hands: ['wand'] });
u('knight', 'Knight', 2, [220, 3, 6], [23, 16, 1], { cleave: 40 }, { body: 'footman', head: 'greathelm', hands: ['greatsword'], back: 'cape' });
u('captain', 'Banner Captain', 2, [195, 1, 5], [15, 12, 1], { cheer: 20 }, { body: 'footman', head: 'horsehair', hands: ['sword'], back: 'banner' });
u('paladin', 'Paladin', 3, [260, 3, 6], [29, 20, 1], { heal: 18, ward: 1, shield: 40 }, { body: 'footman', head: 'halo', hands: ['hammer'], back: 'cape', size: 1.12 });

faction = 'dwarves';
u('miner', 'Tunnel Miner', 1, [190, 2, 6], [19, 15, 1], { pierce: 1 }, { body: 'dwarf', head: 'dwarf', hands: ['pick'] });
u('gunner', 'Rifle Dwarf', 1, [145, 1, 6], [26, 21, 5], {}, { body: 'dwarf', head: 'dwarfcap', hands: ['rifle'] });
u('ironclad', 'Ironclad', 1, [205, 4, 7], [11, 14, 1], { thorns: 6, taunt: 1 }, { body: 'dwarf', head: 'dwarfhelm', hands: ['mace', 'shield'] });
u('bomber', 'Bombardier', 2, [160, 1, 7], [26, 27, 4], { splash: 50, boom: 40 }, { body: 'dwarf', head: 'dwarfgoggles', hands: ['cannon'], back: 'keg' });
u('smith', 'Runesmith', 2, [205, 2, 7], [25, 20, 1], { stun: 25 }, { body: 'dwarf', head: 'dwarfrune', hands: ['hammer'], back: 'cape' });
u('golem', 'Steam Golem', 3, [320, 5, 8], [25, 19, 1], { splash: 30 }, { body: 'automaton', hands: ['fist', 'fist'], back: 'reactor', size: 1.25 });

faction = 'elves';
u('scout', 'Elf Scout', 1, [135, 0, 3], [8, 6, 1], { dodge: 12, crit: 20 }, { body: 'runner', head: 'elfhood', hands: ['dagger', 'dagger'] });
u('archer', 'Glade Archer', 1, [112, 0, 4], [14, 12, 5], { dodge: 8 }, { body: 'elf', head: 'elf', hands: ['longbow'], back: 'quiver' });
u('warden', 'Glade Warden', 1, [165, 1, 5], [17, 13, 2], { dodge: 10 }, { body: 'elf', head: 'elfhelm', hands: ['spear'] });
u('dancer', 'Blade Dancer', 2, [165, 0, 3], [14, 7, 1], { dodge: 22 }, { body: 'elf', head: 'elfcrest', hands: ['rapier', 'rapier'] });
u('moonmage', 'Moon Mage', 2, [120, 0, 5], [17, 17, 4], {}, { body: 'priest', head: 'elfcirclet', hands: ['staff'], back: 'cape' });
u('oak', 'Old Oak', 3, [335, 2, 9], [27, 21, 1], { regen: 9, thorns: 10, taunt: 1 }, { body: 'treant', hands: ['branch', 'branch'], size: 1.4 });

faction = 'wild';
u('wolf', 'Wolfkin', 1, [146, 0, 3], [10, 8, 1], { charge: 60 }, { body: 'beast', head: 'wolf', hands: ['claw', 'claw'] });
u('boar', 'Boarkin', 1, [190, 1, 4], [17, 15, 1], { charge: 100 }, { body: 'beast', head: 'boar', hands: ['axe'] });
u('raven', 'Ravenkin', 1, [120, 0, 4], [11, 10, 3], { crit: 20 }, { body: 'feathered', head: 'raven', hands: ['knives'], back: 'wings' });
u('bear', 'Bearkin', 2, [250, 1, 6], [24, 17, 1], { cleave: 40, regen: 4 }, { body: 'beastbig', head: 'bear', hands: ['claw', 'claw'], size: 1.2 });
u('shaman', 'Stag Shaman', 2, [145, 0, 5], [11, 14, 3], { cheer: 14 }, { body: 'beast', head: 'stag', hands: ['staff'] });
u('minotaur', 'Minotaur', 3, [290, 1, 4], [32, 18, 1], { charge: 100, trophy: 20 }, { body: 'beastbig', head: 'bull', hands: ['greataxe'], size: 1.35 });

faction = 'drakes';
u('spitter', 'Ash Spitter', 1, [128, 0, 5], [11, 15, 4], { burn: 5 }, { body: 'drake', head: 'drakefrill', hands: ['wand'] });
u('scaleguard', 'Scaleguard', 1, [205, 3, 6], [11, 13, 1], { scorch: 3, taunt: 1 }, { body: 'drake', head: 'drake', hands: ['sword', 'shield'] });
u('lancer', 'Drake Lancer', 1, [165, 1, 4], [18, 14, 2], { charge: 40 }, { body: 'drake', head: 'drakehelm', hands: ['spear'] });
u('flamepriest', 'Flame Priest', 2, [130, 0, 5], [21, 21, 4], { burn: 4 }, { body: 'drakerobe', head: 'drakehorn', hands: ['staff'] });
u('raider', 'Wing Raider', 2, [175, 1, 4], [19, 13, 1], { leap: 1, burn: 4 }, { body: 'drake', head: 'drakehorn', hands: ['axe', 'axe'], back: 'batwings' });
u('dragon', 'Young Dragon', 3, [280, 2, 5], [25, 20, 2], { splash: 60, burn: 8 }, { body: 'dragon', hands: [], size: 1.4 });

faction = 'orcs';
u('grunt', 'Orc Grunt', 1, [195, 0, 5], [17, 14, 1], { rage: 35 }, { body: 'orc', head: 'orc', hands: ['axe'] });
u('thrower', 'Axe Thrower', 1, [140, 0, 5], [17, 15, 3], { rage: 35 }, { body: 'orc', head: 'orcband', hands: ['throwaxe', 'throwaxe'] });
u('brute', 'Orc Brute', 1, [245, 0, 7], [22, 21, 1], { shove: 25 }, { body: 'orcbig', head: 'orcjaw', hands: ['bigclub'], size: 1.12 });
u('berserker', 'Berserker', 2, [180, 0, 4], [12, 7, 1], { rage: 60 }, { body: 'orc', head: 'orcmohawk', hands: ['axe', 'axe'] });
u('drummer', 'War Drummer', 2, [200, 0, 5], [12, 13, 1], { cheer: 17 }, { body: 'orc', head: 'orcskull', hands: ['club', 'club'], back: 'drum' });
u('warboss', 'Warboss', 3, [295, 2, 5], [29, 18, 1], { cleave: 45, trophy: 15 }, { body: 'orcbig', head: 'orcboss', hands: ['greataxe'], back: 'spikes', size: 1.35 });

faction = 'undead';
u('skeleton', 'Skeleton', 1, [148, 1, 5], [15, 11, 1], { revive: 35 }, { body: 'skeleton', head: 'bones', hands: ['sword', 'buckler'] });
u('bonearcher', 'Bone Archer', 1, [122, 0, 5], [20, 14, 5], { revive: 25 }, { body: 'skeleton', head: 'boneshood', hands: ['longbow'] });
u('ghoul', 'Ghoul', 1, [165, 0, 4], [9, 8, 1], { poison: 1, leech: 20 }, { body: 'ghoul', head: 'ghoul', hands: ['claw', 'claw'] });
u('wraith', 'Wraith', 2, [158, 0, 4], [21, 12, 1], { leap: 1, dodge: 25 }, { body: 'wraith', head: 'hood', hands: ['scythe'] });
u('necromancer', 'Necromancer', 2, [138, 0, 5], [17, 15, 4], {}, { body: 'priest', head: 'bonescrown', hands: ['skullstaff'], back: 'cape' });
u('bonegiant', 'Bone Giant', 3, [330, 1, 7], [29, 19, 1], { spawn: 2, cleave: 40 }, { body: 'bonegiant', head: 'boneshorn', hands: ['greatsword'], size: 1.45 });

faction = 'fiends';
u('cultist', 'Cultist', 1, [168, 0, 5], [14, 11, 1], { leech: 25 }, { body: 'priest', head: 'hood', hands: ['dagger'] });
u('imp', 'Imp', 1, [115, 0, 3], [11, 11, 4], { dodge: 15, burn: 2 }, { body: 'imp', head: 'imp', hands: ['fireball'], back: 'batwings', size: .85 });
u('hound', 'Horned Hound', 1, [165, 0, 3], [11, 8, 1], { crit: 20 }, { body: 'hound', hands: [], size: 1 });
u('bloodmage', 'Blood Mage', 2, [135, 0, 5], [19, 16, 4], { leech: 25 }, { body: 'priest', head: 'fiendcowl', hands: ['skullstaff'], back: 'cape' });
u('tormentor', 'Tormentor', 2, [220, 1, 5], [17, 13, 2], { chill: 25, hook: 1 }, { body: 'fiend', head: 'fiend', hands: ['whip'] });
u('archfiend', 'Archfiend', 3, [280, 1, 5], [29, 17, 1], { leech: 30, scorch: 7 }, { body: 'fiendbig', head: 'fiendlord', hands: ['greatsword'], back: 'batwings', size: 1.35 });

// The heroes, one for every faction
faction = 'kingdom'; u('archmage', 'High Archmage', 4, [270, 2, 5], [29, 16, 4], { shield: 60 }, { body: 'priest', hands: ['staff'], back: 'cape', size: 1.2 });
faction = 'dwarves'; u('mountainking', 'Mountain King', 4, [360, 6, 7], [39, 17, 1], { taunt: 1, cleave: 40 }, { body: 'dwarf', hands: ['hammer'], back: 'cape', size: 1.4 });
faction = 'elves'; u('starcaller', 'Starcaller', 4, [230, 1, 4], [21, 12, 5], { dodge: 20 }, { body: 'elf', hands: ['longbow'], back: 'cape', size: 1.2 });
faction = 'wild'; u('mammoth', 'Thunder Mammoth', 4, [410, 3, 4], [40, 20, 1], { charge: 100, splash: 40 }, { body: 'mammoth', hands: [], size: 1.55 });
faction = 'drakes'; u('volcano', 'Volcano Caller', 4, [270, 2, 5], [28, 17, 4], { burn: 12, splash: 40 }, { body: 'drakerobe', hands: ['staff'], size: 1.25 });
faction = 'orcs'; u('doomshaman', 'Doom Shaman', 4, [370, 2, 5], [35, 16, 1], { rage: 50, regen: 8 }, { body: 'orcbig', hands: ['bigclub'], size: 1.35 });
faction = 'undead'; u('lich', 'Lich King', 4, [310, 2, 5], [30, 16, 3], { chill: 25, revive: 30 }, { body: 'priest', hands: ['skullstaff'], back: 'cape', size: 1.3 });
faction = 'fiends'; u('voidprince', 'Void Prince', 4, [310, 2, 4], [33, 14, 1], { leech: 22, dodge: 12 }, { body: 'fiendbig', hands: ['greatsword'], back: 'batwings', size: 1.35 });

// Not drafted: what the Necromancer and the Bone Giant call up in a fight
LIST.push({ id: 'bonesling', name: 'Risen Bones', faction: 'undead', rarity: 1, token: 1, hp: 75, armor: 0, step: 5, dmg: 9, cd: 12, range: 1, no: [], fx: {}, look: { body: 'skeleton', head: 'bones', hands: ['club'], size: .8 } });

export const UNITS = Object.fromEntries(LIST.map(x => [x.id, x]));
export const ALL_UNITS = LIST.filter(x => !x.token);
export const membersOf = f => ALL_UNITS.filter(x => x.faction === f || x.calling === f);
export const sideOf = id => FACTIONS[UNITS[id].faction].side;
