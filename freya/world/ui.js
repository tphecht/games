// Everything around the scene: the bar, the bag, the map, the friend maker and the narrator.
import { W, make, release, remove, detach, attach, place, info, pictureOf, drawThing, burst, feel, changed, height, rand } from './world.js';
import { isBeing, isPerson, tall } from './actors.js';
import { THINGS } from './things.js';
import * as People from './people.js';
import { ready, picture, resolution, E, O, R, P, L, G, star, heart, flower, cloud, many, tint } from './gfx.js';
import { redress, spotOf, voice } from './actions.js';
import { hold, letGo } from './hands.js';
import { sound, wake, setMusic, quieter } from './sound.js';

const $ = id => document.getElementById(id);
const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
let town, bagBtn, friendsBtn, tray, showing = 'bag';
const CHECK = '<svg viewBox="0 0 48 48"><path d="M9 25l11 11 20-24"/></svg>', CROSS = '<svg viewBox="0 0 48 48"><path d="M12 12l24 24M36 12L12 36"/></svg>', CLOSE = `<button class="btn close" aria-label="Close"><svg viewBox="0 0 48 48"><path d="M12 12l24 24M36 12L12 36" stroke="currentColor" stroke-width="7" stroke-linecap="round"/></svg></button>`;

// ---------- the narrator ----------
const synth = window.speechSynthesis;
let turn = 0, quietAt = 0, talking = false;
const pause = seconds => new Promise(done => setTimeout(done, seconds * 1000));
// Only ever one line at a time: a new one stops the one before it. Give it a moment when a fanfare comes first.
export async function say(id, wait = 0) {
  const text = window.WORLD_LINES[id], mine = ++turn;
  synth?.cancel(); Clips.stop();
  talking = true; quieter(true);
  if (wait) { await pause(wait); if (mine !== turn) return; }
  if (await Clips.play([`audio/${id}.mp3`]) === 'failed' && mine === turn && synth) await aloud(text);
  if (mine !== turn) return;
  talking = false; quietAt = performance.now();
  quieter(false);
}
// The device's own voice, for a line that has no recording
const aloud = text => new Promise(done => {
  const voices = synth.getVoices().filter(v => /^en/i.test(v.lang)), u = new SpeechSynthesisUtterance(text);
  u.voice = voices.find(v => /samantha|google us english|natural|ava/i.test(v.name)) || voices[0] || null; u.lang = 'en-US'; u.rate = .9; u.pitch = 1.1;
  u.onend = u.onerror = done; setTimeout(done, 1500 + text.length * 110);
  synth.speak(u);
});
// Has the narrator been silent for a while, with nothing open and nobody in the air?
export const calm = seconds => !talking && performance.now() - quietAt > seconds * 1000 && !isOpen() && tray.hidden && !W.all.some(o => o.drag);

// ---------- little portraits ----------
async function portrait(o, canvas, zoom) {
  const c = canvas.getContext('2d'), keep = { spot: o.spot, m: o.m, pose: o.pose, moodT: o.moodT, grow: o.grow }, [w, h] = [canvas.width, canvas.height];
  const paint = () => {
    const was = [W.c, W.hits, W.env];
    Object.assign(o, { spot: {}, pose: 'stand', grow: 1, moodT: 0 });
    W.c = c; W.hits = []; W.env = {};
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h);
    const t = tall(o) + (zoom ? 0 : 34), s = zoom ? w / 135 / (o.k === 'p' ? People.SIZES[o.who.size] : isWide(o) ? 1.1 : .85) : Math.min(h * .9 / t, w * .94 / (isWide(o) ? 230 : 150));
    if (zoom) c.setTransform(s, 0, 0, s, w / 2 - (isWide(o) ? 70 * s : 0), h * .55 + (o.k === 'p' ? 185 * People.SIZES[o.who.size] : isWide(o) ? tall(o) * .78 : 108) * s);
    else c.setTransform(s, 0, 0, s, w / 2 - (o.k === 'gir' ? 18 * s : 0), h * .95);
    const kids = o.kids; o.kids = kids.filter(k => !isBeing(k) && ['hat', 'face', 'neck', 'back'].includes(k.at.slot));
    const ms = o.kids.map(k => k.m);
    drawThing(o);
    o.kids.forEach((k, i) => { k.m = ms[i]; }); o.kids = kids;
    Object.assign(o, keep); [W.c, W.hits, W.env] = was;
  };
  paint(); await ready(); paint();
}
const isWide = o => o.k === 'uni' || o.k === 'gir';

