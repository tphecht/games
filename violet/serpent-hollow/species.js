// The snakes: what they are, what they need, which genes they carry, and what there is to know about them.
// real: true means everything written about it is true in our world. real: false is made up, and the game always shows it
// in purple, in another font and with a star. Keep the two apart: true facts never go to a made-up snake, or the other way round.
//
// A gene (locus) has one or more alleles, numbered from 1; 0 is the ordinary one. kind says how an allele works:
//   rec  recessive: shows only with two copies         dom  dominant: one copy is enough, two look the same
//   inc  incomplete dominant: one copy shows a little, two copies show a lot (that form has the name in `two`)
// Genotypes are saved as digits in the order of `genes`, so only add genes and alleles at the END.
export const PARTS = { G: 'ground color', B: 'blotches' };

export const SPECIES = {
  corn: {
    name: 'Corn snake', latin: 'Pantherophis guttatus', real: true, eggs: true, home: 'Southeastern United States', level: 1, price: 40,
    len: 1.2, r: .0205, girth: 1, grown: 'wide', pupil: 'round', food: 'mouse', heat: [85, 88], damp: [40, 60], likes: ['climb', 'hide'], hatch: [80, 84], litter: 'She lays 12 to 24 eggs.',
    genes: [
      { id: 'amel', name: 'Amelanistic', kind: 'rec', does: 'No black pigment at all. Reds and oranges glow, and the eyes are pink.' },
      { id: 'anery', name: 'Anerythristic', kind: 'rec', does: 'No red pigment. The snake is gray, black and silver.' },
      { id: 'hypo', name: 'Hypomelanistic', kind: 'rec', does: 'Less black pigment than usual, so the colors look softer and brighter.' },
      { id: 'caramel', name: 'Caramel', kind: 'rec', does: 'Yellow and brown take the place of red.' },
      { id: 'lavender', name: 'Lavender', kind: 'rec', does: 'A soft gray-purple body with dark ruby eyes.' },
      { id: 'diffused', name: 'Diffused', kind: 'rec', does: 'The pattern melts into the background and the belly is plain.' },
      { id: 'pattern', alleles: [{ id: 'motley', name: 'Motley', kind: 'rec', does: 'The blotches join up and leave a row of round spots along the back.' }, { id: 'stripe', name: 'Stripe', kind: 'rec', does: 'The blotches turn into long lines from neck to tail.' }], note: 'Motley and Stripe are two versions of the same gene.' },
      { id: 'tessera', name: 'Tessera', kind: 'dom', does: 'A thin line down the back, and sides like tiny mosaic tiles.' },
    ],
    named: { 'amel+anery': 'Snow', 'anery+hypo': 'Ghost', 'amel+caramel': 'Butter', 'amel+lavender': 'Opal', 'caramel+hypo': 'Amber', 'amel+diffused': 'Fire', 'anery+diffused': 'Granite', 'diffused+lavender': 'Plasma', 'diffused': 'Bloodred', 'amel': 'Amel', 'anery': 'Anery', 'hypo': 'Hypo' }, wild: 'Classic',
    facts: [
      'Farmers found this snake near stores of corn, where it hunted the mice and rats that came to eat the grain. That may be how it got its name.',
      'The belly is checkered black and white. Some people think it looks like Indian corn.',
      'It has no venom. It squeezes its prey with strong coils.',
      'A nervous corn snake shakes the tip of its tail very fast. In dry leaves that sounds a lot like a rattlesnake.',
      'A baby cuts its way out of the egg with a tiny egg tooth, which falls off soon after.',
      'Corn snakes are good climbers. In the wild they go up trees and into barns.',
      'The oldest one in human care lived for 32 years and 3 months.',
      'In a study in 1999, corn snakes learned the way to a hidden exit and remembered it.',
    ],
  },
  ball: {
    name: 'Ball python', latin: 'Python regius', real: true, eggs: true, home: 'West and Central Africa', level: 2, price: 70,
    len: 1.05, r: .037, girth: 2, grown: 'wide', pupil: 'slit', food: 'rat', heat: [88, 92], damp: [50, 70], likes: ['hide'], hatch: [88, 90], litter: 'She lays 3 to 11 big eggs.',
    genes: [
      { id: 'albino', name: 'Albino', kind: 'rec', does: 'No dark pigment. Bright yellow on white, with pink eyes.' },
      { id: 'axanthic', name: 'Axanthic', kind: 'rec', does: 'Hardly any yellow. The snake is black, gray and silver.' },
      { id: 'clown', name: 'Clown', kind: 'rec', does: 'A dark line runs down the back, the sides are gold, and the face has its own marks.' },
      { id: 'pied', name: 'Piebald', kind: 'rec', does: 'Whole stretches of the body are pure white, as if the pattern was never painted in.' },
      { id: 'pastel', name: 'Pastel', kind: 'inc', two: 'Super Pastel', does: 'Brighter yellow and softer black. Two copies make it paler still.' },
      { id: 'blue', two: 'Blue-Eyed Leucistic', alleles: [{ id: 'mojave', name: 'Mojave', kind: 'inc', does: 'Lighter, with a stronger pattern. With two copies the snake is white with blue eyes.' }, { id: 'lesser', name: 'Lesser', kind: 'inc', does: 'A soft caramel and cream pattern. With two copies the snake is white with blue eyes.' }], note: 'Mojave and Lesser are versions of the same gene. One of each also makes a white snake with blue eyes.' },
      { id: 'pinstripe', name: 'Pinstripe', kind: 'dom', does: 'Thin dark lines on gold, like marks from a pen.' },
      { id: 'banana', name: 'Banana', kind: 'inc', two: 'Super Banana', does: 'Banana yellow and tan with lavender, and small dark freckles that come with age.' },
    ],
    named: { 'albino+axanthic': 'Snow', 'pastel+pinstripe': 'Lemon Blast', 'mojave+pastel': 'Pastave', 'mojave+pinstripe': 'Jigsaw', 'lesser+pinstripe': 'Kingpin', 'banana+pied': 'Banana Pied' }, wild: 'Classic',
    facts: [
      'When it is scared it rolls into a tight ball with its head hidden in the middle. That is where the name comes from.',
      'It is also called the royal python. Regius, its Latin name, means royal.',
      'The mother coils around her eggs and guards them until they hatch.',
      'The eggs hatch after about 55 to 60 days.',
      'Most ball pythons live 15 to 30 years with good care. The oldest on record was 62.',
      'Small pits along its lips can feel the warmth of an animal in the dark.',
      'Pythons still have traces of back legs: two tiny claws near the tail, called spurs.',
      'A gene called Spider makes a pretty pattern but also makes the head wobble. Many keepers choose not to breed it, and Serpent Hollow does not either.',
    ],
  },
  hognose: {
    name: 'Western hognose', latin: 'Heterodon nasicus', real: true, eggs: true, home: 'The prairies of North America', level: 3, price: 80,
    len: .62, r: .0215, girth: 1, grown: 'small', pupil: 'round', food: 'mouse', heat: [90, 95], damp: [30, 50], likes: ['dig', 'hide'], hatch: [80, 84], litter: 'She lays 4 to 23 eggs.', snout: 1,
    genes: [
      { id: 'albino', name: 'Albino', kind: 'rec', does: 'No dark pigment. Orange and red on cream, with red eyes.' },
      { id: 'axanthic', name: 'Axanthic', kind: 'rec', does: 'No yellow or red to speak of. Gray and black.' },
      { id: 'lavender', name: 'Lavender', kind: 'rec', does: 'Soft gray-purple and pink, with dark ruby eyes.' },
      { id: 'conda', name: 'Anaconda', kind: 'inc', two: 'Superconda', does: 'Fewer, rounder spots. With two copies the back has no spots at all.' },
      { id: 'arctic', name: 'Arctic', kind: 'inc', two: 'Super Arctic', does: 'Strong contrast. With two copies the body is pale with dark spots.' },
    ],
    named: { 'albino+axanthic': 'Snow' }, wild: 'Classic',
    facts: [
      'The turned-up snout works like a little shovel for digging in sandy ground.',
      'When it is frightened it flattens its neck, hisses and pretends to strike, usually with its mouth closed.',
      'If that does not work, it rolls over and plays dead, with its tongue hanging out.',
      'It is awake during the day, unlike many other snakes.',
      'Its spit has a mild venom that helps it eat toads. It is usually not dangerous to people, but a long bite can swell.',
      'In a study, hognose snakes spent about two thirds of their time on the side with deep digging ground, a bigger water dish and things to explore.',
      'Females grow much bigger than males.',
      'Nasicus comes from the Latin word for nose.',
    ],
  },
  king: {
    name: 'California kingsnake', latin: 'Lampropeltis californiae', real: true, eggs: true, home: 'The western United States and Mexico', level: 4, price: 80,
    len: 1.05, r: .0215, girth: 1, grown: 'wide', pupil: 'round', food: 'mouse', heat: [85, 88], damp: [35, 60], likes: ['hide'], hatch: [80, 84], litter: 'She lays 5 to 12 eggs.',
    genes: [
      { id: 'striped', name: 'Striped', kind: 'dom', does: 'One long pale line down the back instead of rings.' },
      { id: 'albino', name: 'Albino', kind: 'rec', does: 'No dark pigment. White or pale yellow with peach, and pink eyes.' },
      { id: 'lavender', name: 'Lavender Albino', kind: 'rec', does: 'The dark parts turn a soft purple.' },
      { id: 'hypo', name: 'Hypo', kind: 'rec', does: 'Less dark pigment. Black turns to milk chocolate.' },
    ],
    named: {}, wild: 'Ringed',
    facts: [
      'It is called king because it eats other snakes, even rattlesnakes.',
      'Rattlesnake venom hardly harms it.',
      'Kingsnakes live alone. Two in one cage is not safe, because one may eat the other.',
      'Rings and stripes can come from one clutch of eggs. A scientist showed in 1981 that the striped pattern is dominant over the ringed one.',
      'When it is upset it curls up, hides its head and shakes its tail.',
      'A usual clutch is 5 to 12 eggs.',
      'Most grow to about 3 feet long.',
    ],
  },
  rainbow: {
    name: 'Brazilian rainbow boa', latin: 'Epicrates cenchria', real: true, eggs: false, home: 'The Amazon', level: 5, price: 120,
    len: 1.4, r: .029, girth: 2, grown: 'tall', pupil: 'slit', food: 'rat', heat: [86, 90], damp: [75, 100], likes: ['climb', 'hide', 'wet'], litter: 'She gives birth to 12 to 25 babies.', shine: 1,
    genes: [], wild: 'Classic', line: ['Deep Red', 'Big Moon', 'Bold'],
    facts: [
      'Its scales have tiny ridges that split light like a prism. That is why rainbows slide over its skin.',
      'It does not lay eggs. The babies are born live after about five months.',
      'It comes from wet forests, so the air in its home must be very damp.',
      'The rings on its back look like orange moons.',
      'It is active at night, both on the ground and in the trees.',
      'With good care it can live 20 to 30 years.',
      'It hunts by waiting quietly, then wraps its coils around its prey.',
    ],
  },
  garter: {
    name: 'Common garter snake', latin: 'Thamnophis sirtalis', real: true, eggs: false, home: 'Most of North America', level: 6, price: 60,
    len: .78, r: .0145, girth: 0, grown: 'small', pupil: 'round', food: 'fish', heat: [83, 87], damp: [35, 60], likes: ['friends', 'hide', 'wet'], litter: 'Most mothers have 10 to 40 babies.',
    genes: [
      { id: 'black', name: 'Melanistic', kind: 'rec', does: 'Almost completely black.' },
      { id: 'albino', name: 'Albino', kind: 'rec', does: 'No dark pigment. Cream, yellow and peach, with pink eyes.' },
      { id: 'anery', name: 'Anerythristic', kind: 'rec', does: 'No red or yellow. Blue-gray and white.' },
    ],
    named: { 'albino+anery': 'Snow' }, wild: 'Classic',
    facts: [
      'You might meet this one in your own yard. It lives in most of North America.',
      'Garter snakes like company. In studies they chose to rest with other garter snakes, and some had favorite friends.',
      'At Narcisse in Canada, tens of thousands wake up in the same dens every spring.',
      'The babies are born live. More than 80 in one litter has been reported.',
      'It eats earthworms, frogs, slugs and small fish.',
      'It can eat newts and toads that would poison most other animals.',
      'Near Lake Erie there are many black garter snakes. Scientists showed that this color is recessive.',
      'In winter, garter snakes gather underground to stay out of the frost.',
    ],
  },
  tree: {
    name: 'Green tree python', latin: 'Morelia viridis', real: true, eggs: true, home: 'New Guinea and the tip of Australia', level: 8, price: 200,
    len: 1.25, r: .027, girth: 2, grown: 'tall', pupil: 'slit', food: 'mouse', heat: [86, 90], damp: [60, 80], likes: ['perch', 'wet'], hatch: [86, 88], litter: 'She lays 6 to 32 eggs.',
    genes: [], wild: 'Classic', line: ['High Blue', 'High Yellow', 'Snowflake'],
    facts: [
      'The babies are not green. They hatch bright yellow or brick red, and one clutch can have both.',
      'They turn green when they are about six months to a year old. For some it takes only days, for others months.',
      'It rests on a branch with its coils draped over both sides and its head in the middle.',
      'Young ones wiggle the tip of the tail like a worm to bring small animals close.',
      'The mother wraps herself around her eggs and shivers to keep them warm.',
      'It hardly ever comes down to the ground, so it needs height and branches more than floor.',
      'Never pull one off its branch. Its back is easily hurt, so keepers move the branch too.',
    ],
  },
  boa: {
    name: 'Boa constrictor', latin: 'Boa constrictor', real: true, eggs: false, home: 'Central and South America', level: 10, price: 220,
    len: 1.75, r: .042, girth: 3, grown: 'grand', pupil: 'slit', food: 'rat', heat: [88, 92], damp: [55, 75], likes: ['climb', 'hide'], litter: 'She gives birth to about 25 babies.',
    genes: [
      { id: 'albino', name: 'Albino', kind: 'rec', does: 'No dark pigment. Peach, orange and white, with pink eyes.' },
      { id: 'anery', name: 'Anerythristic', kind: 'rec', does: 'No red. Silver, gray and black.' },
      { id: 'hypo', name: 'Hypo', kind: 'inc', two: 'Super Hypo', does: 'Less dark pigment and a cleaner tail. Two copies are stronger.' },
      { id: 'jungle', name: 'Jungle', kind: 'inc', two: 'Super Jungle', does: 'A wild, flowing pattern that never repeats.' },
    ],
    named: { 'albino+anery': 'Snow', 'albino+hypo': 'Sunglow', 'anery+hypo': 'Ghost', 'albino+anery+hypo': 'Moonglow' }, wild: 'Classic',
    facts: [
      'Boa constrictor is both its English name and its Latin name. Not many animals can say that.',
      'Its squeeze stops the blood of its prey from flowing. People used to think it stopped the breathing.',
      'The babies are born live, about 25 at a time, and look after themselves from the first day.',
      'Females are usually bigger than males, often 7 to 10 feet long.',
      'The oldest boa on record, Popeye of the Philadelphia Zoo, lived past 40.',
      'It feels warmth with its lips, even though it has no pits you can see.',
      'A snake this big is a promise for 20 to 30 years. Good keepers think about that before they bring one home.',
    ],
  },
  star: {
    name: 'Moonborn serpent', latin: 'Serpens lunaris', real: false, eggs: true, home: 'The garden behind the Moon Door', level: 5, price: 0,
    len: 1.4, r: .032, girth: 2, grown: 'moon', pupil: 'slit', food: 'berry', heat: [80, 90], damp: [40, 80], likes: ['glow', 'hide'], hatch: [82, 88], litter: 'She lays as many eggs as there are clouds that night.',
    genes: [
      { id: 'kin', kin: true, alleles: [
        { id: 'ember', name: 'Ember', kind: 'kin', does: 'Fire sleeps under dark scales and shows through the cracks.' }, { id: 'tide', name: 'Tide', kind: 'kin', does: 'Sea-blue, with fins like silk and light that moves like water.' },
        { id: 'thorn', name: 'Thorn', kind: 'kin', does: 'Leaves and small flowers grow along its back.' }, { id: 'sky', name: 'Sky', kind: 'kin', does: 'The colors of a sunrise, with soft feathers down its spine.' }, { id: 'glass', name: 'Glass', kind: 'kin', does: 'A body like the night sky, with crystals along the back.' } ], note: 'Every Moonborn has two kin. Two of the same make a pure serpent. Two different ones melt into something new.' },
      { id: 'wings', name: 'Winglets', kind: 'inc', two: 'Great Wings', does: 'One copy grows small wings. Two copies grow great ones.' },
      { id: 'horns', name: 'Horned', kind: 'rec', does: 'A crown of curved horns.' },
      { id: 'starry', name: 'Starry', kind: 'rec', does: 'Points of light are scattered over the body.' },
      { id: 'glow', name: 'Glowing', kind: 'inc', two: 'Blazing', does: 'The markings give light. Two copies light up the whole cage.' },
      { id: 'pearl', name: 'Pearl', kind: 'rec', does: 'The body turns pale and shimmers like the inside of a shell.' },
    ],
    named: {}, wild: 'Classic',
    facts: [
      'The first Moonborn was hatched from a stone that a girl had kept warm in her pocket all winter.',
      'They eat moonberries, which taste of nothing at all in daylight.',
      'If you hum to one, it hums back a little lower.',
      'A Moonborn sheds its skin only under stars. The old skin turns to silver dust by morning.',
      'Great Wings can lift a serpent, but only as high as it can remember.',
      'Two Moonborn who meet touch foreheads. Nobody knows what they tell each other.',
      'Their genes follow the same rules as those of real snakes. Great-aunt Sabine was very proud of finding that out.',
    ],
  },
};
// Names of the kinds that come from two kin
export const KIN = ['ember', 'tide', 'thorn', 'sky', 'glass'];
export const MIXES = { 'ember+tide': 'Stormsteam', 'ember+thorn': 'Autumnfire', 'ember+sky': 'Phoenix', 'ember+glass': 'Meteor', 'thorn+tide': 'Lagoon', 'sky+tide': 'Rainsong', 'glass+tide': 'Deepstar', 'sky+thorn': 'Blossomwind', 'glass+thorn': 'Moonflower', 'glass+sky': 'Aurora' };
export const ORDER = ['corn', 'ball', 'hognose', 'king', 'rainbow', 'garter', 'tree', 'boa', 'star'];

