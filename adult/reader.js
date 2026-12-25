// The lock, the shelf with three save files, and the page you read.
//
// A save is { name, at, steps }, where steps is every page visited as [page, flags set on the way
// in, the words of the choice]. Flags are worked out again from the steps, so going back is just
// dropping steps. "shared" holds what belongs to all three files: endings found, choices taken.
import { apply, turn } from './engine.js';

const TITLE = 'The Midwinter Clause';
const DEFAULT_NAME = 'Nell';
const AWAY = 5 * 60 * 1000, IDLE = 45 * 60 * 1000; // locks itself after this long

const app = document.getElementById('app');
let key, cryptoKey, book, saves, slot;

// ---------- small tools ----------
function el(tag, props = {}, ...kids) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids.filter((k) => k !== null && k !== undefined));
  return e;
}
const button = (text, onclick, className = 'plain') => el('button', { type: 'button', textContent: text, onclick, className });
const fill = (text, name) => text.replaceAll('{name}', name);

function rich(text, name) {
  // *words* are italic
  return fill(text, name).split('*').map((part, i) => (i % 2 ? el('em', {}, part) : part));
}

function note(text) {
  document.querySelector('.note')?.remove();
  if (text) document.body.append(el('div', { className: 'note', role: 'status', textContent: text }));
}

async function call(body) {
  const r = await fetch('/api/adult', { method: 'POST', body: JSON.stringify(body) });
  return { status: r.status, ...(await r.json().catch(() => ({}))) };
}

// ---------- encrypted files ----------
async function unseal(file) {
  const r = await fetch(new URL(`files/${file}`, import.meta.url));
  if (!r.ok) throw new Error(`${file}: ${r.status}`);
  const data = await r.arrayBuffer();
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.slice(0, 12) }, cryptoKey, data.slice(12));
}
const pictures = new Map();
function picture(name) {
  if (!pictures.has(name)) {
    const url = unseal(book.pics[name]).then((d) => URL.createObjectURL(new Blob([d], { type: 'image/webp' })));
    url.catch(() => pictures.delete(name));
    pictures.set(name, url);
  }
  return pictures.get(name);
}
function img(name, className = '') {
  const e = el('img', { alt: '', className });
  picture(name).then((url) => { e.src = url; e.classList.add('fade'); }, () => {});
  return e;
}

// ---------- saving ----------
// One write at a time, always the newest. Failed writes are tried again.
const waiting = new Map();
let writing = false;
function put(where, data) {
  if (data) saves[where] = data; else delete saves[where];
  waiting.set(where, data);
  flush();
}
async function flush() {
  if (writing) return;
  writing = true;
  while (waiting.size) {
    const [where, data] = waiting.entries().next().value;
    const ok = await call({ op: 'save', key, slot: where, data }).then((r) => r.status === 200, () => false);
    if (ok) {
      if (waiting.get(where) === data) waiting.delete(where);
      if (!waiting.size) note('');
    } else {
      note('Your place isn’t saved yet. Trying again…');
      await new Promise((go) => setTimeout(go, 4000));
    }
  }
  writing = false;
}
const shared = () => saves.shared ?? { ends: [], taken: [] };

// ---------- the lock ----------
document.getElementById('lock').addEventListener('submit', async (e) => {
  e.preventDefault();
  const field = document.getElementById('password');
  const say = document.getElementById('lock-note');
  const go = e.target.querySelector('button');
  go.disabled = true;
  say.textContent = 'Opening…';
  try {
    const r = await call({ op: 'open', password: field.value.trim() });
    if (!r.key) {
      say.textContent = r.status === 429 ? 'Too many tries. Wait 15 minutes, then try again.'
        : r.status === 403 ? 'That isn’t the password.' : 'Something went wrong. Try again in a minute.';
      field.select();
      return;
    }
    key = r.key;
    saves = r.saves;
    const raw = Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
    cryptoKey = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
    const packed = new Blob([await unseal('story.bin')]).stream().pipeThrough(new DecompressionStream('gzip'));
    book = JSON.parse(await new Response(packed).text());
    shelf();
  } catch {
    say.textContent = 'That didn’t load. Check the connection and try again.';
  } finally {
    go.disabled = false;
  }
});

const lock = () => location.reload();
let lastSeen = Date.now();
const awake = () => { lastSeen = Date.now(); };
for (const type of ['pointerdown', 'keydown', 'scroll', 'touchmove']) addEventListener(type, awake, { passive: true });
document.addEventListener('visibilitychange', () => {
  if (!key) return;
  if (document.hidden) awake();
  else if (Date.now() - lastSeen > AWAY) lock();
});
setInterval(() => { if (key && !document.hidden && Date.now() - lastSeen > IDLE) lock(); }, 30000);
addEventListener('pageshow', (e) => { if (e.persisted) lock(); });

