// What the animals of the valley can do, and the names and words that go with them.
// Speeds in meters per second. hp: how much it takes to bring one down. meat: how much there is to eat. sight: how far it notices you.
export const YOU = {
  wolf: { name: 'Wolf', young: 'pup', youngs: 'pups', group: 'pack', call: 'Howl', foot: 'paw', size: 1, r: .45, walk: 2.0, trot: 5.6, run: 12.6, wind: 1.25, bite: 9, sneak: 1, sneakBite: 2.2, team: 1.35, reach: 2.0, cam: 5.2, up: 1.25, say: 'Runs for a very long time without tiring. Strongest when the whole pack hunts together.', o: { tail: 'dog' } },
  wildcat: { name: 'Wildcat', young: 'kitten', youngs: 'kittens', group: 'clan', call: 'Yowl', foot: 'paw', size: .78, r: .35, walk: 1.7, trot: 4.8, run: 12.9, wind: .85, bite: 6.5, sneak: .55, sneakBite: 4.5, team: 1.15, reach: 1.9, cam: 4.2, up: 1.0, say: 'Small, silent and quick. Creeps close through the grass, then pounces.', o: { tail: 'cat', supple: .30, stripe: 52 } },
  greatcat: { name: 'Great cat', young: 'cub', youngs: 'cubs', group: 'pride', call: 'Roar', foot: 'paw', size: 1.32, r: .5, walk: 2.0, trot: 5.4, run: 14.6, wind: .72, bite: 12, sneak: .72, sneakBite: 3.4, team: 1.1, reach: 2.4, cam: 6.0, up: 1.35, say: 'The strongest bite in the valley and the fastest dash, but it tires soon.', o: { tail: 'cat', supple: .30, stripe: 34 } },
  dragon: { name: 'Dragon', young: 'hatchling', youngs: 'hatchlings', group: 'flight', call: 'Roar', foot: 'claw', size: 1.12, r: .8, walk: 2.2, trot: 5.6, run: 11.2, wind: 1.0, bite: 14, sneak: 1.25, sneakBite: 1.8, team: 1.1, reach: 3.4, cam: 9.5, up: 2.3, fly: 21, say: 'Flies over the whole valley and breathes fire. Too large to hide well.', o: { tail: 'dragon', neck: 1, supple: .12, still: false } },
};
// How hard hunting is (Settings). flee: speed of the prey, see: how well it notices you, wind: how long it can run, dodge: how sharply it turns,
// leap: how far a bite springs at prey, wide: how well you must aim, bite: strength, kick: what a kick costs, grip: how fast you slip, warn: seconds to jump off, tire: how fast running tires you
export const HUNT = {
  easy: { flee: .72, see: .5, wind: .4, dodge: .35, leap: 4.6, wide: 2.0, bite: 1.7, kick: .4, grip: .45, warn: 1.5, tire: .6 },
  middle: { flee: .86, see: .75, wind: .65, dodge: .65, leap: 3, wide: 1.6, bite: 1.3, kick: .7, grip: .7, warn: 1.1, tire: .8 },
  wild: { flee: 1, see: 1, wind: 1, dodge: 1, leap: 0, wide: 1.25, bite: 1, kick: 1, grip: 1, warn: .85, tire: 1 },
};
// home: which kind of land it likes. many: how many live together
export const WILD = {
  hare: { name: 'Hare', kind: 'hare', size: .42, r: .15, walk: 1.2, run: 12.0, wind: 7, hp: 5, meat: 22, sight: 20, many: [1, 3], home: 'grass', xp: 8, o: { hop: true, still: false } },
  doe: { name: 'Deer', kind: 'doe', size: .74, r: .4, walk: 1.5, run: 12.8, wind: 11, hp: 34, meat: 70, sight: 40, many: [2, 4], home: 'edge', xp: 22, kick: 4 },
  stag: { name: 'Stag', kind: 'stag', size: .82, r: .45, walk: 1.5, run: 12.6, wind: 12, hp: 48, meat: 90, sight: 40, many: [1, 1], home: 'edge', xp: 28, kick: 7 },
  calf: { name: 'Elk calf', kind: 'doe', coats: 'calf', size: .60, r: .35, walk: 1.5, run: 10.4, wind: 8, hp: 20, meat: 50, sight: 36, xp: 16, kick: 2, home: 'grass' },
  cow: { name: 'Elk', kind: 'cow', size: 1, r: .6, walk: 1.6, run: 12.0, wind: 14, hp: 78, meat: 170, sight: 46, many: [3, 6], home: 'grass', xp: 45, kick: 10 },
  elk: { name: 'Bull elk', kind: 'elk', size: 1.12, r: .65, walk: 1.6, run: 11.8, wind: 14, hp: 110, meat: 220, sight: 42, xp: 60, kick: 14, home: 'grass' },
  goat: { name: 'Mountain goat', kind: 'goat', size: .80, r: .4, walk: 1.4, run: 9.8, wind: 12, hp: 42, meat: 80, sight: 44, many: [2, 4], home: 'rock', xp: 30, kick: 9 },
  bison: { name: 'Bison', kind: 'bison', size: 1.35, r: .95, walk: 1.3, run: 10.2, wind: 20, hp: 210, meat: 380, sight: 30, many: [3, 5], home: 'grass', xp: 120, kick: 20, brave: true },
  // these would rather take your food than be food
  fox: { name: 'Fox', kind: 'fox', size: .62, r: .3, walk: 1.6, run: 11.5, hp: 22, sight: 30, foe: 1, nerve: 24, bite: 3, xp: 10, o: { tail: 'dog' } },
  coyote: { name: 'Coyote', kind: 'coyote', size: .82, r: .35, walk: 1.8, run: 11.8, hp: 34, sight: 34, foe: 1, nerve: 42, bite: 5, xp: 16, o: { tail: 'dog' } },
  bear: { name: 'Bear', kind: 'bear', size: 1.25, r: .8, walk: 1.6, run: 9.6, hp: 190, sight: 30, foe: 1, nerve: 130, bite: 14, xp: 60, o: { stiff: true } },
};
export const PREY = Object.keys(WILD).filter(k => !WILD[k].foe);

