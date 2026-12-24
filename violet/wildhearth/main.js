// Runs the house: starting and saving, the clock, taps, and what goes where on the screen.
import { Sim, NEEDS, NEED_NAMES, SKILLS, TRICKS, MANNERS, LOT, PP, PB, SELF, PETP, PETB, PSELF } from './sim.js';
import { ACTS, GIFTS } from './acts.js';
import { HOUSES, unpack } from './story.js';
import { BEASTS } from './beasts-data.js';
import { NAMES, PET_NAMES, TRAITS } from './people-data.js';
import { WISHES, TIPS } from './tales.js';
import { REALMS } from './realms.js';
import { STRONG } from './journeys.js';
import { Realm } from './realm.js';
import { World } from './world.js';
import * as Sound from './sound.js';
import { $, el, pic, btn, bar, tone, card, Cards, ask, toast, icon, voiceBtn } from './ui.js';
import * as Panels from './panels.js';
import { Build } from './build.js';
import { Aloft } from './aloft.js';
import { Photos } from './photos.js';

const SAVE = ['violet', 'wildhearth'], SPEEDS = [0, 1, 3, 8], PACE = 1.5; // minutes of the day in one second
export const G = { S: null, W: null, speed: 1, sel: null, tab: 0, play: false };
const world = G.W = new World($('view')), realm = G.R = new Realm(world); G.trip = null; // the journey that is on the screen, if any
 let hudAt = 0, saveAt = 20, over = false;

// ---------- Pictures of housemates, kept until they change ----------
const faces = new Map();
export function face(a, size = 128) {
  const k = a.type === 'p' ? JSON.stringify(a.look) : `${a.kind}${a.coat}${Math.round(a.g * 6)}`; let f = faces.get(k); if (!f) { f = world.picture(a.type === 'p' ? { look: a.look } : { kind: a.kind, coat: a.coat, g: a.g }, size, a.type === 'p' ? '#7f9a8c' : '#8a7f66'); faces.set(k, f); }
  const c = document.createElement('canvas'); c.width = c.height = f.width; const copy = () => c.getContext('2d').drawImage(f, 0, 0); if (world.jobs.some(j => j.c === f)) { const j = world.jobs.find(j => j.c === f), old = j.done; j.done = () => { old?.(); copy(); }; } else copy(); return c;
}

// ---------- Saving ----------
G.save = () => { if (G.play && G.S.people.length) { saveAt = 25; GameProgress.save(...SAVE, G.S.pack()); } };
addEventListener('pagehide', G.save); document.addEventListener('visibilitychange', () => { if (document.hidden) { G.save(); Sound.quiet(); } });

function use(S) {
  G.S = S; const h = S.hooks;
  h.toast = (t, i, who) => toast(t, i, who && (() => { if (S.all.includes(who)) lookAt(who); }));
  h.fx = (k, at, o) => world.fx(k, at, o); h.sound = (n, at) => heard(n, at);
  h.change = what => { if (['items', 'crop', 'day', 'land'].includes(what)) sync = true; if (what === 'who') { if (G.sel && !S.household.includes(G.sel)) select(S.people[0]); strip(); } if (what === 'coins') coins(); if (what === 'weather' || what === 'day') hudAt = 0; };
  h.goal = null; h.popup = (e, done) => wait(() => Panels.story(e, done), e.kind === 'journey' && G.trip === e.trip ? 1.6 : 0); h.panel = (kind, who) => wait(() => kind === 'soar' ? Aloft.choose(who.a, who.b) : Panels.special(kind, who));
  const change = h.change; h.change = (w, x) => { change(w); if (w === 'trips') { if (G.trip && !S.trips.includes(G.trip)) watch(null); trail(); strip(); panel(true); hudAt = 0; } if (w === 'diary') { if (G.trip === x) diary(x.line); } if (w === 'lands') { const i = REALMS.indexOf(x) + 1; if (REALMS[i]) toast(`A new land opens behind the Moongate: ${REALMS[i].name}.`, REALMS[i].icon); toast('There is something new in the shop.', 'shop'); } if (w === 'goals') { Sound.play('level'); toast(`Done: ${x.name}. You get ${x.coins} coins!`, 'trophy', Panels.goals); hudAt = 0; } };
  world.show(S);
}
let sync = false; const waiting = []; const wait = (fn, later = 0) => waiting.push([fn, later]);
const heard = (n, at) => { let v = 1; if (at) { const x = at.x + (at.k ? .5 : 0), z = at.z; v = Math.max(0, 1 - Math.hypot(x - world.view.x, z - world.view.z) / 15) * Math.min(1, 14 / world.view.dist) * .9; } Sound.play(n, v); };

