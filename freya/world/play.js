// Keeps friends busy. Whatever a friend holds, wears or sits on, they use it: strum the guitar, brush their hair,
// trot along on the unicorn. Poses are in moves.js; this file does the timing, the sounds and what happens around them.
import { W, attach, release, burst, rand, pick, feel, info, kid, place, where, after, inWater, clamp } from './world.js';
import { isBeing, isHorse, isPerson, tall } from './actors.js';
import { ACTS } from './moves.js';
import { friends, voice, bite, spotOf } from './actions.js';
import { roast } from './kit.js';
import { sound, setBand } from './sound.js';
import { COLORS, FLOWERS } from './things.js';

const HANDS = ['hr', 'hl', 'hold'];
const color = o => COLORS[parseInt(o.v || '0', 36) % 8];
const seen = o => { const x = where(o)[0]; return x > W.cam - 150 && x < W.cam + W.viewW + 150; };
const near = (who, reach, test = () => true) => { const [x, y] = spotOf(who); return friends().filter(b => b !== who && !b.drag && b.at?.to !== who && who.at?.to !== b && test(b)).map(b => [Math.hypot(spotOf(b)[0] - x, spotOf(b)[1] - y), b]).filter(q => q[0] < reach).sort((a, b) => a[0] - b[0]).map(q => q[1]); };
const holding = (b, ...kinds) => HANDS.map(s => kid(b, s)).find(k => k && kinds.includes(k.k));
const mouthOf = o => o.spot.mouth ? [o.spot.mouth[0] / W.scale + W.cam, (o.spot.mouth[1] - W.top) / W.scale] : spotOf(o);
// Which way is outwards for the hand that holds it
const side = o => (o.at?.slot === 'hl' ? -1 : 1) * (o.at?.to.flip ? -1 : 1);
const sees = (who, mood, reach = 420) => { for (const b of near(who, reach)) feel(b, mood, 1.4); };

// ---------- the band: everyone with an instrument keeps the same beat, in the key of the place ----------
const BAND = { guitar: 'guitar', trumpet: 'trumpet', drum: 'drum', maraca: 'maraca' };
const STEP = .28;
let step = 0;
function band() {
  const now = Math.floor(W.t / STEP);
  if (now === step) return;
  step = now;
  let playing = 0;
  const part = (kind, o, x, y) => { playing++; if (seen(o) && sound.band(kind, step)) burst('note', x + rand(-20, 20), y, 1, { color: pick(['#ff6fae', '#7a4fc4', '#4fb3f0', '#ff8b3d']) }); };
  for (const b of friends()) {
    if (b.drag) continue;
    if (b.show > 0) for (const s of HANDS) { const k = kid(b, s); if (k && BAND[k.k]) part(BAND[k.k], b, mouthOf(b)[0] + side(k) * 60, mouthOf(b)[1] - 20); }
    const f = b.at?.to;
    if (f?.id === 'piano' || f?.id === 'xylophone') { part(f.id, b, f.x + rand(-80, 80), f.y - 150); f.auto?.(f, step); }
    else if (b.act?.n === 'sing') part('sing', b, mouthOf(b)[0], mouthOf(b)[1]);
  }
  setBand(playing > 0);
  if (playing && step % 8 === 0) for (const b of friends()) if (!busy(b) && !b.at && b.rest && !isHorse(b) && Math.random() < .5) act(b, 'groove', 2.3);
}

