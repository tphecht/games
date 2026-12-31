// The characters you draft: 48 miniatures in eight factions. The numbers here and in parts.js are the balance of the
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
    fx: [{ shield: 60 }, { shield: 130, armor: 2 }, { shield: 220, armor: 3 }], all: [{}, {}, { shield: 80 }],
    words: ['Kingdom starts with a 60 point shield', 'A 130 point shield and +2 armor', 'A 220 point shield and +3 armor, and 80 more for everybody'] },
  dwarves: { name: 'Dwarves', side: 'good', hex: '#e2a24a', at, blurb: 'Thick armor and good business',
    fx: [{ armor: 3 }, { armor: 5, dmg: 15 }, { armor: 8, dmg: 40 }], rerolls: [1, 2, 3],
    words: ['Dwarves get +3 armor, and one shop reroll a round is free', '+5 armor, +15% damage and two free rerolls', '+8 armor, +40% damage and three free rerolls'] },
  elves: { name: 'Elves', side: 'good', hex: '#7ddc8a', at, blurb: 'Fast, sharp and hard to hit',
    fx: [{ dodge: 14 }, { dodge: 22, haste: 18 }, { dodge: 28, haste: 38 }],
    words: ['Elves dodge 14% of blows', 'Dodge 22%, +18% attack speed', 'Dodge 28%, +38% attack speed'] },
  wild: { name: 'Wildkin', side: 'neutral', hex: '#c58b5c', at, blurb: 'The pack gets angrier as it hunts',
    fx: [{ haste: 15 }, { haste: 30, trophy: 12 }, { haste: 50, trophy: 25 }],
    words: ['Wildkin get +15% attack speed', '+30% attack speed, and every kill adds 12% damage', '+50% attack speed, and every kill adds 25% damage'] },
  drakes: { name: 'Drakes', side: 'neutral', hex: '#f0693c', at, blurb: 'Set everything on fire',
    fx: [{ burn: 5 }, { burn: 13 }, { burn: 18, splash: 40 }],
    words: ['Drake hits burn for 5 more a second', 'Burn for 13 more a second', 'Burn for 18 more a second, and hits blast around the target'] },
  orcs: { name: 'Orcs', side: 'evil', hex: '#8cb63e', at, blurb: 'Hit first, hit harder',
    fx: [{ dmg: 16 }, { dmg: 32, charge: 50 }, { dmg: 52, charge: 80, frenzy: 1 }],
    words: ['Orcs deal +16% damage', '+32% damage, and first hits deal 50% more', '+52% damage, first hits 80% more, and they strike again after a kill'] },
  undead: { name: 'Undead', side: 'evil', hex: '#cfc7ea', at, blurb: 'Falling over is only the start',
    fx: [{ revive: 20 }, { revive: 40, gore: 3 }, { revive: 50, gore: 5 }],
    words: ['Undead get back up once with 20% more health', 'Back up with 40% more, and +3% damage for every fallen miniature', 'Back up with 50% more, and +5% damage for every fallen miniature'] },
  fiends: { name: 'Fiends', side: 'evil', hex: '#d95c8e', at, blurb: 'Drink deep, never stop',
    fx: [{ leech: 15 }, { leech: 28, dmg: 12 }, { leech: 45, dmg: 30 }],
    words: ['Fiends heal for 15% of the damage they deal', 'Heal for 28%, +12% damage', 'Heal for 45%, +30% damage'] },
};
export const FACTION_IDS = Object.keys(FACTIONS);
export const RARITY = { 1: 'Common', 2: 'Uncommon', 3: 'Rare' };

const LIST = [];
let faction;
const u = (id, name, rarity, [hp, armor, step], [dmg, cd, range], fx, look) => LIST.push({ id, name, faction, rarity, hp, armor, step, dmg, cd, range, fx, look });

faction = 'kingdom';
u('squire', 'Squire', 1, [205, 2, 5], [12, 13, 1], { taunt: 1 }, { body: 'footman', head: 'kettle', hands: ['sword', 'shield'] });
u('bowman', 'Bowman', 1, [120, 0, 5], [19, 17, 6], {}, { body: 'recruit', head: 'cap', hands: ['longbow'], back: 'quiver' });
u('cleric', 'Cleric', 1, [140, 0, 5], [9, 15, 3], { heal: 13 }, { body: 'priest', head: 'bare', hands: ['wand'] });
u('knight', 'Knight', 2, [220, 3, 6], [23, 16, 1], { cleave: 40 }, { body: 'footman', head: 'greathelm', hands: ['greatsword'], back: 'cape' });
u('captain', 'Banner Captain', 2, [195, 1, 5], [15, 12, 1], { cheer: 20 }, { body: 'footman', head: 'horsehair', hands: ['sword'], back: 'banner' });
u('paladin', 'Paladin', 3, [260, 3, 6], [29, 20, 1], { heal: 18, ward: 1, shield: 40 }, { body: 'footman', head: 'halo', hands: ['hammer'], back: 'cape', size: 1.12 });

