// Reads every story and plays a few hundred clans by itself, to find mistakes and see how fast a clan grows.
//   node check.cjs [number of clans]
const fs = require('fs'), path = require('path');
global.window = globalThis;
global.HTMLElement = class {}; global.customElements = { define() {} }; global.document = { currentScript: { src: 'http://x/looks.js' } };
for (const f of ['looks.js', 'missions-1.js', 'missions-2.js', 'missions-3.js', 'quests.js', 'moons.js', 'clan.js', 'audio/clips.js', '../voice/reader.js']) (0, eval)(fs.readFileSync(path.join(__dirname, f), 'utf8'));
const C = window.Clan, problems = new Set(), say = x => problems.add(x);

// ---------- The writing ----------
const scenes = Object.values(C.SCENES), ids = [...C.MISSIONS, ...C.GAMES, ...C.COUNCILS].map(e => e.id);
if (new Set(ids).size !== ids.length) say('Two scenes share a name');
const pics = new Set(fs.readdirSync(path.join(__dirname, 'pics')).map(f => f.replace('.webp', '')));
const tokens = new Set(['a', 'b', 'x', 'y', 'L', 'clan', 'rival', 'he', 'He', 'him', 'his', 'His', 'himself']);
const FX = /^(food|gems|herbs|fame|like|xp|xpa|xpall|xpyoung)[+-]\d+$|^(item|egg|recruit|hurt|bond|bond-|bondall|heala)$/;
for (const e of scenes) {
  const council = C.COUNCILS.includes(e);
  if (!council && !pics.has(e.pic)) say(`${e.id}: no picture called ${e.pic}`);
  if (!council) for (const r of e.where) if (!C.REGIONS[r] && r !== 'games') say(`${e.id}: no place called ${r}`);
  if (!e.text || e.picks.length < 2) say(`${e.id}: needs words and at least two choices`);
  if (!e.picks.some(c => C.STATS.includes(c.test) || ['go', 'end'].includes(c.test))) say(`${e.id}: somebody might have nothing to choose`);
  for (const [text, intro] of [[e.text, true], ...e.picks.flatMap(c => [[c.label], [c.win?.text], [c.lose?.text]])]) {
    for (const [, k] of (text || '').matchAll(/\{(\w+)\}/g)) {
      if (!tokens.has(k)) say(`${e.id}: {${k}} means nothing`);
      if (intro && !council && 'ab'.includes(k)) say(`${e.id}: nobody has been chosen yet, so use {x} and {y}`);
      if (council && 'xy'.includes(k)) say(`${e.id}: use {a} and {b} in councils`);
    }
  }
  for (const c of e.picks) {
    if (![...C.STATS, ...C.BREATHS, 'go', 'end'].includes(c.test)) say(`${e.id}: cannot test ${c.test}`);
    if (!c.win) say(`${e.id}: "${c.label}" has no result`);
    if (C.STATS.includes(c.test) && !c.lose) say(`${e.id}: "${c.label}" cannot fail`);
    for (const f of [...(c.win?.fx || []), ...(c.lose?.fx || [])]) if (!FX.test(f)) say(`${e.id}: no reward called ${f}`);
  }
}
for (const r of Object.keys(C.REGIONS)) for (const k of new Set(C.REGIONS[r].kinds)) {
  const n = C.MISSIONS.filter(e => e.where.includes(r) && (!e.kinds.length || e.kinds.includes(k))).length;
  if (n < 3) say(`${r} has only ${n} scenes for ${k}`);
}
const missing = p => { if (!pics.has(p)) say(`no picture called ${p}`); };
for (const h of Object.keys(C.HOMES)) for (const s of C.SEASONS) missing(`camp_${h}_${s}`);
for (const u of Object.keys(C.UPGRADES)) for (const n of [1, 2, 3]) missing(`${u}_${n}`);

