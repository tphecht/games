// Draws people and animals, limb by limb, in whatever pose they are in. Also remembers where their
// hands, mouth and head ended up on screen (o.spot), which is how things find them.
import { sprite, stamp } from './gfx.js';
import * as People from './people.js';
import { CRITTERS, critter, UNICORNS, unicorn, GIRAFFES, giraffe } from './animals.js';
import { JUICE, THINGS } from './things.js';
import { heldBy, ACTS, SITTING, seatName } from './moves.js';

const HORSE = .62;
const sin = Math.sin;
const part = (c, key, make, x = 0, y = 0, turn = 0, sx = 1, sy = 1) => {
  c.save();
  c.translate(x, y);
  if (turn) c.rotate(turn);
  if (sx !== 1 || sy !== 1) c.scale(sx, sy);
  stamp(c, sprite(key, make));
  c.restore();
};
const mark = (c, o, name, x, y) => {
  const m = c.getTransform();
  o.spot[name] = [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];
};
// Draws whatever sits in one of this creature's slots
const slot = (c, o, name, x, y, size, turn, kid) => {
  mark(c, o, name, x, y);
  const here = o.kids.filter(k => k.at.slot === name);
  for (const k of here) {
    c.save(); c.translate(x + (here.length > 1 ? (k === here[0] ? -58 : 42) : 0), y); if (turn) c.rotate(turn); c.scale(size, size);
    kid(k, name);
    c.restore();
  }
};

export const isPerson = o => o.k === 'p';
export const isBeing = o => o.k === 'p' || o.k === 'uni' || o.k === 'gir' || o.k in CRITTERS;
export const isHorse = o => o.k === 'uni' || o.k === 'gir';
export const tall = o => (o.k === 'p' ? 250 * People.SIZES[o.who.size] : o.k === 'uni' ? 225 : o.k === 'gir' ? 350 : 150) * o.grow;
export const wide = o => (o.k === 'p' ? 60 * People.SIZES[o.who.size] : isHorse(o) ? 95 : 50) * o.grow;
export const isSmall = o => o.k in CRITTERS || (o.k === 'p' && o.who.size === 0);
export const cry = o => o.k === 'uni' ? 'neigh' : o.k === 'gir' ? 'hum' : CRITTERS[o.k]?.cry;

// Whatever this friend is busy with: a dance, a thing in the hand, a seat. Hands win over seats.
const HANDS = ['hr', 'hl'];
const STILL = ['dangle', 'lie', 'fall'];
function doing(o, t) {
  if (STILL.includes(o.pose)) return {};
  const w = t + o.ph, k = o.kids.find(k => HANDS.includes(k.at.slot)), seat = o.at && !HANDS.includes(o.at.slot) && o.at.slot !== 'hat' && SITTING[seatName(o.at.to)];
  const body = o.act ? ACTS[o.act.n](w, o) : seat ? ACTS[seat](w, o) : null;
  if (!k) return { body };
  const spec = heldBy(k.k, THINGS[k.k]?.food, isBeing(k)), on = o.show > 0, pose = on ? spec.pose(t) : spec.calm?.(t);
  return { body, k, spec, on, pose, front: spec.front && (on || spec.always) };
}
// Which face to pull right now
function face(o, t, env) {
  if (o.chew > 0) return { mouth: Math.floor(o.chew * 8) % 2 ? 'chew' : 'chew2', eyes: 'glad' };
  if (o.pose === 'lie' && !(o.moodT > 0)) return { mouth: 'sleep', eyes: 'shut' };
  if (o.wantsFood) return { mouth: 'bite', eyes: '' };
  if (o.moodT > 0) return ({ happy: { mouth: 'grin', eyes: 'glad' }, wow: { mouth: 'wow', eyes: '' }, love: { mouth: 'grin', eyes: 'love' }, star: { mouth: 'grin', eyes: 'star' }, silly: { mouth: 'silly', eyes: 'glad' }, sad: { mouth: 'sad', eyes: '' }, dizzy: { mouth: 'silly', eyes: 'dizzy' }, laugh: { mouth: 'grin', eyes: 'glad' } })[o.mood];
  const q = o.doing, now = q?.pose?.mouth || q?.pose?.eyes ? q.pose : q?.body;
  if (now?.mouth || now?.eyes) return { mouth: now.mouth || 'smile', eyes: now.eyes || '' };
  if (o.pose === 'dangle') return { mouth: 'grin', eyes: '' };
  if (o.pose === 'fall') return { mouth: 'wow', eyes: '' };
  if (env.party || o.pose === 'swim') return { mouth: 'grin', eyes: sin(t * 1.3 + o.ph) > .3 ? 'glad' : '' };
  return { mouth: 'smile', eyes: (t + o.ph * 3) % 4.2 < .13 ? 'shut' : '' };
}
const gaze = (o, env) => {
  const h = o.spot.mouth;
  if (!env.focus || !h) return [0, 0];
  const dx = env.focus[0] - h[0], dy = env.focus[1] - h[1], d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 200) * 4;
  return [dx / d * k * (o.flip ? -1 : 1), dy / d * k];
};