// ---------- how it looks ----------
const root = document.documentElement;
const look = { paper: false, size: 0 };
try { Object.assign(look, JSON.parse(localStorage.getItem('reader:look'))); } catch {}
function dress() {
  root.toggleAttribute('data-paper', look.paper);
  root.dataset.size = look.size;
  document.querySelector('meta[name=theme-color]').content = look.paper ? '#f3eee9' : '#14152b';
  try { localStorage.setItem('reader:look', JSON.stringify(look)); } catch {}
}
dress();
function lookButtons() {
  const paper = button(look.paper ? 'Dark' : 'Light', () => { look.paper = !look.paper; dress(); paper.textContent = look.paper ? 'Dark' : 'Light'; }, '');
  const size = button('Aa', () => { look.size = (look.size + 1) % 3; dress(); }, '');
  size.ariaLabel = 'Change text size';
  return [paper, size];
}

// ---------- the shelf ----------
const when = (at) => new Date(at).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
// What was read at each step: a step can run on through several pages.
function replay(steps) {
  let flags = {};
  return steps.map(([id, set]) => {
    if (!book.pages[id]) return { parts: [], choices: [], flags };
    const t = turn(book.pages, id, apply(set, flags));
    flags = t.flags;
    return t;
  });
}
const pagesOf = (steps) => replay(steps).flatMap((t) => t.parts.map((p) => p.page));
const chapterOf = (steps) => pagesOf(steps).findLast((p) => p.ch)?.ch;
const pictureOf = (steps) => pagesOf(steps).findLast((p) => p.pic)?.pic ?? 'cover';

function shelf(focusSlot) {
  slot = null;
  const cards = ['1', '2', '3'].map((n) => card(n));
  const found = shared().ends;
  app.replaceChildren(
    el('div', { className: 'bar' }, el('span'), ...lookButtons(), button('Lock', lock, '')),
    el('header', { className: 'cover' }, img('cover'), el('div', {},
      el('h1', { textContent: TITLE, tabIndex: -1 }),
      el('p', { textContent: 'A bad contract, a winter court, and twelve nights to choose. What happens next is up to you.' }))),
    el('div', { className: 'shelf' },
      el('div', { className: 'slots' }, ...cards),
      el('section', { className: 'endings' },
        el('h2', { textContent: 'Endings' }),
        el('p', { textContent: `You’ve found ${found.length} of ${book.endings.length}.` }),
        el('ul', {}, ...book.endings.map((e) => el('li', { className: found.includes(e) ? 'found' : '', textContent: found.includes(e) ? e : 'Not found yet' }))))));
  scrollTo(0, 0);
  app.querySelector(focusSlot ? `[data-slot="${focusSlot}"] button` : 'h1').focus({ preventScroll: !focusSlot });
}

function card(n) {
  const save = saves[n];
  const box = el('section', { className: 'slot' });
  box.dataset.slot = n;
  const showNew = () => {
    const field = el('input', { id: `name${n}`, maxLength: 20, placeholder: DEFAULT_NAME, autocomplete: 'off' });
    const start = (e) => {
      e.preventDefault();
      const name = field.value.replace(/[{}*]/g, '').trim() || DEFAULT_NAME;
      put(n, { name, at: Date.now(), steps: [['start', [], '']] });
      read(n);
    };
    box.lastChild.replaceWith(el('div', {}, el('form', { onsubmit: start },
      el('label', { htmlFor: field.id, textContent: 'What’s the heroine’s first name?' }), field,
      el('div', { className: 'row', style: 'margin-top:.8rem' }, el('button', { className: 'solid', textContent: 'Begin' }),
        button('Cancel', () => shelf(n))))));
    field.focus();
  };
  if (!save) {
    box.append(el('div', { className: 'blank', textContent: 'Empty' }), el('div', {},
      el('div', {}, el('h2', { textContent: `Story ${n}` }), el('p', { textContent: 'Nothing here yet.' })),
      el('div', { className: 'row' }, button('Start a new story', showNew, 'solid'))));
    return box;
  }
  const end = pagesOf(save.steps).at(-1)?.end;
  const startOver = () => {
    box.lastChild.replaceWith(el('div', {}, el('p', { textContent: `This replaces ${save.name}’s story. The endings you’ve found are kept.` }),
      el('div', { className: 'row' }, button('Replace it', showNew, 'solid'), button('Keep it', () => shelf(n)))));
    box.querySelector('.plain').focus();
  };
  box.append(img(pictureOf(save.steps)), el('div', {},
    el('div', {}, el('h2', { textContent: `${save.name}’s story` }),
      el('p', { textContent: end ? `Finished: ${end}` : chapterOf(save.steps) }), el('p', { textContent: `Last read ${when(save.at)}` })),
    el('div', { className: 'row' }, button(end ? 'Read the ending' : 'Continue', () => read(n), 'solid'), button('Start over', startOver))));
  return box;
}

