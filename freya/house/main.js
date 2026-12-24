// Runs Rainbow House: the title, choosing friends, fingers, buttons, presents, dressing up, painting, and the narrator's help.
import { Home, WANTS, LOW, GIFTS, starsFor, flies } from './home.js';
import { KINDS, KIDS, THEMES, DRESSES, HAIR, HATS, rideable } from './looks.js';
import { Dollhouse, LOT } from './world.js';
import { PIC } from './pictures.js';
import { SKINS, HAIRS, CLOTHES } from '../../violet/wildhearth/people-data.js';
import { BEASTS } from '../../violet/wildhearth/beasts-data.js';
import * as Sound from '../../violet/wildhearth/sound.js';

const $ = id => document.getElementById(id), SAVE = ['freya', 'house'], PACE = 2.2; // minutes of the house in one second
const el = (tag, o = {}, ...kids) => { const [t, ...c] = tag.split('.'), e = document.createElement(t || 'div'); if (c.length) e.className = c.join(' '); for (const [k, v] of Object.entries(o)) if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'pic') e.innerHTML = PIC[v]; else e.setAttribute(k, v); e.append(...kids.flat().filter(Boolean)); return e; };
const pick = l => l[Math.floor(Math.random() * l.length)], wait = s => new Promise(r => setTimeout(r, s * 1000));
let S = null, W = null, sel = null, on = false, tour = 9, painting = -1, saveAt = 15, sync = false;
const nameOf = a => a.type === 'p' ? KIDS[a.kid].name : a.kind;
const COLOR = { food: '#f2394f', rest: '#7a6ae0', fun: '#ff8b3d', clean: '#3fb0f0' }, TAPS = { food: 'tapapple', rest: 'tapmoon', fun: 'tapball', clean: 'tapduck' }, SAY = { food: ['yum1', 'yum2'], rest: ['sleep1', 'sleep2'], fun: ['play1', 'play2'], clean: ['wash1', 'wash2'], hug: ['hug1', 'hug2'] };

// ---------- The narrator: one line at a time, and a new one takes over ----------
const synth = window.speechSynthesis; let turn = 0, talking = false, quietAt = 0;
const aloud = text => new Promise(done => { if (!synth) return done(); const v = synth.getVoices().filter(q => /^en/i.test(q.lang)), u = new SpeechSynthesisUtterance(text); u.voice = v.find(q => /samantha|google us english|natural|ava/i.test(q.name)) || v[0] || null; u.lang = 'en-US'; u.rate = .9; u.onend = u.onerror = done; setTimeout(done, 1500 + text.length * 110); synth.speak(u); });
async function say(...ids) {
  const mine = ++turn; synth?.cancel(); Clips.stop(); if (!Sound.isOn()) return; talking = true;
  for (const id of ids) { if (typeof id === 'number') await wait(id); else if (await Clips.play([`audio/${id}.mp3`]) === 'failed' && mine === turn) await aloud(HOUSE_LINES[id]); if (mine !== turn) return; }
  talking = false; quietAt = performance.now();
}
const hush = () => { turn++; talking = false; synth?.cancel(); Clips.stop(); };

// ---------- Saving ----------
const save = () => { if (on) { saveAt = 20; GameProgress.save(...SAVE, { ...S.pack(), tour }); } };
addEventListener('pagehide', save); document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); hush(); Sound.quiet(); } });

