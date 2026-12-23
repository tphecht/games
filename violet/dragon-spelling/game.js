const $ = (sel, root = document) => root.querySelector(sel);
const stage = $('#stage');
const overlay = $('#overlay');

const WORD_INFO = {};
for (const p of PLACES) for (const [word, sentence, hint] of p.words) WORD_INFO[word] = { sentence, hint };

const newNames = DRAGON_NAMES.slice(FIRST_OFFERED);
const dragonName = () => DRAGON_NAMES[Save.data.nameIndex] || 'your dragon';
const flags = id => Save.data.done[id] || [false, false, false];
const rescued = () => PLACES.filter(p => flags(p.id)[2]);
const growth = () => rescued().length / PLACES.length;
const dragon = () => dragonArt(Save.data.color, growth());
const calm = matchMedia('(prefers-reduced-motion: reduce)');

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function announce(text) { $('#live').textContent = text; }

// ---------- Screens ----------

let timers = [];
let frame = 0;
const later = (fn, ms) => timers.push(setTimeout(fn, ms));

function screen(name, where, html) {
  timers.forEach(clearTimeout);
  timers = [];
  cancelAnimationFrame(frame);
  Sound.hush();
  Keyboard.hide();
  closeOverlay();
  document.body.dataset.screen = name;
  $('#where').textContent = where;
  $('#back').hidden = name === 'map' || name === 'intro';
  $('#home').hidden = !$('#back').hidden;
  stage.innerHTML = html;
  scrollTo(0, 0);
}

function showOverlay(html, { closable = false } = {}) {
  overlay.innerHTML = `<div class="card" role="dialog" aria-modal="true" tabindex="-1">${html}</div>`;
  overlay.hidden = false;
  overlay.dataset.closable = closable ? 'yes' : '';
  stage.inert = true;
  $('#keyboard').inert = true;
  const main = $('[data-main]', overlay);
  // A short wait, so a key she is still pressing does not skip the card.
  setTimeout(() => (main && main.isConnected ? main : $('.card', overlay))?.focus(), 450);
}

function closeOverlay() {
  overlay.hidden = true;
  overlay.innerHTML = '';
  stage.inert = false;
  $('#keyboard').inert = false;
}

overlay.addEventListener('click', e => {
  if (overlay.dataset.closable && (e.target === overlay || e.target.closest('[data-close]'))) closeOverlay();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !overlay.hidden && overlay.dataset.closable) closeOverlay();
});
// Give the keys back to the game after a button is clicked.
stage.addEventListener('click', e => e.target.closest('.play button')?.blur());

$('#back').addEventListener('click', () => showMap());
$('#sound').addEventListener('click', e => {
  Sound.on = !Sound.on;
  e.currentTarget.textContent = Sound.on ? 'Sound on' : 'Sound off';
  e.currentTarget.setAttribute('aria-pressed', Sound.on);
  e.currentTarget.blur();
});

// ---------- First visit: hatch a dragon ----------

function introStory() {
  screen('intro', 'Dragon Spelling', `
    <section class="intro">
      <div class="intro-art">${stormArt('grumpy')}</div>
      <h1>The storm took everything, Violet.</h1>
      <p>It is called Grumble. It tore the words out of every book in the valley, and scattered six cats of the forest into the wild.</p>
      <p>Only a dragon can fly into a storm like that. In the ashes of the old library, you find four eggs. They are still warm.</p>
      <button type="button" class="btn big" id="go">Choose an egg</button>
    </section>`);
  $('#go').onclick = introEgg;
}

function introEgg() {
  screen('intro', 'Pick an egg', `
    <section class="intro">
      <h1>Which one calls to you?</h1>
      <div class="eggs">${Object.entries(DRAGONS).map(([id, c]) =>
        `<button type="button" class="egg" data-color="${id}">${eggArt(id)}<span>${c.name}</span></button>`).join('')}</div>
    </section>`);
  $('.eggs').onclick = e => {
    const b = e.target.closest('.egg');
    if (!b) return;
    Save.data.color = b.dataset.color;
    introName();
  };
}

