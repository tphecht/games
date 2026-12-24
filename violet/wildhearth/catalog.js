// Everything that can stand in or around the house. Its looks are in things.js, what one does with it is in acts.js.
//
// w and d are its size in tiles. Its front looks toward +z. Slots are the places where somebody uses it:
//   { k: 'front', p: [x, z] } stands before it     { k: 'sit' | 'lie', p, y, f } is on it     { k: 'any' } next to it
// Saved games store places in this list, so only add at the end.
const PI = Math.PI;
const front = (w, d, ...xs) => (xs.length ? xs : [w / 2]).map(x => ({ k: 'front', p: [x, d + .38], f: PI }));
const seat = (x, z, y = .0, f = 0) => ({ k: 'sit', p: [x, z], y, f });
const bed = (x, z, y, f = 0) => ({ k: 'lie', p: [x, z], y, f });
const any = { k: 'any' };
const ends = w => [{ k: 'front', p: [-.4, .5], f: PI / 2 }, { k: 'front', p: [w + .4, .5], f: -PI / 2 }];
const T = (id, name, cat, price, w, d, o = {}) => ({ id, name, cat, price, w, d, slots: [], acts: [], nice: 1, ...o });

export const CATS = [
  { id: 'sit', name: 'Sit and sleep', icon: 'bed' }, { id: 'kitchen', name: 'Kitchen', icon: 'pot' }, { id: 'wash', name: 'Washroom', icon: 'bath' }, { id: 'fun', name: 'Fun and skills', icon: 'harp' },
  { id: 'pet', name: 'For creatures', icon: 'paw' }, { id: 'play', name: 'Creature play', icon: 'ball' }, { id: 'garden', name: 'Garden', icon: 'plant' }, { id: 'light', name: 'Light and warmth', icon: 'candle' }, { id: 'decor', name: 'Decoration', icon: 'banner' }, { id: 'far', name: 'From far lands', icon: 'compass' },
];
export const THINGS = [
  T('bed', 'Simple bed', 'sit', 120, 1, 2, { slots: [bed(.5, 1, .5)], acts: ['sleep', 'nap'], comfy: 1 }),
  T('grandbed', 'Carved bed', 'sit', 380, 2, 2, { slots: [bed(.52, 1, .56), bed(1.48, 1, .56)], acts: ['sleep', 'nap', 'pillow'], comfy: 2, nice: 4 }),
  T('hammock', 'Hammock', 'sit', 90, 2, 1, { slots: [{ k: 'lie', p: [1, .5], y: .62, f: PI / 2 }], acts: ['nap', 'daydream'], comfy: 1, nice: 2 }),
  T('chair', 'Wooden chair', 'sit', 25, 1, 1, { slots: [seat(.5, .52)], acts: ['sit'] }),
  T('armchair', 'Fireside chair', 'sit', 80, 1, 1, { slots: [seat(.5, .5, .02)], acts: ['sit', 'nap'], comfy: 1, nice: 2 }),
  T('sofa', 'Long couch', 'sit', 150, 2, 1, { slots: [seat(.55, .5, .02), seat(1.45, .5, .02)], acts: ['sit', 'nap'], comfy: 1, nice: 3 }),
  T('bench', 'Log bench', 'sit', 30, 2, 1, { slots: [seat(.5, .5, -.04), seat(1.5, .5, -.04)], acts: ['sit'] }),
  T('table', 'Long table', 'kitchen', 90, 2, 1, { surf: [[.5, .5], [1.5, .5]], sy: .78, nice: 2 }),
  T('smalltable', 'Side table', 'kitchen', 35, 1, 1, { surf: [[.5, .5]], sy: .62 }),
  T('stove', 'Hearth oven', 'kitchen', 160, 1, 1, { slots: front(1, 1), acts: ['cook'], surf: [[.5, .5]], sy: .96, light: ['#ff9a4a', .5, 2.2], nice: 2 }),
  T('counter', 'Counter', 'kitchen', 45, 1, 1, { surf: [[.5, .5]], sy: .93 }),
  T('sink', 'Stone sink', 'kitchen', 60, 1, 1, { slots: front(1, 1), acts: ['washup'] }),
  T('pantry', 'Pantry', 'kitchen', 130, 1, 1, { slots: front(1, 1), acts: ['snack', 'drink'], nice: 1 }),
  T('cauldron', 'Potion cauldron', 'kitchen', 240, 1, 1, { slots: [any], acts: ['brew'], light: ['#7dff9a', .6, 1.8], nice: 3 }),
  T('tub', 'Copper tub', 'wash', 170, 2, 1, { slots: [{ k: 'sit', p: [.62, .5], y: .12, f: PI / 2 }], acts: ['bathe'], nice: 3, pose: 'tub' }),
  T('basin', 'Washstand', 'wash', 50, 1, 1, { slots: front(1, 1), acts: ['washface', 'brushteeth'] }),
  T('privy', 'Privy', 'wash', 70, 1, 1, { slots: [seat(.5, .55, -.02)], acts: ['privy'], nice: 0 }),
  T('shelf', 'Bookshelf', 'fun', 110, 1, 1, { slots: front(1, 1), acts: ['read', 'study', 'readaloud'], nice: 3 }),
  T('easel', 'Easel', 'fun', 100, 1, 1, { slots: front(1, 1), acts: ['paint', 'paintpet'], nice: 2 }),
  T('harp', 'Harp', 'fun', 220, 1, 1, { slots: front(1, 1), acts: ['harp'], nice: 4 }),
  T('drum', 'Drums', 'fun', 90, 1, 1, { slots: front(1, 1), acts: ['drum'] }),
  T('chess', 'Chess table', 'fun', 120, 3, 1, { slots: [{ k: 'sit', p: [.5, .5], y: 0, f: PI / 2 }, { k: 'sit', p: [2.5, .5], y: 0, f: -PI / 2 }], acts: ['chess'], nice: 3 }),
  T('telescope', 'Telescope', 'fun', 200, 1, 1, { slots: front(1, 1), acts: ['stargaze'], nice: 4 }),
  T('musicbox', 'Music box', 'fun', 140, 1, 1, { slots: [any], acts: ['musicbox'], nice: 2 }),
  T('crystal', 'Crystal ball', 'fun', 180, 1, 1, { slots: front(1, 1), acts: ['fortune'], light: ['#a98aff', .9, 1.6], nice: 4 }),
  T('dummy', 'Training post', 'fun', 75, 1, 1, { slots: front(1, 1), acts: ['train'], nice: 1 }),
  T('target', 'Archery target', 'fun', 85, 1, 1, { slots: [{ k: 'front', p: [.5, 4.4], f: PI, far: 1 }], acts: ['archery'], nice: 1 }),
  T('bench2', 'Workbench', 'fun', 150, 2, 1, { slots: front(2, 1), acts: ['craft', 'crafttoy'], nice: 1 }),
  T('swing', 'Tree swing', 'fun', 110, 2, 1, { slots: [seat(1, .5, .03)], acts: ['swing'], nice: 3 }),
  T('campfire', 'Fire circle', 'fun', 60, 1, 1, { slots: [any], acts: ['roast', 'firestory'], light: ['#ff8a3a', .5, 4.5], fire: 1, nice: 3 }),
  T('bowl', 'Food bowl', 'pet', 20, 1, 1, { slots: [any], acts: ['fillbowl'], pet: ['eatbowl'], nice: 0 }),
  T('basket', 'Pet basket', 'pet', 35, 1, 1, { slots: [{ k: 'lie', p: [.5, .5], y: .1, f: 0 }], pet: ['petsleep'], comfy: 1 }),
  T('bignest', 'Great nest', 'pet', 160, 2, 2, { slots: [{ k: 'lie', p: [1, 1], y: .22, f: 0 }], pet: ['petsleep'], comfy: 2, nice: 3 }),
  T('hoard', 'Treasure hoard', 'pet', 420, 2, 2, { slots: [{ k: 'lie', p: [1, 1], y: .42, f: 0 }], pet: ['petsleep', 'hoard'], comfy: 3, nice: 7, light: ['#ffcf5a', .6, 1.6] }),
  T('eggnest', 'Egg nest', 'pet', 60, 1, 1, { slots: [any], acts: ['warmegg', 'singegg', 'turnegg', 'readegg'], pet: ['guardegg'], nice: 1 }),
  T('post', 'Scratching post', 'pet', 40, 1, 1, { slots: [{ k: 'front', p: [.5, 1.05], f: PI }], pet: ['scratch'] }),
  T('toybox', 'Toy chest', 'pet', 55, 1, 1, { slots: [any], pet: ['toy'], acts: ['playpets'] }),
  T('pettub', 'Beast bath', 'pet', 120, 2, 1, { slots: [{ k: 'lie', p: [1, .5], y: .16, f: PI / 2 }], pet: ['splash'], pose: 'swim' }),
  T('hoops', 'Sky hoops', 'pet', 130, 2, 1, { slots: [any], pet: ['hoops'], nice: 2 }),
  T('perch', 'Roosting perch', 'pet', 70, 1, 1, { slots: [{ k: 'lie', p: [.5, .5], y: 1.18, f: 0, fly: 1 }], pet: ['perch'], nice: 2 }),
  T('groomer', 'Grooming stand', 'pet', 90, 1, 1, { slots: [any], acts: ['groompet'], nice: 1 }),
  T('planter', 'Garden bed', 'garden', 30, 1, 1, { slots: [any], acts: ['plant', 'water', 'harvest', 'talkplant'], pet: ['nibble'], out: 1, green: 1 }),
  T('appletree', 'Apple tree', 'garden', 120, 1, 1, { slots: [any], acts: ['pickapple'], tall: 1, out: 1, nice: 3 }),
  T('pine', 'Pine tree', 'garden', 40, 1, 1, { tall: 1, out: 1, nice: 2 }),
  T('birch', 'Birch tree', 'garden', 45, 1, 1, { tall: 1, out: 1, nice: 2 }),
  T('pond', 'Pond', 'garden', 200, 3, 2, { slots: [any, any], acts: ['fish', 'wade', 'feedfish'], pet: ['splash'], out: 1, nice: 5 }),
  T('flowers', 'Wildflowers', 'garden', 15, 1, 1, { slots: [any], acts: ['smell', 'pickflowers'], pet: ['chasebugs'], flat: 1, out: 1, green: 1, nice: 2 }),
  T('rock', 'Mossy boulder', 'garden', 25, 1, 1, { slots: [{ k: 'sit', p: [.5, .55], y: .06, f: 0 }], acts: ['sitrock'], pet: ['sun'], out: 1, green: 1 }),
  T('birdbath', 'Birdbath', 'garden', 60, 1, 1, { slots: [any], pet: ['drinkbath'], acts: ['birdwatch'], out: 1, green: 1, nice: 2 }),
  T('hive', 'Beehive', 'garden', 90, 1, 1, { slots: [any], acts: ['honey'], out: 1, nice: 1 }),
  T('lamp', 'Lantern post', 'light', 40, 1, 1, { light: ['#ffc070', 1.9, 4], nice: 1 }),
  T('candles', 'Candle stand', 'light', 35, 1, 1, { light: ['#ffb860', 1.4, 3], nice: 2 }),
  T('fireplace', 'Stone hearth', 'light', 180, 2, 1, { slots: front(2, 1, .5, 1.5), acts: ['warm', 'toast'], pet: ['warmpet'], light: ['#ff8a3a', .6, 5], fire: 1, nice: 5, tallish: 1 }),
  T('glowshroom', 'Glowing mushrooms', 'light', 30, 1, 1, { light: ['#6affd0', .4, 2.2], nice: 2 }),
  T('crystals', 'Crystal cluster', 'light', 95, 1, 1, { light: ['#8fb0ff', .6, 2.6], nice: 4 }),
  T('rug', 'Woven rug', 'decor', 45, 2, 2, { flat: 1, nice: 3 }),
  T('hide', 'Round rug', 'decor', 40, 2, 2, { flat: 1, nice: 3 }),
  T('fern', 'Potted fern', 'decor', 20, 1, 1, { nice: 2 }),
  T('banner', 'Dragon banner', 'decor', 60, 1, 1, { nice: 3 }),
  T('armor', 'Suit of armor', 'decor', 160, 1, 1, { nice: 5 }),
  T('statue', 'Dragon statue', 'decor', 260, 1, 1, { slots: [any], acts: ['admire'], nice: 7 }),
  T('fountain', 'Fountain', 'decor', 320, 2, 2, { slots: [any, any], acts: ['wish', 'admire'], pet: ['drinkbath'], out: 1, nice: 8 }),
  T('tank', 'Fish tank', 'decor', 130, 1, 1, { slots: [any], acts: ['watchfish'], pet: ['watchfish'], light: ['#7fd8ff', .8, 1.6], nice: 4 }),
  T('globe', 'Star globe', 'decor', 110, 1, 1, { slots: [any], acts: ['admire'], nice: 4 }),
  T('chest', 'Treasure chest', 'decor', 75, 1, 1, { nice: 3 }),
  T('painting', 'Finished painting', 'decor', 0, 1, 1, { hidden: 1, nice: 4 }),
  T('arch', 'Moongate', 'decor', 0, 2, 1, { fixed: 1, slots: [{ k: 'front', p: [1, 1.38], f: PI }], acts: ['explore', 'borrow'], light: ['#9fb8ff', 1.2, 3], nice: 0 }),
  T('board', 'Haven board', 'decor', 0, 1, 1, { fixed: 1, slots: front(1, 1), acts: ['haven'], nice: 0 }),
  T('dresser', 'Wardrobe', 'sit', 90, 1, 1, { slots: front(1, 1), acts: ['dressup'], nice: 2 }),
  T('hedge', 'Hedge', 'garden', 12, 1, 1, { out: 1, green: 1 }),
  T('pumpkins', 'Pumpkin pile', 'garden', 25, 1, 1, { out: 1, green: 1, nice: 2 }),
  T('mirror', 'Tall mirror', 'decor', 70, 1, 1, { slots: front(1, 1), acts: ['mirror'], pet: ['mirrorpet'], nice: 3 }),
  T('dollhouse', 'Little castle', 'fun', 130, 1, 1, { slots: [any], acts: ['pretend'], nice: 3 }),
  T('kite', 'Kite stand', 'fun', 45, 1, 1, { slots: [any], acts: ['kite'], out: 1, nice: 1 }),
  T('stall', 'Stable stall', 'pet', 190, 2, 2, { slots: [{ k: 'lie', p: [1, 1], y: .08, f: 0 }], pet: ['petsleep'], comfy: 2, nice: 2 }),
  // Playthings for creatures
  T('hurdles', 'Jumping course', 'play', 110, 4, 1, { slots: ends(4), pet: ['jumpcourse'], nice: 2 }),
  T('tunnel', 'Crawling tunnel', 'play', 85, 3, 1, { slots: ends(3), pet: ['crawlthrough'], nice: 2 }),
  T('seesaw', 'See-saw', 'play', 120, 3, 1, { slots: [{ k: 'sit', p: [.36, .5], y: .1, f: PI / 2 }, { k: 'sit', p: [2.64, .5], y: .1, f: -PI / 2 }], acts: ['seesawp'], pet: ['seesaw'], nice: 2 }),
  T('tower', 'Climbing tower', 'play', 190, 2, 2, { slots: [any], pet: ['climbtower'], tall: 1, nice: 4 }),
  T('ballpit', 'Ball pit', 'play', 160, 2, 2, { slots: [{ k: 'lie', p: [.65, .75], y: .1, f: .6 }, { k: 'lie', p: [1.35, 1.25], y: .1, f: 3.6 }], pet: ['ballpit'], nice: 3 }),
  T('pool', 'Splash pool', 'play', 170, 3, 2, { slots: [{ k: 'lie', p: [1, 1], y: .16, f: PI / 2 }, { k: 'lie', p: [2, 1], y: .16, f: -PI / 2 }], pet: ['poolplay'], nice: 3 }),
  T('wheel', 'Running wheel', 'play', 140, 2, 1, { slots: [{ k: 'lie', p: [1, .5], y: .11, f: PI / 2 }], pet: ['runwheel'], nice: 2 }),
  T('trampoline', 'Trampoline', 'play', 180, 2, 2, { slots: [{ k: 'sit', p: [1, 1], y: .43, f: 0 }], acts: ['bouncep'], pet: ['bounce'], nice: 3 }),
  T('bubbler', 'Bubble machine', 'play', 95, 1, 1, { slots: [any, any, any], acts: ['bubblesp'], pet: ['popbubbles'], nice: 2 }),
  T('digpit', 'Digging pit', 'play', 75, 2, 2, { slots: [{ k: 'lie', p: [1, 1], y: .16, f: .4 }], pet: ['digpit'], nice: 1 }),
  T('hotspring', 'Hot spring', 'play', 320, 3, 2, { slots: [{ k: 'sit', p: [.95, 1], y: -.12, f: PI / 2 }, { k: 'sit', p: [2.05, 1], y: -.12, f: -PI / 2 }], acts: ['soakp'], pet: ['soak'], out: 1, nice: 7 }),
  T('sunrock', 'Basking rock', 'play', 90, 2, 2, { slots: [{ k: 'lie', p: [1, 1], y: .56, f: .3 }], pet: ['bask'], out: 1, nice: 2 }),
  T('puzzle', 'Treat puzzle', 'play', 60, 1, 1, { slots: [any], pet: ['treatpuzzle'], nice: 1 }),
  T('tugrope', 'Tug post', 'play', 45, 2, 1, { slots: [{ k: 'lie', p: [1.45, .5], y: 0, f: -PI / 2 }], pet: ['tugrope'], nice: 1 }),
  T('launcher', 'Ball cannon', 'play', 135, 1, 1, { slots: [any], pet: ['launch'], nice: 2 }),
  T('flametarget', 'Breath target', 'play', 150, 1, 1, { slots: [{ k: 'front', p: [.5, 3.3], f: PI, far: 1 }], pet: ['breathaim'], nice: 2 }),
  T('chimes', 'Paw chimes', 'play', 105, 2, 1, { slots: front(2, 1), pet: ['chimes'], nice: 3 }),
  T('dragoncave', 'Dragon cave', 'pet', 520, 3, 3, { slots: [{ k: 'lie', p: [1.5, 1.6], y: .1, f: 0 }], pet: ['petsleep', 'hoard'], comfy: 3, tall: 1, nice: 8, light: ['#ff9a4a', 1, 3] }),
  T('cushions', 'Cushion mountain', 'pet', 110, 2, 2, { slots: [{ k: 'lie', p: [1, 1], y: .46, f: .3 }], pet: ['petsleep', 'burrow'], comfy: 2, nice: 3 }),
  // What the hearts of the far lands give. They are in the shop once somebody has been there.
  T('lanterntree', 'Lantern tree', 'far', 300, 2, 2, { gift: 'wood', slots: [any, any], acts: ['admire'], pet: ['chasebugs'], tall: 1, light: ['#ffc880', 2, 6], nice: 9 }),
  T('icedragon', 'Dragon of ice', 'far', 300, 1, 1, { gift: 'peaks', slots: [any], acts: ['admire'], pet: ['mirrorpet'], tall: 1, light: ['#a8d8ff', 1.2, 3], nice: 9 }),
  T('shellbed', 'Shell bed', 'far', 300, 2, 2, { gift: 'coast', slots: [{ k: 'lie', p: [1, 1.05], y: .28, f: 0 }], pet: ['petsleep'], comfy: 3, nice: 7 }),
  T('brazier', 'Everburning bowl', 'far', 300, 1, 1, { gift: 'embers', slots: [any, any], acts: ['firestory', 'roast'], pet: ['warmpet'], light: ['#ff8a3a', .8, 5.5], fire: 1, nice: 8 }),
  T('cloudbed', 'Cloud bed', 'far', 300, 2, 2, { gift: 'isles', slots: [{ k: 'lie', p: [1, 1], y: .46, f: 0 }], acts: ['sleep', 'nap', 'daydream'], pet: ['petsleep'], comfy: 3, nice: 7 }),
  T('moonwell', 'Moon well', 'far', 300, 2, 2, { gift: 'moon', slots: [any, any], acts: ['wish', 'admire'], pet: ['moondrink'], tall: 1, light: ['#a8b8ff', .9, 5], nice: 10 }),
];
for (const t of THINGS) if (t.surf) t.acts = ['eat', ...t.acts];
export const BY = Object.fromEntries(THINGS.map((t, i) => [t.id, Object.assign(t, { i })]));

