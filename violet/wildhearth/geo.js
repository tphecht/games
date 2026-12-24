// Shapes with painted corners. Every creature, person and piece of furniture is put together from these at run time,
// so the game needs no model files, and each one ends up as a single mesh.
import * as T from './lib/three.js';

const V = (x, y, z) => new T.Vector3(x, y, z);
export const mixN = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = t => t * t * (3 - 2 * t);

const colors = new Map();
export function col(hex) {
  if (hex instanceof T.Color) return hex;
  let c = colors.get(hex);
  if (!c) colors.set(hex, c = new T.Color(hex));
  return c;
}
export const mix = (a, b, t) => col(a).clone().lerp(col(b), clamp(t));
export const dark = (a, t = .3) => mix(a, '#0a0d14', t);
export const light = (a, t = .3) => mix(a, '#fff6e0', t);

// The same number every time for the same seed
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

export class Shape {
  constructor(boneIndex) {
    this.pos = []; this.col = []; this.uv = []; this.idx = []; this.si = []; this.sw = []; this.seams = [];
    this.bones = boneIndex || null;
    this.stack = [new T.Matrix4()];
    this.bone = 0;
  }
  get m() { return this.stack[this.stack.length - 1]; }
  // Everything added inside fn is moved, turned and sized
  at(x, y, z, fn, o = {}) {
    const m = new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), Array.isArray(o.s) ? V(...o.s) : V(o.s || 1, o.s || 1, o.s || 1));
    this.stack.push(this.m.clone().multiply(m));
    fn(this);
    this.stack.pop();
    return this;
  }
  on(bone, fn) { const old = this.bone; this.bone = this.bones ? this.bones[bone] : 0; if (this.bone === undefined) throw new Error('No bone ' + bone); fn(this); this.bone = old; return this; }
  vert(x, y, z, c, u = 0, v = 0, bones) {
    const p = V(x, y, z).applyMatrix4(this.m);
    this.pos.push(p.x, p.y, p.z);
    const k = col(c); this.col.push(k.r, k.g, k.b);
    this.uv.push(u, v);
    if (bones) { this.si.push(bones[0], bones[1], 0, 0); this.sw.push(1 - bones[2], bones[2], 0, 0); }
    else { this.si.push(this.bone, 0, 0, 0); this.sw.push(1, 0, 0, 0); }
    return this.pos.length / 3 - 1;
  }
  tri(a, b, c) { if (this.m.determinant() < 0) this.idx.push(a, c, b); else this.idx.push(a, b, c); }
  quad(a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d); }

  // A three.js geometry, in one color or in a color that depends on the place: c(x, y, z)
  geo(g, c) {
    const p = g.attributes.position, base = this.pos.length / 3;
    for (let i = 0; i < p.count; i++) this.vert(p.getX(i), p.getY(i), p.getZ(i), typeof c === 'function' ? c(p.getX(i), p.getY(i), p.getZ(i)) : c);
    const ix = g.index ? g.index.array : Array.from({ length: p.count }, (_, i) => i);
    for (let i = 0; i < ix.length; i += 3) this.tri(base + ix[i], base + ix[i + 1], base + ix[i + 2]);
    return this;
  }

  // A block standing on y (its middle at x, z), with softened edges. Darker toward the floor.
  box(x, y, z, w, h, d, c, o = {}) {
    const b = Math.min(o.b ?? .02, w / 2.01, h / 2.01, d / 2.01), top = o.top || c, low = o.flat ? c : dark(c, o.shade ?? .28);
    const X = w / 2, Y = h / 2, Z = d / 2;
    return this.at(x, y + h / 2, z, () => {
      const cAt = (py, f) => f ? col(f) : mix(low, c, clamp((py + Y) / h * 1.6));
      const face = (pts, f) => { const i = pts.map(p => this.vert(p[0], p[1], p[2], cAt(p[1], f))); this.quad(i[0], i[1], i[2], i[3]); };
      const x1 = X - b, y1 = Y - b, z1 = Z - b, edge = light(top, .16);
      face([[-x1, Y, z1], [x1, Y, z1], [x1, Y, -z1], [-x1, Y, -z1]], top);
      face([[-x1, -Y, -z1], [x1, -Y, -z1], [x1, -Y, z1], [-x1, -Y, z1]], low);
      face([[-x1, -y1, Z], [x1, -y1, Z], [x1, y1, Z], [-x1, y1, Z]]);
      face([[x1, -y1, -Z], [-x1, -y1, -Z], [-x1, y1, -Z], [x1, y1, -Z]]);
      face([[X, -y1, z1], [X, -y1, -z1], [X, y1, -z1], [X, y1, z1]]);
      face([[-X, -y1, -z1], [-X, -y1, z1], [-X, y1, z1], [-X, y1, -z1]]);
      if (b < .002) return;
      for (const s of [1, -1]) {
        const e = s > 0 ? edge : low;
        const f2 = (a) => face(s > 0 ? a : a.slice().reverse(), e);
        f2([[-x1, s * y1, Z], [x1, s * y1, Z], [x1, s * Y, z1], [-x1, s * Y, z1]]);
        f2([[x1, s * y1, -Z], [-x1, s * y1, -Z], [-x1, s * Y, -z1], [x1, s * Y, -z1]]);
        f2([[X, s * y1, z1], [X, s * y1, -z1], [x1, s * Y, -z1], [x1, s * Y, z1]]);
        f2([[-X, s * y1, -z1], [-X, s * y1, z1], [-x1, s * Y, z1], [-x1, s * Y, -z1]]);
      }
      face([[x1, -y1, Z], [X, -y1, z1], [X, y1, z1], [x1, y1, Z]]);
      face([[X, -y1, -z1], [x1, -y1, -Z], [x1, y1, -Z], [X, y1, -z1]]);
      face([[-X, -y1, z1], [-x1, -y1, Z], [-x1, y1, Z], [-X, y1, z1]]);
      face([[-x1, -y1, -Z], [-X, -y1, -z1], [-X, y1, -z1], [-x1, y1, -Z]]);
      const cor = (sx, sy, sz) => {
        const a = this.vert(sx * x1, sy * Y, sz * z1, sy > 0 ? edge : low), p = this.vert(sx * X, sy * y1, sz * z1, cAt(sy * y1)), q = this.vert(sx * x1, sy * y1, sz * Z, cAt(sy * y1));
        if (sx * sy * sz > 0) this.tri(a, q, p); else this.tri(a, p, q);
      };
      for (const sx of [1, -1]) for (const sy of [1, -1]) for (const sz of [1, -1]) cor(sx, sy, sz);
    }, o);
  }
  // An upright round thing. r2 is the radius at the top.
  cyl(x, y, z, r, h, c, o = {}) {
    const n = o.n || 14, r2 = o.r2 ?? r, low = o.flat ? c : dark(c, o.shade ?? .25);
    return this.at(x, y, z, () => {
      const a = [], b = [];
      for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2, s = Math.sin(t), k = Math.cos(t); a.push(this.vert(s * r, 0, k * r, low)); b.push(this.vert(s * r2, h, k * r2, c)); }
      this.seams.push([a[0], a[n]], [b[0], b[n]]);
      for (let i = 0; i < n; i++) this.quad(a[i], a[i + 1], b[i + 1], b[i]);
      if (!o.open) {
        const m = this.vert(0, h, 0, o.top || light(c, .1)), ring = [];
        for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; ring.push(this.vert(Math.sin(t) * r2, h, Math.cos(t) * r2, o.top || light(c, .1))); }
        for (let i = 0; i < n; i++) this.tri(m, ring[i], ring[(i + 1) % n]);
      }
    }, o);
  }
  ball(x, y, z, rx, c, o = {}) {
    const ry = o.ry_ ?? rx, rz = o.rz_ ?? rx, n = o.n || 12, k = o.k || 8;
    return this.at(x, y, z, () => {
      const rows = [];
      for (let j = 0; j <= k; j++) {
        const row = [], p = j / k * Math.PI;
        for (let i = 0; i <= n; i++) {
          const t = i / n * Math.PI * 2, nx = Math.sin(p) * Math.sin(t), ny = -Math.cos(p), nz = Math.sin(p) * Math.cos(t);
          row.push(this.vert(nx * rx, ny * ry, nz * rz, typeof c === 'function' ? c(nx, ny, nz) : o.flat ? c : mix(dark(c, .3), c, ny * .8 + .75)));
        }
        this.seams.push([row[0], row[n]]);
        rows.push(row);
      }
      for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) { if (j) this.tri(rows[j][i], rows[j][i + 1], rows[j + 1][i + 1]); if (j < k - 1 || true) this.tri(rows[j][i], rows[j + 1][i + 1], rows[j + 1][i]); }
      // The poles share one point, so their normals point straight up and down
      this.seams.push(rows[0], rows[k]);
    }, o);
  }

  // A skin pulled over rings: { p: [x, y, z], r or rx/ry, c, b: bone }. Rings in between are rounded off.
  // paint(side, along, color, up) can change the color; side is 0 at the top, 1 underneath.
  loft(rings, o = {}) {
    const n = o.n || 12, k = o.k ?? 3, R = [];
    const B = r => r.b === undefined ? this.bone : this.bones[r.b];
    const get = i => rings[clamp(i, 0, rings.length - 1)];
    const cat = (a, b, c, d, t) => .5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    const rx = r => r.rx ?? r.r, ry = r => r.ry ?? r.r;
    for (let i = 0; i < rings.length - 1; i++) {
      const [a, b, c, d] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
      for (let s = 0; s < k; s++) {
        const t = s / k;
        R.push({
          p: V(...[0, 1, 2].map(q => cat(a.p[q], b.p[q], c.p[q], d.p[q], t))),
          rx: Math.max(.0005, cat(rx(a), rx(b), rx(c), rx(d), t)), ry: Math.max(.0005, cat(ry(a), ry(b), ry(c), ry(d), t)),
          c: mix(b.c ?? o.c, c.c ?? o.c, t), sq: mixN(b.sq || 0, c.sq || 0, t), b: [B(b), B(c), B(b) === B(c) ? 0 : smooth(t)],
        });
      }
    }
    const z = get(rings.length - 1);
    R.push({ p: V(...z.p), rx: rx(z), ry: ry(z), c: col(z.c ?? o.c), sq: z.sq || 0, b: [B(z), 0, 0] });
    let up = V(...(o.up || [0, 1, 0])), len = 0;
    const rows = R.map((r, j) => {
      const dir = R[Math.min(j + 1, R.length - 1)].p.clone().sub(R[Math.max(j - 1, 0)].p).normalize();
      const side = V(0, 0, 0).crossVectors(up, dir).normalize();
      up = V(0, 0, 0).crossVectors(dir, side).normalize();
      if (j) len += r.p.distanceTo(R[j - 1].p);
      const row = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n * Math.PI * 2, s = Math.sin(t), q = Math.cos(t), f = r.sq ? 1 / Math.pow(Math.pow(Math.abs(s), 2 + r.sq * 4) + Math.pow(Math.abs(q), 2 + r.sq * 4), 1 / (2 + r.sq * 4)) : 1;
        const p = r.p.clone().addScaledVector(side, s * r.rx * f).addScaledVector(up, q * r.ry * f);
        const c = o.paint ? o.paint((1 - q) / 2, j / (R.length - 1), r.c, s) : r.c;
        row.push(this.vert(p.x, p.y, p.z, c, i / n * (o.wrap || 4), len * (o.dense || 4), r.b));
      }
      this.seams.push([row[0], row[n]]);
      return row;
    });
    for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) this.quad(rows[j][i], rows[j + 1][i], rows[j + 1][i + 1], rows[j][i + 1]);
    if (!o.open) for (const [row, r, s] of [[rows[0], R[0], 1], [rows[rows.length - 1], R[R.length - 1], -1]]) {
      const m = this.vert(r.p.x, r.p.y, r.p.z, r.c, 0, 0, r.b);
      for (let i = 0; i < n; i++) s > 0 ? this.tri(m, row[i], row[i + 1]) : this.tri(m, row[i + 1], row[i]);
    }
    return this;
  }
  // A bowl or pot turned on a wheel: rings are [radius, height, color] from the outside bottom over the rim to the inside
  lathe(x, y, z, rings, c, o = {}) {
    const n = o.n || 18;
    return this.at(x, y, z, () => {
      const rows = rings.map(([r, h, k]) => { const row = []; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2; row.push(this.vert(Math.sin(t) * r, h, Math.cos(t) * r, k || c)); } this.seams.push([row[0], row[n]]); return row; });
      for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) this.quad(rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]);
    }, o);
  }
  // A thin sheet, seen from both sides: corners are [x, y, z, bone, color], faces are lists of corner numbers
  sheet(corners, faces) {
    for (const flip of [0, 1]) {
      const ids = corners.map(c => this.vert(c[0], c[1] - flip * .002, c[2], flip ? dark(c[4], .18) : c[4], 0, 0, c[3] === undefined ? undefined : [this.bones[c[3]], 0, 0]));
      for (const f of faces) for (let i = 1; i < f.length - 1; i++) flip ? this.tri(ids[f[0]], ids[f[i + 1]], ids[f[i]]) : this.tri(ids[f[0]], ids[f[i]], ids[f[i + 1]]);
    }
    return this;
  }
  // A flat outline [[x, y], ...] made thick along z
  slab(points, depth, c, o = {}) {
    const n = points.length, z = depth / 2;
    const f = points.map(p => this.vert(p[0], p[1], z, c)), g = points.map(p => this.vert(p[0], p[1], -z, dark(c, .15)));
    for (let i = 1; i < n - 1; i++) { this.tri(f[0], f[i], f[i + 1]); this.tri(g[0], g[i + 1], g[i]); }
    for (let i = 0; i < n; i++) { const a = points[i], b = points[(i + 1) % n]; this.quad(this.vert(a[0], a[1], z, o.edge || c), this.vert(a[0], a[1], -z, o.edge || c), this.vert(b[0], b[1], -z, o.edge || c), this.vert(b[0], b[1], z, o.edge || c)); }
    return this;
  }

  build(skinned = false) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.col, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2));
    if (skinned) { g.setAttribute('skinIndex', new T.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(this.sw, 4)); }
    g.setIndex(this.idx);
    g.computeVertexNormals();
    const N = g.attributes.normal;
    for (const s of this.seams) {
      let x = 0, y = 0, z = 0;
      for (const i of s) { x += N.getX(i); y += N.getY(i); z += N.getZ(i); }
      const l = Math.hypot(x, y, z) || 1;
      for (const i of s) N.setXYZ(i, x / l, y / l, z / l);
    }
    return g;
  }
}

// Small drawings for surfaces. White means "leave the painted color alone".
export function texture(size, draw, repeat = true) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, size, size);
  draw(g, size);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
