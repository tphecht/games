// Digital clay: shapes are blended into a grid of distances, and the skin of that grid becomes a mesh.
// Unlike shapes that only touch, blended ones flow into each other the way putty does. Everything faces +z, y is up.
import * as T from '../../../violet/wildhearth/lib/three.js';
import { MeshoptSimplifier } from 'meshoptimizer';

const V = (x, y, z) => new T.Vector3(x, y, z), FAR = .1, clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// Paint slots. A minus is a darker tone of the same paint, a plus a lighter one.
export const SLOTS = ['P', 'D', 'M', 'T', 'W', 'L', 'S', 'K', 'B', 'F', 'E', 'H', 'ground', 'grass', 'N', 'R'].flatMap(k => [k, k + '-', k + '+']);
const ids = Object.fromEntries(SLOTS.map((k, i) => [k, i]));
export const rng = seed => { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
export const mixp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const cat = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
// A smooth curve through points
export function curve(pts, n = 5) {
  if (pts.length < 3) return pts; const out = [], g = i => pts[clamp(i, 0, pts.length - 1)];
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < n; k++) out.push(g(i).map((_, q) => cat(g(i - 1)[q], g(i)[q], g(i + 1)[q], g(i + 2)[q], k / n)));
  out.push(pts.at(-1)); return out;
}

// How far a point is from a triangle
function nearest(A, B, C) {
  const [ax, ay, az] = A, bx = B[0] - ax, by = B[1] - ay, bz = B[2] - az, cx = C[0] - ax, cy = C[1] - ay, cz = C[2] - az, bb = bx * bx + by * by + bz * bz, bc = bx * cx + by * cy + bz * cz, cc = cx * cx + cy * cy + cz * cz, det = bb * cc - bc * bc || 1e-12;
  return (x, y, z) => {
    x -= ax; y -= ay; z -= az; const pb = x * bx + y * by + z * bz, pc = x * cx + y * cy + z * cz; let u = (cc * pb - bc * pc) / det, v = (bb * pc - bc * pb) / det;
    const at = (u, v) => Math.hypot(x - bx * u - cx * v, y - by * u - cy * v, z - bz * u - cz * v); if (u >= 0 && v >= 0 && u + v <= 1) return at(u, v);
    const w = clamp((pc - pb + bb - bc) / (bb - 2 * bc + cc || 1e-12)); return Math.min(at(clamp(pb / (bb || 1e-12)), 0), at(0, clamp(pc / (cc || 1e-12))), at(1 - w, w));
  };
}