// ---------- Who you are playing ----------
export function select(a, move = false) { if (G.sel) G.sel.chosen = false; G.sel = a || null; world.chosen = a?.id; if (world.follow) world.follow = a?.id; if (a) { a.chosen = true; a.told = G.S.t; if (move) lookAt(a); } menuOff(); strip(); panel(true); }
export function lookAt(a, close) { if (a.away) return watch(a.away.trip); watch(null); world.want.x = a.x; world.want.z = a.z; if (close || world.want.dist > 15) world.want.dist = close ? 7.5 : 13; }
G.select = select; G.lookAt = lookAt; G.face = face;

// ---------- Top bar, faces, and the one you are playing ----------
const E = {};
function hud() {
  const h = $('hud'); h.replaceChildren(
    el('div.top', el('a.tool', { href: '../', 'aria-label': 'Back to Violet\'s games', html: icon('home') }), E.clock = el('div.chip.clock'), E.speeds = el('div.speeds', [['pause', 'Pause'], ['play', 'Normal speed'], ['fast', 'Fast'], ['faster', 'Very fast']].map(([i, t], n) => el('button.tool', { onclick: () => speed(n), 'aria-label': t, html: icon(i) }))), E.goal = el('button.chip.goal', { onclick: () => Panels.goals() }), el('span.gap'), E.coins = el('button.chip.coins', { onclick: () => Panels.pantry(), 'aria-label': 'Coins' }), E.build = el('button.tool.wide', { onclick: () => Build.open() }, pic('build'), el('span', 'Build')), el('button.tool.wide', { onclick: () => Panels.main() }, pic('menu'), el('span', 'Menu')), E.sound = el('button.tool', { onclick: () => { Sound.turn(!Sound.isOn()); E.sound.innerHTML = icon(Sound.isOn() ? 'sound' : 'mute'); }, 'aria-label': 'Sound', html: icon('sound') })),
    E.strip = el('div.strip'), E.trail = el('div.trail', { hidden: true }), E.diary = el('div.diary', { hidden: true }), E.panel = el('div.panel'), E.cam = el('div.cam', el('button.tool', { onclick: () => Photos.open(), 'aria-label': 'Take a picture', html: icon('photo') }), el('button.tool', { onclick: () => G.trip ? realm.pan(-150, 0) : world.turn(Math.PI / 4), 'aria-label': 'Turn the camera', html: icon('turn') }), el('button.tool', { onclick: () => zoom(.72), 'aria-label': 'Closer', html: icon('plus') }), el('button.tool', { onclick: () => zoom(1.38), 'aria-label': 'Farther away', html: icon('minus') }), E.walls = el('button.tool', { onclick: walls, 'aria-label': 'Walls', html: icon('wall') })));
  coins(); strip(); speed(G.speed); trail();
}
const zoom = f => (G.trip ? realm : world).zoom(f);
const WALLS = ['cut', 'up', 'down']; function walls() { const m = WALLS[(WALLS.indexOf(world.mode) + 1) % 3]; world.setWalls(m); toast({ cut: 'Walls in front are cut away.', up: 'All walls are up.', down: 'All walls are down.' }[m], 'wall'); }
function speed(n) { G.speed = n; if (E.speeds) [...E.speeds.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === n))); }
G.setSpeed = speed;
function coins() { if (E.coins) E.coins.replaceChildren(pic('coin'), el('b', G.S.endless ? '∞' : String(Math.floor(G.S.coins)))); }
G.coins = coins;
function strip() {
  if (!E.strip || !G.S) return; const S = G.S, one = a => { const b = el('button.face' + (a === G.sel ? '.on' : '') + (a.type === 'b' ? '.pet' : ''), { onclick: () => { if (a === G.sel) lookAt(a, true); else select(a, true); }, 'aria-label': a.name }, face(a), el('em', a.name)); b.dataset.id = a.id; return b; };
  E.strip.replaceChildren(...S.people.map(one), ...(S.pets.length ? [el('hr')] : []), ...S.pets.map(one)); moods();
}
G.strip = strip;
function moods() { for (const b of E.strip.querySelectorAll('.face')) { const a = G.S.who(+b.dataset.id); if (!a) continue; const m = G.S.mood(a), low = NEEDS[a.type].reduce((x, y) => a.needs[y] < a.needs[x] ? y : x); b.style.setProperty('--mood', tone(m)); b.classList.toggle('away', !!a.away); const f = a.away ? a.away.trip.state === 'home' ? 'home' : 'gate' : a.ill ? 'ill' : a.needs[low] < 25 ? low : a.asleep ? 'sleep' : ''; if (b.dataset.f !== f) { b.dataset.f = f; b.querySelector('.flag')?.remove(); if (f) b.append(pic(f, 'flag' + (['sleep', 'gate', 'home'].includes(f) ? ' calm' : ''))); } } }
function clock() {
  const S = G.S, h = Math.floor(S.min / 60), m = Math.floor(S.min % 60 / 10) * 10, w = S.weather === 'clear' && S.night ? 'moon' : S.weather; E.clock.replaceChildren(pic(w), el('span', el('b', `${(h + 11) % 12 + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`), el('small', `Day ${S.day}`)));
  const g = S.nextGoal(), id = g ? g.id + S.goalNow(g) : ''; if (E.goal.dataset.g !== id) { E.goal.dataset.g = id; E.goal.hidden = !g; if (g) E.goal.replaceChildren(pic(g.icon), el('span', el('b', g.name), g.n > 1 ? el('small', `${Math.min(g.n, Math.floor(S.goalNow(g)))} of ${g.n}`) : el('small', 'Next goal'))); }
}