// ---------- Playing. good: picks the best dragon and the best choice. poor: taps anything. ----------
// The narrator: every line needs a recording. When the words change, run ../voice/make-voices.mjs (steps at its top).
const spoken = new Set(), cast = {};
window.Reader.setup({ clips: window.VOICE, words: () => cast });
const hear = t => { if (!spoken.has(t)) { spoken.add(t); for (const m of window.Reader.find(t).missing) say(`Not recorded: ${m}`); } };
const met = new Set();
function play(style, moons) {
  const chosen = [];
  while (chosen.length < 5) chosen.push(C.stranger({ ds: [] }, -1, chosen.map(d => d.n)));
  const s = C.newClan([C.rnd(12), C.rnd(12)], C.pick(Object.keys(C.HOMES)), chosen);
  const log = { shards: [], end: 0, tries: 0, wins: 0, size: 0, max: 0, hungry: 0, items: 0, up: 0, level: 0 };
  const text = t => { if (/\{|undefined|NaN/.test(t)) say(`Bad words: ${t}`); hear(t.replace(/^\+(?=\d)/, 'You get ').replace(/^−(?=\d)/, 'You lose ')); return t; };
  Object.assign(cast, { t: C.TITLES.map(t => t[1]), r: Object.values(C.RIVALS).map(r => r[0]), c: [C.clanName(s)], n: C.NAMES });
  for (let m = 0; m < moons; m++) {
    for (const d of s.ds) {
      if (d.need) { d.t = C.pick(d.need); delete d.need; }
      delete d.name;
      while (d.u) { const { list } = C.growChoices(d); if (!list.length) { say('Nothing to choose when growing'); break; } C.grow(s, d, style === 'good' && list === C.STATS ? C.STATS[d.s.indexOf(Math.max(...d.s))] : C.pick(list)); }
      if (style === 'good' && d.h) C.heal(s, d);
      if (s.items.length && !d.w) C.wear(s, d, s.items[0]);
    }
    for (const u of C.shuffle(Object.keys(C.UPGRADES))) if (style === 'good' ? C.build(s, u) : C.rnd(3) === 0 && C.build(s, u)) break;
    for (let trip = 0; trip < 4; trip++) {
      const ready = s.ds.filter(C.canGo);
      if (ready.length < 2) break;
      const quest = Object.keys(C.REGIONS).find(r => C.questReady(s, r));
      const strong = ready.sort((a, b) => b.l - a.l).slice(0, style === 'good' ? 3 : 2 + C.rnd(2));
      let r, k;
      if (quest && trip === 0) [r, k] = [quest, 'quest'];
      else {
        const board = s.food < s.ds.length * 1.5 ? s.board.filter(b => b.k === 'hunt').concat(s.board) : C.shuffle(s.board);
        if (!board.length) break;
        ({ r, k } = board[0]);
      }
      C.startTrip(s, r, k, strong.map(d => d.i));
      for (let n = 0; !s.trip.over; n++) {
        if (n > 5) { say('A mission never ends'); break; }
        const e = C.SCENES[s.trip.steps[s.trip.at]], cast = { x: C.byId(s, s.trip.cast.x), y: C.byId(s, s.trip.cast.y), v: s.trip.cast.v };
        met.add(e.id); text(C.fill(e.text, s, cast));
        const all = C.party(s).flatMap(d => e.picks.map((c, i) => [i, d, C.BREATHS.includes(c.test) && !C.hasBreath(d, c.test) ? -1 : C.odds(s, d, c).p - (c.test === 'go' ? .45 : 0)])).filter(x => x[2] > 0);
        const [i, d] = style === 'good' ? all.sort((a, b) => b[2] - a[2])[0] : C.pick(all);
        const done = C.choose(s, i, d.i), side = done.won || !e.picks[i].lose ? e.picks[i].win : e.picks[i].lose;
        text(C.fill(side.text, s, { ...cast, a: d, b: C.byId(s, done.b) })); done.lines.forEach(l => text(l[1]));
        if (C.STATS.includes(e.picks[i].test)) { log.tries++; log.wins += done.won; }
        C.nextStep(s);
      }
      if (k === 'quest' && s.shards.length > log.shards.length) log.shards.push(s.moon);
      if (s.end && !log.end) log.end = s.moon;
      C.goHome(s);
    }
    C.newMoon(s);
    s.news.list.forEach(l => text(l[1]));
    if (s.news.council) {
      const q = s.news.council, e = C.SCENES[q.id], picks = e.picks.map((c, i) => i).filter(i => C.affordable(s, e.picks[i]));
      met.add(q.id);
      if (!picks.length) say(`${q.id}: nothing can be chosen`);
      text(C.fill(e.text, s, { a: C.byId(s, q.a), b: C.byId(s, q.b), v: q.v }));
      C.decide(s, C.pick(picks));
    }
    s.news = null;
    log.hungry += s.hungry; log.max = Math.max(log.max, s.ds.length); log.size = Math.max(log.size, JSON.stringify(s).length);
    if (!C.valid(JSON.parse(JSON.stringify(s)))) { say('A saved clan would not open again'); break; }
    if (m === 11) log.year = [s.ds.length, s.gems, s.fame, s.food, Object.values(s.up).reduce((a, b) => a + b), Math.max(...s.ds.map(d => d.l))];
  }
  log.items = s.items.length + s.ds.filter(d => d.w).length; log.up = Object.values(s.up).reduce((a, b) => a + b); log.fame = s.fame; log.level = Math.max(...s.ds.map(d => d.l)); log.hatched = s.ds.filter(d => d.p).length;
  return log;
}
const runs = Number(process.argv[2] || 150);
for (const style of ['good', 'poor']) {
  const all = Array.from({ length: runs }, () => play(style, 60));
  const mid = f => all.map(f).sort((a, b) => a - b)[runs >> 1];
  console.log(style, {
    'tries that work': (all.reduce((n, l) => n + l.wins, 0) / all.reduce((n, l) => n + l.tries, 0)).toFixed(2),
    'after a year (dragons, gems, fame, food, upgrades, best level)': [0, 1, 2, 3, 4, 5].map(i => mid(l => l.year[i])).join(' '),
    'moon of each shard': [0, 1, 2, 3, 4].map(i => mid(l => l.shards[i] ?? 99)).join(' '), 'moon it is won': mid(l => l.end || 99),
    'after five years: dragons, born here, upgrades, treasures, fame, best level': [mid(l => l.max), mid(l => l.hatched), mid(l => l.up), mid(l => l.items), mid(l => l.fame), mid(l => l.level)].join(' '),
    'hungry moons': mid(l => l.hungry), 'biggest save': Math.max(...all.map(l => l.size)),
  });
}
const never = scenes.map(e => e.id).filter(i => !met.has(i));
if (never.length) say(`Never seen: ${never.join(', ')}`);
if (problems.size) { console.log([...problems].join('\n')); process.exitCode = 1; } else console.log(`All good: ${scenes.length} scenes, ${scenes.reduce((n, e) => n + e.picks.length, 0)} choices.`);