function use(home) {
  S = home; S.hooks.fx = (k, at, o) => W.fx(k, at, o); S.hooks.sound = (n, at) => Sound.play(n, at?.x === undefined ? 1 : Math.max(.15, 1 - Math.hypot(at.x - W.view.x, at.z - W.view.z) / 16) * .8);
  S.hooks.panel = (k, a) => { if (k === 'dress') dressUp(a); };
  S.hooks.change = (what, a) => {
    if (['items', 'gift', 'light'].includes(what)) sync = true; if (what === 'who') faces();
    if (what === 'star') { flyStar(a); if (tour === 1) { tour = 2; say(.8, 'firststar'); } else if (tour === 2 && !S.full) { tour = 3; say(.8, 'drag'); } else if (S.full) say(.8, 'gift'); }
    if (what === 'grown') { faces(); say(.6, 'grown', ...(flies(a) ? ['canfly'] : rideable(a) ? ['canride'] : [])); if (sel === a) bar(); }
    if (what === 'hatch') { select(a); W.want.dist = 9; Sound.play('level'); say(.5, a.kind + '-born'); save(); }
  };
  W.show(S); W.want.x = W.view.x = 12.2; W.want.z = W.view.z = 9.6; W.want.dist = W.view.dist = wide();
}
const wide = () => innerWidth < innerHeight ? 27 : 23;

// ---------- Top row ----------
const T = {};
function top() {
  const b = (i, label, fn, cls = '') => el('button.btn' + cls, { pic: i, 'aria-label': label, onclick: () => { Sound.play('tap'); fn(); } });
  $('top').replaceChildren(el('a.btn.keep', { href: '../', 'aria-label': "Back to Freya's games", pic: 'home' }), T.sound = b('sound', 'Sound', () => { Sound.turn(!Sound.isOn()); T.sound.setAttribute('aria-pressed', Sound.isOn()); if (!Sound.isOn()) hush(); }, '.keep'),
    T.stars = el('div', { id: 'stars' }), T.day = b('moon', 'Night or day', night, '.keep'), T.paint = b('paint', 'Paint the house', () => paint(true), '.keep'), T.ask = b('ask', 'What can I do?', () => help(true), '.ask.keep')); stars();
}
function stars(fresh) { const n = starsFor(S.gifts); T.stars.className = S.full ? 'full' : ''; T.stars.replaceChildren(...Array.from({ length: n }, (_, i) => el('span.s' + (i < S.stars ? '.on' : '') + (fresh && i === S.stars - 1 ? '.new' : ''), { pic: 'star' })), el('button.g', { pic: 'gift', 'aria-label': 'Present', onclick: () => S.full ? openGift() : (Sound.play('pop'), wobble(T.stars)) })); }
const wobble = e => e.animate([{ transform: 'rotate(-3deg)' }, { transform: 'rotate(3deg)' }, { transform: 'none' }], { duration: 220 });
function flyStar(a) {
  const p = a && W.headOf(a), q = p && W.onScreen(p), to = T.stars.children[S.stars - 1]?.getBoundingClientRect(), s = el('div.fly', { pic: 'star' }), [x, y] = q || [innerWidth / 2, innerHeight / 2]; if (!to) return; document.body.append(s); Sound.play('ring');
  s.animate([{ transform: `translate(${x}px,${y}px) scale(.3)` }, { transform: `translate(${x}px,${y - 60}px) scale(1.5) rotate(40deg)`, offset: .35 }, { transform: `translate(${to.x + to.width / 2}px,${to.y + to.height / 2}px) scale(.5) rotate(360deg)` }], { duration: 1000, easing: 'ease-in-out' }).onfinish = () => { s.remove(); stars(true); Sound.play(S.full ? 'level' : 'coin'); };
}
function night() { const to = !S.dark; S.setNight(to); T.day.innerHTML = PIC[to ? 'sun' : 'moon']; say(to ? 'night' : 'morning'); Sound.play(to ? 'hum' : 'good'); if (to) { W.follow = null; W.want.dist = Math.max(W.want.dist, 18); } }

// ---------- Faces on the left ----------
const seen = new Map();
function face(what, size = 160) { const k = JSON.stringify(what); let f = seen.get(k); if (!f || !f.isConnected && f.used) { f = W.picture(what, size, what.look ? '#ffe3f0' : '#d9f2ff'); seen.set(k, f); } f.used = 1; return f; }
const looks = a => a.type === 'p' ? { look: a.look, o: { mood: 90 } } : { kind: a.kind, coat: a.coat, g: Math.round(a.g * 5) / 5, pose: 'show' };
function faces() { if (!on) return; $('faces').replaceChildren(...S.household.map(a => { const b = el('button.face' + (a === sel ? '.on' : ''), { 'aria-label': nameOf(a), onclick: () => { Sound.play('tap'); select(a); W.want.dist = Math.min(W.want.dist, 12); } }, face(looks(a))); b.who = a; return b; })); }