export const FLOORS = [
  { id: 'oak', name: 'Oak planks', c: '#a87a4c' }, { id: 'dark', name: 'Dark planks', c: '#6b4a35' }, { id: 'stone', name: 'Flagstone', c: '#8d918f' }, { id: 'tile', name: 'Blue tile', c: '#7fa5b5' },
  { id: 'moss', name: 'Moss', c: '#6f8a48' }, { id: 'check', name: 'Checkered', c: '#c9b89a' }, { id: 'night', name: 'Star tile', c: '#4a4a78' }, { id: 'red', name: 'Red brick', c: '#a05a42' },
];
export const WALLS = [
  { id: 'plaster', name: 'Cream plaster', c: '#e3d5b8' }, { id: 'timber', name: 'Timber', c: '#a5774c' }, { id: 'sage', name: 'Sage', c: '#9fb08c' }, { id: 'dusk', name: 'Dusk blue', c: '#7f93b5' },
  { id: 'rose', name: 'Rose', c: '#c99a94' }, { id: 'stone', name: 'Gray stone', c: '#a3a5a2' }, { id: 'plum', name: 'Plum', c: '#7d6488' }, { id: 'gold', name: 'Gold', c: '#d8b065' },
];

export const FOODS = { // what can be in the pantry
  carrot: { name: 'Carrots', icon: 'carrot', sell: 5, crop: 14, color: '#e0782a' }, berries: { name: 'Berries', icon: 'berries', sell: 6, crop: 16, color: '#b03a5a' }, pepper: { name: 'Fire peppers', icon: 'pepper', sell: 8, crop: 20, color: '#d0342a' },
  pumpkin: { name: 'Pumpkins', icon: 'pumpkin', sell: 14, crop: 34, color: '#d98a2a' }, herb: { name: 'Healing herbs', icon: 'herb', sell: 9, crop: 18, color: '#6aa04a' }, moonberry: { name: 'Moonberries', icon: 'moonberry', sell: 20, crop: 44, color: '#8f9cff' },
  apple: { name: 'Apples', icon: 'apple', sell: 4, color: '#c0392b' }, fish: { name: 'Fish', icon: 'fish', sell: 7, color: '#7fa8b8' }, honey: { name: 'Honey', icon: 'honey', sell: 10, color: '#e0a92a' }, gem: { name: 'Gems', icon: 'gem', sell: 40, color: '#7fd0f0' },
};
export const FOOD_IDS = Object.keys(FOODS);
export const CROPS = FOOD_IDS.filter(f => FOODS[f].crop);
export const RECIPES = [
  { name: 'Vegetable soup', lvl: 0, needs: {}, cost: 6, food: 45, c: '#c98a3a' }, { name: 'Pancakes', lvl: 0, needs: {}, cost: 8, food: 50, c: '#e0b060' }, { name: 'Berry porridge', lvl: 1, needs: { berries: 1 }, cost: 3, food: 58, joy: 1, c: '#b06a8a' },
  { name: 'Carrot stew', lvl: 2, needs: { carrot: 2 }, cost: 3, food: 66, joy: 1, c: '#d07a30' }, { name: 'Baked fish', lvl: 2, needs: { fish: 2 }, cost: 3, food: 70, joy: 1, c: '#9fb8b0' }, { name: 'Apple pie', lvl: 3, needs: { apple: 3 }, cost: 4, food: 60, joy: 2, c: '#c98a4a' },
  { name: 'Dragonfire chili', lvl: 4, needs: { pepper: 2, carrot: 1 }, cost: 4, food: 80, joy: 2, c: '#b8331f' }, { name: 'Pumpkin feast', lvl: 5, needs: { pumpkin: 1, herb: 1 }, cost: 6, food: 92, joy: 3, c: '#e08a2a' }, { name: 'Honey cake', lvl: 5, needs: { honey: 2 }, cost: 6, food: 60, joy: 3, c: '#e6b84a' },
  { name: 'Moonberry tart', lvl: 7, needs: { moonberry: 2, honey: 1 }, cost: 8, food: 85, joy: 4, c: '#7f86e0' },
];
export const POTIONS = [
  { id: 'mend', name: 'Mending potion', lvl: 0, needs: { herb: 2 }, about: 'Cures a creature that feels unwell.', c: '#7fd06a' },
  { id: 'grow', name: 'Growing potion', lvl: 2, needs: { moonberry: 1, apple: 1 }, about: 'A young creature grows a few days older.', c: '#b08aff' },
  { id: 'spark', name: 'Bright-eyes potion', lvl: 1, needs: { berries: 2 }, about: 'Fills up energy for a housemate or a creature.', c: '#ffd24a' },
  { id: 'coat', name: 'Color-change potion', lvl: 4, needs: { gem: 1, moonberry: 1 }, about: 'Gives a creature a different coat.', c: '#ff8ac0' },
];
