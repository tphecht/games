// Freya's saved drawings. Every drawing is kept in this browser first, then also online once she
// has a secret word (GameProgress keeps the word), so she can open it on another device.
//
//   await Drawings.list()          -> [{ id, made, savedAt, page, thumb }], newest first
//   await Drawings.sync()          -> brings this browser and the online album level; true if it got through
//   await Drawings.image(id)       -> the painted layer as a data URL, or null if it can't be fetched now
//   await Drawings.save(drawing)   -> drawing is { id, made, page, thumb, image }; false if there was no room
//   await Drawings.remove(id)
//
// None of these throw.
const Drawings = (() => {
  const SECTION = 'freya';
  const API = new URL('../../api/drawings', document.currentScript.src).href;
  const word = () => GameProgress.getWord(SECTION);
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  // ---------- This browser: "meta" and "image" tables, keyed by "<word>:<id>" ----------
  const memory = { meta: new Map(), image: new Map() }; // stands in when the browser blocks IndexedDB
  const opening = new Promise(resolve => {
    try {
      const request = indexedDB.open('freya-drawings', 1);
      request.onupgradeneeded = () => { for (const table in memory) request.result.createObjectStore(table); };
      request.onsuccess = () => resolve(request.result);
      request.onerror = request.onblocked = () => resolve(null);
    } catch { resolve(null); }
  });
  async function read(table, key) {
    const db = await opening;
    if (!db) return key === undefined ? [...memory[table].values()] : memory[table].get(key);
    return new Promise((resolve, reject) => {
      const rows = db.transaction(table).objectStore(table);
      const request = key === undefined ? rows.getAll() : rows.get(key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  // changes is [table, key, value] rows, saved all together or not at all. No value deletes the row.
  async function write(changes) {
    const db = await opening;
    if (!db) {
      for (const [table, key, value] of changes) value === undefined ? memory[table].delete(key) : memory[table].set(key, value);
      return;
    }
    return new Promise((resolve, reject) => {
      const t = db.transaction(['meta', 'image'], 'readwrite');
      for (const [table, key, value] of changes) {
        const rows = t.objectStore(table);
        value === undefined ? rows.delete(key) : rows.put(value, key);
      }
      t.oncomplete = () => resolve();
      t.onabort = t.onerror = () => reject(t.error);
    });
  }
  const keyOf = d => `${d.word}:${d.id}`;

  // One change at a time, so a save and a sync never overwrite each other half way.
  let line = Promise.resolve();
  const inTurn = job => (line = line.then(job, job));

  // ---------- Online ----------
  async function call(body) {
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ section: SECTION, ...body }),
      signal: AbortSignal.timeout(25000),
    });
    if (!res.ok) throw Object.assign(new Error(`drawings: ${res.status}`), { status: res.status });
    return res.json();
  }

  // Takes a version from the online album if it is newer than the one here.
  const take = (w, entry) => inTurn(async () => {
    const key = `${w}:${entry.id}`;
    const mine = await read('meta', key);
    if (mine && mine.savedAt >= entry.savedAt) {
      if (mine.savedAt === entry.savedAt && mine.unsent) await write([['meta', key, { ...mine, unsent: false }]]);
      return;
    }
    const changes = [['meta', key, { ...entry, word: w }], ['image', key]];
    if (mine?.unsent && !mine.gone) { // changed on two devices: keep both pictures
      const copy = { ...mine, id: newId() };
      changes.push(['meta', keyOf(copy), copy], ['image', keyOf(copy), await read('image', key)]);
    }
    await write(changes);
  });

  let pushing = null;
  function push() {
    return pushing ??= (async () => {
      const refused = new Set();
      try {
        for (;;) {
          const w = word();
          if (!w) return true;
          const mine = (await read('meta')).find(d => d.word === w && d.unsent && !refused.has(d.id));
          if (!mine) return !refused.size;
          const { id, savedAt, made, page, thumb, gone } = mine;
          const image = gone ? undefined : await read('image', keyOf(mine));
          let entry;
          try {
            ({ entry } = await call(gone ? { word: w, id, savedAt, gone } : { word: w, id, savedAt, made, page, thumb, image }));
          } catch (error) {
            if (!error.status) return false;
            refused.add(id); // stays on this device, and is tried again next time
            continue;
          }
          if (entry.savedAt > savedAt) { await take(w, entry); continue; }
          await inTurn(async () => {
            const now = await read('meta', keyOf(mine));
            if (now?.savedAt === savedAt) await write([['meta', keyOf(mine), { ...now, savedAt: entry.savedAt, unsent: false }]]);
          });
        }
      } catch {
        return false; // still marked unsent, so the next push tries again
      } finally {
        pushing = null;
      }
    })();
  }

  // Drawings made before she had a secret word move in with her word.
  const adopt = () => inTurn(async () => {
    const w = word();
    if (!w) return;
    for (const d of await read('meta')) {
      if (d.word) continue;
      const moved = { ...d, word: w, unsent: true };
      await write([['meta', keyOf(moved), moved], ['image', keyOf(moved), await read('image', keyOf(d))], ['meta', keyOf(d)], ['image', keyOf(d)]]);
    }
  });

  return {
    MAX: 100,
    newId,
    push,
    async list() {
      try {
        await adopt();
        return (await read('meta')).filter(d => d.word === word() && !d.gone).sort((a, b) => b.made - a.made);
      } catch { return []; }
    },
    async sync() {
      const w = word();
      if (!w) return true;
      try {
        await adopt();
        const { drawings } = await call({ word: w });
        for (const entry of drawings) await take(w, entry);
        push();
        return true;
      } catch { return false; }
    },
    async image(id) {
      const w = word(), key = `${w}:${id}`;
      try {
        const here = await read('image', key);
        if (here || !w) return here ?? null;
        const { entry, image } = await call({ word: w, id });
        if (!entry || !image) return null;
        await take(w, entry);
        await inTurn(async () => {
          if ((await read('meta', key))?.savedAt === entry.savedAt) await write([['image', key, image]]);
        });
        return image;
      } catch { return null; }
    },
    save: ({ id, made, page, thumb, image }) => inTurn(async () => {
      const key = `${word()}:${id}`;
      try {
        const last = await read('meta', key);
        const savedAt = Math.max(Date.now(), (last?.savedAt ?? 0) + 1);
        await write([['meta', key, { id, word: word(), made, page, thumb, savedAt, unsent: true }], ['image', key, image]]);
        return true;
      } catch { return false; }
    }),
    remove: id => inTurn(async () => {
      const key = `${word()}:${id}`;
      try {
        const last = await read('meta', key);
        // Without a word nobody else has it, so nothing needs to remember that it's gone.
        const mark = word() ? { id, word: word(), savedAt: Math.max(Date.now(), (last?.savedAt ?? 0) + 1), gone: true, unsent: true } : undefined;
        await write([['meta', key, mark], ['image', key]]);
        push();
      } catch {}
    }),
  };
})();
