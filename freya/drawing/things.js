// What Freya picks from: colors, tools, stamps and coloring pages, plus the button pictures.

const COLORS = [
  ['Red', '#e8384f'], ['Orange', '#ff8a2b'], ['Yellow', '#ffd52e'], ['Light green', '#8edb5a'],
  ['Green', '#2e9e4f'], ['Turquoise', '#35c6c0'], ['Light blue', '#6cc5ff'], ['Blue', '#2f6be0'],
  ['Purple', '#7b3fd0'], ['Lavender', '#c3a2f7'], ['Hot pink', '#ff4fa0'], ['Light pink', '#ffb0d3'],
  ['Peach', '#ffd2b0'], ['Tan', '#c98a58'], ['Brown', '#7a4a2b'], ['Black', '#2a2030']
];

const SIZES = [['Small', 10], ['Medium', 24], ['Big', 52]];

const icon = body => `<svg viewBox="0 0 60 60" aria-hidden="true">${body}</svg>`;
const INK = 'stroke="#4b2f7f" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const line = (d, width = 6) => `<path d="${d}" fill="none" stroke="#4b2f7f" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;

// The parts drawn in currentColor show the color she picked.
const TOOLS = {
  crayon: { name: 'Crayon', icon: icon(`<g transform="rotate(45 30 30)"><path d="M21 16L27 3H33L39 16Z" fill="currentColor" ${INK}/><rect x="19" y="16" width="22" height="42" rx="3" fill="currentColor" ${INK}/><path d="M19 25H41M19 48H41" fill="none" ${INK}/></g>`) },
  marker: { name: 'Paint brush', icon: icon(`<g transform="rotate(45 30 30)"><rect x="25" y="26" width="10" height="33" rx="5" fill="#ffc94a" ${INK}/><rect x="22" y="19" width="16" height="11" rx="2" fill="#d9d3ea" ${INK}/><path d="M21 19C17 10 27 8 30 0C33 8 43 10 39 19Z" fill="currentColor" ${INK}/></g>`) },
  rainbow: { name: 'Rainbow brush', icon: icon(['#ff5b7f', '#ff9f3d', '#ffd52e', '#5fcf6a', '#5fb2ff', '#a77bff'].map((c, i) => `<path d="M${5 + i * 4} 46A${25 - i * 4} ${25 - i * 4} 0 0 1 ${55 - i * 4} 46" fill="none" stroke="${c}" stroke-width="4.6"/>`).join('')) },
  sparkle: { name: 'Sparkles', icon: icon(`<path d="M26 8Q29 27 46 31Q29 35 26 54Q23 35 6 31Q23 27 26 8Z" fill="currentColor" ${INK}/><path d="M47 5Q48 13 55 15Q48 17 47 25Q46 17 39 15Q46 13 47 5Z" fill="#ffd52e" ${INK}/>`) },
  fill: { name: 'Paint bucket', icon: icon(`<path d="M12 30L32 8L54 28L33 50Q29 54 25 50L12 36Q9 33 12 30Z" fill="#e9e2f7" ${INK}/><path d="M10 33H49L33 50Q29 54 25 50L12 36Z" fill="currentColor" ${INK}/><path d="M22 20Q14 4 26 5Q34 6 36 22" fill="none" ${INK}/><path d="M9 38Q2 48 5 53Q9 58 13 53Q15 48 9 38Z" fill="currentColor" ${INK}/>`) },
  stamp: { name: 'Stickers', icon: icon(`<path d="M30 6L37 22L54 23L41 34L45 51L30 42L15 51L19 34L6 23L23 22Z" fill="#ffd24a" ${INK}/><circle cx="25" cy="29" r="2.6" fill="#4b2f7f"/><circle cx="35" cy="29" r="2.6" fill="#4b2f7f"/><path d="M25 35Q30 40 35 35" fill="none" ${INK}/>`) },
  eraser: { name: 'Eraser', icon: icon(`<g transform="rotate(-35 30 30)"><rect x="5" y="19" width="50" height="23" rx="5" fill="#ff9cc4" ${INK}/><path d="M24 19H50Q55 19 55 24V37Q55 42 50 42H24Z" fill="#7cc8ff" ${INK}/></g>`) }
};

