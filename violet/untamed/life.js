// The rules of a life in the valley: your body, the clock, land, marks, and saving. No drawing here.
// The animals you meet are in wild.js, friends and family in kin.js; both add their part to Life.
import { height, steep, wood, clear, clamp, mix, hexAt, HEXES, placeAt, PLACES, DENS, EDGE, dry, near } from './map.js';
import { YOU, WILD, NAMES, RIVALS, RIVAL_HOME, SEASON_DAYS, SEASONS, HUNT } from './kinds.js';
import { COATS } from './coats.js';
import { PATH, DEEDS, deedDone } from './goals.js';
const { sin, cos, hypot, atan2, min, max, abs, PI, exp, floor, sqrt } = Math;
export const HOUR = 30; // seconds in one hour of the valley
export const pick = l => l[floor(Math.random() * l.length)], chance = p => Math.random() < p, rand = (a, b) => a + Math.random() * (b - a), far = (a, b) => hypot(a.x - b.x, a.z - b.z), turnTo = (a, b) => { const d = b - a; return d - Math.round(d / (2 * PI)) * 2 * PI; };
const EMPTY = () => ({ say() {}, sound() {}, fx() {}, card() {}, change() {} });
let ids = 1; export const nextId = () => ids++;

export class Life {
  constructor(d) {
    this.hooks = EMPTY(); this.ease = HUNT.easy; this.kind = d.kind; this.K = YOU[d.kind]; this.name = d.name; this.sex = d.sex; this.coat = d.coat || 0; this.traits = d.traits || { str: 1, spd: 1, sta: 1, nose: 1 }; this.level = d.level || 1; this.xp = d.xp || 0; this.points = d.points || 0; this.earned = d.earned || ''; this.day = d.day ?? 4; this.hour = d.hour ?? 7.5; this.weather = d.weather || 'clear'; this.weatherAt = 5;
    this.hp = d.hp ?? 100; this.food = d.food ?? 62; this.sta = 100; this.stats = d.stats || {}; this.found = d.found || []; this.goal = d.goal || 0; this.deeds = d.deeds || []; this.stage = 'play';
    this.owner = d.owner || HEXES.map(h => { let r = -1, k = 205; RIVAL_HOME.forEach(([x, z], i) => { const e = hypot(h.x - x, h.z - z); if (e < k) { k = e; r = i + 1; } }); return r; }); this.hold = d.hold || this.owner.map(o => o > 0 ? 70 : 0); // -1 is nobody, 0 is you, then the rivals
    this.rivals = d.rivals || RIVALS[d.kind].map(name => ({ name, might: 100, done: '' }));
    this.den = d.den || null; this.store = d.store || 0; this.clan = d.clan || []; this.young = d.young || []; this.mate = d.mate || null; this.expect = d.expect || 0; this.startLoners(d.loners); this.lost = null; this.orphan = d.orphan || 0;
    const at = d.at || [-70, 335]; this.me = { type: 'me', id: 'me', kind: d.kind, coat: this.coat, x: at[0], z: at[1], y: 0, yaw: d.at ? at[2] : 2.6, speed: 0, turn: 0, vy: 0, air: 0, fly: false, pose: 'stand', swim: false, size: this.K.size }; this.me.y = height(this.me.x, this.me.z);
    this.bodies = []; this.meats = []; this.carry = d.carry || 0; this.cd = {}; this.t = 0; this.lastMark = null; this.pings = []; this.alarm = null; this.busy = null; this.inHex = null; this.lore = 0; this.startWild(); this.season = this.seasonNow();
  }
  pack() { const m = this.me, r = n => Math.round(n * 10) / 10, o = { v: 1, kind: this.kind, name: this.name, sex: this.sex, coat: this.coat, traits: this.traits, level: this.level, xp: Math.round(this.xp), points: this.points, earned: this.earned, day: this.day, hour: r(this.hour), weather: this.weather, hp: r(this.hp), food: r(this.food), stats: Object.fromEntries(Object.entries(this.stats).map(([k, v]) => [k, r(v)])), found: this.found, goal: this.goal, deeds: this.deeds, owner: this.owner, hold: this.hold.map(Math.round), rivals: this.rivals, den: this.den, store: r(this.store), clan: this.clan, mate: this.mate, expect: this.expect, orphan: this.orphan, carry: this.carry, at: [r(m.x), r(m.z), r(m.yaw)] }; o.young = this.young.map(y => ({ ...y, food: r(y.food), joy: r(y.joy), age: Math.round(y.age * 1000) / 1000 })); o.loners = this.loners.map(({ id, name, coat, sex, trust, step, met, gone, last }) => ({ id, name, coat, sex, trust: r(trust), step, met, gone, last })); return JSON.parse(JSON.stringify(o)); }
  // ---------- Small helpers ----------
  say(text, icon = 'paw', o) { this.hooks.say(text, icon, o); } sound(n, at, v) { this.hooks.sound(n, at, v); } fx(k, at, o) { this.hooks.fx(k, at, o); } card(k, d) { this.hooks.card(k, d); }
  ready(k, s) { if ((this.cd[k] || 0) > this.t) return false; this.cd[k] = this.t + s; return true; }
  count(k, n = 1) { this.stats[k] = (this.stats[k] || 0) + n; this.dirty = true; }
  land(o) { return HEXES.filter(h => this.owner[h.i] === o); }
  seasonNow() { return floor(this.day / SEASON_DAYS) % 4; } get seasonName() { return SEASONS[this.season]; } get year() { return floor(this.day / (SEASON_DAYS * 4)) + 1; }
  get night() { return this.hour > 19.8 || this.hour < 5.2; } get fullMoon() { return this.day % 12 === 7 && this.hour > 18 || this.day % 12 === 8 && this.hour < 5; }
  get level1() { return Math.round(70 * this.level ** 1.25); }
  gain(n) { this.xp += n; while (this.xp >= this.level1) { this.xp -= this.level1; this.level++; this.points++; this.sound('level'); this.say('You have grown stronger! Choose what to get better at.', 'star', { go: 'me' }); } this.hooks.change('xp'); }
  perk(k) { return this.clan.some(c => c.perk === k); }
  get maxRun() { return this.K.run * (.94 + this.traits.spd * .035); } get power() { return this.K.bite * (.85 + this.traits.str * .17) * (this.perk('strong') ? 1.2 : 1); }
  act(b, name, len = .5) { b.act = { name, len, n: (b.act?.n || 0) + 1 }; }

