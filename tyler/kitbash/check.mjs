// Plays whole games without a screen and reports what is too strong or too weak.
//   node tyler/kitbash/check.mjs [games] [seats] [seed]
//   node tyler/kitbash/check.mjs spar    makes spar.js again: ordinary warbands to practice against, after the parts change
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { ALL, PARTS, PAINT_IDS } from './parts.js';
import { STARTER, checkBand, partsOf } from './build.js';
import { fight, random } from './fight.js';
import { drawFields } from './fields.js';
import { BOTS, PICKS, ROUNDS, sprue, wayOf, botPick, botBand, schedule } from './draft.js';

const spar = process.argv[2] === 'spar', games = spar ? 12 : +process.argv[2] || 80, seats = +process.argv[3] || 4, seed0 = +process.argv[4] || 7;
const crews = isMainThread ? Math.max(1, availableParallelism() - 1) : 0;
const mine = isMainThread ? 0 : Math.ceil(games / workerData.of), r = random(seed0 * 1000 + (workerData?.n || 0));
const problem = m => { console.log('PROBLEM: ' + m); if (isMainThread) process.exitCode = 1; else parentPort.postMessage({ bad: 1 }); };
const CARELESS = { name: 'Clips anything at random' };
const typical = [[], [], []];
const S = {}, bots = {}, sizes = {}, paints = {}, times = [], picked = {};
let cuts = 0, found = 0, draws = 0, fights = 0;
const mark = (o, k, v) => { const x = o[k] ||= [0, 0]; x[0] += v; x[1]++; };

for (let g = 0; g < mine; g++) {
  // Tastes rotate; one seat in four has none, so parts are also judged by a neutral player
  const crew = Array.from({ length: seats }, (_, i) => i % 4 === 3 ? (g % 2 ? CARELESS : null) : BOTS[(g + i * (1 + g % 2)) % BOTS.length]);
  const bits = crew.map(() => []), knives = crew.map(() => 1);
  const total = crew.map(() => 0);
  const fields = drawFields(r);
  for (let round = 1; round <= ROUNDS; round++) {
    let packs = crew.map(() => sprue(r, round, seats));
    if (packs.some(p => new Set(p).size !== p.length)) problem('a sprue has the same part twice');
    for (let k = 0; k < PICKS; k++) {
      packs.forEach((p, i) => { const [id, two] = crew[i] === CARELESS ? [p[r() * p.length | 0]] : botPick(bits[i], p, crew[i], r, PICKS - k, knives[i], fields[round - 1]);
        if (two) { knives[i]--; cuts++; p[p.indexOf(two)] = 'knife'; bits[i].push(two); mark(picked, two, k + 1); }
        p.splice(p.indexOf(id), 1);
        if (id === 'knife') { knives[i]++; found++; } else { bits[i].push(id); mark(picked, id, k + 1); } });
      const way = wayOf(round); packs = packs.map((_, i) => packs[(i - way + seats) % seats]);
    }
    const bands = bits.map((b, i) => botBand(b, crew[i], r, fields[round - 1]));
    bands.forEach((b, i) => { if (!checkBand([...STARTER, ...bits[i]], b)) problem('an automatic warband breaks the rules'); });
    bands.forEach((b, i) => { if (crew[i] !== CARELESS) typical[round - 1].push(b); });
    for (const pair of schedule(seats).flat()) {
      const [a, b] = pair, seed = r() * 2 ** 32 >>> 0, f = fight(bands[a], bands[b], seed, false, fields[round - 1]);
      fights++; times.push(f.time); if (f.winner < 0) draws++;
      const tell = x => x.winner + ' ' + x.time + ' ' + x.units.map(u => [u.hp, u.x, u.y, u.did, u.took]);
      if (tell(fight(bands[a], bands[b], seed, true, fields[round - 1])) !== tell(f)) problem('the same fight went two ways');
      pair.forEach((s, side) => {
        const v = f.winner < 0 ? .5 : +(f.winner === side), band = bands[s];
        total[s] += v * round;
        mark(bots, crew[s]?.name || 'No taste', v); mark(sizes, band.length, v);
        if (crew[s] === CARELESS) return;
        for (const id of new Set(band.flatMap(partsOf))) mark(S, id, v);
        for (const p of PAINT_IDS) { const n = band.filter(m => m.paint === p).length; if (n) mark(paints, p + (n >= 4 ? ' 4+' : n >= 2 ? ' 2-3' : ' 1'), v); }
      });
    }
  }
}
if (!isMainThread) { parentPort.postMessage({ S, bots, sizes, paints, times, picked, draws, fights, cuts, found, typical }); process.exit(); }
await Promise.all(Array.from({ length: crews }, (_, n) => new Promise((done, fail) => {
  const w = new Worker(new URL(import.meta.url), { argv: process.argv.slice(2), workerData: { n, of: crews } });
  w.on('error', fail); w.on('exit', done);
  w.on('message', m => {
    if (m.bad) { process.exitCode = 1; return; }
    [[S, m.S], [bots, m.bots], [sizes, m.sizes], [paints, m.paints], [picked, m.picked]].forEach(([to, from]) => { for (const k in from) { const x = to[k] ||= [0, 0]; x[0] += from[k][0]; x[1] += from[k][1]; } });
    times.push(...m.times); draws += m.draws; m.typical.forEach((l, i) => typical[i].push(...l)); fights += m.fights; cuts += m.cuts; found += m.found;
  });
})));
if (spar) {
  const { writeFileSync } = await import('node:fs');
  writeFileSync(new URL('./spar.js', import.meta.url), `// Ordinary warbands for each round, to practice against. Made by check.mjs spar.\nexport const SPAR = ${JSON.stringify(typical.map(l => l.filter((_, i) => i % Math.floor(l.length / 14) === 0).slice(0, 14)))};\n`);
  console.log('spar.js written'); process.exit();
}
const pc = x => (x[0] / x[1] * 100).toFixed(0).padStart(3) + '%';
const table = (name, o) => console.log(`\n${name}\n` + Object.entries(o).filter(e => e[1][1] > 4).sort((a, b) => b[1][0] / b[1][1] - a[1][0] / a[1][1]).map(([k, v]) => `  ${pc(v)} of ${String(v[1]).padStart(5)}  ${PARTS[k]?.name || k}${picked[k] ? `  (clipped ${(picked[k][0] / picked[k][1]).toFixed(1)}, ${PARTS[k].kind})` : ''}`).join('\n'));
times.sort((a, b) => a - b);
console.log(`${Math.ceil(games / crews) * crews} games, ${fights} fights, ${draws} draws. Seconds: half end by ${times[times.length / 2 | 0] / 10}, nine in ten by ${times[times.length * .9 | 0] / 10}, longest ${times.at(-1) / 10}`);
console.log(`Hobby knives: used ${(cuts / games / seats).toFixed(2)} times a player, clipped back off a sprue ${(found / games / seats).toFixed(2)}`);
table('Parts: how often a warband with one wins', S); table('Paints', paints); table('Drafters', bots); table('Warband size', sizes);
for (const p of ALL) if (!p.starter && !picked[p.id]) console.log('never clipped:', p.name);
