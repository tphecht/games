// The miniatures. They are sculpted by the programs in studio/ and come as one file of small meshes: bodies, heads, arms,
// weapons and so on. Here they are put together, posed and painted. Everything faces +z; a person is about 1.5 high.
// Unpainted miniatures are bare plastic in the color of their faction.
import * as T from '../../violet/wildhearth/lib/three.js';
import { Shape, dark, light, mix } from '../../violet/wildhearth/geo.js';
import { PARTS } from './parts.js';
import { FACTIONS, FACTION_IDS, UNITS } from './units.js';

const G = (p, d, m) => ({ P: p, D: d, M: m, T: '#a3abb1', W: '#868e95', L: '#7d858c', S: '#99a1a7', K: '#666e75', B: '#aab1b6', F: '#a9b0b6', E: '#b4bbc0', H: '#7b838a', ground: '#858d94', grass: '#8e969c', bare: true });
const real = (P, D, T_, o = {}) => ({ P, D, T: T_, M: '#a9b4be', W: '#7a5130', L: '#5a3b26', S: '#d79b74', K: '#2c2f36', B: '#e4dac0', F: '#ff9a2e', E: '#7fe0ff', H: '#4a2f1f', ground: '#6b5a46', grass: '#7c9a45', ...o });
export const PALETTES = {
  none: G('#8f979d', '#7a8289', '#9da5ab'),
  ember: real('#cc3f2b', '#7c2219', '#e0a83c'),
  moss: real('#5c9139', '#32552a', '#d8b45a', { S: '#a8784f' }),
  cobalt: real('#3269d0', '#1c397c', '#d5dde6', { S: '#e2ad88', H: '#c7a25a' }),
  bone: real('#e2d8bd', '#94846a', '#8c2f3b', { S: '#b9c0a8', M: '#8f98a0', F: '#a6ff5e', E: '#a6ff5e', H: '#2b2b30', ground: '#4e4a4c', grass: '#8d8a66' }),
};


const V = (x, y, z) => new T.Vector3(x, y, z), PI = Math.PI;

// ---------- The file ----------
const SLOTS = ['P', 'D', 'M', 'T', 'W', 'L', 'S', 'K', 'B', 'F', 'E', 'H', 'ground', 'grass', 'N', 'R'];
const raw = await (async () => { const r = await fetch(new URL('./minis.bin', import.meta.url)); if (!r.ok) throw new Error('No miniatures'); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); })();
const start = 4 + new DataView(raw).getUint32(0, true), { meshes: WHERE, figs: FIGS } = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 4, start - 4)));
const open = new Map();
export const has = n => !!WHERE[n];
function mesh(n) {
  let m = open.get(n); if (m) return m; const [at, count, ni] = WHERE[n] || (() => { throw new Error('No mesh ' + n); })(); let o = start + at;
  const b = new Uint8Array(raw), step = (a, i) => { const v = b[a.o + i] | b[a.o + a.n + i] << 8; return v & 1 ? -(v + 1 >> 1) : v >> 1; }, dp = { o, n: count * 3 }; o += count * 6; const di = { o, n: ni }; o += ni * 2; const dn = new Int8Array(raw, o, count * 2); o += count * 2; const col = new Uint8Array(raw, o, count); o += count; const tone = new Uint8Array(raw, o, count);
  const pos = new Float32Array(count * 3), nor = new Float32Array(count * 3), idx = new Uint16Array(ni);
  for (let q = 0; q < 3; q++) for (let i = 0, v = 0; i < count; i++) { v += step(dp, q * count + i); pos[i * 3 + q] = v / 4000; }
  for (let i = 0; i < count; i++) { let x = dn[i] / 127, y = dn[count + i] / 127; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) [x, y] = [(1 - Math.abs(y)) * (x < 0 ? -1 : 1), (1 - Math.abs(x)) * (y < 0 ? -1 : 1)]; const l = Math.hypot(x, y, z); nor[i * 3] = x / l; nor[i * 3 + 1] = y / l; nor[i * 3 + 2] = z / l; }
  for (let i = 0, v = 0; i < ni; i++) idx[i] = v += step(di, i);
  open.set(n, m = { n: count, pos, nor, idx, col, tone }); return m;
}