// ---------- the bag: things to carry between places, and every friend who is somewhere else ----------
export const overBag = p => {
  const x = p[0] / W.dpr, y = p[1] / W.dpr, on = [bagBtn, friendsBtn].some(b => { const r = b.getBoundingClientRect(); return Math.hypot(x - r.x - r.width / 2, y - r.y - r.height / 2) < r.width * .75; }) || (!tray.hidden && y > tray.getBoundingClientRect().top + 10);
  bagBtn.classList.toggle('over', on);
  return on;
};
export function stow(o) {
  for (const k of [...o.kids]) if (isBeing(k)) release(k, 0, 0);
  detach(o); o.place = null; o.rest = true; o.drag = null; o.on = null;
  bagBtn.classList.remove('over');
  sound.puff(); sound.sparkle(); changed();
  if (!tray.hidden) fillTray();
}
// One tray, two buttons: the friends button puts friends first, the bag puts things first
export function toggleBag(open = tray.hidden, first = showing) {
  if (!tray.hidden && open === false && first !== showing) open = true;
  tray.hidden = !open; showing = first;
  bagBtn.setAttribute('aria-expanded', open && first === 'bag'); friendsBtn.setAttribute('aria-expanded', open && first === 'friends');
  if (!open) return sound.close();
  tray.scrollLeft = 0; fillTray(); sound.open();
  if (!told.has(first)) { told.add(first); say(first, .25); }
}
const told = new Set();
// Friends nobody has fetched yet come first, starting with the ones who belong here
const rank = o => place(o) ? 2 : W.place.waiting.some(q => q[0] === o.k && q[1] === o.v) ? 0 : 1;
function fillTray() {
  const x = tray.scrollLeft, friends = W.all.filter(o => isBeing(o) && place(o) !== W.place).sort((a, b) => rank(a) - rank(b)), things = W.all.filter(o => !isBeing(o) && !o.at && !o.place);
  const plus = el('<button class="new" aria-label="Make a new friend"><svg viewBox="0 0 48 48"><path d="M19 6h10v13h13v10H29v13H19V29H6V19h13z"/></svg></button>');
  plus.addEventListener('click', () => openMaker());
  tray.replaceChildren(plus);
  const things2 = things.map(o => { const b = el('<button></button>'), img = new Image(); img.src = picture(pictureOf(o).svg); img.alt = o.k; b.append(img); return pull(b, o); });
  const friends2 = friends.map(o => { const b = el('<button aria-label="Friend"></button>'), c = document.createElement('canvas'); c.width = 208; c.height = 244; b.append(c); portrait(o, c); return pull(b, o); });
  const [one, two] = showing === 'friends' ? [friends2, things2] : [things2, friends2];
  tray.append(...one, ...(one.length && two.length ? [el('<i class="rule"></i>')] : []), ...two);
  tray.scrollLeft = x;
}
// Dragging up out of the tray picks something up. Sideways scrolls. A plain tap drops it into the scene.
function pull(b, o) {
  let from = null;
  const out = () => { detach(o); o.place = W.place; o.rest = false; from = null; };
  b.addEventListener('pointerdown', e => { wake(); from = [e.clientX, e.clientY]; if (e.pointerType === 'mouse') e.preventDefault(); });
  const go = e => { if (!from) return; const dx = e.clientX - from[0], dy = e.clientY - from[1]; if (dy < -9 && -dy > Math.abs(dx) * .7 || e.pointerType === 'mouse' && Math.hypot(dx, dy) > 9) { out(); b.style.opacity = .25; b.style.pointerEvents = 'none'; try { b.releasePointerCapture(e.pointerId); } catch {} hold(e, o); setTimeout(fillLater, 50); } };
  b.addEventListener('pointermove', go);
  b.addEventListener('pointercancel', () => { from = null; });
  b.addEventListener('click', () => { if (!from) return; out(); o.x = W.cam + W.viewW / 2 + rand(-150, 150); o.y = 400; release(o); sound.pop(); fillTray(); });
  return b;
}
let refill = false;
const fillLater = () => { refill = true; };

