// Putting miniatures together: what fits, what a finished warband can do, and a fair try at building one automatically.
// Runs in the browser, on the server and in check.mjs.
//
// A miniature is { body, hands: [ids], head, back, base, paint, cell }. A warband is a list of up to five.
// cell is its place at the start: 0 to 4 is the front row from left to right, 5 to 9 the middle, 10 to 14 the back.
import { PARTS, PAINTS, ALL } from './parts.js';
import { FIELDS } from './fields.js';

export const MAX_MINIS = 5, CELLS = 15, POT_COVERS = 2;
export const STARTER = ['recruit', 'recruit', 'recruit', 'club', 'club', 'club'];
export const newMini = (body, cell) => ({ body, hands: [], head: null, back: null, base: null, paint: null, cell });

export const handsOf = m => PARTS[m.body].hands + (m.back === 'servo' ? 1 : 0);
export const handsUsed = m => m.hands.reduce((n, id) => n + PARTS[id].hands, 0);
export const hasSlot = (m, kind) => PARTS[m.body][kind] !== 0;
export const isFull = m => handsUsed(m) >= handsOf(m) && ['head', 'back', 'base', 'paint'].every(k => m[k] || !hasSlot(m, k));

export function count(list) { const n = {}; for (const id of list) n[id] = (n[id] || 0) + 1; return n; }
export const partsOf = m => [m.body, ...m.hands, m.head, m.back, m.base].filter(Boolean);

// What is left in the bits box. Paint is counted in miniatures it can still cover.
export function leftover(bits, band) {
  const n = count(bits);
  for (const id of Object.keys(PAINTS)) n[id] = (n[id] || 0) * POT_COVERS;
  for (const m of band) { for (const id of partsOf(m)) n[id] = (n[id] || 0) - 1; if (m.paint) n[m.paint]--; }
  return n;
}

// Returns a clean copy of a warband, or null if it uses something the player doesn't have or that doesn't fit.
export function checkBand(bits, band) {
  if (!Array.isArray(band) || band.length > MAX_MINIS) return null;
  const cells = new Set(), clean = [];
  const is = (id, kind) => typeof id === 'string' && Object.hasOwn(PARTS, id) && PARTS[id].kind === kind;
  for (const m of band) {
    if (!m || !is(m.body, 'body') || !Array.isArray(m.hands) || m.hands.length > 6 || !m.hands.every(h => is(h, 'hand'))) return null;
    if (!Number.isInteger(m.cell) || m.cell < 0 || m.cell >= CELLS || cells.has(m.cell)) return null;
    cells.add(m.cell);
    const c = { body: m.body, hands: [...m.hands], cell: m.cell };
    for (const k of ['head', 'back', 'base', 'paint']) {
      c[k] = m[k] ?? null;
      if (c[k] !== null && (!is(c[k], k) || !hasSlot(m, k))) return null;
    }
    if (handsUsed(c) > handsOf(c)) return null;
    clean.push(c);
  }
  return Object.values(leftover(bits, clean)).every(n => n >= 0) ? clean : null;
}

const add = (to, fx) => { for (const k in fx) to[k] = (to[k] || 0) + fx[k]; };
export const paintCount = (band, paint) => band.reduce((n, m) => n + (m.paint === paint), 0);

// The effects on one miniature, before its neighbors help
export function effects(m, band, field = 'plain') {
  const fx = {}, parts = partsOf(m).map(id => PARTS[id]);
  for (const p of parts) { add(fx, p.fx); if (p.match && p.match[0] === m.paint) add(fx, p.match[1]); }
  if (m.paint) {
    const n = paintCount(band, m.paint), p = PAINTS[m.paint];
    add(fx, p.one); if (n >= 2) add(fx, p.two); if (n >= 4) add(fx, p.four);
  }
  add(fx, FIELDS[field].fx(m));
  if (fx.full && isFull(m)) { fx.hpPct = (fx.hpPct || 0) + fx.full; fx.dmg = (fx.dmg || 0) + fx.full; }
  return fx;
}

const FISTS = { id: 'fists', dmg: 4, cd: 12, range: 1 };
export function muster(band, field) {
  const units = band.map((m, i) => {
    const b = PARTS[m.body], fx = effects(m, band, field);
    const hp = Math.round((b.hp + (fx.hp || 0)) * (100 + (fx.hpPct || 0)) / 100);
    let arms = m.hands.map(id => PARTS[id]).filter(p => p.dmg).map(p => ({ id: p.id, dmg: p.dmg, cd: p.cd, range: p.range > 1 ? p.range > 2 ? Math.max(3, p.range + (fx.reach || 0)) : 2 : 1 }));
    if (!arms.length) arms = [{ ...FISTS }];
    return { i, cell: m.cell, body: m.body, hp, max: hp, armor: b.armor + (fx.armor || 0), step: b.step, shield: fx.shield || 0, fx, arms, dmg: fx.dmg || 0 };
  });
  // Neighbors at the start, corners included
  for (const u of units) for (const v of units) {
    if (u === v || Math.abs(u.cell % 5 - v.cell % 5) > 1 || Math.abs((u.cell / 5 | 0) - (v.cell / 5 | 0)) > 1) continue;
    v.dmg += u.fx.cheer || 0; v.armor += u.fx.guard || 0;
  }
  return units;
}