// ---------- Paint ----------
const RACE = { mammoth: 'mammoth', squire: 'human', dwarves: 'dwarf', elves: 'elf', drakes: 'drake', orcs: 'orc', undead: 'bones', ghoul: 'ghoul', imp: 'imp', fiends: 'fiend', cultist: 'human', kingdom: 'human', hound: 'hound', dragon: 'dragon', golem: 'none', oak: 'none' };
const raceOf = u => RACE[u.id] || (u.faction === 'wild' ? { wolf: 'wolf', boar: 'boar', raven: 'raven', bear: 'bear', shaman: 'stag', minotaur: 'bull' }[u.id] : RACE[u.faction]);
// Skin, hair, fur and scales. Two in one faction are never quite the same.
const SKIN = { mammoth: ['#8a5f42', '#4a3024'], human: ['#d79b74', '#6b4226'], elf: ['#f0cfae', '#c2913f'], dwarf: ['#d8946c', '#c26a2c'], orc: ['#7a9c4a', '#26262b'], bones: ['#a9b39c', '#3a3436'], ghoul: ['#93a58c', '#55585a'], imp: ['#c5506a', '#3a2630'], fiend: ['#a83a56', '#2d2028'], wolf: ['#77808c', '#4c535e'], boar: ['#8b5f42', '#41291d'], raven: ['#3a3f4c', '#23262f'], bear: ['#76492d', '#4b2d1b'], stag: ['#a97a4c', '#6e4a2c'], bull: ['#6b4433', '#33211a'], drake: ['#4f9186', '#2e5a55'], dragon: ['#4d8f7e', '#2e5a55'], hound: ['#5b2f3f', '#33202a'], none: ['#a8784f', '#4a2f1f'] };
const pals = new Map();
export function palette(u, paint) {
  const k = u.id + paint; if (pals.has(k)) return pals.get(k);
  const race = raceOf(u); let c;
  if (!paint) { // bare plastic, tinted for its faction
    const h = FACTIONS[u.faction].hex, t = (gray, m = .42) => '#' + mix(gray, h, m).getHexString();
    c = { P: t('#858d94', .62), D: t('#5f676e', .5), M: t('#adb5ba', .16), T: t('#c0c7ca', .24), W: t('#767d83', .3), L: t('#62696f', .28), S: t('#a8afb3', .3), K: t('#464c53', .3), B: t('#c6ccd0', .16), F: t('#d0d6d9', .2), E: t('#ccd3d7', .24), H: t('#6a7178', .34), ground: t('#7c848b', .3), grass: t('#89919a', .4), bare: true };
  } else c = { ...PALETTES[paint], S: SKIN[race][0], H: SKIN[race][1], ...(race === 'raven' ? { K: '#2c303b' } : {}), ...(u.id === 'golem' ? { K: '#3a3d44' } : {}) };
  c.race = race; c.cross = u.id === 'cleric'; pals.set(k, c); return c;
}

// Every paint in 48 tones, and for each what it looks like in a fold and on an edge: a dark wash and a light drybrush
const tones = new Map();
function pots(c) {
  if (tones.has(c)) return tones.get(c);
  const all = { N: c.bare ? c.B : '#f2ead8', R: c.bare ? c.D : '#b8322c', ...c }, out = SLOTS.flatMap(k => { const soft = 'HSK'.includes(k); return [all[k], dark(all[k], .32), light(all[k], soft ? .13 : .26)].map(h => { const base = mix(h, h, 0); return [base, c.bare ? dark(base, .5) : mix(dark(base, .72), '#2a1410', .3), light(base, soft ? .26 : c.bare ? .4 : .5)]; }); });
  tones.set(c, out); return out;
}