// ---------- The one she is looking after ----------
function select(a, still) { sel = a; W.chosen = a?.id; if (a) { W.follow = a.id; a.chosen = false; if (W.want.dist > 15 && !still) W.want.dist = 15; } faces(); bar(); }
let now = null; // a button that is being pointed at
function bar() {
  const b = $('bar'); b.hidden = !sel; if (!sel) return; const a = sel, one = (k, cls, label, fn) => { const e = el('button.do' + cls, { 'aria-label': label, 'data-k': k, onclick: () => { Sound.play('pop'); point(null); fn(); } }, el('i', { pic: k })); return e; };
  b.replaceChildren(...WANTS.map(n => one(n, '', { food: 'Eat', rest: 'Sleep', fun: 'Play', clean: 'Wash' }[n], () => care(a, n))), one('hug', '.love', 'Hug', () => { S.hug(a, last); say(pick(SAY.hug)); }),
    ...(a.type === 'b' && rideable(a) ? [flies(a) ? one('fly', '.extra', 'Fly', () => { W.want.dist = 20; S.ride(a, last); say('fly1'); }) : one('ride', '.extra', 'Ride', () => { S.ride(a, last); say('ride1'); })] : []), one('dress', '.extra', 'Dress up', () => dressUp(a)));
  meters();
}
let last = null; // the child she looked after last helps with the pets
function care(a, n) { if (a.type === 'p') last = a; S.care(a, n, true, last); say(pick(SAY[n])); }
function meters() {
  if (sel) for (const e of $('bar').children) { const n = e.dataset.k, v = sel.needs[n]; e.style.setProperty('--c', COLOR[n] || (n === 'hug' ? '#ff4f8b' : '#ffcb3d')); e.style.setProperty('--v', v === undefined ? 100 : Math.max(4, Math.round(v))); e.classList.toggle('low', v < LOW && !now); }
  for (const f of $('faces').children) f.classList.toggle('low', WANTS.some(n => f.who.needs[n] < LOW) && f.who !== sel);
}
function point(k) { now = k; for (const e of document.querySelectorAll('.now')) { e.classList.remove('now'); e.querySelector('.hand')?.remove(); } if (!k) return; const e = $('bar').querySelector(`[data-k=${k}]`); if (e) { e.classList.add('now'); e.append(el('span.hand', { pic: 'point' })); } }

// ---------- Thought bubbles ----------
const clouds = new Map();
function bubbles() {
  const list = []; if (!sheetOpen() && painting < 0) {
    for (const a of S.household) { if (a.asleep || a.grab || a.riding || a.held || a.task?.user || a.task?.joint) continue; const n = WANTS.reduce((x, y) => a.needs[y] < a.needs[x] ? y : x); if (a.needs[n] < LOW) list.push([a.needs[n], 'a' + a.id, n, a]); }
    list.sort((x, y) => x[0] - y[0]); list.length = Math.min(2, list.length); const egg = S.items.find(i => i.egg); if (egg && !S.household.some(a => a.task?.act === 'warm')) list.push([0, 'egg', 'hug', egg]);
  }
  const ids = new Set(list.map(l => l[1])); for (const [id, c] of clouds) if (!ids.has(id)) { c.e.remove(); clouds.delete(id); }
  for (const [, id, n, a] of list) {
    let c = clouds.get(id); if (!c) { c = { e: el('button.think', { onclick: () => { Sound.play('pop'); point(null); if (c.a.k) { warm(c.a); return; } select(c.a); care(c.a, c.n); } }) }; clouds.set(id, c); $('bubbles').append(c.e); } c.a = a; if (c.n !== n) { c.n = n; c.e.innerHTML = PIC[n]; }
    const p = a.k ? new (W.cam.position.constructor)(a.x + .5, .9, a.z + .5) : W.headOf(a); if (!p) { c.e.hidden = true; continue; } p.y += a.k ? 0 : .1; const q = W.onScreen(p); c.e.hidden = !q; if (q) c.e.style.transform = `translate(${q[0].toFixed(1)}px,${(q[1] - 8).toFixed(1)}px) translate(-50%,-100%)`;
  }
}
function warm(it) { const n = it.egg?.warm || 0; if (S.useThing(sel || S.people[0], it)) { W.follow = null; W.look(it.x, it.z, 10); say(['eggin', 'egg1', 'egg2'][n] === 'eggin' ? 'hug1' : ['', 'egg1', 'egg2'][n]); } }

