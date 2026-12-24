// Walks the story to find mistakes: missing pages and pictures, dead ends, pages and endings nobody can reach.
//   node check.cjs
const fs = require('fs');
const path = require('path');
const Book = require('./book.js');
global.window = {};
global.STORY = null;
for (const f of ['story-1.js', 'story-2.js', 'story-3.js']) {
  new Function('window', `with (window) { ${fs.readFileSync(path.join(__dirname, f), 'utf8')} }`)(window);
}
const book = Book.make(window.STORY);
// The narrator: every line needs a recording. When the words change, run ../voice/make-voices.mjs (steps at its top).
for (const f of ['../voice/reader.js', 'audio/clips.js']) new Function('window', fs.readFileSync(path.join(__dirname, f), 'utf8'))(window);
window.Reader.setup({ clips: window.VOICE, words: () => ({ n: ['Test', ...Object.values(Book.FLIGHTS).flatMap(f => f.names)] }) });
const spoken = new Set();
const hear = text => { if (!spoken.has(text)) { spoken.add(text); for (const m of window.Reader.find(text).missing) problems.add(`Not recorded: ${m}`); } };
const problems = new Set();
const pics = new Set(fs.readdirSync(path.join(__dirname, 'pics')).map(f => f.replace('.webp', '')));
const needPics = new Set(['title']);
for (const list of [Book.THINGS, Book.FRIENDS]) for (const t of list) needPics.add(t[3]);
for (const f of Object.keys(Book.FLIGHTS)) needPics.add(`${f}_face`);

const seen = new Map(), taken = new Set(), ends = {}, lengths = [];
const same = new Set();
let steps = 0;
for (let run = 0; run < Number(process.argv[2] || 40000); run++) {
  const f = Object.keys(Book.FLIGHTS)[run % 4];
  let { at, v } = book.enter(`home_${f}`, { f, name: 'Test', ends: run % 3 ? 0 : 6 });
  let n = 0;
  for (;;) {
    if (++n > 150) { problems.add(`Going round in circles near ${at}`); break; }
    steps++;
    seen.set(at, (seen.get(at) || 0) + 1);
    const page = book.pages[at];
    const text = book.text(at, v).join('\n');
    book.text(at, v).forEach(hear); if (page.ask) hear(page.ask.ask); if (page.chapter) hear(page.chapter);
    if (!text) problems.add(`${at} is empty`);
    if (/[{}|]|undefined/.test(text)) problems.add(`${at} has stray marks: ${text.match(/.{0,30}([{}|]|undefined).{0,20}/)[0]}`);
    needPics.add(book.picture(at, v));
    if (page.ending) {
      if (!Book.ENDINGS[page.ending]) problems.add(`No ending called ${page.ending}`);
      ends[page.ending] = (ends[page.ending] || 0) + 1;
      lengths.push(n);
      break;
    }
    const all = book.choices(at, v);
    all.forEach(c => { hear(c.label); if (c.lock) hear(c.lock); });
    for (const c of all) { needPics.add(c.pic); if (c.pic === book.picture(at, v) && c.open) same.add(`${at} -> ${c.to} (${c.pic})`); }
    const open = all.filter(c => c.open);
    if (!open.length) { problems.add(`${at} is a dead end`); break; }
    if (page.ask && Math.random() < .4) {
      const known = page.ask.answers.flatMap(a => a.words);
      ({ at, v } = book.answer(at, Math.random() < .3 ? 'zzz' : known[Math.floor(Math.random() * known.length)], v));
      continue;
    }
    const c = open[Math.floor(Math.random() * open.length)];
    taken.add(`${at}:${c.n}`);
    ({ at, v } = book.take(c, v));
  }
}
for (const [id, p] of Object.entries(book.pages)) {
  if (p.text && !seen.has(id)) problems.add(`Nobody ever reached ${id}`);
  p.choices.forEach((c, n) => {
    if (!book.pages[c.to]) problems.add(`${id} leads to a missing page, ${c.to}`);
    if (p.text && !taken.has(`${id}:${n}`)) problems.add(`Nobody could ever pick "${c.label}" on ${id}`);
  });
}
for (const e of Object.keys(Book.ENDINGS)) if (!ends[e]) problems.add(`Nobody reached the ending ${e}`);
const missing = [...needPics].filter(p => !pics.has(p));
lengths.sort((a, b) => a - b);
const words = Object.values(book.pages).reduce((n, p) => n + p.text.split(/\s+/).length, 0);
console.log(`${Object.values(book.pages).filter(p => p.text).length} pages, ${words} words, ${taken.size} choices, ${Object.keys(ends).length} endings.`);
console.log(`A story is usually ${lengths[lengths.length >> 1]} pages long (longest ${lengths.at(-1)}).`);
console.log('Endings:', ends);
if (process.argv.includes('--pics')) console.log('Same picture before and after:', [...same].join('; '));
console.log(missing.length ? `Pictures still to paint: ${missing.join(' ')}` : 'Every picture is there.');
console.log(problems.size ? [...problems].join('\n') : 'No problems found.');
process.exit(problems.size || missing.length ? 1 : 0);