const BOND = (n, pet) => n >= 60 ? pet ? 'Trusts them with everything' : 'Close friends' : n >= 25 ? pet ? 'Likes them a lot' : 'Friends' : n >= 8 ? 'Getting to know each other' : n > -8 ? 'Hardly know each other' : n > -20 ? 'Annoyed' : 'Angry with each other';
G.bondName = BOND; let shown = '';
function panel(fresh) {
  const a = G.sel, p = E.panel; if (!p) return; p.hidden = !a; if (!a) return; const S = G.S; if (G.small && !fresh && !G.big) { head(p, a); return; }
  if (!fresh && shown === a.id + '-' + G.tab + G.big && G.tab === 0) { head(p, a); needs(p, a); return; } if (!fresh && G.tab) { head(p, a); return; }
  shown = a.id + '-' + G.tab + G.big; const tabs = a.type === 'p' ? ['Needs', 'Friends', 'Skills'] : ['Needs', 'Friends', 'Tricks'];
  p.replaceChildren(...[el('div.who', el('div.words', el('b.name', a.name), el('span.mood')), btn('follow', '', () => { const on = world.follow === a.id; if (!on) lookAt(a); world.follow = on ? null : a.id; panel(true); toast(on ? 'The camera stays here.' : `The camera follows ${a.name}.`, 'follow'); }, { title: 'The camera follows', on: world.follow === a.id }), btn('about', '', () => Panels.about(a), { title: 'About ' + a.name }), btn(G.big === false ? 'up' : 'down', '', () => { G.big = G.big === false; panel(true); }, { title: G.big === false ? 'Show more' : 'Show less', cls: 'fold' })),
    el('div.now'), G.big === false ? null : [el('div.tabs', tabs.map((t, i) => el('button', { 'aria-pressed': String(i === G.tab), onclick: () => { G.tab = i; panel(true); } }, t))), el('div.tab')]].flat().filter(Boolean)); p.classList.toggle('folded', G.big === false);
  head(p, a); const t = p.querySelector('.tab'); if (!t) return;
  if (G.tab === 0) { t.append(el('div.needs', NEEDS[a.type].map(n => el('div', { 'data-n': n }, pic(n), el('span', NEED_NAMES[n]), bar(0))))); if (a.type === 'p' && a.wish) { const w = WISHES[a.wish.i]; t.append(el('div.wish', pic(w.icon), el('span', 'Wishes to ', el('b', w.w)))); } else if (a.type === 'b' && a.g < 1) t.append(el('div.wish', pic('paw'), el('span', 'Growing up'), bar(a.g * 100))); needs(p, a); }
  else if (G.tab === 1) { const l = S.all.filter(b => b !== a && !b.stray).sort((x, y) => S.bond(a, y) - S.bond(a, x)); t.append(el('div.list', l.length ? l.map(b => el('div.friend', { onclick: () => lookAt(b) }, face(b), el('span', el('b', b.name), el('small', BOND(S.bond(a, b), a.type !== b.type))), bar(50 + S.bond(a, b) / 2, 'mini'))) : el('p', 'Nobody else is here yet.'))); }
  else if (a.type === 'p') t.append(el('div.list.two', Object.entries(SKILLS).map(([k, n]) => { const l = S.level(a, k), x = a.skills[k] || 0, lo = l * l * 12, hi = (l + 1) ** 2 * 12; return el('div.skill', el('span', n), el('b', String(l)), bar(l >= 10 ? 100 : (x - lo) / (hi - lo) * 100, 'mini')); })));
  else t.append(el('div.list.two', TRICKS.map(k => { const v = a.tricks[k.id] || 0; return el('div.skill', el('span', k.name), v >= 100 ? pic('star') : el('i'), bar(v, 'mini')); })), el('div.wish', pic('magic'), el('span', el('b', GIFTS[BEASTS[a.kind].talent]?.[0] || ''), ' ', GIFTS[BEASTS[a.kind].talent]?.[1] || '')));
}
G.panel = panel;
function head(p, a) {
  const S = G.S, m = p.querySelector('.mood'); if (!m) return; m.textContent = a.away ? 'On a journey' : S.moodName(a)[0]; m.style.color = tone(S.mood(a)); const now = p.querySelector('.now'), t = a.task, trip = a.away?.trip, key = (t ? t.act + t.since : '') + a.queue.map(q => q.act).join() + (trip ? trip.at + trip.state + (G.trip === trip) : ''); if (now.dataset.k !== key) { now.dataset.k = key; const chip = (i, name, x, cls = '') => el('button.act' + cls, { onclick: x, title: name + ' (tap to stop)', 'aria-label': 'Stop: ' + name }, pic(i), el('span', name)); now.replaceChildren(...(a.away ? [el('span.idle', trip.state === 'home' ? 'On the way home' : `${REALMS[trip.realm].name}, stop ${Math.min(trip.at + 1, trip.stops.length + 1)} of ${trip.stops.length + 1}`), el('div.row.trek', btn(G.trip === trip ? 'home' : 'map', G.trip === trip ? 'Back to the house' : 'Watch', () => { watch(G.trip === trip ? null : trip); panel(true); }), trip.state !== 'home' && btn('undo', 'Call home', () => call(trip)))] : t ? [chip(t.icon || 'walk', t.name || 'Together', () => { S.stop(a); a.wait = 3; a.told = S.t; panel(); }, t.user ? '.mine' : '')] : [el('span.idle', 'Looking around')]), ...a.queue.map((q, i) => chip(q.icon, q.name, () => { a.queue.splice(i, 1); panel(); }, '.next'))); }
  const f = now.querySelector('.act:not(.next)'); if (f) f.style.setProperty('--p', a.doing ? `${(1 - a.doing.left / a.doing.of) * 100}%` : '0%');
}
function needs(p, a) { for (const d of p.querySelectorAll('.needs > div')) { const v = a.needs[d.dataset.n], i = d.querySelector('i'); i.style.width = Math.max(3, v) + '%'; i.style.background = tone(v); d.classList.toggle('low', v < 25); } }