  // ---------- Moving any body over the land ----------
  move(b, dx, dz, speed, dt, o = {}) {
    const want = dx || dz ? atan2(dx, dz) : b.yaw, d = turnTo(b.yaw, want), rate = (o.turn || 5) / (1 + b.speed * .045), step = clamp(d, -rate * dt, rate * dt); b.yaw += step; b.turn = (b.turn || 0) + (step / max(dt, .001) * .28 - (b.turn || 0)) * min(1, dt * 6); const face = max(o.strafe ? .5 : 0, cos(d)); b.speed += ((dx || dz ? speed * (.25 + .75 * face) : 0) - b.speed) * (1 - exp(-dt * (o.quick || 5)));
    if (b.speed < .02) b.speed = 0; const ox = b.x, oz = b.z; let v = b.speed; if (!b.fly) { const g = (height(b.x + sin(b.yaw) * .8, b.z + cos(b.yaw) * .8) - height(b.x, b.z)) / .8; if (g > .55) v *= clamp(1.75 - g * 1.15, b.kind === 'goat' ? .6 : .05, 1); if (b.swim) v = min(v, 2.6 * (b.size || 1) ** .5 + (o.swim || 0)); } b.x += sin(b.yaw) * v * dt; b.z += cos(b.yaw) * v * dt; const ground = height(b.x, b.z);
    if (!b.fly || b.y < ground + 12) b.hit = clear(b, o.r || .4, b.y); b.x = clamp(b.x, -EDGE, EDGE); b.z = clamp(b.z, -EDGE, EDGE); return hypot(b.x - ox, b.z - oz);
  }
  settle(b, dt) { const h = height(b.x, b.z), deep = .62 * (b.size || 1); b.swim = h < -deep; const g = b.swim ? -deep : h; if (b.vy || b.y > g + .05 && b.air) { b.vy -= 17 * dt; b.y += b.vy * dt; if (b.y <= g && b.vy <= 0) { b.y = g; b.vy = 0; b.air = 0; return true; } b.air = 1; } else { b.y = g; b.air = 0; } return false; }