// ---------- what a friend does with a thing in their hand: [seconds between, what happens] ----------
const DO = {
  phone: [1.3, (o, who) => { voice(who); const b = friends().find(b => b !== who && holding(b, 'phone')); if (b) { b.show = 3; after(.6, () => feel(b, 'laugh', 1)); } }],
  camera: [2.4, (o, who) => { sound.flash(); burst('star', ...spotOf(o), 6); W.flash = .3; for (const b of near(who, 520)) { feel(b, pick(['happy', 'silly', 'star'])); b.cheer = .9; } }],
  wand: [.35, o => burst('star', spotOf(o)[0] + side(o) * 20, spotOf(o)[1] - 30, 2, { color: pick(['#ffd93d', '#ff9ecb', '#c9a6ff']) }), 'sparkle'],
  sword: [.9, (o, who) => { const foe = near(who, 260, b => holding(b, 'sword', 'shield'))[0]; if (foe) { foe.show = 2; sound.clink(); burst('spark', (spotOf(who)[0] + spotOf(foe)[0]) / 2, spotOf(who)[1] - 20, 9, { v: 200, size: 7 }); feel(foe, 'laugh', 1); } else sound.whoosh(); }],
  shield: [2.2, o => { sound.clink(); burst('star', ...spotOf(o), 3); }],
  parasol: [1.8, o => burst('star', spotOf(o)[0], spotOf(o)[1] - 40, 2)],
  book: [1.9, (o, who) => { sound.tick(); burst(pick(['star', 'heart', 'note']), spotOf(o)[0], spotOf(o)[1] - 20, 3); if (Math.random() < .5) voice(who); sees(who, pick(['happy', 'wow', 'star']), 300); }],
  bubblewand: [.45, (o, who) => { const [x, y] = mouthOf(who); sound.bubble(); burst('bubble', x + side(o) * 20, y, 2, { vx: side(o) * 70, size: rand(9, 22), life: 3.2 }); }],
  wateringcan: [.4, o => {
    const [x, y] = spotOf(o), d = side(o);
    burst('drop', x + d * 58, y - 4, 4, { v: 50, vy: 40, vx: d * 40 }); if (Math.random() < .4) sound.pour();
    for (const f of W.place.fixtures) if (f.water && Math.abs(f.x - x - d * 60) < 150 && Math.abs(f.y - y) < 330) f.water(f);
  }],
  teapot: [.9, (o, who) => { const [x, y] = spotOf(o); sound.pour(); burst('drop', x + side(o) * 50, y, 4, { v: 30, vy: 40, color: '#b86f3c' }); burst('steam', x, y - 20, 1); const cup = near(who, 330).map(b => holding(b, 'teacup')).find(Boolean); if (cup) { cup.st = 0; burst('steam', ...spotOf(cup), 3); feel(cup.at.to, 'love', 1.4); } }],
  shovel: [1.05, (o, who) => {
    sound.dig(); const [x, y] = where(who); burst('dust', x + side(o) * 60, y - 4, 7);
    const f = W.place.fixtures.find(f => (f.id.startsWith('mound') || f.id === 'sandcastle' && f.s.n < 4) && Math.abs(f.x - x) < 170 && Math.abs(f.y - y) < 110);
    if (f) f.tap(f, 0, 0);
  }],
  fishingrod: [3.4, (o, who) => {
    const [x] = where(who), pond = W.place.fixtures.find(f => f.id === 'pond');
    sound.whoosh();
    if (pond && Math.abs(pond.x - x) < 460 && W.all.filter(q => q.k === 'fish' && q.place === W.place && !q.at).length < 4) after(.5, () => pond.tap(pond, clamp(x - pond.x, -120, 120)));
  }],
  seeds: [.5, o => { sound.shake(); burst('crumb', spotOf(o)[0] + side(o) * 30, spotOf(o)[1], 3, { color: '#ffe39a', size: 4 }); }],
  flower: [2.6, (o, who) => { burst('heart', ...mouthOf(who), 2); if (Math.random() < .3) after(.4, () => { sound.squeak(); feel(who, 'wow', .7); burst('leaf', ...mouthOf(who), 6, { color: FLOWERS[+o.v || 0] }); }); }],
  lantern: [1.6, o => { o.lit = true; burst('spark', ...spotOf(o), 2); }],
  starling: [1.2, o => { o.lit = true; burst('star', ...spotOf(o), 3); }, 'ting'],
  snowglobe: [1.1, o => { burst('snow', ...spotOf(o), 12); }, 'sparkle'],
  paintbrush: [.16, o => burst('star', spotOf(o)[0], spotOf(o)[1] - 32, 1, { v: 20, g: 30, color: color(o), size: 12, life: 1.4 })],
  pinwheel: [.7, o => { sound.puff(); burst('star', spotOf(o)[0], spotOf(o)[1] - 20, 1); }],
  duck: [1.1, () => sound.quack()],
  shell: [2.6, o => { sound.sea(); burst('bubble', ...spotOf(o), 3); }],
  bucket: [1.6, () => sound.clink()],
  pillow: [.95, (o, who) => { sound.puff(); const b = near(who, 230, b => !isHorse(b))[0]; burst('puff', spotOf(o)[0], spotOf(o)[1], 2, { size: 14 }); burst('leaf', ...spotOf(o), 3, { color: '#fff' }); if (b) { feel(b, 'laugh', 1.2); b.sq = .2; const p = holding(b, 'pillow'); if (p) b.show = Math.max(b.show || 0, 2); } }],
  soap: [.3, (o, who) => burst('bubble', spotOf(who)[0] + rand(-40, 40), spotOf(who)[1] + rand(-40, 20), 1), 'scrub'],
  toiletroll: [.35, o => burst('confetti', ...spotOf(o), 3, { color: '#fff', size: 14 }), 'puff'],
  toothbrush: [.35, (o, who) => burst('bubble', ...mouthOf(who), 1, { size: 7, life: 1 }), 'scrub'],
  hairbrush: [.9, (o, who) => { sound.scrub(); burst('star', mouthOf(who)[0] + side(o) * 40, mouthOf(who)[1] - 60, 2); }],
  gift: [1.4, () => sound.shake()], capsule: [1.4, () => sound.shake()],
  batter: [.7, o => { burst('crumb', spotOf(o)[0], spotOf(o)[1] - 20, 2, { color: '#ffe9b0' }); sound.scrub(); }],
  marshmallow: [.6, (o, who) => { const [x] = where(who); for (const f of W.place.fixtures) if (f.warm && f.s.on && Math.abs(f.x - x) < 260) for (let i = 0; i < 25; i++) roast(f, 330); }],
  potion: [1, o => { sound.bubble(); burst('bubble', spotOf(o)[0], spotOf(o)[1] - 30, 3, { size: 8 }); }],
  teddy: [1.5, o => burst('heart', ...spotOf(o), 1)], plushie: [1.5, o => burst('heart', ...spotOf(o), 1)],
  dragonegg: [2.2, o => { sound.tick(); o.use = .5; burst('heart', ...spotOf(o), 2); }],
  gem: [1.4, o => burst('star', ...spotOf(o), 4), 'ting'], pearl: [1.4, o => burst('star', ...spotOf(o), 4), 'ting'], coin: [1.05, () => sound.ting()], starfish: [1.8, o => burst('star', ...spotOf(o), 2)],
  ball: [1.96, (o, who) => { sound.boing(.3); const b = near(who, 620, b => !isHorse(b) && !b.at && b.fx !== 'frog' && HANDS.slice(0, 2).some(s => !kid(b, s)))[0]; if (b) toss(o, b); }],
  food: [1.7, (o, who) => { if (o.st < info(o).food - 1) bite(who, o); else { feel(who, 'love', 1.2); burst('heart', ...mouthOf(who), 1); } }], // always leaves the last bite
  friend: [1.7, (o, who) => { burst('heart', ...spotOf(o), 2); feel(o, 'love', 1.4); }],
};
const doing = o => isBeing(o) ? DO.friend : DO[o.k] || (info(o).food && !info(o).potion ? DO.food : null);

