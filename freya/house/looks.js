// Makes Violet's Wildhearth look like a bright dollhouse for Freya. The bodies, furniture and house builder are imported
// from violet/wildhearth and only changed here, in this page's memory, so nothing about Violet's game is different.
//
// Saved games store places in KIDS, KINDS, HATS and in the color lists, so only add at the end of each.
import * as T from '../../violet/wildhearth/lib/three.js';
import { Shape, mix, col } from '../../violet/wildhearth/geo.js';
import { KINDS as BODIES, Beast } from '../../violet/wildhearth/beasts.js';
import { BEASTS, KIND_IDS } from '../../violet/wildhearth/beasts-data.js';
import { Person } from '../../violet/wildhearth/people.js';
import { SKINS, HAIRS, EYES, CLOTHES } from '../../violet/wildhearth/people-data.js';
import { FLOORS, WALLS } from '../../violet/wildhearth/catalog.js';
import { thingMat } from '../../violet/wildhearth/things.js';

const fill = (list, items) => list.splice(0, list.length, ...items);
fill(SKINS, ['#ffdcc2', '#f2bd94', '#d79a6c', '#a86f47', '#7b4c30', '#573624']);
fill(HAIRS, ['#2b1f24', '#5b3626', '#a55f2e', '#f0c25c', '#e2703a', '#ff8fc6', '#a67bf0', '#57c4e8']);
fill(EYES, ['#4a2f22', '#3f8fd0', '#4aa86a']);
fill(CLOTHES, ['#ff7eb6', '#a67bf0', '#4fb8f0', '#58cfa0', '#ffc83d', '#ff6b6b', '#ffffff', '#7a62c9']);

// Rooms: a wall and a floor that go together, and a color for soft furniture
export const THEMES = [['#ffc4dd', '#ff8fbf'], ['#d5c4ff', '#a583f2'], ['#b5e4ff', '#58b8f2'], ['#bdf0d4', '#4fc794'], ['#ffe2a0', '#ffc22e'], ['#ffd2b0', '#ff9a5c'], ['#fff6ee', '#e9a9c9'], ['#a9b4f5', '#6b78e0']];
fill(WALLS, THEMES.map(([c], i) => ({ id: 'paper' + i, name: '', c })));
const TILES = { oak: '#f3d3a6', dark: '#eab4cb', stone: '#d9d0f2', tile: '#8ed8f0', moss: '#8fd675', check: '#ffd2e6', night: '#c4b4ff', red: '#f5b196' };
for (const f of FLOORS) f.c = TILES[f.id] || f.c;