function introName() {
  screen('intro', 'Name your dragon', `
    <section class="intro">
      <div class="nest" id="nest">${eggArt(Save.data.color)}</div>
      <h1 id="name-title">Type a name to hatch your egg</h1>
      <p id="name-note">Pick the name you like best and type it. Start with a capital letter.</p>
      <div class="names">${newNames.map((n, i) => `<span class="name" data-i="${i + FIRST_OFFERED}">${n}</span>`).join('')}</div>
    </section>`);
  let typed = '';
  const paint = () => document.querySelectorAll('.name').forEach(el => {
    const n = DRAGON_NAMES[el.dataset.i];
    const hit = typed && n.startsWith(typed);
    el.classList.toggle('dim', !!typed && !hit);
    el.innerHTML = hit ? `<b>${typed}</b>${n.slice(typed.length)}` : n;
  });
  Keyboard.show(k => {
    if (k === 'Backspace') { typed = typed.slice(0, -1); paint(); return; }
    if (k.length !== 1) return;
    const next = typed + (typed ? k.toLowerCase() : k);
    if (newNames.some(n => n.startsWith(next))) {
      typed = next;
      Sound.play('key');
      $('#nest').classList.remove('wobble');
      void $('#nest').offsetWidth;
      $('#nest').classList.add('wobble');
    } else {
      Sound.play('miss');
      if (!typed && newNames.some(n => n.startsWith(k.toUpperCase()))) {
        $('#name-note').textContent = 'Names start with a capital letter. Use Shift.';
      }
    }
    paint();
    const done = DRAGON_NAMES.indexOf(typed);
    if (done >= 0) hatch(done);
  }, { shift: true });
}

function hatch(index) {
  Save.data.nameIndex = index;
  Save.store();
  Keyboard.hide();
  Sound.play('win');
  $('.names').remove();
  $('#nest').className = 'nest hatched';
  $('#nest').innerHTML = dragon();
  $('#name-title').textContent = `Hello, ${dragonName()}!`;
  $('#name-note').textContent = 'Every word you spell on your own becomes a gem in your dragon\'s hoard. A dragon never forgets a word it owns.';
  $('.intro').insertAdjacentHTML('beforeend', '<button type="button" class="btn big" id="go">Take flight</button>');
  $('#go').onclick = showMap;
  setTimeout(() => $('#go')?.focus(), 450);
}

// ---------- Map ----------

function placeOpen(i) {
  return i === 0 || Save.data.allOpen || flags(PLACES[i - 1].id)[2];
}

const gemCount = p => p.words.filter(w => Save.data.hoard.includes(w[0])).length;

function showMap() {
  const cats = rescued();
  const nextUp = PLACES.findIndex((p, i) => placeOpen(i) && !flags(p.id)[2]);
  const list = Save.data.list;
  screen('map', 'Dragon Spelling', `
    <div class="map">
      <ol class="places">${PLACES.map((p, i) => {
        const open = placeOpen(i);
        const f = flags(p.id);
        const status = !open ? 'Locked' : f[2] ? `${p.cat.name} is home` : `Find ${p.cat.name}`;
        return `<li><button type="button" class="place ${i === nextUp ? 'up-next' : ''}" data-i="${i}" ${open ? '' : 'disabled'}>
          <span class="place-art">${placeArt(p.id, { box: '345 20 340 340', key: 'm' })}</span>
          <span class="place-name">${p.name}</span>
          <span class="place-info">${p.pattern}</span>
          <span class="place-info strong">${status}${open ? `, ${gemCount(p)} of ${p.words.length} gems` : ''}</span>
        </button></li>`;
      }).join('')}</ol>
      <div class="den">
        <div class="den-hill"></div>
        <div class="den-pets"><div class="den-dragon">${dragon()}</div>${cats.map(p => `<div class="den-cat" title="${p.cat.name}">${catArt(p.cat.look)}</div>`).join('')}</div>
        <div class="den-side">
          <p class="den-text">${denText(cats.length)}</p>
          <div class="den-buttons">
            ${list.length ? '<button type="button" class="btn" id="list">This week\'s words</button>' : ''}
            ${Save.data.missed.length >= 3 ? '<button type="button" class="btn" id="practice">Practice tricky words</button>' : ''}
            <button type="button" class="btn" id="hoard">Word hoard</button>
            <button type="button" class="btn quiet" id="grownups">Grown-ups</button>
          </div>
        </div>
      </div>
    </div>`);
  $('.places').onclick = e => {
    const b = e.target.closest('.place');
    if (b) placeCard(PLACES[b.dataset.i]);
  };
  $('#hoard').onclick = showHoard;
  $('#grownups').onclick = showGrownups;
  if ($('#list')) $('#list').onclick = () => placeCard(listPlace());
  if ($('#practice')) $('#practice').onclick = () => startSpell(practicePlace());
}