// ---------- Journeys ----------
// Watch a journey, or go back to the house
function watch(trip) { if (G.trip === (trip || null)) return; G.trip = trip || null; menuOff(); document.body.classList.toggle('away', !!trip); if (trip) { realm.turn = realm.lift = 0; realm.near = 1; realm.fresh = true; realm.show(trip); } else { realm.wipe(); world.view.dist = Math.min(34, world.want.dist * 1.5); } if (E.diary) E.diary.hidden = true; trail(); if (E.panel) panel(true); if (trip?.line && trip.state === 'walk') diary(trip.line); }
const call = trip => { G.S.callHome(trip); Sound.play('whistle'); toast('They heard you. They are turning around.', 'home'); };
G.call = call; let marks = '', diaryAt = 0;
function trail() { // the bar at the top while a journey is on the screen
  if (!E.trail) return; const t = G.trip; E.trail.hidden = !t; if (!t) { marks = ''; return; } const n = t.stops.length + 1, now = t.at + (t.state === 'walk' ? 1 - Math.max(0, t.leg) / t.of : t.state === 'stop' ? 1 : 0), key = t.at + t.state + t.strong + t.realm; if (key !== marks) { marks = key; const R = REALMS[t.realm];
    E.trail.replaceChildren(el('div.way', pic(R.icon), el('div', el('b', R.name), el('div.line', el('i'), Array.from({ length: n }, (_, i) => el('span' + (i < t.at ? '.done' : i === t.at && t.state !== 'home' ? '.now' : ''), pic(i < t.at ? 'ok' : i === n - 1 ? R.icon : 'question'))))), el('span.boots', { title: 'How much strength they have left' }, Array.from({ length: Math.max(STRONG, t.strong) }, (_, i) => pic('heart', i < t.strong ? '' : 'gone')))), btn('home', 'Back to the house', () => watch(null)), ...(t.state !== 'home' ? [btn('undo', 'Call them home', () => call(t))] : [])); }
  const i = E.trail.querySelector('.line i'); if (i) i.style.width = `${Math.min(100, now / n * 100)}%`;
}
function diary(text) { E.diary.replaceChildren(pic('book'), el('span', { say: true }, text)); E.diary.hidden = false; clearTimeout(diaryAt); diaryAt = setTimeout(() => { E.diary.hidden = true; }, 7000); if (!Cards.open) window.Reader?.say(text); }
function touchRealm(x, y) { const hit = realm.tap(x, y); if (!hit) return; if (hit.wild) { Sound.play(BEASTS[hit.wild.b.kind].sound || 'purr'); return; } const got = G.S.find(G.trip, hit.find); if (got) { Sound.play('coin'); toast(`Found: ${got.name}`, got.icon); } }

