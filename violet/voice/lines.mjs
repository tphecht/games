// Every line the narrator can say in Violet's story games. A changing word is written as a slot: {n} a dragon's name,
// {t} its earned name, {c} our clan, {r} another clan, {#} a number. See reader.js for how they are put together.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const violet = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
// The games expect a browser. This is just enough of one, and it is taken away again for the voice model.
const browser = { window: globalThis, HTMLElement: class {}, customElements: { define() {} }, document: { currentScript: { src: 'http://x/looks.js' } } };
const pretend = on => { for (const [k, v] of Object.entries(browser)) if (on) globalThis[k] = v; else delete globalThis[k]; };
pretend(true);
const run = file => (0, eval)(fs.readFileSync(path.join(violet, file), 'utf8'));
run('voice/reader.js');
export const Reader = globalThis.Reader;
pretend(false);

// ---------- Dragonmoon ----------
function dragonmoon() {
  for (const f of ['looks', 'missions-1', 'missions-2', 'missions-3', 'quests', 'moons', 'clan']) run(`dragon-clan/${f}.js`);
  const C = window.Clan, out = [];
  // The same as Clan.fill, but with slots for the names. Words for he and she are both recorded.
  const people = [['he', 'him', 'his', 'himself'], ['she', 'her', 'her', 'herself']];
  const cap = x => x[0].toUpperCase() + x.slice(1);
  const say = (...texts) => {
    for (const t of texts.flat(9)) {
      const swap = /\{(he|He|him|his|His|himself)\}/.test(t) ? people : [people[0]];
      for (const [he, him, his, himself] of swap) {
        const words = { a: '{n}', b: '{n}', x: '{n}', y: '{n}', L: '{n}', clan: 'the {c} Clan', rival: '{r}', he, him, his, himself, He: cap(he), His: cap(his) };
        out.push(t.replace(/\{(\w+)\}/g, (all, k) => words[k] ?? all).replace(/(^|[.!?…]["”]? |["“])the (?=\{c\} Clan)/g, '$1The '));
      }
    }
  };
  // The stories
  for (const e of Object.values(C.SCENES)) say(e.text.split('\n'), e.picks.flatMap(c => [c.label, c.win.text, c.lose?.text || []]));
  say(Object.values(window.MOMENTS), Object.values(window.THOUGHTS));
  // The start
  say('Lead a clan of dragons. Send them on missions, raise their hatchlings, and find what fell from the sky.',
    'Long ago, two moons shone over the Shardlands. The small one was called the Dragonmoon, and it gave every dragon its breath.', 'Then it broke. Five shards fell, and nobody has ever found them.',
    'Tonight, five dragons without a home are standing around one small fire. They need a name. They need a leader. They need you.',
    'Name your clan', 'The {c} Clan', 'Where will you live?', Object.values(C.HOMES).flatMap(h => [h[0], h[1]]), 'Who will lead?', 'Choose four more dragons', '{n} looks around the fire. A clan needs all kinds of strengths.',
    '{n} {t}', C.TRAITS.map(cap), C.BREATHS.map(b => `${cap(b)} breath`));
  // Camp and map
  say('A hatchling needs a name. Tap the glowing dragon.', '{n} has grown stronger. Tap the glowing dragon.', 'Everybody is hungry. A hunting trip would help.', 'The five shards are singing. Look at the map.', 'There is news of a moonshard! Look at the map.',
    '{#} dragons are ready for a mission.', 'Open the map, and send your dragons on their first mission.', 'You have enough gems to build something.', 'Your dragons have done enough. Rest until the next moon.',
    'This moon\'s missions', 'A mission needs two dragons, and yours have done enough. More missions will come with the next moon.', 'Every mission is done. Rest until the next moon.',
    Object.values(C.KINDS), Object.values(C.REGIONS).map(r => r.name), Object.values(C.QUESTS).flatMap(q => [q.name, q.about]), 'The Moon Games', 'All the clans meet, once a year, to find out who is best.');
  for (const r of Object.values(C.REGIONS)) if (r.fame) say(`Nobody there has heard of the {c} Clan yet. You have {#} fame, and you need ${r.fame}.`);
  say('Every mission brings some fame. Border patrols and rescues bring the most.', 'The {r} Clan lives here, too.', Object.values(C.QUESTS).map(q => q.shard && `You found the ${q.shard.toLowerCase()} here.`).filter(Boolean),
    'There are rumors of a moonshard.', '{#} more missions here, and you will know where to look.', '1 more mission here, and you will know where to look.', 'You know where the moonshard is. It is time to go and get it.');
  say('Who will go?', 'Choose two to four dragons.', 'This is a dangerous one, so send your best.', 'Anyone who tries something gets tired, so bring different strengths.');
  // On a mission
  say('Who will try?', 'Who will speak?', '{n}', ['Certain', 'Almost certain', 'Good chance', 'Even chance', 'Risky', 'Very risky'], '{n} is helping', 'Tired', 'Hungry', 'It worked!', 'It did not work.');
  for (const c of [...C.BREATHS]) say(`${cap(c)} breath is needed`);
  for (const k of ['food', 'gems', 'gem', 'herbs', 'herb', 'fame']) say(`You get {#} ${k}`, `You lose {#} ${k}`);
  say('{r} like us more', '{r} like us less', '{n} learned a lot', 'Everyone learned something', 'The young ones learned a lot', Object.values(C.ITEMS).map(i => i[0]), 'An egg to look after', 'There is no room in camp, so a friendly clan will raise it',
    '{n} {t} joins the clan', '{n} joins the clan', 'There is no room in camp. More dens would help', '{n} has Iron Scales, and is not hurt', '{n} is hurt, and must rest', '{n} is better', '{n} and {n} are closer', '{n} and {n} are cross', 'Everyone feels closer',
    Object.values(C.QUESTS).filter(q => q.shard).flatMap(q => [`The ${q.shard.toLowerCase()} is ours`, `The ${q.shard.toLowerCase()} is ours!`]));
  say('The Dragonmoon is whole', 'Not this time', 'A perfect mission!', 'Home again', 'Home, and glad of it', 'They will tell stories about the {c} Clan for as long as there are dragons.', 'But there are still eggs to hatch, and hills to climb, and somebody has eaten all the honey. The clan goes on.',
    'All five! The shards begin to hum together, and on the map a new place starts to shine.', 'It is warm to touch, and it hums very quietly.', '{#} more shards to find.', '1 more shard to find.', 'The shard is still there. Rest, train, and try again next moon.',
    '{#} of {#} things went right, and everybody has a story to tell.', 'Nothing went right at all, and everybody has a story to tell.');
  // The new moon
  say(C.SEASONS.map(x => `Moon {#}, ${x}`), 'The clan ate {#} food, and dragons at home gathered {#}.', 'There was not enough to eat. Everybody is hungry. A hunting trip would help.', '{#} fresh herbs grew in camp.', '1 fresh herb grew in camp.', 'The sea washed up 2 gems.',
    '{n} is well again.', '{n} is a fledgling now, and can go on missions.', '{n} is grown up, and has earned a second name.', '{n} {t} is an elder now. No more missions, but many more stories.', '{n} is an elder now.',
    '{n} {t} has flown to the Quiet Isles, where the oldest dragons rest in the sun.', '{n} has flown to the Quiet Isles, where the oldest dragons rest in the sun.', 'The whole clan flew along for the first mile.', '{n} {t} leads the clan now.', '{n} leads the clan now.',
    'An egg has hatched! The little one needs a name.', '{n} and {n} have decided to share a nest.', 'There is an egg in {n} and {n}\'s nest!', 'It is time for the Moon Games! They only come once a year. Look on the map.', 'All five shards are singing. A new place shines on the map.',
    Object.values(C.REGIONS).map(r => ['Our fame has spread.', `${r.name} is open to us now.`]), 'The clan needs you to decide');
  // Cards and buildings
  say('What is the little one\'s name?', '{n} and {n} cannot stop smiling.', '{n} has earned a second name', 'The whole clan stands in a ring. What will you call out?', '{n} has grown stronger! Choose a power.', '{n} has grown stronger! Choose what to train.', Object.values(C.STAT_NAMES), Object.values(C.POWERS).flatMap(p => [p[0], p[1].replace(/^\+2/, 'Plus 2')]),
    'Build up the camp', 'You have {#} gems.', 'You have 1 gem.', Object.values(C.UPGRADES).flatMap(u => [u[0], u[1]]), 'As good as it gets', 'Moonshards', 'Treasures', 'Nothing yet. Exploring missions are the best way to find treasure.', `You have found {#} of ${Object.keys(C.ITEMS).length}.`, 'Each dragon can wear one.',
    'The Dragonmoon is whole again.', 'It shines in the sky, where everyone can see it.', 'It lives with you, beside the hearth.', 'A piece of it shines in every camp in the Shardlands.', Object.values(C.ITEMS).map(i => `Who will wear the ${i[0].toLowerCase()}?`), 'What will {n} wear?',
    'Rest until the next moon?', '{#} dragons have not been on a mission yet.', 'Rest anyway', 'Not yet', 'Leave this clan?', 'The {c} Clan will become a legend, and a new clan will light its first fire. You cannot come back to this one.', 'Start a new clan', 'Stay with this clan');
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String(a + i));
  return { texts: out, words: { n: C.NAMES, t: C.TITLES.map(t => t[1]), c: C.CLAN_A.flatMap(a => C.CLAN_B.map(b => a + b)), r: Object.values(C.RIVALS).map(r => r[0]), '#': range(0, 99) }, halves: { c: C.CLAN_A.flatMap(a => C.CLAN_B.map(b => [a, b])) } };
}

