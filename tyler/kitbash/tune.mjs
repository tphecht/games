// Measures in real fights what each part adds to an ordinary half-drafted warband, and writes worth.js: how far
// the quick guess in build.js is off for each part, so that computer drafters judge parts better.
//   node tyler/kitbash/tune.mjs [warbands]     run it after changing parts.js or guess(), before check.mjs spar
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { writeFileSync } from 'node:fs';
import { ALL, PARTS } from './parts.js';
import { fight, random } from './fight.js';
import { STARTER, autobuild, guess } from './build.js';

const ids = ALL.filter(p => !p.starter).map(p => p.id), many = +process.argv[2] || 44;
if (!isMainThread) {
  const r = random(99), pick = a => a[r() * a.length | 0], kind = k => ids.filter(i => PARTS[i].kind === k && PARTS[i].tier < 3);
  const pool = () => ['body', 'body', 'body', 'hand', 'hand', 'hand', 'paint', pick(['head', 'back', 'base']), pick(['head', 'back', 'base'])].map(k => pick(kind(k)));
  const make = p => autobuild([...STARTER, ...p], r, {}, 300);
  const pools = Array.from({ length: many }, pool), foes = Array.from({ length: 26 }, pool).map(make);
  const wins = b => foes.reduce((n, f, i) => { const w = fight(b, f, i * 31 + 7).winner; return n + (w < 0 ? .5 : +(w === 0)); }, 0) / foes.length * 100;
  const plain = pools.map(p => { const b = make(p); return [wins(b), guess(b)]; });
  for (const id of ids.filter((_, i) => i % workerData.of === workerData.n)) {
    let win = 0, said = 0;
    pools.forEach((p, i) => { const b = make([...p, id]); win += wins(b) - plain[i][0]; said += guess(b) - plain[i][1]; });
    parentPort.postMessage([id, win / many, said / many]);
  }
} else {
  const of = availableParallelism(), out = {};
  await Promise.all(Array.from({ length: of }, (_, n) => new Promise((done, fail) => {
    const w = new Worker(new URL(import.meta.url), { argv: process.argv.slice(2), workerData: { n, of } });
    w.on('message', ([id, win, said]) => { out[id] = [win, said]; }); w.on('error', fail); w.on('exit', done);
  })));
  for (const id of ids) console.log(PARTS[id].kind.padEnd(6), id.padEnd(11), 'tier', PARTS[id].tier, ' adds', out[id][0].toFixed(1).padStart(5), 'points of wins, guessed', out[id][1].toFixed(1).padStart(5));
  writeFileSync(new URL('./worth.js', import.meta.url), `// What each part is worth beyond the quick guess in build.js. Made by tune.mjs.\nexport const WORTH = ${JSON.stringify(Object.fromEntries(ids.map(id => [id, +(out[id][0] - out[id][1]).toFixed(1)])))};\n`);
}
