// One fight between two armies. It plays itself, and the same armies with the same seed always fight the same way,
// so the server decides who won and every browser can show the fight without being sent each blow.
//
// Time runs in tenths of a second. The table is 6 wide and 8 deep: side 0 starts in rows 0 to 2, side 1 in rows 5 to 7.
import { muster, newMini, unitOf, W } from './army.js';
import { UNITS } from './units.js';

export { W };
export const H = 8;
const LIMIT = 300; // after half a minute the storm comes in, so no fight lasts forever

export function random(seed) {
  let a = seed >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const far = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

// Returns { winner: 0, 1 or -1 for a draw, time, units, log }. log is [time, what, ...] for the screen, when asked for.
export function fight(armyA, armyB, seed, keepLog = false, field = 'plain') {
  const r = random(seed), log = [], units = [];
  const say = keepLog ? (...e) => log.push(e) : () => {};
  // A miniature on the table. Time says when it can first act.
  const stand = (u, side, x, y, from = 0) => { const v = { ...u, n: units.length, side, x, y, x0: x, y0: y, born: from, move: from, stun: from, burn: 0, burnEnd: 0, poison: 0, dead: false, first: true, did: 0, took: 0, healed: 0, kills: 0, wait: 3 + (r() * 5 | 0) }; units.push(v); return v; };
  [armyA, armyB].forEach((army, side) => { for (const u of muster(army, field)) { const col = u.cell % W, row = u.cell / W | 0; stand(u, side, side ? W - 1 - col : col, side ? 5 + row : 2 - row); } });
  const by = u => u && u.side >= 0 ? u : null;
  const alive = side => units.some(u => u.side === side && !u.dead);
  const at = (x, y) => units.find(u => !u.dead && u.x === x && u.y === y);
  const foes = u => units.filter(v => v.side !== u.side && !v.dead);
  const near = (u, d) => units.filter(v => v !== u && !v.dead && far(u, v) <= d);
  const fallen = () => units.reduce((n, u) => n + (u.dead && !u.token), 0);
  let t = 0;

  function heal(u, n, from) {
    n = Math.min(Math.round(n), u.max - u.hp);
    if (n <= 0 || u.dead) return;
    u.hp += n; if (from) from.healed += n;
    say(t, 'heal', u.n, n, u.hp);
  }
  // how: 'hit' can be stopped by armor and shields, 'burn', 'poison' and 'storm' go straight through
  function hurt(u, n, from, how, pierce) {
    if (u.dead) return 0;
    if (how === 'hit' && !pierce) n -= u.armor;
    n = Math.max(1, Math.round(n));
    const dealt = Math.min(n, u.hp + u.shield);
    if (how === 'hit' && !pierce && u.shield > 0) {
      const s = Math.min(u.shield, n); u.shield -= s; n -= s;
      if (!u.shield && u.fx.ward) { u.fx = { ...u.fx, ward: 0 }; u.shield = Math.max(40, u.fx.shield || 0); say(t, 'ward', u.n, u.shield); }
    }
    u.hp -= n; u.took += dealt; if (by(from)) from.did += dealt;
    if (u.hp <= 0 && u.fx.stubborn) { u.fx = { ...u.fx, stubborn: 0 }; u.hp = 1; u.stubbornUntil = t + 8; say(t, 'stubborn', u.n); }
    else if (u.hp <= 0 && u.stubbornUntil > t && how !== 'storm') u.hp = 1;
    say(t, 'hurt', u.n, dealt, Math.max(0, u.hp), u.shield, how);
    if (u.hp <= 0) fall(u, from);
    return dealt;
  }
  function fall(u, from) {
    if (u.fx.revive && !u.risen) { u.risen = true; u.hp = Math.max(1, Math.round(u.max * u.fx.revive / 100)); u.stun = t + 12; u.burnEnd = 0; u.poison = 0; say(t, 'rise', u.n, u.hp); return; }
    u.dead = true; u.hp = 0; u.at = t;
    if (by(from) && from.side !== u.side) { from.kills++; if (from.fx.trophy) from.dmg += from.fx.trophy; if (from.fx.frenzy) from.wait = 0; }
    say(t, 'fall', u.n, from ? from.n : -1);
    if (u.fx.boom) { say(t, 'boom', u.n); for (const v of near(u, 1)) if (v.side !== u.side) hurt(v, u.fx.boom, u, 'hit'); }
    if (u.fx.spawn) rise(u, u.fx.spawn, u.side, u.lv);
    if (!u.token) { const n = units.find(w => w.side === u.side && !w.dead && w.fx.raise > 0); if (n) { n.fx = { ...n.fx, raise: n.fx.raise - 1 }; rise(u, 1, u.side, n.lv); } }
  }
  // Skeletons climb out of the ground around a place
  function rise(from, n, side, lv) {
    for (let d = 0; d < 3 && n > 0; d++) for (let dy = -d; dy <= d && n > 0; dy++) for (let dx = -d; dx <= d && n > 0; dx++) {
      const x = from.x + dx, y = from.y + dy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== d || x < 0 || y < 0 || x >= W || y >= H || at(x, y)) continue;
      const v = stand({ ...unitOf(newMini('bonesling', -1, lv), {}), token: true }, side, x, y, t + 8); n--; say(t, 'raise', v.n);
    }
  }

  function strike(u, v) {
    const f = u.fx, melee = u.range <= 2;
    let pct = 100 + u.dmg + (!melee ? f.shot || 0 : 0) + (f.gore || 0) * fallen();
    if (f.rage && u.hp * 2 < u.max) pct += f.rage;
    if (f.charge && u.first) pct += f.charge;
    u.first = false;
    const crit = f.crit && r() * 100 < f.crit; if (crit) pct *= 2;
    say(t, 'strike', u.n, v.n, crit ? 1 : 0);
    if (v.fx.dodge && r() * 100 < Math.min(60, v.fx.dodge)) { say(t, 'dodge', v.n); return; }
    const n = u.power * pct / 100;
    const blow = (w, amount) => {
      const d = hurt(w, amount, u, 'hit', f.pierce);
      if (f.burn && !w.dead) { w.burn = Math.max(w.burnEnd > t ? w.burn : 0, f.burn); w.burnEnd = t + 30; w.burnBy = u; }
      if (f.poison && !w.dead) { w.poison = Math.min(12, w.poison + f.poison); w.poisonBy = u; }
      return d;
    };
    const others = near(v, 1).filter(w => w.side === v.side);
    let dealt = blow(v, n);
    if (f.stun && !v.dead && v.stun <= t && r() * 100 < f.stun) { v.stun = t + 10; say(t, 'stun', v.n); }
    if (f.cleave && melee) for (const w of others) dealt += blow(w, n * f.cleave / 100);
    if (f.splash) { say(t, 'splash', v.x, v.y); for (const w of others) dealt += blow(w, n * f.splash / 100); }
    if (f.chain) { let from = v; for (const w of foes(u).filter(w => w !== v).sort((a, b) => far(v, a) - far(v, b) || a.n - b.n).slice(0, f.chain)) { say(t, 'zap', from.n, w.n); dealt += blow(w, n * .6); from = w; } }
    if (f.leech) heal(u, dealt * f.leech / 100, u);
    if (melee && far(u, v) <= 1 && v.fx.thorns && !u.dead) hurt(u, v.fx.thorns, v, 'hit');
  }

  // The nearest enemy, ties going to the weaker one. Those who taunt come first when they are in reach.
  const target = (u, range) => {
    let best = null, score = 1e9;
    for (const v of foes(u)) {
      const d = far(u, v); if (d > range) continue;
      const s = d * 1000 - (v.fx.taunt ? 1500 : 0) + Math.abs(u.x - v.x) * 100 + Math.abs(u.y - v.y) * 10 + v.hp / v.max;
      if (s < score) { score = s; best = v; }
    }
    return best;
  };
  // One step toward the nearest place it can strike from
  function walk(u, range) {
    const seen = new Set([u.y * W + u.x]), enemies = foes(u), line = [{ x: u.x, y: u.y, first: null }];
    const fw = u.side ? -1 : 1, dirs = [[0, fw], [1, fw], [-1, fw], [1, 0], [-1, 0], [1, -fw], [-1, -fw], [0, -fw]];
    if (r() < .5) for (const d of dirs) d[0] = -d[0];
    for (let q = 0; q < line.length; q++) {
      const c = line[q];
      if (c.first && enemies.some(e => far(c, e) <= range)) { say(t, 'step', u.n, c.first.x, c.first.y, u.step); u.x = c.first.x; u.y = c.first.y; u.move = t + u.step; return; }
      for (const [dx, dy] of dirs) {
        const x = c.x + dx, y = c.y + dy, k = y * W + x;
        if (x < 0 || y < 0 || x >= W || y >= H || seen.has(k) || at(x, y)) continue;
        seen.add(k); line.push({ x, y, first: c.first || { x, y } });
      }
    }
  }

  // Leapers start behind the other side
  for (const u of units) if (u.fx.leap) {
    const rows = u.side ? [0, 1, 2, 3] : [7, 6, 5, 4];
    const spot = rows.flatMap(y => [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5].map(d => ({ x: u.x + d, y }))).find(c => c.x >= 0 && c.x < W && !at(c.x, c.y) && foes(u).some(v => far(c, v) <= 1));
    if (spot) { u.x = spot.x; u.y = spot.y; u.move = 8; u.wait += 5; say(0, 'leap', u.n, spot.x, spot.y); }
  }

  while (alive(0) && alive(1) && t < 900) {
    t++;
    const order = r() < .5 ? units : [...units].reverse();
    for (const u of order) {
      if (u.dead || u.stun > t) continue;
      let cold = 0;
      for (const v of near(u, 1)) if (v.side !== u.side && v.fx.chill) cold = Math.max(cold, v.fx.chill);
      const pace = Math.max(20, 100 + (u.fx.haste || 0) - cold) / 100;
      const v = target(u, u.range);
      u.wait = Math.max(-pace, u.wait - pace);
      if (v && u.wait <= 0 && !(u.range <= 2 && u.move > t)) { u.wait = Math.max(1, u.wait + u.cd); strike(u, v); }
      if (!v && u.move <= t && alive(1 - u.side)) walk(u, u.range);
    }
    if (t % 10 === 0) for (const u of units) {
      if (u.dead) continue;
      if (u.fx.regen) heal(u, u.fx.regen, u);
      if (u.burnEnd > t && !u.dead) hurt(u, u.burn, u.burnBy, 'burn');
      if (u.poison && !u.dead) hurt(u, u.poison, u.poisonBy, 'poison');
      if (u.fx.scorch && !u.dead) for (const v of near(u, 1)) if (v.side !== u.side) hurt(v, u.fx.scorch, u, 'burn');
      if (t > LIMIT && !u.dead) hurt(u, (t - LIMIT) / 10 * 3, null, 'storm');
    }
    if (t === LIMIT) say(t, 'storm');
    if (t % 15 === 0) for (const u of units) if (u.fx.heal && !u.dead) {
      const v = near(u, 1).filter(w => w.side === u.side && w.hp < w.max).sort((a, b) => a.hp / a.max - b.hp / b.max || a.n - b.n)[0];
      if (v) { say(t, 'mend', u.n, v.n); heal(v, u.fx.heal, u); }
    }
  }
  const a = alive(0), b = alive(1);
  return { winner: a === b ? -1 : a ? 0 : 1, time: t, units, log };
}