// ---------- playing catch ----------
function toss(o, to) {
  const [x, y] = where(o);
  release(o); o.rest = true; // toss() moves it, not falling
  o.toss = { x, y: y, to, k: 0 };
  sound.whoosh(); feel(to, 'wow', .8);
}
function flying(o, dt) {
  const q = o.toss, b = q.to, slot = ['hr', 'hl'].find(s => !kid(b, s));
  if (o.drag) { o.toss = null; return; }
  if (b.gone || b.drag || b.at || !slot || !b.spot[slot] || place(b) !== o.place) { o.toss = null; release(o, 0, 0); return; }
  q.k += dt / .75;
  const [x1, y1] = [b.spot[slot][0] / W.scale + W.cam, (b.spot[slot][1] - W.top) / W.scale + 27], k = Math.min(1, q.k);
  o.x = q.x + (x1 - q.x) * k; o.y = q.y + (y1 - q.y) * k - Math.sin(k * Math.PI) * 190; o.r += dt * 9; o.z = 5000;
  if (k < 1) return;
  o.toss = null; attach(o, b, slot); sound.tap(); feel(b, 'laugh', 1.2);
}

// ---------- showing off what they wear: [the move, what happens when it goes on or comes round again] ----------
const top = who => { const [x, y] = mouthOf(who); return [x, y - 60 * who.grow]; };
const WEAR = {
  crown: ['royal', who => { sound.tada(); burst('star', ...top(who), 8); for (const b of near(who, 420, b => isPerson(b) && !b.at)) act(b, 'bow', 1.4); }], tiara: ['royal', who => { sound.sparkle(); burst('star', ...top(who), 6); }],
  bow: ['spin', who => burst('heart', ...top(who), 4)], flowercrown: ['spin', who => burst('leaf', ...top(who), 9, { color: pick(FLOWERS) })], partyhat: ['hop', who => { sound.toot(); burst('confetti', ...top(who), 22); }],
  witchhat: ['sing', who => { sound.magic(); burst('star', ...top(who), 9, { color: '#a77bff' }); }], chefhat: ['groove', who => { sound.yum(); burst('steam', ...top(who), 4); }], piratehat: ['pirate', who => voice(who)], strawhat: ['cool', () => sound.chirp()],
  bunnyears: ['hop', () => sound.boing(.4)], unicornhorn: ['march', who => { sound.neigh(); burst('star', ...top(who), 9); }], knighthelm: ['march', () => { sound.clink(); after(.4, sound.clink); after(.8, sound.clink); }],
  headphones: ['groove', who => burst('note', ...top(who), 5)], bikehelmet: ['march', () => sound.horn()], glasses: ['cool', who => burst('star', ...mouthOf(who), 3)], sunnies: ['cool', who => { sound.ting(); burst('star', ...mouthOf(who), 5); }],
  moustache: ['cool', who => voice(who)], clownnose: ['hop', who => { sound.honk(); sees(who, 'laugh'); }], mask: ['hero', who => { sound.whoosh(); burst('star', ...top(who), 4); }], necklace: ['spin', who => { sound.sparkle(); burst('star', ...spotOf(who), 5); }], scarf: ['groove', who => burst('snow', ...top(who), 8)],
  wings: ['fly', who => { sound.sparkle(); burst('star', ...spotOf(who), 9); }], cape: ['hero', who => { sound.whoosh(); burst('star', ...spotOf(who), 7); }], backpack: ['march', () => sound.tap()],
};
export function act(o, n, d = 2.4) { if (ACTS[n]) o.act = { n, t: d }; }
const busy = o => o.show > 0 || o.act || o.drag || o.chew > 0;
const free = o => !o.at && o.rest && !o.drag && !o.fx && !inWater(o);
function showOff(who, k) {
  const w = WEAR[k.k];
  if (!w) return;
  k.busy = 2.4;
  if (isHorse(who)) who.gallop = 1; else act(who, w[0]);
  if (seen(who)) w[1](who);
}

