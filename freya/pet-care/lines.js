// Everything Pet Palace can say, so each line can be recorded, and how to find the recording for a line.
// The wording comes from shared/pets/. A line that isn't here is read by the device's own voice instead.

const PetLines = (() => {
  const NAMES = ['Sparkle', 'Daisy', 'Twinkle', 'Cupcake', 'Buttons', 'Honey', 'Clover', 'Bubbles', 'Poppy', 'Marshmallow'];
  const TRICKS = ['spin', 'jump', 'roll over', 'wiggle', 'take a bow', 'backflip', 'dance'];
  const count = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const WANTED = count(2, 7);

  const file = text => text.toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  function all() {
    const narrator = [
      'Who is joining the family?', 'Who would you like to take care of?', 'Which one is yours?', 'Who do you want to look after?', 'Your family',
      'Tap a name to hear it. Then tap the house to take me home.',
      'Welcome to the shop! Tap something you like.',
      ...ITEMS.flatMap(it => [
        ...(it.cost ? [`The ${it.name.toLowerCase()} costs ${it.cost} coins.`, `Buy the ${it.name} for ${it.cost} coins?`, `Today's gift: ${it.name}!`] : []),
        ...(['head', 'neck', 'rug', 'corner'].includes(it.slot) ? [`${it.name} put away.`] : []),
        ...(['rug', 'corner', 'room'].includes(it.slot) ? [`${it.name} is in the room.`] : [])
      ]),
      ...count(1, 10).map(n => `You need ${n} more.`),
      'Good try!', 'Well done!', 'Perfect!', ...[2, 4, 6].map(n => `You earned ${n} coins.`),
      'All grown up now.', 'Not a baby any more.', 'There is room for a new pet.', 'It is in the shop, ready to use.', "Today's gift: 20 coins!",
      ...count(0, 12).map(String), ...count(1, 12).map(n => `That makes ${n}.`),
      'Tap the bowl to take some out.', 'Add a little more.', 'Yum! Just right.', 'Perfect! Munch, munch.', 'Exactly right!',
      'Rub every spot clean.', 'All clean! Now pop the bubbles before they float away.',
      'Tap to jump over the logs!', 'Watch the treat.', 'Where is it?', 'You found it!', 'Here it is!',
      'Turn over two cards.', 'Find the ones that match.', 'A match!',
      'Make the recipe.', 'Tap each food in order.', 'Look at the recipe again.',
      'Drag each one to the basket that matches.', 'Find the same picture.', 'All tidy!',
      'Join the stars.', 'Start at 1.', 'Find the next number.', 'Beautiful!', 'One more.',
      'Tap when the ball is inside the ring.', 'Great catch!', 'Got it!', 'Wow, what a catch!',
      'So close! It bounced away.', 'Oops, it rolled under the bed.', ...count(0, 4).map(n => `${n} of 4`),
      'Listen to the lullaby, then play it back.', 'Your turn. Play it back.', 'Not quite. Listen one more time.', 'Lovely!', 'Shhh.',
      'Copy the arrows.', 'Good! Now the next one.', 'It is working!', 'Nice!',
      ...NAMES.flatMap(n => [
        n, `${n} looks great!`, `${n} grew!`, `${n} is muddy!`, `${n} is getting sleepy.`, `${n} is asleep.`,
        ...WANTED.flatMap(w => [`${n} wants ${w}.`, ...Pets.map(k => `${n} wants ${w} ${k.food.many}.`)]),
        ...TRICKS.flatMap(t => [`${n} can ${t}!`, `Teach ${n} to ${t}.`])
      ])
    ];
    const pet = ["I'm hungry.", 'I need a bath.', "Let's play!", "I'm sleepy.", 'I love you!', 'This is the best day.', 'I feel great!',
      'You came back! I missed you.', ...NAMES.map(n => `Hi! I'm ${n}.`)];
    return [...narrator.map(t => ['narrator', t]), ...pet.map(t => ['pet', t])];
  }

  // The recordings that make up a line, longest first, or null if any part has none.
  let known;
  function find(text) {
    known = known || new Set(all().map(([, t]) => file(t)));
    const parts = text.trim().split(/(?<=[.!?])\s+/);
    const files = [];
    for (let i = 0; i < parts.length;) {
      let n = parts.length - i;
      while (n && !known.has(file(parts.slice(i, i + n).join(' ')))) n--;
      if (!n) return null;
      files.push(file(parts.slice(i, i + n).join(' ')));
      i += n;
    }
    return files;
  }
  return { NAMES, all, file, find };
})();
