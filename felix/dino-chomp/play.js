// The rules: who eats whom, how the wild dinosaurs think, growing, and special powers.
// No drawing or sound in here. Things that happen are put in game.events for main.js to show.
import { KINDS, KIND_IDS, WILD, NAMES } from './kinds.js';
import { height, shore, biome, clamp, mix, WATER, VOLCANO } from './map.js';

export const scaleOf = n => .62 * Math.sqrt(n);
export const paceOf = scale => 5.2 * Math.sqrt(scale);
export const viewOf = scale => 8 + scale * 8.5; // about how far the player can see
export const RUN_TIME = 2.8;
const CROWD = 44, TREATS = 9, TAU = Math.PI * 2;
export const TREATS_KINDS = ['gold', 'shield', 'chili'];

export const angle = a => { a %= TAU; return a > Math.PI ? a - TAU : a < -Math.PI ? a + TAU : a; };
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const toward = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);

let ids = 1;
export class Dino {
  constructor(kind, n, x, z, color = 0) {
    Object.assign(this, { id: ids++, kind, color, n, x, z, dir: Math.random() * TAU, want: 0, speed: 0, name: '', bite: 0, aim: 0, stun: 0, slow: 0, safe: 0, scare: null, scareFor: 0, armor: 0, leap: 0, charge: 0, vx: 0, vz: 0, age: 0, step: 0, gone: false });
    this.want = this.dir;
    this.size(n);
    this.mind = { todo: 'wander', foe: null, time: Math.random(), tired: 0, look: Math.random() * .3, hunter: Math.random() < .6 };
  }
  size(n) { this.n = n; this.level = Math.floor(n + 1e-6); this.scale = scaleOf(n); }
  get pace() { return paceOf(this.scale); }
  get mouthX() { return this.x + Math.sin(this.dir) * this.scale * 1.05; }
  get mouthZ() { return this.z + Math.cos(this.dir) * this.scale * 1.05; }
}
export const canEat = (a, b) => a.level > b.level;

export class Game {
  constructor(island, { kind = 'rex', color = 0, name = 'You', rnd = Math.random } = {}) {
    this.map = island; this.rnd = rnd; this.events = []; this.time = 0; this.over = false;
    this.meat = []; this.treats = []; this.goo = []; this.fires = [];
    for (const t of island.things) { t.down = 0; t.fall = 0; }
    const at = this.startSpot();
    const p = this.player = new Dino(kind, 3, at.x, at.z, color);
    Object.assign(p, { name, player: true, safe: 4, run: RUN_TIME, running: false, winded: false, go: false, chili: 0, shield: false, power: 0, act: 0, eaten: 0, top: 3, rank: 0, hidden: false });
    this.dinos = [p];
    for (let i = 0; i < 200 && this.dinos.length < CROWD; i++) this.addWild(true);
    for (let i = 0; i < TREATS; i++) this.addTreat();
    // Breakfast close by, so the first bites come quickly.
    for (let i = 0; i < 4; i++) { const a = this.rnd() * TAU, d = 6 + i * 1.5, w = new Dino(this.pickKind(), 1 + (i % 2), at.x + Math.sin(a) * d, at.z + Math.cos(a) * d, this.pick(4)); w.name = this.pickName(); this.dinos.push(w); }
  }
  pick(n) { return Math.floor(this.rnd() * n); }
  say(type, data = {}) { this.events.push({ type, ...data }); }

  startSpot() {
    for (let i = 0; i < 40; i++) { const s = this.map.spot(this.rnd, 3); if (Math.hypot(s.x, s.z) < 85 && height(s.x, s.z) > .5 && !['desert', 'ash'].includes(biome(s.x, s.z))) return s; }
    return this.map.spot(this.rnd, 2);
  }
  pickKind() {
    let t = this.rnd() * KIND_IDS.reduce((s, k) => s + WILD[k], 0);
    for (const k of KIND_IDS) if ((t -= WILD[k]) <= 0) return k;
    return 'raptor';
  }
  pickName() { const used = new Set(this.dinos.map(d => d.name)); const free = NAMES.filter(n => !used.has(n)); return free[this.pick(free.length)] || 'Chompers'; }