// ---------- sitting and riding: [seconds between, what happens] ----------
const SIT = {
  tub: [1.1, (f, o) => { if (f.s.on) { sound.splash(); burst('drop', f.x + rand(-80, 80), f.y - 110, 8); } burst('bubble', f.x + rand(-80, 80), f.y - 120, 3); }],
  throne: [5, (f, o) => { burst('star', f.x, f.y - 250, 4); for (const b of near(o, 420, b => isPerson(b) && !b.at && !busy(b)).slice(0, 2)) act(b, 'bow', 1.4); }],
  rocker: [3.1, f => { sound.neigh(); burst('star', f.x + 60, f.y - 180, 3); }], seahorse: [2, f => burst('bubble', ...where(f), 5)], dolphin: [4.2, f => f.tap(f)],
  balloon: [2.6, f => { if (f.up > 20) { sound.steam(); f.puff = .7; } }], ship: [3.8, (f, o) => { f.rock = Math.max(f.rock || 0, .35); sound.sea(); if (Math.random() < .4) voice(o); }],
  swing: [1.21, f => { if (Math.random() < .5) sound.whoosh(); burst('star', f.x, f.y + 300, 1); }], starswing: [1.21, f => { burst('star', f.x, f.y + 380, 3); }], log: [3.2, (f, o) => { act(o, 'sing', 1.7); }],
  spa: [1.4, (f, o) => { burst('bubble', ...mouthOf(o), 3); if (Math.random() < .3) burst('heart', ...top(o), 1); }], cradle: [2.8, f => { f.s.a = Math.max(f.s.a, .8); sound.xylo(pick([72, 76, 79])); }], hammock: [3, () => sound.sea()],
  pond: [1.9, (f, o) => { if (o.k === 'frog' || o.fx === 'frog') sound.ribbit(); burst('drop', ...where(o), 5); }], nest: [2.8, (f, o) => { if (o.k === 'dragon') { sound.roar(); burst('spark', ...mouthOf(o), 8, { v: 120 }); } }],
  toilet: [4, f => { sound.puff(); burst('puff', f.x, f.y - 50, 2, { color: '#d9f0b0', size: 16 }); }],
  floatring: [1.3, (f, o) => burst('drop', where(o)[0], where(o)[1], 4)], broom: [.18, f => burst('star', where(f)[0] + (f.flip ? 90 : -90), where(f)[1] - 20, 1)],
  wagon: [6.5, f => push(f, 310)], skateboard: [5, f => push(f, 340)],
};
const push = (f, speed) => { if (f.at || f.vx) return; f.way = f.x > W.place.w - 700 ? -1 : f.x < 700 ? 1 : -(f.way || pick([-1, 1])); f.vx = f.way * speed; sound.whoosh(); for (const k of f.kids) if (isBeing(k)) feel(k, 'laugh', 1.6); };
const DREAMS = ['cake:00', 'cone:03', 'heartcookie:0', 'starling', 'crown:0', 'donut:2', 'lollipop:0', 'balloon:4', 'goldapple', 'teddy:4'];
function sit(o, dt) {
  const to = o.at.to, name = to.fixture ? to.id.replace(/\d+$/, '') : to.k, d = SIT[name];
  if (o.pose === 'lie') { if ((o.dream = (o.dream ?? 2.5) - dt) < 0) { o.dream = 7; const [x, y] = where(o); burst('dream', x - tall(o) * .5 + 40, y - 130, 1, { v: 0, vy: -14, vr: 0, color: pick(DREAMS) }); } }
  if (d && seen(o) && (o.seatT = (o.seatT ?? .8) - dt) < 0) { o.seatT = d[0] * rand(.9, 1.15); d[1](to, o); }
}

