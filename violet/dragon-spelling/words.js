// Everything a grown-up might want to change lives here: places, words, stories.
//
// Each word is [word, sentence with ___ where the word goes, hint].
// Each story is three lines that get typed out exactly, capitals and all.

const PLACES = [
  {
    id: 'harbor',
    name: 'Foghorn Harbor',
    pattern: 'Vowel teams',
    lesson: 'Two vowels can work as a team to make one sound, like the ai in rain.',
    cat: { name: 'Thistle', look: 'tabby' },
    words: [
      ['sail', 'The ship raised a torn red ___.', 'The long a sound is spelled with the team ai.'],
      ['float', 'Driftwood will ___ on top of the water.', 'The long o sound is spelled with the team oa.'],
      ['beach', 'We found dragon tracks on the ___.', 'The long e sound is spelled with the team ea.'],
      ['coast', 'The ship sailed along the rocky ___.', 'The long o sound is spelled with the team oa.'],
      ['street', 'A black cat ran across the empty ___.', 'The long e sound is spelled with a double e.'],
      ['snail', 'A ___ carries its house on its back.', 'The long a sound is spelled with the team ai.'],
      ['toast', 'I like butter and honey on my ___.', 'The long o sound is spelled with the team oa.'],
      ['dream', 'Last night I had a ___ about flying.', 'The long e sound is spelled with the team ea.'],
      ['paint', 'He used red ___ to mark the trail.', 'The long a sound is spelled with the team ai.'],
      ['queen', 'The ___ wore a crown of silver thorns.', 'It starts with qu and has a double e.']
    ],
    story: [
      'Thistle hid in a wrecked boat.',
      'The fog was thick and gray.',
      'Then a dragon lit the way.'
    ]
  },
  {
    id: 'cave',
    name: 'Echo Cave',
    pattern: 'Silent letters',
    lesson: 'Some letters are in the word but make no sound, like the k in knot.',
    cat: { name: 'Moth', look: 'gray' },
    words: [
      ['knee', 'She got down on one ___ to look at the tracks.', 'There is a silent k at the start.'],
      ['knock', 'I heard a loud ___ at the door.', 'There is a silent k at the start, and it ends with ck.'],
      ['wrong', 'We took a ___ turn and got lost.', 'There is a silent w at the start.'],
      ['write', 'I will ___ a letter to my grandma.', 'There is a silent w at the start and a silent e at the end.'],
      ['climb', 'Young cats learn to ___ tall trees.', 'There is a silent b at the end.'],
      ['thumb', 'Your ___ is your shortest finger.', 'There is a silent b at the end.'],
      ['knight', 'The ___ rode a horse and wore armor.', 'There is a silent k at the start, and a silent gh in the middle.'],
      ['lamb', 'A baby sheep is called a ___.', 'There is a silent b at the end.'],
      ['wrist', 'She wore a silver band on her ___.', 'There is a silent w at the start.'],
      ['comb', 'Use a ___ to get the burrs out of its fur.', 'There is a silent b at the end.']
    ],
    story: [
      'Moth heard a growl in the dark.',
      'It was only the wind!',
      'She crept back to the light.'
    ]
  },
  {
    id: 'meadow',
    name: 'Windmill Meadow',
    pattern: 'Word endings',
    lesson: 'Adding an ending can change a word. Hop becomes hopping, and hope becomes hoping.',
    cat: { name: 'Juniper', look: 'calico' },
    words: [
      ['hopping', 'The rabbit went ___ through the tall grass.', 'Start with hop. Double the p, then add ing.'],
      ['hoping', 'I am ___ the storm will pass tonight.', 'Start with hope. Drop the e, then add ing.'],
      ['making', 'The owl is ___ a nest in the old tower.', 'Start with make. Drop the e, then add ing.'],
      ['running', 'The wolves are ___ through the snow.', 'Start with run. Double the n, then add ing.'],
      ['stories', 'The old cat tells ___ about the first dragons.', 'Start with story. Change the y to i, then add es.'],
      ['babies', 'The ___ are asleep in their cribs.', 'Start with baby. Change the y to i, then add es.'],
      ['cried', 'The lost kitten ___ for its mother.', 'Start with cry. Change the y to i, then add ed.'],
      ['smiled', 'She ___ when she saw the first star.', 'Start with smile. It already has an e, so just add d.'],
      ['planned', 'They ___ a way to cross the river.', 'Start with plan. Double the n, then add ed.'],
      ['carries', 'The hawk ___ sticks to its nest.', 'Start with carry. Change the y to i, then add es.']
    ],
    story: [
      'Juniper raced a hawk all day.',
      'She ran until the sun went down.',
      'Now the stars will lead her home.'
    ]
  },
  {
    id: 'bridges',
    name: 'Twin Bridges',
    pattern: 'Sound-alikes',
    lesson: 'Some words sound the same but mean different things. Read the sentence to know which one fits.',
    cat: { name: 'Magpie', look: 'tuxedo' },
    words: [
      ['their', 'The twins lost ___ way in the fog.', 'This one means it belongs to them. It has the word the in it.'],
      ['there', 'Look over ___ by the tall pine.', 'This one is a place. It has the word here inside it.'],
      ['two', 'The dragon has ___ wings.', 'This one is the number. It has a silent w.'],
      ['too', 'If you go to the cave, I will go ___.', 'This one means also. It has an extra o.'],
      ['hear', 'Can you ___ the wolves howling?', 'You do this with your ear, and ear is inside the word.'],
      ['here', 'Come over ___ and sit by the fire.', 'This one is a place. It looks like there without the t.'],
      ['right', 'Is the trail on the left or on the ___?', 'This one is the opposite of left. It has a silent gh.'],
      ['knew', 'She ___ every path in the forest.', 'This one goes with know, so it has a silent k.'],
      ['wear', 'You should ___ a cloak when it is cold.', 'You do this with clothes. It ends with ear.'],
      ['where', 'Do you know ___ the dragon sleeps?', 'This one asks about a place. It has the word here inside it.']
    ],
    story: [
      'Magpie stood where two trails met.',
      'Should he go left or right?',
      'He sat and listened to the wind.'
    ]
  },
  {
    id: 'tower',
    name: 'Leaning Tower',
    pattern: 'Beginnings and endings',
    lesson: 'A small part like un, re, ful or less can change what a whole word means.',
    cat: { name: 'Willow', look: 'siamese' },
    words: [
      ['unhappy', 'The dragon was ___ when her treasure was gone.', 'Un means not. Then spell happy.'],
      ['unlock', 'Use this key to ___ the iron gate.', 'Un can mean undo. Then spell lock.'],
      ['rebuild', 'The tower fell, so we had to ___ it.', 'Re means again. Then spell build, which has a u and an i.'],
      ['return', 'The birds ___ to the valley each spring.', 'Re can mean back. Then spell turn.'],
      ['careful', 'Be ___ on the icy steps.', 'Spell care, then add ful with just one l.'],
      ['helpful', 'The map was very ___ when we were lost.', 'Spell help, then add ful with just one l.'],
      ['fearless', 'The ___ kitten walked right up to the wolf.', 'Spell fear, then add less.'],
      ['quickly', 'The deer ran ___ into the trees.', 'Spell quick, then add ly.'],
      ['slowly', 'The turtle walked ___ across the road.', 'Spell slow, then add ly.'],
      ['preview', 'We watched a short ___ of the movie.', 'Pre means before. Then spell view.']
    ],
    story: [
      'Willow climbed up, up, up.',
      'The old steps fell away behind her.',
      'Luckily, dragons have wings!'
    ]
  },
  {
    id: 'mountain',
    name: 'Stormcrest',
    pattern: 'Tricky words',
    lesson: 'These words do not follow the rules. You learn them by heart.',
    cat: { name: 'Raven', look: 'black' },
    words: [
      ['because', 'We hid in the cave ___ of the storm.', 'Say it in three bits: be, ca, use.'],
      ['friend', 'A true ___ stays when things get hard.', 'It has the word end at the end, with an i before the e.'],
      ['enough', 'Do we have ___ food for the whole trip?', 'The f sound at the end is spelled gh.'],
      ['thought', 'I ___ I saw a shooting star.', 'The middle is spelled ough.'],
      ['beautiful', 'The sunset was red and gold and ___.', 'It starts with b, e, a, u. It ends with ful.'],
      ['favorite', 'Purple is my ___ color.', 'Say it in three bits: fav, or, ite.'],
      ['people', 'Many ___ came to see the dragon.', 'There is a sneaky o after the first e.'],
      ['caught', 'The cat ___ the feather in midair.', 'The middle is spelled augh.'],
      ['laugh', 'That joke makes me ___ every time.', 'The f sound at the end is spelled gh.'],
      ['different', 'No two snowflakes match. Each one is ___.', 'Say all three parts: dif, fer, ent.']
    ],
    story: [
      'Raven met the storm at the top.',
      'He only wanted to hear a story.',
      'So we told him one by the fire.'
    ]
  }
];