// ---------- Help ----------
let idle = 0, ideas = 0, hints = 0; // hints: how many were given since the last touch
addEventListener('pointerdown', () => { idle = 0; hints = 0; }, true);
function help(asked) {
  idle = 0; if (sheetOpen() || painting >= 0) return; if (S.full) { wobble(T.stars); return say('gift'); } const egg = S.items.find(i => i.egg); if (egg) { W.follow = null; W.look(egg.x, egg.z, 11); return say(['eggin', 'egg1', 'egg2'][egg.egg.warm || 0]); }
  if (S.dark) return say('idea6'); let a = null, n = null; for (const b of S.household) if (!b.asleep && !b.task?.user) for (const k of WANTS) if (b.needs[k] < 60 && (!a || b.needs[k] < a.needs[n])) { a = b; n = k; }
  if (a) { select(a); W.want.dist = Math.min(W.want.dist, 12); point(n); return say(`${nameOf(a)}-${n}`, TAPS[n]); }
  const l = ['idea2', 'idea1', 'taptoo', 'drag', 'idea4', 'idea3', 'idea5'], id = l[ideas++ % l.length]; if (!sel) select(S.people[0]); if (id === 'idea1') point('hug'); if (id === 'idea4') point('dress'); if (id === 'idea3') wobble(T.paint); if (id === 'idea5') wobble(T.day); say(id);
}

// ---------- Cards ----------
const sheetOpen = () => !$('sheet').hidden;
function sheet(...inside) { point(null); $('sheet').replaceChildren(...inside); $('sheet').hidden = false; }
const shut = () => { $('sheet').hidden = true; $('sheet').replaceChildren(); idle = 0; };
// Big round pictures to choose from
const choose = (list, few) => new Promise(done => { let chosen = false; sheet(el('div.panel', {}, el('div.picks' + (few ? '.few' : ''), {}, list.map(([what, label], i) => el('button.pick', { 'aria-label': label, onclick: () => { if (chosen) return; chosen = true; Sound.play('good'); shut(); done(i); } }, W.picture(what, 300, what.look ? '#ffe9f3' : what.egg ? '#fff3cf' : '#e2f5ff')))))); });
async function openGift() {
  if (!S.full || sheetOpen()) return; const { g, i } = S.nextGift(), box = el('button.present', { pic: 'gift', 'aria-label': 'Open the present' }); say('opengift'); sheet(box); await new Promise(r => box.addEventListener('click', r, { once: true })); hush(); Sound.play('level'); box.className = 'present open'; await wait(.5); shut();
  if (g === 'friend') { const l = S.strangers().sort(() => Math.random() - .5).slice(0, 3); say('friend'); const k = l[await choose(l.map(n => [{ look: KIDS[n].look, o: { mood: 90 } }, KIDS[n].name]), 1)]; S.opened(i); arrive(S.addKid(k, 12, 13)); }
  else if (g === 'egg') { const l = KINDS.map((k, n) => n).sort((a, b) => (S.pets.some(p => p.kind === KINDS[a].id) - S.pets.some(p => p.kind === KINDS[b].id)) || Math.random() - .5).slice(0, 3).map(n => [n, Math.floor(Math.random() * BEASTS[KINDS[n].id].coats.length)]); say('egg'); const [n, c] = l[await choose(l.map(([n, c]) => [{ egg: KINDS[n].id, coat: c }, 'Magic egg']), 1)]; S.opened(i); const it = S.putEgg(n, c); if (it) { select(null); W.look(it.x + .5, it.z + .5, 10); S.fx('sparkle', it, { big: 1 }); say('eggin'); } }
  else if (g === 'shower') { S.opened(i); W.follow = null; W.want.dist = 18; for (let n = 0; n < 4; n++) S.fx('starfall', { x: W.want.x, z: W.want.z }); for (const a of S.household) if (!a.task?.user) { S.freeUp(a); S.start(a, 'boogie', null); } say('shower'); }
  else { S.opened(i); const it = S.putThing(g); if (it) { const [x, z] = S.middle(it); W.follow = null; W.look(x, z, 11); W.sync(); S.fx('hatch', { x, z, y: .8 }, { big: 1 }); S.fx('sparkle', { x, z, y: .8 }, { big: 1 }); say('got-' + g[0]); } }
  stars(); save();
}
function arrive(a) { select(a); W.want.dist = 11; S.fx('hatch', a, { big: 1 }); S.start(a, 'boogie', null); say(nameOf(a) + '-hello'); }