// A unicorn or giraffe with someone on its back goes for a trot, there and back
function trot(o, dt) {
  const rider = kid(o, 'ride');
  if (!rider || !free(o) || o.on || o.pull || W.party[W.place.id]) { o.trot = null; return; }
  const q = o.trot ??= { home: o.x, t: 3.4, way: o.flip ? -1 : 1 };
  q.t -= dt;
  if (q.t < -2.2) { q.t = rand(3, 4.6); if (seen(o)) { sound[o.k === 'uni' ? 'neigh' : 'hum'](); feel(rider, 'laugh', 2); } }
  if (q.t < 0) return;
  const x = o.x + q.way * 165 * dt;
  if (x < 90 || x > W.place.w - 90 || (x - q.home) * q.way > 330 || blocked(o, x)) q.way *= -1; else o.x = x;
  o.flip = q.way < 0; o.gallop = Math.max(o.gallop || 0, .12);
  if (Math.random() < dt * 5) burst(o.k === 'uni' ? 'star' : 'dust', o.x - q.way * 60, o.y - 8, 1);
}
// Keeps a trot on the same floor
const blocked = (o, x) => !W.place.floors.some(f => x >= f.x0 + 40 && x <= f.x1 - 40 && o.y >= f.y0 - 4 && o.y <= f.y1 + 4);

// ---------- every frame ----------
export function keepBusy(dt) {
  const arriving = W.t - (W.entered ?? 0) < .7;
  for (const o of W.all) if (o.toss) flying(o, dt);
  for (const o of friends()) {
    if (o.act && (o.act.t -= dt) <= 0) o.act = null;
    if (o.show > 0) o.show -= dt;
    if (o.at) { if (o.at.to !== o.sat) { o.sat = o.at.to; o.seatT = .8; } } else o.sat = null;
    if (isHorse(o)) trot(o, dt);
    const held = HANDS.map(s => kid(o, s)).filter(Boolean), worn = ['hat', 'face', 'neck', 'back'].map(s => kid(o, s)).filter(k => k && WEAR[k.k]);
    for (const k of held) if (k.with !== o) { k.with = o; k.beat = .35; if (arriving) o.idle = rand(1, 6); else o.show = k.k === 'ball' ? 5 : 8; }
    for (const k of worn) { if (k.with !== o) { k.with = o; if (!arriving) showOff(o, k); } if (k.busy > 0) k.busy -= dt; }
    if (o.drag || o.pose === 'fall') continue;
    if (o.at) sit(o, dt);
    if (o.pose === 'lie') continue;
    if (o.on?.f.id === 'stage' && !busy(o) && !held.length && Math.random() < dt * .5) act(o, 'sing', 4.5);
    if (o.show > 0) for (const k of held) {
      const d = doing(k);
      k.whirl = (k.whirl || 0) + dt * 9;
      if (!d || !seen(o) || (k.beat = (k.beat ?? .3) - dt) > 0) continue;
      k.beat = d[0];
      d[1](k, o);
      if (d[2] && W.t - (k.rang || 0) > 1.1) { k.rang = W.t; sound[d[2]](); }
    }
    if (busy(o) || !held.length && !worn.length) continue;
    if ((o.idle = (o.idle ?? rand(3, 7)) - dt) > 0) continue;
    o.idle = rand(3, 7);
    if (held.length && (!worn.length || Math.random() < .7)) o.show = rand(4, 6.5); else if (free(o)) showOff(o, pick(worn));
  }
  band();
}