// Collects meshes and shapes into one solid
class Heap {
  constructor() { this.list = []; this.stack = [new T.Matrix4()]; }
  at(x, y, z, fn, o = {}) { const s = o.s || 1; return this.in(new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), Array.isArray(s) ? V(...s) : V(s, s, s)), fn); }
  in(m, fn) { this.stack.push(this.stack.at(-1).clone().multiply(m)); fn(this); this.stack.pop(); return this; }
  add(name, c) { this.list.push({ m: mesh(name), t: pots(c), x: this.stack.at(-1) }); return this; }
  shape(fn) { const s = new Shape(); fn(s); this.list.push({ g: s.build(), x: this.stack.at(-1) }); return this; }
  build(ground = 0) {
    let n = 0, ni = 0; for (const p of this.list) { p.n = p.m ? p.m.n : p.g.attributes.position.count; p.i = p.m ? p.m.idx : p.g.index.array; n += p.n; ni += p.i.length; }
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = n > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let o = 0, k = 0;
    for (const { m, g, t, x, n, i } of this.list) {
      const e = x.elements, q = new T.Matrix3().getNormalMatrix(x).elements, flip = x.determinant() < 0, P = m ? m.pos : g.attributes.position.array, N = m ? m.nor : g.attributes.normal.array, C = m ? null : g.attributes.color.array;
      for (let v = 0; v < n; v++) {
        const a = v * 3, b = (o + v) * 3, X = P[a], Y = P[a + 1], Z = P[a + 2], U = N[a], W = N[a + 1], R = N[a + 2], y = e[1] * X + e[5] * Y + e[9] * Z + e[13]; pos[b] = e[0] * X + e[4] * Y + e[8] * Z + e[12]; pos[b + 1] = y; pos[b + 2] = e[2] * X + e[6] * Y + e[10] * Z + e[14];
        let nx = q[0] * U + q[3] * W + q[6] * R, ny = q[1] * U + q[4] * W + q[7] * R, nz = q[2] * U + q[5] * W + q[8] * R; const l = Math.hypot(nx, ny, nz) || 1; nor[b] = nx / l; nor[b + 1] = ny /= l; nor[b + 2] = nz / l;
        // Lit from above, the way painters prime: lighter on top, darker below and near the ground
        const h = .84 + .24 * Math.max(0, ny) - .16 * Math.max(0, -ny) + Math.min(.1, Math.max(-.08, (y - ground) * .11 - .04));
        if (m) { const [base, wash, dry] = t[m.col[v]], f = (m.tone[v] >> 4) / 15, d = (m.tone[v] & 15) / 15; for (const [i, k] of [[0, 'r'], [1, 'g'], [2, 'b']]) { const w = base[k] + (wash[k] - base[k]) * f; col[b + i] = Math.min(1, (w + (dry[k] - w) * d * .8) * h); } }
        else for (let i = 0; i < 3; i++) col[b + i] = Math.min(1, C[a + i] * h);
      }
      for (let v = 0; v < i.length; v += 3) { idx[k++] = o + i[v]; idx[k++] = o + i[v + (flip ? 2 : 1)]; idx[k++] = o + i[v + (flip ? 1 : 2)]; } o += n; g?.dispose();
    }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(pos, 3)); G.setAttribute('normal', new T.BufferAttribute(nor, 3)); G.setAttribute('color', new T.BufferAttribute(col, 3)); G.setIndex(new T.BufferAttribute(idx, 1)); return G;
  }
}

// ---------- Hands ----------
export const TWO = new Set(['greatsword', 'hammer', 'scythe', 'spear', 'longbow', 'crossbow', 'cannon', 'staff', 'greataxe', 'rifle', 'pick', 'bigclub', 'skullstaff']);
// Helmets that hide the whole face; ears and horns still show
const CLOSED = new Set(['greathelm', 'hood', 'mask', 'skull']), BARE = new Set(['claw', 'branch', 'fist']);
const AIMED = new Set(['crossbow', 'cannon', 'rifle']), GUARD = new Set(['shield', 'buckler']);
// What each weapon does when it strikes. arena.js knows how to move these.
const MOVE = { sword: 'chop', dagger: 'stab', axe: 'chop', mace: 'chop', club: 'chop', torch: 'chop', shield: 'guard', buckler: 'guard', rapier: 'stab', spear: 'thrust', greatsword: 'sweep', scythe: 'sweep', hammer: 'smash', greataxe: 'smash', pick: 'smash', bigclub: 'smash', longbow: 'bow', crossbow: 'gun', cannon: 'gun', rifle: 'gun', pistol: 'gun', knives: 'throw', throwaxe: 'throw', wand: 'cast', staff: 'cast', skullstaff: 'cast', fireball: 'throw', claw: 'claw', fist: 'punch', branch: 'claw', whip: 'whip' };
// What a miniature holds: a bought weapon takes the place of what it came with
export function handsOf(m) {
  const own = UNITS[m.id].look.hands, w = m.weapon; if (!w) return own;
  if (TWO.has(w)) return [w];
  if (GUARD.has(w)) return [TWO.has(own[0]) || !own[0] ? 'sword' : own[0], w];
  return own[1] ? [w, GUARD.has(own[1]) || own[1] === 'claw' || own[1] === 'fist' || own[1] === 'branch' ? own[1] : w] : [w];
}
export const sizeOf = m => (UNITS[m.id].look.size || 1) * [0, 1, 1.07, 1.15][m.lv || 1];


