// Plays the game without a screen and lists what broke: node violet/serpent-hollow/check.mjs [days] [games]
import { House, STAGES } from './house.js';
import { SPECIES, ORDER, foodFor, KIN } from './species.js';
import { DECOR, GROUNDS } from './decor.js';
import { PLOTS } from './places.js';
import { chances, child, stranger, shows, looks, nameOf, known } from './gene.js';
import { GOALS, QUIZ } from './goals.js';
const days = +process.argv[2] || 40, games = +process.argv[3] || 3, bad = new Set(), any = l => l[Math.random() * l.length | 0];
// chances must agree with what is really born
for (const sp of ORDER) { const hide = SPECIES[sp].genes.flatMap(g => g.alleles || [g]).filter(a => a.kind !== 'kin').map(a => a.id).slice(0, 3); if (!hide.length) continue; const o = sp === 'star' ? { kin: ['ember', 'tide'] } : {}, a = stranger(sp, { hides: hide, ...o }), b = stranger(sp, { hides: hide, ...o }), c = chances(sp, a.g, b.g), n = {}, N = 20000; for (let i = 0; i < N; i++) { const k = looks(sp, child(sp, a, b).g) || 'classic'; n[k] = (n[k] || 0) + 1; } for (const x of c) if (Math.abs((n[x.key] || 0) / N - x.p) > .02) bad.add(`chances ${sp} ${x.key}: ${x.p} but ${(n[x.key] || 0) / N}`); if (Math.abs(c.reduce((t, x) => t + x.p, 0) - 1) > 1e-6) bad.add('chances do not add up ' + sp); }
const it = id => DECOR.findIndex(d => d.id === id);
function furnish(h, i, sp) { const C = h.plots[i], put = (id, x, z) => { if (!C.decor.some(d => DECOR[d.t].id === id && Math.sign(d.x) === Math.sign(x)) && h.open(DECOR[it(id)])) h.place(i, it(id), x, z); }; put('bark', -.3, -.2); put('moss', .3, -.2); put('bowl', .35, .25); if (h.coins > 60) { put('fork', 0, -.2); put('fern', -.1, -.3); put('flat', -.2, .2); if (sp === 'star') put('crystal', .1, .1); } const S = SPECIES[sp], mid = (S.damp[0] + S.damp[1]) / 2; C.temp = Math.round((S.heat[0] + S.heat[1]) / 2); C.ground = GROUNDS.map((g, n) => [Math.abs(g.damp + 6 - mid) + (S.likes.includes('dig') && !g.dig ? 50 : 0) + (g.level > h.level ? 99 : 0), n]).sort((a, b) => a[0] - b[0])[0][1]; }
for (let n = 0; n < games; n++) {
  let h = new House(); const log = []; h.hooks.change = (k, v) => { if (k === 'level') log.push(`L${v}@${h.day}`); if (k === 'goal') log.push(`${v.id}@${h.day}`); };
  for (let d = 0; d < days; d++) {
    for (let t = 0; t < 28; t++) {
      h.tick(.5); h.plots.forEach((C, i) => { for (const w of h.needs(i)) { if (w.act === 'feed') { const f = foodFor(w.s.sp, h.stage(w.s)); if (!h.food[f]) h.buyFood(f); const r = h.feed(w.s, f); if (!['eaten', 'none', 'blue', 'full'].includes(r)) bad.add('feeding: ' + r); } if (w.act === 'water') h.water(i); if (w.act === 'scoop') h.scoop(i); if (w.act === 'skin') { const s = h.takeSkin(i); if (s?.id && s.k.includes('?') && h.coins > 60) h.test(s.id); } if (w.act === 'soak') h.soak(w.s); if (w.act === 'heal') h.heal(w.s); if (w.act === 'wipe') h.wipe(i); if (w.act === 'mist') h.mist(i); if (w.act === 'eggs') { const c = h.clutches.find(c => c.at === i); if (c.live) while (c.kids.some(Boolean)) { if (!h.hatch(c, c.kids.findIndex(Boolean))) break; } else h.incubate(c); } } });
      for (const s of h.tubs) if (h.hungry(s)) { const f = foodFor(s.sp, h.stage(s)); if (!h.food[f]) h.buyFood(f); h.feed(s, f); }
      for (const c of [...h.clutches]) { if (c.at === 'c') h.incubate(c); if (c.at === 'i') { const S = SPECIES[c.sp].hatch; c.temp = S[0] + 1; if (h.ready(c)) while (c.kids.some(Boolean)) if (!h.hatch(c, c.kids.findIndex(Boolean))) break; } }
      h.takeGift();
    }
    if (h.shards >= 3 && !h.moon) h.openMoon();
    for (const s of h.snakes) if (!h.canHold(s) && Math.random() < .5) h.held(s, true);
    for (const a of [...h.asks]) { const s = h.matches(a)[0]; if (s && h.snakes.filter(o => o.sp === s.sp).length > 2) h.rehome(s, a); }
    // new cages for snakes in drawers, best looks first; the rest find a home
    for (const s of [...h.tubs].sort((a, b) => shows(b.sp, b.g).length - shows(a.sp, a.g).length)) { const S = SPECIES[s.sp], room = s.sp === 'star' ? 'moon' : null; let i = h.plots.findIndex((C, i) => C && !h.misfit(s, i) && (!room || PLOTS[i].room === 'moon')); if (i < 0 && h.coins > 150) { i = h.plots.findIndex((C, i) => !C && (room ? PLOTS[i].room === 'moon' : PLOTS[i].room === 'hall' || h.level >= 5 && PLOTS[i].room === 'rain')); if (i >= 0) h.build(i, S.grown); } if (i >= 0 && h.plots[i]) { h.move(s, i); } else if (h.stage(s) === 2 && !h.canGo(s)) h.rehome(s); }
    h.plots.forEach((C, i) => { const s = h.in(i)[0]; if (s && s.visit === undefined) furnish(h, i, s.sp); });
    for (const sp of ORDER) { const f = h.snakes.filter(s => s.sp === sp && s.sex === 'f' && !h.notReady(s)), m = h.snakes.filter(s => s.sp === sp && s.sex === 'm' && !h.notReady(s)); if (f.length && m.length && h.clutches.length < 3) h.court(any(f), any(m)); if (h.can(sp) && h.coins > 200) for (const o of h.offers) if (o.s.sp === sp && !o.sold && !h.snakes.some(s => s.sp === sp && s.sex === o.s.sex)) h.buy(o); }
    for (const s of h.snakes) { if (![s.food, s.trust, s.health, s.age].every(Number.isFinite)) bad.add('not a number in ' + s.sp); if (s.g.length !== SPECIES[s.sp].genes.length * 2) bad.add('genotype length ' + s.sp + s.g); }
    h.sleep(); const text = JSON.stringify(h.pack()); if (text.length > 19000) bad.add('save is ' + text.length); const g = new House(JSON.parse(text)); if (JSON.stringify(g.pack()).length !== text.length && Math.abs(JSON.stringify(g.pack()).length - text.length) > 60) bad.add(`save changes when loaded: ${text.length} ${JSON.stringify(g.pack()).length}`); g.hooks = h.hooks; h = g;
  }
  console.log(`game ${n + 1}: day ${h.day}, level ${h.level}, hearts ${h.hearts}, coins ${h.coins}, snakes ${h.snakes.length}, cages ${h.plots.filter(Boolean).length}, looks ${Object.entries(h.found).map(([k, l]) => k + ' ' + l.length).join(', ')}, save ${JSON.stringify(h.pack()).length}\n  ${log.join(' ')}\n  ${JSON.stringify(h.stats)}`);
}
for (const q of QUIZ) if (q[2].length !== 3) bad.add('question ' + q[1]); console.log(bad.size ? 'BROKEN:\n' + [...bad].join('\n') : 'All good.');
