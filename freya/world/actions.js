// What happens when something is tapped, eaten, worn or waved about.
import { W, make, attach, detach, release, remove, kid, info, burst, puff, feel, place, where, height, changed, after, rand, pick, hidden, inWater } from './world.js';
import { sound } from './sound.js';
import { isBeing, isPerson, isHorse, isSmall, tall, cry } from './actors.js';
import { THINGS, POTIONS, PRIZES, TOYS, COLORS } from './things.js';
import { read, write, SIZES } from './people.js';

const owner = o => { while (o.at) { o = o.at.to; if (!o.fixture && isBeing(o)) return o; } return null; };
export const spotOf = o => { const [x, y] = where(o); return [x, y - height(o) / 2]; };
const friends = () => W.all.filter(o => isBeing(o) && place(o) === W.place && !hidden(o));
const nearest = (x, y, test, reach = 320) => friends().filter(test).map(o => [Math.hypot(spotOf(o)[0] - x, spotOf(o)[1] - y), o]).filter(q => q[0] < reach).sort((a, b) => a[0] - b[0])[0]?.[1];
const voice = o => { const c = cry(o); if (c) return sound[c](); sound.talk([76, 69, 55 + o.who.tone % 3 * 4][o.who.size] + o.n % 4, 3 + Math.floor(Math.random() * 3)); };
export { voice, friends, nearest };
export const look = n => n > 1 ? String(Math.floor(Math.random() * n)) : '';
export const surprise = (from, x, y) => { const k = pick(from); return make(k, k === 'cone' ? '01' : look(THINGS[k].n), x, y); };

// ---------- eating and drinking ----------
export function bite(o, food) {
  const d = info(food);
  if (!d.food || o.chew > .55) return false;
  food.st++; o.chew = .8;
  const drink = d.use === 'eat', [x, y] = o.spot.mouth ? [(o.spot.mouth[0]) / W.scale + W.cam, (o.spot.mouth[1] - W.top) / W.scale] : spotOf(o);
  if (drink) { sound.sip(); o.sip = .6; } else { sound.munch(); burst('crumb', x, y + 6, 7, { color: d.juice != null && d.juice !== 9 ? undefined : '#f2c27a' }); }
  if (o.k === 'uni' && (d.juice != null || food.k === 'soup' || food.k === 'smoothie')) { o.st = 1 + (d.juice ?? +food.v); if (o.st === 10) { o.st = 0; enchant(o, 'rainbow'); } burst('star', x, y, 5); }
  if (food.st >= d.food) {
    const { k, v } = food;
    remove(food);
    after(.7, () => { if (o.gone) return; feel(o, d.potion ? 'wow' : 'love', 1.6); if (!d.potion) { sound.yum(); burst('heart', ...spotOf(o), 4); } });
    if (d.potion) enchant(o, POTIONS[+v || 0].does);
    if (d.magic) enchant(o, 'rainbow');
    if (k === 'honey' && o.k === 'bear') { o.cheer = 2; }
  }
  changed();
  return true;
}
export function enchant(o, what) {
  puff(o);
  if (what === 'big') { o.growTo = o.growTo < 1 ? 1 : 1.45; return; }
  if (what === 'small') { o.growTo = o.growTo > 1 ? 1 : .55; return; }
  if (what === 'plain') { o.growTo = 1; o.fx = null; o.st = 0; o.rest = !!o.at; return; }
  if (what === 'frog' && (isHorse(o) || o.k === 'frog')) what = 'rainbow';
  o.fx = what; o.fxT = { rainbow: 25, float: 14, frog: 11, glow: 40, hearts: 15 }[what];
  if (what === 'float' && !o.at) o.rest = false;
  if (what === 'frog') after(.3, sound.ribbit);
}