// Arms: from the shoulder to the hand, bent at the elbow. axis is the direction of what the hand holds.
const UP = .3, FORE = .28;
function limb(s, a, b, z, th, long, name, c) { const y = b.clone().sub(a), len = y.length(); y.normalize(); const Z = z.clone().addScaledVector(y, -z.dot(y)).normalize(), X = V(0, 0, 0).crossVectors(y, Z); s.in(new T.Matrix4().makeBasis(X.multiplyScalar(th), y.multiplyScalar(len / long), Z.multiplyScalar(th)).setPosition(a), s => s.add(name, c)); }
function arm(s, f, c, sh, hand, axis, k, o = {}) {
  const th = f.thick || 1, r = f.reach || 1, A = V(...sh), H = V(...hand), ax = axis.clone().normalize(), hs = (f.grip || 1);
  // The wrist sits behind the hand, on the side of the shoulder
  const back = A.clone().sub(H); back.y -= .1; back.addScaledVector(ax, -back.dot(ax)); if (back.lengthSq() < 1e-4) back.set(0, 0, -1); back.normalize(); const wrist = H.clone().addScaledVector(back, .085 * hs);
  const d = wrist.clone().sub(A), D = d.length(), u = Math.max(UP * r, D * .52), l = Math.max(FORE * r, D * .5), dir = d.clone().normalize(), x = (u * u - l * l + D * D) / 2 / D, h = Math.sqrt(Math.max(0, u * u - x * x));
  const pole = V(k * (o.out ?? .55), -.8, -.5); pole.addScaledVector(dir, -pole.dot(dir)).normalize(); const el = A.clone().addScaledVector(dir, x).addScaledVector(pole, h), front = pole.clone().negate();
  limb(s, A, el, front, th, UP, `arm.${f.arm}.up`, c); limb(s, el, wrist, front, th, FORE, `arm.${f.arm}.fore`, c);
  const Z = back.clone().negate(), X = V(0, 0, 0).crossVectors(ax, Z); s.in(new T.Matrix4().makeBasis(X.multiplyScalar(hs * (k > 0 ? -1 : 1)), ax.clone().multiplyScalar(hs), Z.multiplyScalar(hs)).setPosition(H), s => s.add(`arm.${o.hand || f.arm}.hand`, c));
}
// How high the head reaches
export const tallOf = m => { const f = FIGS[m.id]; return f.neck[13] + .5 * (f.head || 1) + (m.base === 'rock' ? .2 : 0); };
const lean = (rx, rz, ry) => new T.Euler(rx || 0, ry || 0, rz || 0, 'YXZ');