  // ---------- One step of time ----------
  step(dt, input) {
    this.t += dt; this.hour += dt / HOUR; if (this.busy && this.t > this.busy.until) { const b = this.busy; this.busy = null; b.then?.(); } while (this.hour >= 24) { this.hour -= 24; this.newDay(); } const h = floor(this.hour); if (h !== this.lastHour) { if (this.lastHour !== undefined) this.hourly(); this.lastHour = h; }
    this.live(dt, input); this.stepWild(dt); this.stepKin(dt); for (const p of this.pings) p.t -= dt; this.pings = this.pings.filter(p => p.t > 0); this.lore -= dt; if (this.lore < 0) { this.lore = .5; this.look(); }
  }
  // While you talk to somebody the rest of the valley waits
  linger(dt) { this.t += dt; if (this.busy && this.t > this.busy.until) { const b = this.busy; this.busy = null; b.then?.(); } this.live(dt, { x: 0, z: 0 }); this.stepKin(dt); }
  live(dt, i) {
    const m = this.me, K = this.K; if (this.stage !== 'play') { this.move(m, 0, 0, 0, dt); return; } if (this.latch) { this.hang(dt, i); return; }
    let go = min(1, hypot(i.x, i.z)), run = i.run && this.sta > (this.spent ? 22 : 1) && go > .3; if (this.busy) { if (go > .4 && !this.busy.firm) { this.busy = null; } else go = 0; } this.spent = this.sta < 1 ? true : this.sta > 22 ? false : this.spent; const sneak = i.sneak && !m.fly && !run, heavy = this.carry > 0 || this.bearing ? .82 : 1, full = this.food < 8 ? .85 : 1; if (go > .1 && m.pose !== 'stand' && ['sit', 'lie', 'sleep', 'rest'].includes(this.rest)) this.rest = null; if (go > .1) this.rest = null;
    const walk = K.walk * .72; let v = (sneak ? K.walk * 1.05 : run ? this.maxRun : i.slow ? walk * (.45 + .55 * go) : walk * min(1, .3 + go * 1.3) + (K.trot * .78 - walk) * clamp((go - .6) / .32)) * heavy * full * (go ? 1 : 0); if (this.hp < 25) v *= .8;
    if (this.pounce) { const p = this.pounce, b = p.b, dx = b.x - m.x, dz = b.z - m.z, d = hypot(dx, dz) || 1; if (this.t > p.until || b.dead || this.busy?.firm) this.pounce = null; else if (d < K.reach * .8 + WILD[b.k].r) { this.pounce = null; m.yaw = atan2(dx, dz); this.cd.bite = 0; this.bite(true); if (this.latch) return; } else { i = { ...i, x: dx / d, z: dz / d }; go = 1; m.yaw += turnTo(m.yaw, atan2(dx, dz)) * min(1, dt * 14); v = max(this.maxRun, b.speed + 5); } }
    if (K.fly) { const ground = max(0, height(m.x, m.z)); if (!m.fly && i.jump && this.sta > 8 && !this.busy && !this.bearing) { m.fly = true; m.vy = 6.5; m.air = 1; this.sound('wings', m); this.fx('dust', m); this.count('flights'); this.rest = null; } else if (m.fly) { const up = i.jumpHeld && this.sta > 2; v = go ? (run ? K.fly * (.95 + this.traits.spd * .035) : K.fly * .62) : 0; const want = up ? 7.5 : i.sneak ? -11 : this.sta < 2 ? -5 : -.5; m.vy += (want - m.vy) * (1 - exp(-dt * 2.6)); m.y += m.vy * dt; const top = 215; if (m.y > top) { m.y = top; m.vy = min(0, m.vy); } m.flap = up || run || !go || m.vy > -1 && m.speed < 9; if (m.y <= ground + .15 && m.vy <= .5) { m.fly = false; m.air = 0; m.vy = 0; m.y = max(height(m.x, m.z), -.6); this.sound('land', m); this.fx('dust', m); } } }
    if (!m.fly && i.jump && !K.fly && !m.air && !this.busy && this.sta > 5) { m.vy = sneak || this.stalk ? 5.6 : 6.4; m.air = 1; this.sta -= 5; this.sound('jump', m); this.rest = null; }
    const moved = this.move(m, go ? i.x : 0, go ? i.z : 0, v, dt, { turn: m.fly ? 2.3 : run ? 4.2 : 6.5, quick: m.fly ? 1.8 : this.pounce ? 12 : m.air ? 1 : 6, r: K.r, swim: 1.4 }); if (m.swim) this.count('swum', moved); if (!m.fly) { if (this.settle(m, dt)) this.sound('land', m, .4); } else m.swim = false; this.count('ran', moved);
    const using = run && m.speed > K.trot, tire = 7.2 * this.ease.tire / K.wind / (.82 + this.traits.sta * .13); this.sta = clamp(this.sta + dt * (m.fly ? (i.jumpHeld ? -4.5 : 0) + (run ? -2.2 : 2.4) : using ? -tire : this.rest ? 22 : m.speed > 3 ? 8 : 15), 0, 100); this.food = max(0, this.food - dt * (100 / (HOUR * 27)) * (using ? 1.9 : this.rest ? .6 : 1) * (this.season === 3 ? 1.15 : 1)); const heal = this.food > 12 ? (this.rest ? 2.4 : .5) * (this.perk('heal') ? 1.6 : 1) : this.food <= 0 && this.hp > 22 ? -.35 : 0; if (this.t - (this.hurtAt || -9) > 5) this.hp = clamp(this.hp + heal * dt, 0, 100);
    this.sneaking = sneak; m.wet = m.swim ? 1 : this.rainy ? .6 : 0; m.pose = m.fly ? 'stand' : m.swim ? 'swim' : this.busy?.pose && this.busy ? this.busy.pose : sneak ? 'sneak' : this.rest || (this.carry || this.bearing ? 'carry' : 'stand'); if (this.fighting && m.speed < 1 && m.pose === 'stand') m.pose = 'growl';
    if (m.speed > .5 && !m.fly && !m.swim) { this.foot = (this.foot || 0) + m.speed * dt; if (this.foot > (run ? 3 : 1.15)) { this.foot = 0; this.sound(height(m.x, m.z) < .15 ? 'splash' : 'step', m, sneak ? .15 : run ? .8 : .4); if (run && !m.swim) this.fx('dust', m, { n: 1 }); } }
  }
  hurt(n, from) { if (this.stage !== 'play') return; this.hp -= n * (this.level > 3 ? .9 : 1); this.hurtAt = this.t; this.act(this.me, 'flinch', .4); this.sound('hurt', this.me); this.fx('hit', this.me); this.hooks.change('hurt'); if (from) this.shove(this.me, from, 1.2); if (this.hp <= 0) this.faint(); }
  shove(b, from, k) { const d = far(b, from) || 1; b.x += (b.x - from.x) / d * k; b.z += (b.z - from.z) / d * k; }
  // Nobody dies here: you wake up somewhere safe, and it has cost you half a day
  faint() { this.hp = 1; this.latch = null; this.busy = null; this.stage = 'faint'; this.me.pose = 'lie'; this.me.fly = false; this.me.vy = 0; this.carry = 0; this.bearing = null; this.sound('faint'); this.card('faint', { den: this.den, mate: this.mate && this.clan.find(c => c.id === this.mate) }); }
  wake() { const d = this.den ? DENS.find(x => x.id === this.den) : null, [x, z] = d ? [d.x + sin(d.turn) * 5, d.z + cos(d.turn) * 5] : dry(this.me.x, this.me.z, 60); this.stage = 'play'; Object.assign(this.me, { x, z, y: height(x, z), pose: 'stand', speed: 0, air: 0, vy: 0, fly: false }); this.skip(8); this.hp = 70; this.food = max(this.food, 30); this.sta = 100; this.clearNear(); }
  skip(hours) { for (let k = 0; k < hours; k++) { this.hour += 1; if (this.hour >= 24) { this.hour -= 24; this.newDay(); } this.lastHour = floor(this.hour); this.asleep = true; this.hourly(); this.asleep = false; this.food = max(0, this.food - 2.2); } this.hp = min(100, this.hp + hours * 9); this.sta = 100; this.dirty = true; }