// ---------- using things ----------
const colorOf = o => COLORS[parseInt(o.v || '0', 36) % 8];
const USES = {
  eat(o, who) { if (who) bite(who, o); else { sound.clink(); burst('steam', ...spotOf(o), 3); } },
  pop(o) { sound.pop(); burst('confetti', where(o)[0], where(o)[1] - 95, 16); remove(o); },
  magic(o, who) {
    const [x, y] = spotOf(o), t = nearest(x, y, b => b !== who, 420) || who;
    burst('star', x, y - 20, 12); sound.magic();
    if (t) enchant(t, pick(['frog', 'rainbow', 'float', 'glow', 'big', 'small', 'hearts', t.growTo !== 1 ? 'plain' : 'rainbow']));
  },
  swish(o, who) { sound.whoosh(); if (who) feel(who, 'happy'); if (o.k === 'shovel') sound.dig(); },
  twirl(o, who) { sound.whoosh(); if (who) { who.cheer = 1; } },
  read(o, who) { sound.sparkle(); burst('star', ...spotOf(o), 4); if (who) { feel(who, 'wow', 1); after(1, () => voice(who)); } },
  strum(o, who) { if (!who || !sound.band('guitar', 0)) sound.strum(); burst('note', ...spotOf(o), 3); play(who); },
  toot(o, who) { sound.toot(); burst('note', ...spotOf(o), 3); play(who); },
  bang(o, who) { o.beat = !o.beat; sound.drum(o.beat ? 0 : 1); burst('note', ...spotOf(o), 1); play(who); },
  shake(o, who) { sound.shake(); burst('note', ...spotOf(o), 1); play(who); },
  speak(o) { sound[info(o).says]?.(); if (['ting'].includes(info(o).says)) burst('star', ...spotOf(o), 4); },
  water(o) {
    const [x, y] = spotOf(o);
    sound.pour();
    for (let i = 0; i < 6; i++) after(i * .1, () => burst('drop', x - 45 + rand(-8, 8), y, 3, { v: 60, vy: 60 }));
    for (const f of W.place.fixtures) if (f.water && Math.abs(f.x - x) < 210 && Math.abs(f.y - y) < 330) after(.5, () => f.water(f));
    const b = nearest(x - 60, y + 40, () => true, 120); if (b) feel(b, 'laugh');
  },
  glow(o) { o.lit = !o.lit; sound.ting(); },
  snow(o) { sound.sparkle(); burst('snow', ...spotOf(o), 26); },
  flash(o) { sound.flash(); W.flash = 1; for (const b of friends()) { feel(b, pick(['happy', 'silly', 'star'])); b.cheer = .9; } },
  ring(o, who) { sound.ring(); if (who) after(.9, () => { voice(who); feel(who, 'happy'); }); },
  unwrap(o) {
    const at = o.at, [x, y] = where(o), list = o.k === 'gift' ? PRIZES : TOYS;
    sound.tada(); burst('confetti', x, y - 40, 34); burst('star', x, y - 40, 8);
    const here = place(o), root = !at;
    remove(o);
    const prize = surprise(list, x, y - 20); prize.place = here;
    if (root || at.to.fixture) release(prize, rand(-60, 60), -700); else if (['hl', 'hr', 'hold'].includes(at.slot)) attach(prize, at.to, at.slot); else release(prize, 0, -500);
    const b = nearest(x, y, () => true, 500); if (b) { feel(b, 'star'); b.cheer = 1; }
  },
  hatch(o) {
    o.st++; o.use = .5; sound.tick(); burst('dust', ...spotOf(o), 3, { color: '#c9f0dc' });
    if (o.st < 3) return;
    const [x, y] = where(o); const here = place(o);
    remove(o); sound.tada(); burst('puff', x, y - 40, 8); burst('star', x, y - 40, 10);
    const baby = make('dragon', '', x, y, here); baby.grow = .2; baby.growTo = .7; feel(baby, 'love', 2.5); release(baby, 0, -500); after(.6, sound.roar);
  },
  dye(o, who) {
    const [x, y] = spotOf(o), c = parseInt(o.v || '0', 36) % 7, t = nearest(x, y, b => b !== who && (b.k === 'p' || b.k === 'uni'), 260) || who;
    sound.scrub(); burst('drop', x, y - 20, 12, { color: colorOf(o) });
    if (t?.k === 'uni') { t.st = [6, 5, 9, 3, 4, 2, 1][c]; feel(t, 'happy'); }
    if (t?.k === 'p') { recolor(t, { tone: [6, 7, 8, 3, 9, 5, 11][c] }); feel(t, 'star'); }
  },
  bubbles(o) { sound.bubble(); const [x, y] = spotOf(o); for (let i = 0; i < 9; i++) after(i * .08, () => burst('bubble', x + rand(-14, 14), y - 25, 1, { vx: rand(10, 90), size: rand(9, 24), life: 3.4 })); },
  spin(o) { sound.whoosh(); burst('star', ...spotOf(o), 4); },
  scrub(o, who) { sound.scrub(); if (who) { feel(who, 'happy'); burst('bubble', ...spotOf(who), 4); } },
  pour(o) { sound.pour(); const [x, y] = spotOf(o); burst('steam', x - 40, y - 20, 5); const cup = W.all.find(q => q.k === 'teacup' && place(q) === W.place && Math.hypot(spotOf(q)[0] - x, spotOf(q)[1] - y) < 240); if (cup) { cup.st = 0; burst('steam', ...spotOf(cup), 4); } },
};
const play = who => { if (who) { who.cheer = 0; feel(who, 'happy'); } for (const b of friends()) if (b !== who && !(b.cheer > 0) && Math.random() < .5) b.cheer = 1.1; };
export function use(o) {
  const d = info(o), who = owner(o);
  o.use = .45;
  if (who) who.show = 7; // off they go again
  if (d.use) USES[d.use](o, who);
  else if (d.food && who) bite(who, o);
  else if (d.roll || d.fly) ride(o);
  else if (d.bouncy && !o.at) release(o, rand(-160, 160), -900);
  else sound[d.says || 'tap']?.();
  changed();
}
function ride(o) {
  const who = kid(o, 'seat');
  if (info(o).fly) { sound.whoosh(); if (!who) return; o.vx = (o.sky?.x ?? o.x) > W.place.w / 2 ? -700 : 700; feel(who, 'laugh', 2); burst('star', ...spotOf(o), 12); return; }
  sound[who ? 'horn' : 'whoosh'](); o.vx = o.x > W.place.w - 700 ? -760 : o.x < 600 ? 760 : pick([-760, 760]);
  if (who) feel(who, 'laugh', 2);
}