// Things that are true for all snakes, or about how looks are passed on
export const TRUTHS = [
  { id: 'genes', name: 'What is a gene?', text: ['A gene is a small instruction inside a living thing, like a line in a recipe. Color and pattern come from genes.', 'Every snake gets two copies of each gene: one from the mother and one from the father.', 'Which of the two copies a parent hands on is pure chance, like flipping a coin.'] },
  { id: 'rec', name: 'Recessive: the hidden kind', text: ['A recessive gene shows only when a snake has two copies.', 'A snake with one copy looks ordinary, but it carries the gene and can pass it on. Breeders say it is het for that gene.', 'That is how two ordinary snakes can have an albino baby.'] },
  { id: 'dom', name: 'Dominant and halfway', text: ['A dominant gene shows with only one copy.', 'Some genes are in between. One copy changes the snake a little and two copies change it a lot. That is called incomplete dominant.', 'Breeders call the form with two copies a super.'] },
  { id: 'pigment', name: 'Where color comes from', text: ['Snakes have black and brown pigment, called melanin, and red and yellow pigments too.', 'Take one of them away and the others show. A corn snake without black is orange and white. One without red is gray.', 'Take away both, and you get a snake that is almost white. Breeders call it a snow.'] },
  { id: 'line', name: 'Many small genes', text: ['Not everything comes from one gene. How bright a color is, or how big a pattern, often comes from many small genes together.', 'If you choose the brightest parents again and again, the babies slowly get brighter. That is called line breeding.', 'Breeders also bring in unrelated snakes now and then, to keep their animals healthy.'] },
  { id: 'eggs', name: 'Eggs', text: ['Snake eggs are soft, like leather.', 'Do not turn a snake egg. The baby fastens itself to the inside of the shell, and turning can harm it. Keepers mark the top with a pencil.', 'Shine a light through an egg and you can see fine red lines if a baby is growing. This is called candling.', 'About 7 in 10 kinds of snakes lay eggs. The others give birth to live babies.'] },
  { id: 'shed', name: 'Shedding', text: ['A snake grows out of its skin and leaves it behind, often in one piece, from the lips to the tail.', 'A few days before, its eyes turn cloudy and blue. It cannot see well then, so it is best left alone.', 'If the air is too dry, the old skin can get stuck. Damp moss helps.', 'A laboratory can test a piece of shed skin and tell which color genes a snake carries.'] },
  { id: 'warm', name: 'Warm side, cool side', text: ['Snakes do not make much heat of their own. They warm up and cool down by moving.', 'So a good home has a warm side and a cool side, and a place to hide on both.'] },
  { id: 'signs', name: 'Reading a snake', text: ['Slow movement and an easy flicking tongue mean the snake is calm and curious.', 'A neck pulled back like the letter S means: give me room.', 'Hissing, a shaking tail or a tightly curled body also mean it wants to be left alone.', 'Wait a day or two after a meal before you pick a snake up.'] },
  { id: 'smell', name: 'The forked tongue', text: ['A snake smells with its tongue. The tips pick up tiny bits from the air and bring them to the roof of the mouth.', 'Because the tongue has two tips, it can tell from which side a smell comes.'] },
  { id: 'food', name: 'Dinner', text: ['All snakes are meat eaters. They swallow their food whole.', 'A meal should be no wider than the widest part of the snake.', 'Good keepers feed thawed food, not live animals. It is kinder, and safer for the snake.', 'Most grown snakes eat only once every week or two.'] },
];

