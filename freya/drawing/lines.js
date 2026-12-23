// Everything Magic Crayons says. Each line is recorded in audio/, in a file named after its words.
// After changing a line, or a name or idea in things.js, run ../voice/make-voices.mjs.
const LINES = {
  first: 'Tap the plus to make a drawing!',
  album: 'These are your drawings! Tap the plus to make a new one.',
  full: 'Your album is full! Tap a drawing you don’t need, and throw it away.',
  more: 'Do you want to draw some more?',
  noDrawing: 'I can’t get this drawing right now. Try again a little later!',
  throwAway: 'Throw this drawing away? Tap the trash to throw it away, or the heart to keep it.',
  kept: 'Yay! We’ll keep it.',
  page: 'Pick a page!',
  noPage: 'I can’t get that page right now. Try plain paper!',
  noRoom: 'This device is out of room, so the drawing isn’t saved. Ask a grown-up for help.'
};
const PRAISE = ['Beautiful! It’s in your album.', 'Wow, I love it! It’s in your album.', 'What a great drawing! It’s in your album.'];

const DrawingLines = {
  file: text => text.toLowerCase().replace(/’/g, '').replace(/[^a-z]+/g, '-').replace(/^-|-$/g, ''),
  all: () => [...new Set([
    ...Object.values(LINES), ...PRAISE,
    ...COLORS.map(c => c[0]), ...SIZES.map(s => s[0]), ...Object.values(TOOLS).map(t => t.name), ...STAMPS.map(s => s.name),
    ...PAGES.flatMap(p => p.say)
  ])]
};
