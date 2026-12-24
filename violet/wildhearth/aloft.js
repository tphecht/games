// Everything on the screen while somebody flies by hand: where to, the reins, the buttons, and what was brought home.
import { $, el, pic, btn, card, toast } from './ui.js';
import * as Sound from './sound.js';
import { Sky } from './sky.js';
import { COURSES, SIGHTS, FEATHERS, BOWLS, FLIGHT_TEXTS } from './flights.js';
import { BEASTS } from './beasts-data.js';

let G = null, sky = null, H = null, keys = new Set(), finger = null, who = null;
const bits = n => { let c = 0; for (; n; n >>= 1) c += n & 1; return c; }, clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const book = () => G.S.flags.sky ||= { f: 0, s: 0, b: [] };
export const Aloft = {
  setup(g) { G = g; }, get on() { return !!H; }, get sky() { return sky; },

  // Where shall we fly?
  choose(a, b) {
    const S = G.S, log = book(), lent = !b.id, go = c => { top.close(); this.fly(a, b, c); };
    const top = card(lent ? 'Borrow the griffin' : `Fly with ${b.name}`, () => [lent && el('p', { say: true }, FLIGHT_TEXTS.borrow), el('div.cards3.sky', el('button.pickcard.free', { onclick: () => go(null) }, pic('compass'), el('b', { say: true }, 'Fly free'), el('small', { say: true }, FLIGHT_TEXTS.free), el('span.tally', pic('feather'), `${bits(log.f)} of ${FEATHERS.length}`, pic('map'), `${bits(log.s)} of ${SIGHTS.length}`)),
      ...COURSES.map((c, i) => { const r = log.b[i]; return el('button.pickcard', { onclick: () => go(c) }, pic(c.icon), el('b', { say: true }, c.name), el('small', { say: true }, c.about), el('span.tally', Array.from({ length: 3 }, (_, k) => pic('wing', k < c.hard ? '' : 'gone'))), r && el('span.tally', pic('trophy'), `${r[0]} of ${c.n} rings, ${clock(r[1])}`)); })),
      el('p.hint', matchMedia('(pointer: coarse)').matches ? 'Put a finger on the screen and pull it to where you want to fly.' : 'Move the mouse to where you want to fly, or use the arrow keys. Space makes you faster.')], { cls: 'wide' });
  },
  fly(a, b, course) {
    who = { a, b, course }; sky ||= new Sky(G.W); if (G.trip) G.watch(null); G.menuOff(); document.body.classList.add('flying'); G.W.canvas.style.touchAction = 'none'; sky.start(G.S, a, b, course); keys.clear(); finger = null; Sound.play('wings');
    const hold = (n, icon, text) => { const e = el('button.sky-b', { 'aria-label': text }, pic(icon), el('span', text)); const set = v => ev => { ev.preventDefault(); sky.on[n] = v; e.classList.toggle('on', v); }; e.onpointerdown = ev => { try { e.setPointerCapture(ev.pointerId); } catch { /* a made-up tap */ } set(true)(ev); }; e.onpointerup = e.onpointercancel = set(false); return e; }, tap = (icon, text, fn) => { const e = el('button.sky-b', { 'aria-label': text }, pic(icon), el('span', text)); e.onpointerdown = ev => { ev.preventDefault(); fn(); }; return e; };
    H?.box.remove(); H = { box: el('div#aloft') }; H.box.id = 'aloft'; H.box.append(H.bar = el('div.skybar'), H.arrow = el('div.skyarrow', { hidden: true }, pic('up'), el('b')), H.big = el('div.skybig'), H.stick = el('div.skystick', { hidden: true }, el('i')), el('div.skykeys', tap('turn', 'Roll', roll), tap(BEASTS[b.kind].dragon ? 'fire' : 'magic', BEASTS[b.kind].dragon ? 'Breath' : 'Glow', breathe), hold('fast', 'wing', 'Faster')));
    document.body.append(H.box); bar(); say(course ? FLIGHT_TEXTS.rings : FLIGHT_TEXTS.free); if (course) big('3'); this.count = course ? 3 : 0;
    sky.onRing = (hit, n, k) => { Sound.play(hit ? 'ring' : 'no'); if (hit) big(k === sky.rings.length ? 'Home!' : String(n)); bar(); }; sky.onLamp = () => { Sound.play('pop'); bar(); }; sky.onBowl = n => { Sound.play('magic'); big(`${n} of ${BOWLS.length}`); if (n === BOWLS.length) say('All the fire bowls are burning. Everybody in the valley looks up at you.'); bar(); };
    sky.onFeather = () => { Sound.play('level'); const n = bits(log().f | sky.got.feathers.reduce((x, i) => x | 1 << i, 0)); big('A lost feather!'); say(n >= FEATHERS.length ? 'That was the last lost feather. The wind owes you a favor now.' : 'One of the feathers that the wind has lost. It is still warm.'); bar(); }; sky.onSight = i => { Sound.play('good'); big(SIGHTS[i].name); say(SIGHTS[i].text); bar(); }; sky.onEdge = () => say('The wind gets rough out here. Your friend turns back toward home by itself.'); sky.onDone = () => { Sound.play('level'); setTimeout(() => this.on && this.land(), 1700); };
  },
  // Back to the ground, with whatever was found
  land() {
    if (!H) return; const { a, b, course } = who, S = G.S, g = sky.got, l = log(), all = !!course && g.rings === course.n, i = COURSES.indexOf(course), old = l.b[i], done = course && sky.over, better = done && (!old || g.rings > old[0] || (g.rings === old[0] && sky.time < old[1] - .05));
    const f0 = bits(l.f), rows = []; let coins = g.lamps * 2 + g.bowls * 10 + (g.bowls === BOWLS.length ? 40 : 0) + g.feathers.length * 15 + g.sights.length * 15 + (done ? g.rings * 3 + (all ? 25 : 0) + (better && old ? 15 : 0) : 0); for (const k of g.feathers) l.f |= 1 << k; for (const k of g.sights) l.s |= 1 << k; const whole = f0 < FEATHERS.length && bits(l.f) === FEATHERS.length; if (whole) coins += 300; if (better) l.b[i] = [g.rings, Math.round(sky.time * 10) / 10]; for (let k = 0; k < COURSES.length; k++) l.b[k] ??= 0;
    if (done) rows.push(['wing', `${g.rings} of ${course.n} rings`, clock(sky.time)]); if (better && old) rows.push(['trophy', 'Better than ever before!', '']); if (g.sights.length) rows.push(['map', 'New places seen', g.sights.length]); if (g.feathers.length) rows.push(['feather', 'Lost feathers', g.feathers.length]); if (g.bowls) rows.push(['fire', 'Fire bowls lit', g.bowls]); if (g.lamps) rows.push(['lantern', 'Sky lanterns popped', g.lamps]);
    const long = sky.far > 120; if (long) { S.give(a, 'fun', 60); S.learn(a, 'brave', 14 + g.rings); S.feel(a, 'flew'); if (b.id) { S.give(b, 'fun', 60); S.give(b, 'rest', -10); S.feel(b, 'flew'); S.like(a, b, 8); } S.count('soared'); S.count('flights'); if (g.rings) S.count('hoops', g.rings); if (all) S.count('perfect'); if (g.feathers.length) S.count('feathers', g.feathers.length); if (g.sights.length) S.count('sights', g.sights.length); if (g.bowls === BOWLS.length) S.count('allbowls'); } if (coins) S.earn(coins);
    this.close(); G.save(); Sound.play('land'); if (!long && !coins) return;
    const c = card(all ? 'A perfect flight!' : done ? 'What a flight!' : 'Back on the ground', close => [el('div.flown', G.face(a), b.id && G.face(b)), rows.length ? el('div.results', rows.map(([n, t, v]) => el('div', pic(n), el('span', t), el('b', String(v))))) : el('p', { say: true }, 'Your legs are still shaking a little, in a good way.'), whole && el('p.tale', { say: true }, 'You have found every feather that the wind has lost. To thank you, the wind blows a whole bag of gold in through the window.'), coins ? el('p.earned', pic('coin'), el('b', `+${coins}`)) : null, el('div.row', el('button.go', { onclick: () => { close(); again(); } }, course && done ? 'Once more' : 'Fly again'), el('button.go.quiet', { onclick: () => close() }, 'Back to the house'))], { cls: 'small', read: whole });
    const again = () => { if (b.id && b.needs.rest < 12) return toast(`${b.name} is too tired to fly again.`, 'sleep'); course && done ? this.fly(a, b, course) : this.choose(a, b); }; return c;
  },
  close() { sky.stop(); H?.box.remove(); H = null; document.body.classList.remove('flying'); G.W.canvas.style.touchAction = ''; G.W.view.dist = Math.min(34, G.W.want.dist * 1.6); },
  step(dt) {
    let x = (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('a') ? 1 : 0), y = (keys.has('arrowup') || keys.has('w') ? 1 : 0) - (keys.has('arrowdown') || keys.has('s') ? 1 : 0); if (!x && !y && finger) { x = finger.x; y = finger.y; } sky.stick.x = x; sky.stick.y = y; if (keys.has(' ')) sky.on.fast = true;
    if (this.count > 0) { const n = Math.ceil(this.count); this.count -= dt; const m = Math.ceil(this.count); sky.begun = Math.max(sky.begun, .01); if (m < n) big(m > 0 ? String(m) : 'Fly!'); if (m < n) Sound.play(m > 0 ? 'tap' : 'whistle'); }
    sky.update(dt); H.tick = (H.tick || 0) - dt; if (H.tick <= 0) { H.tick = .25; if (who.course) bar(); if (Math.random() < .12 + sky.boost * .3) Sound.play('wings', .35); }
    const a = who.course && sky.arrow(); H.arrow.hidden = !a || a[2]; if (a && !a[2]) { const k = Math.atan2(a[0], a[1]), r = Math.min(innerWidth, innerHeight) * .3; H.arrow.style.transform = `translate(${(sin(k) * r).toFixed(0)}px,${(-cos(k) * r).toFixed(0)}px)`; H.arrow.firstChild.style.transform = `rotate(${k.toFixed(2)}rad)`; H.arrow.lastChild.textContent = ''; }
  },
  // Fingers and mouse: the farther from the middle, the harder it turns
  down(x, y, kind) { if (kind === 'mouse') return this.move(x, y, kind, true); finger = { x: 0, y: 0, x0: x, y0: y, held: true }; H.stick.hidden = false; H.stick.style.transform = `translate(${x}px,${y}px)`; H.stick.firstChild.style.transform = ''; },
  move(x, y, kind) { const c = v => Math.sign(v) * Math.min(1, Math.max(0, Math.abs(v) - .06) * 1.1); if (kind === 'mouse') { finger = { x: c((x / innerWidth - .5) * 2.3), y: c((.5 - y / innerHeight) * 2.3) }; return; } if (!finger?.held) return; const dx = x - finger.x0, dy = y - finger.y0, l = Math.hypot(dx, dy) || 1, k = Math.min(1, 62 / l); finger.x = c(dx * k / 58); finger.y = c(-dy * k / 58); H.stick.firstChild.style.transform = `translate(${dx * k}px,${dy * k}px)`; },
  up(kind) { if (kind === 'mouse') return; finger = null; H.stick.hidden = true; }, away() { if (!finger?.held) finger = null; },
  key(k, down) { if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd', ' '].includes(k)) { if (down) keys.add(k); else { keys.delete(k); if (k === ' ') sky.on.fast = false; } return true; } if (!down) return false; if (k === 'r') roll(); else if (k === 'f' || k === 'e') breathe(); else if (k === 'escape' || k === 'l') this.land(); else return false; return true; },
};
const log = book, sin = Math.sin, cos = Math.cos;
const roll = () => { if (sky.tilt()) Sound.play('throw'); }, breathe = () => { if (sky.breathe()) Sound.play(BEASTS[who.b.kind].dragon ? 'breath' : 'magic'); };
function say(text) { const old = H.box.querySelector('.skysay'); old?.remove(); const e = el('div.skysay', pic('book'), el('span', text)); H.box.append(e); window.Reader?.say(text); setTimeout(() => e.remove(), 6500); }
let bigAt = 0; function big(text) { H.big.textContent = text; H.big.classList.remove('pop'); void H.big.offsetWidth; H.big.classList.add('pop'); clearTimeout(bigAt); }
function bar() {
  const g = sky.got, l = log(), c = who.course, chip = (n, t, name) => el('span', { title: name }, pic(n), el('b', t)); H.bar.replaceChildren(c ? chip(c.icon, `${g.rings} of ${c.n}`, 'Rings') : chip('feather', `${bits(l.f | g.feathers.reduce((x, i) => x | 1 << i, 0))} of ${FEATHERS.length}`, 'Lost feathers'), c ? chip('time', clock(sky.time), 'Time') : chip('map', `${bits(l.s | g.sights.reduce((x, i) => x | 1 << i, 0))} of ${SIGHTS.length}`, 'Places seen'), c ? '' : chip('fire', `${g.bowls} of ${BOWLS.length}`, 'Fire bowls'), g.lamps ? chip('coin', String(g.lamps * 2), 'Coins') : '', el('button.btn2', { onclick: () => Aloft.land(), 'aria-label': 'Land' }, pic('home'), el('span', 'Land')));
}