export const NAMES = ['Ash', 'Bramble', 'Juniper', 'Flint', 'Willow', 'Ember', 'Rook', 'Hazel', 'Storm', 'Wren', 'Cinder', 'Aspen', 'Thistle', 'Frost', 'Raven', 'Clover', 'Onyx', 'Rowan', 'Sage', 'Talon', 'Ivy', 'Slate', 'Marigold', 'Echo', 'Birch', 'Nettle', 'Comet', 'Maple', 'Shadow', 'Dune', 'Fable', 'Heron', 'Indigo', 'Larkspur', 'Moss', 'Nightshade', 'Opal', 'Pine', 'Quill', 'Rain', 'Sparrow', 'Tempest', 'Umber', 'Violet', 'Whisper', 'Yarrow', 'Zephyr', 'Acorn', 'Briar', 'Cricket', 'Dusk', 'Fern', 'Gale', 'Hollow', 'Lichen', 'Nimbus', 'Pebble', 'Reed', 'Saffron', 'Tundra'];
// Names that are earned on the day somebody is grown up, by what they learned best
export const EARNED = { hunt: ['Swiftstrike', 'Longchase', 'Silentstep', 'Keenfang'], guard: ['Stoneheart', 'Stormguard', 'Ironclaw', 'Neverfall'], scout: ['Farseer', 'Windrunner', 'Pathfinder', 'Starwatcher'] };
export const RIVALS = { wolf: ['the Hollowfang Pack', 'the Redwater Pack', 'the Stormridge Pack'], wildcat: ['Hollowfang Clan', 'Redwater Clan', 'Stormridge Clan'], greatcat: ['the Hollowfang Pride', 'the Redwater Pride', 'the Stormridge Pride'], dragon: ['the Hollowfang Flight', 'the Redwater Flight', 'the Stormridge Flight'] };
export const RIVAL_COLORS = ['#b5533c', '#4c7fa8', '#8a63a8'], RIVAL_HOME = [[-480, -230], [520, 330], [430, -470]];
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'], SEASON_DAYS = 4;

