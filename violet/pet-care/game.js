// Violet's pets: names, looks, and how hard each activity is. The game itself is in shared/pets/.

Object.assign(CAT_LOOKS, {
  tiger: { fur: '#ff9d3c', light: '#fff1dc', eye: '#3f8f5c', round: true, marks: '<path d="M60 20 v14 M46 22 l5 13 M74 22 l-5 13 M22 50 l13 4 M98 50 l-13 4 M24 64 l12 -1 M96 64 l-12 -1 M36 100 l12 5 M84 100 l-12 5 M35 116 l12 2 M85 116 l-12 2" fill="none" stroke="#2f1c4a" stroke-width="5"/>' },
  snow: { fur: '#e6e9f5', light: '#ffffff', eye: '#3a8fd0', round: true, marks: '<g fill="#7d84a3" stroke="none"><circle cx="50" cy="28" r="4"/><circle cx="70" cy="28" r="4"/><circle cx="60" cy="37" r="3.5"/><circle cx="28" cy="46" r="3.5"/><circle cx="92" cy="46" r="3.5"/><circle cx="42" cy="100" r="4.5"/><circle cx="78" cy="100" r="4.5"/><circle cx="40" cy="116" r="4"/><circle cx="80" cy="116" r="4"/></g>' },
  panther: { fur: '#4a3f73', light: '#6d619c', eye: '#ffc53d', round: true },
  sunrise: { fur: '#ffb07a', light: '#ffecd2', eye: '#c2387a', wing: '#f2604c' },
  sea: { fur: '#6fd0c4', light: '#e2f9ee', eye: '#d0642a', wing: '#4a7fd6' },
  moon: { fur: '#a58ae8', light: '#efe6ff', eye: '#e0a100', wing: '#4fc3d0' }
});

// A cat with dragon wings, horns and a pointed tail
function catDragonArt(look, grow) {
  const c = CAT_LOOKS[look];
  const w = 0.65 + grow * 0.35;
  const wing = 'M0 0 C-10 -34 -32 -52 -62 -56 C-56 -46 -56 -38 -59 -30 C-50 -30 -46 -24 -46 -14 C-36 -18 -29 -12 -28 -2 C-20 -6 -8 -4 0 0Z';
  const ink = 'stroke="#2f1c4a" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"';
  const back = `<g ${ink} fill="${c.wing}"><path d="${wing}" transform="translate(42 104) scale(${w})"/><path d="${wing}" transform="translate(78 104) scale(${-w} ${w})"/><path d="M106 96 L100 74 L122 78 L118 98Z"/></g>`;
  const front = `<g ${ink} fill="#ffe7ad"><path d="M46 21 C40 12 42 2 48 -5 C54 2 57 10 56 19Z"/><path d="M74 21 C80 12 78 2 72 -5 C66 2 63 10 64 19Z"/></g>`;
  return catArt(look).replace('<g ', `${back}<g `).replace(/<\/svg>\s*$/, `${front}</svg>`);
}

const catWear = () => ({ head: [60, 25, 60, 0], neck: [60, 90, 64, 0] });
const catBox = [130, 144];

PetGame.start({
  section: 'violet',
  gameId: 'pet-care',
  // A name is one from each row, saved as two numbers
  names: [
    ['Captain', 'Princess', 'Little', 'Lady', 'Doctor', 'Super', 'Sleepy', 'Lucky'],
    ['Noodle', 'Waffles', 'Shadow', 'Blaze', 'Button', 'Pumpkin', 'Star', 'Pickles', 'Storm', 'Cocoa']
  ],
  kinds: [
    {
      id: 'cat', name: 'Kitten', box: catBox, art: catArt, wear: catWear,
      looks: { tabby: 'Orange tabby', gray: 'Gray', calico: 'Calico', tuxedo: 'Tuxedo', siamese: 'Siamese', black: 'Black' },
      food: { one: 'fish', many: 'fish', art: draw('0 0 60 60', '<path d="M4 30 C14 12 34 12 44 28 L56 16 V44 L44 32 C34 48 14 48 4 30Z" fill="#6cc5dd"/><circle cx="16" cy="27" r="2.5" fill="#2f1c4a"/>') }
    },
    {
      id: 'dragon', name: 'Baby dragon', box: [260, 240], art: dragonArt,
      wear: grow => {
        const h = 1.12 - grow * 0.2; // the head shrinks a little as the body grows
        return { head: [130 + 18 * h, 118 - 78 * h, 84 * h, 10], neck: [138, 134, 92, 0] };
      },
      looks: { teal: 'Teal', marigold: 'Marigold', rose: 'Rose', violet: 'Violet' },
      food: { one: 'hot pepper', many: 'hot peppers', art: draw('0 0 60 60', '<path d="M40 16 C50 30 34 54 6 54 C22 46 18 24 28 16Z" fill="#f2604c"/><path d="M24 18 C28 8 42 8 44 18 C38 22 30 22 24 18Z" fill="#5fb56a"/><path d="M36 11 C36 6 40 4 44 4" fill="none"/>') }
    },
    {
      id: 'catdragon', name: 'Cat dragon', box: catBox, art: catDragonArt, wear: catWear,
      looks: { moon: 'Moonlight', sunrise: 'Sunrise', sea: 'Sea breeze' },
      food: { one: 'star cookie', many: 'star cookies', art: draw('0 0 60 60', '<path d="M30 5 L37 22 L55 23 L41 35 L46 53 L30 43 L14 53 L19 35 L5 23 L23 22Z" fill="#ffc53d"/><g fill="#8a5a3c" stroke="none"><circle cx="26" cy="26" r="3"/><circle cx="35" cy="31" r="3"/><circle cx="27" cy="37" r="3"/></g>') }
    },
    {
      id: 'cub', name: 'Wild cub', box: catBox, art: catArt, wear: catWear,
      looks: { snow: 'Snow leopard', tiger: 'Tiger', panther: 'Panther' },
      food: { one: 'drumstick', many: 'drumsticks', art: draw('0 0 60 60', '<path d="M36 34 L50 48 M46 52 a5 5 0 1 0 8 -8" fill="#fff"/><path d="M8 26 C6 10 24 2 36 12 C46 22 44 36 34 40 C20 44 10 38 8 26Z" fill="#c97b4a"/><path d="M16 22 q4 -8 12 -8" fill="none" stroke="#ffe7ad"/>') }
    }
  ],
  items: ITEMS,
  levels: {
    feed: { rounds: [{ scoops: [2, 5, 10], pieces: [2, 3] }, { scoops: [3, 4, 10], pieces: [3, 4] }, { scoops: [6, 7, 20], pieces: [3, 4] }] },
    wash: { spots: 7, bubbles: 14, speed: 5 },
    play: { throws: 5, seconds: 1.7, window: 0.2 },
    bed: { from: 3, to: 6 },
    tricks: { mode: 'type' }
  }
});