// ---------- Dressing up ----------
function dressUp(a) {
  if (sheetOpen()) return; S.freeUp(a); const kid = a.type === 'p'; say(kid ? 'dress' : 'petdress'); let tab = 0, changed = false; const me = el('div.me'), opts = el('div.opts'), tabs = el('div.tabs');
  const L = () => a.look, set = o => { if (kid) a.look = { ...a.look, ...o }; else Object.assign(a, o); changed = true; Sound.play('pop'); draw(); };
  const sw = (list, key) => list.map((c, i) => el('button.sw', { style: `background:${c}`, 'aria-label': 'Color', 'aria-pressed': L()[key] === i, onclick: () => set({ [key]: i }) })), pics = (list, key, o = {}) => list.map(v => el('button.pic', { 'aria-label': 'Look', 'aria-pressed': (kid ? L()[key] : a[key] || 0) === v, onclick: () => set({ [key]: v }) }, W.picture(kid ? { look: { ...L(), [key]: v }, o: { mood: 90 }, ...o } : { kind: a.kind, coat: v, g: a.g, pose: 'show' }, 150, '#f6f0fb')));
  const TABS = kid ? [['dress', () => [...pics(DRESSES, 'outfit', { whole: 1 }), el('hr'), ...sw(CLOTHES, 'c1'), el('hr'), ...sw(CLOTHES, 'c2')]], ['hair', () => [...pics(HAIR, 'style'), el('hr'), ...sw(HAIRS, 'hair')]], ['hat', () => pics(HATS.map((h, i) => i), 'hat')], ['skin', () => sw(SKINS, 'skin')]]
    : [['coat', () => pics(BEASTS[a.kind].coats.map((c, i) => i), 'coat')], ['hat', () => ['no', 'scarf1', 'scarf2', 'bell', 'flowers', ...(BEASTS[a.kind].ride ? ['ride'] : [])].map((p, i) => el('button.pic', { pic: p, style: p === 'no' ? 'background:#d8cfe6' : '', 'aria-label': 'Wear', 'aria-pressed': (a.wear || 0) === i, onclick: () => { set({ wear: i }); } }))]];
  const draw = () => { me.replaceChildren(W.picture(kid ? { look: L(), whole: 1, pose: 'idle+wave', o: { mood: 90 } } : { kind: a.kind, coat: a.coat, g: a.g, whole: 1, pose: 'show', wear: a.wear }, 460, '#ffeaf4')); tabs.replaceChildren(...TABS.map(([p], i) => el('button.btn', { pic: p, 'aria-label': 'Choose', 'aria-pressed': i === tab, onclick: () => { tab = i; Sound.play('tap'); draw(); } }))); opts.replaceChildren(...TABS[tab][1]()); };
  draw(); sheet(el('div.panel', {}, el('div.wardrobe', {}, me, el('div', {}, tabs, opts)), el('button.btn.done', { pic: 'yes', 'aria-label': 'Done', onclick: () => { shut(); select(a); Sound.play('magic'); S.fx('sparkle', a, { big: 1 }); if (changed) say('looks'); a.pose = 'idle'; S.start(a, 'boogie', null); save(); } })));
}