export class Clay {
  constructor(min, max, voxel = .009) {
    this.min = min; this.h = voxel; this.n = min.map((a, i) => Math.ceil((max[i] - a) / voxel) + 1);
    const N = this.n[0] * this.n[1] * this.n[2]; this.f = new Float32Array(N).fill(FAR); this.c = new Uint8Array(N); this.stack = [new T.Matrix4()]; this.k = .012;
  }
  get m() { return this.stack.at(-1); }
  at(x, y, z, fn, o = {}) {
    const m = new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), Array.isArray(o.s) ? V(...o.s) : V(o.s || 1, o.s || 1, o.s || 1));
    return this.in(m, fn);
  }
  in(m, fn) { this.stack.push(this.m.clone().multiply(m)); fn(this); this.stack.pop(); return this; }
  // Where a point of the current frame is in the world
  world(p) { return V(...p).applyMatrix4(this.m).toArray(); }

  // The heart of it. fn gives the distance to a shape at a place in the current frame; lo and hi are its bounds there.
  // op: add (k is how softly it blends), cut, paint (only the color changes), raise (a thin layer on what is there)
  put(fn, lo, hi, c, o = {}) {
    const op = o.op || 'add', k = o.k ?? this.k, m = this.m, inv = m.clone().invert().elements, e = m.elements;
    const sc = Math.min(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10])), pad = op === 'add' ? FAR : (o.k || 0) + .02;
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (let i = 0; i < 8; i++) { const p = V(i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]).applyMatrix4(m).toArray(); for (let q = 0; q < 3; q++) { a[q] = Math.min(a[q], p[q]); b[q] = Math.max(b[q], p[q]); } }
    const [nx, ny, nz] = this.n, h = this.h, from = a.map((v, q) => Math.max(0, Math.floor((v - pad - this.min[q]) / h))), to = b.map((v, q) => Math.min(this.n[q] - 1, Math.ceil((v + pad - this.min[q]) / h)));
    const id = c === undefined || c === null ? -1 : ids[c]; if (id === undefined) throw new Error('No paint ' + c);
    const F = this.f, C = this.c, up = o.up || .008, only = o.on ? ids[o.on] : -1;
    for (let z = from[2]; z <= to[2]; z++) for (let y = from[1]; y <= to[1]; y++) {
      let i = z * nx * ny + y * nx + from[0]; const Y = this.min[1] + y * h, Z = this.min[2] + z * h;
      for (let x = from[0]; x <= to[0]; x++, i++) {
        const X = this.min[0] + x * h, old = F[i];
        if (op !== 'add' && old > .04) continue;
        const d = fn(inv[0] * X + inv[4] * Y + inv[8] * Z + inv[12], inv[1] * X + inv[5] * Y + inv[9] * Z + inv[13], inv[2] * X + inv[6] * Y + inv[10] * Z + inv[14]) * sc;
        if (op === 'add') { if (d >= FAR) continue; if (d < old) C[i] = id; const q = k > 0 ? Math.max(k - Math.abs(old - d), 0) / k : 0; F[i] = Math.min(old, d) - q * q * k * .25; }
        else if (op === 'cut') { const n = -d, q = k > 0 ? Math.max(k - Math.abs(old - n), 0) / k : 0; if (n > old - .004 && id >= 0) C[i] = id; F[i] = Math.max(old, n) + q * q * k * .25; }
        else if (op === 'paint') { if (d < 0 && (only < 0 || C[i] === only)) C[i] = id; }
        else if (op === 'raise') { if (d < .006 && (only < 0 || C[i] === only)) { F[i] = old - up * clamp(1 - d / .006); if (d < .002 && id >= 0) C[i] = id; } }
      }
    }
    return this;
  }
  rot(o, fn) { return o.rx || o.ry || o.rz || o.s ? this.at(...o.at, s => fn(s, 0, 0, 0), o) : fn(this, ...o.at); }

  ball(x, y, z, r, c, o = {}) {
    const [a, b, d] = Array.isArray(r) ? r : [r, r, r];
    return this.rot({ ...o, at: [x, y, z] }, (s, x, y, z) => a === b && b === d ? s.put((X, Y, Z) => Math.hypot(X - x, Y - y, Z - z) - a, [x - a, y - a, z - a], [x + a, y + a, z + a], c, o)
      : s.put((X, Y, Z) => { X -= x; Y -= y; Z -= z; const k0 = Math.hypot(X / a, Y / b, Z / d), k1 = Math.hypot(X / a / a, Y / b / b, Z / d / d); return k1 < 1e-9 ? -Math.min(a, b, d) : k0 * (k0 - 1) / k1; }, [x - a, y - b, z - d], [x + a, y + b, z + d], c, o));
  }
  // A block around its middle, with rounded edges
  box(x, y, z, w, h, d, c, o = {}) {
    const b = Math.min(o.b ?? .012, w / 2, h / 2, d / 2), a = [w / 2 - b, h / 2 - b, d / 2 - b];
    return this.rot({ ...o, at: [x, y, z] }, (s, x, y, z) => s.put((X, Y, Z) => { const p = Math.abs(X - x) - a[0], q = Math.abs(Y - y) - a[1], r = Math.abs(Z - z) - a[2]; return Math.hypot(Math.max(p, 0), Math.max(q, 0), Math.max(r, 0)) + Math.min(Math.max(p, q, r), 0) - b; }, [x - w / 2, y - h / 2, z - d / 2], [x + w / 2, y + h / 2, z + d / 2], c, o));
  }
  // A round post standing on y; r2 is the radius at the top
  cone(x, y, z, r1, r2, h, c, o = {}) {
    const b = Math.min(o.b ?? .006, h / 2), R = Math.max(r1, r2);
    return this.rot({ ...o, at: [x, y, z] }, (s, x, y, z) => { const l = Math.hypot(h, r1 - r2), nx = h / l, ny = (r1 - r2) / l; return s.put((X, Y, Z) => { const q = Math.hypot(X - x, Z - z), v = Y - y, side = (q - r1) * nx + v * ny + b, cap = Math.abs(v - h / 2) - h / 2 + b; return Math.min(Math.max(side, cap), 0) + Math.hypot(Math.max(side, 0), Math.max(cap, 0)) - b; }, [x - R, y, z - R], [x + R, y + h, z + R], c, o); });
  }
  torus(x, y, z, R, r, c, o = {}) {
    const [a, b] = Array.isArray(R) ? R : [R, R], M = Math.max(a, b) + r;
    return this.rot({ ...o, at: [x, y, z] }, (s, x, y, z) => s.put((X, Y, Z) => { X -= x; Z -= z; const k = Math.hypot(X / a, Z / b) || 1e-6, q = Math.hypot(X, Z), t = q * (1 - 1 / k); return Math.hypot(t, Y - y) - r; }, [x - M, y - r, z - M], [x + M, y + r, z + M], c, o));
  }
  // A round bar along points; r is one radius or one for every point. Smooth unless o.sharp
  tube(pts, r, c, o = {}) {
    let P = pts.map((p, i) => [...p, Array.isArray(r) ? r[i] : r]); if (!o.sharp) P = curve(P, o.n || 5);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const p of P) for (let q = 0; q < 3; q++) { lo[q] = Math.min(lo[q], p[q] - Math.max(p[3], 0)); hi[q] = Math.max(hi[q], p[q] + Math.max(p[3], 0)); }
    const S = P.slice(1).map((b, i) => { const a = P[i], x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2]; return [a[0], a[1], a[2], x, y, z, 1 / (x * x + y * y + z * z || 1e-9), a[3], b[3] - a[3]]; });
    if (S.length === 1) { const [ax, ay, az, x, y, z, i, r0, dr] = S[0]; return this.put((X, Y, Z) => { X -= ax; Y -= ay; Z -= az; const t = clamp((X * x + Y * y + Z * z) * i); return Math.hypot(X - x * t, Y - y * t, Z - z * t) - r0 - dr * t; }, lo, hi, c, o); }
    return this.put((X, Y, Z) => { let m = 1e9; for (const s of S) { const a = X - s[0], b = Y - s[1], d = Z - s[2], t = clamp((a * s[3] + b * s[4] + d * s[5]) * s[6]), q = Math.hypot(a - s[3] * t, b - s[4] * t, d - s[5] * t) - s[7] - s[8] * t; if (q < m) m = q; } return m; }, lo, hi, c, o);
  }
  // A flat outline [[x, y], ...] made thick along z
  prism(pts, depth, c, o = {}) {
    const n = pts.length, b = Math.min(o.b ?? .006, depth / 2), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), z = o.z || 0;
    return this.put((X, Y, Z) => {
      let d = 1e9, sg = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) { const [ax, ay] = pts[i], [bx, by] = pts[j], ex = bx - ax, ey = by - ay, wx = X - ax, wy = Y - ay, t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey)), qx = wx - ex * t, qy = wy - ey * t; d = Math.min(d, qx * qx + qy * qy); const u = Y >= ay, v = Y < by, w = ex * wy > ey * wx; if ((u && v && w) || (!u && !v && !w)) sg = -sg; }
      const a = sg * Math.sqrt(d) + b, q = Math.abs(Z - z) - depth / 2 + b; return Math.min(Math.max(a, q), 0) + Math.hypot(Math.max(a, 0), Math.max(q, 0)) - b;
    }, [Math.min(...xs), Math.min(...ys), z - depth / 2], [Math.max(...xs), Math.max(...ys), z + depth / 2], c, o);
  }
  // A skin over rings [height, rx, rz, x, z]: torsos, robes, boots. fold(angle, along) pushes it in and out.
  loft(rings, c, o = {}) {
    const N = 48, y0 = rings[0][0], y1 = rings.at(-1)[0], R = rings.map(r => [r[0], r[1], r[2] ?? r[1], r[3] || 0, r[4] || 0]), L = [], b = o.b ?? .012, e = o.sq || 2;
    for (let i = 0; i <= N; i++) { const y = y0 + (y1 - y0) * i / N; let j = 0; while (j < R.length - 2 && y > R[j + 1][0]) j++; const g = q => R[clamp(q, 0, R.length - 1)], t = (y - R[j][0]) / (R[j + 1][0] - R[j][0]); L.push([1, 2, 3, 4].map(q => o.sharp ? R[j][q] + (R[j + 1][q] - R[j][q]) * t : cat(g(j - 1)[q], g(j)[q], g(j + 1)[q], g(j + 2)[q], t))); }
    const big = Math.max(...L.map(l => Math.max(l[0] + Math.abs(l[2]), l[1] + Math.abs(l[3])))) + (o.deep || 0);
    return this.put((X, Y, Z) => {
      const v = clamp((Y - y0) / (y1 - y0)) * N, i = Math.min(N - 1, v | 0), t = v - i, A = L[i], B = L[i + 1], rx = Math.max(.001, A[0] + (B[0] - A[0]) * t), rz = Math.max(.001, A[1] + (B[1] - A[1]) * t), x = X - A[2] - (B[2] - A[2]) * t, z = Z - A[3] - (B[3] - A[3]) * t;
      const q = Math.hypot(x, z), k = e === 2 ? Math.hypot(x / rx, z / rz) : (Math.abs(x / rx) ** e + Math.abs(z / rz) ** e) ** (1 / e), slope = ((B[0] - A[0]) + (B[1] - A[1])) / 2 / ((y1 - y0) / N);
      let d = k < 1e-6 ? -Math.min(rx, rz) : q * (1 - 1 / k); if (o.fold) d -= o.fold(Math.atan2(x, z), v / N); d = d / Math.sqrt(1 + slope * slope) + b;
      const cap = Math.abs(Y - (y0 + y1) / 2) - (y1 - y0) / 2 + b; let r = Math.min(Math.max(d, cap), 0) + Math.hypot(Math.max(d, 0), Math.max(cap, 0)) - b;
      if (o.hollow) r = Math.max(r, -(d + o.hollow)); return r;
    }, [-big, y0, -big], [big, y1, big], c, o);
  }
  // Cloth: a grid of points, rows from top to bottom, smoothed and given a thickness
  sheet(rows, thick, c, o = {}) {
    let G = rows; if (!o.sharp) { G = G.map(r => curve(r, o.n || 3)); G = G[0].map((_, i) => curve(G.map(r => r[i]), o.n || 3)); }
    const tris = []; for (let i = 0; i < G.length - 1; i++) for (let j = 0; j < G[0].length - 1; j++) tris.push([G[i][j], G[i + 1][j], G[i + 1][j + 1]], [G[i][j], G[i + 1][j + 1], G[i][j + 1]]);
    return this.tris(tris, thick, c, o);
  }
  tris(tris, thick, c, o = {}) {
    // Every triangle writes into a small grid of its own, then the grid is put in as one shape
    const W = tris.map(t => t.map(p => this.world(p))), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], h = this.h, t2 = thick / 2;
    for (const t of W) for (const p of t) for (let q = 0; q < 3; q++) { lo[q] = Math.min(lo[q], p[q] - t2); hi[q] = Math.max(hi[q], p[q] + t2); }
    const a = lo.map((v, q) => Math.floor((v - FAR - this.min[q]) / h) - 1), n = hi.map((v, q) => Math.ceil((v + FAR - this.min[q]) / h) + 2 - a[q]), G = new Float32Array(n[0] * n[1] * n[2]).fill(FAR);
    for (const t of W) {
      const near = nearest(...t), u = [0, 1, 2].map(q => Math.floor((Math.min(t[0][q], t[1][q], t[2][q]) - FAR * .7 - this.min[q]) / h) - a[q]), v = [0, 1, 2].map(q => Math.ceil((Math.max(t[0][q], t[1][q], t[2][q]) + FAR * .7 - this.min[q]) / h) - a[q]);
      for (let z = Math.max(0, u[2]); z <= Math.min(n[2] - 1, v[2]); z++) for (let y = Math.max(0, u[1]); y <= Math.min(n[1] - 1, v[1]); y++) for (let x = Math.max(0, u[0]); x <= Math.min(n[0] - 1, v[0]); x++) { const d = near(this.min[0] + (x + a[0]) * h, this.min[1] + (y + a[1]) * h, this.min[2] + (z + a[2]) * h) - t2, i = (z * n[1] + y) * n[0] + x; if (d < G[i]) G[i] = d; }
    }
    this.stack.push(new T.Matrix4());
    this.put((X, Y, Z) => { const x = Math.round((X - this.min[0]) / h) - a[0], y = Math.round((Y - this.min[1]) / h) - a[1], z = Math.round((Z - this.min[2]) / h) - a[2]; return x < 0 || y < 0 || z < 0 || x >= n[0] || y >= n[1] || z >= n[2] ? FAR : G[(z * n[1] + y) * n[0] + x]; }, lo, hi, c, o);
    this.stack.pop(); return this;
  }
  // Pushes the skin in and out: fn(x, y, z) in the current frame, only on one paint if o.on
  bump(fn, lo = [-2, -2, -2], hi = [2, 2, 2], on) {
    const inv = this.m.clone().invert().elements, a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let i = 0; i < 8; i++) { const p = this.world([i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]]); for (let q = 0; q < 3; q++) { a[q] = Math.min(a[q], p[q]); b[q] = Math.max(b[q], p[q]); } }
    const [nx, ny] = this.n, h = this.h, u = a.map((v, q) => Math.max(0, Math.floor((v - this.min[q]) / h))), v = b.map((w, q) => Math.min(this.n[q] - 1, Math.ceil((w - this.min[q]) / h))), set = on && [].concat(on).map(k => ids[k]);
    for (let z = u[2]; z <= v[2]; z++) for (let y = u[1]; y <= v[1]; y++) for (let x = u[0]; x <= v[0]; x++) {
      const i = (z * ny + y) * nx + x; if (Math.abs(this.f[i]) > .045 || (set && !set.includes(this.c[i]))) continue;
      const X = this.min[0] + x * h, Y = this.min[1] + y * h, Z = this.min[2] + z * h; this.f[i] -= fn(inv[0] * X + inv[4] * Y + inv[8] * Z + inv[12], inv[1] * X + inv[5] * Y + inv[9] * Z + inv[13], inv[2] * X + inv[6] * Y + inv[10] * Z + inv[14]);
    }
    return this;
  }

  // The skin as a mesh with few triangles. Every corner knows its paint, how deep in a fold it is and how sharp an edge.
  async mesh(target = 3000) {
    await MeshoptSimplifier.ready; MeshoptSimplifier.useExperimentalFeatures = true;
    const { f, c, h, min } = this, [nx, ny, nz] = this.n, sx = 1, sy = nx, sz = nx * ny, at = new Int32Array(f.length).fill(-1), P = [], C = [];
    const samp = (X, Y, Z) => { X = clamp((X - min[0]) / h, 0, nx - 1.001); Y = clamp((Y - min[1]) / h, 0, ny - 1.001); Z = clamp((Z - min[2]) / h, 0, nz - 1.001); const x = X | 0, y = Y | 0, z = Z | 0, a = X - x, b = Y - y, d = Z - z, i = z * sz + y * sy + x, L = (i) => f[i] + (f[i + 1] - f[i]) * a, M = i => L(i) + (L(i + sy) - L(i)) * b; return M(i) + (M(i + sz) - M(i)) * d; };
    for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0, i = z * sz + y * sy; x < nx - 1; x++, i++) {
      let mask = 0; for (let q = 0; q < 8; q++) if (f[i + (q & 1) + (q >> 1 & 1) * sy + (q >> 2) * sz] < 0) mask |= 1 << q; if (!mask || mask === 255) continue;
      let px = 0, py = 0, pz = 0, n = 0;
      for (let q = 0; q < 8; q++) for (const b of [1, 2, 4]) if (!(q & b) && ((mask >> q ^ mask >> (q | b)) & 1)) { const o = q => i + (q & 1) + (q >> 1 & 1) * sy + (q >> 2) * sz, u = f[o(q)], v = f[o(q | b)], t = u / (u - v); px += (q & 1) + (b === 1 ? t : 0); py += (q >> 1 & 1) + (b === 2 ? t : 0); pz += (q >> 2) + (b === 4 ? t : 0); n++; }
      px /= n; py /= n; pz /= n; at[i] = P.length / 3; P.push(min[0] + (x + px) * h, min[1] + (y + py) * h, min[2] + (z + pz) * h);
      C.push(c[i + (px > .5 ? 1 : 0) + (py > .5 ? sy : 0) + (pz > .5 ? sz : 0)]);
    }
    let I = [];
    for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1, i = z * sz + y * sy + 1; x < nx - 1; x++, i++) for (const [a, b, d] of [[sx, sy, sz], [sy, sz, sx], [sz, sx, sy]]) {
      const u = f[i] < 0, v = f[i + a] < 0; if (u === v) continue; const q = [at[i], at[i - b], at[i - b - d], at[i - d]]; if (q.includes(-1)) continue; u ? I.push(q[0], q[1], q[2], q[0], q[2], q[3]) : I.push(q[0], q[2], q[1], q[0], q[3], q[2]);
    }
    // Loose crumbs go
    const par = new Int32Array(P.length / 3).map((_, i) => i), find = i => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; }; for (let i = 0; i < I.length; i += 3) { const a = find(I[i]); par[find(I[i + 1])] = a; par[find(I[i + 2])] = a; }
    const size = new Map(); for (let i = 0; i < par.length; i++) size.set(find(i), (size.get(find(i)) || 0) + 1); I = I.filter((_, i) => size.get(find(I[i - i % 3])) > 60);
    // Corners are doubled where two paints meet, so that the line between them stays crisp
    const twin = new Map(), pos = [], col = [], src = [], idx = [];
    for (let i = 0; i < I.length; i += 3) { const [a, b, d] = [C[I[i]], C[I[i + 1]], C[I[i + 2]]], k = a === b || a === d ? a : b === d ? b : a; for (let q = 0; q < 3; q++) { const v = I[i + q], key = v * 64 + k; let t = twin.get(key); if (t === undefined) { twin.set(key, t = src.length); src.push(v); pos.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); col.push(k); } idx.push(t); } }
    const n = src.length, nor = new Float32Array(n * 3), fold = new Float32Array(n), edge = new Float32Array(n), att = new Float32Array(n * 5), e = h * .9;
    for (let i = 0; i < n; i++) {
      const [x, y, z] = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]]; let a = samp(x + e, y, z) - samp(x - e, y, z), b = samp(x, y + e, z) - samp(x, y - e, z), d = samp(x, y, z + e) - samp(x, y, z - e); const l = Math.hypot(a, b, d) || 1; a /= l; b /= l; d /= l; nor.set([a, b, d], i * 3);
      let o = 0; for (const [r, w] of [[.014, .3], [.034, .3], [.06, .25], [.092, .15]]) o += w * clamp((r - samp(x + a * r, y + b * r, z + d * r)) / r, 0, 1.4);
      const g = .016; let q = 0; for (const [u, v, w] of [[g, 0, 0], [0, g, 0], [0, 0, g]]) q += samp(x + u, y + v, z + w) + samp(x - u, y - v, z - w); q = (q - 6 * samp(x, y, z)) / g / g;
      fold[i] = clamp(o * 1.05 + step(12, 70, -q) * .35); edge[i] = step(22, 95, q) * (1 - clamp(o * 1.5)); att.set([a, b, d, fold[i], edge[i]], i * 5);
    }
    let [out] = MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(idx), new Float32Array(pos), 3, att, 5, [.35, .35, .35, .25, .2], null, Math.min(idx.length, target * 3), .03, []);
    const [map, count] = MeshoptSimplifier.compactMesh(out), M = { n: count, pos: new Float32Array(count * 3), nor: new Float32Array(count * 3), col: new Uint8Array(count), fold: new Float32Array(count), edge: new Float32Array(count), idx: out };
    for (let i = 0; i < n; i++) { const j = map[i]; if (j === 0xffffffff) continue; for (let q = 0; q < 3; q++) { M.pos[j * 3 + q] = pos[i * 3 + q]; M.nor[j * 3 + q] = nor[i * 3 + q]; } M.col[j] = col[i]; M.fold[j] = fold[i]; M.edge[j] = edge[i]; }
    return M;
  }
}
