// Starts Sparkle Town and keeps it running.
import { W, step, draw, resize, enter, make, release, rand, detach, after, burst, remove, place, attach } from './world.js';
import { down, move, up, carry, letGo, idle, hooks as hands } from './hands.js';
import { wake, setTune, setDancing, sound } from './sound.js';
import { save, load, furnish } from './save.js';
import { isBeing } from './actors.js';
import { THINGS } from './things.js';
import { CRITTERS } from './animals.js';
import { hooks as kit } from './kit.js';
import { friends } from './actions.js';
import { keepBusy } from './play.js';
import * as UI from './ui.js';
import castle from './places/castle.js';
import meadow from './places/meadow.js';
import sweets from './places/sweets.js';
import salon from './places/salon.js';
import lagoon from './places/lagoon.js';
import clouds from './places/clouds.js';

const PLACES = [castle, meadow, sweets, salon, lagoon, clouds]; // the order is part of the save, so only add at the end
for (const p of PLACES) for (const f of p.fixtures) Object.assign(f, { fixture: true, place: p, kids: [], z: f.z ?? f.y, s: { ...f.s } }, f.keep && { s0: JSON.stringify(f.s) });
const canvas = document.getElementById('stage'), c = canvas.getContext('2d');
const known = k => k in THINGS || k in CRITTERS || ['p', 'uni', 'gir'].includes(k);

// ---------- the loop ----------
let last = 0, dirtyFor = 0, moving = false;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.045, (now - last) / 1000 || .016);
  last = now;
  if (moving === 'load' || document.hidden) return;
  carry(dt); step(dt); keepBusy(dt); draw(c);
  if (W.flash > 0) { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(255,255,255,${W.flash})`; c.fillRect(0, 0, canvas.width, canvas.height); W.flash -= dt * 2.5; }
  UI.tick();
  present(dt);
  pace(dt);
  if (W.changed && (dirtyFor += dt) > 2.5) store();
}
// On a slow tablet, draw a little less sharply so dragging stays smooth
let slow = 0;
function pace(dt) {
  slow = Math.max(0, slow + (dt > .03 ? 1 : -1.5));
  if (slow > 70 && idle() && Math.min(W.sharp, devicePixelRatio || 1) > 1) { slow = 0; W.sharp = Math.max(1, Math.min(W.sharp, devicePixelRatio) - .35); resize(canvas); }
}
const store = () => { W.changed = false; dirtyFor = 0; if (!W.started) return; save(PLACES); };

// ---------- going places ----------
export async function travel(id) {
  const p = PLACES.find(q => q.id === id);
  if (moving || !p) return;
  if (p === W.place) return;
  moving = 'up'; letGo();
  const basket = W.place.fixtures.find(f => f.id === 'balloon'), riders = [...basket.kids];
  sound.whoosh();
  if (riders.length) await glide(0, 1, .9);
  await UI.curtain(true);
  moving = 'load';
  const target = p.fixtures.find(f => f.id === 'balloon'), waiting = target.kids.length;
  for (const o of W.all) o.drag = null;
  if (!p.seen) furnish(p, true);
  riders.forEach(o => { const i = [0, 1, 2].find(n => !target.kids.some(k => k.at.slot === n)); if (i === undefined) { detach(o); o.place = p; o.x = target.x + rand(-160, 160); o.y = target.y; o.rest = false; } else attach(o, target, i); });
  await enter(p, canvas, riders.length ? target.x : p.start);
  setTune(p.id); setDancing(!!W.party[p.id]);
  moving = 'down'; W.lift = riders.length ? 1 : 0;
  await UI.curtain(false);
  UI.say(p.id);
  await glide(W.lift, 0, 1);
  moving = false; W.lift = 0;
  UI.arrived();
  W.changed = true;
}
const glide = (a, b, seconds) => new Promise(done => { const t0 = performance.now(), run = () => { const k = Math.min(1, (performance.now() - t0) / 1000 / seconds); W.lift = a + (b - a) * (b > a ? k * k : 1 - (1 - k) ** 2); k < 1 ? requestAnimationFrame(run) : done(); }; run(); });

// One present a day. It comes after a couple of minutes of play, in a quiet moment, and lands before anyone speaks.
let played = 0;
function present(dt) {
  if (!W.started || moving) return;
  played += dt;
  if (played < 120 || !UI.calm(6)) return;
  const today = new Date().toLocaleDateString('en-CA');
  if (W.gift === today) { played = 0; return; }
  W.gift = today; W.changed = true;
  const o = make('gift', String(Math.floor(rand(0, 6))), W.cam + W.viewW / 2, 40); release(o, 0, 0); sound.sparkle(); burst('star', o.x, 90, 14);
  after(1.8, () => { if (!o.gone && UI.calm(1)) UI.say('gift'); });
}
function tidy() {
  const p = W.place;
  letGo();
  for (const o of W.all.filter(o => !isBeing(o) && place(o) === p && !wornBy(o))) if (!o.gone) { for (const k of [...o.kids]) if (isBeing(k)) release(k); remove(o); }
  for (const f of p.fixtures) if (f.s0) f.s = JSON.parse(f.s0);
  furnish(p, false);
  sound.magic(); burst('star', W.cam + W.viewW / 2, 500, 40, { v: 900 });
}
const wornBy = o => { while (o.at) { o = o.at.to; if (!o.fixture && isBeing(o)) return true; } return false; };

// ---------- start ----------
UI.setup({ PLACES, travel, tidy, store, canvas });
kit.travel = UI.openMap;
kit.makeover = UI.openMaker;
kit.dance = on => setDancing(on);
hands.overBag = UI.overBag; hands.stow = UI.stow; hands.busy = () => !!moving || UI.isOpen();
canvas.addEventListener('pointerdown', e => { wake(); canvas.setPointerCapture?.(e.pointerId); down(e); });
addEventListener('pointermove', move);
addEventListener('pointerup', e => up(e));
addEventListener('pointercancel', e => up(e, true));
canvas.addEventListener('wheel', e => { e.preventDefault(); W.cam = Math.max(0, Math.min(W.place.w - W.viewW, W.cam + (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY))); }, { passive: false });
canvas.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { if (UI.isOpen()) return; if (e.key === 'ArrowLeft') W.camV = -1100; if (e.key === 'ArrowRight') W.camV = 1100; });
addEventListener('resize', () => resize(canvas));
addEventListener('pagehide', store);
document.addEventListener('visibilitychange', () => { if (document.hidden) { letGo(); store(); } });

(async () => {
  resize(canvas);
  const saved = await GameProgress.load('freya', 'world').catch(() => null);
  W.music = true;
  let ok = false;
  try { ok = load(saved, PLACES, known); } catch (e) { console.error(e); W.all.length = 0; for (const p of PLACES) for (const f of p.fixtures) f.kids = []; }
  // Friends from places not visited yet are waiting there, so they show on the map
  for (const p of PLACES) if (!p.seen) furnish(p, true);
  const first = ok && PLACES.find(p => p.id === saved.at) || castle;
  await enter(first, canvas);
  setTune(first.id);
  W.changed = false;
  requestAnimationFrame(frame);
  UI.title();
  if (location.hostname === 'localhost') window.town = { W, make, release, travel, PLACES, store, friends, hurry: () => { played = 118; } };
})();