// How the limbs move. Angles are in radians, and positive means outwards.
function limbs(o, t, env) {
  const w = t + o.ph, a = { al: .2 + sin(w * 1.6) * .04, ar: .2 + sin(w * 1.6 + 1) * .04, ll: 0, lr: 0, up: 0, lean: 0, legs: 1 };
  if (o.pose === 'dangle') { a.al = 1.3 + sin(w * 13) * .3; a.ar = 1.3 + sin(w * 13 + 2) * .3; a.ll = .16 + sin(w * 11) * .3; a.lr = .16 + sin(w * 11 + 2.4) * .3; }
  else if (o.pose === 'fall') { a.al = 2.3 + sin(w * 20) * .3; a.ar = 2.3 - sin(w * 20) * .3; a.ll = .4; a.lr = .4; }
  else if (o.pose === 'sit' || o.pose === 'ride') { a.legs = .66; a.ll = .1 + sin(w * 2.4) * .06; a.lr = .1 - sin(w * 2.4) * .06; a.al = .35; a.ar = .35; }
  else if (o.pose === 'lie') { a.al = .1; a.ar = .1; }
  else if (o.pose === 'swim') { a.al = 1.2 + sin(w * 2.6) * .5; a.ar = 1.2 + sin(w * 2.6) * .5; a.lean = sin(w * 1.3) * .12; }
  if (env.party && !['dangle', 'lie', 'fall'].includes(o.pose)) {
    const b = t * 7.6, step = Math.floor((t + o.ph) / 3.4) % 3;
    a.up = Math.abs(sin(b / 2)) * (o.pose === 'stand' ? 16 : 6); a.lean = sin(b / 2) * .1;
    if (step === 0) { a.al = 2.3 + sin(b) * .5; a.ar = 2.3 - sin(b) * .5; } else if (step === 1) { a.al = sin(b / 2) > 0 ? 2.7 : .5; a.ar = sin(b / 2) > 0 ? .5 : 2.7; } else { a.al = 1.4 + sin(b) * .4; a.ar = 1.4 + sin(b) * .4; }
    if (o.pose === 'stand') { a.ll = Math.max(0, sin(b / 2)) * .35; a.lr = Math.max(0, -sin(b / 2)) * .35; }
  } else if (o.wave > 0) a.ar = 2.5 + sin(t * 14) * .35;
  if (o.cheer > 0) { a.al = 2.6 + sin(t * 16) * .2; a.ar = 2.6 - sin(t * 16) * .2; a.up = Math.abs(sin(t * 9)) * 18; }
  const q = o.doing, b = q?.body;
  if (b) {
    if (b.l != null) a.al = b.l; if (b.r != null) a.ar = b.r;
    if (b.ll != null) { a.ll = b.ll; a.lr = b.lr; }
    a.up = b.up || a.up; a.lean = b.lean || a.lean; a.sx = b.sx; a.low = b.low;
  }
  for (const k of o.kids) {
    const s = k.at.slot;
    if ((s === 'hl' || s === 'hr') && !STILL.includes(o.pose)) { const key = s === 'hl' ? 'al' : 'ar'; a[key] = o.sip > 0 ? 2.45 : k.use > 0 ? 1.5 + sin(t * 18) * .35 : .95 + sin(w * 1.6) * .05; }
  }
  if (q?.k) {
    const p = q.pose || q.spec.always && q.spec.pose(0), left = q.k.at.slot === 'hl';
    if (p && !(o.sip > 0)) { if (p.own != null) a[left ? 'al' : 'ar'] = p.own; if (p.other != null && !o.kids.some(k => k !== q.k && HANDS.includes(k.at.slot))) a[left ? 'ar' : 'al'] = p.other; a.up = p.up || a.up; a.lean = p.lean || a.lean; }
    // The second hand joins in too, a little out of step
    const k2 = o.kids.find(k => k !== q.k && HANDS.includes(k.at.slot)), p2 = k2 && q.on && heldBy(k2.k, THINGS[k2.k]?.food, isBeing(k2)).pose(t + .5);
    if (p2) { a[left ? 'ar' : 'al'] = Math.max(.5, p2.own ?? .95); a.turn2 = p2.turn || 0; }
  }
  if (o.k === 'p' && o.pose === 'stand' && !a.up && o.kids.some(k => k.k === 'wings')) a.up = 12 + sin(w * 3) * 6;
  // Arms glide from one pose to the next
  const was = o.arms ??= [a.al, a.ar];
  if (Math.abs(was[0] - a.al) + Math.abs(was[1] - a.ar) < 7) { was[0] += (a.al - was[0]) * .4; was[1] += (a.ar - was[1]) * .4; }
  a.al = was[0]; a.ar = was[1];
  return a;
}