  // The crowd always has plenty to eat, some equals, and a few to be scared of.
  addWild(first) {
    const p = this.player, bigger = this.dinos.filter(d => d !== p && canEat(d, p)).length, giants = this.dinos.filter(d => d.n > p.n * 2.5).length;
    let n;
    // Past size 150, bigger rivals turn up only now and then, so you can become the biggest of all.
    const room = p.n < 12 ? 6 : p.n < 40 ? 9 : p.n < 100 ? 11 : p.n < 150 ? 7 : 3;
    if (bigger < room && (first || p.n < 150 || this.time > (this.rival || 0))) {
      this.rival = this.time + 20;
      const more = p.n < 150 ? (giants < 3 ? 2.5 + this.rnd() * (p.n < 12 ? 9 : 2) : 1.15 + this.rnd() * 1.1) : 1.08 + this.rnd() * .3;
      n = Math.max(p.n + 1.5, Math.min(p.n * more, Math.max(110 + this.rnd() * 80, p.n * (1.08 + this.rnd() * .35))));
    } else n = Math.max(1, p.n * (.2 + this.rnd() * .72));
    // Not so close that it pops up on the screen, and not so far that you never meet.
    const view = viewOf(p.scale), from = first ? (n > p.n ? 26 : 8) : view * 1.15 + scaleOf(n) * 3, to = from + view * 2.1;
    let at;
    for (let i = 0; i < 40; i++) {
      const a = this.rnd() * TAU, d = Math.sqrt(mix(from * from, to * to, this.rnd()));
      at = { x: p.x + Math.sin(a) * d, z: p.z + Math.cos(a) * d };
      if (this.map.open(at.x, at.z, Math.min(3, scaleOf(n) * .6))) break;
      at = null;
    }
    if (!at) { at = this.map.spot(this.rnd, 1); if (dist(at, p) < from) return; }
    const kind = this.pickKind(), color = this.pick(4), group = n < p.n && n < 40 && this.rnd() < .35 ? 2 + this.pick(2) : 1;
    for (let i = 0; i < group; i++) {
      const s = scaleOf(n), d = new Dino(kind, Math.max(1, n * (1 - i * .08)), at.x + i * s * 1.8, at.z + (i % 2) * s * 1.8, color);
      d.name = this.pickName();
      this.dinos.push(d);
    }
  }
  addTreat() {
    const at = this.map.spot(this.rnd, 1.2), r = this.rnd();
    this.treats.push({ ...at, kind: r < .45 ? 'gold' : r < .72 ? 'chili' : 'shield', born: this.time });
  }

  // ---------- One moment of the game ----------
  step(dt) {
    this.time += dt;
    const p = this.player;
    if (!this.over) this.steerPlayer(p, dt);
    for (const d of this.dinos) if (!d.player) this.think(d, dt);
    for (const d of this.dinos) this.move(d, dt);
    this.bump();
    this.eat(dt);
    this.throwables(dt);
    this.regrow(dt);
    this.crowd();
    this.rank();
  }

  steerPlayer(p, dt) {
    p.power = Math.max(0, p.power - dt); p.chili = Math.max(0, p.chili - dt); p.act = Math.max(0, p.act - dt);
    const moving = p.go && !p.stun;
    p.running = p.wantRun && moving && !p.winded;
    if (p.running && !p.chili) { p.run -= dt; if (p.run <= 0) { p.run = 0; p.winded = true; } }
    else if (!p.running) { p.run = Math.min(RUN_TIME, p.run + dt * .62); if (p.run > RUN_TIME * .35) p.winded = false; }
    p.aim = moving ? p.pace * (p.running ? 1.55 : 1) : 0;
    const bush = this.map.bushAt(p.x, p.z), hid = !!bush && p.scale < bush.r * 1.35;
    if (hid && !p.hidden) this.say('hide');
    p.hidden = hid;
  }