// ---------- The Ember Thief ----------
function emberThief() {
  run('ember-thief/story-1.js'); run('ember-thief/story-2.js'); run('ember-thief/story-3.js');
  const Book = (0, eval)(`(() => { ${fs.readFileSync(path.join(violet, 'ember-thief/book.js'), 'utf8')}\nreturn Book; })()`);
  const pages = Book.make(window.STORY).pages, out = [];
  // Every way a text can turn out: {something?yes|no} becomes both.
  function ways(text) {
    let i = 0;
    const cross = (a, b) => a.flatMap(x => b.map(y => x + y));
    function read(stop) {
      let all = [''];
      while (i < text.length && !stop.includes(text[i])) {
        if (text[i] !== '{') { const c = text[i++]; all = all.map(x => x + c); continue; }
        i++;
        const m = /^([\w!=> ]+)\?/.exec(text.slice(i));
        if (!m) { const end = text.indexOf('}', i); all = all.map(x => x + (text.slice(i, end) === 'name' ? '\u0001' : '')); i = end + 1; continue; }
        i += m[0].length;
        const yes = read('|}'); let no = [''];
        if (text[i] === '|') { i++; no = read('}'); }
        i++;
        all = cross(all, [...yes, ...no]);
      }
      return [...new Set(all)];
    }
    return read('').map(x => x.replaceAll('\u0001', '{n}'));
  }
  for (const p of Object.values(pages)) {
    // Split into paragraphs first, but never inside of a {…}
    let depth = 0, part = ''; const parts = [];
    for (const line of (p.text || '').split('\n')) {
      if (!line.trim() && !depth) { parts.push(part); part = ''; continue; }
      part += (part ? '\n' : '') + line;
      for (const c of line) depth += c === '{' ? 1 : c === '}' ? -1 : 0;
    }
    for (const x of [...parts, part]) {
      const all = ways(x);
      // Two parts that touch without a space never show together, so those are left out.
      // A paragraph with many ways to turn out is recorded sentence by sentence.
      for (const w of all) if (!/[.!?]["']?[A-Z]/.test(w)) for (const y of w.split(/\n\s*\n/)) if (y.trim()) out.push(all.length > 1 ? { text: y, short: true } : y);
    }
    for (const c of p.choices) out.push(...ways(c.label), ...(c.lock ? [c.lock] : []));
    if (p.ask) out.push(p.ask.ask);
    if (p.chapter) out.push(p.chapter);
  }
  const all = Object.keys(Book.ENDINGS).length;
  out.push('What happens next?', 'The Ember Thief', 'The fire that keeps the world warm has been stolen. You choose what happens next.', 'Which dragon are you?', ...Object.values(Book.FLIGHTS).flatMap(f => [f.name, f.gift]), 'What is your name?', '{n}',
    'You found a new ending!', 'The end', ...Object.values(Book.ENDINGS).map(e => e[0]), `You have found {#} of ${all} endings.`, `There are ${all} different endings.`, 'Something has changed at the Starwell. Go and see.', 'And the others?', ...Book.AFTER.flat().map(a => a[1]), 'Go back and choose again.',
    'Start again?', '{n}\'s story will be closed. You keep every ending you have found.', 'Start a new story', 'Keep reading', ...Object.entries(Book.WORDS).map(([w, m]) => `${w}: ${m}`));
  return { texts: out, words: { n: Object.values(Book.FLIGHTS).flatMap(f => f.names), '#': Array.from({ length: all + 1 }, (_, i) => String(i)) } };
}

// ---------- Wildhearth ----------
// Nothing in it has a name or a number in the middle of a sentence, so every line is recorded whole.
function wildhearth() {
  const load = createRequire(import.meta.url), get = f => load(`../wildhearth/${f}.js`), out = [];
  const { MANNERS, TRICKS, WEARS } = get('sim'), { ACTS, GIFTS } = get('acts'), T = get('tales'), J = get('realms'), { BEASTS } = get('beasts-data'), { THINGS, FOODS, RECIPES, POTIONS } = get('catalog');
  const read = o => {
    if (typeof o === 'string') return out.push(o);
    out.push(o.title, o.text, o.t);
    if (o.coins) out.push(`${o.coins} coins`);
    for (const [f, n] of Object.entries(o.food || {})) { const w = FOODS[f].name.toLowerCase(); out.push(`${n} ${n > 1 ? w : w.replace(/ies$/, 'y').replace(/s$/, '')}`); }
    [...o.picks || [], ...o.roll || [], o.win, o.lose].filter(Boolean).forEach(read);
  };
  [...T.ADVENTURES, ...J.STOPS, ...J.REALMS.map(r => r.heart), ...J.REALMS.flatMap(r => [r.name, r.about, ...r.trail]), ...T.EVENTS, ...T.LETTERS, ...T.HAVEN.common, ...T.HAVEN.myth].forEach(read);
  out.push(...T.GOALS.flatMap(g => [g.name, g.about]), ...Object.values(T.TIPS), T.TIPS.people.replace('Who will live here? ', ''));
  for (const k of Object.values(BEASTS)) out.push(k.name, `${k.name} egg`, k.about);
  for (const g of [...Object.values(GIFTS).map(g => [g[0], g[1]]), ...MANNERS.map(m => [m.name, m.about])]) out.push(`${g[0]}. ${g[1]}`);
  // Flying by hand, the camera, and ready rooms
  const F = get('flights'); out.push(...F.SIGHTS.map(q => q.text), ...F.COURSES.flatMap(c => [c.name, c.about]), ...Object.values(F.FLIGHT_TEXTS), ...get('rooms').KITS.map(k => `${k.name}. ${k.about}`), ...get('sim').LANDS.map(l => `${l.name}. ${l.about}`));
  for (const f of ['aloft', 'photos']) { const code = fs.readFileSync(path.join(violet, `wildhearth/${f}.js`), 'utf8'); for (const m of code.matchAll(/(?:\{ say: true \}, |\bsay\((?:[^']*')?|\? ')'?([A-Z](?:[^'\\]|\\.)+)'/g)) if (!/[()=]/.test(m[1])) out.push(m[1].replace(/\\/g, '')); out.push(...[...code.matchAll(/ : '([A-Z][^']+\.)'/g)].map(m => m[1])); }
  // The menus of things to do
  out.push(...Object.values(ACTS).map(a => a.name), ...THINGS.map(t => t.name), ...RECIPES.map(r => r.name), ...POTIONS.map(p => p.name), ...Object.values(FOODS).map(f => f.name), 'Back', 'Move or sell it', 'Night Post', 'Keep the letter', 'Go closer', 'Go on', 'On to the end of the path', 'You have come to the end of the path. Something is waiting here.', ...TRICKS.map(t => t.name), ...WEARS.map(w => w.name));
  // Whatever else is marked to be read in the code of the cards
  const code = ['panels', 'story', 'journeys'].map(f => fs.readFileSync(path.join(violet, `wildhearth/${f}.js`), 'utf8'));
  for (const m of code[0].matchAll(/(?:\{ say: true \}, |card\()(?:\w+ \? )?'((?:[^'\\]|\\.)+)'(?: : '((?:[^'\\]|\\.)+)')?/g)) out.push(...m.slice(1).filter(Boolean).map(t => t.replace(/\\/g, '')));
  for (const m of code[0].matchAll(/\b(?:row|flip)\('\w+', '([^']+)', (?:'([^']+)')?/g)) out.push(...m.slice(1).filter(Boolean));
  for (const m of (code[1] + code[2]).matchAll(/got\.push\(\['\w+', '([^']+)'/g)) out.push(m[1]);
  for (const x of ['beastkeeping', 'wisdom', 'crafting', 'gardening', 'music', 'adventuring']) out.push(`Better at ${x}`);
  return { texts: out.filter(Boolean), words: {} };
}

// Cuts the texts into recordings. Whole paragraphs sound best, so sentences stay together up to a comfortable length.
function pieces(texts) {
  const out = new Set();
  for (const t of texts) {
    const list = Reader.sentences(t.text ?? t), most = t.short ? 0 : 230;
    let now = '';
    for (const s of list) {
      if (now && now.length + s.length > most) { out.add(now); now = ''; }
      now += (now ? ' ' : '') + s;
    }
    if (now) out.add(now);
  }
  return [...out];
}
export const GAMES = { 'dragon-clan': dragonmoon, 'ember-thief': emberThief, wildhearth };
export function linesOf(game) {
  pretend(true);
  const g = GAMES[game]();
  pretend(false);
  return { ...g, lines: pieces(g.texts) };
}