faction = 'dwarves';
u('miner', 'Tunnel Miner', 1, [190, 2, 6], [19, 15, 1], { pierce: 1 }, { body: 'dwarf', head: 'dwarf', hands: ['pick'] });
u('gunner', 'Rifle Dwarf', 1, [145, 1, 6], [26, 21, 5], {}, { body: 'dwarf', head: 'dwarfcap', hands: ['rifle'] });
u('ironclad', 'Ironclad', 1, [205, 4, 7], [11, 14, 1], { thorns: 6, taunt: 1 }, { body: 'dwarf', head: 'dwarfhelm', hands: ['mace', 'shield'] });
u('bomber', 'Bombardier', 2, [160, 1, 7], [26, 27, 4], { splash: 50, boom: 40 }, { body: 'dwarf', head: 'dwarfgoggles', hands: ['cannon'], back: 'keg' });
u('smith', 'Runesmith', 2, [205, 2, 7], [25, 20, 1], { stun: 25, guard: 2 }, { body: 'dwarf', head: 'dwarfrune', hands: ['hammer'], back: 'cape' });
u('golem', 'Steam Golem', 3, [320, 5, 8], [25, 19, 1], { splash: 30 }, { body: 'automaton', hands: ['fist', 'fist'], back: 'reactor', size: 1.25 });

faction = 'elves';
u('scout', 'Elf Scout', 1, [135, 0, 3], [8, 6, 1], { dodge: 12, crit: 20 }, { body: 'runner', head: 'elfhood', hands: ['dagger', 'dagger'] });
u('archer', 'Glade Archer', 1, [112, 0, 4], [14, 12, 5], { dodge: 8 }, { body: 'elf', head: 'elf', hands: ['longbow'], back: 'quiver' });
u('warden', 'Glade Warden', 1, [165, 1, 5], [17, 13, 2], { dodge: 10 }, { body: 'elf', head: 'elfhelm', hands: ['spear'] });
u('dancer', 'Blade Dancer', 2, [165, 0, 3], [14, 7, 1], { dodge: 22 }, { body: 'elf', head: 'elfcrest', hands: ['rapier', 'rapier'] });
u('moonmage', 'Moon Mage', 2, [120, 0, 5], [17, 17, 4], { chain: 2 }, { body: 'priest', head: 'elfcirclet', hands: ['staff'], back: 'cape' });
u('oak', 'Old Oak', 3, [335, 2, 9], [27, 21, 1], { regen: 9, thorns: 10, taunt: 1 }, { body: 'treant', hands: ['branch', 'branch'], size: 1.4 });

faction = 'wild';
u('wolf', 'Wolfkin', 1, [155, 0, 3], [10, 8, 1], { charge: 60 }, { body: 'beast', head: 'wolf', hands: ['claw', 'claw'] });
u('boar', 'Boarkin', 1, [190, 1, 4], [17, 15, 1], { charge: 100 }, { body: 'beast', head: 'boar', hands: ['axe'] });
u('raven', 'Ravenkin', 1, [120, 0, 4], [11, 10, 3], { crit: 20 }, { body: 'feathered', head: 'raven', hands: ['knives'], back: 'wings' });
u('bear', 'Bearkin', 2, [265, 1, 6], [24, 17, 1], { cleave: 40, regen: 4 }, { body: 'beastbig', head: 'bear', hands: ['claw', 'claw'], size: 1.2 });
u('shaman', 'Stag Shaman', 2, [145, 0, 5], [11, 14, 3], { heal: 14, cheer: 14 }, { body: 'beast', head: 'stag', hands: ['staff'] });
u('minotaur', 'Minotaur', 3, [290, 1, 4], [32, 18, 1], { charge: 100, trophy: 20 }, { body: 'beastbig', head: 'bull', hands: ['greataxe'], size: 1.35 });

faction = 'drakes';
u('spitter', 'Ash Spitter', 1, [128, 0, 5], [11, 15, 4], { burn: 5 }, { body: 'drake', head: 'drakefrill', hands: ['wand'] });
u('scaleguard', 'Scaleguard', 1, [205, 3, 6], [11, 13, 1], { scorch: 3, taunt: 1 }, { body: 'drake', head: 'drake', hands: ['sword', 'shield'] });
u('lancer', 'Drake Lancer', 1, [165, 1, 4], [18, 14, 2], { charge: 40 }, { body: 'drake', head: 'drakehelm', hands: ['spear'] });
u('flamepriest', 'Flame Priest', 2, [130, 0, 5], [21, 21, 4], { splash: 50, burn: 4 }, { body: 'drakerobe', head: 'drakehorn', hands: ['staff'] });
u('raider', 'Wing Raider', 2, [175, 1, 4], [19, 13, 1], { leap: 1, burn: 4 }, { body: 'drake', head: 'drakehorn', hands: ['axe', 'axe'], back: 'batwings' });
u('dragon', 'Young Dragon', 3, [280, 2, 5], [25, 20, 2], { splash: 60, burn: 8 }, { body: 'dragon', hands: [], size: 1.4 });