  think(d, dt) {
    const m = d.mind, p = this.player;
    d.age += dt; m.tired = Math.max(0, m.tired - dt); m.look -= dt; m.time -= dt;
    if (d.stun > 0) { d.aim = 0; return; }
    if (d.scareFor > 0 && d.scare) { d.want = toward(d.scare, d); d.aim = d.pace * 1.15; this.dodge(d); return; }
    if (m.look <= 0) {
      m.look = .22 + this.rnd() * .2;
      let threat = null, close = 1e9, food = null, best = 0;
      for (const o of this.dinos) {
        if (o === d || o.gone) continue;
        const far = dist(d, o);
        if (far > 40) continue;
        if (canEat(o, d)) {
          if (o.hidden && far > 3) continue;
          const behind = Math.abs(angle(toward(d, o) - d.dir)) > 1.9; // easy to sneak up from behind
          const sees = (3 + d.scale * 1.2 + o.scale * 1.7) * (behind ? .55 : 1);
          if (far < sees && far - o.scale < close) { close = far - o.scale; threat = o; }
        } else if (canEat(d, o) && m.hunter && !m.tired && !(o.player && (o.hidden || o.safe || this.over))) {
          const sees = 5 + d.scale * 3.4;
          const worth = (o.n / d.n + .25) / (far + 3);
          if (far < sees && o.n > d.n * .12 && worth > best) { best = worth; food = o; }
        }
      }
      if (threat) { m.todo = 'flee'; m.foe = threat; m.time = 1.2; }
      else if (m.todo === 'hunt') {
        const f = m.foe;
        if (!f || f.gone || m.time <= 0 || !canEat(d, f) || (f.player && (f.hidden && dist(d, f) > d.scale * 1.6 || this.over)) || dist(d, f) > 12 + d.scale * 5) {
          if (f?.player && !this.over) this.say('lost', { who: d });
          m.todo = 'wander'; m.foe = null; m.time = 1; m.tired = 4 + this.rnd() * 5;
        }
      } else if (food && this.hunting(food) < (food.player && p.n > 15 ? 2 : 1)) {
        m.todo = 'hunt'; m.foe = food; m.time = 5 + this.rnd() * 3.5;
        if (food.player) this.say('hunt', { who: d });
      } else if (m.time <= 0) {
        m.todo = this.rnd() < .25 ? 'rest' : 'wander'; m.time = 1.5 + this.rnd() * 3.5; m.foe = null;
        d.want = d.dir + (this.rnd() - .5) * 2.4;
        // Wander toward meat, treats and the middle of the island.
        const bite = this.meat.find(f => dist(f, d) < 9);
        if (bite) d.want = toward(d, bite); else if (shore(d.x, d.z) < 16) d.want = toward(d, { x: 0, z: 0 }) + (this.rnd() - .5);
      }
    }
    if (m.todo === 'flee' && m.foe && !m.foe.gone) {
      const away = toward(m.foe, d), edge = shore(d.x, d.z);
      d.want = edge < 12 ? away + angle(toward(d, { x: 0, z: 0 }) - away) * .6 : away + Math.sin(this.time * 1.3 + d.id) * .35;
      d.aim = m.foe.player ? Math.min(d.pace, m.foe.pace) * .86 : d.pace * 1.02;
      if (m.time <= 0) m.todo = 'wander';
    } else if (m.todo === 'hunt' && m.foe) {
      const f = m.foe;
      d.want = toward(d, f);
      // A hunter is only a little faster than its dinner walks, so running or a quick turn gets you away.
      d.aim = f.player ? Math.min(d.pace * 1.25, f.pace * 1.07) : Math.max(d.pace, f.pace) * 1.08;
    } else d.aim = m.todo === 'rest' ? 0 : d.pace * .42;
    this.dodge(d);
  }
  hunting(who) { let n = 0; for (const d of this.dinos) if (d.mind.foe === who && d.mind.todo === 'hunt') n++; return n; }

  // Wild dinosaurs steer around what they can't walk through.
  dodge(d) {
    const ahead = d.scale * 1.4 + 1, x = d.x + Math.sin(d.want) * ahead, z = d.z + Math.cos(d.want) * ahead;
    this.map.near(x, z, d.scale * .5, t => {
      if (t.down || d.n >= t.hard) return;
      d.want += Math.sign(angle(d.want - toward(d, t)) || 1) * .5;
    });
    if (this.map.onVolcano(x, z, d.scale * .5)) d.want += Math.sign(angle(d.want - toward(d, VOLCANO)) || 1) * .7;
  }