  // ---------- Things you do ----------
  // Lie down until morning or evening
  sleep() { if (this.fighting) return this.say('Not while there is danger near!', 'alert'); const h = this.hour, until = h < 6 ? 7 - h : h < 17 ? 19 - h : 31 - h, home = this.den && this.atDen(); this.rest = 'sleep'; this.me.pose = 'sleep'; this.stage = 'sleep'; this.card('sleep', { hours: Math.round(until), home, to: h < 6 || h >= 17 ? 'morning' : 'evening' }); }
  slept(hours) { this.stage = 'play'; this.skip(max(1, hours)); this.rest = null; this.count('sleeps'); this.clearNear(); if (this.den && this.atDen()) this.denMorning(); this.hooks.change('all'); }
  atDen(r = 14) { const d = this.den && DENS.find(x => x.id === this.den); return !!d && hypot(this.me.x - d.x, this.me.z - d.z) < r; }
  get denSpot() { const d = DENS.find(x => x.id === this.den); return d && { x: d.x + sin(d.turn) * 3.5, z: d.z + cos(d.turn) * 3.5, turn: d.turn, d }; }
  mark() {
    const m = this.me; if (this.stage !== 'play' || this.latch || m.fly || m.swim || this.busy) return; const h = hexAt(m.x, m.z); if (!h) return this.say('Nobody can own this place. It is too high and wild.', 'peaks'); if (this.lastMark && this.lastMark.i === h.i && hypot(this.lastMark.x - m.x, this.lastMark.z - m.z) < 20 && this.t - this.lastMark.t < 90) return this.say('Your mark is fresh here. Try a little farther away.', 'mark');
    const o = this.owner[h.i], r = o > 0 ? this.rivals[o - 1] : null; if (r?.done === 'peace') return this.say(`This land belongs to ${r.name}. You made peace with them.`, 'leafs');
    this.busy = { until: this.t + 1.3, pose: 'mark', firm: true, then: () => {
      this.lastMark = { i: h.i, x: m.x, z: m.z, t: this.t }; this.fx('mark', m); this.sound('mark', m); this.count('marks'); this.gain(4); if (o === 0) { this.hold[h.i] = min(100, this.hold[h.i] + 45); this.say('Your mark is strong here.', 'mark'); }
      else if (r) { this.hold[h.i] -= 38 + this.traits.nose * 2; r.might -= 4; r.angry = (r.angry || 0) + 1; if (this.hold[h.i] <= 0) { this.owner[h.i] = -1; this.hold[h.i] = 0; r.might -= 6; this.say(`${cap(r.name)} lost this land. Mark it again to make it yours!`, 'claws'); } else this.say(`Your scent covers the marks of ${r.name}. Keep going!`, 'mark'); this.talk(o - 1); }
      else { this.owner[h.i] = 0; this.hold[h.i] = 50; this.gain(12); const n = this.land(0).length; this.stats.mostLand = max(this.stats.mostLand || 0, n); this.sound('claim'); this.say(h.place && hypot(h.place.x - h.x, h.place.z - h.z) < 110 ? `The land around ${thePlace(h.place)} is yours now.` : 'This land is yours now.', 'mark'); this.lesson('scout'); } this.hooks.change('land'); } };
  }
  call() { const m = this.me; if (this.stage !== 'play' || this.latch || !this.ready('call', 5)) return; this.busy = m.fly ? null : { until: this.t + 2.6, pose: 'howl' }; this.act(m, 'call', 2.4); this.sound('call', m); this.count('calls'); this.fx('call', m); const h = hexAt(m.x, m.z); if (h && this.owner[h.i] === 0) for (const i of [h.i, ...h.next]) if (this.owner[i] === 0) this.hold[i] = min(100, this.hold[i] + 5); this.heard(); }
  threaten() { const m = this.me; if (this.stage !== 'play' || this.latch || !this.ready('growl', 1.6)) return; this.busy = { until: this.t + .9, pose: 'growl' }; this.sound('growl', m); const team = this.along().filter(b => far(b, m) < 16).length; let n = 0; for (const b of this.bodies) if (b.foe && far(b, m) < 14) { this.scare(b, (13 + this.traits.str * 2.5) * this.K.size ** .5 * (1 + team * .35)); n++; } else if (b.prey && far(b, m) < 25) this.startle(b); if (n) this.sta = max(0, this.sta - 4); }
  // Hold a pose for a while: sit, lie, bow, happy
  emote(p) { if (this.stage !== 'play' || this.latch || this.me.fly || this.me.swim) return; if (['sit', 'lie', 'rest', 'groom', 'dig'].includes(p)) { this.rest = this.rest === p ? null : p; } else this.busy = { until: this.t + 2, pose: p }; this.together(p); }
  eat(c) { if (!c || c.meat <= 0) return; if (this.food > 98) return this.say('You are full. Take some meat home, or leave it for later.', 'meat'); this.busy = { until: this.t + 1.15, pose: 'eat', then: () => { const n = min(9, c.meat, 101 - this.food); c.meat -= n; this.food = min(100, this.food + n); this.hp = min(100, this.hp + 2); this.count('eaten', n); this.sound('munch', this.me); if (c.meat < 1) this.say('Nothing left but bones.', 'bones'); else if (this.food < 99 && this.eating) this.eat(c); } }; }
  take(c) { const n = min(24, c.meat); if (n < 3) return; c.meat -= n; this.carry = n; this.sound('munch', this.me); this.say(this.den ? 'You carry the meat. Bring it to your den.' : 'You carry the meat.', 'meat'); this.hooks.change('carry'); }
  drop() { if (this.bearing) return this.setDown(); if (!this.carry) return; this.meats.push({ id: nextId(), x: this.me.x + sin(this.me.yaw), z: this.me.z + cos(this.me.yaw), k: 'piece', meat: this.carry, max: this.carry, t: 0 }); this.carry = 0; this.hooks.change('carry'); }
  drink() { this.busy = { until: this.t + 2.2, pose: 'drink', then: () => { this.sta = 100; this.hp = min(100, this.hp + 5); this.count('drinks'); this.sound('splash', this.me, .4); } }; this.sound('lap', this.me); }