function denText(count) {
  if (count === 0) return `${dragonName()} is ready. Six cats are lost in the wild.`;
  if (count === PLACES.length) return `All six cats are home, and ${dragonName()} is full grown.`;
  return `${dragonName()} is growing stronger. ${PLACES.length - count} ${PLACES.length - count === 1 ? 'cat is' : 'cats are'} still lost.`;
}

function listPlace() {
  return {
    id: 'list', name: "This week's words", pattern: 'Your list', lesson: 'These words were picked just for you.',
    cat: helperCat(), words: Save.data.list.map(w => [w])
  };
}

function practicePlace() {
  return {
    id: 'practice', name: 'Tricky words', pattern: 'Practice',
    cat: helperCat(), words: Save.data.missed.map(w => [w])
  };
}

function helperCat() {
  const home = rescued();
  return (home.length ? home[Math.floor(Math.random() * home.length)] : PLACES[0]).cat;
}

const skyOf = p => PLACE_LOOKS[p.id] ? p.id : 'list';

const STAGES = [
  { name: 'Spell', text: 'Listen to the word, then spell it.', start: p => startSpell(p) },
  { name: 'Fly', text: 'Type the words to break the storm clouds.', start: p => startFly(p) },
  { name: 'Story', text: 'Type the story to bring the cat home.', start: p => startStory(p) }
];

function placeCard(p) {
  const f = flags(p.id);
  const steps = p.story ? STAGES : STAGES.slice(0, 2);
  const next = steps.findIndex((s, i) => !f[i]);
  const open = i => i === 0 || !p.story || Save.data.allOpen || f[i - 1];
  showOverlay(`
    <h2>${p.name}</h2>
    <p>${p.lesson}</p>
    <div class="steps">${steps.map((s, i) => `
      <button type="button" class="step ${f[i] ? 'done' : ''}" data-i="${i}" ${open(i) ? '' : 'disabled'} ${i === Math.max(next, 0) ? 'data-main' : ''}>
        <b>${s.name}</b><span>${s.text}</span><i>${f[i] ? 'Done. Play again?' : open(i) ? 'Ready' : 'Locked'}</i>
      </button>`).join('')}</div>
    <button type="button" class="btn quiet" data-close>Back to the map</button>`, { closable: true });
  $('.steps').onclick = e => {
    const b = e.target.closest('.step');
    if (b) steps[b.dataset.i].start(p);
  };
}

// ---------- Shared by the three games ----------

function playScreen(p, name, extra, board) {
  screen('play', `${p.name}: ${name}`, `
    <div class="play ${name.toLowerCase()}">
      <div class="scene" id="scene">
        ${placeArt(skyOf(p))}
        ${extra}
        <div class="hero" id="hero">${dragon()}</div>
      </div>
      <div class="board">${board}</div>
    </div>`);
}

