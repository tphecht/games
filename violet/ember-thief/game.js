// Shows the book: title page, picking a dragon, the story pages, endings and the journal.
(() => {
  const book = Book.make(window.STORY);
  const $ = id => document.getElementById(id);
  const main = $('page'), over = $('over'), wordBox = $('word');
  const ALL = Object.keys(Book.ENDINGS);
  const TRAITS = [['bold', 'Bold', '#b8432a'], ['clever', 'Clever', '#2f7d86'], ['kind', 'Kind', '#6d8f45']];
  // Big moments worth coming back to after an ending.
  const MARKS = { blame: 'The black scale', map: '', moon: 'The full moon', b1: 'The battle at Ashfield', w_far: 'The Starwell', w_corvane: 'The High Warden comes', w_choose: 'The last choice' };
  const NIGHTS = ['Three nights left', 'Two nights left', 'One night left'];
  const TURNS = 15;

  // The save: { version, run: { at, v, past: [[at, v]], marks: [[label, at, v]] }, ends: [ids], read: [pages] }
  let save = { version: 1, run: null, ends: [], read: [] };

  // Saved data can come from anywhere, so only keep the parts that make sense.
  function clean(raw) {
    const out = { version: 1, run: null, ends: [], read: [] };
    if (!raw || typeof raw !== 'object') return out;
    const ids = (v, ok) => Array.isArray(v) ? [...new Set(v.filter(x => typeof x === 'string' && ok(x)))] : [];
    out.ends = ids(raw.ends, e => Object.hasOwn(Book.ENDINGS, e));
    out.read = ids(raw.read, p => Object.hasOwn(book.pages, p));
    const good = (at, v) => typeof at === 'string' && Object.hasOwn(book.pages, at) && book.pages[at].text
      && v && typeof v === 'object' && Object.hasOwn(Book.FLIGHTS, v.f) && Book.FLIGHTS[v.f].names.includes(v.name)
      && Object.entries(v).every(([k, x]) => k === 'f' || k === 'name' || Number.isFinite(x));
    const r = raw.run;
    if (r && good(r.at, r.v)) {
      out.run = {
        at: r.at, v: r.v,
        past: (Array.isArray(r.past) ? r.past : []).filter(p => Array.isArray(p) && good(p[0], p[1])).slice(-TURNS),
        marks: (Array.isArray(r.marks) ? r.marks : []).filter(m => Array.isArray(m) && typeof m[0] === 'string' && good(m[1], m[2])).slice(0, 10),
      };
    }
    return out;
  }
  const store = () => GameProgress.save('violet', 'ember-thief', save);

  // ---------- drawing ----------
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const pic = name => `pics/${name}.webp`;
  // Words the narrator reads out loud, if they are not simply the words on the page. See ../voice/reader.js.
  const said = text => `data-say="${esc(text)}"`;
  function show(html, where, tools) {
    main.innerHTML = html;
    $('where').textContent = where;
    $('journal').hidden = !tools;
    $('back').hidden = !tools || !save.run?.past.length;
    wordBox.hidden = true;
    scrollTo(0, 0);
    main.focus({ preventScroll: true });
    Reader.read(main);
  }

  // Curly quotes. A quote opens at the start of a word, even behind a * for slanted text.
  const curl = html => html.replace(/(^|[\s(])(\**)&quot;/g, '$1$2“').replace(/&quot;/g, '”').replace(/'/g, '’');
  // *slanted*, ***loud***, and a dotted line under words that have a meaning to show.
  function dress(paragraphs) {
    const met = new Set();
    const known = new RegExp(`\\b(${Object.keys(Book.WORDS).join('|')})\\b`, 'g');
    return paragraphs.map(p => {
      const html = curl(esc(p).replace(/[[\]]/g, ''))
        .replace(known, w => met.has(w) ? w : (met.add(w), `<button class="gloss" data-word="${w}">${w}</button>`))
        .replace(/\*\*\*(.+?)\*\*\*/gs, '<strong>$1</strong>').replace(/\*(.+?)\*/gs, '<em>$1</em>').replace(/\n/g, '<br>');
      return `<p ${said(p)}>${html}</p>`;
    }).join('');
  }
  const tidy = s => curl(esc(s)).replace(/\*(.+?)\*/g, '<em>$1</em>');

  // ---------- title and picking a dragon ----------
  function title() {
    const { run, ends } = save;
    const going = run && !book.pages[run.at].ending;
    show(`<div class="title"><img src="${pic('title')}" alt="A black dragon with stars on it carries a glowing egg past a snowy mountain.">
      <div><h1 data-say>The Ember Thief</h1><p data-say>The fire that keeps the world warm has been stolen. You choose what happens next.</p>
      <div class="row">${going ? `<button class="go" data-do="on">Go on with ${esc(run.v.name)}’s story</button>` : ''}<button class="go ${going ? 'quiet' : ''}" data-do="new">${ends.length || going ? 'Start a new story' : 'Begin'}</button>
      ${ends.length ? '<button class="go quiet" data-do="endings">Endings you found</button>' : ''}</div>
      <p data-say>${ends.length ? `You have found ${ends.length} of ${ALL.length} endings.` : `There are ${ALL.length} different endings.`}</p></div></div>`, '', false);
  }
  function pickFlight() {
    show(`<div class="pick"><h1 data-say>Which dragon are you?</h1><div class="flights">${Object.entries(Book.FLIGHTS).map(([id, f]) =>
      `<button class="flight" data-flight="${id}" ${said(`${f.name}. ${f.gift}`)}><img src="${pic(id + '_face')}" alt=""><div><h2>${f.name}</h2><p>${f.gift}</p></div></button>`).join('')}</div></div>`, 'The Ember Thief', false);
  }
  function pickName(id) {
    const f = Book.FLIGHTS[id];
    show(`<div class="pick"><img class="hero" src="${pic(id + '_face')}" alt="A dragon of the ${f.name} Flight"><h1 data-say>What is your name?</h1>
      <div class="names">${f.names.map(n => `<button class="go" data-name="${n}" data-of="${id}" data-say>${n}</button>`).join('')}</div>
      <button class="go quiet" data-do="new">Choose a different dragon</button></div>`, 'The Ember Thief', false);
  }

  // ---------- the story ----------
  function start(f, name) {
    save.run = { at: '', v: {}, past: [], marks: [] };
    land(book.enter(`home_${f}`, { f, name, ends: save.ends.length }));
  }
  function land({ at, v }) {
    const run = save.run;
    if (run.at) run.past = [...run.past, [run.at, run.v]].slice(-TURNS);
    Object.assign(run, { at, v });
    if (Object.hasOwn(MARKS, at)) {
      const label = at === 'map' ? NIGHTS[v.day || 0] : MARKS[at];
      run.marks = [...run.marks.filter(m => m[0] !== label), [label, at, v]];
    }
    if (!save.read.includes(at)) save.read.push(at);
    const ending = book.pages[at].ending;
    const isNew = ending && !save.ends.includes(ending);
    if (isNew) save.ends.push(ending);
    store();
    page(isNew);
  }

  function page(isNew) {
    const { at, v, marks } = save.run;
    const p = book.pages[at];
    const words = dress(book.text(at, v));
    const art = `<div class="art"><img src="${pic(book.picture(at, v))}" alt=""></div>`;
    let rest;
    if (p.ending) {
      const [name] = Book.ENDINGS[p.ending];
      const after = book.after(p.ending, v);
      rest = `<div class="end"><p data-say><b>${isNew ? 'You found a new ending!' : 'The end'}</b></p><h2 data-say>${name}</h2><p data-say>You have found ${save.ends.length} of ${ALL.length} endings.${save.ends.length === 6 && isNew ? ' Something has changed at the Starwell. Go and see.' : ''}</p></div>
        ${after.length ? `<h3 data-say>And the others?</h3><ul class="after">${after.map(a => `<li data-say>${a}</li>`).join('')}</ul>` : ''}
        ${marks.length ? `<h3 data-say>Go back and choose again</h3><div class="row">${marks.map((m, i) => `<button class="go quiet" data-mark="${i}">${esc(m[0])}</button>`).join('')}</div>` : ''}
        <div class="row"><button class="go" data-do="new">Start a new story</button><button class="go quiet" data-do="endings">Endings you found</button></div>`;
    } else {
      const open = book.choices(at, v);
      rest = `${p.ask ? `<form class="ask"><label for="answer" data-say>${tidy(p.ask.ask)}</label><input id="answer" maxlength="30" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false"><button class="go">Say it</button></form>` : ''}
        <ul class="choices">${open.map((c, i) => `<li><button class="choice" data-choice="${i}" ${said(c.open ? c.label : `${c.label}. ${c.lock}`)} ${c.open ? '' : 'disabled'}><img src="${pic(c.pic)}" alt=""><span>${tidy(c.label)}${c.open ? '' : `<small>${tidy(c.lock)}</small>`}</span></button></li>`).join('')}</ul>`;
    }
    show(`<article class="spread${p.ending ? ' last' : ''}">${art}<div class="leaf">${p.chapter ? `<h2 data-say>${tidy(p.chapter)}</h2>` : ''}<div class="words">${words}</div>${p.ending ? rest : ''}</div>${p.ending ? '' : `<div class="next">${rest}</div>`}</article>`, 'The Ember Thief', true);
  }

  // ---------- journal ----------
  let opener = null;
  function sheet(html, small) {
    opener ??= document.activeElement;
    over.innerHTML = `<div class="sheet ${small ? 'small' : ''}" role="dialog" aria-modal="true" aria-label="Journal" tabindex="-1">${html}</div>`;
    over.hidden = false;
    main.inert = true;
    document.body.style.overflow = 'hidden';
    over.firstChild.focus();
    Reader.read(over);
  }
  function shut() {
    Reader.stop();
    over.hidden = true;
    main.inert = false;
    document.body.style.overflow = '';
    opener?.focus?.();
    opener = null;
  }
  const card = (picture, name, text) => `<div class="card2"><img src="${pic(picture)}" alt=""><div><b>${name}</b><small>${text}</small></div></div>`;
  const endingCards = () => `<section><h3>Endings: ${save.ends.length} of ${ALL.length}</h3><div class="cards">${ALL.map(id => {
    const [name, hint] = Book.ENDINGS[id];
    if (!save.ends.includes(id)) return `<div class="card2 shut"><div><b>?</b><small>${hint}</small></div></div>`;
    return card(book.picture(`end_${id}`, save.run?.v || { f: 'cinder' }), name, '');
  }).join('')}</div></section>`;
  const head = text => `<header><h2>${text}</h2><button class="go quiet" data-do="shut">Close</button></header>`;

  function journal() {
    const { v } = save.run;
    const has = Book.THINGS.filter(t => v[t[0]]), friends = Book.FRIENDS.filter(t => v[t[0]]), facts = Book.FACTS.filter(t => v[t[0]]);
    sheet(`${head(`${esc(v.name)} of the ${Book.FLIGHTS[v.f].name} Flight`)}
      <div class="traits">${TRAITS.map(([id, name, color]) => `<div>${name}<i style="--c:${color};--n:${Math.min(100, (v[id] || 0) * 16.7)}%"></i></div>`).join('')}</div>
      ${friends.length ? `<section><h3>With you, or met</h3><div class="cards">${friends.map(t => t[4] && v[t[4]] ? card(t[3], 'Four', 'She used to be called Three.') : card(t[3], t[1], t[2])).join('')}</div></section>` : ''}
      ${has.length ? `<section><h3>Things you carry</h3><div class="cards">${has.map(t => card(t[3], t[1], t[2])).join('')}</div></section>` : ''}
      ${facts.length ? `<section><h3>What you know</h3><ul class="facts">${facts.map(t => `<li>${t[1]}</li>`).join('')}</ul></section>` : ''}
      ${endingCards()}
      <div class="row"><button class="go quiet" data-do="new">Start a new story</button></div>`);
  }

  // ---------- taps and keys ----------
  function choose(i) {
    const c = book.choices(save.run.at, save.run.v)[i];
    if (c?.open) land(book.take(c, save.run.v));
  }
  const DO = {
    on: () => page(false),
    new() {
      if (save.run && !book.pages[save.run.at].ending && !over.querySelector('[data-do=sure]')) {
        return sheet(`<h2 data-say>Start again?</h2><p data-say>${esc(save.run.v.name)}’s story will be closed. You keep every ending you have found.</p>
          <div class="row"><button class="go" data-do="sure" data-say>Start a new story</button><button class="go quiet" data-do="shut" data-say>Keep reading</button></div>`, true);
      }
      DO.sure();
    },
    sure() { if (!over.hidden) shut(); pickFlight(); },
    endings: () => sheet(head('The Ember Thief') + endingCards()),
    shut,
  };
  document.addEventListener('click', event => {
    const b = event.target.closest('button');
    if (!b?.dataset.word) wordBox.hidden = true;
    if (event.target === over) return shut();
    if (!b) return;
    const d = b.dataset;
    if (d.word) { wordBox.textContent = `${d.word}: ${Book.WORDS[d.word]}`; wordBox.hidden = false; Reader.say(wordBox.textContent); }
    else if (d.do) DO[d.do]();
    else if (d.flight) pickName(d.flight);
    else if (d.name) start(d.of, d.name);
    else if (d.choice) choose(Number(d.choice));
    else if (d.mark) {
      const run = save.run, i = Number(d.mark);
      const [, at, v] = run.marks[i];
      Object.assign(run, { at, v: { ...v, ends: save.ends.length }, past: [], marks: run.marks.slice(0, i + 1) });
      store();
      page(false);
    }
  });
  document.addEventListener('submit', event => {
    event.preventDefault();
    const typed = $('answer').value;
    if (typed.trim()) land(book.answer(save.run.at, typed, save.run.v)); else $('answer').focus();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !over.hidden) shut();
    if (/^[1-9]$/.test(event.key) && over.hidden && !event.ctrlKey && !event.metaKey && !event.altKey && event.target.tagName !== 'INPUT') {
      main.querySelector(`[data-choice="${event.key - 1}"]:not(:disabled)`)?.click();
    }
  });
  $('journal').addEventListener('click', journal);
  $('back').addEventListener('click', () => {
    const run = save.run;
    [run.at, run.v] = run.past.pop();
    store();
    page(false);
  });

  Reader.setup({ clips: window.VOICE, page: () => over.hidden ? main : over, words: () => ({ n: Object.values(Book.FLIGHTS).flatMap(f => f.names) }) });
  main.innerHTML = '<div class="pick"><p>Opening the book…</p></div>';
  GameProgress.load('violet', 'ember-thief').then(data => { save = clean(data); title(); });
})();