const ICONS = {
  home: icon('<path d="M30 7L5 30Q3 33 7 34H12V50Q12 54 16 54H25V38H35V54H44Q48 54 48 50V34H53Q57 33 55 30Z" fill="#ffc94a" stroke="#4b2f7f" stroke-width="3" stroke-linejoin="round"/>'),
  back: icon(line('M50 30H12M28 13L11 30L28 47', 7)),
  undo: icon(line('M14 21H36Q50 21 50 35Q50 48 36 48H20M25 9L12 21L25 33')),
  redo: icon(line('M46 21H24Q10 21 10 35Q10 48 24 48H40M35 9L48 21L35 33')),
  done: icon('<path d="M12 32L25 45L49 16" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>'),
  plus: icon('<path d="M30 10V50M10 30H50" stroke="#fff" stroke-width="11" stroke-linecap="round"/>'),
  trash: icon(`<path d="M14 19H46L43 52Q42 56 38 56H22Q18 56 17 52Z" fill="#e6dffa" ${INK}/><path d="M9 15H51M23 14Q23 6 30 6Q37 6 37 14M25 27L26 48M35 27L34 48" fill="none" ${INK}/>`),
  keep: icon(`<path d="M30 52C-6 28 8 6 20 8C27 9 30 17 30 20C30 17 33 9 40 8C52 6 66 28 30 52Z" fill="#ff5b9d" ${INK}/>`),
  loud: icon(`<path d="M7 23H17L31 11V49L17 37H7Z" fill="#ffc94a" ${INK}/>${line('M39 22Q45 30 39 38M46 15Q57 30 46 45', 4)}`),
  quiet: icon(`<path d="M7 23H17L31 11V49L17 37H7Z" fill="#d9d3ea" ${INK}/>${line('M40 23L54 37M54 23L40 37', 4)}`)
};

// Stickers. box is [left, top, width, height] of the drawing.
const STAMPS = [
  ['Unicorn', [-195, -432, 400, 450], () => Art.unicorn(0, true)],
  ['Giraffe', [-135, -580, 330, 600], () => Art.giraffe()],
  ['Princess', [-105, -345, 215, 362], () => Art.princess(0)],
  ['Bunny', [-78, -222, 156, 234], () => Art.bunny()],
  ['Butterfly', [-50, -44, 100, 84], () => Art.butterfly()],
  ['Turtle', [-108, -108, 232, 126], () => Art.turtle()],
  ['Castle', [-300, -636, 600, 646], () => Art.castle()],
  ['Crown', [-48, -58, 96, 68], () => Art.crown()],
  ['Heart', [-52, -48, 104, 98], () => `<g fill="#ff5b9d">${Art.shape.heart(50)}</g><path d="M-32-20Q-28-31-17-31" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>`],
  ['Star', [-54, -56, 108, 108], () => `<g fill="url(#gold)" stroke="#e79a1a" stroke-width="4">${Art.shape.star(50)}</g>`],
  ['Flower', [-26, -62, 52, 64], () => Art.flower(0, 0, 1, '#ff8fc4')],
  ['Rainbow', [-104, -104, 208, 128], () => ['#ff5b7f', '#ff9f3d', '#ffd52e', '#5fcf6a', '#5fb2ff', '#a77bff'].map((c, i) => `<path d="M${i * 11 - 94} 4A${94 - i * 11} ${94 - i * 11} 0 0 1 ${94 - i * 11} 4" fill="none" stroke="${c}" stroke-width="12"/>`).join('')
    + [-66, 66].map(x => `<g fill="#fff" stroke="#d8d2ee" stroke-width="3"><path d="M${x - 24} 20a13 13 0 0 1 0-26a20 20 0 0 1 38-6a16 16 0 0 1 8 32z"/></g>`).join('')]
].map(([name, box, art]) => ({
  name,
  url: 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${box[2] * 2}" height="${box[3] * 2}" viewBox="${box.join(' ')}">${Art.defs}${art()}</svg>`)
}));

// Coloring pages. A saved drawing holds only her paint and the page's id, so never change or
// remove a picture in pages/ once it's live: old drawings would no longer line up. Add new ones instead.
const PAGES = [
  { id: 'blank', name: 'Plain paper', say: ['Draw anything you like!', 'What will you draw today?', 'Can you draw your family?', 'Can you draw a silly monster?', 'Can you draw your favorite animal?'] },
  { id: 'unicorn', name: 'Unicorn', say: ['What color is the unicorn’s hair?'] },
  { id: 'giraffe', name: 'Giraffe', say: ['Oh no! The giraffe lost her spots. Can you draw them?'] },
  { id: 'princess', name: 'Princess', say: ['The princess needs a crown. Can you draw one?'] },
  { id: 'castle', name: 'Castle', say: ['Who lives in this castle? Can you draw them?'] },
  { id: 'rainbow', name: 'Rainbow', say: ['Can you color the rainbow?'] },
  { id: 'bunny', name: 'Bunny', say: ['The bunny is hungry! Draw some yummy food on the plate.'] },
  { id: 'butterfly', name: 'Butterfly', say: ['Can you make the butterfly’s wings beautiful?'] },
  { id: 'cake', name: 'Birthday cake', say: ['It’s a birthday! Can you put candles on the cake?'] }
];
const pageUrl = id => `pages/${id}.svg`;