// ---------- The menu of things to do ----------
function acts(a, t) {
  const S = G.S; let ids; if (t.ground) ids = ['goto', ...(a.type === 'b' && BEASTS[a.kind].fly && a.g >= .3 ? ['flyto'] : [])]; else if (t.k) { if (t.k.mess) ids = a.type === 'p' ? ['clean'] : []; else ids = a.type === 'p' ? t.k.acts : t.k.pet || []; } else if (t === a) ids = a.type === 'p' ? SELF : PSELF; else if (t.stray) ids = a.type === 'p' ? Object.keys(ACTS).filter(i => ACTS[i].for === 'stray') : []; else ids = a.type === 'p' ? t.type === 'p' ? PP : PB : t.type === 'p' ? PETP : PETB;
  return ids.map(id => ACTS[id]).filter(d => d && d.menu !== false && !(d.menu === 'meal' && !t.meal)).map(d => { const can = d.can ? d.can(S, a, t.ground || t === a ? t.ground || null : t) : true; return { d, no: can === true ? '' : typeof can === 'string' ? can : 'Not right now.' }; }).sort((x, y) => !!x.no - !!y.no);
}
function menuOff() { const m = $('menu'); if (!m.hidden && !Cards.open) window.Reader?.stop(); m.hidden = true; m.replaceChildren(); }
G.menuOff = menuOff;
function menu(t, x, y) {
  const S = G.S, a = G.sel, m = $('menu'); if (!a) return; if (a.away) { toast(`${a.name} is away on a journey.`, 'gate'); return; }
  const list = acts(a, t), title = t.k ? t.k.name : t.name, sub = t.k ? t.crop ? `${t.crop.g >= 100 ? 'Ready to harvest' : t.crop.w <= 0 ? 'Needs water' : 'Growing'}` : t.egg ? `${BEASTS[t.egg.k].name} egg, ${Math.floor(t.egg.p)} percent` : '' : t === a ? 'By yourself' : t.stray ? `Trust: ${Math.floor(t.trust)} of 100` : BOND(S.bond(a, t), a.type !== t.type);
  const go = (d, arg) => { menuOff(); a.told = S.t; const was = a.queue.length; S.order(a, d.id, t.ground || t === a ? t.ground || null : t, arg); if (a.queue.length === was && was >= 5) toast('That is enough to do for now.', 'busy'); if (!G.speed) toast('The clock is stopped. Tap play.', 'pause'); panel(); };
  const item = (i, name, note, no, fn) => el('button.do' + (no ? '.off' : ''), { onclick: () => no ? (Sound.play('no'), toast(no, 'no')) : fn() }, pic(i), el('span', el('span', { say: name.replace(' …', '') }, name), (no || note) && el('small', no || note)));
  const draw = sub2 => { const heads = el('header', t.k ? null : face(t), el('div', el('b', title), el('small', sub2 ? sub2.d.name : sub)), voiceBtn(), el('button.x', { onclick: menuOff, 'aria-label': 'Close', html: icon('x') })); let rows; if (sub2) rows = sub2.d.options(S, a, t === a ? null : t).map(o => item(o.icon || sub2.d.icon, o.name, o.note, o.no, () => go(sub2.d, o.arg))); else { rows = list.map(l => item(l.d.icon, l.d.name + (l.d.options ? ' …' : ''), '', l.no, () => l.d.options ? draw(l) : go(l.d))); if (!t.k && t !== a && S.household.includes(t)) rows.unshift(item(t.type === 'p' ? 'people' : 'paw', `Play as ${t.name}`, '', '', () => select(t))); if (!rows.length) rows = [el('p', a.type === 'b' ? `${a.name} sniffs at it, and that is all.` : 'Just for looking at.')]; if (t.k && !t.k.mess && !t.k.fixed) rows.push(item('move', 'Move or sell it', '', '', () => { menuOff(); Build.open(t); })); }
    m.replaceChildren(heads, el('div.acts', sub2 && item('left', 'Back', '', '', () => draw()), rows)); window.Reader?.stop(); m.hidden = false; m.classList.toggle('sheet2', innerWidth < 620); if (innerWidth >= 620) { const r = { width: m.offsetWidth, height: m.offsetHeight }; m.style.left = Math.max(8, Math.min(innerWidth - r.width - 8, x + 18)) + 'px'; m.style.top = Math.max(62, Math.min(innerHeight - r.height - 8, y - 40)) + 'px'; } else m.style.left = m.style.top = ''; };
  draw();
}