// Puts a miniature together out of pieces. piece(pivot, o, draw) is told about everything that can move on its own.
function sculpt(m, piece) {
  const u = UNITS[m.id], look = u.look, c = palette(u, m.paint), f = FIGS[m.id], lift = m.base === 'rock' ? .2 : m.base === 'plinth' ? .02 : 0;
  piece([0, 0, 0], { move: 'base' }, s => { s.add(`base.${m.base || 'plain'}`, c); rank(s, m.lv || 1, m.base === 'plinth'); });
  const N = new T.Matrix4().fromArray(f.neck), B = new T.Matrix4().fromArray(f.back), hs = f.head || 1, race = raceOf(u);
  const head = s => { if (!m.head) return s.add(`head.${m.id}`, c); const shut = CLOSED.has(m.head), n = shut && race !== 'mammoth' ? `extra.${race}` : has(`face.${race}`) ? `face.${race}` : `head.${m.id}`; if (has(n)) s.add(n, c); s.add(`hat.${m.head}`, c); };
  const own = !m.back, wings = m.back === 'wings' || m.back === 'batwings' ? m.back : own ? f.wings : null;
  piece([0, lift, 0], { move: 'body' }, s => {
    s.add(`body.${m.id}`, c); if (f.arms && has(`head.${m.id}`)) s.in(N, s => s.at(0, 0, 0, head, { s: hs }));
    if (own && has(`cape.${m.id}`)) s.add(`cape.${m.id}`, c); if (!own && !wings) s.in(B, s => s.add(`back.${m.back}`, c));
    if (!f.arms && m.weapon) { const [x, y, z, rx, ry, rz] = f.strap; s.at(x, y, z, s => s.add(`weapon.${m.weapon}`, c), { rx, ry, rz, s: .85 }); }
  });
  const up = p => [p[0], p[1] + lift, p[2]], from = p => V(...p).applyMatrix4(B).toArray();
  if (wings) for (const k of [-1, 1]) { const p = from([k * .06, -.02, 0]); piece(up(p), { move: 'wing', k }, s => { const R = new T.Matrix4().extractRotation(B); s.in(R, s => s.at(0, 0, 0, s => s.add(`back.${wings}1`, c), { s: [k, 1, 1] })); }, f.arms ? 1 : 1.2); }
  if (!f.arms) { const p = V().setFromMatrixPosition(N).toArray(), R = new T.Matrix4().extractRotation(N); piece(up(p), { move: m.id === 'dragon' ? 'breath' : 'bite' }, s => s.in(R, head), hs); return; }
  const ws = f.grip > 1 ? 1 + (f.grip - 1) * .5 : 1, rch = f.reach || 1, [R, L] = f.arms, mid = R.map((v, i) => (v + L[i]) / 2), hands = handsOf(m), was = look.hands[0], h0 = f.hold || {};
  const hold = (s, id, g, e) => s.in(new T.Matrix4().compose(V(...g), new T.Quaternion().setFromEuler(e), V(ws, ws, ws)), s => s.add(`weapon.${id}`, c)), axis = e => V(0, 1, 0).applyEuler(e), off = (p, q) => p.map((v, i) => v - q[i]);
  if (TWO.has(hands[0])) {
    const id = hands[0], kind = i => AIMED.has(i) ? 'aim' : i === 'longbow' ? 'bow' : 'two', same = was && kind(was) === kind(id) && h0.two, shR = off(R, mid), shL = off(L, mid);
    piece(up(mid), { move: MOVE[id], id, k: 0, up: same && h0.up || 0, tip: same ? h0.two[3] : .2 }, s => {
      if (AIMED.has(id)) { const [x, y, z, rx, rz, ry] = h0.two && same ? h0.two : [-.13, -.17 * rch, .3 * rch, 0, 0, .1], e = lean(rx, rz, ry), F = V(0, 0, 1).applyEuler(e), U = V(0, 1, 0).applyEuler(e), g = V(x, y, z), at = (d, h) => g.clone().addScaledVector(F, d * ws).addScaledVector(U, h * ws).toArray(); hold(s, id, [x, y, z], e); arm(s, f, c, shR, at(-.04, -.12), axis(e), -1); arm(s, f, c, shL, at(id === 'cannon' ? .2 : .3, id === 'cannon' ? -.12 : -.045), F, 1, { out: .2 }); }
      else if (id === 'longbow') { const [x, y, z, rx, rz, ry] = same ? h0.two : [L[0] * .6 - mid[0], -.04, .5 * rch, 0, .12, 0], e = lean(rx, rz, ry), F = V(0, 0, 1).applyEuler(e); hold(s, id, V(x, y, z).addScaledVector(F, -.1).toArray(), e); arm(s, f, c, shL, [x, y, z], axis(e), 1, { out: .2 }); arm(s, f, c, shR, V(x, y, z).addScaledVector(F, -.46).toArray(), axis(e), -1, { out: 1.6 }); }
      else { const [x, y, z, rx, rz, ry] = same ? h0.two : [.05, -.36 * rch, .3 * rch, .22, .62, 0], e = lean(rx, rz, ry), U = axis(e), g = V(x, y, z), gap = (same && h0.gap || .3) * ws, a = g.toArray(), b = g.clone().addScaledVector(U, gap).toArray(); hold(s, id, a, e); const top = (same && h0.top) || 'R'; arm(s, f, c, shL, top === 'R' ? a : b, U, 1); arm(s, f, c, shR, top === 'R' ? b : a, U, -1); }
    });
    return;
  }
  [[R, -1, 'R'], [L, 1, 'L']].forEach(([sh, k, n]) => {
    const id = hands[n === 'R' ? 0 : 1], guard = GUARD.has(id), aim = id === 'pistol', mine = look.hands[n === 'R' ? 0 : 1], one = i => i && !GUARD.has(i) && !TWO.has(i) && i !== 'pistol', set = h0[n], same = set && (id === mine || (one(id) && one(mine)));
    const [x, y, z, rx, rz, ry] = same ? set : guard ? [k * .02, -.24 * rch, .3 * rch, 0, 0, k * .25] : aim ? [k * .01, -.05, .46 * rch, 0, 0, 0] : id ? [k * .13, -.2 * rch, .28 * rch, .3, -k * .22, 0] : [k * .1, -.42 * rch, .06, 0, 0, 0];
    piece(up(sh), { move: id ? MOVE[id] : 'idle', id, k, up: same && id && h0.up || 0, tip: same ? set[3] : .3 }, s => {
      const e = lean(rx, rz, ry), g = [x, y, z]; if (BARE.has(id)) { arm(s, f, c, [0, 0, 0], g, axis(e), k); s.in(new T.Matrix4().compose(V(...g), new T.Quaternion().setFromEuler(e), V(ws * (k > 0 ? -1 : 1), ws, ws)), s => s.add(`weapon.${id}`, c)); return; }
      if (id) hold(s, id, g, e); else if (f.offhand && n === 'L') s.at(...g, s => s.add(`prop.${f.offhand}`, c), { rx, ry, rz });
      arm(s, f, c, [0, 0, 0], guard ? V(0, 0, -.02).applyEuler(e).add(V(...g)).toArray() : g, id || !f.offhand ? axis(e) : V(0, .3, 1), k, !id ? { hand: undefined } : {});
    });
  });
}
// Level 2 has a silver rim and two studs, level 3 a gold one and three
const R0 = .56;
function rank(h, lv, tall) {
  if (lv < 2) return;
  const g = lv === 3 ? '#ffc93c' : '#dfe7ee', y = tall ? -.3 : -.13;
  h.shape(s => { s.cyl(0, y, 0, R0 + .11, .055, g, { n: 28, shade: .1, top: g }); for (let i = 0; i < lv; i++) { const a = (i - (lv - 1) / 2) * .3; s.at(Math.sin(a) * (R0 + .06), -.05, Math.cos(a) * (R0 + .06), s => s.geo(new T.OctahedronGeometry(.07, 0), (x, py) => py > 0 ? light(g, .5) : g), { ry: a }); } });
}