// Things in the hands. One can come round to the front of the body, with the arms drawn over it.
// at(side, angle) is where a hand is, and map turns a person's front spot into this body's.
function hands(c, o, a, size, at, map, arms, kid) {
  const q = o.doing, k = q?.k, w = o.near = (o.near || 0) + ((q?.front ? 1 : 0) - (o.near || 0)) * .25;
  const hand = (s, name) => {
    const g = s < 0 ? a.al : a.ar;
    let [x, y] = at(s, g), turn = s * Math.min(.3, Math.max(-.3, g * .12)), z = size, sx = 1;
    if (k?.at.slot === name) {
      const p = q.pose || {}, f = q.spec.front;
      if (f && w > .02) { const [fx, fy, fz] = map(f); x += (s * fx - x) * w; y += (fy - y) * w; turn += (s * f[2] - turn) * w; z += (size * fz - z) * w; }
      x += s * (p.dx || 0); y += p.dy || 0; turn += s * (p.turn || 0); sx = p.sx ?? 1;
    } else if (a.turn2) turn += s * a.turn2;
    if (sx === 1) return slot(c, o, name, x, y, z, turn, kid);
    c.save(); c.translate(x, y); c.rotate(turn); c.scale(Math.abs(sx) < .08 ? .08 : sx, 1); slot(c, o, name, 0, 0, z, 0, kid); c.restore();
  };
  const first = k?.at.slot;
  const mine = first === 'hl' ? -1 : 1, under = q?.spec?.under;
  if (w > .5) { if (under) arms([-mine]); for (const [s, n] of [[-1, 'hl'], [1, 'hr']]) if (n === first) hand(s, n); arms(under ? [mine] : undefined); for (const [s, n] of [[-1, 'hl'], [1, 'hr']]) if (n !== first) hand(s, n); } else { hand(-1, 'hl'); hand(1, 'hr'); }
}