// ---------- the map ----------
const SPOTS = {
  castle: { x: 50, y: 27, tx: 50, ty: 15, art: () => E(0, 62, 88, 18, '#6cc268') + R(-50, -10, 100, 72, 0, '#f7eeff') + R(24, -10, 26, 72, 0, '#dcc8ee') + [-62, 38].map(x => R(x, -30, 24, 92, 0, '#efe0fa') + P(`M${x - 6}-30L${x + 12}-72L${x + 30}-30Z`, '#ff8fc4')).join('') + R(-17, -50, 34, 60, 0, '#f7eeff') + P('M-25-50L0-100L25-50Z', '#a77bff') + P('M-15 62V34Q0 14 15 34V62Z', '#b8693f') + P('M0-100V-116L20-108Z', '#ffc93c') },
  meadow: { x: 18, y: 36, tx: 24, ty: 40, art: () => E(0, 56, 92, 24, '#7fd06a') + R(-38, 0, 10, 56, 4, '#9a6a42') + O(-33, -16, 32, '#5fbd62') + O(-52, 2, 20, '#53aa57') + O(-14, 2, 20, '#53aa57') + [[-44, -24], [-24, -8], [-36, 4]].map(([x, y]) => O(x, y, 5, '#f2495c')).join('') + P('M10 56V14L40-10L70 14V56Z', '#f25a6a') + P('M4 18L40-14L76 18L70 24L40-2L10 24Z', '#fff') + R(29, 26, 22, 30, 3, '#fff3dc') },
  sweets: { x: 81, y: 36, tx: 76, ty: 40, art: () => E(0, 58, 88, 20, '#ffe3b0') + R(-56, -14, 112, 72, 8, '#fff3f8') + many(6, i => P(`M${-64 + i * 21.3}-22h21.3v20a10.6 10.6 0 0 1-21.3 0Z`, i % 2 ? '#fff' : '#ff6fae')) + R(-10, 18, 26, 40, 5, '#9b6bf0') + R(-46, 14, 28, 24, 5, '#a8ecff') + P('M-14-32L0-4L14-32Z', '#e8a85a', 'transform="translate(0 -22)"') + O(-8, -62, 13, '#ff9ecb') + O(9, -62, 13, '#a8ecd0') + O(0, -76, 13, '#fff1cf') },
  salon: { x: 20, y: 73, tx: 25, ty: 68, art: () => E(0, 58, 88, 20, '#c9a6ff') + R(-54, -30, 108, 88, 10, '#e9dcff') + R(-62, -42, 124, 22, 10, '#9b6bf0') + E(0, 6, 25, 31, '#ffd24a') + E(0, 6, 19, 25, '#e3f6ff') + star(0, -58, 17, '#ffd24a') + G('translate(-38 44) scale(.42)', THINGS.bow.a('0')) + R(34, 6, 8, 52, 3, '#ff6fae') + O(38, 0, 11, '#ff8fc4') },
  lagoon: { x: 80, y: 74, tx: 75, ty: 69, art: () => E(0, 40, 94, 32, '#ffe9b8') + E(8, 46, 72, 22, '#3fb8e0') + E(0, 42, 46, 9, '#8fe3f5') + L('M-56 34Q-66-10-48-46', '#a8794a', 11) + many(5, i => P('M0 0Q26-26 52-4Q24-10 0 0Z', i % 2 ? '#5fbd62' : '#4aa851', `transform="translate(-48 -46) rotate(${-150 + i * 52})"`)) + G('translate(24 42) scale(.62)', People.mermaid('#5fcfa0')) },
  clouds: { x: 50, y: 66, tx: 50, ty: 82, art: () => L('M-80 34A80 80 0 0 1 80 34', '#ff6b8f', 13) + L('M-67 34A67 67 0 0 1 67 34', '#ffd24a', 13) + L('M-54 34A54 54 0 0 1 54 34', '#5fcf80', 13) + L('M-41 34A41 41 0 0 1 41 34', '#5fb8ff', 13) + cloud(-52, 40, .72) + cloud(52, 40, .72) + cloud(0, 48, .9) + star(0, 4, 24, '#ffd24a') + O(-7, 3, 3, '#4b2a5b') + O(7, 3, 3, '#4b2a5b') },
};
export function openMap() {
  if (isOpen()) return;
  letGo(); if (!tray.hidden) toggleBag(false);
  const m = $('map'), upright = innerHeight > innerWidth;
  const at = { castle: [50, 14], meadow: [25, 37], sweets: [75, 37], salon: [25, 63], lagoon: [75, 63], clouds: [50, 86] };
  const island = el(`<div class="island"><svg viewBox="0 0 160 100" preserveAspectRatio="none">${E(80, 52, 78, 47, '#8fdcf7')}${E(80, 51, 73, 43, '#ffe9b8')}${E(80, 50, 69, 39.5, '#9be07f')}${upright ? '' : L('M80 34Q50 40 32 44M80 34Q110 40 128 44M32 44Q30 60 32 72M128 44Q132 60 128 72M32 72Q56 76 80 74Q104 76 128 72', '#fff3cf', 3.4, 'stroke-dasharray="1 6"')}</svg></div>`);
  for (const p of town.PLACES) {
    const s = SPOTS[p.id], [x, y] = upright ? at[p.id] : [s.x, s.y];
    const b = el(`<button class="spot ${p === W.place ? 'here' : ''}" style="left:${x}%;top:${y}%" aria-label="${window.WORLD_LINES[p.id]}"></button>`), img = new Image();
    img.src = picture(s.art(), [-105, -122, 210, 210]); img.alt = '';
    const faces = el('<div class="faces"></div>');
    for (const o of W.all.filter(o => isBeing(o) && place(o) === p).slice(0, 5)) { const c = document.createElement('canvas'); c.width = c.height = 90; faces.append(c); portrait(o, c, true); }
    b.append(img, faces);
    b.addEventListener('click', () => { m.hidden = true; sound.tap(); town.travel(p.id); });
    island.append(b);
  }
  const x = el(CLOSE); x.addEventListener('click', () => { m.hidden = true; sound.close(); });
  m.replaceChildren(island, x);
  m.hidden = false; sound.open(); say('map');
}

