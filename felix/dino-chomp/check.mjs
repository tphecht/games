// Plays many games without a screen and reports how they went.
//   node felix/dino-chomp/check.mjs [games]
import { Island, height } from './map.js';
import { Game, angle, canEat, viewOf } from './play.js';
import { KIND_IDS, KINDS, WILD, NAMES } from './kinds.js';

const games = Number(process.argv[2]) || 18, problems = new Set(), rows = [];
if (new Set(NAMES).size !== NAMES.length) problems.add('A name is in the list twice');
for (const k of KIND_IDS) if (!(k in WILD) || KINDS[k].colors.length !== 4) problems.add(`${k} is missing something`);
const island = new Island();
console.log(`${island.things.length} trees and rocks, ${island.bushes.length} bushes`);

for (let i = 0; i < games; i++) {
  const kind = KIND_IDS[i % KIND_IDS.length], g = new Game(island, { kind }), p = g.player;
  const marks = {}, skill = i % 2; // every other game is played by someone careless
  let hunted = 0, kings = 0, react = 0, used = 0;
  while (!g.over && g.time < 900) {
    if ((react -= 1 / 30) <= 0) {
      react = skill ? .25 : .5;
      let run = 1e9, foe, best = 0, food;
      for (const d of g.dinos) {
        const far = Math.hypot(d.x - p.x, d.z - p.z);
        if (d === p || far > viewOf(p.scale)) continue;
        if (canEat(d, p)) { if (far - d.scale * 2 < run) { run = far - d.scale * 2; foe = d; } } else if (canEat(p, d) && d.n / (far + p.scale) > best) { best = d.n / (far + p.scale); food = d; }
      }
      p.go = true; p.wantRun = false;
      if (foe && run < (skill ? 2 + p.scale * 1.5 : 1.5)) { p.want = Math.atan2(p.x - foe.x, p.z - foe.z) + (Math.random() - .5); p.wantRun = true; if (!p.power) { g.usePower(); used++; } }
      else if (food) { p.want = Math.atan2(food.x - p.x, food.z - p.z); p.wantRun = p.run > 1.2 && Math.hypot(food.x - p.x, food.z - p.z) < 3 + p.scale * 3; }
      else if (Math.random() < .2 || Math.hypot(p.x, p.z) > 100) p.want = Math.atan2(-p.x, -p.z) + (Math.random() - .5) * 2;
    }
    g.step(1 / 30);
    for (const e of g.events) { if (e.type === 'hunt') hunted++; if (e.type === 'king') kings++; }
    g.events.length = 0;
    for (const m of [10, 25, 50, 100, 200]) if (p.n >= m) marks[m] ??= Math.round(g.time);
    for (const d of g.dinos) if (![d.x, d.z, d.dir, d.n, d.speed].every(Number.isFinite)) problems.add('A dinosaur has a broken number: ' + JSON.stringify([d.kind, d.x, d.z, d.dir, d.n]));
    if (g.dinos.length > 55) problems.add('Too many dinosaurs');
  }
  rows.push({ kind, skill: skill ? 'careful' : 'careless', seconds: Math.round(g.time), top: Math.floor(p.top), eaten: p.eaten, hunted, kings, powers: used, 'size at (s)': JSON.stringify(marks) });
}
console.table(rows);
if (problems.size) { console.log('PROBLEMS\n' + [...problems].join('\n')); process.exit(1); } else console.log('No problems found.');