function replay(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

// Breathe fire from the dragon's mouth to the middle of something in the scene
function breatheFire(target) {
  const scene = $('#scene').getBoundingClientRect();
  const h = $('#hero').getBoundingClientRect();
  const t = target.getBoundingClientRect();
  const x = h.left + h.width * 0.92 - scene.left, y = h.top + h.height * 0.27 - scene.top;
  const dx = t.left + t.width / 2 - scene.left - x, dy = t.top + t.height / 2 - scene.top - y;
  const fire = document.createElement('div');
  fire.className = 'fire';
  fire.style.cssText = `left:${x}px;top:${y}px;width:${Math.hypot(dx, dy)}px;transform:rotate(${Math.atan2(dy, dx)}rad)`;
  fire.innerHTML = flameArt();
  $('#scene').append(fire);
  replay($('#hero'), 'puff');
  Sound.play('fire');
  setTimeout(() => fire.remove(), 520);
}

function finish(p, step, html) {
  Keyboard.hide();
  Sound.play('win');
  const real = PLACES.includes(p);
  if (real) {
    const f = [...flags(p.id)];
    f[step] = true;
    Save.data.done[p.id] = f;
  }
  Save.store();
  const steps = p.story ? 3 : p.id === 'list' ? 2 : 1;
  const next = step + 1 < steps ? STAGES[step + 1] : null;
  showOverlay(`${html}
    <div class="choices">
      ${next ? `<button type="button" class="btn big" data-main id="next">Next: ${next.name}</button>` : ''}
      <button type="button" class="btn ${next ? 'quiet' : 'big'}" ${next ? '' : 'data-main'} id="to-map">Back to the map</button>
    </div>`);
  if (next) $('#next').onclick = () => next.start(p);
  $('#to-map').onclick = () => {
    if (rescued().length === PLACES.length && !Save.data.ended) showEnding();
    else showMap();
  };
}

// ---------- Game 1: spell the word you hear ----------

const ROUND = 6;

function pickRound(p) {
  const all = shuffle(p.words.map(w => w[0]));
  const { missed, hoard } = Save.data;
  const rank = w => missed.includes(w) ? 0 : hoard.includes(w) ? 2 : 1;
  return shuffle(all.sort((a, b) => rank(a) - rank(b)).slice(0, ROUND));
}

function startSpell(p) {
  const words = pickRound(p);
  const total = words.length;
  const queue = words.map(word => ({ word, again: false }));
  const gems = [];
  let lit = 0;
  let cur = null;   // { word, again, slots, locked, misses, helped, study, busy }

  const lanterns = words.map((w, i) => {
    const x = total === 1 ? 55 : 30 + i * (60 / (total - 1));
    const y = 2 + 14 * (1 - Math.pow((x - 60) / 32, 2));
    return `<div class="lantern" style="left:${x}%;top:${y}%">${lanternArt()}</div>`;
  }).join('');

  playScreen(p, 'Spell', `
    <svg class="cord" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M20 -8 Q60 40 100 -8" vector-effect="non-scaling-stroke"/></svg>
    ${lanterns}<div class="stray" id="cat">${catArt(p.cat.look)}</div>`, `
    <p class="sentence" id="sentence"></p>
    <div class="slots" id="slots"></div>
    <p class="note" id="note" role="status"></p>
    <div class="tools">
      <button type="button" class="btn" id="say">Hear it</button>
      <button type="button" class="btn" id="peek">Peek</button>
      <button type="button" class="btn go" id="check">Check</button>
    </div>`);

  const note = text => { $('#note').textContent = text; };

  function moveCat() { $('#cat').style.right = `${3 + (lit / total) * 34}%`; }

  function sayWord() {
    const info = WORD_INFO[cur.word];
    Sound.say(info ? `${cur.word}. ${info.sentence.replace('___', cur.word)} ${cur.word}.` : `${cur.word}. ... ${cur.word}.`);
  }

  function paint(shown) {
    const caret = cur.busy ? -1 : cur.slots.findIndex(s => !s);
    $('#slots').style.setProperty('--n', cur.word.length);
    $('#slots').innerHTML = cur.slots.map((s, i) => {
      const ghost = !s && (shown || cur.study) ? cur.word[i] : '';
      return `<span class="slot ${cur.locked[i] ? 'locked' : ''} ${i === caret ? 'caret' : ''} ${ghost ? 'ghost' : ''}">${s || ghost}</span>`;
    }).join('');
    $('#check').disabled = cur.busy || cur.slots.some(s => !s);
  }

  function peek(ms) {
    const word = cur;
    paint(true);
    later(() => { if (cur === word) paint(); }, ms);
  }

  function nextWord() {
    const item = queue.shift();
    if (!item) { done(); return; }
    const n = item.word.length;
    cur = { ...item, slots: Array(n).fill(''), locked: Array(n).fill(false), misses: 0, helped: false, study: false, busy: false };
    const info = WORD_INFO[cur.word];
    $('#sentence').innerHTML = info ? info.sentence.replace('___', '<span class="blank"></span>') : 'Listen, then spell the word.';
    paint();
    if (Sound.canSpeak) {
      note(cur.again ? 'This one is back for another try.' : '');
      later(sayWord, 250);
    } else {
      // No voice on this device, or the sound is off: show the word, then hide it.
      note('Look at the word. Remember it, then spell it.');
      peek(2200);
      Sound.say(cur.word);
    }
  }

  function check() {
    if (cur.busy || cur.slots.some(s => !s)) return;
    if (cur.slots.join('') === cur.word) { right(); return; }
    cur.misses++;
    cur.helped = true;
    Sound.play('miss');
    replay($('#slots'), 'shake');
    if (!Save.data.missed.includes(cur.word)) Save.data.missed.push(cur.word);
    Save.data.hoard = Save.data.hoard.filter(w => w !== cur.word);
    if (cur.misses >= 3) {
      cur.study = true;
      cur.slots.fill('');
      cur.locked.fill(false);
      note('This is a tricky one. Copy the word, and it will come back later.');
    } else {
      cur.slots.forEach((s, i) => {
        cur.locked[i] = s === cur.word[i];
        if (!cur.locked[i]) cur.slots[i] = '';
      });
      const hint = WORD_INFO[cur.word]?.hint;
      const some = cur.locked.some(Boolean);
      note(cur.misses === 2 && hint ? hint : some ? 'Close! The gold letters are right. Fix the rest.' : 'Not yet. Listen again and take your time.');
    }
    paint();
    if (Sound.canSpeak) later(sayWord, 500);
  }

  function right() {
    cur.busy = true;
    cur.locked.fill(true);
    cur.study = false;
    paint();
    $('#slots').classList.add('hot');
    const { word, again, helped } = cur;
    const comesBack = helped && !again;
    const lantern = document.querySelectorAll('.lantern')[lit];
    if (!helped) {
      Save.data.missed = Save.data.missed.filter(w => w !== word);
      if (!Save.data.hoard.includes(word)) { Save.data.hoard.push(word); gems.push(word); }
    }
    if (comesBack) {
      queue.push({ word, again: true });
      note(`Yes, that is ${word}. You will see it once more.`);
      Sound.play('good');
    } else {
      note(gems.includes(word) ? `Yes! The word ${word} is now a gem.` : 'Yes! That lit a lantern.');
      Sound.play('good');
      breatheFire(lantern);
      later(() => { lantern.classList.add('lit'); lit++; moveCat(); }, 260);
    }
    Save.store();
    later(() => { $('#slots').classList.remove('hot'); nextWord(); }, comesBack ? 1700 : 1500);
  }

  function done() {
    finish(p, 0, `
      <div class="card-art">${catArt(p.cat.look)}</div>
      <h2>All the lanterns are lit!</h2>
      <p>${p.story && !flags(p.id)[2] ? `${p.cat.name} has seen the light.` : `${p.cat.name} is proud of you.`}</p>
      ${gems.length ? `<p>New gems for ${dragonName()}:</p><div class="gem-row">${gems.map((w, i) => `<span class="gem">${gemArt(i)}<b>${w}</b></span>`).join('')}</div>` : ''}`);
  }

  function press(k) {
    if (!cur || cur.busy) return;
    if (k === 'Enter') { check(); return; }
    if (k === 'Backspace') {
      for (let i = cur.slots.length - 1; i >= 0; i--) {
        if (cur.slots[i] && !cur.locked[i]) { cur.slots[i] = ''; break; }
      }
      paint();
      return;
    }
    const ch = k.toLowerCase();
    const at = cur.slots.findIndex(s => !s);
    if (!/^[a-z]$/.test(ch) || at < 0) return;
    cur.slots[at] = ch;
    Sound.play('key');
    paint();
  }

  $('#say').onclick = () => { if (!cur.busy) sayWord(); };
  $('#peek').onclick = () => {
    if (cur.busy) return;
    cur.helped = true;
    note('Take a good look.');
    peek(1800);
  };
  $('#check').onclick = check;
  if (!Sound.on) $('#say').disabled = true;

  Keyboard.show(press);
  moveCat();
  nextWord();
}

// ---------- Game 2: type the words on the storm clouds ----------

function startFly(p) {
  const base = p.words.map(w => w[0]);
  const queue = shuffle(base);
  while (queue.length < 12 && base.length > 3) queue.push(...shuffle(base).slice(0, 12 - queue.length));
  queue.length = Math.min(queue.length, 12);
  const total = queue.length;
  const most = PLACES.indexOf(p) >= 0 && PLACES.indexOf(p) < 2 ? 2 : 3;
  const clouds = [];
  let target = null;
  let popped = 0, typedLetters = 0, typedMs = 0, slips = 0;
  let pace = 0.045;  // share of the sky crossed each second
  let wait = 0;
  let last = performance.now();

  playScreen(p, 'Fly', '<div class="sky" id="sky"></div>', `
    <p class="sentence" id="fly-note">The storm is hiding words in its clouds. Type a word to burn its cloud away.</p>
    <p class="note" id="note" role="status">0 of ${total} clouds popped</p>`);
  $('#hero').classList.add('flying');

  function spawn() {
    const free = [0, 1, 2].filter(l => !clouds.some(c => c.lane === l));
    // No two clouds in the sky start with the same letter, so the first key picks one.
    const at = queue.findIndex(w => !clouds.some(c => c.word[0] === w[0]));
    if (at < 0 || !free.length) return;
    const [word] = queue.splice(at, 1);
    const el = document.createElement('div');
    el.className = 'cloud';
    const lane = shuffle(free)[0];
    el.style.top = `${4 + lane * 31}%`;
    $('#sky').append(el);
    const c = { word, el, lane, typed: 0, x: calm.matches ? 0.55 : 1, dir: -1, started: 0 };
    clouds.push(c);
    paint(c);
    place(c);
    guide();
  }

  function paint(c) {
    c.el.classList.toggle('target', c === target);
    c.el.innerHTML = `<i></i><i></i><i></i><span><b>${c.word.slice(0, c.typed)}</b>${c.word.slice(c.typed)}</span>`;
  }

  function place(c) {
    const sky = $('#sky');
    const room = sky.clientWidth - c.el.offsetWidth;
    c.el.style.transform = `translateX(${c.x * room}px)`;
  }

  function guide() {
    const c = target || [...clouds].sort((a, b) => a.x - b.x)[0];
    Keyboard.guide(c ? c.word[c.typed] : null);
  }

  function tick(now) {
    const dt = Math.min(now - last, 60) / 1000;
    last = now;
    wait -= dt;
    if (queue.length && clouds.length < most && (wait <= 0 || !clouds.length)) {
      spawn();
      wait = 3;
    }
    for (const c of clouds) {
      if (!calm.matches) c.x += c.dir * pace * dt * (c.dir > 0 ? 5 : 1);
      // A cloud that gets close is blown back. Nothing is lost.
      if (c.x <= 0) { c.x = 0; c.dir = 1; pace = Math.max(0.03, pace * 0.85); replay($('#hero'), 'puff'); }
      if (c.x >= 1) { c.x = 1; c.dir = -1; }
      place(c);
    }
    frame = requestAnimationFrame(tick);
  }

  function pop(c) {
    clouds.splice(clouds.indexOf(c), 1);
    target = null;
    popped++;
    typedMs += performance.now() - c.started;
    typedLetters += c.word.length - 1;
    if (c.x > 0.5) pace = Math.min(0.1, pace * 1.06);
    breatheFire(c.el);
    c.el.classList.add('pop');
    setTimeout(() => c.el.remove(), 420);
    $('#note').textContent = `${popped} of ${total} clouds gone`;
    guide();
    if (popped === total) later(done, 900);
  }

  function done() {
    cancelAnimationFrame(frame);
    const speed = Math.round(typedLetters / 5 / (typedMs / 60000)) || 0;
    const best = Save.data.bestSpeed;
    if (speed > best) Save.data.bestSpeed = speed;
    finish(p, 1, `
      <div class="card-art">${dragon()}</div>
      <h2>The sky is clear!</h2>
      <p>You typed ${total} words at about <b>${speed} words a minute</b>${slips === 0 ? ' with no slips at all' : ''}.</p>
      <p>${best && speed > best ? `That is your fastest flight yet. Your old best was ${best}.` : best ? `Your best is ${best}.` : 'Getting the letters right matters more than going fast.'}</p>`);
  }

  Keyboard.show(k => {
    if (k === 'Backspace') {
      if (target) { const t = target; t.typed = 0; target = null; paint(t); guide(); }
      return;
    }
    const ch = k.toLowerCase();
    if (!/^[a-z]$/.test(ch)) return;
    if (!target) {
      target = clouds.find(c => c.word[0] === ch) || null;
      if (target) target.started = performance.now();
    }
    if (!target) { if (clouds.length) { slips++; Sound.play('miss'); } return; }
    if (target.word[target.typed] !== ch) {
      slips++;
      Sound.play('miss');
      replay(target.el, 'nope');
      return;
    }
    target.typed++;
    Sound.play('key');
    paint(target);
    if (target.typed === target.word.length) pop(target);
    else guide();
  });
  frame = requestAnimationFrame(tick);
}

// ---------- Game 3: type the story ----------

function startStory(p) {
  let line = 0, at = 0, busy = false;

  playScreen(p, 'Story', `<div class="stray" id="cat">${catArt(p.cat.look)}</div>`, `
    <div class="story" id="story"></div>
    <p class="note" id="note" role="status">Type each line just the way it looks.</p>`);

  function paint() {
    $('#story').innerHTML = p.story.map((text, l) => {
      let i = 0;
      const body = text.split(/(?<= )/).map(word =>
        `<span class="w">${[...word].map(ch => {
          const n = i++;
          const cls = l < line || l === line && n < at ? 'ok' : l === line && n === at && !busy ? 'at' : '';
          return `<span class="${cls}">${ch === ' ' ? '&nbsp;' : ch}</span>`;
        }).join('')}</span>`).join('');
      return `<p class="${l === line ? 'now' : l < line ? 'past' : 'soon'}">${body}</p>`;
    }).join('');
    Keyboard.guide(busy ? null : p.story[line]?.[at]);
  }

  function moveCat() { $('#cat').style.right = `${3 + (line / p.story.length) * 40}%`; }

  Keyboard.show(k => {
    if (busy || k.length !== 1) return;
    const want = p.story[line][at];
    const capital = want !== want.toLowerCase();
    if (k !== want && (capital || k.toLowerCase() !== want)) {
      Sound.play('miss');
      replay($('.at'), 'nope');
      $('#note').textContent = capital && k === want.toLowerCase() ? 'Right letter! This one needs a capital, so use Shift.'
        : want === ' ' ? 'Press the space bar between words.'
        : /[a-z]/i.test(want) ? 'Look for the glowing key.' : 'Do not forget the mark at the end.';
      return;
    }
    Sound.play('key');
    $('#note').textContent = '';
    at++;
    if (at < p.story[line].length) { paint(); return; }
    busy = true;
    Sound.play('good');
    if (Sound.canSpeak) Sound.say(p.story[line]);
    line++;
    at = 0;
    paint();
    moveCat();
    later(() => {
      if (line < p.story.length) { busy = false; paint(); } else bringHome();
    }, 1500);
  }, { sentences: true });

  function bringHome() {
    const first = !flags(p.id)[2];
    const f = [...flags(p.id)];
    f[2] = true;
    Save.data.done[p.id] = f;
    const left = PLACES.length - rescued().length;
    finish(p, 2, `
      <div class="card-art pair">${dragon()}${catArt(p.cat.look)}</div>
      <h2>${p.cat.name} is home!</h2>
      <p>${!first ? `${p.cat.name} loves hearing that story again.`
        : left ? `${dragonName()} grew, too. ${left} ${left === 1 ? 'cat' : 'cats'} to go.`
        : `That is all six cats. ${dragonName()} is a full-grown dragon now.`}</p>`);
  }

  paint();
  moveCat();
}

function showEnding() {
  Save.data.ended = true;
  Save.store();
  screen('intro', 'The end', `
    <section class="intro">
      <div class="ending">${stormArt('calm')}<div class="ending-pets">${dragon()}${PLACES.map(p => catArt(p.cat.look)).join('')}</div></div>
      <h1>The storm gave the words back.</h1>
      <p>Grumble had never learned to read. He only wanted to know how the stories ended. Now he drifts over the valley each night, and Violet reads to him by firelight.</p>
      <p>There are still gems to win. Return to any place to claim the rest of its words.</p>
      <button type="button" class="btn big" id="go">Back to the map</button>
    </section>`);
  Sound.play('win');
  $('#go').onclick = showMap;
}

// ---------- Word hoard ----------

function showHoard() {
  const { hoard } = Save.data;
  const known = new Set(Object.keys(WORD_INFO));
  const extra = hoard.filter(w => !known.has(w));
  const gem = (w, i) => hoard.includes(w)
    ? `<button type="button" class="gem" data-word="${w}">${gemArt(i)}<b>${w}</b></button>`
    : '<span class="gem empty"><span class="hole"></span></span>';
  screen('hoard', 'Word hoard', `
    <div class="hoard">
      <h1>${hoard.length ? `${dragonName()} has ${hoard.length} ${hoard.length === 1 ? 'gem' : 'gems'}` : 'No gems yet'}</h1>
      <p>Spell a word with no peeking and no misses to win its gem. Tap a gem to hear it.</p>
      ${PLACES.map(p => `<section><h2>${p.name}</h2><div class="gem-row">${p.words.map((w, i) => gem(w[0], i)).join('')}</div></section>`).join('')}
      ${extra.length ? `<section><h2>From your own lists</h2><div class="gem-row">${extra.map(gem).join('')}</div></section>` : ''}
    </div>`);
  stage.firstElementChild.onclick = e => {
    const b = e.target.closest('[data-word]');
    if (!b) return;
    const info = WORD_INFO[b.dataset.word];
    Sound.say(b.dataset.word + (info ? `. ${info.sentence.replace('___', b.dataset.word)}` : ''));
  };
}

// ---------- Grown-ups ----------

function showGrownups() {
  const d = Save.data;
  showOverlay(`
    <h2>For grown-ups</h2>
    <label for="words"><b>This week's spelling words</b></label>
    <p>Type or paste up to 25 single words. They show up on the map as an extra place to play.</p>
    <textarea id="words" rows="4" spellcheck="true" autocapitalize="off">${d.list.join(', ')}</textarea>
    <p id="words-note" class="note" role="status"></p>
    <p><b>Words to work on:</b> ${d.missed.length ? d.missed.join(', ') : 'none right now'}</p>
    <label class="check"><input type="checkbox" id="all-open" ${d.allOpen ? 'checked' : ''}> Open every place now, in any order</label>
    <div class="choices">
      <button type="button" class="btn" id="save-words">Save</button>
      <button type="button" class="btn quiet" data-close>Cancel</button>
      <button type="button" class="btn quiet danger" id="reset">Start over</button>
    </div>`, { closable: true });

  $('#save-words').onclick = () => {
    const parts = $('#words').value.split(/[\s,;]+/).map(w => w.toLowerCase()).filter(Boolean);
    const good = [...new Set(parts.filter(w => /^[a-z]{2,14}$/.test(w)))];
    const bad = parts.filter(w => !/^[a-z]{2,14}$/.test(w));
    d.list = good.slice(0, 25);
    d.allOpen = $('#all-open').checked;
    Save.store();
    if (bad.length || good.length > 25) {
      $('#words').value = d.list.join(', ');
      $('#words-note').textContent = bad.length
        ? `Saved, but these were left out: ${bad.join(', ')}. Words need 2 to 14 letters and no marks.`
        : 'Saved the first 25 words.';
      $('[data-close]', overlay).onclick = showMap;
      return;
    }
    showMap();
  };
  $('#reset').onclick = e => {
    if (!e.currentTarget.dataset.sure) {
      e.currentTarget.dataset.sure = 'yes';
      e.currentTarget.textContent = 'Erase the dragon, cats and gems?';
      return;
    }
    Save.data = Save.fresh();
    Save.store();
    introStory();
  };
}

// ---------- Go ----------

(async () => {
  screen('intro', 'Dragon Spelling', '<p class="loading">Waking up...</p>');
  await Save.load();
  if (Save.data.color && Save.data.nameIndex !== null) showMap();
  else introStory();
})();