  move(d, dt) {
    for (const k of ['stun', 'slow', 'safe', 'scareFor', 'armor', 'leap', 'charge', 'bite']) d[k] = Math.max(0, d[k] - dt);
    if (d.stun) { d.aim = 0; d.charge = 0; }
    let aim = d.aim;
    const inWater = height(d.x, d.z) < WATER - .25;
    d.wet = inWater;
    if (inWater && !d.leap) aim *= d.kind === 'spino' ? 1.3 : clamp(.5 + d.scale * .07, .5, .95);
    if (d.slow) aim *= .4;
    if (d.leap) aim = d.pace * 3.1; else if (d.charge) aim = d.pace * 2.3;
    d.speed += (aim - d.speed) * Math.min(1, dt * (d.leap || d.charge ? 14 : 7));
    // Small dinosaurs turn on a dime. Big ones need room.
    const turn = (d.player ? 9 : 5.5) / Math.pow(d.scale, .42) * (d.charge ? .35 : d.leap ? .1 : 1);
    const gap = angle(d.want - d.dir);
    d.turning = clamp(gap, -1, 1);
    if (!d.stun) d.dir = angle(d.dir + clamp(gap, -turn * dt, turn * dt));
    d.x += (Math.sin(d.dir) * d.speed + d.vx) * dt;
    d.z += (Math.cos(d.dir) * d.speed + d.vz) * dt;
    const drag = Math.exp(-dt * 4); d.vx *= drag; d.vz *= drag;
    d.step += d.speed * dt / d.scale;

    // Trees and rocks
    const r = d.scale * .42;
    this.map.near(d.x, d.z, r, t => {
      if (t.down) return;
      const far = Math.hypot(d.x - t.x, d.z - t.z) || .01;
      if (d.n >= t.hard) { if (d.speed > 1) this.topple(t, Math.atan2(t.x - d.x, t.z - d.z), d); return; }
      const push = r + t.r - far;
      if (push > 0) { d.x += (d.x - t.x) / far * push; d.z += (d.z - t.z) / far * push; }
    });
    const vx = d.x - VOLCANO.x, vz = d.z - VOLCANO.z, v = Math.hypot(vx, vz), wall = VOLCANO.r * .84 + r;
    if (v < wall) { d.x = VOLCANO.x + vx / v * wall; d.z = VOLCANO.z + vz / v * wall; }
    const edge = shore(d.x, d.z), sea = -3;
    if (edge < sea) { const l = Math.hypot(d.x, d.z); d.x -= d.x / l * (sea - edge); d.z -= d.z / l * (sea - edge); }
  }
  topple(t, dir, by) { t.down = 45; t.fall = dir; this.say('topple', { thing: t, by }); }