// ---------- Painting and moving ----------
const TINTS = ['bed', 'grandbed', 'sofa', 'rug', 'hide'];
function paint(yes) {
  painting = yes ? 0 : -1; document.body.classList.toggle('painting', yes); const p = $('paints'); p.hidden = !yes; if (!yes) { shut(); faces(); say('looks'); save(); return; } point(null); select(null); W.follow = null; W.look(12.2, 8.5, wide() - 2); say('paint');
  const draw = () => p.replaceChildren(...THEMES.map(([, c], i) => el('button.sw', { style: `background:${c}`, 'aria-label': 'Color', 'aria-pressed': i === painting, onclick: () => { painting = i; Sound.play('pop'); draw(); } })), el('button.btn.done', { pic: 'yes', 'aria-label': 'Done', onclick: () => { Sound.play('good'); paint(false); } })); draw();
}
function dab(x, y) {
  const hit = W.pick(x, y, { actors: false }); if (!hit) return; const it = hit.it; if (it && TINTS.includes(it.k.id)) { it.tint = THEMES[painting][1]; Sound.play('splash'); S.fx('sparkle', it); W.sync(); return; }
  const [px, pz] = it ? S.middle(it) : [hit.x, hit.z], i = S.roomAt(px, pz); if (i < 0) return; const r = S.rooms[i]; if (r.l === painting) r.f = [0, 1, 3, 2, 7, 4, 6][([0, 1, 3, 2, 7, 4, 6].indexOf(r.f) + 1) % 7]; else r.l = painting; Sound.play('splash'); S.fx('sparkle', { x: px, z: pz, y: .6 }, { big: 1 }); W.sync();
}
let edge = 0, cargo = null; // edge: how long somebody has been held at the edge of the screen; cargo: the thing that is being moved
const haul = (x, y) => { const f = W.floorAt(x, y); if (!f) return; const [w, d] = S.size(cargo.it); cargo.x = Math.round(f[0] - w / 2); cargo.z = Math.round(f[1] - d / 2); cargo.ok = !S.blocked(cargo.it.k, cargo.x, cargo.z, cargo.it.r, cargo.it); W.ghostOf(cargo.it.k.id, cargo.x, cargo.z, cargo.it.r, cargo.ok, cargo.it.tint ? { tint: cargo.it.tint } : undefined); W.arrow.visible = false; };

