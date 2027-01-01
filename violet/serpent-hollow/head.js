// The head of a snake: its shape, and the plates and small scales on it, as in the real species.
// h goes from the tip of the nose (0) to the neck (1); d goes from the top of the head (0) to the chin (1).
import * as T from '../wildhearth/lib/three.js';
const { sin, cos, PI, min, max, abs, hypot, sqrt, exp, sign, floor } = Math, cl = (v, a = 0, b = 1) => max(a, min(b, v)), mx = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export const RH = 34, MH = 32; // rings along the head, points around it
// Smooth curve through points that stand at the same places for every species
const AT = [0, .07, .16, .28, .42, .58, .74, .88, 1], line = (l, t) => { let i = 1; while (i < 8 && t > AT[i]) i++; const a = l[max(0, i - 2)], b = l[i - 1], c = l[i], d = l[min(8, i + 1)], k = cl((t - AT[i - 1]) / (AT[i] - AT[i - 1])); return b + .5 * k * (c - a + k * (2 * a - 5 * b + 4 * c - d + k * (3 * (b - c) + d - a))); };
// size: width, height and length, in body radii. W half width, T above the middle, B below it. box: how square the nose is. brow, jaw, bump: small hills
const FORM = {
  corn: { size: [.92, .78, 2.8], W: [.44, .52, .60, .70, .80, .94, 1, .90, .80], T: [.34, .48, .60, .72, .84, .88, .86, .84, .84], B: [.26, .36, .42, .47, .50, .56, .62, .72, .84], box: 2.7, brow: .05, eye: [.40, .395, .30] },
  king: { size: [.94, .84, 2.8], W: [.50, .58, .66, .74, .82, .92, .96, .92, .88], T: [.38, .52, .64, .76, .86, .90, .90, .90, .90], B: [.28, .38, .44, .50, .54, .60, .66, .78, .90], box: 2.5, brow: .03, eye: [.39, .40, .25] },
  garter: { size: [1.00, .90, 3.0], W: [.42, .50, .58, .68, .79, .95, 1, .86, .72], T: [.34, .46, .58, .72, .84, .86, .82, .78, .74], B: [.24, .34, .40, .46, .50, .56, .60, .66, .74], box: 2.8, brow: .07, eye: [.39, .385, .37] },
  hognose: { size: [1.0, .88, 2.5], W: [.34, .56, .68, .78, .86, .97, 1, .92, .84], T: [.74, .70, .68, .78, .88, .90, .88, .86, .84], B: [.12, .32, .42, .48, .52, .58, .66, .76, .84], box: 3.0, brow: .08, eye: [.42, .37, .29], snout: 1 },
  ball: { size: [1.00, .74, 2.7], W: [.46, .54, .60, .69, .80, .98, 1.02, .84, .66], T: [.44, .56, .62, .70, .80, .86, .86, .84, .84], B: [.30, .42, .48, .54, .60, .70, .74, .74, .78], box: 3.2, brow: .09, jaw: .07, eye: [.33, .375, .25], pit: 5 },
  rainbow: { size: [.96, .74, 2.9], W: [.42, .50, .57, .66, .77, .94, 1, .84, .66], T: [.42, .54, .62, .72, .82, .86, .84, .82, .82], B: [.28, .40, .46, .52, .58, .66, .70, .72, .78], box: 3.0, brow: .07, jaw: .05, eye: [.35, .375, .27], pit: 4 },
  boa: { size: [.92, .68, 3.0], W: [.42, .50, .57, .66, .78, .97, 1.04, .84, .62], T: [.46, .58, .66, .74, .84, .88, .86, .82, .82], B: [.28, .40, .46, .52, .58, .68, .74, .74, .78], box: 3.5, brow: .10, jaw: .08, eye: [.34, .36, .23] },
  tree: { size: [1.10, .88, 2.8], W: [.44, .52, .58, .66, .78, 1, 1.06, .80, .56], T: [.48, .58, .62, .66, .78, .96, .96, .78, .74], B: [.30, .42, .48, .54, .60, .68, .70, .66, .68], box: 3.1, brow: .08, jaw: .09, bump: .16, eye: [.34, .36, .25], pit: 6 },
  star: { size: [1.06, .84, 3.0], W: [.38, .46, .54, .65, .79, .98, 1.04, .84, .66], T: [.36, .48, .58, .70, .86, .92, .88, .82, .80], B: [.24, .34, .40, .46, .52, .60, .66, .70, .78], box: 3.0, brow: .14, jaw: .05, eye: [.38, .36, .31] },
};
export const headSize = sp => FORM[sp].size;
const hill = (h, d, h0, d0, a, b) => exp(-(((h - h0) / a) ** 2) - ((d - d0) / b) ** 2);
// A point of the surface. Answers x (right) and y (up); nk is the radius of the neck, hw and hh the size of this head
function point(F, h, a, hw, hh, nk, out) {
  const d = abs(a), t = a * PI, sn = sin(t), cs = cos(t), tip = h < .085 ? sqrt(max(0, 1 - (1 - h / .085) ** 2)) : 1, n = ss(.80, 1, h), p = 2 / mx(F.box, 2, ss(.25, .85, h)), w = line(F.W, h), up = line(F.T, h), lo = line(F.B, h), fat = mx(w, 1, n * 0);
  let x = sign(sn) * abs(sn) ** p * fat * hw, y = sign(cs) * abs(cs) ** p * (cs > 0 ? up : lo) * hh;
  const [eh, ed] = F.eye, k = 1 + F.brow * hill(h, d, eh + .01, ed - .13, .13, .07) * 1.5 - .07 * hill(h, d, eh, ed + .01, .055, .05) + (F.jaw || .03) * hill(h, d, .74, .52, .14, .16) + (F.bump || 0) * hill(h, d, .66, .20, .15, .11) - .10 * hill(h, d, .075, .385, .022, .026) - .05 * hill(h, d, .2, .40, .12, .07) - .05 * hill(h, d, .55, 0, .3, .05);
  x *= k; y *= k; const lip = ss(.675, .71, d) * (1 - ss(.66, .84, h)); x *= 1 - .09 * lip; y += .0; if (F.snout) y += hh * .17 * (1 - ss(0, .2, h)) * (d < .5 ? 1 : .6);
  const rx = sn * nk, ry = cs * nk * (cs < 0 ? .9 : 1); out.x = mx(x * tip, rx, n); out.y = mx(y * tip + (1 - tip) * (F.snout ? .30 : -.13) * hh, ry, n); return out;
}
// The places of all points around a straight axis, and which way they face. One list per size of snake
export function headShape(sp, hw, hh, hl, nk) {
  const F = FORM[sp], n = RH * (MH + 1), at = new Float32Array(RH), xy = new Float32Array(n * 2), nor = new Float32Array(n * 3), o = {}, H = i => (i / (RH - 1)) ** 1.35, P = (h, a) => { point(F, cl(h), a, hw, hh, nk, o); return [o.x, o.y, -cl(h) * hl]; };
  for (let i = 0; i < RH; i++) { const h = at[i] = H(i); for (let j = 0; j <= MH; j++) { const a = j / MH * 2 - 1, k = i * (MH + 1) + j, c = P(h, a), h1 = max(.0025, h - .008), e = .012, u0 = P(h1, a), u1 = P(min(1, h + .008), a), v0 = P(h < .003 ? .003 : h, a - e), v1 = P(h < .003 ? .003 : h, a + e); xy[k * 2] = c[0]; xy[k * 2 + 1] = c[1]; let ax = u1[0] - u0[0], ay = u1[1] - u0[1], az = u1[2] - u0[2], bx = v1[0] - v0[0], by = v1[1] - v0[1], bz = 0, nx = by * az - bz * ay, ny = bz * ax - bx * az, nz = bx * ay - by * ax; if (nx * sin(a * PI) + ny * cos(a * PI) < 0 && h > .05) { nx = -nx; ny = -ny; nz = -nz; } const l = hypot(nx, ny, nz) || 1; if (i === 0) { nx = 0; ny = 0; nz = l; } nor[k * 3] = nx / l; nor[k * 3 + 1] = ny / l; nor[k * 3 + 2] = nz / l; } }
  const E = F.eye, q = P(E[0], E[1]), eye = { h: E[0], x: q[0], y: q[1], r: E[2] * hh }; return { at, xy, nor, eye };
}
export const eyeAt = sp => FORM[sp].eye;