// ---------- Loners: each one can become a friend, and one of them your mate ----------
// likes: what makes them trust you. wish: what they ask for before they stay. {me} is you, {they} is the loner
export const LONERS = [
  { id: 'shy', at: [-255, -120], mood: 'Shy', likes: ['sit', 'nuzzle'], hates: ['growl', 'bow'], wish: { do: 'food', n: 1 }, gift: 'sneak', hello: 'keeps one eye on you and one eye on the trees.', warm: 'has stopped backing away.', ask: 'I have not eaten since the last moon. Hunting alone is hard when every sound makes you jump. Could you bring me something?', done: 'You came back. Nobody ever came back before.', perk: 'Quiet steps: prey notices your group later.' },
  { id: 'bold', at: [345, 330], mood: 'Bold', likes: ['growl', 'race'], hates: ['sit'], wish: { do: 'chase', n: 1 }, gift: 'strong', hello: 'looks you up and down, and grins with all teeth.', warm: 'nods at you like an equal.', ask: 'Words are easy. Show me courage. Chase off a bear, a coyote or a rival while I watch, and I am yours to command.', done: 'Ha! Did you see it run? We would make a fine pair.', perk: 'Fierce: your group bites harder.' },
  { id: 'playful', at: [120, -330], mood: 'Playful', likes: ['bow', 'race'], hates: ['growl'], wish: { do: 'place', id: 'grandmother' }, gift: 'joy', hello: 'jumps out of the grass and almost lands on you.', warm: 'cannot stop wagging around you.', ask: 'I dare you to visit the Grandmother Tree with me! They say she drops a leaf for every wish. I have about forty wishes.', done: 'One leaf! That means one wish comes true. I am not telling you which.', perk: 'Good company: young ones learn faster.' },
  { id: 'wise', at: [-60, 545], mood: 'Wise', likes: ['howl', 'sit'], hates: ['race'], wish: { do: 'night', id: 'stones' }, gift: 'heal', hello: 'was already looking at you before you arrived.', warm: 'moves over to make room beside them.', ask: 'Meet the night with me at the Moonstones. After dark, when they glow. There is a song I have never sung for anyone.', done: 'Now the stones know both our voices.', perk: 'Healer: everybody gets well faster.' },
  { id: 'proud', at: [520, -260], mood: 'Proud', likes: ['howl', 'nuzzle'], hates: ['bow'], wish: { do: 'big', n: 1 }, gift: 'keen', hello: 'pretends not to have noticed you at all.', warm: 'lets you walk on the sunny side.', ask: 'I do not follow just anybody. Bring down an elk, a bison or a stag with me beside you. Then we shall see.', done: 'Hm. Not bad. Not bad at all.', perk: 'Keen eyes: scents reach farther.' },
  { id: 'gentle', at: [-430, 200], mood: 'Gentle', likes: ['nuzzle', 'howl'], hates: ['growl', 'race'], wish: { do: 'place', id: 'springs' }, gift: 'warm', hello: 'smiles as if you were an old friend.', warm: 'hums quietly while you are near.', ask: 'My old bones are not old at all, but they do love warm water. Would you walk with me to the Steaming Pools?', done: 'Warm feet, good company. What else is there?', perk: 'Big heart: the den\'s food lasts longer.' },
];
export const GREETINGS = {
  sit: { name: 'Sit quietly', icon: 'sit', pose: 'sit', good: 'You sit down and look the other way. Slowly, {they} comes closer.', bad: '{they} yawns. This is not very exciting.' },
  nuzzle: { name: 'Touch noses', icon: 'nose', pose: 'nuzzle', good: 'Your noses meet. {they} breathes in your scent and remembers it.', bad: '{they} leans back. Too close, too soon.' },
  bow: { name: 'Play bow', icon: 'play', pose: 'bow', good: 'You bow, tail high. {they} bounces from side to side. Game on!', bad: '{they} stares at your silly pose and says nothing.' },
  race: { name: 'Race', icon: 'run', pose: 'happy', good: 'You tear through the grass side by side. {they} wins by a whisker, or so they say.', bad: '{they} does not feel like running, and stays where they are.' },
  howl: { name: 'Sing together', icon: 'howl', pose: 'howl', good: 'You lift your voices. The valley sings back, and {they} shivers with joy.', bad: '{they} flattens both ears. Maybe not so loud.' },
  growl: { name: 'Show strength', icon: 'growl', pose: 'growl', good: 'You show your teeth, just for fun. {they} laughs and does it better.', bad: '{they} jumps back. That was frightening!' },
};