// ---------- Fingers and mouse ----------
const view = $('view'), touch = new Map(); let moved = 0, start = null, two = false, carry = null, at = [0, 0];
view.addEventListener('pointerdown', e => {
  Sound.wake(); idle = 0; if (!on || sheetOpen()) return; try { view.setPointerCapture(e.pointerId); } catch { /* a made-up tap */ } touch.set(e.pointerId, [e.clientX, e.clientY]);
  if (touch.size === 1) { moved = 0; two = false; at = [e.clientX, e.clientY]; start = painting >= 0 ? W.pick(...at, { actors: false }) : W.pick(...at); } else { two = true; start = null; putBack(); }
});
const putBack = () => { if (carry) drop(null); if (cargo) { W.hide(cargo.it, false); W.unghost(); cargo = null; } };
view.addEventListener('pointermove', e => {
  const p = touch.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; moved += Math.abs(dx) + Math.abs(dy); touch.set(e.pointerId, [e.clientX, e.clientY]); at = [e.clientX, e.clientY];
  if (touch.size === 2) { const o = [...touch.entries()].find(([k]) => k !== e.pointerId)[1], a = Math.hypot(p[0] - o[0], p[1] - o[1]), b = Math.hypot(e.clientX - o[0], e.clientY - o[1]); if (a > 10 && b > 10) W.zoom(a / b); W.pan(dx / 2, dy / 2); return; }
  if (touch.size !== 1 || moved < 12 || two) return;
  if (cargo) return haul(...at); if (carry) return; if (start?.a && painting < 0) return lift(start.a); if (start?.it && painting >= 0) { cargo = { it: start.it }; W.hide(start.it, true); Sound.play('pop'); return haul(...at); } W.pan(dx, dy);
});
const up = e => {
  if (!touch.delete(e.pointerId)) return; if (carry) return drop(e.type === 'pointerup' ? [e.clientX, e.clientY] : null);
  if (cargo) { const c = cargo; cargo = null; W.unghost(); W.hide(c.it, false); if (c.ok) { S.move(c.it, c.x, c.z); W.sync(); Sound.play('land'); } else Sound.play('no'); return; }
  if (e.type === 'pointerup' && moved < 12 && !two && !touch.size) tap(e.clientX, e.clientY);
};
view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up); view.addEventListener('contextmenu', e => e.preventDefault()); view.addEventListener('wheel', e => { e.preventDefault(); if (on) W.zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * .004)); }, { passive: false });
for (const n of ['gesturestart', 'dblclick']) document.addEventListener(n, e => e.preventDefault()); addEventListener('resize', () => W?.resize());

const cry = a => Sound.play(a.type === 'p' ? 'talk' : BEASTS[a.kind].sound, .9);
function tap(x, y) {
  if (painting >= 0) return dab(x, y); const hit = W.pick(x, y); point(null); if (!hit) return;
  if (hit.a) { const a = hit.a; cry(a); if (a.task?.user || a.task?.joint) { S.fx('hearts', a); W.follow = a.id; if (sel !== a) select(a); return; } if (a.asleep) { S.fx('zzz', a); return select(a); } S.fx('hearts', a); select(a); return; }
  if (!sel) sel = last || S.people[0]; if (hit.it) { S.fx('sparkle', hit.it); Sound.play('pop'); if (hit.it.egg) return warm(hit.it); if (S.useThing(sel, hit.it)) { W.follow = sel.id; W.chosen = sel.id; if ($('bar').hidden) select(sel); } return; }
  if (hit.x > LOT.x0 && hit.z > LOT.z0 && hit.x < LOT.x1 && hit.z < LOT.z1) { S.walkTo(sel, hit.x, hit.z); W.follow = null; W.chosen = sel.id; S.fx('sparkle', { x: hit.x, z: hit.z, y: .1 }); Sound.play('tap'); }
}
// Picking somebody up, carrying them, and putting them down on something
function lift(a) { S.freeUp(a); a.asleep = false; point(null); select(a, true); W.follow = null; Object.assign(W.want, { x: W.view.x, z: W.view.z, dist: W.view.dist }); a.grab = true; a.pose = a.type === 'p' ? 'jump' : 'swim'; a.on = null; carry = a; Sound.play('whoosh'); cry(a); carrying(0); }
function carrying(dt) {
  const [x, y] = at, m = 34, px = x < m ? 1 : x > innerWidth - m ? -1 : 0, py = y < m ? 1 : y > innerHeight - m ? -1 : 0; edge = px || py ? edge + dt : 0; if (edge > .5) W.pan(px * dt * 260, py * dt * 260);
  const f = W.floorAt(x, y + 24); if (f) { carry.x = Math.max(LOT.x0 + .4, Math.min(LOT.x1 - .5, f[0])); carry.z = Math.max(LOT.z0 + .4, Math.min(LOT.z1 - .5, f[1])); } carry.y = .55; carry.pose = carry.type === 'p' ? 'jump' : 'swim'; carry.dir = W.view.yaw;
  const hit = W.under(x, y, carry), it = hit?.it; if (it && !it.k.flat) { const [w, d] = S.size(it); W.area(it.x, it.z, w, d); } else W.plate.visible = false;
}
function drop(p) {
  const a = carry; carry = null; a.grab = false; a.y = 0; W.plate.visible = false; S.settle(a); a.wait = 2; Sound.play('land'); if (!p) return; const hit = W.under(...p, a);
  if (hit?.a) { S.meet(a, hit.a); if (S.people.some(k => ['ridepet', 'flypet'].includes(k.task?.act) && k.task.user)) say(flies(hit.a) ? 'fly1' : 'ride1'); } else if (hit?.it) { S.useThing(a, hit.it); W.follow = a.id; } if (a.type === 'p') last = a;
  if (tour === 3) tour = 9;
}