// ---------- Pets ----------
Object.assign(BODIES.dog, { H: .34, L: .36, R: .115, W: .1, P: .105, neck: [.14, .9, .085, .076], head: [.108, .07, .046], leg: [.046, .03, .038], tail: [.3, .03, .5, 'plume'], shaggy: 0 });
Object.assign(BODIES.unicorn, { H: .74, L: .62, neck: [.36, 1.05, .14, .095], head: [.145, .13, .08], leg: [.08, .038, .054] });
Object.assign(BODIES.pony, { H: .7, L: .62, neck: [.32, .95, .15, .1], head: [.145, .14, .085], leg: [.085, .042, .056] });
Object.assign(BODIES.ember, { L: .5, neck: [.36, 1.05, .1, .07], head: [.125, .11, .055], tail: [.75, .08, .1, 'spade'], leg: [.08, .042, .056], claws: 0, slit: 0 });
BODIES.giraffe = { H: .98, L: .56, R: .175, W: .15, P: .16, neck: [.86, 1.24, .125, .08], head: [.125, .12, .065], leg: [.075, .036, .05], tail: [.45, .02, -1.0, 'tuft'], ears: 'cat', hoof: 1 };
const coat = (base, back, belly, o) => ({ base, back, belly, eye: '#3a2440', name: base, ...o });
const COATS = {
  unicorn: [coat('#ffffff', '#f2e6ff', '#ffffff', { mane: '#ff8fc8', mane2: '#c39bff', horn: '#ffd24a', hoof: '#c39bff', eye: '#7a4fd0' }), coat('#ffd3e8', '#ffb3d6', '#fff0f8', { mane: '#a67bf0', mane2: '#7fd4ff', horn: '#ffe27a', hoof: '#a67bf0' }), coat('#cfeaff', '#a8d6ff', '#f2faff', { mane: '#ffd24a', mane2: '#ff9ecb', horn: '#ffffff', hoof: '#5fb0f0' }), coat('#dccbff', '#bfa3fb', '#f6f0ff', { mane: '#58d6b0', mane2: '#fff08a', horn: '#ffd24a', hoof: '#7a5fd0' })],
  giraffe: [coat('#ffd36b', '#f7bd45', '#fff0c4', { pattern: 'spots', mark: '#c9782f', dorsal: .25 }), coat('#ffc0dc', '#ff9fc9', '#fff0f8', { pattern: 'spots', mark: '#e0609c', dorsal: .25 }), coat('#c9f0b4', '#a5e08c', '#f4ffe9', { pattern: 'spots', mark: '#4fae6a', dorsal: .25 }), coat('#bfe4ff', '#96d0fb', '#f0faff', { pattern: 'spots', mark: '#4a8fe0', dorsal: .25 })],
  cat: [coat('#ffae5e', '#f08a34', '#fff0dc', { pattern: 'tabby', eye: '#4aa86a' }), coat('#fff8ef', '#ffe3cf', '#ffffff', { eye: '#4fa8e8' }), coat('#a9b2c9', '#828da8', '#f0f3fa', { pattern: 'tabby', eye: '#e8b020' }), coat('#4a4360', '#332d48', '#6d6488', { face: '#4a4360', eye: '#ffe066' }), coat('#ffb8d8', '#ff93c0', '#fff0f7', { eye: '#7a4fd0' })],
  dog: [coat('#f0b468', '#dd9544', '#ffe9c9'), coat('#fff5e6', '#f3dcc0', '#ffffff', { pattern: 'patch', mark: '#a8693a' }), coat('#8a5a3a', '#6b4128', '#d9a878', { eye: '#2a1712' }), coat('#c5cbe0', '#9ba5c4', '#f5f7ff')],
  rabbit: [coat('#ffffff', '#f3e8f2', '#ffffff', { eye: '#d0508a' }), coat('#d9a877', '#bd875a', '#fff0df'), coat('#ffc4dd', '#ff9fc8', '#fff4fa'), coat('#b9b4cc', '#958fae', '#f0eef8')],
  ember: [coat('#8fdc7a', '#4fb35a', '#f6ffd0', { accent: '#ffb347', accent2: '#ff8f5c', horn: '#fff0c4', eye: '#5a3a90' }), coat('#ff9ecb', '#e8649f', '#fff0e0', { accent: '#c39bff', accent2: '#a67bf0', horn: '#fff6d6', eye: '#5a3a90' }), coat('#7fc4ff', '#4a90e0', '#eafaff', { accent: '#ffd24a', accent2: '#ffb347', horn: '#fff6d6', eye: '#5a3a90' }), coat('#c39bff', '#8f62dc', '#fbeeff', { accent: '#6fe0c0', accent2: '#4fc0a0', horn: '#fff0c4', eye: '#3a2470' })],
  pony: [coat('#d99a5f', '#c07f44', '#f3cba0', { mane: '#fff0d0', mane2: '#ffd98f', sock: '#ffffff', blaze: '#ffffff' }), coat('#fff3e0', '#f2dcc0', '#ffffff', { mane: '#ff8fc6', mane2: '#ffc0e0' }), coat('#9a6a55', '#7a4f3e', '#c79a84', { mane: '#57c4e8', mane2: '#a8e4ff', blaze: '#ffffff' })],
  wingcat: [coat('#d5c4ff', '#b49af8', '#ffffff', { wing: '#ffffff', wingTip: '#ffb0d8', eye: '#3f9fd8' }), coat('#fff8ef', '#ffe3cf', '#ffffff', { wing: '#ffd3e8', wingTip: '#ff8fc6', eye: '#4aa86a' }), coat('#ffc27a', '#f2a04a', '#fff3e0', { wing: '#fff0c4', wingTip: '#ffc83d', eye: '#4aa86a' })],
  fox: [coat('#ff9147', '#e87025', '#fff4e6', { dorsal: .2, eye: '#4a2a1a' }), coat('#ffffff', '#dfe8fa', '#ffffff', { eye: '#4a8fe0' }), coat('#ffa8cf', '#f57fb4', '#fff4fa', { dorsal: .2 })],
  owl: [coat('#b98a5e', '#946a42', '#ffe9c6', { face: '#fff3dc', wing: '#a67848', wingTip: '#7d5630', eye: '#ffb52e' }), coat('#ffffff', '#dfe6f5', '#ffffff', { face: '#ffffff', wing: '#eef2ff', wingTip: '#a9b8e0', eye: '#ffc83d' }), coat('#c9b0ff', '#a383ee', '#f6efff', { face: '#fff4ff', wing: '#b598fa', wingTip: '#7f5fd0', eye: '#ffc83d' })],
};
BEASTS.giraffe = { ...BEASTS.pony, talent: 'none', sound: 'hum' };
KIND_IDS.push('giraffe');
// ride: can be ridden once it is grown     up: it flies then
export const KINDS = [
  { id: 'unicorn', size: 1.08, baby: .6 }, { id: 'giraffe', size: 1.06, baby: .58 }, { id: 'cat', size: 1.3, baby: .7 }, { id: 'dog', size: 1.35, baby: .68 }, { id: 'rabbit', size: 1.5, baby: .7 },
  { id: 'ember', size: 1.35, baby: .5 }, { id: 'pony', size: 1.08, baby: .6 }, { id: 'wingcat', size: 1.35, baby: .68 }, { id: 'fox', size: 1.35, baby: .68 }, { id: 'owl', size: 1.45, baby: .72 },
];
for (const k of KINDS) { fill(BEASTS[k.id].coats, []); BEASTS[k.id].coats = COATS[k.id]; Object.assign(BEASTS[k.id], { size: k.size, baby: k.baby }); }
export const rideable = b => !!BEASTS[b.kind].ride && b.g >= 1;

