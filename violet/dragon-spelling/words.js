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
    cat: { name: 'Pickle', look: 'tabby' },
    words: [
      ['sail', 'The boat has a big red ___.', 'The long a sound is spelled with the team ai.'],
      ['float', 'Corks ___ on top of the water.', 'The long o sound is spelled with the team oa.'],
      ['beach', 'We found six shells on the ___.', 'The long e sound is spelled with the team ea.'],
      ['coast', 'The ship sailed along the rocky ___.', 'The long o sound is spelled with the team oa.'],
      ['street', 'Look both ways before you cross the ___.', 'The long e sound is spelled with a double e.'],
      ['snail', 'A ___ carries its house on its back.', 'The long a sound is spelled with the team ai.'],
      ['toast', 'I like butter and jam on my ___.', 'The long o sound is spelled with the team oa.'],
      ['dream', 'Last night I had a ___ about flying.', 'The long e sound is spelled with the team ea.'],
      ['paint', 'Let us ___ the fence bright yellow.', 'The long a sound is spelled with the team ai.'],
      ['queen', 'The ___ wore a crown made of seashells.', 'It starts with qu and has a double e.']
    ],
    story: [
      'Pickle hid in a fishing boat.',
      'The fog was thick and gray.',
      'Then a small dragon lit the way.'
    ]
  },
  {
    id: 'cave',
    name: 'Knocking Cave',
    pattern: 'Silent letters',
    lesson: 'Some letters are in the word but make no sound, like the k in knot.',
    cat: { name: 'Moth', look: 'gray' },
    words: [
      ['knee', 'I bumped my ___ on the table.', 'There is a silent k at the start.'],
      ['knock', 'Please ___ before you open the door.', 'There is a silent k at the start, and it ends with ck.'],
      ['wrong', 'We took a ___ turn and got lost.', 'There is a silent w at the start.'],
      ['write', 'I will ___ a letter to my grandma.', 'There is a silent w at the start and a silent e at the end.'],
      ['climb', 'Cats love to ___ tall trees.', 'There is a silent b at the end.'],
      ['thumb', 'Your ___ is your shortest finger.', 'There is a silent b at the end.'],
      ['knight', 'The ___ rode a horse and wore armor.', 'There is a silent k at the start, and a silent gh in the middle.'],
      ['lamb', 'A baby sheep is called a ___.', 'There is a silent b at the end.'],
      ['wrist', 'She wears a watch on her ___.', 'There is a silent w at the start.'],
      ['comb', 'Use a ___ to get the knots out of your hair.', 'There is a silent b at the end.']
    ],
    story: [
      'Moth heard a knock in the dark.',
      'It was only her own tail!',
      'She laughed and followed the light.'
    ]
  },
  {
    id: 'meadow',
    name: 'Windmill Meadow',
    pattern: 'Word endings',
    lesson: 'Adding an ending can change a word. Hop becomes hopping, and hope becomes hoping.',
    cat: { name: 'Waffle', look: 'calico' },
    words: [
      ['hopping', 'The rabbit is ___ through the grass.', 'Start with hop. Double the p, then add ing.'],
      ['hoping', 'I am ___ it will snow tomorrow.', 'Start with hope. Drop the e, then add ing.'],
      ['making', 'Dad is ___ pancakes for breakfast.', 'Start with make. Drop the e, then add ing.'],
      ['running', 'The puppy keeps ___ in circles.', 'Start with run. Double the n, then add ing.'],
      ['stories', 'Grandpa tells the best ___ at bedtime.', 'Start with story. Change the y to i, then add es.'],
      ['babies', 'The ___ are asleep in their cribs.', 'Start with baby. Change the y to i, then add es.'],
      ['cried', 'The kitten ___ until it got some milk.', 'Start with cry. Change the y to i, then add ed.'],
      ['smiled', 'Everyone ___ for the picture.', 'Start with smile. It already has an e, so just add d.'],
      ['planned', 'We ___ a surprise party.', 'Start with plan. Double the n, then add ed.'],
      ['carries', 'She ___ her books in a backpack.', 'Start with carry. Change the y to i, then add es.']
    ],
    story: [
      'Waffle chased ten yellow bees.',
      'She ran until the sun went down.',
      'Now she needs a ride home.'
    ]
  },
  {
    id: 'bridges',
    name: 'Twin Bridges',
    pattern: 'Sound-alikes',
    lesson: 'Some words sound the same but mean different things. Read the sentence to know which one fits.',
    cat: { name: 'Domino', look: 'tuxedo' },
    words: [
      ['their', 'The twins lost ___ mittens.', 'This one means it belongs to them. It has the word the in it.'],
      ['there', 'Put the box over ___ by the door.', 'This one is a place. It has the word here inside it.'],
      ['two', 'A bicycle has ___ wheels.', 'This one is the number. It has a silent w.'],
      ['too', 'Can I come ___?', 'This one means also. It has an extra o.'],
      ['hear', 'Can you ___ the birds singing?', 'You do this with your ear, and ear is inside the word.'],
      ['here', 'Come over ___ and sit by me.', 'This one is a place. It looks like there without the t.'],
      ['right', 'Raise your ___ hand.', 'This one is the opposite of left. It has a silent gh.'],
      ['knew', 'She ___ all the answers on the test.', 'This one goes with know, so it has a silent k.'],
      ['wear', 'You should ___ a coat when it is cold.', 'You do this with clothes. It ends with ear.'],
      ['where', 'Do you know ___ my other shoe is?', 'This one asks about a place. It has the word here inside it.']
    ],
    story: [
      'Domino could not pick a bridge.',
      'Should he go left or right?',
      'He sat and waited for a friend.'
    ]
  },
  {
    id: 'tower',
    name: 'Topsy Tower',
    pattern: 'Beginnings and endings',
    lesson: 'A small part like un, re, ful or less can change what a whole word means.',
    cat: { name: 'Noodle', look: 'siamese' },
    words: [
      ['unhappy', 'The baby was ___ when her balloon popped.', 'Un means not. Then spell happy.'],
      ['unlock', 'Use this key to ___ the gate.', 'Un can mean undo. Then spell lock.'],
      ['rebuild', 'The tower fell, so we had to ___ it.', 'Re means again. Then spell build, which has a u and an i.'],
      ['return', 'I need to ___ my library book.', 'Re can mean back. Then spell turn.'],
      ['careful', 'Be ___ on the icy steps.', 'Spell care, then add ful with just one l.'],
      ['helpful', 'It was ___ of you to set the table.', 'Spell help, then add ful with just one l.'],
      ['fearless', 'The ___ mouse walked right past the cat.', 'Spell fear, then add less.'],
      ['quickly', 'We ran ___ to catch the bus.', 'Spell quick, then add ly.'],
      ['slowly', 'The turtle walked ___ across the road.', 'Spell slow, then add ly.'],
      ['preview', 'We watched a short ___ of the movie.', 'Pre means before. Then spell view.']
    ],
    story: [
      'Noodle climbed up, up, up.',
      'Getting down was not so easy.',
      'Luckily, dragons have wings!'
    ]
  },
  {
    id: 'mountain',
    name: 'Storm Mountain',
    pattern: 'Tricky words',
    lesson: 'These words do not follow the rules. You learn them by heart.',
    cat: { name: 'Olive', look: 'black' },
    words: [
      ['because', 'I wore boots ___ it was raining.', 'Say it in three bits: be, ca, use.'],
      ['friend', 'My best ___ lives next door.', 'It has the word end at the end, with an i before the e.'],
      ['enough', 'Do we have ___ plates for everyone?', 'The f sound at the end is spelled gh.'],
      ['thought', 'I ___ I saw a shooting star.', 'The middle is spelled ough.'],
      ['beautiful', 'The sunset was pink and ___.', 'It starts with b, e, a, u. It ends with ful.'],
      ['favorite', 'Purple is my ___ color.', 'Say it in three bits: fav, or, ite.'],
      ['people', 'Many ___ came to the parade.', 'There is a sneaky o after the first e.'],
      ['caught', 'He ___ the ball with one hand.', 'The middle is spelled augh.'],
      ['laugh', 'That joke makes me ___ every time.', 'The f sound at the end is spelled gh.'],
      ['different', 'No two snowflakes match. Each one is ___.', 'Say all three parts: dif, fer, ent.']
    ],
    story: [
      'Olive met the storm at the top.',
      'He only wanted to hear a story.',
      'So we read him one, all together.'
    ]
  }
];
