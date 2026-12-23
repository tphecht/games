// Violet's pets: names, looks, wording, and how hard each activity is. The game itself is in shared/pets/.

// Where a crown and a collar sit. A young one's head is bigger, so both move as it grows.
const catWear = (grow, down = 0) => {
  const s = 1.22 - grow * 0.22;
  return { head: [84 - 4 * s, 104 - 54 * s + down, 74 * s, 4], neck: [82, 122 + down, 76, -4] };
};
const dragonWear = grow => {
  const s = 1.3 - grow * 0.3;
  return { head: [214 + 14 * s, 92 - 47 * s, 66 * s, 6], neck: [205, 128, 58, -8] };
};
// The same two spots in the walking drawings, where the head is carried lower and further forward.
const catWalkWear = (grow, down = 0) => {
  const s = (1.22 - grow * 0.22) * 0.92;
  return { head: [60 - 4 * s, 124 - 54 * s + down, 74 * s, 4], neck: [66, 142 + down, 68, -14] };
};
const dragonWalkWear = grow => {
  const s = 1.3 - grow * 0.3;
  return { head: [252 + 14 * s, 110 - 47 * s, 66 * s, 6], neck: [236, 142, 58, -34] };
};
const catMud = [[62, 58], [36, 56], [70, 74], [32, 74], [58, 86], [40, 34], [50, 68]];

