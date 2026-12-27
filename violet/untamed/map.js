// The ground of the valley and all that stands on it. No drawing here, so the rules can run without a screen.
import { HALF, STEP, N, FAR, FARSTEP, FARN, EDGE, TREELINE, PLACES, DENS, TREE, STONES, riverAt, rolls, noise, clamp, mix, soft, near, burnt, aspen } from './places.js';
export * from './places.js';
const { sin, cos, abs, min, max, floor, hypot, sqrt, PI } = Math;

// ---------- The ground, made by studio/shape.mjs ----------
const file = new URL('land.bin', import.meta.url), bytes = typeof window === 'undefined' ? (await import('node:fs')).readFileSync(file).buffer.slice(0) : await (await fetch(file)).arrayBuffer();
const heights = (at, n) => Float32Array.from(new Uint16Array(bytes, at, n), h => h / 100 - 20);
export const H = heights(0, N * N), FARH = heights(N * N * 2, FARN * FARN), WOOD = new Uint8Array(bytes, (N * N + FARN * FARN) * 2, N * N);
const read = (g, x, z) => { const u = clamp((x + HALF) / STEP, 0, N - 1.001), v = clamp((z + HALF) / STEP, 0, N - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * N + i; return (g[k] * (1 - a) + g[k + 1] * a) * (1 - b) + (g[k + N] * (1 - a) + g[k + N + 1] * a) * b; };
export const height = (x, z) => read(H, x, z);
// How fast the ground rises towards the east and towards the south
export const slope = (x, z, e = 1.5) => [(height(x + e, z) - height(x - e, z)) / (2 * e), (height(x, z + e) - height(x, z - e)) / (2 * e)];
export const steep = (x, z) => { const [a, b] = slope(x, z); return hypot(a, b); };
export const wood = (x, z) => read(WOOD, x, z) / 255;

// ---------- Trees and rocks: [x, z, height of the ground, size, turn, kind, tint] ----------
export const PINE = 0, SPRUCE = 1, ASPEN = 2, SNAG = 3, BUSH = 4;
export const TREES = [], ROCKS = []; const KEEP = [...PLACES.filter(p => ['stones', 'grandmother', 'bones'].includes(p.id)).map(p => [p.x, p.z, 16]), ...DENS.map(d => [d.x, d.z, 9])], open = (x, z, r = 0) => KEEP.every(([a, b, c]) => hypot(x - a, z - b) > c + r);
{
  const r = rolls(99), G = 7.2; for (let gz = -HALF + 6; gz < HALF; gz += G) for (let gx = -HALF + 6; gx < HALF; gx += G) {
    const x = gx + (r() - .5) * G * .95, z = gz + (r() - .5) * G * .95, f = wood(x, z), p = r(), a = r(), b = r(), c = r(), h = height(x, z); if (h < .7 || !open(x, z)) continue; const burn = burnt(x, z), wet = near(x, z, 345, 425, 80, 150), rd = h < 4 ? riverAt(x, z) : 99;
    if (p < f * .82 + (f > .02 ? .012 : 0) && steep(x, z) < .95) { const asp = aspen(x, z), kind = b < burn * .9 ? SNAG : b < asp * .85 && h < 75 ? ASPEN : c < .45 + soft(30, 90, h) * .4 ? SPRUCE : PINE; TREES.push([x, z, h, (kind === ASPEN ? .75 : .7) + a * a * .75 - soft(60, TREELINE, h) * .35, c * 6.28, kind, b]); }
    else if (p > .985 - wet * .12 - (rd < 26 ? .16 : 0) - f * .05 && h < 60 && steep(x, z) < .6) TREES.push([x, z, h, .6 + a * .8, c * 6.28, BUSH, b]);
  }
  for (let i = 0; i < 2600; i++) { const x = (r() - .5) * 1560, z = (r() - .5) * 1560, h = height(x, z), s = steep(x, z), rd = h < 5 ? riverAt(x, z) : 99, w = .05 + soft(.35, .9, s) * .5 + (rd < 20 ? .5 : 0) + near(x, z, 470, -470, 60, 190) * .6 + soft(70, 130, h) * .4, big = r(), t = r(), q = r(); if (r() < w && open(x, z, 2) && h > -1.6 && hypot(x + 190, z + 200) > 24) ROCKS.push([x, z, h, .35 + big ** 5 * 3.2 + big * .5, t * 6.28, floor(q * 3), r()]); }
  // stones to step on at the ford
  for (let i = 0; i < 16; i++) { const t = (i + .5) / 16 * 2 - 1; ROCKS.push([-190 + t * 13 + (r() - .5) * 3, -200 - t * 13 + (r() - .5) * 3 + (i % 3 - 1) * 3, -.35, .7 + r() * .5, r() * 6, i % 3, r()]); }
}
// What stands in the way, sorted into squares
const SQ = 8, cellsOf = new Map(), add = (x, z, r, top) => { const o = { x, z, r, top }; for (let i = floor((x - r) / SQ); i <= floor((x + r) / SQ); i++) for (let j = floor((z - r) / SQ); j <= floor((z + r) / SQ); j++) { const k = i * 4096 + j; cellsOf.has(k) ? cellsOf.get(k).push(o) : cellsOf.set(k, [o]); } };
for (const [x, z, h, s, , k] of TREES) if (k !== BUSH) add(x, z, (k === ASPEN ? .17 : .27) * s, h + 14 * s); for (const [x, z, h, s] of ROCKS) if (s > .8) add(x, z, s * .85, h + s * .8); add(TREE[0], TREE[1], 3.4, 90);
for (const d of DENS) for (const a of [-1.15, 1.15, 2.2, -2.2, 3.14]) add(d.x - sin(d.turn + a) * -2.3 - sin(d.turn) * 1.6, d.z + cos(d.turn + a) * 2.3 - cos(d.turn) * 1.6, 1.35, 99); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI; add(STONES[0] + sin(a) * 9, STONES[1] + cos(a) * 9, .9, 40); }
// Moves a body of size r out of trunks and rocks. at is changed in place; y is how high its feet are
export function clear(at, r, y = -99) { const l = cellsOf.get(floor(at.x / SQ) * 4096 + floor(at.z / SQ)); let hit = false; if (l) for (const o of l) { const dx = at.x - o.x, dz = at.z - o.z, d = hypot(dx, dz), m = o.r + r; if (d < m && y < o.top) { const k = d > .001 ? m / d : 1; at.x = o.x + dx * k; at.z = o.z + dz * k; hit = true; } } return hit; }

