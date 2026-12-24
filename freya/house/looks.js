// Makes Violet's Wildhearth look like a bright dollhouse for Freya. The bodies, furniture and house builder are imported
// from violet/wildhearth and only changed here, in this page's memory, so nothing about Violet's game is different.
//
// Saved games store places in KIDS, KINDS, HATS and in the color lists, so only add at the end of each.
import * as T from '../../violet/wildhearth/lib/three.js';
import { Shape, mix, col } from '../../violet/wildhearth/geo.js';
import { KINDS as BODIES, Beast } from '../../violet/wildhearth/beasts.js';
import { BEASTS, KIND_IDS } from '../../violet/wildhearth/beasts-data.js';
import { Person, personPose } from '../../violet/wildhearth/people.js';
import { KID, kidBody, moveKid, shut, PETS, petBody, toyMat } from './bodies.js';
import { SKINS, HAIRS, EYES, CLOTHES, STYLES, OUTFITS } from '../../violet/wildhearth/people-data.js';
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
for (const id in PETS) BODIES[id] = PETS[id];
const coat = (base, back, belly, o) => ({ base, back, belly, eye: '#3a2440', name: base, ...o });
const COATS = {
  unicorn: [coat('#ffffff', '#f2e6ff', '#ffffff', { mane: '#ff8fc8', mane2: '#c39bff', horn: '#ffd24a', hoof: '#c39bff', eye: '#7a4fd0' }), coat('#ffd3e8', '#ffb3d6', '#fff0f8', { mane: '#a67bf0', mane2: '#7fd4ff', horn: '#ffe27a', hoof: '#a67bf0' }), coat('#cfeaff', '#a8d6ff', '#f2faff', { mane: '#ffd24a', mane2: '#ff9ecb', horn: '#ffffff', hoof: '#5fb0f0' }), coat('#dccbff', '#bfa3fb', '#f6f0ff', { mane: '#58d6b0', mane2: '#fff08a', horn: '#ffd24a', hoof: '#7a5fd0' })],
  giraffe: [coat('#ffd36b', '#f7bd45', '#fff0c4', { pattern: 'spots', mark: '#c9782f', dorsal: .25 }), coat('#ffc0dc', '#ff9fc9', '#fff0f8', { pattern: 'spots', mark: '#e0609c', dorsal: .25 }), coat('#c9f0b4', '#a5e08c', '#f4ffe9', { pattern: 'spots', mark: '#4fae6a', dorsal: .25 }), coat('#bfe4ff', '#96d0fb', '#f0faff', { pattern: 'spots', mark: '#4a8fe0', dorsal: .25 })],
  cat: [coat('#ffae5e', '#f08a34', '#fff0dc', { pattern: 'tabby', eye: '#4aa86a' }), coat('#fff8ef', '#ffe3cf', '#ffffff', { eye: '#4fa8e8' }), coat('#a9b2c9', '#828da8', '#f0f3fa', { pattern: 'tabby', eye: '#e8b020' }), coat('#4a4360', '#332d48', '#6d6488', { face: '#4a4360', eye: '#ffe066' }), coat('#ffb8d8', '#ff93c0', '#fff0f7', { eye: '#7a4fd0' })],
  dog: [coat('#f0b468', '#dd9544', '#ffe9c9'), coat('#fff5e6', '#f3dcc0', '#ffffff', { pattern: 'patch', mark: '#a8693a' }), coat('#8a5a3a', '#6b4128', '#d9a878', { eye: '#2a1712' }), coat('#c5cbe0', '#9ba5c4', '#f5f7ff')],
  rabbit: [coat('#ffffff', '#f3e8f2', '#ffffff', { eye: '#5a8fe0' }), coat('#d9a877', '#bd875a', '#fff0df'), coat('#ffc4dd', '#ff9fc8', '#fff4fa'), coat('#b9b4cc', '#958fae', '#f0eef8')],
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
  { id: 'unicorn', size: 1.32, baby: .66 }, { id: 'giraffe', size: 1.38, baby: .64 }, { id: 'cat', size: 1.35, baby: .78 }, { id: 'dog', size: 1.42, baby: .76 }, { id: 'rabbit', size: 1.4, baby: .78 },
  { id: 'ember', size: 1.72, baby: .56 }, { id: 'pony', size: 1.32, baby: .66 }, { id: 'wingcat', size: 1.38, baby: .78 }, { id: 'fox', size: 1.38, baby: .78 }, { id: 'owl', size: 1.35, baby: .78 },
];
for (const k of KINDS) { fill(BEASTS[k.id].coats, []); BEASTS[k.id].coats = COATS[k.id]; Object.assign(BEASTS[k.id], { size: k.size, baby: k.baby }); }
// The animal builder copies the coat it is given, and that is how the new bodies below learn which one it was
let worn; for (const id in COATS) for (const c of COATS[id]) Object.defineProperty(c, 'asked', { enumerable: true, get() { worn = c; } });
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
const hats = new Map(), HAT_AT = { crown: [0, .535, -.03, -.08, 0], bow: [.165, .5, .06, 0, -.55], flowers: [0, .43, -.01, -.16, 0], horn: [0, .5, .1, .3, 0], ears: [0, .5, -.02, 0, 0] };
// Drawn around the place where they sit on the head
function hatGeo(i) {
  if (hats.has(i)) return hats.get(i);
  const s = new Shape(), PI = Math.PI, gold = '#ffc93a', pale = '#ffe48f', name = HATS[i];
  if (name === 'crown') { s.loft([{ p: [0, -.02, 0], r: .15 }, { p: [0, .015, 0], r: .158 }, { p: [0, .05, 0], r: .155 }], { n: 40, k: 3, c: gold, up: [0, 0, 1], open: 1 }); s.loft([{ p: [0, .05, 0], r: .15 }, { p: [0, -.02, 0], r: .145 }], { n: 40, k: 2, c: '#e8a21f', up: [0, 0, 1], open: 1 }); for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2, x = Math.sin(a), z = Math.cos(a); s.loft([{ p: [x * .15, .02, z * .15], rx: .085, ry: .016 }, { p: [x * .158, .08, z * .158], rx: .045, ry: .014 }, { p: [x * .164, .12, z * .164], r: .013 }], { n: 14, k: 4, c: gold, up: [x, 0, z] }); s.ball(x * .165, .14, z * .165, .026, pale, { n: 12, k: 9 }); s.ball(x * .163, .035, z * .163, .021, ['#ff5fa4', '#58b8f2', '#a67bf0'][k % 3], { n: 12, k: 8 }); } }
  if (name === 'bow') { for (const x of [1, -1]) s.loft([{ p: [x * .01, 0, 0], r: .024 }, { p: [x * .065, .012, 0], rx: .036, ry: .06 }, { p: [x * .115, .018, 0], rx: .04, ry: .075 }, { p: [x * .135, .018, 0], rx: .02, ry: .04 }], { n: 18, k: 5, c: '#ff5fa4' }); s.ball(0, .004, .008, .034, '#ff8fc2', { n: 14, k: 10 }); }
  if (name === 'flowers') for (let k = 0; k < 9; k++) { const a = k / 9 * PI * 2, big = k % 2 ? 1 : .82; s.at(Math.sin(a) * .285, 0, Math.cos(a) * .275, () => { for (let q = 0; q < 5; q++) s.ball(Math.sin(q * 1.257) * .032 * big, Math.cos(q * 1.257) * .032 * big, 0, .026 * big, ['#ff8fc6', '#ffffff', '#a67bf0'][k % 3], { rz_: .014, n: 10, k: 7 }); s.ball(0, 0, .012, .017 * big, '#ffcf3f', { n: 10, k: 7 }); s.ball(.05, -.012, -.006, .026, '#6fcf7a', { ry_: .015, rz_: .01, n: 8, k: 6 }); }, { ry: a, rx: -.35 }); }
  if (name === 'horn') s.loft(Array.from({ length: 22 }, (_, k) => { const t = k / 21; return { p: [0, t * .25, 0], r: .042 * (1 - t * .88) * (1 + .1 * Math.sin(t * 26)), c: mix(gold, '#ffffff', .3 + .25 * Math.sin(t * 26)) }; }), { n: 16, k: 2, up: [0, 0, 1] });
  if (name === 'ears') { for (const x of [1, -1]) s.at(x * .11, .02, 0, () => { s.loft([{ p: [0, 0, 0], rx: .045, ry: .026 }, { p: [0, .11, 0], rx: .062, ry: .03 }, { p: [0, .22, -.01], rx: .05, ry: .024 }, { p: [0, .275, -.02], r: .012 }], { n: 20, k: 5, c: '#ffffff', up: [0, 0, 1], paint: (sd, al, c) => sd < .2 && al < .85 ? mix('#ff9ecb', c, Math.max(0, (sd - .12) / .08)) : c }); }, { rz: x * -.16 }); }
  const g = s.build(); hats.set(i, g); return g;
}
const pick = l => ({ skin: SKINS[l.skin], hair: HAIRS[l.hair], eyes: EYES[l.eyes], c1: CLOTHES[l.c1], c2: CLOTHES[l.c2], outfit: OUTFITS[l.outfit].id, style: STYLES[l.style].id });
Person.prototype.update = function (dt, t, name, o = {}) {
  if (!this.kid) { this.kid = 1; this.bone = kidBody(this.mesh, pick(this.look)); }
  moveKid(this, personPose(name, t, o.ph === undefined ? o : { ...o, ph: o.ph * 1.7 }), dt, t, name, o); const h = this.look.hat || 0;
  // Portraits are framed for a grown-up's head, so there the whole child is moved into the frame
  if (o.portrait) { this.mesh.scale.setScalar(o.portrait === 'face' ? .69 : 1.02); this.mesh.position.y = o.portrait === 'face' ? .7 : 0; } else this.mesh.scale.setScalar(KID.size);
  if (this.hat !== h) { this.hatMesh?.removeFromParent(); this.hat = h; if (h) { const m = this.hatMesh = new T.Mesh(hatGeo(h), toyMat()), [x, y, z, rx, rz] = HAT_AT[HATS[h]]; m.castShadow = true; m.position.set(x, y + ({ curly: .055, spiky: .03 }[STYLES[this.look.style].id] || 0) * (h < 3 || h === 4), z); m.rotation.set(rx, 0, rz); this.bone.head.add(m); } }
};
Person.prototype.spot = function (name, out = new T.Vector3()) { const B = this.bone; return name === 'head' ? out.set(0, .66, 0).applyMatrix4(B.head.matrixWorld) : name === 'mouth' ? out.set(0, .16, .33).applyMatrix4(B.head.matrixWorld) : out.set(0, 0, 0).applyMatrix4(B.handR.matrixWorld); };
const move = Beast.prototype.update, grow = Beast.prototype.grow;
Beast.prototype.grow = function (g) { if (!this.plush) { this.plush = 1; petBody(this.mesh, this.k, worn, this.kind, this.bone); } grow.call(this, g); this.headBig = 1 + (1 - g) * .22; };
Beast.prototype.update = function (dt, t, name, o) {
  if (o?.portrait) { this.headBig = this.fullHead ??= this.headBig; } // the picture is framed by headBig, so afterwards a smaller one brings the pet closer
  move.call(this, dt, t, name, o); const B = this.bone, q = this.k.soft; shut(B, this.blinkAt < .13 || this.p.eye < .28); if (this.k.hoof) B.head.rotation.x -= .34; B.head.rotation.y = Math.max(-.75, Math.min(.75, B.head.rotation.y)); B.neck1.rotation.y *= .5; B.neck2.rotation.y *= .5; if (this.p.np > 0) { B.neck1.rotation.x *= q; B.neck2.rotation.x *= q; B.head.rotation.x *= .4 + q * .6; } // short necks bend less
  if (o?.portrait === 'whole') { this.mesh.scale.setScalar(this.scale * .84); this.mesh.position.y = this.scale * .06; } else if (o?.portrait) this.headBig *= .74;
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