// ---------- Fingers and mouse ----------
const view = $('view'), touch = new Map(); let moved = 0, held = null, wasTwo = false;
view.addEventListener('pointerdown', e => { Sound.wake(); if (Aloft.on) { try { view.setPointerCapture(e.pointerId); } catch { /* a made-up tap */ } return Aloft.down(e.clientX, e.clientY, e.pointerType); } try { view.setPointerCapture(e.pointerId); } catch { /* a made-up tap */ } touch.set(e.pointerId, [e.clientX, e.clientY]); if (touch.size === 1) { moved = 0; wasTwo = false; if (Build.on && e.button !== 2) held = Build.down(e.clientX, e.clientY, e.pointerType); } else { wasTwo = true; if (held) { Build.cancel?.(); held = null; } } });
view.addEventListener('pointermove', e => {
  if (Aloft.on) return Aloft.move(e.clientX, e.clientY, e.pointerType);
  const p = touch.get(e.pointerId); if (!p) { if (Build.on && e.pointerType === 'mouse') Build.hover(e.clientX, e.clientY); return; } const [x, y] = p, dx = e.clientX - x, dy = e.clientY - y; moved += Math.abs(dx) + Math.abs(dy); touch.set(e.pointerId, [e.clientX, e.clientY]);
  if (G.trip) { if (touch.size === 1) { if (moved > 8) realm.pan(dx, dy); } else { const o = [...touch.entries()].find(([k]) => k !== e.pointerId)[1], a = Math.hypot(x - o[0], y - o[1]), b = Math.hypot(e.clientX - o[0], e.clientY - o[1]); if (a > 10 && b > 10) realm.zoom(a / b); } return; }
  if (touch.size === 1) { if (moved < 9 && !held) return; if (held) return Build.drag(e.clientX, e.clientY); if (e.buttons & 2 || e.shiftKey) { world.turn(-dx * .008); world.tilt = Math.max(Photos.on ? -.6 : -.35, Math.min(.5, world.tilt + dy * .004)); } else world.pan(dx, dy); if (!$('menu').hidden) menuOff(); }
  else if (touch.size === 2) { const o = [...touch.entries()].find(([k]) => k !== e.pointerId)[1], a = Math.hypot(x - o[0], y - o[1]), b = Math.hypot(e.clientX - o[0], e.clientY - o[1]); if (a > 10 && b > 10) world.zoom(a / b); let t = Math.atan2(e.clientY - o[1], e.clientX - o[0]) - Math.atan2(y - o[1], x - o[0]); t -= Math.round(t / (Math.PI * 2)) * Math.PI * 2; world.turn(t); world.pan(dx / 2, dy / 2); }
});
const up = e => { if (Aloft.on) return Aloft.up(e.pointerType); const had = touch.delete(e.pointerId); if (!had) return; if (held) { held = null; Build.up(e.clientX, e.clientY, moved < 9); return; } if (e.type === 'pointerup' && moved < 9 && !wasTwo && !touch.size && e.button !== 2) tap(e.clientX, e.clientY, e.pointerType); };
view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up); view.addEventListener('contextmenu', e => e.preventDefault()); view.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * .004)); }, { passive: false });
for (const n of ['gesturestart', 'dblclick']) document.addEventListener(n, e => e.preventDefault());
function tap(x, y, kind) {
  if (!G.play || Cards.open) return; if (Photos.on) return; if (G.trip) return touchRealm(x, y); if (Build.on) return Build.tap(x, y, kind); if (!$('menu').hidden) return menuOff(); const hit = world.pick(x, y); if (!hit) return; Sound.play('tap');
  if (hit.a) { if (!G.sel) return select(hit.a); menu(hit.a, x, y); } else if (hit.it) menu(hit.it, x, y); else if (G.sel && hit.x > LOT.x0 && hit.z > LOT.z0 && hit.x < LOT.x1 && hit.z < LOT.z1) { const a = G.sel, S = G.S; if (a.away) return; const [gx, gz] = S.walkable(Math.floor(hit.x), Math.floor(hit.z)) ? [hit.x, hit.z] : S.freeSpot(hit.x, hit.z, 0); a.told = S.t; if (a.task?.user && a.task.act === 'goto') S.stop(a); a.queue = a.queue.filter(q => q.act !== 'goto'); S.order(a, 'goto', { x: gx, z: gz }); world.fx('sparkle', { x: gx, z: gz, y: .1 }); }
}
addEventListener('keyup', e => { if (Aloft.on) Aloft.key(e.key.toLowerCase(), false); }); addEventListener('blur', () => { if (Aloft.on) Aloft.away(); });
addEventListener('keydown', e => {
  if (Aloft.on && !Cards.open) { if (Aloft.key(e.key.toLowerCase(), !e.repeat || e.key !== 'r')) e.preventDefault(); return; }
  if (e.key === 'Escape' && Photos.on && !Cards.open) return Photos.close(); if (e.key === 'Escape') { if (!$('menu').hidden) return menuOff(); const c = Cards.top(); if (c && !c.o.fixed) return c.close(); if (Build.on) return Build.escape(); } if (!G.play || Cards.open || e.target.closest('input,select') || e.ctrlKey || e.metaKey) return; const k = e.key.toLowerCase(), S = G.S;
  if (k === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); speed(G.speed ? 0 : 1); } else if ('123'.includes(k)) speed(+k); else if (k === 'q') G.trip ? realm.pan(90, 0) : world.turn(-Math.PI / 4); else if (k === 'e') G.trip ? realm.pan(-90, 0) : world.turn(Math.PI / 4); else if (k === '+' || k === '=') zoom(.8); else if (k === '-') zoom(1.25); else if (k === 'h' && G.trip) watch(null); else if (k === 'p') Photos.on ? Photos.close() : Build.on || Photos.open(); else if (k === 'b') G.trip ? watch(null) : Build.on ? Build.close() : Build.open(); else if (k === 'r' && Build.on) Build.turn(); else if (k === 'n') { const l = S.household; select(l[(l.indexOf(G.sel) + 1) % l.length], true); } else if (k.startsWith('arrow')) { e.preventDefault(); (G.trip ? realm : world).pan(k === 'arrowleft' ? 60 : k === 'arrowright' ? -60 : 0, k === 'arrowup' ? 60 : k === 'arrowdown' ? -60 : 0); }
});
addEventListener('resize', () => { world.resize(); G.small = innerHeight < 520 || innerWidth < 620; }); G.small = innerHeight < 520 || innerWidth < 620; if (G.small) G.big = false;