// A rough guess at how strong a warband is. Only used to build and draft automatically, never in a fight.
export function guess(band, taste = {}) {
  let life = 0, hurt = 0, side = 0;
  const units = muster(band, taste.field);
  units.forEach((u, i) => {
    const f = u.fx, m = band[i];
    let dps = 0;
    for (const a of u.arms) {
      const ranged = a.range > 2;
      let d = a.dmg * (100 + u.dmg + (ranged ? f.shot || 0 : 0) + (f.rage || 0) * .45 + (f.gore || 0) * 1.5 + (f.charge || 0) * .15) / 100;
      if (f.pierce) d *= 1.05; else d = Math.max(1, d - 1.2);
      d *= 10 / a.cd * (100 + (f.haste || 0)) / 100;
      d *= 1 + ((f.cleave || 0) * .5 + (f.splash || 0) * .9) / 100 + (f.chain || 0) * .3 + (f.stun || 0) / 180;
      if (ranged) d *= 1.1; else if (a.range === 2) d *= 1.1;
      d += Math.min(3, 10 / a.cd * 2) * (f.poison || 0) * 1.6;
      dps += d;
    }
    dps += (f.burn || 0) * .8 + (f.scorch || 0) * 1.4 + (f.thorns || 0) * .8 + (f.leap ? -.5 : 0) + (f.frenzy ? 2 : 0);
    let hp = (u.hp + u.shield + (f.ward ? 25 : 0) + (f.revive || 0) * u.hp / 130 + (f.stubborn ? 22 : 0) + (f.regen || 0) * 9 + (f.leech || 0) * dps * .08) * (1 + u.armor * .12) / (1 - Math.min(60, f.dodge || 0) / 100);
    if (f.leap) hp *= .85; // alone among the enemy
    hp *= 1 + (f.chill || 0) / 90;
    life += hp ** .75 * 2.7; hurt += dps;
    side += (f.boom || 0) * .9 + (f.heal || 0) * (band.length > 1 ? 4 : 0);
    if (taste.big) side += Math.max(0, u.hp - 110) * taste.big;
    if (m.paint && m.paint === taste.paint) side += 12;
    if (taste.shot) for (const a of u.arms) if (a.range > 2) side += taste.shot;
  });
  return Math.sqrt(Math.max(1, life + side * .6) * Math.max(.5, hurt)) ;
}

const KINDS = ['head', 'back', 'base', 'paint'];
// Picks sensible places: short weapons in front, long ones behind, the toughest in the middle
export function arrange(band) {
  const units = muster(band);
  const order = band.map((m, i) => ({ m, far: Math.min(...units[i].arms.map(a => a.range)), hp: units[i].hp * (1 + units[i].armor * .1) })).sort((a, b) => a.far - b.far || b.hp - a.hp);
  const mid = [2, 1, 3, 0, 4], used = [0, 0, 0];
  for (const o of order) {
    let row = o.far > 2 ? 2 : o.far === 2 || o.hp < 80 ? 1 : 0;
    if (o.far > 2 && !used[0] && !used[1]) row = 1;
    o.m.cell = row * 5 + mid[used[row]++];
  }
  return band;
}

// Tries a few hundred small changes and keeps what helps. r is a random number maker.
export function autobuild(bits, r = Math.random, taste = {}, tries = 260) {
  const pool = leftover(bits, []);
  const have = kind => ALL.filter(p => p.kind === kind && pool[p.id] > 0);
  const take = id => { pool[id]--; return id; }, give = id => { if (id) pool[id]++; };
  const pick = list => list[r() * list.length | 0];
  let band = [];
  const bodies = have('body').flatMap(p => Array(pool[p.id]).fill(p)).sort((a, b) => b.hp - a.hp).slice(0, MAX_MINIS);
  bodies.forEach((p, i) => band.push(newMini(take(p.id), i)));
  for (const m of band) {
    for (const p of have('hand').sort((a, b) => b.hands * 5 + b.dmg / b.cd - a.hands * 5 - a.dmg / a.cd)) if (pool[p.id] > 0 && handsUsed(m) + p.hands <= handsOf(m)) m.hands.push(take(p.id));
  }
  for (const k of KINDS) for (const m of band) { const p = hasSlot(m, k) && pick(have(k)); if (p) m[k] = take(p.id); }
  let best = guess(band, taste);
  for (let t = 0; t < tries && band.length; t++) {
    const old = JSON.stringify(band), oldPool = { ...pool }, m = pick(band), roll = r();
    if (roll < .35) { // swap or change one add-on
      const k = pick(KINDS), o = pick(band);
      if (hasSlot(m, k) && hasSlot(o, k)) {
        if (o !== m && r() < .5) [m[k], o[k]] = [o[k], m[k]];
        else { const p = pick(have(k)); if (p) { give(m[k]); m[k] = take(p.id); } }
      }
    } else if (roll < .75) { // re-arm one or two
      const o = r() < .5 ? m : pick(band);
      for (const x of new Set([m, o])) { x.hands.forEach(give); x.hands = []; }
      for (const x of new Set([m, o])) for (let g = 0; g < 6; g++) { const p = pick(have('hand')); if (p && handsUsed(x) + p.hands <= handsOf(x)) x.hands.push(take(p.id)); }
    } else { // another body
      const p = pick(have('body'));
      if (p) { give(m.body); m.body = take(p.id); for (const k of KINDS) if (!hasSlot(m, k)) { give(m[k]); m[k] = null; } while (handsUsed(m) > handsOf(m)) give(m.hands.pop()); }
    }
    for (const x of band) while (handsUsed(x) > handsOf(x)) give(x.hands.pop());
    const now = guess(band, taste);
    if (now >= best) best = now;
    else { band = JSON.parse(old); Object.assign(pool, oldPool); }
  }
  return arrange(band);
}