  // ---------- What is around you ----------
  look() {
    const m = this.me, p = placeAt(m.x, m.z); if (p && !this.found.includes(p.id) && this.stage === 'play') { this.found.push(p.id); this.gain(20); this.sound('found'); this.card('place', p); this.lesson('scout'); this.dirty = true; } if (p) this.wishPlace(p.id); const h = hexAt(m.x, m.z), o = h ? this.owner[h.i] : -2; if (h !== this.inHex) { const was = this.inHex ? this.owner[this.inHex.i] : -2; this.inHex = h; this.inSince = this.t; if (o !== was && this.t > 3) this.hooks.change('border', o); }
    const g = PATH[this.goal]; if (g && g.test(this)) { this.goal++; this.gain(25); this.sound('goal'); this.hooks.change('goal', g); } for (const d of DEEDS) if (!this.deeds.includes(d.id) && deedDone(this, d)) { this.deeds.push(d.id); this.gain(30); this.sound('goal'); this.say(`New deed: ${d.name}!`, d.icon, { go: 'deeds' }); }
    if (this.fullMoon && this.night && p?.id === 'stones' && this.moonDay !== this.day) this.meeting();
  }
  // What the big button offers right now, the most important first
  offers() {
    const m = this.me, out = [], add = (id, name, icon, go, o) => out.push({ id, name, icon, go, ...o }); if (this.stage !== 'play' || this.latch || m.fly) return out;
    if (this.bearing) { add('down', 'Set down', 'young', () => this.setDown()); return out; } this.kinOffers(add); const c = this.meats.filter(c => c.meat > 1).sort((a, b) => far(a, m) - far(b, m))[0]; if (c && far(c, m) < 2.6 + (WILD[c.k]?.size || .5) * .9) { if (this.food < 98) add('eat', 'Eat', 'meat', () => this.eat(c), { hold: true }); if (!this.carry && c.meat >= 3) add('take', 'Take meat', 'carry', () => this.take(c)); }
    const d = DENS.find(d => hypot(m.x - d.x, m.z - d.z) < 9); if (d) this.denOffers(d, add); const hh = height(m.x + sin(m.yaw) * 1.2, m.z + cos(m.yaw) * 1.2); if (hh < 0 && !m.swim && !out.length) add('drink', 'Drink', 'drop', () => this.drink()); if (this.carry && !out.some(o => o.id === 'give' || o.id === 'store')) add('drop', 'Put down', 'carry', () => this.drop()); return out;
  }
  // Trails of scent: where they come from, in which color
  scents() {
    const m = this.me, R = (260 + this.traits.nose * 60) * (this.perk('keen') ? 1.3 : 1), near = [], put = (x, z, c, k, name, r = R) => { const d = hypot(x - m.x, z - m.z); if (d < r) near.push({ x, z, c, k, name, d }); }; for (const b of this.bodies) if (b.prey) put(b.x, b.z, 'prey', b.k, WILD[b.k].name); else if (b.foe) put(b.x, b.z, 'foe', b.k || 'rival', b.k ? WILD[b.k].name : 'Rival'); for (const s of this.sites) if (!s.out && s.n > 0 && !s.rest) put(s.x, s.z, WILD[s.k].foe ? 'foe' : 'prey', s.k, WILD[s.k].name); for (const c of this.meats) if (c.meat > 1) put(c.x, c.z, 'meat', 'meat', 'Food'); for (const l of this.loners) if (!l.gone) put(l.x, l.z, 'loner', l.id, l.met ? l.name : 'A loner', R * 1.8); const l = this.lost; if (l) put(l.x, l.z, 'kin', 'lost', l.y.name, 9999); const d = this.denSpot; if (d && !this.atDen(30)) put(d.x, d.z, 'home', 'den', 'Your den', 9999);
    near.sort((a, b) => a.d - b.d); const kinds = {}, out = []; for (const s of near) { const key = s.c === 'prey' ? s.k : s.c + s.k, all = s.c; kinds[all] = (kinds[all] || 0); if (kinds[key] || kinds[all] >= { prey: 3, foe: 1, loner: 1, meat: 1, kin: 1, home: 1 }[all]) continue; if (key !== all) kinds[key] = 1; kinds[all]++; out.push(s); } return out;
  }

