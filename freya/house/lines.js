// Everything the narrator says. The recordings are in audio/, one per line, named by the key (see ../voice/make-voices.mjs).
window.HOUSE_LINES = {
  welcome: 'Welcome to Rainbow House!', whoami: 'Who do you want to be? Tap a friend!', firstpet: 'Now pick a pet to love!', back: 'Welcome back to Rainbow House! Everybody missed you!',
  start: 'This is your very own house!', tapapple: 'Tap the apple!', tapmoon: 'Tap the moon!', tapball: 'Tap the ball!', tapduck: 'Tap the rubber duck!',
  firststar: 'You got a star! Get more stars to open a present!', drag: 'You can pick up your friends and carry them. Try putting somebody on the swing!', taptoo: 'You can tap things in the house, too!',
  gift: 'You got all the stars! Tap the present!', opengift: 'Tap the present to open it!', friend: 'A new friend wants to live with you! Who should it be?', egg: 'Ooh, magic eggs! Which one do you want?', eggin: 'Tap the egg to keep it warm!', egg1: 'The egg is wiggling! Keep it warm!', egg2: 'Crack! It is almost ready! One more time!',
  shower: 'A shower of stars! You take such good care of everyone!', grown: 'Look, all grown up!', canride: 'Now you can go for a ride! Tap the saddle!', canfly: 'Now you can fly together! Tap the wings!', big: 'What a big pet!',
  night: 'Good night, everyone! Sweet dreams!', morning: 'Good morning! Wake up, sleepy heads!',
  paint: 'Pick a color, and then tap a room! You can move things, too. Just drag them!', dress: 'Let’s dress up!', petdress: 'Let’s make your pet look fancy!', looks: 'You look wonderful!',
  yum1: 'Yum, yum, yum!', yum2: 'Time to eat!', sleep1: 'Time for a nap!', sleep2: 'Sleep tight!', play1: 'Let’s play!', play2: 'Time for some fun!', wash1: 'Splish, splash!', wash2: 'Time for a bath! Scrub, scrub, scrub!', hug1: 'Aww, a big hug!', hug2: 'Hugs are the best!', ride1: 'Giddy up! Hold on tight!', fly1: 'Up, up and away!',
  idea1: 'Give somebody a big hug! Tap the heart!', idea2: 'Everybody is happy! You are doing a great job!', idea3: 'Want to paint your house? Tap the paint roller!', idea4: 'Want to play dress up? Tap the dress!', idea5: 'Tap the big moon at the top to make it night time!', idea6: 'It is night time. Tap the big sun when you want to wake up!',
  'got-trampoline': 'A trampoline! Boing, boing, boing!', 'got-bubbler': 'A bubble machine! Pop, pop, pop!', 'got-ballpit': 'A ball pit for your pets!', 'got-seesaw': 'A see-saw! Up and down!', 'got-harp': 'A harp! It makes beautiful music!', 'got-pool': 'A splash pool for your pets!', 'got-tunnel': 'A tunnel for little pets!', 'got-dollhouse': 'A tiny castle to play with!', 'got-fountain': 'A sparkling fountain!', 'got-hoops': 'Magic hoops for your pets to jump through!', 'got-lanterntree': 'A tree full of lights! It glows at night!', 'got-cushions': 'A mountain of pillows for your pets!', 'got-statue': 'A dragon statue!', 'got-crystals': 'Magic crystals! They glow at night!',
};
{ // Who needs what, and who has come to stay
  const pets = { unicorn: 'unicorn', giraffe: 'giraffe', cat: 'kitty', dog: 'puppy', rabbit: 'bunny', ember: 'dragon', pony: 'pony', wingcat: 'flying kitty', fox: 'fox', owl: 'owl' }, kids = ['Rosie', 'Lily', 'Max', 'Poppy', 'Leo', 'Ruby', 'Finn', 'Daisy'];
  const needs = { food: 'is hungry!', rest: 'is sleepy!', fun: 'wants to play!', clean: 'needs a bath!' };
  for (const n in needs) { for (const id in pets) HOUSE_LINES[`${id}-${n}`] = `The ${pets[id]} ${needs[n]}`; for (const k of kids) HOUSE_LINES[`${k.toLowerCase()}-${n}`] = `${k} ${needs[n]}`; }
  for (const id in pets) { HOUSE_LINES[`${id}-hello`] = `Hello, little ${pets[id]}!`; HOUSE_LINES[`${id}-born`] = `It’s a baby ${pets[id]}!`; }
  for (const k of kids) HOUSE_LINES[`${k.toLowerCase()}-hello`] = `Hello, ${k}!`;
}