// The whole miniature as one solid, for pictures
export function build(m) {
  const s = new Heap(), k = sizeOf(m); s.at(0, 0, 0, s => sculpt(m, (p, o, draw, z = 1) => s.at(...p, draw, { s: z })), { s: k }); return s.build();
}
// The pieces, for the table: [{ geo, at, move, k, id }]
export function pieces(m) {
  const out = []; sculpt(m, (at, o, draw, z = 1) => { const s = new Heap(); s.at(0, 0, 0, draw, { s: z }); out.push({ geo: s.build(-at[1]), at, ...o }); }); return out;
}

// One part on its own, for the shop
const GRAY = { ...PALETTES.none, race: 'none' };
export function buildPart(id) {
  const p = PARTS[id], s = new Heap(), c = GRAY;
  if (p.kind === 'weapon') s.add(`weapon.${id}`, c);
  else if (p.kind === 'head') { if (!CLOSED.has(id)) s.add('face.human', c); s.add(`hat.${id}`, c); }
  else if (p.kind === 'back') { if (has(`back.${id}1`)) for (const k of [-1, 1]) s.at(k * .06, 0, 0, s => s.add(`back.${id}1`, c), { s: [k, 1, 1] }); else s.add(`back.${id}`, c); }
  else if (p.kind === 'base') s.add(`base.${id}`, c);
  else s.shape(s => { if (id === 'knife') { s.cyl(0, -.5, 0, .075, .85, '#ffc93c', { n: 10 }); for (let i = 0; i < 5; i++) s.cyl(0, .02 + i * .05, 0, .08, .02, '#2c2f36', { n: 10 }); s.cyl(0, .35, 0, .06, .14, '#b9c2c9', { n: 10, r2: .045 }); s.slab([[-.045, .47], [.045, .47], [.045, .62], [-.045, .9]], .02, '#e4ebef', { edge: '#fff' }); } else pot(s, PALETTES[p.paint].P); });
  return s.build(-.3);
}
function pot(s, paint) {
  s.lathe(0, 0, 0, [[.0, 0], [.3, 0], [.33, .04], [.33, .42], [.27, .5], [.27, .54]], paint, { n: 20 });
  s.cyl(0, .13, 0, .337, .24, '#f1efe6', { n: 20, shade: .05 }); s.cyl(0, .17, 0, .342, .05, paint, { n: 20, shade: 0 });
  s.at(0, .54, 0, s => { s.cyl(0, 0, 0, .3, .16, '#23262b', { n: 20, top: '#34383f' }); s.box(0, .02, .32, .16, .05, .1, '#23262b', { b: .02 }); s.cyl(0, .155, 0, .16, .015, paint, { n: 16, shade: 0 }); });
  s.at(.5, -.0, .28, s => { s.ball(0, .0, 0, .17, paint, { ry_: .035, n: 12 }); s.ball(.17, 0, .06, .06, paint, { ry_: .02, n: 8 }); });
}