// ---------- Thought bubbles ----------
const clouds = new Map();
function bubbles() {
  const S = G.S, seen = new Set(); for (const a of S.all) { const t = a.task, i = a.bubble?.icon || (t && a.type === 'p' && t.target?.type && a.doing ? t.icon : ''); if (!i || a.away || a.hidden || Build.on || G.trip || Photos.on) continue; const p = world.headOf(a), q = p && (p.y += .3, world.onScreen(p)); if (!q) continue; seen.add(a.id); let b = clouds.get(a.id); if (!b) { b = el('div.bubble'); clouds.set(a.id, b); $('bubbles').append(b); } if (b.dataset.i !== i) { b.dataset.i = i; b.innerHTML = icon(i); } b.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-100%) scale(${Math.max(.6, Math.min(1.1, 15 / world.view.dist)).toFixed(2)})`; }
  for (const [id, b] of clouds) if (!seen.has(id)) { b.remove(); clouds.delete(id); }
}

// ---------- The clock ----------
let then = performance.now();
function frame(now) {
  requestAnimationFrame(frame); if (G.stopped) return; const ms = now - then; then = now; step(Math.min(.1, ms / 1000)); world.pace(ms);
}
function step(dt) {
  const S = G.S; if (!S) return; if (Aloft.on) { world.update(dt, 0, false); Aloft.step(dt); if (!G.dry && Aloft.on) Aloft.sky.draw(); Sound.around(dt, { night: world.night || 0, weather: 'clear', fire: 0, outside: 1 }); return; } const busy = Cards.open && G.play, still = busy || Build.on || Photos.on; let sp = still ? 0 : SPEEDS[G.speed]; if (sp && S.night && S.household.length && S.household.every(a => a.asleep || a.away)) sp = Math.max(sp, 10);
  G.now = sp; if (sp) S.tick(dt * PACE * sp); if (sync) { sync = false; world.sync(); } if (G.trip) { world.update(dt, sp, false); realm.carded = Cards.open; realm.update(dt, S, G.trip, sp); if (!G.dry) { world.portraits(); realm.draw(); } } else world.update(dt, sp);
  if (waiting.length && !Cards.open && !Build.on && G.play && (waiting[0][1] -= dt) <= 0) waiting.shift()[0]();
  const rider = G.sel; if (rider?.riding && !G.rode) { G.rode = true; world.follow = rider.id; world.want.dist = Math.max(13, world.want.dist); } else if (G.rode && !rider?.riding) { G.rode = false; world.follow = null; } // the camera goes along on a ride
  if (G.play) { bubbles(); hudAt -= dt; if (hudAt <= 0) { hudAt = .4; clock(); moods(); panel(); } trail(); saveAt -= dt; if (saveAt <= 0) G.save(); }
  let fire = 0; for (const it of S.items) if (it.lit && it.k.fire) { const [x, z] = S.middle(it); fire = Math.max(fire, 1 - Math.hypot(x - world.view.x, z - world.view.z) / 9); } if (G.trip) { const q = realm.L.sound; Sound.around(dt, { night: q === 'night' ? 1 : 0, weather: q === 'sea' ? 'rain' : 'clear', fire: q === 'fire' ? .7 : 0, outside: 1 }); } else Sound.around(dt, { night: world.night || 0, weather: S.weather, fire: Math.max(0, fire), outside: S.roomAt(world.view.x, world.view.z) < 0 ? 1 : .5 });
}
G.step = step; G.watch = watch; world.onThunder = () => Sound.play('thunder', .8); Cards.onchange = () => { then = performance.now(); };

// ---------- Beginning ----------
export function begin(S, fresh) { G.play = true; $('hud').hidden = false; S.quiet = false; hud(); select(S.people[0]); if (fresh) { lookAt(S.people[0]); G.save(); } hudAt = 0; }
G.begin = begin; G.use = use;
G.fresh = () => { const S = new Sim(); S.name = Math.floor(Math.random() * HOUSES.length); S.newHouse(); S.quiet = true; S.min = 8 * 60; return S; };
G.restart = () => { G.play = false; select(null); $('hud').hidden = true; use(G.fresh()); Panels.create(true); };

Reader.setup({ clips: window.VOICE || {}, page: () => Cards.top()?.box || $('menu'), words: () => ({ n: [...NAMES, ...PET_NAMES] }), allowed: () => Sound.isOn(), wanted: () => { if (!Sound.isOn()) E.sound?.click(); } });
Panels.setup(G); Build.setup(G); Aloft.setup(G); G.Aloft = Aloft; Photos.setup(G); G.Photos = Photos; window.HOUSE = G;
GameProgress.load(...SAVE).then(data => {
  let S = null; if (data?.v === 1 && data.people?.length) try { S = unpack(data); } catch (e) { console.error(e); } use(S || G.fresh()); $('wait').remove(); Panels.title(!!S); requestAnimationFrame(frame); window.READY = 1;
}).catch(e => { console.error(e); $('wait').textContent = 'Something went wrong. Please load the page again.'; });
