// Reads the story pages into a book, and keeps the rules: what is true, which choices are open, where a choice leads.
// No page elements in here, so check.mjs can walk the whole story without a browser.
const Book = (() => {
  const FLIGHTS = {
    cinder: { name: 'Cinder', gift: 'Breathes the hottest fire, and can walk through flames.', names: ['Pyrra', 'Slate', 'Kiln', 'Vesta'] },
    tide: { name: 'Tide', gift: 'Breathes water, and sees in the deepest dark.', names: ['Maren', 'Brine', 'Kelda', 'Lagoon'] },
    gale: { name: 'Gale', gift: 'The fastest wings, and ears that catch a whisper.', names: ['Zephra', 'Squall', 'Aerin', 'Tempest'] },
    thorn: { name: 'Thorn', gift: 'Feels through the ground, and makes roots grow.', names: ['Linden', 'Teasel', 'Oakley', 'Sylva'] },
  };
  // Pictures painted once for each flight, because they show the reader's own dragon.
  const VARIED = ['camp', 'north', 'e_next', 'e_heart', 'e_fifth'];
  const VARIED_SET = new Set(VARIED);

  const ENDINGS = {
    home: ['The One Who Stayed', 'Some stories end on the very first night.'],
    cats: ['One', 'The south wall gets the sun every morning.'],
    library: ['Keeper of the Drowned Library', 'A clever reader might never want to leave.'],
    storm: ['The Dragon Who Never Landed', 'In the middle of the storm, somebody is laughing.'],
    glass: ['The Glass Dragon', 'The trees are singing. Listen a little longer.'],
    war: ['War at Moonrise', 'Go to Ashfield with nothing but a loud voice.'],
    chains: ['Under the Mountain', 'Fight the High Warden when you have no one to help you.'],
    return: ['Not Yet', 'Give the world back its fire, whatever it costs.'],
    next: ['The Next High Warden', 'The crown is heavier than it looks.'],
    winter: ['The Seventh Winter', 'Two fires are nearly enough.'],
    heart: ['Emberheart', 'Only the very bold would give everything.'],
    fifth: ['The Fifth Flight', 'Win a thief’s trust, and find a silver key.'],
    rook: ['Rook Flies', 'Forgive a friend.'],
    sun: ['The Fire of Every Flight', 'Stop a war first.'],
    vote: ['What Everybody Decided', 'Peace, and a clever plan.'],
    mercy: ['The High Warden’s Fire', 'Kindness can open the hardest heart.'],
    dream: ['The Dreamer Wakes', 'A secret. It only opens for somebody who remembers.'],
  };
  const HAPPY = ['winter', 'heart', 'fifth', 'rook', 'sun', 'vote', 'mercy'];
  // What became of everybody. The first line that fits in each group is shown, after a happy ending.
  const AFTER = [
    [['four', 'Four lives with you now. She says she is only staying until the weather improves.'], ['cat', 'Three went home to the Old Stones, and came back the next day. She said the stones were boring.']],
    [['rook loyal ending!=rook', 'Rook’s wing never mended. Vesper’s cousins built him a kite. He is unbearable about it.'], ['rook', 'Rook still carries messages. He reads them all, and he does not even pretend that he doesn’t.'], ['bird_gone', 'Nobody has seen Rook since the night you sent him away. You leave a light in the window, in case.']],
    [['forge', 'Ferro’s forge makes sled bells and soup pots. Clinker’s first pot looks like a spoon.'], ['delay', 'You went back to the Iron Forges and told Ferro that the fire was your fault. It was the hardest thing you did.']],
    [['quill', 'The Drowned Library has visitors now. Quill has had to put up a sign that says SHHH.']],
    [['lev', 'Fishing boats tell of a giant with blue and gold lights who pushes them home in bad weather.']],
    [['orrin', 'Orrin woke all the way up at last. He is three hundred years old, and he loves soup.']],
    [['gale', 'Swift and her forty cousins say that you are a cousin now too. You were not asked.']],
    [['baker', 'The baker is baking again. She named a bun after you. It has a lot of raisins.']],
    [['glassclaw', 'You still have one claw made of glass. Hatchlings ask to look through it.']],
  ];
  const THINGS = [
    ['scale', 'The black scale', 'It pulls to the north.', 'scale'], ['app', 'A silver collar', 'You work for the High Warden.', 'warden'],
    ['armed', 'Steel claws', 'They are very sharp.', 'item_claws'], ['letters', 'Corvane’s letters', 'She ordered a war before the Ember was stolen.', 'item_letters'],
    ['proof', 'The first Warden’s stone', 'It orders the fifth flight to be forgotten.', 'library'], ['lantern', 'Orrin’s lantern', 'It lights the way at a dark door.', 'item_lantern'],
    ['key', 'Ferro’s silver key', 'It opens a cuff of cold iron.', 'item_key'], ['glassclaw', 'A glass claw', 'Do not touch the trees.', 'glass_touch'],
  ];
  const FACTS = [
    ['five', 'There used to be a fifth flight. Its name was Dusk.'], ['truth', 'The Ember is an egg. She is the last sunwyrm, and she is alive.'],
    ['aurel', 'Her name is Aurel.'], ['suspect', 'High Warden Corvane was ready for war before the Ember was stolen.'],
    ['north', 'The night dragon is flying north, to the Starwell.'], ['bell', 'Isolde will ring the Storm Bell when you spread your wings.'],
    ['cats', 'The cats will come if you call to the dark at Ashfield.'], ['lev', 'The leviathan is free, and she knows you.'],
    ['forge', 'Ferro has stopped making claws.'], ['quill', 'Quill has promised to come.'], ['gale', 'Swift owes you a favor.'],
  ];
  const FRIENDS = [
    ['cat', 'Three', 'A wildcat with six lives left.', 'three', 'four'], ['rook', 'Rook', 'A messenger with a torn wing.', 'rook'], ['met', 'Vesper', 'The thief. The last of Dusk.', 'vesper_close'],
  ];
  const WORDS = {
    lava: 'Rock so hot that it has melted and flows like a river.', apprentice: 'Someone who learns a job by helping an expert.',
    general: 'The leader of an army.', rubble: 'Broken bits of stone.', hatchling: 'A baby dragon, just out of the egg.', warden: 'Someone whose job is to guard something.',
    leviathan: 'A giant sea monster.', librarian: 'Someone who looks after books.', spectacles: 'Glasses.', misers: 'People who save up money and hate to spend it.',
    furnace: 'A very hot oven for melting metal.', apprentices: 'People who learn a job by helping an expert.', spy: 'Someone who finds out secrets.', cuff: 'A metal band that locks around something.',
    messenger: 'Someone who carries letters and news.', lunge: 'Jump forward suddenly.', desperate: 'Ready to try anything, because things are so bad.', wrench: 'Pull hard with a twist.',
    seals: 'Wax stamps that keep a letter shut.', courage: 'Doing something even though you are afraid.', glorious: 'Wonderful and splendid.', villain: 'The bad person in a story.',
    murmurs: 'Says very quietly.', gusts: 'Sudden strong puffs of wind.', furious: 'Very, very angry.', captain: 'The leader of a ship or a group of soldiers.', kindness: 'Being helpful and gentle.',
  };

  // ---------- reading the pages ----------
  const list = text => (text || '').split(/\s+/).filter(Boolean);
  const answers = text => text.split(',').map(plain).filter(Boolean);
  function plain(text) { return String(text).toLowerCase().replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function extras(parts) {
    const out = {};
    for (const p of parts) {
      const m = /^\s*(\w+):\s*(.*?)\s*$/.exec(p);
      if (!m) throw new Error(`Cannot read "${p}"`);
      out[m[1]] = m[2];
    }
    if (out.need) out.need = list(out.need);
    if (out.set) out.set = list(out.set);
    return out;
  }

  function read(sources) {
    const pages = {};
    for (const src of sources) {
      for (const block of src.split(/^== /m).slice(1)) {
        const [head, ...lines] = block.split('\n');
        const [id, ...rest] = head.split(' | ');
        const page = { id: id.trim(), choices: [], routes: [], ...extras(rest) };
        const text = [];
        for (const line of lines) {
          const kind = line.slice(0, 2);
          if (kind === '* ' || kind === '> ') {
            const [main, ...more] = line.slice(2).split(' | ');
            const at = main.lastIndexOf(' -> ');
            const to = kind === '> ' ? main.trim() : main.slice(at + 4).trim();
            const item = { to, ...extras(more) };
            if (kind === '* ') { item.label = main.slice(0, at).trim(); page.choices.push(item); } else page.routes.push(item);
          } else if (kind === '? ') {
            const [ask, ...more] = line.slice(2).split(' | ');
            page.ask = { ask, answers: [] };
            for (const m of more) {
              const [words, to] = m.split(' -> ');
              if (words.trim() === 'else') page.ask.other = to.trim(); else page.ask.answers.push({ words: answers(words), to: to.trim() });
            }
          } else if (kind === '! ') page.ending = line.slice(2).trim();
          else text.push(line);
        }
        page.text = text.join('\n').trim();
        if (pages[page.id]) throw new Error(`Two pages are called ${page.id}`);
        pages[page.id] = page;
      }
    }
    return pages;
  }

  // ---------- rules ----------
  // v holds everything that is true: { f: 'gale', cat: 1, kind: 2, ... }
  const amount = (v, key) => Number(v[key]) || 0;
  function fits(need, v) {
    return (need || []).every(n => {
      let m;
      if ((m = /^(\w+)!=(\w+)$/.exec(n))) return String(v[m[1]] ?? 0) !== m[2];
      if ((m = /^(\w+)=(\w+)$/.exec(n))) return String(v[m[1]] ?? 0) === m[2];
      if ((m = /^(\w+)>(\d+)$/.exec(n))) return amount(v, m[1]) > Number(m[2]);
      if ((m = /^!(\w+)$/.exec(n))) return !v[m[1]];
      return !!v[n];
    });
  }
  function change(set, v) {
    const out = { ...v };
    for (const s of set || []) {
      const m = /^(\w+)([+-])(\d+)$/.exec(s);
      if (m) out[m[1]] = amount(out, m[1]) + (m[2] === '+' ? 1 : -1) * Number(m[3]);
      else if (s[0] === '-') delete out[s.slice(1)];
      else out[s] = 1;
    }
    return out;
  }

  // Fills in {name} and {something?yes|no}, which may sit inside each other.
  function fill(text, v) {
    let i = 0;
    function run(stop) {
      let out = '';
      while (i < text.length && !stop.includes(text[i])) {
        if (text[i] !== '{') { out += text[i++]; continue; }
        i++;
        const m = /^([\w!=> ]+)\?/.exec(text.slice(i));
        if (!m) { const end = text.indexOf('}', i); out += v[text.slice(i, end)] ?? ''; i = end + 1; continue; }
        i += m[0].length;
        const yes = run('|}');
        let no = '';
        if (text[i] === '|') { i++; no = run('}'); }
        i++;
        out += fits(list(m[1]), v) ? yes : no;
      }
      return out;
    }
    return run('');
  }

  function make(sources) {
    const pages = read(sources);
    const picture = (name, v) => VARIED_SET.has(name) ? `${name}_${v.f}` : name;
    const route = (page, v) => page.routes.find(r => fits(r.need, v))?.to;
    // Where you really land: some pages only send you on.
    function enter(id, v) {
      for (;;) {
        const page = pages[id];
        if (!page) throw new Error(`There is no page called ${id}`);
        v = change(page.set, v);
        if (page.text) return { at: id, v };
        id = route(page, v);
      }
    }
    return {
      pages,
      enter,
      text: (id, v) => fill(pages[id].text, v).split(/\n\s*\n/).map(p => p.trim()).filter(Boolean),
      picture: (id, v) => picture(pages[id].pic, v),
      // Every choice worth showing: open ones, and locked ones that say what they need.
      choices(id, v) {
        const page = pages[id];
        const all = page.choices.map((c, n) => ({ ...c, n, label: fill(c.label, v), open: fits(c.need, v) })).filter(c => c.open || c.lock);
        const on = page.routes.length ? route(page, v) : null;
        if (on) all.push({ to: on, n: 'on', label: 'What happens next?', open: true });
        // A choice into a page that only sends you on borrows the picture of the page you will land on.
        const seen = to => { let p = pages[to]; const w = v; while (!p.text) p = pages[route(p, change(p.set, w))]; return p.pic; };
        return all.map(c => ({ ...c, pic: picture(c.pic || seen(c.to), v) }));
      },
      take: (choice, v) => enter(choice.to, change(choice.set, v)),
      answer(id, typed, v) {
        const { answers: known, other } = pages[id].ask;
        const word = plain(typed);
        return enter(known.find(a => a.words.includes(word))?.to || other, v);
      },
      after: (ending, v) => !HAPPY.includes(ending) ? [] :
        AFTER.map(group => group.find(([need]) => fits(list(need), { ...v, ending }))?.[1]).filter(Boolean),
    };
  }
  return { make, fits, FLIGHTS, AFTER, ENDINGS, THINGS, FACTS, FRIENDS, WORDS, VARIED };
})();
if (typeof module !== 'undefined') module.exports = Book;
