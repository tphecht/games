// Saved games, shared by every game. Load it with a plain <script src="../../shared/progress.js">.
//
//   await GameProgress.load('violet', 'dragon-spelling')        -> the saved object, or null
//   await GameProgress.save('violet', 'dragon-spelling', data)  -> data is a plain JSON object
//
// Neither call ever throws. Every save is kept in this browser and, once a secret word
// is set on the child's page, also online so it can be picked up on another device.
(() => {
  const API = new URL('../api/progress', document.currentScript.src).href;
  const memory = {}; // stands in when the browser blocks localStorage
  const store = {
    get(key) {
      try { return JSON.parse(localStorage.getItem(key)) ?? memory[key] ?? null; }
      catch { return memory[key] ?? null; }
    },
    set(key, value) {
      memory[key] = value;
      try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
    },
    remove(key) {
      delete memory[key];
      try { localStorage.removeItem(key); } catch {}
    },
  };
  const wordKey = section => `games:word:${section}`;
  // Without a word, progress sits under "" and stays on this device.
  const savesKey = (section, word) => `games:saves:${section}:${word}`;
  const getWord = section => store.get(wordKey(section)) || '';
  const getSaves = (section, word) => store.get(savesKey(section, word)) || {};
  const cleanWord = word => String(word).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20);

  async function call(body) {
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      keepalive: true, // lets a save finish while the page is closing
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`progress: ${res.status}`);
    return res.json();
  }

  function keep(section, word, gameId, entry) {
    const saves = getSaves(section, word);
    saves[gameId] = entry;
    store.set(savesKey(section, word), saves);
  }

  // Sends one game's save online. Saves made while one is on its way go out together after it.
  const sending = {};
  function push(section, word, gameId) {
    const key = `${section}:${word}:${gameId}`;
    return sending[key] ??= (async () => {
      try {
        for (;;) {
          const mine = getSaves(section, word)[gameId];
          if (!mine?.unsent) return true;
          const { entry } = await call({ section, word, gameId, savedAt: mine.savedAt, data: mine.data });
          if (getSaves(section, word)[gameId]?.savedAt === mine.savedAt) keep(section, word, gameId, entry);
        }
      } catch {
        return false; // still marked unsent, so the next load or save tries again
      } finally {
        delete sending[key];
      }
    })();
  }

  // Brings this browser and the online store level. Returns whether the store answered.
  async function sync(section, word) {
    let games;
    try { ({ games } = await call({ section, word })); } catch { return false; }
    for (const [gameId, entry] of Object.entries(games)) {
      const mine = getSaves(section, word)[gameId];
      if (!mine?.unsent || mine.savedAt < entry.savedAt) keep(section, word, gameId, entry);
    }
    for (const [gameId, entry] of Object.entries(getSaves(section, word))) {
      if (entry.unsent) push(section, word, gameId);
    }
    return true;
  }

  window.GameProgress = {
    async load(section, gameId) {
      const word = getWord(section);
      if (word) await sync(section, word);
      return getSaves(section, word)[gameId]?.data ?? null;
    },

    async save(section, gameId, data) {
      const word = getWord(section);
      const last = getSaves(section, word)[gameId]?.savedAt ?? 0;
      const copy = JSON.parse(JSON.stringify(data));
      keep(section, word, gameId, { savedAt: Math.max(Date.now(), last + 1), data: copy, unsent: true });
      if (word) await push(section, word, gameId);
    },

    // The rest is for the secret word box.
    getWord,
    cleanWord,
    // 'found' if the word has saved games, 'new' if it has none, 'offline' if we can't tell.
    async check(section, word) {
      const online = await sync(section, word);
      if (Object.keys(getSaves(section, word)).length) return 'found';
      return online ? 'new' : 'offline';
    },
    // Starts using a word. A new word takes along anything already played without one.
    useWord(section, word, isNew) {
      store.set(wordKey(section), word);
      if (!isNew) return;
      for (const [gameId, entry] of Object.entries(getSaves(section, ''))) {
        keep(section, word, gameId, { ...entry, unsent: true });
        push(section, word, gameId);
      }
      store.remove(savesKey(section, ''));
    },
    forgetWord: section => store.remove(wordKey(section)),
  };
})();