PetGame.start({
  section: 'violet',
  gameId: 'pet-care',
  // A name is one from each row, saved as two numbers. The first ones are only for pets named long ago.
  names: [
    ['Captain', 'Princess', 'Little', 'Lady', 'Doctor', 'Super', 'Sleepy', 'Lucky',
      'Ash', 'Thorn', 'Sable', 'Rune', 'Briar', 'Onyx', 'Wren', 'Flint', 'Juniper', 'Frost'],
    ['Noodle', 'Waffles', 'Shadow', 'Blaze', 'Button', 'Pumpkin', 'Star', 'Pickles', 'Storm', 'Cocoa',
      'the Swift', 'the Brave', 'the Silent', 'the Clever', 'of the Pines', 'of the Storm', 'of the Tides', 'of the Moon']
  ],
  namesFrom: [8, 10],
  kinds: [
    {
      id: 'dragon', name: 'Dragon', box: [340, 300], art: dragonArt, wear: dragonWear, walk: { art: dragonWalkArt, wear: dragonWalkWear },
      mud: [[42, 62], [58, 56], [34, 80], [50, 74], [63, 44], [64, 72], [72, 24]],
      looks: Object.fromEntries(Object.entries(DRAGONS).map(([id, d]) => [id, d.name])),
      food: { one: 'fire berry', many: 'fire berries', art: draw('0 0 60 60', '<circle cx="24" cy="36" r="14" fill="#d8452e"/><circle cx="39" cy="40" r="12" fill="#9c1f2a"/><circle cx="34" cy="25" r="11" fill="#ef7a3a"/><circle cx="20" cy="32" r="3.5" fill="#ffd0a0"/><circle cx="31" cy="21" r="3" fill="#ffe2b0"/>' + leaf(36, 18, 30, 0.6, '#6d8f45')) }
    },
    {
      id: 'cat', name: 'Forest cat', box: [240, 260], art: catArt, faces: 'left', wear: catWear, walk: { art: catWalkArt, wear: catWalkWear }, mud: catMud,
      looks: { black: 'Night black', gray: 'Smoke gray', tabby: 'Amber tabby', calico: 'Patchwork', tuxedo: 'Black and white', siamese: 'Dusky points' },
      food: { one: 'trout', many: 'trout', art: draw('0 0 60 60', '<path d="M4 32 C14 14 34 14 45 28 L57 17 L54 31 L58 45 L45 35 C34 48 14 48 4 32Z" fill="#7fa6ae"/><path d="M4 32 C16 38 32 38 45 32 L58 45 L45 35 C34 48 14 48 4 32Z" fill="#d8c9a4"/><circle cx="15" cy="28" r="2.6" fill="#14211f"/><g fill="#3f5f68"><circle cx="24" cy="24" r="1.8"/><circle cx="31" cy="26" r="1.8"/><circle cx="37" cy="29" r="1.6"/></g>') }
    },
    {
      id: 'catdragon', name: 'Winged cat', box: [290, 290], art: catDragonArt, faces: 'left', wear: grow => catWear(grow, 30), walk: { art: catDragonWalkArt, wear: grow => catWalkWear(grow, 30) },
      mud: [[50, 62], [30, 62], [56, 76], [27, 78], [48, 88], [33, 42], [41, 70]],
      looks: { moon: 'Moonlight', sunrise: 'Sunfire', sea: 'Sea storm' },
      food: { one: 'moon plum', many: 'moon plums', art: draw('0 0 60 60', '<circle cx="30" cy="36" r="19" fill="#6d5bb0"/><path d="M30 17 a19 19 0 0 1 0 38 a30 30 0 0 0 0 -38Z" fill="#3a2d72"/><circle cx="22" cy="30" r="5" fill="#b9b4e0"/><path d="M30 18 q0 -8 5 -13" stroke="#5a432b" stroke-width="4" fill="none"/>' + leaf(33, 12, 70, 0.6, '#86a857')) }
    },
    {
      id: 'cub', name: 'Wild cub', box: [240, 260], art: catArt, faces: 'left', wear: catWear, walk: { art: catWalkArt, wear: catWalkWear }, mud: catMud,
      looks: { snow: 'Snow leopard', tiger: 'Tiger', panther: 'Panther' },
      food: { one: 'drumstick', many: 'drumsticks', art: draw('0 0 60 60', '<path d="M34 34 L50 50" stroke="#efe2c2" stroke-width="7" stroke-linecap="round"/><circle cx="49" cy="54" r="5" fill="#efe2c2"/><circle cx="54" cy="48" r="5" fill="#efe2c2"/><path d="M8 26 C6 10 24 2 36 12 C46 22 44 36 34 40 C20 44 10 38 8 26Z" fill="#b8703a"/><path d="M36 12 C46 22 44 36 34 40 C26 42 18 41 13 36 C28 36 38 26 36 12Z" fill="#7a4020"/>') }
    }
  ],
  items: ITEMS,
  careLabels: { feed: 'Feed', wash: 'Groom', play: 'Pounce', bed: 'Rest', tricks: 'Train' },
  careIcons: {
    feed: '<g stroke="none"><path d="M6 30 H54 C54 44 44 52 30 52 C16 52 6 44 6 30Z" fill="#6b4a2c"/><path d="M30 30 H54 C54 44 44 52 30 52Z" fill="#432d1b"/><circle cx="20" cy="24" r="9" fill="#d8452e"/><circle cx="36" cy="22" r="10" fill="#9c1f2a"/><circle cx="28" cy="15" r="8" fill="#ef7a3a"/></g>',
    wash: '<g stroke="none"><path d="M30 4 C44 22 50 30 50 38 A20 19 0 0 1 10 38 C10 30 16 22 30 4Z" fill="#6fb0c0"/><path d="M30 4 C44 22 50 30 50 38 A20 19 0 0 1 30 57 C40 44 38 24 30 4Z" fill="#2f6f86"/></g>',
    play: '<g stroke="none"><path d="M10 6 C16 22 18 38 12 54 C24 40 26 22 10 6Z M26 4 C33 22 35 40 28 57 C42 40 42 20 26 4Z M42 6 C49 22 50 38 44 54 C57 40 57 22 42 6Z" fill="#c0562c"/></g>',
    bed: '<g stroke="none"><path d="M40 6 A26 26 0 1 0 55 42 A22 22 0 0 1 40 6Z" fill="#6f7fb5"/><path d="M48 14 l2.5 6 l6 2 l-6 2 l-2.5 6 l-2.5 -6 l-6 -2 l6 -2Z" fill="#d89a34"/></g>',
    tricks: '<g stroke="none"><path d="M30 3 L52 12 C52 34 44 49 30 57 C16 49 8 34 8 12Z" fill="#7d9a4e"/><path d="M30 3 L52 12 C52 34 44 49 30 57Z" fill="#4a6630"/><path d="M30 16 L34 27 L45 28 L36 35 L39 46 L30 40 L21 46 L24 35 L15 28 L26 27Z" fill="#f3e7cd"/></g>'
  },
  stageNames: ['young one', 'half grown', 'full grown'],
  shelfNames: ['To wear', 'For the den', 'New dens'],
  lines: {
    choose: 'Who will you raise?',
    food: "I'm hungry. Is there anything to eat?", clean: 'My coat is a mess.', fun: "I'm ready to hunt.", rest: 'It has been a long day.',
    happy: ['I would follow you anywhere.', 'The wind smells like adventure.', 'All is well.'],
    back: 'You came back. I kept watch.',
    fed: ['Exactly right.', 'A perfect meal.', 'Not one too many.'],
    muddy: 'NAME has been out in the mud. Rub every spot clean.',
    rinse: 'Now the river. Pop the bubbles before they drift away.',
    catch: 'Tap when the firefly is inside the ring.',
    catchButton: 'Pounce!',
    caught: ['Swift as the wind!', 'Got it!', 'A perfect pounce!'],
    missed: ['So close. It slipped away.', 'It darted off into the dark.'],
    leap: 'Logs are rolling down the hill! Tap to leap over them.',
    cups: 'Keep your eyes on the prize.', cupsAsk: 'Which one is it under?', cupsYes: 'Nothing gets past you.', cupsNo: 'It was here all along.',
    pairs: 'Turn over two cards at a time. Find every pair.', pairsYes: 'A pair!',
    recipeHide: 'An old forest recipe. Remember it, then make it in the same order.', recipeNo: 'Look once more.',
    sort: 'NAME has been running through the woods. Drag each thing to its basket.', sortNo: 'That belongs in another basket.', sortDone: 'Not a tangle left.',
    starsYes: 'A new constellation! One more.',
    lullaby: 'Listen to the night song, then play it back.',
    sleepy: 'Beautiful. NAME is settling down.',
    asleep: 'NAME is asleep under the stars.'
  },
  levels: {
    // Lists hold different versions, and each visit gets the next one.
    feed: [{ rounds: [{ scoops: [2, 5, 10], pieces: [2, 3] }, { scoops: [3, 4, 10], pieces: [3, 4] }, { scoops: [6, 7, 20], pieces: [3, 4] }] }, { game: 'recipe', lengths: [4, 5, 6], foods: 4, hide: 4000 }],
    wash: [{ spots: 7, bubbles: 14, speed: 6 }, { game: 'sort', things: 7 }],
    play: [{ throws: 5, seconds: 1.7, window: 0.2 }, { game: 'leap', logs: 10, seconds: 2.2 }, { game: 'cups', rounds: [4, 6, 8, 10], pace: 380 }, { game: 'pairs', pairs: 6 }],
    bed: [{ from: 3, to: 6 }, { game: 'stars', rounds: 2, by: [3, 4, 6, 7, 8] }],
    tricks: [{ mode: 'type' }, { mode: 'type' }, { mode: 'arrows', lengths: [3, 4, 5], hide: 800 }]
  }
});