// ---------- Children ----------
// name is only used for the recording that belongs to them
const kid = (name, skin, hair, style, eyes, outfit, c1, c2, hat = 0) => ({ name, look: { folk: 0, skin, hair, style, eyes, outfit, c1, c2, hat } });
export const KIDS = [
  kid('rosie', 0, 3, 2, 1, 1, 0, 6, 1), kid('lily', 3, 0, 5, 0, 1, 1, 4, 1), kid('max', 1, 1, 0, 0, 2, 2, 7), kid('poppy', 0, 4, 4, 2, 1, 3, 6, 2),
  kid('leo', 4, 0, 0, 0, 0, 4, 2), kid('ruby', 5, 0, 7, 0, 1, 5, 4, 1), kid('finn', 0, 3, 6, 1, 2, 3, 7), kid('daisy', 1, 5, 3, 1, 1, 4, 0, 3),
];
export const DRESSES = [1, 3, 0, 2], HAIR = [2, 4, 3, 1, 5, 7, 0, 6]; // the outfits and hair styles to pick from

export const HATS = ['none', 'crown', 'bow', 'flowers', 'horn', 'ears'];
const hats = new Map();
function hatGeo(i) {
  if (hats.has(i)) return hats.get(i);
  const s = new Shape(), PI = Math.PI, gold = '#ffcb3d';
  if (HATS[i] === 'crown') { s.lathe(0, 0, 0, [[.098, 0], [.108, .05], [.1, .05], [.092, 0]], gold, { n: 20 }); for (let k = 0; k < 7; k++) { const a = k / 7 * PI * 2, x = Math.sin(a) * .103, z = Math.cos(a) * .103; s.loft([{ p: [x, .03, z], r: .026 }, { p: [x * 1.12, .12, z * 1.12], r: .003 }], { n: 6, k: 1, c: gold }); s.ball(x * 1.13, .125, z * 1.13, .015, k % 2 ? '#ff6fae' : '#8fd8ff', { n: 7, k: 5 }); } s.ball(0, .035, .112, .02, '#ff4f95', { n: 8, k: 6 }); }
  if (HATS[i] === 'bow') { for (const x of [1, -1]) s.ball(x * .055, .03, .02, .05, '#ff5fa4', { ry_: .042, rz_: .024 }); s.ball(0, .03, .03, .024, '#ffd24a'); }
  if (HATS[i] === 'flowers') for (let k = 0; k < 10; k++) { const a = k / 10 * PI * 2; s.ball(Math.sin(a) * .125, .0, Math.cos(a) * .125, .032, ['#ff8fc6', '#ffd24a', '#ffffff', '#a67bf0'][k % 4], { ry_: .024, n: 7, k: 5 }); }
  if (HATS[i] === 'horn') s.loft(Array.from({ length: 10 }, (_, k) => ({ p: [0, -.02 + k * .022, .07 + k * .008], r: Math.max(.002, .034 * (1 - k / 9) * (k % 2 ? 1.12 : .92)), c: mix('#ffcb3d', '#fff3b8', k / 9) })), { n: 9, k: 1 });
  if (HATS[i] === 'ears') for (const x of [1, -1]) { s.ball(x * .06, .1, 0, .034, '#ffffff', { ry_: .11, rz_: .022 }); s.ball(x * .06, .1, .012, .02, '#ff9ecb', { ry_: .085, rz_: .016 }); }
  const g = s.build(); hats.set(i, g); return g;
}
const HIGH = .75, WIDE = .86, BIG = 1.5; // how tall a child is next to Violet's grown-ups, and how big the head is
const update = Person.prototype.update;
Person.prototype.update = function (dt, t, name, o = {}) {
  update.call(this, dt, t, name, o);
  const B = this.bone, h = this.look.hat || 0;
  // Portraits are framed for a grown-up's head, so there the whole child is moved into the frame
  if (o.portrait) { this.mesh.scale.setScalar(o.portrait === 'face' ? .68 : .84); this.mesh.position.y = o.portrait === 'face' ? .385 : 0; } else this.mesh.scale.set(WIDE, HIGH, WIDE);
  if (o.portrait) B.head.scale.set(BIG * 1.12, BIG, BIG * 1.05); else B.head.scale.set(BIG * 1.08, BIG * WIDE / HIGH * .94, BIG);
  for (const e of [B.eyeL, B.eyeR]) { e.scale.x = 1.22; e.scale.y *= 1.32; }
  if (this.hat !== h) { this.hatMesh?.removeFromParent(); this.hat = h; if (h) { const m = this.hatMesh = new T.Mesh(hatGeo(h), thingMat); m.castShadow = true; m.position.set(HATS[h] === 'bow' ? .075 : 0, HATS[h] === 'flowers' ? .205 : HATS[h] === 'horn' ? .205 : .235, HATS[h] === 'bow' ? .03 : -.01); if (HATS[h] === 'bow') m.rotation.z = -.5; B.head.add(m); } }
};
// The heavy eyelids of Violet's creatures are left out: they are the only balls with these measurements
const ball = Shape.prototype.ball;
Shape.prototype.ball = function (x, y, z, r, c, o = {}) { return o.n === 12 && o.k === 6 && o.flat && Math.abs((o.rz_ || 0) / r - .72 / 1.22) < .001 ? this : ball.call(this, x, y, z, r, c, o); };
// Small round ears: next to the big head the grown-ups' ears look pointed
const loft = Shape.prototype.loft;
Shape.prototype.loft = function (l, o) { const [p, q] = l; if (l.length === 3 && p.rx === .03 && p.ry === .016 && q.rx === .026 && q.ry === .012) { const m = p.p.map((v, i) => v * .75 + q.p[i] * .25); return ball.call(this, ...m, .024, o.c, { rz_: .014, ry_: .027, n: 10, k: 7 }); } return loft.call(this, l, o); };
const move = Beast.prototype.update, eyes = new Map();
// Big round shiny eyes in place of the sharp ones
const eyeGeo = color => { if (!eyes.has(color)) { const s = new Shape(); s.ball(0, 0, 0, 1, (x, y) => mix('#1d1326', color, Math.max(0, .25 - y * 1.6)), { rz_: .6, n: 18, k: 12, flat: 1 }); s.ball(.3, .38, .42, .34, '#ffffff', { rz_: .16, n: 10, k: 7, flat: 1 }); s.ball(-.3, -.3, .5, .15, '#ffffff', { rz_: .08, n: 8, k: 5, flat: 1 }); eyes.set(color, s.build()); } return eyes.get(color); };
Beast.prototype.update = function (dt, t, name, o) {
  move.call(this, dt, t, name, o); if (!this.eyes) return;
  for (const [i, e] of [this.bone.eyeL, this.bone.eyeR].entries()) { this.eyes[i].scale.y = this.eyes[i].scale.x * Math.max(.1, Math.min(1.22, e.scale.y * 1.5)); e.scale.setScalar(.01); }
};
const addEyes = body => {
  const k = body.k, hr = k.head[0], er = hr * (k.disc ? .34 : k.hoof ? .3 : k.angular ? .33 : .37), out = k.disc ? .25 : k.angular || k.hoof ? 1.0 : .55;
  body.eyes = [body.bone.eyeL, body.bone.eyeR].map((b, i) => { const x = i ? -1 : 1, m = new T.Mesh(eyeGeo(body.color), eyeMat); m.position.copy(b.position); m.position.x += x * Math.sin(out) * er * .3; m.position.z += Math.cos(out) * er * .3; m.position.y += er * .2; m.rotation.y = x * out; m.scale.setScalar(er); body.bone.head.add(m); return m; });
};
const eyeMat = new T.MeshBasicMaterial({ vertexColors: true });
const grow = Beast.prototype.grow;
let knobs; const IRIS = { unicorn: '#9b6bf0', cat: '#4fae7a', wingcat: '#4fa8e8', ember: '#ffb52e', owl: '#ffb52e', rabbit: '#d0608a', fox: '#c9782f' };
// Big patches with light lines between them
function patches(geo, coat) {
  const p = geo.attributes.position, a = geo.attributes.color, mark = col(coat.mark), size = .15, hash = (x, y, z, k) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + k * 57.3) * 43758.5; return s - Math.floor(s); };
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (y < .42 || y > 2.02 || a.getX(i) < .5) continue; let d1 = 9, d2 = 9; const [X, Y, Z] = [x, y, z].map(v => Math.floor(v / size));
    for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) for (let w = -1; w < 2; w++) { const q = [X + u, Y + v, Z + w], d = Math.hypot((q[0] + .2 + hash(...q, 1) * .6) * size - x, (q[1] + .2 + hash(...q, 2) * .6) * size - y, (q[2] + .2 + hash(...q, 3) * .6) * size - z); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
    if (d2 - d1 > .028) a.setXYZ(i, mark.r, mark.g, mark.b);
  }
}
Beast.prototype.grow = function (g) {
  grow.call(this, g); this.headBig = (1 + (1 - g) * .4) * (this.k.hoof ? 1.16 : 1.22); if (!this.eyes) { this.color = IRIS[this.kind] || '#8a5a3a'; addEyes(this); }
  if (this.kind === 'giraffe' && !this.knobs) {
    if (!knobs) { const s = new Shape(), r = .125; for (const x of [1, -1]) { s.cyl(x * r * .4, r * 1.05, r * .1, r * .1, r * .75, '#f7bd45', { n: 7 }); s.ball(x * r * .4, r * 1.9, r * .1, r * .19, '#a8622a', { n: 9, k: 7 }); } knobs = s.build(); }
    this.knobs = new T.Mesh(knobs, thingMat); this.knobs.castShadow = true; patches(this.mesh.geometry, this.coat || COATS.giraffe[0]); this.bone.head.add(this.knobs);
  }
};