// ---------- The clock ----------
let then = performance.now(), hud = 0;
function frame(t) { requestAnimationFrame(frame); if (HOUSE.stopped) return; const ms = t - then; then = t; step(Math.min(.1, ms / 1000)); W.pace(ms); }
function step(dt, draw = true) {
  if (!S) return; const still = sheetOpen() || painting >= 0; if (!still) { if (on || !S.people.length) S.tick(dt * PACE); else S.tick(dt); } if (carry) carrying(dt); if (sync) { sync = false; W.sync(); }
  W.want.dist = Math.max(5.5, Math.min(27, W.want.dist)); W.want.x = Math.max(4, Math.min(21, W.want.x)); W.want.z = Math.max(3, Math.min(18, W.want.z)); W.update(dt, still ? 0 : 1, draw); if (!on) return;
  bubbles(); if ((hud -= dt) < 0) { hud = .25; meters(); } if ((saveAt -= dt) < 0) save(); Sound.around(dt, { night: W.night || 0, weather: 'clear', fire: 0, outside: .7 });
  if (!still && !carry && !talking && !S.dark) { idle += dt; const busy = S.household.some(a => a.task?.user); if (busy) idle = Math.min(idle, 8); if (hints < 4 && idle > (tour < 9 ? 14 : 30) && performance.now() - quietAt > 8000) { help(); idle = -30; hints++; } } // helps, but does not nag
}

// ---------- Beginning ----------
async function begin(saved) {
  $('title').hidden = true;
  if (!saved) {
    say('whoami'); const k = await choose([0, 1, 2, 3, 4, 5].map(i => [{ look: KIDS[i].look, o: { mood: 90 } }, KIDS[i].name])); say(KIDS[k].name + '-hello', 'firstpet');
    const n = await choose([0, 1, 2, 3, 4, 5].map(i => [{ kind: KINDS[i].id, coat: 0, g: .3, pose: 'show' }, KINDS[i].id])); S.addKid(k, 12, 12); const b = S.addPet(n, 0, .3, 11, 12); b.needs = { food: 28, rest: 90, fun: 75, clean: 85 }; Object.assign(S.people[0].needs, { food: 85, rest: 90, fun: 70, clean: 80 }); last = S.people[0]; tour = 1;
  }
  on = true; $('top').hidden = $('faces').hidden = false; top(); W.look(12, 11, 13); if (saved) { last = S.people[0]; select(last); W.want.dist = 18; say('back'); if (S.full) say('back', 'gift'); } else { select(S.pets[0]); W.want.dist = 11; point('food'); S.fx('hearts', sel, { big: 1 }); say(sel.kind + '-hello', 'start', `${sel.kind}-food`, 'tapapple'); } save();
}
try {
  W = new Dollhouse(view); window.HOUSE = { get S() { return S; }, W, step, select, say, begin }; let data = null; try { data = await GameProgress.load(...SAVE); } catch { /* starts fresh */ }
  let home = null; if (data?.v === 1 && data.kids?.length) try { home = Home.from(data); tour = data.tour ?? 9; } catch (e) { console.error(e); } const saved = !!home; if (!home) { home = new Home(); home.build(); } use(home);
  const play = $('play'); play.firstChild.innerHTML = PIC.play; play.disabled = false; play.addEventListener('click', () => { Sound.wake(); Clips.unlock(); Sound.play('good'); begin(saved); }, { once: true }); requestAnimationFrame(frame); window.READY = 1;
} catch (e) { console.error(e); }
