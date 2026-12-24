// The narrator for Violet's story games. Reads whatever is on the page out loud, from recordings made by make-voices.mjs.
//
// Anything on a page with a data-say attribute is read, in order, and glows while it is read. The attribute holds the
// words to say; when it is empty, the words on the page are read.
//
// Names, clan names and numbers change from game to game, so a sentence like "Ash drops like a stone." is recorded as
// "{n} drops like a stone.", and the name is a recording of its own that is put into the gap.
window.Reader = (() => {
  const RATE = 24000;

  // ---------- Words into recordings. make-voices.mjs uses this part too. ----------
  // Slots: {n} a dragon's name, {t} its earned name, {c} our clan, {r} another clan, {#} a number
  const plain = text => {
    const t = String(text).replace(/[“”]/g, '"').replace(/[‘’]/g, '\'').replace(/[*[\]]/g, '').replace(/\s+/g, ' ').trim();
    return /[.!?…:]["')]*$/.test(t) || !t ? t : t + '.';
  };
  const sentences = text => plain(text).split(/(?<=[.!?…]["')]*)\s+(?=["'(]*[A-Z{\d])/).filter(Boolean);
  function key(text) {
    let a = 0x811c9dc5, b = 0x1b873593;
    for (let i = 0; i < text.length; i++) {
      a = Math.imul(a ^ text.charCodeAt(i), 0x01000193);
      b = Math.imul(b ^ text.charCodeAt(i), 0x5bd1e995); b ^= b >>> 15;
    }
    return (a >>> 0).toString(36) + (b >>> 0).toString(36);
  }
  // Which way of saying a slot fits its place: S starts a sentence, M is in the middle, C is before a comma,
  // E ends a sentence, Q ends a question. P in front means that it owns something ("Ash's").
  function forms(template) {
    return [...template.matchAll(/\{([ntcr#])\}('s\b)?/g)].map(m => {
      const before = template.slice(0, m.index), after = template.slice(m.index + m[0].length);
      const end = /^["')]*[.!…]/.test(after) || !after ? 'E' : /^["')]*\?/.test(after) ? 'Q' : /^["')]*[,;:]/.test(after) ? 'C' : /^$|[.!?…:]["')]*\s*["'(]*$|^["'(]+$/.test(before) ? 'S' : 'M';
      return { slot: m[1], form: m[2] ? 'P' + (end === 'Q' || end === 'C' ? 'E' : end) : end, at: m.index, length: m[0].length };
    });
  }
  // Every recorded slot has these ways of being said, in this order, one after another in its file.
  const FORMS = { n: ['S', 'M', 'C', 'E', 'Q', 'PS', 'PM', 'PE'], r: ['S', 'M', 'C', 'E', 'Q', 'PS', 'PM', 'PE'], t: ['M', 'C', 'E', 'Q'], c: ['M'], '#': ['S', 'M', 'C', 'E'] };
  const slotFile = (slot, word) => `${slot === '#' ? 'num' : slot}-${word.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  // ---------- Finding the recordings for some words ----------
  let words = () => ({}), folder = 'audio/', clips = {};
  function match(text) {
    if (clips[key(text)]) return { id: key(text), fill: [] };
    const found = [];
    for (const [slot, list] of Object.entries(words())) {
      for (const w of new Set(list)) {
        const safe = w.replace(/[^\w ]/g, '');
        for (const m of text.matchAll(new RegExp(`(?<![\\w])${safe}(?![\\w])`, 'g'))) found.push({ at: m.index, w, slot });
      }
    }
    for (const m of text.matchAll(/\d+/g)) found.push({ at: m.index, w: m[0], slot: '#' });
    found.sort((a, b) => a.at - b.at);
    if (!found.length || found.length > 10) return null;
    const tries = Array.from({ length: 2 ** found.length }, (_, i) => i).slice(1);
    const size = n => n.toString(2).replace(/0/g, '').length;
    for (const bits of tries.sort((a, b) => size(b) - size(a))) {
      const use = found.filter((_, i) => bits >> i & 1);
      if (use.some((u, i) => i && u.at < use[i - 1].at + use[i - 1].w.length)) continue;
      let t = '', at = 0;
      for (const u of use) { t += text.slice(at, u.at) + `{${u.slot}}`; at = u.at + u.w.length; }
      t += text.slice(at);
      if (clips[key(t)]) return { id: key(t), fill: forms(t).map((f, i) => ({ id: slotFile(f.slot, use[i].w), n: FORMS[f.slot].indexOf(f.form) })) };
    }
    return null;
  }
  // The longest recordings that together say the text. Anything never recorded is listed in "missing".
  function find(text) {
    const list = sentences(text), out = [], missing = [];
    for (let i = 0; i < list.length;) {
      let n = Math.min(list.length - i, 12), hit = null;
      for (; n > 0 && !(hit = match(list.slice(i, i + n).join(' '))); n--);
      if (hit) { out.push(hit); i += n; } else missing.push(list[i++]);
    }
    return { clips: out, missing };
  }
  if (typeof document === 'undefined' || !document.createElement) return { plain, sentences, key, forms, FORMS, slotFile, find, setup: o => { words = o.words; clips = o.clips; } };

  // ---------- Sound ----------
  const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const loaded = new Map();
  function load(id) {
    if (!loaded.has(id)) {
      const get = fetch(`${folder}${id}.mp3`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then(data => new Promise((yes, no) => new Offline(1, 1, RATE).decodeAudioData(data, yes, no))).then(b => b.getChannelData(0));
      get.catch(() => loaded.delete(id));
      loaded.set(id, get);
      if (loaded.size > 150) loaded.delete(loaded.keys().next().value);
    }
    return loaded.get(id);
  }
  // Recordings with cuts are stored as [length, end of piece 1, start of piece 2, end of piece 2, ...], counted in
  // steps of 100 samples. Some browsers leave the padding that mp3 adds at the front, so it is skipped here.
  function piece(sound, cuts, n) {
    const total = cuts[0] * 100, skip = sound.length > total + 700 ? 1105 : 0;
    const from = n ? cuts[n * 2] : 0, to = cuts[n * 2 + 1];
    return sound.subarray(skip + from * 100, skip + to * 100);
  }
  async function voice(text) {
    const { clips: list } = find(text);
    const parts = await Promise.all(list.map(async c => {
      const [main, ...fills] = await Promise.all([load(c.id), ...c.fill.map(f => load(f.id))]);
      if (!c.fill.length) return [main];
      return fills.flatMap((f, i) => [piece(main, clips[c.id], i), piece(f, clips[c.fill[i].id], c.fill[i].n)]).concat([piece(main, clips[c.id], fills.length)]);
    }));
    const gap = new Float32Array(RATE * .28);
    const all = parts.flatMap((p, i) => i ? [gap, ...p] : p), size = all.reduce((n, a) => n + a.length, 0);
    if (!size) return null;
    const out = new DataView(new ArrayBuffer(44 + size * 2));
    [0x52494646, 36 + size * 2, 0x57415645, 0x666d7420, 16, 0x10001, RATE, RATE * 2, 0x100002, 0x64617461, size * 2]
      .forEach((v, i) => out.setUint32(i * 4, v, ![0, 2, 3, 9].includes(i)));
    let at = 44;
    for (const a of all) {
      const fade = 72; // three thousandths of a second, so that joins never click
      for (let i = 0; i < a.length; i++, at += 2) out.setInt16(at, Math.max(-1, Math.min(1, a[i] * Math.min(1, i / fade, (a.length - 1 - i) / fade))) * 32767, true);
    }
    return URL.createObjectURL(new Blob([out], { type: 'audio/wav' }));
  }

  // ---------- Reading a page ----------
  const player = new Audio();
  let turn = 0, speaking = false, allowed = () => true, woken = false;
  let auto = true;
  try { auto = localStorage.getItem('violet:narrator') !== 'off'; } catch { /* not kept on this device */ }

  // An open book that talks, or a square that stops it
  const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><g class="talk"><path d="M2 6c3-1 6-.6 8 1v12c-2-1.6-5-2-8-1zM12 7c1-.8 2-1.2 3-1.4V18c-1 .2-2 .5-3 1z"/><path d="M17.5 8.5c1.6 2 1.6 5 0 7M20 6.5c2.7 3.4 2.7 7.6 0 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></g><path class="hush" d="M6 6h12v12H6z"/></svg>';
  const mark = el => { document.querySelectorAll('.reading').forEach(x => x.classList.remove('reading')); el?.classList.add('reading'); };
  function face() {
    for (const b of document.querySelectorAll('.narrator')) {
      b.innerHTML ||= ICON;
      b.setAttribute('aria-pressed', String(speaking));
      b.setAttribute('aria-label', speaking ? 'Stop reading' : 'Read this to me');
      b.classList.toggle('off', !auto);
    }
  }
  function stop() {
    turn++;
    if (speaking) player.pause();
    finish?.(false);
    speaking = false;
    mark(null); face();
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  let finish = null;
  const listen = url => new Promise(done => {
    finish = done;
    player.onended = () => done(true);
    player.onerror = () => done(false);
    player.src = url;
    player.play().catch(() => done(false));
  });
  async function speak(list) {
    stop();
    const mine = turn, sounds = [];
    const ready = i => { if (i < list.length) (sounds[i] ??= voice(list[i].text)).catch(() => {}); return sounds[i]; };
    speaking = true; face();
    for (let i = 0; i < list.length && mine === turn; i++) {
      const url = await Promise.resolve(ready(i)).catch(() => null);
      ready(i + 1); ready(i + 2);
      if (mine !== turn) break;
      if (!url) continue;
      const el = list[i].el;
      mark(el);
      if (el) { // keep the words that are being read in sight
        const box = el.getBoundingClientRect();
        if (box.bottom > innerHeight - 20 || box.top < 60) el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }
      const fine = await listen(url);
      URL.revokeObjectURL(url);
      if (!fine) break;
      await wait(260);
    }
    if (mine === turn) stop();
    for (const s of sounds) s?.then(u => u && URL.revokeObjectURL(u)).catch(() => {});
  }
  const collect = root => [...root.querySelectorAll('[data-say]')].map(el => ({ el, text: el.dataset.say || el.textContent })).filter(x => x.text.trim());

  // Call after drawing a page: read(root) reads all of it, if the narrator is on.
  function read(root) {
    if (auto && allowed()) speak(collect(root)); else stop();
    face();
  }
  // Tablets only allow sound after a tap, so the first tap plays a moment of silence.
  function wake() {
    if (woken) return;
    woken = true;
    if (speaking) return;
    player.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
    player.play().catch(() => {});
  }
  addEventListener('pointerdown', wake, true);
  addEventListener('keydown', wake, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });

  // words: () => ({ n: [names], ... }), the changing words that may be on the page right now
  // page: () => the element to read when a button with the class "narrator" is tapped
  // allowed: () => whether sound is on; wanted: turns it on
  function setup(o) {
    words = o.words; clips = o.clips; allowed = o.allowed || allowed;
    document.addEventListener('click', event => {
      if (!event.target.closest('.narrator')) return;
      auto = !speaking;
      try { localStorage.setItem('violet:narrator', auto ? 'on' : 'off'); } catch { /* fine */ }
      if (!auto) return stop();
      o.wanted?.();
      speak(collect(o.page()));
    });
    face();
  }
  return { setup, read, stop, say: text => { if (auto && allowed()) speak([{ text }]); }, find, get speaking() { return speaking; } };
})();