  // ---------- Hours, days, weather ----------
  hourly() {
    for (const h of HEXES) { const o = this.owner[h.i]; if (o === 0) { const scouts = this.clan.filter(c => c.role === 'scout').length; this.hold[h.i] = min(100, this.hold[h.i] - 1.15 + scouts * .7); if (this.hold[h.i] <= 0) { this.owner[h.i] = -1; this.hold[h.i] = 0; if (!this.asleep) this.say('Your mark has faded from a piece of land.', 'map'); this.hooks.change('land'); } } else if (o > 0) this.hold[h.i] = min(80, this.hold[h.i] + .8); }
    this.weatherAt--; if (this.weatherAt <= 0) this.newWeather(); this.wildHour(); this.kinHour(); this.rivalHour();
  }
  newWeather() { this.weatherAt = 3 + floor(Math.random() * 5); const w = [{ clear: 5, cloudy: 3, rain: 3, mist: 2 }, { clear: 7, cloudy: 3, rain: 1.5, storm: 1.2 }, { clear: 4, cloudy: 4, rain: 2, mist: 3 }, { clear: 3, cloudy: 3, snow: 5, mist: 1 }][this.season]; let r = Math.random() * Object.values(w).reduce((a, b) => a + b); for (const [k, v] of Object.entries(w)) { r -= v; if (r <= 0) { this.weather = k; break; } } this.hooks.change('weather'); }
  get rainy() { return this.weather === 'rain' || this.weather === 'storm'; }
  get skyNow() { return { clear: { cloud: .22 }, cloudy: { cloud: .62 }, rain: { cloud: .9, rain: .7, fog: .15 }, storm: { cloud: 1, rain: 1, storm: 1, fog: .1 }, snow: { cloud: .8, snow: .8, fog: .12 }, mist: { cloud: .5, fog: .85 } }[this.weather]; }
  newDay() { this.day++; const s = this.seasonNow(); if (s !== this.season) { this.season = s; this.newWeather(); if (!this.asleep || true) this.say(['Spring is here. The snow melts, and everything wakes up.', 'Summer is here. The grass is high and the days are long.', 'Autumn is here. The aspens turn to gold.', 'Winter is here. Snow covers the tracks, and food is harder to find.'][s], ['flower', 'sun', 'leaf', 'snow'][s]); this.hooks.change('season'); } this.dirty = true; }
}
export const cap = s => s[0].toUpperCase() + s.slice(1), thePlace = p => /^The |'s /.test(p.name) ? p.name.replace(/^The /, 'the ') : p.name;