function person(c, o, t, env, kid) {
  o.doing = doing(o, t);
  const who = o.who, z = People.SIZES[who.size], f = face(o, t, env), a = limbs(o, t, env);
  const skin = People.SKINS[who.skin], tone = People.HAIRS[o.fx === 'rainbow' ? Math.floor(t * 5) % 12 : who.tone], color = People.CLOTHES[who.color];
  const kit = o.kit ??= People.OUTFITS[who.outfit](color), K = `${who.skin}.${who.outfit}.${who.color}`, tail = o.pose === 'swim';
  const headUp = who.size === 0 ? 14 : who.size === 2 ? -10 : 0; // babies have big heads on small bodies, grownups longer legs
  c.scale(z, z);
  if (o.pose === 'sit' || o.pose === 'ride') c.translate(0, 64);
  c.translate(0, -a.up);
  if (a.sx != null) c.scale(Math.abs(a.sx) < .1 ? .1 : a.sx, 1);
  if (a.low) c.scale(1 + a.low * .4, 1 - a.low);
  if (a.lean) { c.translate(0, -90); c.rotate(a.lean); c.translate(0, 90); }
  slot(c, o, 'back', 0, -105 + headUp, 1, 0, kid);
  const hair = People.HAIR_STYLES[who.hair](tone), hk = `hair${who.hair}${tone}`;
  if (hair.b) part(c, hk + 'b', () => hair.b, sin(t * 1.4 + o.ph) * 1.5 - (o.lag || 0) * 14, headUp);
  if (tail) part(c, 'tail' + color, () => People.mermaid(color), 0, -4, sin(t * 3 + o.ph) * .1);
  else for (const s of [-1, 1]) part(c, `leg${K}`, () => People.leg(skin, kit), s * 15, -64, (s < 0 ? a.ll : -a.lr), s, a.legs);
  part(c, `body${K}`, () => kit.body, 0, tail ? 0 : (a.legs < 1 && kit.wide ? -26 : 0), 0, 1, (a.legs < 1 && kit.wide ? .8 : 1) * (1 + sin(t * 2 + o.ph) * .008));
  slot(c, o, 'neck', 0, -140 + headUp, 1, 0, kid);
  const arms = (sides = [-1, 1]) => { for (const s of sides) part(c, `arm${K}`, () => People.arm(skin, kit, color), s * 31, -131, s < 0 ? a.al : -a.ar, s); }, later = o.doing.front && o.near > .35;
  if (!later) arms();
  mark(c, o, 'hip', 0, -66);
  c.save();
  c.translate(0, -140 + headUp); c.rotate(sin(t * 1.1 + o.ph) * .02 - (o.lag || 0) * .25); c.translate(0, 140);
  part(c, `head${who.skin}`, () => People.head(skin));
  part(c, `cheek${who.skin}.${who.extra}`, () => People.cheeks(skin, who.extra));
  if (who.extra === 2 || who.extra === 3) part(c, `beard${who.extra}${tone}`, () => People.beard(who.extra, tone));
  const [gx, gy] = gaze(o, env);
  if (f.eyes) part(c, 'lid' + f.eyes, () => People.lids[f.eyes]); else part(c, 'eyes' + who.eyes, () => People.eyes(who.eyes), gx, gy);
  part(c, 'mouth' + f.mouth, () => People.mouths[f.mouth]);
  part(c, hk + 'f', () => hair.f);
  mark(c, o, 'mouth', 0, -158);
  slot(c, o, 'face', 0, -185, 1, 0, kid);
  slot(c, o, 'hat', 0, -228, 1, 0, kid);
  c.restore();
  hands(c, o, a, 1 / z, (s, g) => [s * 31 + s * sin(g) * 48, -131 + Math.cos(g) * 48], f => [f[0], f[1] + (f[1] < -105 ? headUp : 0), f[3] * 1.2], arms, kid);
}