// ---------- the friend maker ----------
const face = (skin, inner) => People.head(skin) + People.cheeks(skin, 0) + People.eyes(1) + People.mouths.smile + inner;
const HEAD = [-105, -290, 210, 210];
const TABS = [
  { f: 'hair', icon: () => picture(hairOn(4, 6, '#ffd0ad'), HEAD), n: People.HAIR_STYLES.length, show: (i, w) => `<img alt="" src="${picture(hairOn(i, w.tone, People.SKINS[w.skin]), HEAD)}">` },
  { f: 'tone', icon: () => picture(THINGS.paintbrush.a('1')), n: People.HAIRS.length, show: i => `<i style="background:${People.HAIRS[i]}"></i>` },
  { f: 'skin', icon: () => picture(O(0, 0, 50, '#eeb58a') + O(-17, -8, 6, '#2a1840') + O(17, -8, 6, '#2a1840') + L('M-14 14Q0 26 14 14', '#8a2f4a', 5)), n: People.SKINS.length, show: i => `<i style="background:${People.SKINS[i]}"></i>` },
  { f: 'outfit', icon: () => picture(THINGS.outfit.a('10')), n: People.OUTFITS.length, show: (i, w) => `<img alt="" src="${picture(THINGS.outfit.a(i.toString(36) + w.color))}">` },
  { f: 'color', icon: () => picture(O(-22, 12, 26, '#ff6fae') + O(22, 12, 26, '#4fb3f0') + O(0, -20, 26, '#ffc93c')), n: People.CLOTHES.length, show: i => `<i style="background:${People.CLOTHES[i]};box-shadow:inset 0 0 0 3px #0001"></i>` },
  { f: 'eyes', icon: () => picture(People.eyes(1)), n: 6, show: (i, w) => `<img alt="" src="${picture(People.head(People.SKINS[w.skin]) + People.eyes(i) + People.mouths.smile, [-75, -250, 150, 130])}">` },
  { f: 'extra', icon: () => picture(heart(0, 0, 40, '#ff6fae')), n: 7, show: (i, w) => { const s = People.SKINS[w.skin], t = People.HAIRS[w.tone]; return `<img alt="" src="${picture(People.head(s) + People.cheeks(s, i) + People.beard(i, t) + People.eyes(w.eyes) + People.mouths.smile, [-75, -250, 150, 150])}">`; } },
  { f: 'size', icon: () => picture(R(-40, -26, 18, 26, 6, '#5fcf80') + R(-12, -48, 20, 48, 6, '#4fb3f0') + R(18, -74, 22, 74, 6, '#9b6bf0')), n: 3, show: (i, w) => `<img alt="" src="${picture(G(`scale(${[.6, .85, 1.08][i]})`, whole(w)), [-110, -285, 220, 295])}">` },
];
function hairOn(i, tone, skin) { const h = People.HAIR_STYLES[i](People.HAIRS[tone]); return h.b + face(skin, h.f); }
function whole(w) {
  const skin = People.SKINS[w.skin], c = People.CLOTHES[w.color], k = People.OUTFITS[w.outfit](c), h = People.HAIR_STYLES[w.hair](People.HAIRS[w.tone]);
  return h.b + [-1, 1].map(s => G(`translate(${s * 15} -64) scale(${s} 1)`, People.leg(skin, k))).join('') + k.body + [-1, 1].map(s => G(`translate(${s * 31} -131) rotate(${-s * 12}) scale(${s} 1)`, People.arm(skin, k, c))).join('') + People.head(skin) + People.cheeks(skin, w.extra) + People.beard(w.extra, People.HAIRS[w.tone]) + People.eyes(w.eyes) + People.mouths.smile + h.f;
}
const chance = n => Math.floor(Math.random() * n);
const anyone = () => ({ skin: chance(6), hair: 1 + chance(12), tone: chance(12), outfit: chance(15), color: chance(10), eyes: chance(6), extra: Math.random() < .5 ? 0 : [1, 4, 5, 6][chance(4)], size: 1 });
let model = null;
export function openMaker(o, done) {
  const people = W.all.filter(isPerson);
  if (!o && people.length >= 36) o = people.filter(p => place(p) !== W.place)[0] || people[0]; // a full town: change someone instead
  letGo(); if (!tray.hidden) toggleBag(false);
  const m = $('maker'), who = o ? { ...o.who } : anyone(), stand = document.createElement('canvas');
  let tab = TABS[0];
  model = { k: 'p', who, v: '', kids: o ? o.kids : [], spot: {}, grow: 1, ph: 1, st: 0, pose: 'stand', mood: 'happy', moodT: 0, stand };
  m.innerHTML = '<div class="stand"></div><div class="side"><div class="tabs" role="tablist"></div><div class="options"></div><div class="foot"></div></div>';
  m.querySelector('.stand').append(stand);
  const tabs = m.querySelector('.tabs'), options = m.querySelector('.options'), foot = m.querySelector('.foot');
  const fill = () => {
    [...tabs.children].forEach((b, i) => b.setAttribute('aria-selected', TABS[i] === tab));
    options.replaceChildren(...Array.from({ length: tab.n }, (_, i) => {
      const b = el(`<button aria-label="${tab.f} ${i + 1}" aria-pressed="${who[tab.f] === i}">${tab.show(i, who)}</button>`);
      b.addEventListener('click', () => { who[tab.f] = i; model.kit = null; model.moodT = 1; model.cheer = .6; sound.pop(); for (const q of options.children) q.setAttribute('aria-pressed', q === b); });
      return b;
    }));
  };
  tabs.append(...TABS.map(t => { const b = el(`<button role="tab" aria-label="${t.f}"><img alt="" src="${t.icon()}"></button>`); b.addEventListener('click', () => { tab = t; sound.tap(); options.scrollTop = 0; fill(); }); return b; }));
  const dice = el('<button class="go dice" aria-label="Surprise me"><svg viewBox="0 0 48 48"><path d="M12 5h24a7 7 0 0 1 7 7v24a7 7 0 0 1-7 7H12a7 7 0 0 1-7-7V12a7 7 0 0 1 7-7z"/><g fill="#ffb52e"><circle cx="15" cy="15" r="4"/><circle cx="33" cy="15" r="4"/><circle cx="24" cy="24" r="4"/><circle cx="15" cy="33" r="4"/><circle cx="33" cy="33" r="4"/></g></svg></button>');
  dice.addEventListener('click', () => { Object.assign(who, anyone(), o ? { size: who.size } : {}); model.kit = null; model.cheer = .8; sound.crank(); fill(); });
  const no = el(`<button class="go no" aria-label="Never mind">${CROSS}</button>`), yes = el(`<button class="go" aria-label="Done">${CHECK}</button>`);
  const shut = () => { m.hidden = true; model = null; };
  no.addEventListener('click', () => { shut(); sound.close(); });
  yes.addEventListener('click', () => {
    shut();
    let p = o;
    if (o) redress(o, People.write(who)); else { p = make('p', People.write(who), W.cam + W.viewW / 2, 330); release(p, 0, 0); say('hello', .9); }
    p.cheer = 1.6; feel(p, 'star', 2.5); burst('confetti', ...(o ? spotOf(p) : [p.x, p.y - 100]), 30); sound.tada(); changed(); done?.(p);
  });
  foot.append(no, dice, yes);
  fill();
  m.hidden = false; say(o ? 'makeover' : 'newfriend');
}
function drawModel() {
  const { stand } = model, r = stand.getBoundingClientRect(), w = Math.round(r.width * W.dpr), h = Math.round(r.height * W.dpr);
  if (!w) return;
  if (stand.width !== w || stand.height !== h) { stand.width = w; stand.height = h; }
  const c = stand.getContext('2d'), s = Math.min(h / 350, w / 230), was = [W.c, W.hits, W.env];
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.setTransform(s, 0, 0, s, w / 2, h * .9);
  W.c = c; W.hits = []; W.env = {};
  const all = model.kids, ms = all.map(k => k.m); model.kids = all.filter(k => !isBeing(k));
  drawThing(model);
  all.forEach((k, i) => { k.m = ms[i]; }); model.kids = all;
  [W.c, W.hits, W.env] = was;
  for (const k of ['moodT', 'cheer']) if (model[k] > 0) model[k] -= .016;
}