// ---------- reading ----------
function read(n) {
  slot = n;
  const save = saves[n];
  // If the book changed since, go back to the last page that still exists.
  while (save.steps.length > 1 && !book.pages[save.steps.at(-1)[0]]) save.steps.pop();
  show();
}

function goTo(steps) {
  put(slot, { ...saves[slot], at: Date.now(), steps });
  show();
}

function show() {
  const { steps, name } = saves[slot];
  const turns = replay(steps);
  const { parts, choices, flags } = turns.at(-1);
  const { id, page: last } = parts.at(-1);
  const list = el('div', { className: 'choices' });
  for (const c of choices) {
    const mark = `${id}>${c.to}`;
    const before = shared().taken.includes(mark);
    list.append(el('button', { type: 'button', onclick: () => {
      if (!before) put('shared', { ...shared(), taken: [...shared().taken, mark] });
      goTo([...steps, [c.to, c.set ?? [], c.say]]);
    } }, ...rich(c.say, name), before ? el('small', { textContent: 'You’ve chosen this before' }) : null));
  }

  // A picture is shown when it changes. The first one goes above the page.
  let shown = turns.slice(0, -1).flatMap((t) => t.parts).findLast((p) => p.page.pic)?.page.pic;
  const top = parts[0].page.pic && parts[0].page.pic !== shown ? img(shown = parts[0].page.pic, 'pic') : null;
  const article = el('article', { tabIndex: -1 });
  for (const { page, text } of parts) {
    if (page.pic && page.pic !== shown) article.append(img(shown = page.pic, 'pic'));
    if (page.ch) article.append(el('h2', { textContent: page.ch }));
    article.append(...text.map((t) => el('p', {}, ...rich(t, name))));
  }
  article.append(last.end ? finis(last, steps, turns) : list);
  const back = button('Back', () => goTo(steps.slice(0, -1)), '');
  back.hidden = steps.length < 2;
  app.replaceChildren(
    el('div', { className: 'bar' }, button('Shelf', () => shelf(slot), ''), back, el('span'),
      button('Story so far', soFar, ''), ...lookButtons()),
    ...(top ? [top] : []), article);
  scrollTo(0, 0);
  article.focus({ preventScroll: true });
  for (const c of choices) {
    for (const { page } of turn(book.pages, c.to, apply(c.set, flags)).parts) if (page.pic) picture(page.pic).catch(() => {});
  }
}

function finis(page, steps, turns) {
  if (!shared().ends.includes(page.end)) put('shared', { ...shared(), ends: [...shared().ends, page.end] });
  const clock = turns.findLastIndex((t) => t.parts.some((p) => p.id === 'm1'));
  return el('div', { className: 'finis' }, el('strong', { textContent: page.end }),
    page.hint ? el('p', { textContent: page.hint }) : null,
    el('p', { textContent: `You’ve found ${shared().ends.length} of ${book.endings.length} endings.` }),
    el('div', { className: 'row' },
      button('Choose a different ending', () => goTo(steps.slice(0, clock + 1)), 'solid'),
      button('Back to the shelf', () => shelf(slot))));
}

// Every page so far, by chapter. Tapping one goes back to it.
function soFar() {
  const { steps, name } = saves[slot];
  const list = el('ol');
  replay(steps).forEach(({ parts }, i) => {
    const next = steps[i + 1];
    const item = el('li', {}, ...parts.filter((p) => p.page.ch).map((p) => el('h3', { textContent: p.page.ch })));
    if (next && parts.length) item.append(el('button', { type: 'button', onclick: () => { box.close(); goTo(steps.slice(0, i + 1)); } }, ...rich(next[2], name)));
    if (item.hasChildNodes()) list.append(item);
  });
  const box = el('dialog', { onclose: () => box.remove(), onclick: (e) => { if (e.target === box) box.close(); } },
    el('header', {}, el('h2', { textContent: 'Story so far' }), button('Close', () => box.close())),
    el('p', { textContent: 'These are the choices you made. Tap one to go back there and choose again. Everything after it is forgotten.' }), list);
  document.body.append(box);
  box.showModal();
  box.scrollTop = box.scrollHeight;
}