function small(c, o, t, env, kid) {
  o.doing = doing(o, t);
  const k = o.fx === 'frog' ? 'frog' : o.k, a = limbs(o, t, env), f = face(o, t, env), info = CRITTERS[k];
  if (o.pose === 'sit' || o.pose === 'ride') c.translate(0, 12);
  c.translate(0, -a.up + (info.float ? sin(t * 2 + o.ph) * 7 - 8 : 0));
  if (a.sx != null) c.scale(Math.abs(a.sx) < .1 ? .1 : a.sx, 1);
  if (a.low) c.scale(1 + a.low * .4, 1 - a.low);
  if (a.lean) c.rotate(a.lean);
  slot(c, o, 'back', 0, -62, .8, 0, kid);
  const arms = (sides = [-1, 1]) => { if (!info.float) for (const s of sides) part(c, `cpaw${k}`, () => critter.paw(k), s * 32, -62, s < 0 ? a.al : -a.ar, s); };
  if (!info.float) {
    part(c, `cbody${k}`, () => critter.body(k), 0, 0, 0, 1, 1 + sin(t * 2.2 + o.ph) * .012);
    for (const s of [-1, 1]) part(c, `cfoot${k}`, () => critter.foot(k), s * 18, 0, s < 0 ? a.ll : -a.lr);
    slot(c, o, 'neck', 0, -72, .85, 0, kid);
    if (!(o.doing.front && o.near > .35)) arms();
  }
  mark(c, o, 'hip', 0, -40);
  c.save();
  c.translate(0, -70); c.rotate(sin(t * 1.2 + o.ph) * .035 - (o.lag || 0) * .3); c.translate(0, 70);
  part(c, `chead${k}`, () => critter.head(k));
  if (info.float) slot(c, o, 'neck', 0, -72, .85, 0, kid);
  const [gx, gy] = gaze(o, env), how = ['shut', 'glad'].includes(f.eyes) ? f.eyes : ['love', 'star'].includes(f.eyes) ? 'glad' : '';
  part(c, `ceye${k}${how}`, () => critter.eyes(k, how), how ? 0 : gx * .7, how ? 0 : gy * .7);
  const m = ['grin', 'wow', 'chew', 'bite', 'silly'].includes(f.mouth) ? 'open' : '';
  part(c, `cmouth${k}${m}`, () => critter.mouth(k, m));
  mark(c, o, 'mouth', 0, -88);
  slot(c, o, 'face', 0, info.eyeY || -109, .85, 0, kid);
  slot(c, o, 'hat', 0, k === 'frog' ? -152 : -143, .82, 0, kid);
  c.restore();
  hands(c, o, a, .95, (s, g) => [s * 32 + s * sin(g) * 28, -62 + Math.cos(g) * 28], f => [f[0] * .85, -50 + (f[1] + 95) * .58, f[3] * .85], arms, kid);
}

