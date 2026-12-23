// The rules of Dragonmoon: dragons, missions, moons and upgrades. No drawing happens here, so check.cjs can play
// thousands of moons by itself. Everything about a clan lives in one plain object, which is also the saved game.
(() => {
  const root = window;
  const rnd = n => Math.floor(Math.random() * n);
  const pick = list => list[rnd(list.length)];
  const chance = p => Math.random() < p;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const shuffle = list => list.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

  // ---------- Words and lists. Saved games hold positions in these, so only ever add to the end. ----------
  const NAMES = ['Ash', 'Briar', 'Cinder', 'Dusk', 'Ember', 'Fern', 'Gale', 'Hazel', 'Iris', 'Juniper', 'Kestrel', 'Lark', 'Moss', 'Nettle', 'Onyx', 'Pike', 'Quartz', 'Rowan', 'Sable', 'Thistle', 'Umber', 'Vale', 'Wren', 'Yarrow', 'Zephyr', 'Birch', 'Cobalt', 'Drift', 'Echo', 'Flint', 'Garnet', 'Hollow', 'Indigo', 'Jet', 'Kelp', 'Linden', 'Marsh', 'Nimbus', 'Obsidian', 'Poppy', 'Quill', 'Rune', 'Slate', 'Talon', 'Vesper', 'Willow', 'Aspen', 'Bracken', 'Coral', 'Dapple', 'Elder', 'Frost', 'Glint', 'Heron', 'Ivy', 'Kindle', 'Lichen', 'Mica', 'Nightshade', 'Opal', 'Pebble', 'Reed', 'Soot', 'Tansy', 'Violet', 'Freya', 'Storm', 'Tarn', 'Vane', 'Wisp'];
  const CLAN_A = ['Moon', 'Ember', 'Storm', 'Thorn', 'Night', 'Frost', 'Star', 'River', 'Shadow', 'Sun', 'Iron', 'Raven'];
  const CLAN_B = ['fang', 'claw', 'crest', 'flight', 'heart', 'flame', 'scale', 'song', 'watch', 'fall', 'veil', 'horn'];
  // Earned names, given when a dragon grows up. The first word says what they are for.
  const TITLES = [
    ['might', 'Stonebreaker'], ['might', 'Ironclaw'], ['might', 'Bearheart'], ['might', 'Thunderfoot'],
    ['wits', 'Riddlewise'], ['wits', 'Foxmind'], ['wits', 'Pathfinder'], ['wits', 'Keeneye'],
    ['wing', 'Cloudracer'], ['wing', 'Swiftwing'], ['wing', 'Skydancer'], ['wing', 'Windborn'],
    ['heart', 'Brightheart'], ['heart', 'Songkeeper'], ['heart', 'Warmhearth'], ['heart', 'Trueheart'],
    ['fire', 'Flamecaller'], ['water', 'Tidesinger'], ['storm', 'Stormrider'], ['thorn', 'Greenwhisper'], ['shadow', 'Nightcloak'], ['frost', 'Winterbreath'],
    ['bold', 'the Fearless'], ['shy', 'the Quiet'], ['curious', 'the Finder'], ['grumpy', 'the Thundercloud'], ['funny', 'the Merry'],
    ['loyal', 'the Steadfast'], ['dreamy', 'the Stargazer'], ['proud', 'the Splendid'], ['gentle', 'the Kind'], ['sly', 'the Sly'],
    ['hero', 'Shardfinder'], ['hero', 'Farflier'],
  ];
  const TRAITS = ['bold', 'shy', 'curious', 'grumpy', 'funny', 'loyal', 'dreamy', 'proud', 'gentle', 'sly'];
  const STATS = ['might', 'wits', 'wing', 'heart'];
  const STAT_NAMES = { might: 'Might', wits: 'Wits', wing: 'Wing', heart: 'Heart' };
  const LEANS = { bold: 0, shy: 1, curious: 1, grumpy: 0, funny: 3, loyal: 3, dreamy: 2, proud: 2, gentle: 3, sly: 1 };
  const BREATHS = ['fire', 'water', 'storm', 'thorn', 'shadow', 'frost'];

  const POWERS = {
    iron: ['Iron Scales', 'Never gets hurt.'],
    roar: ['Mountain Roar', '+2 Might'], eyes: ['Night Eyes', '+2 Wits'], swift: ['Hawk Wings', '+2 Wing'], warm: ['Great Heart', '+2 Heart'],
    nose: ['Treasure Nose', 'Missions bring home 3 more gems.'], hunter: ['Master Hunter', 'Missions bring home 3 more food.'],
    tireless: ['Tireless', 'Never gets tired on a mission.'], mentor: ['Mentor', 'The others on a mission learn twice as fast.'],
  };
  const POWER_STAT = { roar: 'might', eyes: 'wits', swift: 'wing', warm: 'heart' };

  // Treasures. Each is one of a kind, and a dragon can wear one.
  const ITEMS = {
    claws: ['Steel claws', { might: 2 }], tooth: ['Giant\'s tooth', { might: 1, heart: 1 }], hammer: ['Smith\'s hammer', { might: 3 }],
    spectacles: ['Ice spectacles', { wits: 2 }], compass: ['Bone compass', { wits: 1, wing: 1 }], book: ['Book of riddles', { wits: 3 }],
    feather: ['Eagle feather', { wing: 2 }], cloak: ['Cloak of mist', { wing: 1, wits: 1 }], windbell: ['Wind bell', { wing: 3 }],
    locket: ['Pearl locket', { heart: 2 }], flute: ['Reed flute', { heart: 1, wits: 1 }], crown: ['Kind king\'s crown', { heart: 3 }],
    emberstone: ['Ember stone', { breath: 'fire' }], shell: ['Singing shell', { breath: 'water' }], amber: ['Storm in amber', { breath: 'storm' }],
    seed: ['Green seed', { breath: 'thorn' }], lantern: ['Dark lantern', { breath: 'shadow' }], snowglass: ['Frost glass', { breath: 'frost' }],
    antler: ['Glass antler', { might: 1, wits: 1, wing: 1, heart: 1 }], star: ['Fallen star', { might: 2, wits: 2, wing: 2, heart: 2 }],
  };

  const HOMES = {
    cinder: ['The Warm Mountain', 'Lava keeps your camp cozy. Winter never leaves you short of food.', 'ram'],
    tide: ['The Sunken Bay', 'The sea brings gifts. A few gems wash up every moon.', 'sail'],
    gale: ['The High Meadow', 'Fresh wind and long views. Every dragon learns a little each moon.', 'crest'],
    thorn: ['The Old Wood', 'Healing plants grow everywhere. Herbs arrive every moon.', 'antler'],
  };
  const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
  const RIVALS = { moss: ['Mossback', 'antler'], salt: ['Saltfang', 'sail'], crest: ['Stormcrest', 'crest'], horn: ['Cinderhorn', 'ram'] };
  //          name, tier, fame needed, rival, x and y on the map, kinds
  const REGIONS = {
    hills: { name: 'Home Hills', tier: 1, fame: 0, at: [47, 82], kinds: ['hunt', 'hunt', 'herbs', 'guard', 'rescue'], pic: 'hills' },
    woods: { name: 'The Whisperwood', tier: 1, fame: 0, rival: 'moss', at: [33, 46], kinds: ['hunt', 'herbs', 'explore', 'guard', 'rescue'], pic: 'whisper' },
    coast: { name: 'The Drowned City', tier: 2, fame: 20, rival: 'salt', at: [15, 72], kinds: ['explore', 'explore', 'hunt', 'herbs', 'rescue'], pic: 'beach' },
    cliffs: { name: 'The Needle Cliffs', tier: 3, fame: 50, rival: 'crest', at: [33, 14], kinds: ['explore', 'herbs', 'guard', 'rescue', 'hunt'], pic: 'cliffs' },
    glass: { name: 'The Glasswood', tier: 4, fame: 90, at: [67, 68], kinds: ['explore', 'explore', 'herbs', 'rescue'], pic: 'glasswood' },
    rift: { name: 'The Cinder Rift', tier: 5, fame: 140, rival: 'horn', at: [84, 38], kinds: ['explore', 'hunt', 'guard', 'rescue'], pic: 'rift' },
    starwell: { name: 'The Starwell', tier: 5, fame: 0, at: [57, 20], kinds: [], pic: 'starwell' },
  };
  const SHARDS = ['woods', 'coast', 'cliffs', 'glass', 'rift'];
  const KINDS = {
    hunt: ['Hunting trip', 'Bring home food.'], herbs: ['Herb gathering', 'Find plants that heal.'], explore: ['Exploring', 'Look for gems and treasure.'],
    guard: ['Border patrol', 'Keep our land safe, and grow our fame.'], rescue: ['Rescue', 'Somebody out there needs help.'],
  };
  const RANKS = [[0, 'Unknown'], [20, 'Whispered about'], [50, 'Well known'], [90, 'Respected'], [140, 'Mighty'], [220, 'Legendary']];

  // Camp upgrades: name, what each level does, cost in gems, fame needed
  const UPGRADES = {
    den: ['Dens', ['Room for 12 dragons', 'Room for 16 dragons', 'Room for 20 dragons'], [14, 36, 80]],
    ring: ['Training ring', ['Dragons at home learn 2 each moon', 'Dragons at home learn 4 each moon', 'Dragons at home learn 6 each moon'], [10, 30, 70]],
    cradle: ['Hatchery', ['Eggs can be laid in camp', 'More eggs, and stronger hatchlings', 'Many eggs, and the strongest hatchlings'], [10, 32, 75]],
    larder: ['Larder', ['2 more food each moon', '4 more food each moon', '6 more food each moon'], [8, 24, 55]],
    garden: ['Herb garden', ['1 more herb each moon', '2 more herbs, and hurts heal faster', '4 more herbs, and hurts heal in one moon'], [8, 26, 60]],
    hearth: ['Great hearth', ['Dragons make friends faster', 'Friends help each other more on missions', 'Friends help each other much more'], [8, 28, 65]],
    tower: ['Watchtower', ['1 more mission to choose from', 'Fewer surprises: every try is a little easier', 'Every try is easier still'], [16, 40, 90]],
    vault: ['Treasure vault', ['Better chance of finding treasure', 'Missions bring home 2 more gems', 'Missions bring home 4 more gems'], [18, 45, 95]],
  };

  // ---------- Reading the stories ----------
  function parse(text) {
    const out = [];
    let e = null, c = null, last = null;
    for (const line of text.split('\n').map(l => l.trim())) {
      if (line.startsWith('== ')) {
        const [id, where = '', ...rest] = line.slice(3).split('|').map(x => x.trim());
        const words = rest.join(' ').split(/\s+/).filter(Boolean);
        e = { id, where: where.split(' '), pic: words[0], kinds: words.slice(1).filter(w => KINDS[w]), foe: words.includes('foe'), text: '', picks: [] };
        c = last = null;
        out.push(e);
      } else if (line.startsWith('* ')) {
        const [test, label] = line.slice(2).split('|').map(x => x.trim());
        const m = test.match(/^([a-z]+)([+-]\d)?(?: (\w+))?$/);
        c = { test: m[1], hard: Number(m[2] || 0), end: m[3], label, win: null, lose: null };
        e.picks.push(c);
      } else if (/^[+-] /.test(line)) {
        const cut = line.lastIndexOf('|');
        last = { text: (cut < 0 ? line.slice(2) : line.slice(2, cut)).trim(), fx: cut < 0 ? [] : line.slice(cut + 1).trim().split(/\s+/) };
        c[line[0] === '+' ? 'win' : 'lose'] = last;
      } else if (line) e.text += (e.text ? '\n' : '') + line;
    }
    return out;
  }
  const MISSIONS = root.MISSIONS.flatMap(parse), GAMES = parse(root.GAMES), COUNCILS = parse(root.COUNCILS);
  const QUESTS = Object.fromEntries(Object.entries(root.QUESTS).map(([k, q]) => [k, { ...q, steps: parse(q.text) }]));
  const SCENES = Object.fromEntries([...MISSIONS, ...GAMES, ...COUNCILS, ...Object.values(QUESTS).flatMap(q => q.steps)].map(e => [e.id, e]));

  // ---------- Dragons ----------
  const stage = d => d.a < 3 ? 'hatchling' : d.a < 7 ? 'fledgling' : d.a < 84 ? 'grown' : 'elder';
  const isYoung = d => d.a < 7;
  const fullName = d => NAMES[d.n] + (d.t >= 0 ? (TITLES[d.t][1].startsWith('the ') ? ' ' : ' ') + TITLES[d.t][1] : '');
  const shortName = d => NAMES[d.n];
  const xpNeeded = d => 8 + d.l * 7;
  const breathOf = d => BREATHS[d.g[7]];
  const hasBreath = (d, b) => breathOf(d) === b || (d.w && ITEMS[d.w][1].breath === b);
  const trait = d => TRAITS[d.r];
  function stat(d, k) {
    let v = d.s[STATS.indexOf(k)];
    if (d.w) v += ITEMS[d.w][1][k] || 0;
    for (const p of d.pw) if (POWER_STAT[p] === k) v += 2;
    return v;
  }
  function freeName(s, also = []) {
    const used = new Set([...s.ds.map(d => d.n), ...also]);
    const free = NAMES.map((_, i) => i).filter(i => !used.has(i));
    return free.length ? pick(free) : rnd(NAMES.length);
  }
  function makeStats(r, bonus = 0) {
    const v = [1, 1, 1, 1], lean = LEANS[TRAITS[r]];
    v[lean] += 2;
    for (let i = 0; i < 4 + bonus; i++) v[chance(.4) ? lean : rnd(4)]++;
    return v;
  }
  function stranger(s, build = -1, also = []) {
    const g = root.Looks.random();
    if (build >= 0) while (g[0] !== build) Object.assign(g, root.Looks.random());
    const r = rnd(TRAITS.length);
    const d = { i: 0, n: freeName(s, also), t: -1, g, a: 10 + rnd(30), s: makeStats(r), x: 0, l: 1, u: 0, pw: [], r, f: rnd(2), h: 0, log: [] };
    d.t = titlesFor(d)[0];
    return d;
  }
  function titlesFor(d) {
    const best = STATS.map((k, i) => [d.s[i], k]).sort((a, b) => b[0] - a[0]);
    const of = (k, n = 1) => shuffle(TITLES.map((t, i) => t[0] === k ? i : -1).filter(i => i >= 0)).slice(0, n);
    return shuffle([...of(best[0][1]), ...of(chance(.5) ? best[1][1] : trait(d)), ...of(breathOf(d))]);
  }
  const byId = (s, i) => s.ds.find(d => d.i === i);
  const leader = s => byId(s, s.leader) || s.ds[0];
  const clanName = s => CLAN_A[s.name[0]] + CLAN_B[s.name[1]];
  const season = s => SEASONS[Math.floor((s.moon % 12) / 3)];
  const room = s => 8 + 4 * s.up.den;
  const rank = s => RANKS.filter(r => s.fame >= r[0]).pop()[1];
  const canGo = d => !d.h && !d.o && (stage(d) === 'fledgling' || stage(d) === 'grown');
  const open = (s, r) => r === 'starwell' ? SHARDS.every(x => s.shards.includes(x)) : s.fame >= REGIONS[r].fame;

  const pair = (a, b) => a < b ? `${a}-${b}` : `${b}-${a}`;
  const bond = (s, a, b) => s.bonds[pair(a.i, b.i)] || 0;
  function addBond(s, a, b, n) {
    if (!a || !b || a === b) return;
    const k = pair(a.i, b.i), v = clamp((s.bonds[k] || 0) + n + (n > 0 && s.up.hearth ? 1 : 0), -6, 12);
    if (v) s.bonds[k] = v; else delete s.bonds[k];
  }
  const related = (a, b) => (a.p || []).includes(b.i) || (b.p || []).includes(a.i) || (a.p || []).some(x => (b.p || []).includes(x));
  const feeling = v => v >= 8 ? 'Best friends' : v >= 4 ? 'Friends' : v <= -4 ? 'Rivals' : v < 0 ? 'A bit cross' : v > 0 ? 'Friendly' : '';
  // What a dragon has done, kept short: [moon, code, detail]
  function note(s, d, code, x) { d.log.push(x === undefined ? [s.moon, code] : [s.moon, code, x]); if (d.log.length > 6) d.log.splice(1, 1); }
  function join(s, d, code, x) { d.i = s.next++; s.ds.push(d); note(s, d, code, x); return d; }

  function learn(d, n) {
    if (stage(d) === 'hatchling' && d.l > 1) return;
    d.x += n;
    while (d.l < 12 && d.x >= xpNeeded(d)) { d.x -= xpNeeded(d); d.l++; d.u++; }
    if (d.l >= 12) d.x = 0;
  }
  // Two or three things to choose from when a dragon has grown stronger.
  function growChoices(d) {
    const level = d.l - d.u + 1;
    if (level % 3 === 0) {
      const have = new Set(d.pw), list = Object.keys(POWERS).filter(p => !have.has(p));
      const start = (d.i * 7 + level * 5) % list.length; // the same offer every time it is opened
      return { power: true, list: [0, 1, 2].map(i => list[(start + i * 2) % list.length]).filter((x, i, a) => a.indexOf(x) === i) };
    }
    return { power: false, list: STATS };
  }
  function grow(s, d, what) {
    const { power, list } = growChoices(d);
    if (!d.u || !list.includes(what)) return false;
    d.u--;
    if (power) { d.pw.push(what); note(s, d, 'power', what); } else d.s[STATS.indexOf(what)]++;
    return true;
  }

  // ---------- Starting ----------
  function newClan(name, home, chosen) {
    const s = {
      version: 1, name, home, moon: 0, food: 14, herbs: 3, gems: 6, fame: 0, ds: [], next: 1, leader: 1, eggs: [], bonds: {},
      up: Object.fromEntries(Object.keys(UPGRADES).map(k => [k, 0])), items: [], like: { moss: 0, salt: 0, crest: 0, horn: 0 },
      shards: [], scout: {}, seen: [], board: [], trip: null, news: null, end: null, left: [],
    };
    for (const d of chosen) join(s, JSON.parse(JSON.stringify(d)), 'first');
    makeBoard(s);
    return s;
  }

  function makeBoard(s) {
    const places = Object.keys(REGIONS).filter(r => r !== 'starwell' && open(s, r));
    const n = 3 + (s.up.tower ? 1 : 0), board = [], newest = places[places.length - 1];
    if (s.moon % 12 === 5) board.push({ r: 'hills', k: 'games' });
    board.push({ r: chance(.5) ? 'hills' : 'woods', k: 'hunt' });
    if (newest !== 'woods') board.push({ r: newest, k: pick(REGIONS[newest].kinds) });
    for (let tries = 0; board.filter(b => b.k !== 'games').length < n + (places.length > 3 ? 1 : 0) && tries < 40; tries++) {
      const r = pick(places), k = pick(REGIONS[r].kinds);
      if (!board.some(b => b.r === r && b.k === k)) board.push({ r, k });
    }
    s.board = board;
  }
  const questReady = (s, r) => r === 'starwell' ? open(s, r) && !s.end : SHARDS.includes(r) && open(s, r) && !s.shards.includes(r) && (s.scout[r] || 0) >= 3;

  // ---------- Missions ----------
  function rivalOf(r) { return REGIONS[r].rival || pick(Object.keys(RIVALS)); }
  function startTrip(s, r, k, party) {
    let steps;
    if (k === 'quest') steps = QUESTS[r].steps.map(e => e.id);
    else if (k === 'games') steps = shuffle(GAMES).slice(0, 3).map(e => e.id);
    else {
      const fits = MISSIONS.filter(e => e.where.includes(r) && (!e.kinds.length || e.kinds.includes(k)));
      const fresh = shuffle(fits).sort((a, b) => s.seen.lastIndexOf(a.id) - s.seen.lastIndexOf(b.id)); // longest unseen first
      steps = fresh.slice(0, REGIONS[r].tier > 1 ? 3 : 2).map(e => e.id);
      if (steps.length > 1) steps = shuffle(steps);
      s.seen = [...s.seen.filter(x => !steps.includes(x)), ...steps].slice(-30);
    }
    s.trip = { r, k, party, steps, at: 0, led: {}, won: 0, got: {}, news: [], cast: null, done: null };
    s.board = s.board.filter(b => !(b.r === r && b.k === k));
    for (const i of party) byId(s, i).o = 1;
    castStep(s);
  }
  function castStep(s) {
    const t = s.trip, e = SCENES[t.steps[t.at]], who = shuffle(t.party);
    const rival = rivalOf(t.r);
    t.cast = { x: who[0], y: who[1] ?? who[0], v: rival };
    if (e.foe) t.cast.foe = [0, 1].map(() => { let g; do g = root.Looks.random(); while (chance(.9) && root.Looks.BUILDS[g[0]] !== RIVALS[rival][1]); return g; });
    t.done = null;
  }
  const party = s => s.trip.party.map(i => byId(s, i)).filter(Boolean);
  function needed(s) {
    const t = s.trip;
    let n = t ? [0, 3.4, 5.2, 7, 8.8, 10.4][REGIONS[t.r].tier] : 3 + Math.min(4, s.moon / 12);
    if (t?.k === 'games') n = 3.5 + Math.min(4, Math.floor(s.moon / 12) * 1.5);
    if (t?.k === 'quest') n += .6 + (t.at === 2 ? .4 - t.won * .9 : 0);
    return n - (s.up.tower > 1 ? (s.up.tower - 1) * .6 : 0);
  }
  // How likely a dragon is to manage a choice, and why
  function odds(s, d, c) {
    if (c.test === 'go' || c.test === 'end' || BREATHS.includes(c.test)) return { p: 1, why: [] };
    const why = [];
    let v = stat(d, c.test);
    if (s.trip) {
      if (s.trip.party.includes(s.leader)) { v += .7; }
      const pal = party(s).find(o => o !== d && bond(s, d, o) >= 4);
      if (pal) { v += .7 + .5 * Math.max(0, s.up.hearth - 1); why.push(`${shortName(pal)} is helping`); }
      if (s.trip.led[d.i] && !d.pw.includes('tireless')) { v -= 1.6 * s.trip.led[d.i]; why.push('tired'); }
      if (s.hungry) { v -= .8; why.push('hungry'); }
    }
    return { p: clamp(.62 + .115 * (v - needed(s) - c.hard), .08, .97), why };
  }
  const oddsWord = p => p >= .99 ? 'Certain' : p >= .85 ? 'Almost certain' : p >= .68 ? 'Good chance' : p >= .48 ? 'Even chance' : p >= .28 ? 'Risky' : 'Very risky';

  function newItem(s) {
    const have = new Set([...s.items, ...s.ds.map(d => d.w)]);
    const left = Object.keys(ITEMS).filter(i => !have.has(i) && (i !== 'star' || s.shards.length > 2) && (!['hammer', 'book', 'windbell', 'crown'].includes(i) || s.fame > 40));
    if (!left.length) return null;
    const id = pick(left);
    s.items.push(id);
    return id;
  }
  // Applies rewards. Returns what happened, for the screen: [[icon, text]]
  function apply(s, fx, a, b, rival) {
    const out = [];
    const gain = (k, n) => {
      const was = s[k];
      s[k] = Math.max(0, s[k] + n);
      const real = s[k] - was;
      if (real) out.push([k, `${real > 0 ? '+' : '−'}${Math.abs(real)} ${{ food: 'food', gems: Math.abs(real) === 1 ? 'gem' : 'gems', herbs: Math.abs(real) === 1 ? 'herb' : 'herbs', fame: 'fame' }[k]}`]);
      if (s.trip && real) s.trip.got[k] = (s.trip.got[k] || 0) + real;
    };
    for (const f of fx) {
      const [, k, n0] = f.match(/^([a-z]+)([+-]\d*)?$/), n = Number(n0) || 0;
      if (['food', 'gems', 'herbs', 'fame'].includes(k)) gain(k, n);
      else if (k === 'like') { s.like[rival] = clamp(s.like[rival] + n, -5, 8); out.push([n > 0 ? 'heart' : 'cross', `${RIVALS[rival][0]} ${n > 0 ? 'like us more' : 'like us less'}`]); }
      else if (k === 'xp' && a) learn(a, n);
      else if (k === 'xpa' && a) { learn(a, n); out.push(['star', `${shortName(a)} learned a lot`]); }
      else if (k === 'xpall') { s.ds.forEach(d => learn(d, n)); out.push(['star', 'Everyone learned something']); }
      else if (k === 'xpyoung') { s.ds.filter(isYoung).forEach(d => learn(d, n)); out.push(['star', 'The young ones learned a lot']); }
      else if (k === 'item') { const i = newItem(s); if (i) { out.push(['item', ITEMS[i][0], i]); if (s.trip) s.trip.news.push(['item', i]); } else gain('gems', 8); }
      else if (k === 'egg') {
        if (s.eggs.length + s.ds.length < room(s)) { s.eggs.push({ g: root.Looks.random(), at: s.moon + 2 }); out.push(['egg', 'An egg to look after']); }
        else { gain('fame', 3); out.push(['egg', 'There is no room in camp, so a friendly clan will raise it']); }
      } else if (k === 'recruit') {
        if (s.ds.length + s.eggs.length < room(s)) {
          const d = stranger(s);
          if (chance(.4)) { d.a = 3 + rnd(3); d.t = -1; d.s = makeStats(d.r, -2); }
          join(s, d, 'found');
          out.push(['dragon', `${fullName(d)} joins the clan`, d.i]);
        } else { gain('fame', 3); out.push(['dragon', 'There is no room in camp. More dens would help']); }
      } else if (k === 'hurt' && a) {
        if (a.pw.includes('iron')) out.push(['star', `${shortName(a)} has Iron Scales, and is not hurt`]);
        else { a.h = Math.max(a.h, s.up.garden > 2 ? 1 : 2); out.push(['hurt', `${shortName(a)} is hurt, and must rest`]); }
      } else if (k === 'heala' && a) { a.h = 0; out.push(['herbs', `${shortName(a)} is better`]); }
      else if (k === 'bond') { const n2 = f === 'bond-' ? -2 : 2; if (b) { addBond(s, a, b, n2); out.push([n2 > 0 ? 'heart' : 'cross', `${shortName(a)} and ${shortName(b)} are ${n2 > 0 ? 'closer' : 'cross'}`]); } }
      else if (k === 'bondall') { s.ds.forEach((d, i) => s.ds.slice(i + 1).forEach(e => { if (chance(.4)) addBond(s, d, e, 1); })); out.push(['heart', 'Everyone feels closer']); }
    }
    return out;
  }
  const cost = (c, k) => -Math.min(0, ...c.win.fx.filter(f => f.startsWith(k + '-')).map(f => Number(f.slice(k.length))), 0);
  const affordable = (s, c) => ['gems', 'herbs', 'food'].every(k => c.test !== 'go' || k === 'food' || s[k] >= cost(c, k));

  function choose(s, index, who) {
    const t = s.trip, e = SCENES[t.steps[t.at]], c = e.picks[index], d = byId(s, who) || byId(s, t.cast.x);
    const breath = BREATHS.includes(c.test), free = c.test === 'go', end = c.test === 'end';
    const o = odds(s, d, c), won = Math.random() < o.p;
    const others = party(s).filter(x => x !== d), b = pick(others) || d;
    const side = won || !c.lose ? c.win : c.lose;
    const real = free ? 0 : won ? 1 : 0;
    t.won += real;
    if (!free && !end) t.led[d.i] = (t.led[d.i] || 0) + 1;
    const tier = REGIONS[t.r].tier;
    learn(d, free ? 1 : won ? 4 + tier : 3);
    const mentor = party(s).some(x => x.pw.includes('mentor'));
    for (const x of others) learn(x, (mentor ? 2 : 1) * (won ? 2 : 1));
    if (chance(.5)) addBond(s, d, b, won ? 1 : chance(.3) ? -1 : 1);
    if (end) { s.end = c.end; for (const x of party(s)) note(s, x, 'moon'); }
    const lines = apply(s, side.fx, d, b, t.cast.v);
    if (t.k === 'quest' && t.at === 2 && won && t.r !== 'starwell') {
      s.shards.push(t.r);
      for (const x of party(s)) note(s, x, 'shard', t.r);
      lines.unshift(['shard', `The ${QUESTS[t.r].shard.toLowerCase()} is ours`, t.r]);
    }
    t.done = { c: index, a: d.i, b: b.i, won: free ? 2 : won ? 1 : 0, breath, lines };
    return t.done;
  }
  function nextStep(s) {
    const t = s.trip;
    if (!t.done) return;
    if (t.at + 1 < t.steps.length) { t.at++; castStep(s); return; }
    t.over = finish(s);
  }
  function finish(s) {
    const t = s.trip, tier = REGIONS[t.r].tier, all = party(s), share = t.won / t.steps.length, great = t.won === t.steps.length;
    const has = p => all.some(d => d.pw.includes(p));
    const fx = [], n = x => Math.round(x * (.35 + .65 * share));
    if (t.k === 'hunt') fx.push(`food+${n(5 + 2 * tier)}`);
    if (t.k === 'herbs') fx.push(`herbs+${n(3 + tier)}`);
    if (t.k === 'explore') fx.push(`gems+${n(4 + 3 * tier)}`);
    if (t.k === 'guard') fx.push(`fame+${n(3 + tier)}`, `gems+${n(1 + tier)}`);
    if (t.k === 'rescue') fx.push(`fame+${n(2 + tier)}`, `herbs+${n(2)}`);
    if (has('nose')) fx.push('gems+3');
    if (has('hunter')) fx.push('food+3');
    if (s.up.vault > 1) fx.push(`gems+${(s.up.vault - 1) * 2}`);
    fx.push(`fame+${1 + (great ? 1 : 0)}`);
    if (great && t.k !== 'quest' && chance((t.k === 'explore' ? .3 : .1) + (s.up.vault ? .12 : 0))) fx.push('item');
    const lines = apply(s, fx, null, null, 'moss');
    if (great) for (const d of all) learn(d, 2 + tier);
    if (t.k !== 'games' && t.k !== 'quest') s.scout[t.r] = Math.min(9, (s.scout[t.r] || 0) + 1);
    if (t.k === 'games' && share > .5) { for (const d of all) note(s, d, 'games'); }
    all.forEach((d, i) => all.slice(i + 1).forEach(e => { if (chance(.35)) addBond(s, d, e, 1); }));
    return { great, lines, won: t.won, of: t.steps.length };
  }
  function goHome(s) { s.trip = null; }

  // ---------- A new moon ----------
  function newMoon(s) {
    const news = [];
    const say = (icon, text, d) => news.push(d === undefined ? [icon, text] : [icon, text, d]);
    const grown = s.ds.filter(d => stage(d) === 'grown');
    const atHome = s.ds.filter(d => !d.o && !d.h);
    // Food
    const winter = season(s) === 'winter' && s.home !== 'cinder';
    const found = Math.round(atHome.filter(d => stage(d) === 'grown').length * (winter ? .5 : 1)) + s.up.larder * 2;
    const eaten = s.ds.filter(d => stage(d) !== 'hatchling').length;
    const store = 24 + 14 * s.up.larder;
    s.food = Math.min(store, s.food + found) - eaten;
    s.hungry = s.food < 0 ? 1 : 0;
    s.food = Math.max(0, s.food);
    say('food', `The clan ate ${eaten} food, and dragons at home gathered ${found}.`);
    if (s.hungry) say('hurt', 'There was not enough to eat. Everybody is hungry. A hunting trip would help.');
    // Gifts of the camp
    const herbs = (s.home === 'thorn' ? 1 : 0) + [0, 1, 2, 4][s.up.garden];
    if (herbs) { s.herbs += herbs; say('herbs', `${herbs} fresh ${herbs === 1 ? 'herb' : 'herbs'} grew in camp.`); }
    if (s.home === 'tide') { s.gems += 2; say('gems', 'The sea washed up 2 gems.'); }
    if (s.home === 'gale') s.ds.forEach(d => learn(d, 1));
    if (s.up.ring) atHome.filter(d => d.a >= 3 && stage(d) !== 'elder').forEach(d => learn(d, s.up.ring * 2));
    s.herbs = Math.min(s.herbs, 40);
    s.moon++;
    // Healing
    for (const d of s.ds) if (d.h) { d.h = Math.max(0, d.h - (s.up.garden > 1 ? 2 : 1)); if (!d.h) say('herbs', `${shortName(d)} is well again.`, d.i); }
    // Growing up
    for (const d of s.ds) {
      d.a++; delete d.o;
      if (isYoung(d) && d.a > 3) d.s[chance(.5) ? LEANS[trait(d)] : rnd(4)]++;
      if (d.a === 3) say('dragon', `${shortName(d)} is a fledgling now, and can go on missions.`, d.i);
      if (d.a === 7) { d.need = titlesFor(d); say('star', `${shortName(d)} is grown up, and has earned a second name.`, d.i); }
      if (d.a === 84) say('dragon', `${fullName(d)} is an elder now. No more missions, but many more stories.`, d.i);
    }
    const old = s.ds.find(d => d.a > 96 && s.ds.length > 5 && chance(.25));
    if (old) {
      s.ds = s.ds.filter(d => d !== old);
      if (old.w) s.items.push(old.w);
      s.left = [...s.left, [old.n, old.t, old.g]].slice(-12);
      for (const k of Object.keys(s.bonds)) if (k.split('-').includes(String(old.i))) delete s.bonds[k];
      for (const d of s.ds) if (d.m === old.i) delete d.m;
      say('moon', `${fullName(old)} has flown to the Quiet Isles, where the oldest dragons rest in the sun. The whole clan flew along for the first mile.`);
      if (s.leader === old.i) {
        const next = [...s.ds].filter(d => d.a >= 7).sort((a, b) => b.l - a.l)[0] || s.ds[0];
        s.leader = next.i;
        say('star', `${fullName(next)} leads the clan now.`, next.i);
      }
    }
    // Eggs
    for (const egg of s.eggs.filter(e => e.at <= s.moon)) {
      s.eggs = s.eggs.filter(e => e !== egg);
      const r = rnd(TRAITS.length), d = { i: 0, n: freeName(s), t: -1, g: egg.g, a: 0, s: makeStats(r, -2 + Math.max(0, s.up.cradle - 1) * 2), x: 0, l: 1, u: 0, pw: [], r, f: rnd(2), h: 0, log: [] };
      if (egg.p) d.p = egg.p;
      join(s, d, 'hatched');
      d.name = 1;
      say('egg', 'An egg has hatched! The little one needs a name.', d.i);
      for (const i of egg.p || []) addBond(s, d, byId(s, i), 6);
    }
    for (const a of shuffle(grown.filter(d => d.f && !d.m && s.ds.includes(d)))) {
      const b = grown.find(d => !d.f && !d.m && s.ds.includes(d) && bond(s, a, d) >= 7 && !related(a, d));
      if (b && chance(.45)) { a.m = b.i; b.m = a.i; note(s, a, 'mate', b.n); note(s, b, 'mate', a.n); say('heart', `${shortName(a)} and ${shortName(b)} have decided to share a nest.`, a.i); break; }
    }
    if (s.up.cradle && s.ds.length + s.eggs.length < room(s) && s.eggs.length < 2) {
      const homes = s.ds.filter(d => d.f && d.m && byId(s, d.m) && stage(d) === 'grown');
      if (homes.length && chance([0, .3, .42, .55][s.up.cradle])) {
        const a = pick(homes), b = byId(s, a.m);
        s.eggs.push({ g: root.Looks.child(a.g, b.g), at: s.moon + 2, p: [a.i, b.i] });
        say('egg', `There is an egg in ${shortName(a)} and ${shortName(b)}'s nest!`, a.i);
      }
    }
    // Small moments
    const awake = s.ds.filter(d => stage(d) !== 'hatchling');
    for (let i = 0; i < 2 && awake.length > 1; i++) {
      const [a, b] = shuffle(awake), v = bond(s, a, b);
      if (i && chance(.4)) { say('dragon', fill(pick(root.MOMENTS.alone), s, { a, b }), a.i); continue; }
      const bad = chance(v < 0 ? .45 : v > 3 ? .06 : .2);
      addBond(s, a, b, bad ? -2 : 2);
      say(bad ? 'cross' : 'heart', fill(pick(root.MOMENTS[bad ? 'bad' : 'good']), s, { a, b }), a.i);
    }
    makeBoard(s);
    if (s.moon % 12 === 5) say('star', 'It is time for the Moon Games! They only come once a year. Look on the map.');
    const fresh = Object.keys(REGIONS).filter(r => open(s, r) && !(s.known || []).includes(r));
    if (s.known) for (const r of fresh) say('map', r === 'starwell' ? 'All five shards are singing. A new place shines on the map.' : `Our fame has spread. ${REGIONS[r].name} is open to us now.`);
    s.known = Object.keys(REGIONS).filter(r => open(s, r));
    s.news = { list: news, council: makeCouncil(s) };
  }
  function makeCouncil(s) {
    const age = d => stage(d), adults = s.ds.filter(d => age(d) === 'grown' || age(d) === 'elder'), any = s.ds.filter(d => age(d) !== 'hatchling');
    const two = list => { const [a, b] = shuffle(list); return a && b ? [a, b] : null; };
    const pairs = test => { const all = []; any.forEach((a, i) => any.slice(i + 1).forEach(b => { if (test(bond(s, a, b))) all.push(chance(.5) ? [a, b] : [b, a]); })); return all.length ? pick(all) : null; };
    const withOther = (list, also = any) => { const a = pick(list); const b = a && pick(also.filter(d => d !== a)); return a && b ? [a, b] : null; };
    const when = {
      any: () => two(any), two: () => two(adults), friends: () => pairs(v => v >= 4), rivals: () => pairs(v => v <= -2), young: () => withOther(s.ds.filter(d => age(d) === 'fledgling'), adults),
      hatchling: () => withOther(s.ds.filter(d => age(d) === 'hatchling'), adults), elder: () => withOther(s.ds.filter(d => age(d) === 'elder')), hurt: () => withOther(s.ds.filter(d => d.h)),
      winter: () => season(s) === 'winter' && two(any), spring: () => season(s) === 'spring' && two(any), hungry: () => s.hungry && two(any), rich: () => s.gems >= 6 && two(any),
      room: () => s.ds.length + s.eggs.length < room(s) && two(any), clan2: () => Object.values(s.like).some(v => v >= 3) && two(any),
    };
    const recent = s.asked || [];
    const urgent = s.hungry && !recent.includes('c-hungry') ? ['c-hungry'] : [];
    for (const e of [...COUNCILS.filter(x => urgent.includes(x.id)), ...shuffle(COUNCILS.filter(x => !recent.includes(x.id)))]) {
      const cast = when[e.where[0]]?.();
      if (!cast) continue;
      s.asked = [...recent, e.id].slice(-7);
      const likes = Object.keys(RIVALS).filter(k => e.id !== 'c-rivalgift' || s.like[k] >= 3);
      return { id: e.id, a: cast[0].i, b: cast[1].i, v: pick(likes), done: null };
    }
    return null;
  }
  function decide(s, index) {
    const q = s.news.council, c = SCENES[q.id].picks[index], a = byId(s, q.a), b = byId(s, q.b);
    const won = Math.random() < odds(s, a, c).p, side = won || !c.lose ? c.win : c.lose;
    if (STATS.includes(c.test)) learn(a, won ? 4 : 2);
    q.done = { c: index, won: won ? 1 : 0, lines: apply(s, side.fx, a, b, q.v) };
    return q.done;
  }

  // ---------- Camp ----------
  const upgradeCost = (s, k) => UPGRADES[k][2][s.up[k]];
  function build(s, k) {
    const c = upgradeCost(s, k);
    if (c === undefined || s.gems < c) return false;
    s.gems -= c; s.up[k]++;
    return true;
  }
  function heal(s, d) { if (!d.h || s.herbs < 3) return false; s.herbs -= 3; d.h = 0; return true; }
  function wear(s, d, item) {
    if (item && !s.items.includes(item)) return;
    if (d.w) s.items.push(d.w);
    delete d.w;
    if (item) { s.items = s.items.filter(i => i !== item); d.w = item; }
  }

  // ---------- Putting names into the stories ----------
  function fill(text, s, { a, b, x, y, v }) {
    const who = a || x, he = who?.f ? 'she' : 'he';
    const words = {
      a: a && shortName(a), b: b && shortName(b), x: x && shortName(x), y: y && shortName(y), L: shortName(leader(s)), clan: `the ${clanName(s)} Clan`, rival: v ? RIVALS[v][0] : 'Mossback',
      he, He: he[0].toUpperCase() + he.slice(1), him: who?.f ? 'her' : 'him', his: who?.f ? 'her' : 'his', His: who?.f ? 'Her' : 'His', himself: who?.f ? 'herself' : 'himself',
    };
    return text.replace(/\{(\w+)\}/g, (all, k) => words[k] ?? all).replace(/(^|[.!?…]["”]? |["“])the (?=\w+ Clan)/g, '$1The ');
  }

  // ---------- Reading a saved game. It can come from anywhere, so only sensible clans are let in. ----------
  function valid(s) {
    try {
      const int = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
      if (s.version !== 1 || !Object.hasOwn(HOMES, s.home) || !int(s.name[0], 0, 11) || !int(s.name[1], 0, 11)) return false;
      if (![s.moon, s.food, s.herbs, s.gems, s.fame, s.next].every(x => int(x, 0, 1e6))) return false;
      if (!Object.keys(UPGRADES).every(k => int(s.up[k], 0, 3)) || !Object.keys(RIVALS).every(k => int(s.like[k], -9, 9))) return false;
      const ok = d => int(d.i, 0, 1e6) && int(d.n, 0, NAMES.length - 1) && int(d.t, -1, TITLES.length - 1) && root.Looks.valid(d.g) && int(d.a, 0, 9999) && d.s.length === 4 && d.s.every(x => int(x, 0, 99))
        && int(d.l, 1, 12) && int(d.u, 0, 12) && int(d.x, 0, 999) && int(d.r, 0, TRAITS.length - 1) && int(d.h, 0, 9) && d.pw.every(p => Object.hasOwn(POWERS, p)) && (!d.w || Object.hasOwn(ITEMS, d.w)) && Array.isArray(d.log)
        && (!d.need || d.need.every(t => int(t, 0, TITLES.length - 1)));
      if (!s.ds.length || s.ds.length > 24 || !s.ds.every(ok) || !s.items.every(i => Object.hasOwn(ITEMS, i)) || !s.shards.every(r => SHARDS.includes(r))) return false;
      if (!s.eggs.every(e => root.Looks.valid(e.g) && Number.isInteger(e.at)) || !s.board.every(b => REGIONS[b.r] && (KINDS[b.k] || b.k === 'games'))) return false;
      if (s.trip && !(REGIONS[s.trip.r] && s.trip.party.every(i => byId(s, i)) && s.trip.steps.every(x => SCENES[x]) && int(s.trip.at, 0, 2) && s.trip.cast)) s.trip = null;
      if (s.news?.council && !(SCENES[s.news.council.id] && byId(s, s.news.council.a) && byId(s, s.news.council.b))) s.news.council = null;
      return true;
    } catch { return false; }
  }

  root.Clan = {
    NAMES, CLAN_A, CLAN_B, TITLES, TRAITS, STATS, STAT_NAMES, BREATHS, POWERS, ITEMS, HOMES, SEASONS, RIVALS, REGIONS, SHARDS, KINDS, RANKS, UPGRADES, QUESTS, SCENES, MISSIONS, GAMES, COUNCILS,
    stage, isYoung, fullName, shortName, xpNeeded, breathOf, hasBreath, trait, stat, freeName, stranger, titlesFor, byId, leader, clanName, season, room, rank, canGo, open, bond, feeling, note, growChoices, grow,
    newClan, questReady, startTrip, party, odds, oddsWord, affordable, choose, nextStep, goHome, newMoon, decide, upgradeCost, build, heal, wear, fill, valid, pick, shuffle, rnd,
  };
})();