  // Bodies push each other apart, except when one is about to be eaten.
  bump() {
    const all = this.dinos;
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const a = all[i], b = all[j], room = (a.scale + b.scale) * .48;
      const dx = b.x - a.x, dz = b.z - a.z;
      if (Math.abs(dx) > room || Math.abs(dz) > room) continue;
      const far = Math.hypot(dx, dz) || .01;
      if (far > room || a.leap || b.leap) continue;
      const [big, small] = a.n >= b.n ? [a, b] : [b, a];
      if (big.charge && this.ram(big, small)) continue;
      if (small.charge && this.ram(small, big)) continue;
      if (canEat(big, small) && Math.abs(angle(toward(big, small) - big.dir)) < 1) continue;
      const push = room - far, share = b.n / (a.n + b.n);
      a.x -= dx / far * push * share; a.z -= dz / far * push * share;
      b.x += dx / far * push * (1 - share); b.z += dz / far * push * (1 - share);
    }
  }
  ram(a, b) {
    if (canEat(a, b) || b.stun > 1) return false;
    b.stun = 3; this.shove(b, a, 9 + b.scale * 2); a.charge = Math.min(a.charge, .15);
    this.say('ram', { who: a, at: b });
    return true;
  }
  shove(d, from, power) { const a = toward(from, d); d.vx += Math.sin(a) * power; d.vz += Math.cos(a) * power; }

  eat(dt) {
    for (const a of this.dinos) {
      if (a.gone || a.stun) continue;
      const mx = a.mouthX, mz = a.mouthZ;
      a.gape = Math.max(0, (a.gape || 0) - dt * 4);
      for (const b of this.dinos) {
        if (b === a || b.gone || !canEat(a, b)) continue;
        const reach = a.scale * (a.leap ? 1.15 : a.player ? .8 : .62) + b.scale * .32, dx = b.x - mx, dz = b.z - mz;
        if (Math.abs(dx) > reach * 2.6 || Math.abs(dz) > reach * 2.6) continue;
        const far = Math.hypot(dx, dz);
        if (far < reach * 2.4 && (a.player || a.mind.foe === b)) a.gape = Math.min(1, a.gape + dt * 12);
        if (far > reach || a.bite) continue;
        if (!a.player && a.mind.foe !== b && a.mind.tired && b.player) continue;
        this.bite(a, b);
        if (this.over) break;
      }
      for (const f of this.meat) {
        if (f.gone || f.fresh > this.time) continue;
        if (Math.hypot(f.x - mx, f.z - mz) < a.scale * .75 + f.s * .4 || dist(f, a) < a.scale * .55) {
          f.gone = a; this.grow(a, f.worth);
          if (a.player) this.say('snack', { worth: f.worth, at: f });
        }
      }
      if (a.player) for (const t of this.treats) if (!t.gone && dist(t, a) < a.scale * .9 + .7) this.take(a, t);
    }
    this.dinos = this.dinos.filter(d => !d.gone);
    this.meat = this.meat.filter(f => !f.gone && f.until > this.time);
    this.treats = this.treats.filter(t => !t.gone);
    while (this.treats.length < TREATS) this.addTreat();
  }

  bite(a, b) {
    a.bite = a.player ? .1 : 1;
    if (b.leap || b.safe) return;
    if (b.armor) { a.stun = 3; this.shove(a, b, 8 + a.scale * 2); this.say('clang', { who: a, at: b }); return; }
    if (b.shield) { b.shield = false; b.safe = 2.5; a.stun = 3; this.say('shield', { who: a }); return; }
    b.gone = a;
    const worth = b.n * .085 + .3;
    this.grow(a, worth);
    a.mind.todo = 'wander'; a.mind.foe = null; a.mind.tired = 3 + this.rnd() * 5; a.mind.time = 1;
    if (a.player) { a.eaten++; this.say('chomp', { who: b, worth }); } else if (!b.player) this.say('wildchomp', { who: a, at: b });
    if (b.n >= 6) this.drop(b, Math.min(5, 1 + Math.floor(b.scale)), b.n * .03);
    if (b.player) { this.over = true; b.gone = false; b.dead = a; this.dinos = this.dinos.filter(d => d !== b); this.say('lose', { by: a }); }
  }
  drop(b, count, worth, cooked) {
    for (let i = 0; i < count; i++) {
      const a = this.rnd() * TAU, d = b.scale * (.5 + this.rnd());
      this.meat.push({ x: b.x + Math.sin(a) * d, z: b.z + Math.cos(a) * d, fromX: b.x, fromZ: b.z, s: clamp(b.scale * .36, .4, 2), worth, cooked, born: this.time, fresh: this.time + .35, until: this.time + 30, turn: a });
    }
  }
  grow(d, worth) {
    const was = d.level;
    // Very big dinosaurs grow more slowly.
    d.size(d.n + worth * Math.min(1, 70 / d.n) * (d.player ? 1 : .6));
    if (d.player) { d.top = Math.max(d.top, d.n); if (d.level > was) this.say('grow', { level: d.level, was }); }
  }
  take(p, t) {
    t.gone = p;
    if (t.kind === 'gold') this.grow(p, 1 + p.n * .07);
    if (t.kind === 'shield') p.shield = true;
    if (t.kind === 'chili') { p.chili = 8; p.run = RUN_TIME; p.winded = false; }
    this.say('treat', { kind: t.kind });
  }

  // ---------- Special powers ----------
  usePower() {
    const p = this.player;
    if (this.over || p.power || p.stun) return false;
    p.power = KINDS[p.kind].rest;
    const around = (reach, fn) => { for (const d of this.dinos) if (d !== p && dist(d, p) < reach + d.scale * .5) fn(d, dist(d, p)); };
    if (p.kind === 'rex') {
      p.act = .9;
      around(7 + p.scale * 5.5, d => { if (canEat(d, p)) { d.scare = p; d.scareFor = 4; d.mind.foe = null; d.mind.todo = 'wander'; d.mind.tired = 6; } else { d.stun = 2; } });
    } else if (p.kind === 'raptor') { p.leap = p.act = .5; p.dir = p.go ? p.want : p.dir; p.speed = p.pace * 3;
    } else if (p.kind === 'trike') { p.charge = p.act = 1.3;
    } else if (p.kind === 'dilo') {
      p.act = .4;
      for (const a of [-.3, 0, .3]) this.goo.push({ x: p.mouthX, z: p.mouthZ, dir: p.dir + a, speed: 9 + p.scale * 6, s: p.scale * .38, life: .9, hit: new Set() });
    } else if (p.kind === 'ankylo') { p.armor = p.act = 4;
    } else if (p.kind === 'stego') {
      p.act = .6;
      around(1.5 + p.scale * 2.3, d => { d.stun = 2.6; this.shove(d, p, 10 + p.scale * 3); });
    } else if (p.kind === 'spino') { p.act = 1.4;
    } else if (p.kind === 'brachio') {
      p.act = .8;
      around(5 + p.scale * 3.6, d => { d.stun = 2.6; });
      this.map.near(p.x, p.z, 2 + p.scale * 2.6, t => { if (!t.down && t.kind !== 'mesa') this.topple(t, toward(p, t), p); });
    } else if (p.kind === 'magma') p.act = 1.3;
    this.say('power', { kind: p.kind });
    return true;
  }

  throwables(dt) {
    const p = this.player;
    for (const g of this.goo) {
      g.life -= dt; g.x += Math.sin(g.dir) * g.speed * dt; g.z += Math.cos(g.dir) * g.speed * dt;
      for (const d of this.dinos) if (d !== p && !g.hit.has(d) && Math.hypot(d.x - g.x, d.z - g.z) < d.scale * .7 + g.s + .3) { g.hit.add(d); d.slow = 5; this.say('goo', { at: d }); }
    }
    this.goo = this.goo.filter(g => g.life > 0);
    if (this.over || !p.act) return;
    const ahead = (d, reach, wide) => dist(d, p) < reach && Math.abs(angle(toward(p, d) - p.dir)) < wide;
    if (p.kind === 'spino') {
      const reach = 5 + p.scale * 4.5, pull = (9 + p.scale * 5) * dt;
      const drag = o => { const a = Math.atan2(p.mouthX - o.x, p.mouthZ - o.z); o.x += Math.sin(a) * pull; o.z += Math.cos(a) * pull; };
      for (const d of this.dinos) if (d !== p && canEat(p, d) && ahead(d, reach, .75)) { drag(d); d.stun = Math.max(d.stun, .4); }
      for (const f of this.meat) if (ahead(f, reach, 1)) drag(f);
    } else if (p.kind === 'magma') {
      for (const d of this.dinos) {
        if (d === p || !ahead(d, 4 + p.scale * 3.6, .5)) continue;
        if (canEat(p, d)) {
          d.gone = p; p.eaten++; this.say('cook', { who: d });
          this.drop(d, 3, d.n * .06 + .15, true);
        } else { d.scare = p; d.scareFor = 3; d.mind.todo = 'wander'; d.mind.foe = null; d.mind.tired = 5; }
      }
      this.dinos = this.dinos.filter(d => !d.gone);
    }
  }

  regrow(dt) {
    for (const t of this.map.things) {
      if (!t.down) continue;
      t.down -= dt;
      if (t.down <= 0) { t.down = this.dinos.some(d => Math.hypot(d.x - t.x, d.z - t.z) < d.scale + 3) ? 2 : 0; if (!t.down) this.say('regrow', { thing: t }); }
    }
  }
  // Dinosaurs that are too small to matter leave, and new ones wander in, always out of sight.
  crowd() {
    if ((this.tick = (this.tick || 0) + 1) % 20) return;
    const p = this.player, out = viewOf(p.scale) * 1.3 + 6;
    const extra = this.dinos.filter(d => !d.player && dist(d, p) > out + d.scale * 2 && (d.n < p.n * .14 || dist(d, p) > out * 3.4 || (d.age > 100 && this.rnd() < .1)));
    if (extra.length) this.dinos = this.dinos.filter(d => d !== extra[0]);
    if (this.dinos.length < CROWD) this.addWild(false);
  }
  rank() {
    const list = [...this.dinos].sort((a, b) => b.n - a.n);
    this.king = list[0]; this.best = list.slice(0, 5);
    if (this.over) return;
    const p = this.player, r = list.indexOf(p) + 1;
    if (r === 1 && p.rank > 1) this.say('king');
    p.rank = r;
  }
}