const step = (o, t, i, env) => o.pose === 'dangle' ? sin(t * 11 + i * 1.7) * .3 : o.gallop > 0 ? sin(t * 17 + i * 1.7) * .45 : env.party ? Math.max(0, sin(t * 7.6 + i * 1.6)) * .3 : 0;
function horse(c, o, t, env, kid) {
  const n = +o.v || 0, f = face(o, t, env), uni = o.k === 'uni', bob = env.party ? Math.abs(sin(t * 3.8)) * 16 : o.gallop > 0 ? Math.abs(sin(t * 9)) * 22 : 0;
  c.scale(HORSE, HORSE);
  if (o.pose === 'lie') c.translate(0, 60);
  c.translate(0, -bob);
  const how = f.eyes === 'shut' ? 'shut' : f.eyes ? 'glad' : '', open = ['grin', 'wow', 'chew', 'bite', 'silly'].includes(f.mouth) ? 'open' : '';
  if (uni) {
    const mane = o.fx === 'rainbow' ? People.HAIRS[Math.floor(t * 5) % 12] : o.st ? JUICE[o.st - 1] : UNICORNS[n].mane;
    part(c, 'utail' + mane, () => unicorn.tail(mane), 0, 0, sin(t * 2.4 + o.ph) * .06);
    slot(c, o, 'back', -4, -168, 1.3, 0, kid);
    [-56, 62].forEach((x, i) => part(c, `ulegb${n}`, () => unicorn.leg(n, 1), x, -104, step(o, t, i, env)));
    part(c, `ubody${n}`, () => unicorn.body(n));
    slot(c, o, 'ride', -44, -184, 1 / HORSE, 0, kid);
    [-82, 36].forEach((x, i) => part(c, `uleg${n}`, () => unicorn.leg(n), x, -104, step(o, t, i + 2, env)));
    mark(c, o, 'hip', 0, -120);
    c.save();
    c.translate(60, -170); c.rotate(sin(t * 1.3 + o.ph) * .025 + (o.chew > 0 ? sin(t * 12) * .05 : 0) + (env.party ? sin(t * 7.6) * .1 : 0)); c.translate(-60, 170);
    part(c, `uhead${n}`, () => unicorn.head(n));
    part(c, `ueye${n}${how}`, () => unicorn.eye(n, how));
    part(c, `umouth${open}`, () => unicorn.mouth(open));
    part(c, 'umane' + mane, () => unicorn.mane(mane), 0, 0, sin(t * 1.7 + o.ph) * .012);
    slot(c, o, 'neck', 98, -196, 1.5, .25, kid);
    mark(c, o, 'mouth', 160, -240);
    slot(c, o, 'hold', 164, -232, 1.5, o.show > 0 ? sin(t * 8) * .35 : 0, kid);
    slot(c, o, 'face', 122, -278, 1.2, .1, kid);
    slot(c, o, 'hat', 92, -318, 1.25, .08, kid);
    c.restore();
  } else {
    const len = 210 * (o.neck || 1), turn = .2 + sin(t * 1.2 + o.ph) * .03 + (env.party ? sin(t * 7.6) * .12 : 0) - ((o.neck || 1) - 1) * .09;
    part(c, `gtail${n}`, () => giraffe.tail(n));
    slot(c, o, 'back', -4, -262, 1.3, 0, kid);
    [-46, 66].forEach((x, i) => part(c, `glegb${n}`, () => giraffe.leg(n, 1), x, -176, step(o, t, i, env)));
    part(c, `gbody${n}`, () => giraffe.body(n));
    slot(c, o, 'ride', -36, -268, 1 / HORSE, 0, kid);
    [-70, 42].forEach((x, i) => part(c, `gleg${n}`, () => giraffe.leg(n), x, -176, step(o, t, i + 2, env)));
    mark(c, o, 'hip', 0, -200);
    c.save();
    c.translate(62, -232); c.rotate(turn);
    part(c, `gneck${n}`, () => giraffe.neck(n), 0, 0, 0, 1, len / 100);
    slot(c, o, 'neck', 0, -len * .42, 1.4, 0, kid);
    c.translate(0, -len); c.rotate(-turn * .9); c.translate(-92, 452);
    part(c, `ghead${n}`, () => giraffe.head(n));
    part(c, `geye${how}`, () => giraffe.eye(how));
    part(c, `gmouth${open}`, () => giraffe.mouth(open));
    mark(c, o, 'mouth', 156, -448);
    slot(c, o, 'hold', 160, -440, 1.5, o.show > 0 ? sin(t * 8) * .35 : 0, kid);
    slot(c, o, 'face', 110, -488, 1.15, .1, kid);
    slot(c, o, 'hat', 90, -526, 1.2, 0, kid);
    c.restore();
  }
}

// c is already at the creature's feet
export function drawBeing(c, o, t, env, kid) {
  o.spot ??= {};
  const g = o.grow;
  if (o.pose === 'lie') { c.rotate(isHorse(o) ? 0 : -Math.PI / 2); c.scale(1, 1 + sin(t * 1.6 + o.ph) * .012); }
  c.scale(g * (o.flip ? -1 : 1) * (1 + (o.sq || 0)), g * (1 - (o.sq || 0)));
  if (o.fx === 'frog') small(c, o, t, env, kid);
  else if (o.k === 'p') person(c, o, t, env, kid);
  else if (isHorse(o)) horse(c, o, t, env, kid);
  else small(c, o, t, env, kid);
}

// Where things can go on each kind of creature
export const SLOTS = o => isHorse(o) ? ['hat', 'face', 'neck', 'back', 'hold', 'ride'] : ['hat', 'face', 'neck', 'back', 'hl', 'hr'];
