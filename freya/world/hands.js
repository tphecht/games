// Fingers and the mouse: tapping, dragging, and working out what a dropped thing should do.
// Several fingers can each hold something at the same time.
import { W, attach, release, changed, clamp, kid, info, place, where, height, toWorld, pictureOf, burst, feel, hidden, setDown } from './world.js';
import { isBeing, isHorse, isPerson, isSmall, tall, SLOTS } from './actors.js';
import { bite, poke, use, dress, voice, friends } from './actions.js';
import { THINGS } from './things.js';
import { sound } from './sound.js';
import { sprite } from './gfx.js';

const touches = new Map();
export const hooks = { overBag: () => false, stow: () => {}, busy: () => false };

// ---------- what is under the finger ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const toLine = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], k = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p[0] - a[0] - dx * k, p[1] - a[1] - dy * k); };
const local = (m, [x, y]) => { const d = m.a * m.d - m.b * m.c || 1, u = x - m.e, v = y - m.f; return [(m.d * u - m.c * v) / d, (m.a * v - m.b * u) / d]; };
// 0 when p is right on it, more the further away
function away(o, p) {
  if (isBeing(o)) {
    const { mouth, hip } = o.spot;
    if (!mouth) return 999;
    const g = o.grow * W.scale, size = o.k === 'p' ? [.72, 1, 1.12][o.who.size] : 1;
    const r = isHorse(o) ? 62 * g : 50 * size * g;
    return Math.max(0, Math.min(dist(p, mouth) - r, toLine(p, mouth, hip) - r, dist(p, hip) - r * (isHorse(o) ? 1.1 : 1.15), dist(p, [hip[0], hip[1] + 40 * g]) - r * .8)) / W.scale;
  }
  const s = pictureOf(o), [x, y] = local(o.m, p);
  return Math.max(0, s.x + 5 - x, x - (s.x + s.w - 5), s.y + 5 - y, y - (s.y + s.h - 5));
}
// Is there any paint of the fixture at x, y?
function solid(f, x, y) {
  const key = f.key ? f.key(f.s) : '';
  return [['', f.look], ['/front', f.front]].some(([part, art]) => {
    if (!art) return false;
    const s = sprite(`${f.place.id}/${f.id}${part}:${key}`, () => art(f.s) || '<g/>'), k = s.c ? s.c.width / s.w : 0;
    return k && x > s.x && y > s.y && x < s.x + s.w && y < s.y + s.h && s.c.getContext('2d').getImageData((x - s.x) * k, (y - s.y) * k, 1, 1).data[3] > 20;
  }) || !!f.paint && !f.look;
}
function hit(p) {
  let near = null, best = 24, behind = null;
  for (let i = W.hits.length - 1; i >= 0; i--) {
    const h = W.hits[i];
    if (h.gone) continue;
    if (h.fixture) {
      const [x, y] = local(h.m, p), [a, b, w, q] = h.hit;
      if (x < a || x > a + w || y < b || y > b + q) continue;
      if (solid(h, x, y)) return near && best < 14 && near.at?.to !== h ? near : behind || h; // a near miss on a passenger is a tap on the balloon
      behind ??= h; // only its empty part: something further back may be what is meant
      continue;
    }
    const d = away(h, p);
    // Wings and capes sit behind their owner
    if (d === 0) return h.at?.slot === 'back' && away(h.at.to, p) === 0 ? h.at.to : h;
    if (d < best) { best = d; near = h; }
  }
  return near && best < 14 ? near : behind || near;
}