// ---------- Territory: six-sided pieces of land ----------
export const HEX = 118, HEXES = []; const W3 = sqrt(3);
for (let r = -4; r <= 4; r++) for (let q = -6; q <= 6; q++) { const x = HEX * W3 * (q + (r & 1 ? .5 : 0)), z = HEX * 1.5 * r; if (abs(x) < 690 && abs(z) < 690 && height(x, z) < 125) HEXES.push({ i: HEXES.length, q, r, x, z }); }
export const hexAt = (x, z) => { let best = null, d = 1e9; for (const h of HEXES) { const e = (h.x - x) ** 2 + (h.z - z) ** 2; if (e < d) { d = e; best = h; } } return d < (HEX * 1.02) ** 2 ? best : null; };
for (const h of HEXES) { h.next = HEXES.filter(o => o !== h && hypot(o.x - h.x, o.z - h.z) < HEX * 1.8).map(o => o.i); let p = null, d = 175; for (const q of PLACES) { const e = hypot(q.x - h.x, q.z - h.z); if (e < d) { d = e; p = q; } } h.place = p; }
export const placeAt = (x, z) => PLACES.find(p => hypot(p.x - x, p.z - z) < p.r) || null;
export function dry(x, z, r, roll = Math.random, tries = 40) { for (let i = 0; i < tries; i++) { const a = roll() * 2 * PI, d = sqrt(roll()) * r, px = clamp(x + sin(a) * d, -EDGE, EDGE), pz = clamp(z + cos(a) * d, -EDGE, EDGE); if (height(px, pz) > .5 && steep(px, pz) < .7) return [px, pz]; } return [x, z]; }