faction = 'orcs';
u('grunt', 'Orc Grunt', 1, [195, 0, 5], [17, 14, 1], { rage: 35 }, { body: 'orc', head: 'orc', hands: ['axe'] });
u('thrower', 'Axe Thrower', 1, [140, 0, 5], [17, 15, 3], { rage: 35 }, { body: 'orc', head: 'orcband', hands: ['throwaxe', 'throwaxe'] });
u('brute', 'Orc Brute', 1, [245, 0, 7], [22, 21, 1], { stun: 15 }, { body: 'orcbig', head: 'orcjaw', hands: ['bigclub'], size: 1.12 });
u('berserker', 'Berserker', 2, [180, 0, 4], [12, 7, 1], { rage: 60 }, { body: 'orc', head: 'orcmohawk', hands: ['axe', 'axe'] });
u('drummer', 'War Drummer', 2, [200, 0, 5], [12, 13, 1], { cheer: 17 }, { body: 'orc', head: 'orcskull', hands: ['club', 'club'], back: 'drum' });
u('warboss', 'Warboss', 3, [295, 2, 5], [29, 18, 1], { cleave: 45, trophy: 15 }, { body: 'orcbig', head: 'orcboss', hands: ['greataxe'], back: 'spikes', size: 1.35 });

faction = 'undead';
u('skeleton', 'Skeleton', 1, [135, 1, 5], [14, 11, 1], { revive: 35 }, { body: 'skeleton', head: 'bones', hands: ['sword', 'buckler'] });
u('bonearcher', 'Bone Archer', 1, [120, 0, 5], [18, 14, 5], { revive: 25 }, { body: 'skeleton', head: 'boneshood', hands: ['longbow'] });
u('ghoul', 'Ghoul', 1, [165, 0, 4], [9, 8, 1], { poison: 1, leech: 20 }, { body: 'ghoul', head: 'ghoul', hands: ['claw', 'claw'] });
u('wraith', 'Wraith', 2, [140, 0, 4], [20, 12, 1], { leap: 1, dodge: 25 }, { body: 'wraith', head: 'hood', hands: ['scythe'] });
u('necromancer', 'Necromancer', 2, [130, 0, 5], [14, 15, 4], { raise: 1 }, { body: 'priest', head: 'bonescrown', hands: ['skullstaff'], back: 'cape' });
u('bonegiant', 'Bone Giant', 3, [330, 1, 7], [29, 19, 1], { spawn: 2, cleave: 40 }, { body: 'bonegiant', head: 'boneshorn', hands: ['greatsword'], size: 1.45 });

faction = 'fiends';
u('cultist', 'Cultist', 1, [155, 0, 5], [13, 11, 1], { leech: 25 }, { body: 'priest', head: 'hood', hands: ['dagger'] });
u('imp', 'Imp', 1, [115, 0, 3], [11, 11, 4], { dodge: 15, burn: 2 }, { body: 'imp', head: 'imp', hands: ['fireball'], back: 'batwings', size: .85 });
u('hound', 'Horned Hound', 1, [165, 0, 3], [11, 8, 1], { crit: 20 }, { body: 'hound', hands: [], size: 1 });
u('bloodmage', 'Blood Mage', 2, [135, 0, 5], [19, 16, 4], { chain: 1, leech: 40 }, { body: 'priest', head: 'fiendcowl', hands: ['skullstaff'], back: 'cape' });
u('tormentor', 'Tormentor', 2, [220, 1, 5], [17, 13, 2], { chill: 25, stun: 10 }, { body: 'fiend', head: 'fiend', hands: ['whip'] });
u('archfiend', 'Archfiend', 3, [280, 1, 5], [29, 17, 1], { leech: 30, scorch: 7 }, { body: 'fiendbig', head: 'fiendlord', hands: ['greatsword'], back: 'batwings', size: 1.35 });

// Not drafted: what the Necromancer and the Bone Giant call up in a fight
LIST.push({ id: 'bonesling', name: 'Risen Bones', faction: 'undead', rarity: 1, token: 1, hp: 75, armor: 0, step: 5, dmg: 9, cd: 12, range: 1, fx: {}, look: { body: 'skeleton', head: 'bones', hands: ['club'], size: .8 } });

export const UNITS = Object.fromEntries(LIST.map(x => [x.id, x]));
export const ALL_UNITS = LIST.filter(x => !x.token);
export const membersOf = f => ALL_UNITS.filter(x => x.faction === f);
export const sideOf = id => FACTIONS[UNITS[id].faction].side;
