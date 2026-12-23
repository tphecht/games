// A pet care game with no way to lose. Each girl's game supplies the pets, words,
// shop and difficulty, then calls PetGame.start(config). See README.md in this folder.

const PetGame = (() => {
  const $ = sel => document.querySelector(sel);
  const CARE = {
    feed: { need: 'food', label: 'Feed', icon: '<path d="M6 30 H54 L48 50 H12Z" fill="#4fb3bf"/><path d="M12 30 C12 16 24 20 25 14 C32 8 38 16 37 20 C46 16 50 24 49 30Z" fill="#f2604c"/>' },
    wash: { need: 'clean', label: 'Wash', icon: '<circle cx="24" cy="34" r="17" fill="#bfe8f7"/><circle cx="44" cy="18" r="10" fill="#e3d6ff"/><circle cx="47" cy="44" r="7" fill="#ffd3dc"/><path d="M15 30 q3 -7 10 -7" fill="none"/>' },
    play: { need: 'fun', label: 'Play', icon: '<circle cx="30" cy="30" r="23" fill="#ffc53d"/><path d="M9 21 C24 26 38 20 44 11 M10 42 C24 32 42 34 52 38" fill="none"/>' },
    bed: { need: 'rest', label: 'Bedtime', icon: '<path d="M40 7 A25 25 0 1 0 54 41 A21 21 0 0 1 40 7Z" fill="#9470e8"/>' },
    tricks: { need: null, label: 'Tricks', icon: '<path d="M30 5 L37 22 L55 23 L41 35 L46 53 L30 43 L14 53 L19 35 L5 23 L23 22Z" fill="#5fb56a"/>' }
  };
  const NEEDS = ['food', 'clean', 'fun', 'rest'];
  const STAGES = [{ at: 0, name: 'baby' }, { at: 18, name: 'big kid' }, { at: 50, name: 'all grown up' }];
  const MOST_PETS = 6;
  const SLOTS = ['head', 'neck'];           // worn by a pet
  const DECOR = ['rug', 'corner', 'room'];  // shared by all the pets

  let cfg, data, timers = [], keyHandler = null, tapHandler = null;

  const icon = body => `<svg viewBox="0 0 60 60" aria-hidden="true"><g stroke="var(--ink)" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
  const coin = '<svg class="coin" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="#ffc53d" stroke="var(--ink)" stroke-width="3.5"/><path d="M20 11 L22.7 17 L29 17.5 L24 21.7 L25.8 28 L20 24.5 L14.2 28 L16 21.7 L11 17.5 L17.3 17Z" fill="var(--ink)"/></svg>';
  // With cfg.icons, buttons get a picture as well as their word, for a child who can't read yet.
  const PICS = {
    back: '<path d="M27 10 L8 30 L27 50 M10 30 H52" fill="none" stroke-width="8"/>',
    home: '<path d="M30 8 L6 31 H14 V52 H46 V31 H54Z" fill="#ffc53d"/>',
    sound: '<path d="M8 22 V38 H18 L32 50 V10 L18 22Z" fill="#fff"/><path d="M41 21 q8 9 0 18 M48 13 q14 17 0 34" fill="none"/>',
    mute: '<path d="M8 22 V38 H18 L32 50 V10 L18 22Z" fill="#fff"/><path d="M41 22 L56 38 M56 22 L41 38" fill="none"/>',
    again: '<path d="M8 10 H52 V40 H30 L18 52 V40 H8Z" fill="#fff"/><path d="M19 21 H41 M19 30 H35" fill="none"/>',
    shop: '<path d="M12 22 H48 L52 54 H8Z" fill="#f4769b"/><path d="M20 28 V18 a10 10 0 0 1 20 0 V28" fill="none"/>',
    pets: '<ellipse cx="30" cy="40" rx="14" ry="11" fill="#9470e8"/><circle cx="12" cy="27" r="6" fill="#9470e8"/><circle cx="24" cy="15" r="6" fill="#9470e8"/><circle cx="38" cy="15" r="6" fill="#9470e8"/><circle cx="49" cy="27" r="6" fill="#9470e8"/>',
    plus: '<path d="M30 10 V50 M10 30 H50" fill="none" stroke-width="10"/>',
    yes: '<path d="M10 32 L24 46 L50 14" fill="none" stroke-width="9"/>',
    no: '<path d="M14 14 L46 46 M46 14 L14 46" fill="none" stroke-width="9"/>',
    gift: '<path d="M8 26 H52 V54 H8Z" fill="#f4769b"/><path d="M5 16 H55 V28 H5Z" fill="#ffb3cc"/><path d="M30 16 V54 M30 16 C10 14 14 2 22 4 Q29 6 30 16 C50 14 46 2 38 4 Q31 6 30 16" fill="#ffc53d"/>'
  };
  // A game can swap the wording of a line with cfg.lines[id]. NAME becomes the pet's name.
  function line(id, usual) {
    const text = cfg.lines?.[id] || usual;
    return (Array.isArray(text) ? text[Math.floor(Math.random() * text.length)] : text).replace('NAME', name(pet()));
  }
  const careLabel = id => cfg.careLabels?.[id] || CARE[id].label;
  const careIcon = id => icon(cfg.careIcons?.[id] || CARE[id].icon);
  // Names before this position still work for pets that have them, but are no longer offered.
  const offered = i => cfg.namesFrom?.[i] || 0;
  const label = (pic, word) => cfg.icons ? `<span class="pic-icon">${icon(PICS[pic])}</span><span class="word">${word}</span>` : word;
  const starRow = n => `<div class="stars" role="img" aria-label="${n} of 3 stars">${[0, 1, 2].map(i => `<svg viewBox="0 0 60 60" class="${i < n ? 'won' : ''}" style="animation-delay:${0.15 + i * 0.25}s"><path d="M30 5 L37 22 L55 23 L41 35 L46 53 L30 43 L14 53 L19 35 L5 23 L23 22Z"/></svg>`).join('')}</div>`;

  const today = () => new Date().toLocaleDateString('en-CA');
  const item = id => cfg.items.find(i => i.id === id);
  const pet = () => data.pets[data.current];
  const kind = p => cfg.kinds.find(k => k.id === p.kind);
  const name = p => p.name.map((n, i) => cfg.names[i][n]).join(' ');
  const stageOf = p => STAGES.findLastIndex(s => p.stars >= s.at);
  const grow = p => Math.min(1, p.stars / STAGES[2].at);
  // Each pet that grows out of being a baby makes room for one more.
  const canAdopt = () => data.pets.length < Math.min(MOST_PETS, 1 + data.pets.filter(p => stageOf(p) >= 1).length);

  // ---------- Saving ----------

  const fresh = () => ({
    version: 1, coins: 0, owned: [], pets: [], current: 0,
    decor: { rug: null, corner: null, room: cfg.items.find(i => i.slot === 'room').id },
    day: { date: '', done: [], gift: false }
  });

  // Saved data can come from anywhere, so only keep the parts that make sense.
  function clean(raw) {
    const d = fresh();
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.pets)) return d;
    const count = n => Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
    d.coins = count(raw.coins);
    if (Array.isArray(raw.owned)) d.owned = [...new Set(raw.owned.filter(item))];
    for (const slot of DECOR) if (item(raw.decor?.[slot])?.slot === slot) d.decor[slot] = raw.decor[slot];
    d.pets = raw.pets.slice(0, MOST_PETS).flatMap(p => {
      const k = cfg.kinds.find(x => x.id === p?.kind);
      if (!k || !Object.hasOwn(k.looks, p.look) || !Array.isArray(p.name) || !cfg.names.every((list, i) => list[p.name[i]])) return [];
      const out = { kind: k.id, look: p.look, name: cfg.names.map((_, i) => p.name[i]), stars: count(p.stars), needs: {}, wear: {}, at: count(p.at) || Date.now() };
      for (const n of NEEDS) out.needs[n] = Math.min(1, Math.max(0.2, Number(p.needs?.[n]) || 0.5));
      for (const s of SLOTS) out.wear[s] = item(p.wear?.[s])?.slot === s ? p.wear[s] : null;
      out.tricks = Array.isArray(p.tricks) ? Object.keys(Activities.TRICKS).filter(t => p.tricks.includes(t)) : [];
      return [out];
    });
    d.current = d.pets[raw.current] ? raw.current : 0;
    if (raw.day && raw.day.date === today()) {
      d.day = { date: today(), done: Object.keys(CARE).filter(c => raw.day.done?.includes?.(c)), gift: !!raw.day.gift };
    }
    return d;
  }

  const localKey = () => `${cfg.section}-${cfg.gameId}`;
  async function load() {
    let raw = null;
    try {
      raw = window.GameProgress ? await GameProgress.load(cfg.section, cfg.gameId) : JSON.parse(localStorage.getItem(localKey()));
    } catch (e) { /* nothing saved, or storage is blocked */ }
    data = clean(raw);
  }
  function save() {
    if (window.GameProgress) GameProgress.save(cfg.section, cfg.gameId, data);
    else try { localStorage.setItem(localKey(), JSON.stringify(data)); } catch (e) { /* storage is blocked */ }
  }

  // Needs dip slowly while she is away, but never below a little hungry or a little sleepy.
  function passTime() {
    const now = Date.now();
    let longest = 0;
    for (const p of data.pets) {
      const hours = Math.max(0, now - p.at) / 3600000;
      longest = Math.max(longest, hours);
      for (const n of NEEDS) p.needs[n] = Math.max(0.2, p.needs[n] - hours * 0.07);
      p.at = now;
    }
    if (data.day.date !== today()) data.day = { date: today(), done: [], gift: false };
    return longest;
  }

  // ---------- Drawing ----------

  // The drawing and what it is wearing. A kind can have a second drawing for walking.
  function bodyHTML(p, walking) {
    const k = kind(p), g = grow(p), pose = walking && k.walk || k;
    const spots = pose.wear(g);
    const worn = SLOTS.map(slot => {
      const it = item(p.wear[slot]);
      if (!it) return '';
      const [x, y, w, turn] = spots[slot];
      return `<span class="worn ${slot}" style="left:${x / k.box[0] * 100}%;top:${y / k.box[1] * 100}%;width:${w / k.box[0] * 100}%;--turn:${turn}deg">${it.art}</span>`;
    }).join('');
    return pose.art(p.look, g) + worn;
  }
  function petHTML(p) {
    const k = kind(p);
    return `<div class="pet gait-${k.gait || 'walk'} ${k.faces === 'left' ? 'faces-left' : ''}" style="aspect-ratio:${k.box[0]}/${k.box[1]};--grow:${0.74 + 0.26 * grow(p)}"><div class="pet-move">${bodyHTML(p)}</div></div>`;
  }

  function roomHTML(p) {
    const decor = slot => { const it = item(data.decor[slot]); return it ? `<div class="decor ${slot}">${it.art}</div>` : ''; };
    return `<div class="scene" id="scene"><div class="room-art">${item(data.decor.room).art}</div>${decor('corner')}${decor('rug')}
      <button type="button" class="pet-spot" id="pet" aria-label="Pet ${name(p)}">${petHTML(p)}</button></div>`;
  }

  function screen(id, title, html) {
    timers.forEach(clearTimeout);
    timers = [];
    keyHandler = tapHandler = null;
    Sound.hush();
    if (typeof Keyboard !== 'undefined') Keyboard.hide?.(); // browsers have a Keyboard of their own
    closeCard();
    document.body.dataset.screen = id;
    $('#where').textContent = title;
    const inside = id !== 'home' && !(id === 'adopt' && !data.pets.length);
    $('#back').hidden = !inside;
    $('#home').hidden = inside;
    $('#coins').innerHTML = `${coin}<span>${data.coins}</span>`;
    $('#coins').setAttribute('aria-label', `${data.coins} coins`);
    $('#stage').innerHTML = html;
    scrollTo(0, 0);
  }

  function card(html) {
    $('#overlay').innerHTML = `<div class="card" role="dialog" aria-modal="true" tabindex="-1">${html}</div>`;
    $('#overlay').hidden = false;
    $('#stage').inert = true;
    // A short wait, so a key she is still pressing does not skip the card.
    setTimeout(() => ($('#overlay [data-main]') || $('#overlay .card'))?.focus(), 450);
  }
  function closeCard() {
    $('#overlay').hidden = true;
    $('#overlay').innerHTML = '';
    $('#stage').inert = false;
  }

  // Everything the game says goes through here. A game can pass its own say(text).
  let said = '';
  function speak(text) {
    said = text;
    if (cfg.say) cfg.say(text);
    else if (cfg.readAloud) Sound.say(text);
  }

  // With countCoins, prices are drawn as coins to count instead of a number.
  const coins = n => cfg.countCoins ? `<span class="coin-row" role="img" aria-label="${n} coins">${coin.repeat(n)}</span>` : `${coin}${n}`;

  function tell(text) {
    const el = $('#tell');
    if (el) el.textContent = text;
    speak(text);
  }

  // ---------- Choosing a pet ----------

  function adopt() {
    screen('adopt', 'Pick a pet', `<section class="chooser"><h1 id="tell"></h1>
      <div class="picks">${cfg.kinds.map(k => `<button type="button" class="pick" data-id="${k.id}"><span class="pick-art">${k.art(Object.keys(k.looks)[0], 0)}</span><b>${k.name}</b></button>`).join('')}</div></section>`);
    tell(data.pets.length ? 'Who is joining the family?' : cfg.lines?.choose || 'Who would you like to take care of?');
    $('.picks').onclick = e => { const b = e.target.closest('.pick'); if (b) adoptLook(cfg.kinds.find(k => k.id === b.dataset.id)); };
  }

  function adoptLook(k) {
    screen('adopt', k.name, `<section class="chooser"><h1 id="tell"></h1>
      <div class="picks">${Object.entries(k.looks).map(([id, label]) => `<button type="button" class="pick" data-id="${id}"><span class="pick-art">${k.art(id, 0)}</span><b>${label}</b></button>`).join('')}</div>
      <button type="button" class="btn quiet" id="other">${label('back', 'Pick a different pet')}</button></section>`);
    tell('Which one is yours?');
    $('.picks').onclick = e => { const b = e.target.closest('.pick'); if (b) adoptName(k, b.dataset.id); };
    $('#other').onclick = adopt;
  }

  function adoptName(k, look) {
    const p = { kind: k.id, look, name: cfg.names.map((list, i) => offered(i) + Math.floor(Math.random() * (list.length - offered(i)))), stars: 0, needs: { food: 0.45, clean: 0.55, fun: 0.6, rest: 0.7 }, wear: { head: null, neck: null }, tricks: [], at: Date.now() };
    screen('adopt', 'Pick a name', `<section class="chooser"><div class="name-pet">${petHTML(p)}</div><h1 id="tell"></h1>
      ${cfg.names.map((list, i) => `<div class="chips" data-part="${i}">${list.map((n, j) => j < offered(i) ? '' : `<button type="button" class="chip" data-j="${j}">${n}</button>`).join('')}</div>`).join('')}
      <button type="button" class="btn big" id="keep">${label('home', 'Take me home')}</button></section>`);
    const paint = () => {
      document.querySelectorAll('.chips').forEach(row => row.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', +c.dataset.j === p.name[row.dataset.part])));
      $('#tell').textContent = name(p);
    };
    $('.chooser').onclick = e => {
      const c = e.target.closest('.chip');
      if (!c) return;
      p.name[c.closest('.chips').dataset.part] = +c.dataset.j;
      paint();
      speak(name(p));
    };
    $('#keep').onclick = () => {
      data.pets.push(p);
      data.current = data.pets.length - 1;
      save();
      Sound.play('win');
      home(`Hi! I'm ${name(p)}.`);
    };
    paint();
    speak(cfg.icons ? 'Tap a name to hear it. Then tap the house to take me home.' : 'Pick a name.');
  }

  // ---------- Home ----------

  // The day's four jobs as pictures, ticked off on the way to a gift
  const giftRow = () => `<span class="gift-row" role="img" aria-label="Do all four to get a gift">${Object.keys(CARE).filter(c => CARE[c].need).map(c =>
    `<span class="${data.day.done.includes(c) ? 'done' : ''}">${icon(CARE[c].icon)}${data.day.done.includes(c) ? `<i>${icon(PICS.yes)}</i>` : ''}</span>`).join('')}<b>=</b><span class="${data.day.gift ? 'done' : ''}">${icon(PICS.gift)}${data.day.gift ? `<i>${icon(PICS.yes)}</i>` : ''}</span></span>`;

  const WANTS = { food: "I'm hungry.", clean: 'I need a bath.', fun: "Let's play!", rest: "I'm sleepy." }; // cfg.lines: food, clean, fun, rest

  function mood(p) {
    const low = [...NEEDS].sort((a, b) => p.needs[a] - p.needs[b])[0];
    return p.needs[low] < 0.6 ? line(low, WANTS[low]) : line('happy', ['I love you!', 'This is the best day.', 'I feel great!']);
  }

  function home(line) {
    passTime();
    const p = pet();
    const left = Object.keys(CARE).filter(c => CARE[c].need && !data.day.done.includes(c));
    screen('home', name(p), `
      <div class="main">
        ${roomHTML(p)}
        <p class="bubble-talk" id="tell"></p>
        <div class="side-buttons">
          <button type="button" class="btn" id="shop" aria-label="Shop">${label('shop', 'Shop')}</button>
          <button type="button" class="btn" id="pets">${canAdopt() ? label('plus', 'New pet!') : label('pets', 'Pets')}</button>
        </div>
      </div>
      <div class="care">
        ${Object.entries(CARE).map(([id, c]) => {
          const v = c.need ? p.needs[c.need] : p.tricks.length / Object.keys(Activities.TRICKS).length;
          const text = c.need ? `${Math.round(v * 100)}%` : `${p.tricks.length} learned`;
          return `<button type="button" class="care-btn ${c.need && v < 0.6 ? 'wants' : ''}" data-id="${id}">
            ${careIcon(id)}<b>${careLabel(id)}</b><span class="meter" role="img" aria-label="${text}"><i style="width:${Math.max(4, v * 100)}%"></i></span></button>`;
        }).join('')}
      </div>
      <p class="today">${cfg.icons ? giftRow() : data.day.gift ? 'You got your gift today. Come back tomorrow for another one.' : `${left.map(careLabel).join(', ')}: do ${left.length === 4 ? 'all four' : left.length === 1 ? 'this' : 'these'} today to get a gift.`}</p>`);
    tell(line || mood(p));
    $('.care').onclick = e => { const b = e.target.closest('.care-btn'); if (b) start(b.dataset.id); };
    $('#shop').onclick = () => shop();
    $('#pets').onclick = family;
    $('#pet').onclick = () => {
      Sound.play('purr');
      settle();
      hearts();
      act(p.tricks.length ? p.tricks[Math.floor(Math.random() * p.tricks.length)] : 'nuzzle');
    };
    const settle = roam(p);
  }

  // ---------- Pottering about at home ----------

  // The pet strolls, looks around, sniffs, stretches and naps by itself.
  // Returns a function that makes it stop where it is for a moment, for when it is petted.
  function roam(p) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
    const spot = $('#pet'), scene = $('#scene'), body = spot.querySelector('.pet'), mover = spot.querySelector('.pet-move');
    const k = kind(p);
    let turn = 0, place = 50, walking = false;
    const between = (a, b) => a + Math.random() * (b - a);
    // Each new thing to do cancels whatever was still waiting to happen.
    const soon = (seconds, fn) => { const mine = turn; timers.push(setTimeout(() => { if (mine === turn && spot.isConnected) fn(); }, seconds * 1000)); };
    const face = way => body.classList.toggle('turned', (way < 0) !== (k.faces === 'left'));

    function stand() {
      if (walking && k.walk) mover.innerHTML = bodyHTML(p);
      walking = false;
      body.classList.remove('walking', 'asleep');
      mover.className = 'pet-move';
    }
    function stroll() {
      const wide = scene.clientWidth, half = body.getBoundingClientRect().width / 2 + 6;
      // Not far behind the shop buttons, which would hide its face. On a small screen its back end may leave the room a little.
      const buttons = $('.side-buttons').getBoundingClientRect().left - scene.getBoundingClientRect().left;
      const most = Math.max(45, Math.min(wide - half, buttons - half * 0.8) / wide * 100);
      const least = Math.min(half / wide * 100, most - 12);
      let to = between(least, most);
      if (Math.abs(to - place) < (most - least) / 3) to = place > 50 ? least + (place - least) * 0.3 : most - (most - place) * 0.3;
      const far = Math.abs(to - place) / 100 * wide;
      if (far < 12) { potter(); return; }
      const seconds = far / (body.getBoundingClientRect().height * 0.38);
      face(to - place);
      if (k.walk) mover.innerHTML = bodyHTML(p, true);
      walking = true;
      body.classList.add('walking');
      spot.style.transition = `left ${seconds}s linear, bottom ${seconds}s linear`;
      spot.style.left = `${to}%`;
      spot.style.bottom = `${between(3, 12)}%`;
      place = to;
      soon(seconds, () => { stand(); rest(); });
    }
    function move(name, seconds) {
      act(name);
      soon(seconds, () => { stand(); rest(); });
    }
    function look() {
      const now = body.classList.contains('turned');
      body.classList.toggle('turned');
      soon(between(1, 1.8), () => { body.classList.toggle('turned', now); rest(); });
    }
    function nap() {
      body.classList.add('asleep');
      soon(between(4, 7), () => { stand(); move('stretch', 1.4); });
    }
    function potter() {
      const tired = p.needs.rest < 0.6;
      const roll = Math.random();
      if (roll < 0.55) stroll();
      else if (roll < 0.67) look();
      else if (roll < 0.79) move('sniff', 1.8);
      else if (roll < 0.9) move('stretch', 1.4);
      else if (tired || roll > 0.96) nap();
      else stroll();
    }
    function blink() {
      body.classList.add('blink');
      timers.push(setTimeout(() => body.classList.remove('blink'), 140), setTimeout(blink, between(2400, 5500)));
    }
    const rest = () => soon(between(1.2, 3.2), potter);

    if (k.blinks !== false) timers.push(setTimeout(blink, 2000));
    soon(1.6, stroll);
    return () => {
      turn++;
      const at = (spot.getBoundingClientRect().left + spot.offsetWidth / 2 - scene.getBoundingClientRect().left) / scene.clientWidth * 100;
      const low = getComputedStyle(spot).bottom;
      spot.style.transition = 'none';
      spot.style.left = `${place = at}%`;
      spot.style.bottom = low;
      stand();
      soon(2.6, () => { stand(); rest(); });
    };
  }

  function hearts() {
    const scene = $('#scene').getBoundingClientRect(), at = $('#pet').getBoundingClientRect();
    const middle = (at.left + at.width / 2 - scene.left) / scene.width * 100;
    for (let i = 0; i < 5; i++) {
      const h = document.createElement('i');
      h.className = 'heart';
      h.style.cssText = `left:${middle - 10 + Math.random() * 20}%;animation-delay:${i * 0.09}s;--drift:${Math.random() * 80 - 40}px`;
      $('#scene').append(h);
      setTimeout(() => h.remove(), 1700);
    }
  }

  // Runs one of the pet's moves: a trick, "munch" or "nuzzle"
  function act(move) {
    const el = $('#pet .pet-move');
    if (!el) return;
    el.className = 'pet-move';
    void el.offsetWidth;
    el.classList.add(`do-${move}`);
  }

  // ---------- Activities ----------

  // A level can be a list of versions. Each visit gets the next one, starting anywhere.
  const turns = {};
  function version(id) {
    const list = [].concat(cfg.levels[id]);
    turns[id] = ((turns[id] ?? Math.floor(Math.random() * list.length)) + 1) % list.length;
    return list[turns[id]];
  }

  function start(id) {
    const p = pet(), level = version(id);
    screen('activity', careLabel(id), `<div class="main">${roomHTML(p)}</div><div class="board"><p class="line" id="tell" role="status"></p><div id="board"></div></div>`);
    document.body.dataset.activity = id;
    $('#pet').disabled = true;
    (level.game ? PetGames[level.game] : Activities[id])({
      name, kind, act, tell, speak, label, line,
      foods: cfg.kinds.map(k => k.food),
      pictures: [...cfg.kinds.map(k => k.food), ...cfg.items.filter(i => !DECOR.includes(i.slot))].map(x => x.art),
      board: html => { $('#board').innerHTML = html; },
      scene: () => $('#scene'),
      petBox: () => $('#pet .pet'),
      later: (fn, ms) => timers.push(setTimeout(fn, ms)),
      onKey: fn => { keyHandler = fn; },
      onTap: fn => { tapHandler = fn; } // a tap anywhere below the top bar
    }, p, level, stars => finish(id, stars));
  }

  function finish(id, stars) {
    const p = pet();
    const before = stageOf(p);
    const couldAdopt = canAdopt();
    const news = [];
    p.stars += stars;
    if (CARE[id].need) p.needs[CARE[id].need] = [0, 0.75, 0.9, 1][stars];
    // Doing one thing makes the others a little more needed, so there is always a next step.
    for (const n of NEEDS) if (n !== CARE[id].need) p.needs[n] = Math.max(0.2, p.needs[n] - 0.06);
    data.coins += stars * 2;
    if (stageOf(p) > before) news.push(`<b>${name(p)} grew!</b> ${stageOf(p) === 2 ? 'All grown up now.' : 'Not a baby any more.'}`);
    if (!couldAdopt && canAdopt()) news.push('There is room for a new pet.');
    if (!data.day.done.includes(id)) data.day.done.push(id);
    let gift = null;
    if (!data.day.gift && Object.keys(CARE).every(c => !CARE[c].need || data.day.done.includes(c))) {
      data.day.gift = true;
      const choices = cfg.items.filter(i => i.cost && i.cost <= 30 && !data.owned.includes(i.id));
      gift = choices[Math.floor(Math.random() * choices.length)];
      if (gift) data.owned.push(gift.id);
      else data.coins += 20;
      news.push(gift ? `<b>Today's gift: ${gift.name}!</b> It is in the shop, ready to use.` : "<b>Today's gift: 20 coins!</b>");
    }
    save();
    Sound.play('win');
    const words = ['', 'Good try!', 'Well done!', 'Perfect!'][stars];
    card(`${starRow(stars)}<h2>${words}</h2>
      <p class="earned">${cfg.countCoins ? coins(stars * 2) : `${coin} You earned ${stars * 2} coins`}</p>
      ${gift ? `<div class="gift ${gift.slot}">${gift.art}</div>` : ''}
      ${news.map(n => `<p>${n}</p>`).join('')}
      <button type="button" class="btn big" data-main id="ok">${label('yes', `Back to ${name(p)}`)}</button>`);
    speak(`${words} You earned ${stars * 2} coins. ${news.join(' ').replace(/<[^>]+>/g, '')}`);
    $('#ok').onclick = () => home();
  }

  // ---------- Shop and pets ----------

  const using = it => SLOTS.includes(it.slot) ? pet().wear[it.slot] === it.id : data.decor[it.slot] === it.id;
  const has = it => !it.cost || data.owned.includes(it.id);

  function shop(greet = true) {
    const groups = [['To wear', SLOTS], ['For the room', ['rug', 'corner']], ['New rooms', ['room']]].map(([t, s], i) => [cfg.shelfNames?.[i] || t, s]);
    screen('shop', 'Shop', `<div class="shop">
      <div class="shop-pet">${petHTML(pet())}</div>
      <div class="shelves">${groups.map(([title, slots]) => `<h2>${title}</h2><div class="shelf">${cfg.items.filter(i => slots.includes(i.slot)).map(it => `
        <button type="button" class="ware ${it.slot} ${using(it) ? 'using' : ''} ${!has(it) && it.cost > data.coins ? 'dear' : ''}" data-id="${it.id}">
          <span class="ware-art">${it.art}</span><b>${it.name}</b>
          <span class="price">${has(it) ? using(it) ? label('yes', 'Using it') : 'Use it' : coins(it.cost)}</span></button>`).join('')}</div>`).join('')}</div>
      <p class="shop-note" id="tell" role="status"></p></div>`);
    if (cfg.icons && greet) speak('Welcome to the shop! Tap something you like.');
    $('.shelves').onclick = e => {
      const b = e.target.closest('.ware');
      if (!b) return;
      const it = item(b.dataset.id);
      if (has(it)) { use(it, using(it)); return; }
      if (it.cost > data.coins) {
        Sound.play('miss');
        tell(`The ${it.name.toLowerCase()} costs ${it.cost} coins. You need ${it.cost - data.coins} more.`);
        return;
      }
      card(`<div class="gift ${it.slot}">${it.art}</div><h2>Buy the ${it.name.toLowerCase()}?</h2><p class="earned">${cfg.countCoins ? coins(it.cost) : `${coin} ${it.cost} of your ${data.coins} coins`}</p>
        <div class="choices"><button type="button" class="btn big" data-main id="buy">${label('yes', 'Yes, buy it')}</button><button type="button" class="btn quiet" id="no">${label('no', 'Not now')}</button></div>`);
      speak(`Buy the ${it.name} for ${it.cost} coins?`);
      $('#no').onclick = closeCard;
      $('#buy').onclick = () => {
        data.coins -= it.cost;
        data.owned.push(it.id);
        Sound.play('coin');
        use(it, false);
      };
    };
  }

  function use(it, remove) {
    if (SLOTS.includes(it.slot)) pet().wear[it.slot] = remove ? null : it.id;
    else if (it.slot !== 'room' || !remove) data.decor[it.slot] = remove ? null : it.id;
    save();
    const y = scrollY;
    shop(false);
    scrollTo(0, y);
    tell(remove && it.slot !== 'room' ? `${it.name} put away.` : SLOTS.includes(it.slot) ? `${name(pet())} looks great!` : `${it.name} is in the room.`);
  }

  function family() {
    if (data.pets.length === 1 && canAdopt()) { adopt(); return; }
    screen('family', 'Your pets', `<section class="chooser"><h1 id="tell"></h1>
      <div class="picks">${data.pets.map((p, i) => `<button type="button" class="pick" data-i="${i}"><span class="pick-art">${petHTML(p)}</span><b>${name(p)}</b><span>${cfg.stageNames?.[stageOf(p)] || STAGES[stageOf(p)].name}</span></button>`).join('')}
      ${canAdopt() ? '<button type="button" class="pick new" data-new="1"><span class="pick-art plus">+</span><b>New pet</b></button>' : ''}</div>
      ${canAdopt() || data.pets.length >= MOST_PETS ? '' : '<p>Help your newest pet grow up to make room for another one.</p>'}</section>`);
    tell(data.pets.length > 1 ? 'Who do you want to look after?' : 'Your family');
    $('.picks').onclick = e => {
      const b = e.target.closest('.pick');
      if (!b) return;
      if (b.dataset.new) { adopt(); return; }
      data.current = +b.dataset.i;
      save();
      home();
    };
  }

  // ---------- Go ----------

  async function begin(config) {
    cfg = config;
    document.body.insertAdjacentHTML('afterbegin', `
      <header class="bar">
        <button type="button" id="back" class="btn small" aria-label="Back">${label('back', 'Back')}</button><a id="home" class="btn small" href="../" aria-label="Home">${label('home', 'Home')}</a>
        <p id="where"></p><p id="coins" role="img"></p>
        ${cfg.icons ? `<button type="button" id="again" class="btn small" aria-label="Say it again">${icon(PICS.again)}</button>` : ''}
        <button type="button" id="sound" class="btn small" aria-label="Sound" aria-pressed="true">${label('sound', 'Sound on')}</button>
      </header>
      <main id="stage"></main><div id="overlay" hidden></div>`);
    $('#back').onclick = () => data.pets.length ? home() : adopt();
    if (cfg.icons) {
      document.body.classList.add('icons');
      $('#again').onclick = () => speak(said);
    }
    $('#sound').onclick = e => {
      Sound.on = !Sound.on;
      e.currentTarget.innerHTML = Sound.on ? label('sound', 'Sound on') : label('mute', 'Sound off');
      e.currentTarget.setAttribute('aria-pressed', Sound.on);
      e.currentTarget.blur();
    };
    document.addEventListener('keydown', e => {
      if (!keyHandler || e.repeat || !$('#overlay').hidden) return;
      if (document.activeElement?.closest?.('.bar') && (e.key === 'Enter' || e.key === ' ')) return;
      if (e.key === ' ' || e.key.startsWith('Arrow') || e.key === 'Enter') e.preventDefault();
      keyHandler(e.key);
    });
    document.addEventListener('pointerdown', e => {
      if (tapHandler && $('#overlay').hidden && !e.target.closest('.bar')) tapHandler(e);
    });
    data = fresh();
    await load();
    if (!data.pets.length) { adopt(); return; }
    const away = passTime();
    save();
    home(away > 20 ? line('back', 'You came back! I missed you.') : undefined);
  }

  return { start: begin };
})();
