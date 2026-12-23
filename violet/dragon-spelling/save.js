// Progress. It is always kept in this browser, and also sent through the shared
// secret word script when that is there. Nothing personal goes in here: the
// dragon's name is a number that points into DRAGON_NAMES.

const DRAGON_NAMES = ['Ember', 'Pepper', 'Comet', 'Biscuit', 'Sparky', 'Maple', 'Ziggy', 'Clover',
  'Onyx', 'Tempest', 'Cinder', 'Sable', 'Frost', 'Valor', 'Riven', 'Ash'];
const FIRST_OFFERED = 8; // older names still work for dragons that have them

const Save = (() => {
  const KEY = 'violet-dragon-spelling';

  const fresh = () => ({
    version: 1,
    id: Math.random().toString(36).slice(2, 10), // tells two saved games apart
    color: null,
    nameIndex: null,
    done: {},     // { harbor: [spell, fly, story] }
    hoard: [],    // words spelled with no help
    missed: [],   // words to bring back sooner
    list: [],     // this week's words from a grown-up
    bestSpeed: 0,
    allOpen: false,
    ended: false
  });

  const isWord = w => typeof w === 'string' && /^[a-z]{2,14}$/.test(w);
  const words = v => Array.isArray(v) ? [...new Set(v.filter(isWord))] : [];

  // Saved data can come from anywhere, so only keep the parts that make sense.
  function clean(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const d = fresh();
    if (typeof raw.id === 'string') d.id = raw.id.slice(0, 20);
    if (Object.hasOwn(DRAGONS, raw.color)) d.color = raw.color;
    if (Number.isInteger(raw.nameIndex) && DRAGON_NAMES[raw.nameIndex]) d.nameIndex = raw.nameIndex;
    for (const p of PLACES) {
      const flags = raw.done && raw.done[p.id];
      if (Array.isArray(flags)) d.done[p.id] = [0, 1, 2].map(i => !!flags[i]);
    }
    d.hoard = words(raw.hoard);
    d.missed = words(raw.missed);
    d.list = words(raw.list).slice(0, 25);
    d.bestSpeed = Number(raw.bestSpeed) || 0;
    d.allOpen = !!raw.allOpen;
    d.ended = !!raw.ended;
    return d;
  }

  // The same game played on two devices: keep everything earned on either.
  function merge(here, there) {
    if (!here || here.id !== there.id) return there;
    const out = { ...there, done: {} };
    for (const p of PLACES) {
      const a = here.done[p.id] || [], b = there.done[p.id] || [];
      out.done[p.id] = [0, 1, 2].map(i => !!(a[i] || b[i]));
    }
    out.hoard = [...new Set([...there.hoard, ...here.hoard])];
    out.missed = [...new Set([...there.missed, ...here.missed])].filter(w => !out.hoard.includes(w));
    out.bestSpeed = Math.max(here.bestSpeed, there.bestSpeed);
    out.allOpen = here.allOpen || there.allOpen;
    out.ended = here.ended || there.ended;
    return out;
  }

  const Save = {
    data: fresh(),
    fresh,
    async load() {
      let here = null;
      try { here = clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { /* private browsing */ }
      if (window.GameProgress) {
        try {
          const slow = new Promise((resolve, reject) => setTimeout(reject, 8000));
          const there = clean(await Promise.race([window.GameProgress.load('violet', 'dragon-spelling'), slow]));
          // Nothing saved under this secret word means a new player, even if someone else played here.
          Save.data = there ? merge(here, there) : fresh();
          return Save.data;
        } catch (e) { /* no answer: carry on with what is here */ }
      }
      Save.data = here || fresh();
      return Save.data;
    },
    store() {
      try { localStorage.setItem(KEY, JSON.stringify(Save.data)); } catch (e) { /* private browsing */ }
      if (window.GameProgress) {
        const copy = JSON.parse(JSON.stringify(Save.data));
        Promise.resolve().then(() => window.GameProgress.save('violet', 'dragon-spelling', copy)).catch(() => {});
      }
    }
  };
  return Save;
})();