// ---------- the rest ----------
export const isOpen = () => !$('title').hidden || !$('map').hidden || !$('maker').hidden || !$('ask').hidden;
export const curtain = on => new Promise(done => { $('curtain').classList.toggle('on', on); setTimeout(done, 380); });
export const arrived = () => { if (!tray.hidden) fillTray(); };
export function tick() {
  if (model) drawModel();
  const dragging = W.all.some(o => o.drag);
  bagBtn.classList.toggle('ready', dragging);
  if (!dragging) { bagBtn.classList.remove('over'); if (refill) { refill = false; if (!tray.hidden) fillTray(); } }
}
export function title() { $('title').hidden = false; }
function askTidy() {
  const box = $('ask'), card = el(`<div>${$('tidy-btn').innerHTML}<p></p></div>`), no = el(`<button class="go no" aria-label="No">${CROSS}</button>`), yes = el(`<button class="go" aria-label="Yes, tidy up">${CHECK}</button>`);
  no.addEventListener('click', () => { box.hidden = true; sound.close(); });
  yes.addEventListener('click', () => { box.hidden = true; town.tidy(); });
  card.lastElementChild.append(no, yes);
  box.replaceChildren(card); box.hidden = false; letGo(); say('tidy');
}
export function setup(parts) {
  town = parts; bagBtn = $('bag-btn'); friendsBtn = $('friends-btn');
  friendsBtn.addEventListener('click', () => { wake(); toggleBag(tray.hidden, 'friends'); });
  tray = $('tray');
  bagBtn.addEventListener('click', () => { wake(); toggleBag(tray.hidden, 'bag'); });
  $('map-btn').addEventListener('click', () => { wake(); openMap(); });
  $('tidy-btn').addEventListener('click', askTidy);
  const music = $('music-btn');
  music.addEventListener('click', () => { wake(); W.music = !W.music; setMusic(W.music); music.setAttribute('aria-pressed', W.music); changed(); });
  $('play').addEventListener('click', () => {
    wake(); Clips.unlock();
    $('title').hidden = true; $('bar').hidden = false;
    W.started = true; setMusic(W.music); music.setAttribute('aria-pressed', W.music);
    sound.tada(); say('welcome', 1);
  });
}