// ---------- tapping a friend ----------
export function poke(o) {
  const held = ['hl', 'hr', 'hold'].map(s => kid(o, s)).find(k => k && !isBeing(k) && (info(k).use || info(k).food));
  if (held) return use(held);
  if (o.at?.to && !o.at.to.fixture && (info(o.at.to).roll || info(o.at.to).fly)) return use(o.at.to);
  if (o.at?.slot === 'ride') return poke(o.at.to);
  if (o.pose === 'lie') { feel(o, 'wow', 1.3); voice(o); return; }
  voice(o);
  if (isHorse(o)) { o.gallop = 1.1; burst(o.k === 'uni' ? 'star' : 'heart', ...spotOf(o), 9); if (o.k === 'uni') sound.sparkle(); for (const r of o.kids) if (isBeing(r)) feel(r, 'laugh'); return; }
  const n = o.pokes = (o.pokes || 0) + 1;
  feel(o, ['happy', 'silly', 'love', 'star', 'laugh', 'wow'][(n + o.n) % 6]);
  if (o.k === 'dragon' && n % 2) { const [x, y] = spotOf(o); burst('spark', x, y, 18, { v: 200, size: 9 }); W.place.fixtures.forEach(f => f.warm?.(f, x)); return; }
  if (n % 3 === 0 && !o.at && o.rest && !inWater(o)) release(o, 0, -760); else if (n % 2) o.wave = 1.2; else o.cheer = .9;
  if (n % 6 === 2) burst('heart', ...spotOf(o), 5);
}

// ---------- changing how a person looks ----------
export function recolor(o, change) { Object.assign(o.who, change); o.v = write(o.who); o.kit = null; changed(); }
// Puts on an outfit, and hands back what they were wearing
export function dress(o, outfit) {
  const was = o.who.outfit.toString(36) + o.who.color;
  recolor(o, { outfit: parseInt(outfit.v[0], 36), color: +outfit.v[1] });
  outfit.v = was;
  burst('star', ...spotOf(o), 12); sound.magic(); feel(o, 'star'); o.cheer = .8;
}
export function redress(o, code) { o.v = code; o.who = read(code); o.kit = null; changed(); }