// ---------- finger down, move, up ----------
const device = e => [e.clientX * W.dpr, e.clientY * W.dpr];
export function down(e) {
  if (hooks.busy()) return;
  const p = device(e), h = hit(p);
  touches.set(e.pointerId, { p, from: p, t: W.t, o: h && !h.fixture ? h : null, f: h?.fixture ? h : null, vx: 0, vy: 0 });
  W.camV = 0;
}
export function hold(e, o) { // a friend or thing pulled out of the tray
  const p = device(e), q = { p, from: p, t: W.t, o, vx: 0, vy: 0 };
  touches.set(e.pointerId, q);
  [o.x, o.y] = toWorld(p); o.y += height(o) / 2;
  lift(q);
}
export function move(e) {
  const q = touches.get(e.pointerId);
  if (!q) return;
  const p = device(e), dx = p[0] - q.p[0];
  if (!q.moved && dist(p, q.from) > 8 * W.dpr) { q.moved = true; if (q.o && !q.held) lift(q); }
  if (q.moved && !q.o) {
    if (q.f?.slide) q.f.slide(q.f, ...local(q.f.m, p));
    else { W.cam = clampCam(W.cam - dx / W.scale); const now = performance.now(); q.pan = (-dx / W.scale) / Math.max(.004, (now - (q.when || now - 16)) / 1000) * .5 + (q.pan || 0) * .5; q.when = now; }
  }
  q.p = p;
}
const clampCam = v => clamp(v, 0, Math.max(0, W.place.w - W.viewW));
export function up(e, cancelled) {
  const q = touches.get(e.pointerId);
  if (!q) return;
  touches.delete(e.pointerId);
  if (q.held) return drop(q);
  if (q.pull) { q.o.pull = false; sound.boing(.5); feel(q.o, 'laugh'); return; }
  if (cancelled) return;
  if (q.o && !q.moved) { if (isBeing(q.o)) poke(q.o); else use(q.o); return; }
  if (q.f && !q.moved) { const [x, y] = local(q.f.m, q.p); if (q.f.tap) q.f.tap(q.f, x, y); changed(); return; }
  if (!q.o && q.pan && performance.now() - q.when < 60) W.camV = clamp(q.pan, -3500, 3500);
}
export const idle = () => !touches.size;
export const letGo = () => { for (const [id, q] of touches) { if (q.held) { q.o.drag = null; release(q.o); } if (q.pull) q.o.pull = false; touches.delete(id); } W.focus = W.glow = null; };

function lift(q) {
  const o = q.o;
  if (o.gone) { q.o = null; return; }
  if (o.k === 'gir' && o.rest && !o.at && !o.fx && dist(q.p, o.spot.mouth) < 75 * W.scale * o.grow) { q.pull = true; o.pull = true; sound.lift(); return; }
  release(o);
  o.drag = q; o.flip2 = 0; o.wantsFood = false; o.hops = 0;
  q.held = true;
  const [x, y] = toWorld(q.p);
  q.off = [o.x - x, o.y - y];
  if (isBeing(o)) { feel(o, 'happy', .5); if (Math.random() < .4) voice(o); }
  sound.lift();
}

// Every frame, for each finger
export function carry(dt) {
  W.focus = W.glow = null;
  if (!touches.size) { if (Math.abs(W.camV) > 5) { W.cam = clampCam(W.cam + W.camV * dt); W.camV *= Math.max(0, 1 - dt * 4); } for (const b of friends()) b.wantsFood = false; return; }
  for (const b of friends()) b.wantsFood = false;
  for (const q of touches.values()) {
    if (q.o?.gone) { q.o = null; q.held = q.pull = false; }
    if (q.o && !q.held && !q.pull && W.t - q.t > .22) { q.moved = true; lift(q); }
    if (q.pull) { stretch(q); continue; }
    if (!q.held) continue;
    const o = q.o, edge = 60 * W.dpr, wide = W.viewW * W.scale;
    if (q.p[0] < edge) W.cam = clampCam(W.cam - 700 * dt); else if (q.p[0] > wide - edge) W.cam = clampCam(W.cam + 700 * dt);
    const [px, py] = toWorld(q.p), h = height(o), to = isBeing(o) ? h * .62 : info(o).floaty ? 0 : h * .5;
    q.off[0] *= Math.max(0, 1 - dt * 14); q.off[1] += (to - q.off[1]) * Math.min(1, dt * 14);
    const nx = px + q.off[0], ny = py + q.off[1], k = Math.min(1, dt * 12);
    q.vx += ((nx - o.x) / dt - q.vx) * k; q.vy += ((ny - o.y) / dt - q.vy) * k;
    if (isHorse(o) && Math.abs(q.vx) > 260) o.flip = q.vx < 0;
    o.x = nx; o.y = ny;
    o.lag = clamp((o.lag || 0) + (clamp(q.vx / 900, -.7, .7) - (o.lag || 0)) * Math.min(1, dt * 9), -.7, .7);
    if (o.k === 'wand' && Math.abs(q.vx) + Math.abs(q.vy) > 500 && Math.random() < .5) burst('star', o.x, o.y - 60, 1);
    W.focus = q.p;
    if (hooks.overBag(q.p)) { q.target = null; continue; }
    const t = q.target = aim(o);
    if (info(o).food && !info(o).potion) for (const b of friends()) if (b.spot.mouth && dist(b.spot.mouth, q.p) < 150 * W.scale) b.wantsFood = true;
    if (t?.eat) { q.fed = (q.fed || 0) + dt; if (q.fed > .28) { bite(t.who, o); q.fed = -.45; } } else q.fed = 0;
    if (t?.at && !t.eat) W.glow = [...t.at, t.r || 42];
  }
}
function stretch(q) {
  const o = q.o, S = W.scale * o.grow * .62, up = (o.spot.hip[1] - q.p[1]) / S - 40, side = Math.abs(q.p[0] - o.spot.mouth[0]) / W.scale;
  if (up > 610 || side > 230) { q.pull = false; o.pull = false; lift(q); if (q.held) sound.boing(.6); return; }
  o.neck = clamp((up - 40) / 210, .6, 2.5); o.neckV = 0;
  W.focus = q.p;
  const m = o.spot.mouth, food = W.all.find(f => info(f).food && place(f) === W.place && f.m && !hidden(f) && dist([f.m.e, f.m.f - 20 * W.scale], m) < 62 * W.scale);
  if (food) bite(o, food);
  else if (!(o.chew > 0)) for (const f of W.place.fixtures) if (f.graze && dist(toDevice(f), m) < 130 * W.scale) { o.chew = .9; sound.munch(); f.graze(f, o); }
}
const toDevice = f => [f.m.e, f.m.f];

