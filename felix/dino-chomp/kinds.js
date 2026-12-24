// Every kind of dinosaur: its name, its special power, and how to earn it.
// How each one looks is in dinos.js.

export const KINDS = {
  rex: {
    name: 'T. rex', power: 'Mega Roar', icon: 'roar', rest: 13,
    about: 'Smaller dinosaurs freeze. Bigger ones run away.',
    colors: ['forest', 'rust', 'shadow', 'ice'],
  },
  raptor: {
    name: 'Velociraptor', power: 'Pounce', icon: 'pounce', rest: 7,
    about: 'A giant leap. Nobody can bite you in the air.',
    colors: ['tiger', 'sky', 'jungle', 'shadow'],
  },
  trike: {
    name: 'Triceratops', power: 'Charge', icon: 'charge', rest: 10,
    about: 'Ram bigger dinosaurs and knock them silly.',
    colors: ['clay', 'sea', 'forest', 'plum'],
  },
  dilo: {
    name: 'Dilophosaurus', power: 'Goo Spit', icon: 'goo', rest: 8,
    about: 'Sticky goo slows down everyone it hits.',
    colors: ['neon', 'plum', 'tiger', 'ice'], need: { best: 12 },
  },
  ankylo: {
    name: 'Ankylosaurus', power: 'Super Armor', icon: 'armor', rest: 13,
    about: 'For 4 seconds, anyone who bites you gets dizzy.',
    colors: ['stone', 'rust', 'sea', 'forest'], need: { eaten: 50 },
  },
  stego: {
    name: 'Stegosaurus', power: 'Spike Swing', icon: 'swing', rest: 9,
    about: 'Spin your spiky tail and knock everyone back.',
    colors: ['leaf', 'sunset', 'sea', 'plum'], need: { best: 25 },
  },
  spino: {
    name: 'Spinosaurus', power: 'Mega Gulp', icon: 'gulp', rest: 10,
    about: 'Suck food into your mouth. Super fast in water, too.',
    colors: ['sea', 'rust', 'neon', 'shadow'], need: { best: 45 },
  },
  brachio: {
    name: 'Brachiosaurus', power: 'Earthquake', icon: 'quake', rest: 12,
    about: 'One stomp shakes everyone and knocks down trees.',
    colors: ['sky', 'leaf', 'clay', 'ice'], need: { eaten: 200 },
  },
  magma: {
    name: 'Magma Rex', power: 'Fire Breath', icon: 'fire', rest: 9,
    about: 'Cook dinosaurs into dinner from far away.',
    colors: ['lava', 'frost', 'toxic', 'gold'], need: { best: 100 },
  },
};
export const KIND_IDS = Object.keys(KINDS);

// How many dinosaurs of a kind roam the island, compared with the others.
export const WILD = { rex: 3, raptor: 5, trike: 4, dilo: 4, ankylo: 3, stego: 4, spino: 3, brachio: 2, magma: .15 };

export const TITLES = [[1, 'Hatchling'], [8, 'Nibbler'], [15, 'Hunter'], [25, 'Big Biter'], [45, 'Thunder Foot'], [70, 'Giant'], [100, 'Titan'], [150, 'Mega Beast'], [250, 'Legend']];
export const titleAt = n => TITLES.findLast(t => n >= t[0]);
export const nextTitle = n => TITLES.find(t => n < t[0]);

export const NAMES = `Chompers Biscuit Stompy Nibbles Pickles Tank Waffles Spike Rocky Bonkers Noodle Fang Crunch Turbo Pebble Meatball Zigzag Bruiser Mango Thunder
Snaggle Gizmo Taco Rumble Moose Pancake Blaze Goober Ziggy Boulder Jawsome Nacho Sprout Dozer Cheddar Scout Bandit Muffin Rex-a-lot Clawdia Tricky Steggy Burp
Captain-Bite Sir-Stomps Lady-Chomp Big-Al Toothy Wobbles Tater Dizzy Hiccup Smash Peanut Grumbles Doodle Bones Comet Slappy Pogo Snacks Kevin`.split(/\s+/).map(n => n.replace(/-/g, ' ').replace('Rex a lot', 'Rex-a-lot'));

export const unlocked = (id, save) => { const need = KINDS[id].need; return !need || (need.best ? save.best >= need.best : save.eaten >= need.eaten); };