export const FOODS = {
  small: { name: 'Small mice', icon: 'mouse', price: 1, kind: 'mouse', size: 0 }, mouse: { name: 'Mice', icon: 'mouse', price: 2, kind: 'mouse', size: 1 }, rat: { name: 'Rats', icon: 'rat', price: 4, kind: 'mouse', size: 2 },
  fish: { name: 'Fish and worms', icon: 'fish', price: 2, kind: 'fish', size: 0 }, berry: { name: 'Moonberries', icon: 'berry', price: 3, kind: 'berry', size: 0, myth: true },
};
// Which food is right for a snake, by its kind and its age
export const foodFor = (sp, stage) => { const f = SPECIES[sp].food; if (f === 'fish' || f === 'berry') return f; if (stage < 1) return 'small'; if (f === 'mouse') return stage < 2 && SPECIES[sp].girth < 2 ? 'small' : 'mouse'; return stage < 2 ? 'mouse' : 'rat'; };

export const SNAKE_NAMES = ['Juniper', 'Copper', 'Ziggy', 'Marlow', 'Saffron', 'Pretzel', 'Nettle', 'Onyx', 'Noodle', 'Sable', 'Clover', 'Mango', 'Thistle', 'Ribbon', 'Ember', 'Fern', 'Maple', 'Slate', 'Biscuit', 'Opal', 'Bandit', 'Willow', 'Topaz', 'Pickle', 'Raven', 'Tansy', 'Cinder', 'Hazel', 'Domino', 'Poppy', 'Quill', 'Storm', 'Velvet', 'Acorn', 'Comet', 'Moss', 'Pepper', 'Indigo', 'Sorrel', 'Truffle', 'Wren', 'Zephyr', 'Amber', 'Bramble', 'Dusk', 'Echo', 'Figment', 'Ginger', 'Harlow', 'Ivy', 'Jasper', 'Kestrel', 'Lark', 'Mocha', 'Nimbus', 'Olive', 'Pip', 'Rune', 'Sage', 'Tumble', 'Umber', 'Vesper', 'Waffle', 'Yarrow'];