// ---------- where would it go if dropped now? ----------
function aim(o) {
  const being = isBeing(o), d = info(o), P = o.place, S = W.scale, h = height(o), mid = [o.x, o.y - h / 2], screen = ([x, y]) => [(x - W.cam) * S, y * S + W.top];
  const m = screen(mid), base = screen([o.x, o.y]), out = [];
  const add = (score, t) => out.push({ score, ...t });
  for (const b of friends()) {
    if (b === o || !b.spot.mouth || b.at?.to === o) continue;
    const s = b.spot, near = (name, p = m) => s[name] ? dist(s[name], p) / S : 999, onBody = toLine(m, s.mouth, s.hip) / S, at = n => toWorld(s[n]);
    if (being) {
      if (isHorse(b) && !isHorse(o) && b.kids.filter(k => k.at.slot === 'ride').length < 2) { const hip = [m[0], m[1] + tall(o) * .2 * S], q = Math.min(near('ride', hip), near('ride', m)); if (q < 105) add(q * .7, { at: at('ride'), r: 60, go: () => mount(o, b) }); }
      if (isSmall(o) && isPerson(b) && !isSmall(b) && b.fx !== 'frog') { for (const n of ['hl', 'hr']) if (!kid(b, n) && near(n) < 60) add(near(n), { at: at(n), go: () => attach(o, b, n) }); if (o.k !== 'p' && !kid(b, 'hat') && near('hat') < 55) add(near('hat') - 5, { at: at('hat'), go: () => attach(o, b, 'hat') }); }
      continue;
    }
    if (d.food) { const q = Math.min(near('mouth'), near('mouth', [m[0], m[1] - h * .3 * S])); if (q < 62) add(q - 60, { eat: true, who: b }); }
    if (d.wear === 'body') { if (isPerson(b) && onBody < 75) add(onBody, { at: at('hip'), r: 80, go: () => { dress(b, o); release(o, 260, -420); } }); continue; }
    if (d.wear) {
      const q = d.wear === 'hat' ? Math.min(near('hat'), near('hat', base)) : d.wear === 'back' ? Math.min(onBody, near('back')) : near(d.wear);
      if (q < (d.wear === 'back' ? 85 : 78)) add(q - 25, { at: at(d.wear), r: 55, go: () => { const was = kid(b, d.wear); if (was) release(was, 240, -500); attach(o, b, d.wear); sound.sparkle(); feel(b, 'star', 1.2); burst('star', ...at(d.wear), 5); } });
    }
    if (d.big) continue;
    if (isHorse(b)) { if (near('mouth') < 60 && !d.food) add(near('mouth'), { at: at('mouth'), go: () => swap(o, b, 'hold') }); continue; }
    for (const n of ['hl', 'hr']) if (near(n) < 62) add(near(n) + (kid(b, n) ? 30 : 0), { at: at(n), go: () => swap(o, b, n) });
    if (onBody < 40) { const n = !kid(b, 'hr') ? 'hr' : !kid(b, 'hl') ? 'hl' : 'hr'; add(onBody + 25, { at: at(n), go: () => swap(o, b, n) }); }
  }
  for (const f of P.fixtures) {
    if (f.gone) continue;
    const lx = mid[0] - f.x, ly = mid[1] - f.y;
    if (f.take && f.takes(o, f)) { const [x, y, w, q] = f.take; if (lx > x && lx < x + w && ly > y && ly < y + q) add(20, { at: [f.x + x + w / 2, f.y + y + q / 2], r: Math.min(70, w / 2), go: () => f.put(f, o) }); }
    if (being && f.seats && !(f.shut && f.shut(f))) f.seats.forEach((s, i) => {
      if (s.item || f.kids.some(k => k.at.slot === i) || (isHorse(o) && !s.horse) || (s.small && !isSmall(o))) return;
      const [ox, oy] = f.offset ? f.offset(f) : [0, 0], [px, py] = s.move ? s.move(f, W.t) : [s.x, s.y], sx = px + ox, sy = py + oy, lie = s.pose === 'lie', q = Math.hypot(lx - sx + (lie ? tall(o) * .5 : 0), ly - sy + (lie ? 25 : s.pose === 'stand' ? h / 2 : 0));
      if (q < (s.reach || 105)) add(q * .8, { at: [f.x + sx - (lie ? tall(o) * .5 : 0), f.y + sy], r: 60, go: () => { attach(o, f, i); o.flip = false; sound.puff(); feel(o, 'happy', 1); f.sat?.(f, o, i); } });
    });
  }
  for (const t of W.all) {
    if (t === o || isBeing(t) || t.drag || !t.m || place(t) !== P || hidden(t) || inside(t, o)) continue;
    const q = info(t), [x, y] = local(t.m, m), [bx, by] = local(t.m, base);
    if (being && q.seat && !kid(t, 'seat') && !isHorse(o)) { const g = Math.hypot(x - q.seat[0], y - q.seat[1] + (q.stand ? h * .4 : 10)); if (g < 90) add(g, { at: toWorld([t.m.e, t.m.f + q.seat[1] * S]), r: 55, go: () => { attach(o, t, 'seat'); sound.puff(); feel(o, 'happy', 1); if (q.roll || q.fly) use(t); } }); }
    if (!being && q.top && !d.big && !(d.flat && q.flat && o.k === 'tray') && Math.abs(bx) < q.top[0] + 6 && by > q.top[1] - 45 && by < q.top[1] + 26 && t.kids.length < 7) add(45 + Math.abs(by - q.top[1]) * .2, { go: () => { attach(o, t, 'top', clamp(bx, -q.top[0], q.top[0])); sound[d.says === 'clink' ? 'clink' : 'tick'](); } });
  }
  return out.sort((a, b) => a.score - b.score)[0];
}
const inside = (t, o) => { while (t.at) { t = t.at.to; if (t === o) return true; } return false; };
const swap = (o, b, n) => { const was = kid(b, n); if (was) release(was, 200, -300); attach(o, b, n); sound.tap(); feel(b, 'happy', 1); };
const mount = (o, b) => { attach(o, b, 'ride'); sound.puff(); feel(o, 'laugh'); feel(b, 'happy'); };

function drop(q) {
  const o = q.o;
  o.drag = null; W.glow = null;
  if (o.gone) return;
  if (hooks.overBag(q.p)) return hooks.stow(o);
  const t = aim(o);
  if (t?.eat) { if (bite(t.who, o) && o.gone) return; const n = ['hr', 'hl', 'hold'].find(s => SLOTS(t.who).includes(s) && !kid(t.who, s)); if (n && !info(o).big) { attach(o, t.who, n); return; } }
  else if (t) { t.go(); changed(); return; }
  release(o, clamp(q.vx * .6, -1000, 1000), clamp(q.vy * .5, -1000, 600));
  if (Math.abs(o.vx) < 120) o.vx = 0;
  if (o.vy > -150) setDown(o);
}
