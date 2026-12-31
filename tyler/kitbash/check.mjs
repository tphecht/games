// Plays whole games without a screen and reports what is too strong or too weak.
//   node tyler/kitbash/check.mjs [games] [seats] [seed]
//   node tyler/kitbash/check.mjs worth [games]   also writes worth.js, which teaches the computers what things are worth
//   node tyler/kitbash/check.mjs ways [games]    four ways to draft against each other: none should run away with it
//   node tyler/kitbash/check.mjs spar            makes spar.js again: ordinary armies to practice against
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { writeFileSync } from 'node:fs';
import { CALLINGS, FACTIONS, SIDES, UNITS, ALL_UNITS } from './units.js';
import { ALL, PARTS, PAINT_IDS, SLOTS, priceOf } from './parts.js';
import { BENCH, bonds, capOf, checkArmy, onBench, onField, paintCount, spare } from './army.js';
import { random } from './fight.js';
import { PICKS, ROUNDS, pickValue } from './draft.js';
import { Table } from './table.js';
import { WORTH } from './worth.js';

const mode = ['worth', 'spar', 'ways'].includes(process.argv[2]) ? process.argv[2] : '', arg = process.argv.slice(mode ? 3 : 2);
const games = +arg[0] || (mode === 'spar' ? 12 : 60), seats = +arg[1] || 4, seed0 = +arg[2] || 7;
const crews = isMainThread ? Math.max(1, availableParallelism()) : 0, mine = isMainThread ? 0 : Math.ceil(games / workerData.of);
const D = { units: {}, late: {}, lv: {}, facs: {}, callings: {}, rare: {}, sides: {}, paints: {}, parts: {}, kinds: {}, bots: {}, levels: {}, close: {}, times: [], draws: 0, fights: 0, typical: [[], [], [], [], []], bad: [], gold: {}, mix: {} };
const WAYS = [['only one faction', [2.2, 0]], ['callings first', [.3, 2.2]], ['both alike', [1, 1.2]], ['just strong ones', [.1, .1]]];
const mark = (o, k, v) => { const x = o[k] ||= [0, 0]; x[0] += v; x[1]++; };