// ---------- Plates and scales ----------
const big = [ // nose to neck, as on a corn snake: [h, d, weight]
  [0, 0, .5], [.085, .10, .2], [.19, .115, .6], [.36, 0, 1.0], [.37, .235, .7], [.57, .13, 1.7], [.045, .36, 0], [.11, .36, 0], [.20, .36, .1], [.285, .37, 0], [.515, .36, 0], [.515, .45, 0], [.60, .385, .3], [.60, .475, .2], [.70, .32, .2], [.69, .42, .1], [.70, .51, 0],
  ...[.03, .10, .17, .245, .325, .41, .505, .61, .71].map(h => [h, .595, .1]), ...[.05, .13, .21, .30, .40, .51, .62, .73].map(h => [h, .765, 0]), [.0, .80, .3], [.20, .91, .9], [.38, .91, .9], [.55, .90, .2], [.55, 1, .2], [.66, .88, 0], [.66, .97, 0]];
const plates = new Map();
// For every small square of the head picture: which plate it lies on, and how close to a groove
export function platesOf(sp) {
  const small = /ball|rainbow|boa|tree/.test(sp), key = small ? sp : 'big'; if (plates.has(key)) return plates.get(key); const S = [], KH = 3, KD = 2.3, add = (h, d, w = 0) => { S.push([h * KH, d * KD, w]); if (d > .004 && d < .996) S.push([h * KH, -d * KD, w]); };
  const rows = small ? { ball: .046, rainbow: .050, boa: .040, tree: .038 }[sp] : .060; if (small) { add(0, 0, .2); add(.07, .07, .06); add(.07, .30, 0); add(.12, .36, 0); for (let i = 0; i < 11; i++) add(.02 + i * .066, .60, .035); for (let i = 0; i < 12; i++) add(.03 + i * .06, .765, .02); if (sp !== 'boa' && sp !== 'tree') { add(.17, .10, .10); add(.31, .22, .08); add(.31, 0, .05); } }
  else for (const p of big) add(...p);
  for (let i = 0; i * rows * .5 < 1.06; i++) { const h = i * rows * .5; for (let j = 0; j < 40; j++) { const d = (j + (i % 2) * .5) * rows * (KH / KD) * .5 * 2 * .62; if (d > 1) break; const isTop = small ? h > (d < .3 ? .11 : .07) && (d < .545 || h > .78) && !(sp !== 'boa' && sp !== 'tree' && h < .36 && d < .28) : h > .76, chin = small ? d > .82 : h > .72; if (isTop || chin) add(h + (hash(i, j) - .5) * rows * .18, cl(d + (hash(j, i) - .5) * rows * .2, 0, 1), 0); } }
  const W = 384, H = 384, id = new Uint16Array(W * H), edge = new Float32Array(W * H), cell = new Map(); S.forEach((s, i) => { const k = floor(s[0] / .25) + ',' + floor(s[1] / .25); (cell.get(k) || cell.set(k, []).get(k)).push(i); }); const wide = S.map((s, i) => i).filter(i => S[i][2] > .15);
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) { const X = (x + .5) / W * KH, Y = ((y + .5) / H * 2 - 1) * KD; let a = 99, b = 99, k = 0; const test = i => { const s = S[i], q = hypot(X - s[0], Y - s[1]) - s[2] * .17; if (q < a) { b = a; a = q; k = i; } else if (q < b && i !== k) b = q; }; const cx = floor(X / .25), cy = floor(Y / .25); for (const i of wide) test(i); for (let p = -2; p < 3; p++) for (let q = -2; q < 3; q++) { const l = cell.get((cx + p) + ',' + (cy + q)); if (l) for (const i of l) if (S[i][2] <= .15) test(i); } id[y * W + x] = k; edge[y * W + x] = b - a + (1 - ss(.012, .065, X / KH)) * .12; }
  const site = S.map(s => [s[0] / KH, s[1] / KD]); const r = { W, H, id, edge, site, small, wide: small ? .030 : .042 }; plates.set(key, r); return r;
}
const maps = new Map();
// The same as small hills for the light
export function plateNormals(sp) {
  const p = platesOf(sp), key = p.small ? sp : 'big'; if (maps.has(key)) return maps.get(key); const { W, H, edge, wide } = p, h = new Float32Array(W * H); for (let i = 0; i < h.length; i++) { const e = cl(edge[i] / wide); h[i] = 1 - (1 - e) ** 2.4; }
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) { const d = abs((y + .5) / H * 2 - 1), u = x / W; h[y * W + x] -= exp(-(((d - .69 + .018 * ss(.45, .72, u)) / .009) ** 2)) * (1 - ss(.70, .78, u)) * 1.6; }
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), D = g.createImageData(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = (a, b) => h[((b + H) % H) * W + cl(a, 0, W - 1)], dx = (v(x + 1, y) - v(x - 1, y)) * .9, dy = (v(x, y + 1) - v(x, y - 1)) * .9, l = 1 / hypot(dx, dy, 1), i = (y * W + x) * 4; D.data[i] = 127.5 - dx * l * 127.5; D.data[i + 1] = 127.5 - dy * l * 127.5; D.data[i + 2] = 127.5 + l * 127.5; D.data[i + 3] = 255; } g.putImageData(D, 0, 0); const t = new T.CanvasTexture(c); t.flipY = false; t.wrapT = T.RepeatWrapping; t.anisotropy = 8; maps.set(key, t); return t;
}