// ---------- Colors ----------
const done = new WeakSet(), hsl = {}, c = new T.Color(), SRGB = T.SRGBColorSpace, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
// Wood turns white and honey, stone turns lilac, and everything else gets brighter
export function candy(geo, kind = 'thing') {
  if (!geo?.attributes.color || done.has(geo)) return geo; done.add(geo); const a = geo.attributes.color;
  for (let i = 0; i < a.count; i++) {
    const r = a.getX(i), g = a.getY(i), b = a.getZ(i); if (Math.max(r, g, b) > 1.01) continue; // it glows
    c.setRGB(r, g, b).getHSL(hsl, SRGB); let { h, s, l } = hsl; const brown = h > .03 && h < .125 && s < .68;
    if (kind === 'ground') { if (h > .16 && h < .45) { h = .27 + (h - .27) * .4; s = clamp(s * 1.35, .4, .62); l = clamp(l * 1.25 + .1, 0, .66); } else { h = .1; s = .55; l = clamp(l * .9 + .38, 0, .84); } }
    else if (kind === 'tree') { if (h > .16 && h < .5) { s = clamp(s * 1.25, .35, .6); l = clamp(l * 1.15 + .12, 0, .72); } else l = clamp(l + .12, 0, .85); }
    else if (kind === 'trim') { h = .92; s = .5; l = .9 + l * .08; }
    else if (brown) { if (l < .36) { h = .93; s = .55; l = .76 + l * .3; } else { h = .095; s = .75; l = clamp(.6 + l * .42, 0, .95); } }
    else if (s < .14 && l < .82) { h = .72; s = .42; l = .66 + l * .3; }
    else if (l < .88) { s = clamp(s * 1.35, 0, .9); l = clamp(l * .8 + .24, 0, .92); }
    c.setHSL(h, s, l, SRGB); a.setXYZ(i, c.r, c.g, c.b);
  }
  a.needsUpdate = true; return geo;
}
export { T, col };