if (!isMainThread) {
  const r = random(seed0 * 1000 + workerData.n);
  for (let g = 0; g < mine; g++) {
    const t = { size: seats, seats: [], sharp: true }, T = new Table(t, () => r() * 2 ** 32 >>> 0); T.alone = true;
    // One seat in four has no favorites, and in every other game it clips anything at random
    const plain = g % 4, wild = g % 2;
    const base = Table.prototype.bot; T.bot = s => mode === 'ways' ? { mind: WAYS[(t.seats.indexOf(s) + g) % 4][1] } : t.seats.indexOf(s) === plain ? null : base.call(T, s);
    const choose = T.choose; T.choose = i => {
      const p = T.packAt(i), open = p.parts.map((id, k) => p.gone[k] ? null : k).filter(k => k !== null);
      if (t.pick <= 5) { const v = open.map(k => p.parts[k]).filter(id => id !== 'knife').map(id => pickValue(t.seats[i].army, id, t.round)).sort((a, b) => b - a); if (v.length > 2) { mark(D.close, `round ${t.round}: second within 3 of the best`, +(v[0] - v[1] < 3)); mark(D.close, `round ${t.round}: third within 5`, +(v[0] - v[2] < 5)); } }
      if (i === plain && wild && mode !== 'ways') { t.seats[i].second = null; return open[r() * open.length | 0]; }
      return choose.call(T, i);
    };
    T.watch = (f, a, b) => {
      const place = T.field(); D.fights++; D.times.push(f.time); if (f.winner < 0) D.draws++;
      [a, b].forEach((i, side) => {
        const s = t.seats[i], v = f.winner < 0 ? .5 : +(f.winner === side), field = onField(s.army), random_ = i === plain && wild && mode !== 'ways';
        mark(D.bots, mode === 'ways' ? WAYS[(i + g) % 4][0] : random_ ? 'Clips anything at random' : i === plain ? 'No favorites' : s.name, v);
        if (random_) return;
        for (const m of field) { mark(D.units, m.id, v); mark(D.rare, `${'curh'[UNITS[m.id].rarity - 1]}${m.lv}, round ${t.round}`, v); mark(D.lv, `level ${m.lv}, round ${t.round}`, v); if (t.round > 3) mark(D.late, m.id, v); for (const k of SLOTS) if (m[k]) mark(D.parts, m[k], v); }
        const d = bonds(field); for (const f of Object.keys(d.factions)) if (d.factions[f].tier) mark(D.facs, `${FACTIONS[f].name} ${FACTIONS[f].at[d.factions[f].tier - 1]}`, v);
        for (const c of Object.keys(d.callings)) if (d.callings[c].tier) mark(D.callings, `${CALLINGS[c].name} ${CALLINGS[c].at[d.callings[c].tier - 1]}`, v);
        mark(D.sides, d.tier ? `${SIDES[d.side].name} ${SIDES[d.side].at[d.tier - 1]}` : 'no side bonus', v);
        for (const p of PAINT_IDS) { const n = paintCount(field, p); if (n > 1) mark(D.paints, p + (n > 3 ? ' 4+' : ' 2-3'), v); }
        const far = field.filter(m => UNITS[m.id].range > 2).length / field.length; mark(D.kinds, far > .6 ? 'mostly ranged' : far < .15 ? 'nearly all hand to hand' : 'mixed', v);
      });
    };
    T.start();
    for (let k = 0; k < 40 && t.phase !== 'done'; k++) {
      T.carryOn();
      for (const s of t.seats) if (t.fights.length) {
        if (!checkArmy(s.army, s.gear, capOf(t.round), s.army)) D.bad.push('an automatic army breaks the rules');
        if (onBench(s.army).length > BENCH + PICKS) D.bad.push('the bench overflows'); if (s.gold < 0) D.bad.push('gold below zero');
      }
    }
    if (t.phase !== 'done') D.bad.push('a game got stuck');
    for (const s of t.seats) { // how one-sided a finished collection is
      const f = onField(s.army), n = {}, all = {}; for (const m of f) n[UNITS[m.id].faction] = (n[UNITS[m.id].faction] || 0) + 1; for (const m of s.army) all[UNITS[m.id].faction] = (all[UNITS[m.id].faction] || 0) + 1;
      mark(D.mix, 'share of the final army in its biggest faction', Math.max(...Object.values(n)) / f.length); mark(D.mix, 'factions in the final army', Object.keys(n).length);
      mark(D.mix, 'bonuses switched on in the final army', [...Object.values(bonds(f).factions), ...Object.values(bonds(f).callings)].filter(x => x.tier).length);
    }
    for (const s of t.seats) { mark(D.gold, 'left at the end', s.gold); mark(D.gold, 'parts bought', s.gear.length); const up = s.army.filter(m => m.lv > 1).length; mark(D.gold, 'level 2 and 3 miniatures', up); mark(D.gold, 'level 3 miniatures', s.army.filter(m => m.lv > 2).length); }
    void spare;
  }
  parentPort.postMessage(D); process.exit();
}
// spar needs the armies of every round, so it plays with a watcher of its own
if (mode === 'spar') {
  const out = Array.from({ length: ROUNDS }, () => []), r = random(5);
  for (let g = 0; g < games; g++) { const t = { size: 4, seats: [], sharp: g % 2 === 0 }, T = new Table(t, () => r() * 2 ** 32 >>> 0); T.alone = true; T.watch = (f, a) => { if (r() < .5) out[t.round - 1].push(onField(t.seats[a].army).map(({ id, lv, cell, weapon, head, back, base, paint }) => ({ id, lv, cell, weapon, head, back, base, paint }))); }; T.start(); while (t.phase !== 'done') T.carryOn(); }
  writeFileSync(new URL('./spar.js', import.meta.url), `// Ordinary armies for each round, to practice against. Made by check.mjs spar.\nexport const SPAR = ${JSON.stringify(out.map(l => l.filter((_, i) => i % Math.max(1, Math.floor(l.length / 14)) === 0).slice(0, 14)))};\n`);
  console.log('spar.js written'); process.exit();
}
await Promise.all(Array.from({ length: crews }, (_, n) => new Promise((done, fail) => {
  const w = new Worker(new URL(import.meta.url), { argv: process.argv.slice(2), workerData: { n, of: crews } });
  w.on('error', fail); w.on('exit', done);
  w.on('message', m => { for (const k in m) if (Array.isArray(m[k])) D[k].push(...m[k]); else if (typeof m[k] === 'number') D[k] += m[k]; else for (const i in m[k]) { const x = D[k][i] ||= [0, 0]; x[0] += m[k][i][0]; x[1] += m[k][i][1]; } });
})));
for (const b of new Set(D.bad)) { console.log('PROBLEM: ' + b); process.exitCode = 1; }
const pc = x => (x[0] / x[1] * 100).toFixed(0).padStart(3) + '%';
const table = (name, o, label = k => k, few = 20) => console.log(`\n${name}\n` + Object.entries(o).filter(e => e[1][1] >= few).sort((a, b) => b[1][0] / b[1][1] - a[1][0] / a[1][1]).map(([k, v]) => `  ${pc(v)} of ${String(v[1]).padStart(5)}  ${label(k)}`).join('\n'));
D.times.sort((a, b) => a - b); const T = q => D.times[D.times.length * q | 0] / 10;
console.log(`${Math.ceil(games / crews) * crews} games, ${D.fights} fights, ${D.draws} draws. Seconds: half end by ${T(.5)}, nine in ten by ${T(.9)}, longest ${D.times.at(-1) / 10}`);
for (const [k, v] of Object.entries(D.gold)) console.log(`  a player, ${k}: ${(v[0] / v[1]).toFixed(1)}`);
for (const [k, v] of Object.entries(D.mix)) console.log(`  ${k}: ${(v[0] / v[1]).toFixed(2)}`);
for (const [k, v] of Object.entries(D.close).sort()) console.log(`  ${pc(v)} ${k}`);
table('Factions', D.facs); table('Callings', D.callings); table('Rarity and level', D.rare); table('Sides', D.sides); table('Paints', D.paints); table('Style', D.kinds); table('Drafters', D.bots); table('Levels', D.lv);
table('Characters', D.units, k => `${UNITS[k].name} (${UNITS[k].faction}, ${'curh'[UNITS[k].rarity - 1]})`); table('Parts', D.parts, k => `${PARTS[k].name} (${PARTS[k].kind}, ${priceOf(k)})`);
if (mode === 'worth') {
  const w = {}, look = (o, list, mid, k) => { for (const x of list) if (o[x]?.[1] > 40) w[x] = +(((WORTH[x] || 0) + ((o[x][0] / o[x][1]) * 100 - mid(x)) * k).toFixed(1)); else if (WORTH[x]) w[x] = WORTH[x]; };
  look(D.units, ALL_UNITS.map(u => u.id), id => [0, 52, 54, 56.5, 61][UNITS[id].rarity], .3); look(D.parts, ALL.map(p => p.id), () => 54, .15);
  writeFileSync(new URL('./worth.js', import.meta.url), `// What each character and part is worth beyond its rarity or price. Made by check.mjs worth.\nexport const WORTH = ${JSON.stringify(w)};\n`); console.log('\nworth.js written');
}
