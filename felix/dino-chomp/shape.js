// Builds one solid out of tubes, balls, cones and fins. Every point can follow one or two bones,
// so the same tools make the dinosaurs, the trees and the rocks.
import { BufferGeometry, Float32BufferAttribute, Uint16BufferAttribute, Color, Vector3, Euler, Matrix4 } from '../../violet/wildhearth/lib/three.js';

const C = new Map();
export const rgb = hex => { if (typeof hex !== 'string') return hex; let c = C.get(hex); if (!c) { const k = new Color(hex); C.set(hex, c = [k.r, k.g, k.b]); } return c; };
export const blend = (a, b, t) => { a = rgb(a); b = rgb(b); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
const cat = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

// A smooth line through points of any number of values. t runs from 0 to the last point's index.
export function along(pts, t) {
  const i = Math.min(pts.length - 2, Math.max(0, Math.floor(t))), f = t - i, at = k => pts[Math.max(0, Math.min(pts.length - 1, k))];
  const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
  return b.map((_, k) => cat(a[k], b[k], c[k], d[k], f));
}
// joints is a list of [t, bone]: the point follows the bone of the stretch it is in, and shares near the joints.
export function weigh(joints, t) {
  let i = 0;
  while (i < joints.length - 1 && t >= joints[i + 1][0]) i++;
  const from = joints[i][0], next = joints[i + 1], to = next ? next[0] : from + 1, f = Math.min(1, Math.max(0, (t - from) / (to - from)));
  if (f < .5) return i ? [joints[i][1], joints[i - 1][1], .5 + f] : [joints[0][1], 0, 1];
  return next ? [joints[i][1], next[1], 1.5 - f] : [joints[i][1], 0, 1];
}

export class Shape {
  constructor() { this.p = []; this.n = []; this.c = []; this.si = []; this.sw = []; this.i = []; }
  get count() { return this.p.length / 3; }
  point(x, y, z, nx, ny, nz, color, w = [0, 0, 1]) {
    this.p.push(x, y, z); this.n.push(nx, ny, nz); this.c.push(...rgb(color));
    this.si.push(w[0], w[1], 0, 0); this.sw.push(w[2], 1 - w[2], 0, 0);
    return this.count - 1;
  }

  // pts: [x, y, z, half width, half height]. color(t, up, side) gives the color of each point.
  tube(pts, { joints = [[0, 0]], color, steps = 6, sides = 14, round = 1, flat = 0 }) {
    const rings = Math.round((pts.length - 1) * steps), first = this.count, tan = new Vector3(), side = new Vector3(), up = new Vector3(), last = new Vector3(1, 0, 0);
    for (let r = 0; r <= rings; r++) {
      const t = r / rings * (pts.length - 1), a = along(pts, Math.max(0, t - .05)), b = along(pts, Math.min(pts.length - 1, t + .05)), c = along(pts, t);
      tan.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
      side.copy(last).addScaledVector(tan, -last.dot(tan)).normalize(); up.crossVectors(tan, side);
      const w = Math.max(.001, c[3]), h = Math.max(.001, c[4]), bone = weigh(joints, t);
      for (let s = 0; s <= sides; s++) {
        const q = s / sides * Math.PI * 2 - Math.PI / 2; let u = Math.cos(q), v = Math.sin(q);
        if (round !== 1) { u = Math.sign(u) * Math.pow(Math.abs(u), round); v = Math.sign(v) * Math.pow(Math.abs(v), round); }
        const vv = v < 0 ? v * (1 - flat) : v;
        const x = side.x * u * w + up.x * vv * h, y = side.y * u * w + up.y * vv * h, z = side.z * u * w + up.z * vv * h;
        this.point(c[0] + x, c[1] + y, c[2] + z, 0, 0, 0, color(t, v, u), bone);
      }
    }
    const row = sides + 1;
    for (let r = 0; r < rings; r++) for (let s = 0; s < sides; s++) { const a = first + r * row + s, b = a + row; this.i.push(a, a + 1, b, a + 1, b + 1, b); }
    // Round off both ends
    for (const [r, flip] of [[0, true], [rings, false]]) {
      const c = along(pts, r / rings * (pts.length - 1)), t = r / rings * (pts.length - 1), o = first + r * row, mid = this.point(c[0], c[1], c[2], 0, 0, 0, color(t, 0, 0), weigh(joints, t));
      for (let s = 0; s < sides; s++) flip ? this.i.push(mid, o + s + 1, o + s) : this.i.push(mid, o + s, o + s + 1);
    }
    this.soften(first, first + (rings + 1) * row + 2, row, rings);
    return this;
  }
  // Works out which way a stretch of points faces, and hides the seam under the belly.
  soften(from, to, row, rings) {
    const n = this.n, p = this.p, start = this.i.findIndex(v => v >= from);
    for (let k = start; k < this.i.length; k += 3) {
      const [a, b, c] = [this.i[k] * 3, this.i[k + 1] * 3, this.i[k + 2] * 3];
      const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      for (const q of [a, b, c]) { n[q] += x; n[q + 1] += y; n[q + 2] += z; }
    }
    if (row) for (let r = 0; r <= rings; r++) { const a = (from + r * row) * 3, b = a + (row - 1) * 3; for (let k = 0; k < 3; k++) n[a + k] = n[b + k] = n[a + k] + n[b + k]; }
    for (let k = from * 3; k < to * 3; k += 3) { const l = Math.hypot(n[k], n[k + 1], n[k + 2]) || 1; n[k] /= l; n[k + 1] /= l; n[k + 2] /= l; }
  }

  ball(x, y, z, rx, ry, rz, color, bone = 0, turn = [0, 0, 0], detail = 8) {
    const first = this.count, m = new Matrix4().makeRotationFromEuler(new Euler(...turn)), v = new Vector3(), w = Array.isArray(bone) ? bone : [bone, 0, 1], tint = typeof color === 'function' ? color : () => color;
    const rows = detail, cols = Math.round(detail * 1.5);
    for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
      const a = r / rows * Math.PI, b = c / cols * Math.PI * 2, sx = Math.sin(a) * Math.cos(b), sy = Math.cos(a), sz = Math.sin(a) * Math.sin(b);
      v.set(sx * rx, sy * ry, sz * rz).applyMatrix4(m); const px = v.x + x, py = v.y + y, pz = v.z + z;
      v.set(sx / rx, sy / ry, sz / rz).normalize().applyMatrix4(m);
      this.point(px, py, pz, v.x, v.y, v.z, tint(sx, sy, sz), w);
    }
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const a = first + r * (cols + 1) + c, b = a + cols + 1; this.i.push(a, a + 1, b, a + 1, b + 1, b); }
    return this;
  }

  // A horn, tooth, claw or leaf tip from one spot toward another.
  cone(from, to, r, color, bone = 0, sides = 7, tip = color, wide = 1) {
    const first = this.count, a = new Vector3(...from), d = new Vector3(...to).sub(a), len = d.length(); d.normalize();
    const side = new Vector3(Math.abs(d.y) > .9 ? 1 : 0, Math.abs(d.y) > .9 ? 0 : 1, 0).cross(d).normalize(), up = new Vector3().crossVectors(d, side), w = Array.isArray(bone) ? bone : [bone, 0, 1];
    for (let s = 0; s < sides; s++) {
      const q = s / sides * Math.PI * 2, u = Math.cos(q), v = Math.sin(q), k = r / len;
      const nx = side.x * u + up.x * v, ny = side.y * u + up.y * v, nz = side.z * u + up.z * v;
      this.point(a.x + (side.x * u * wide + up.x * v) * r, a.y + (side.y * u * wide + up.y * v) * r, a.z + (side.z * u * wide + up.z * v) * r, nx + d.x * k, ny + d.y * k, nz + d.z * k, color, w);
      this.point(to[0], to[1], to[2], nx + d.x * k, ny + d.y * k, nz + d.z * k, tip, w);
    }
    for (let s = 0; s < sides; s++) { const p = first + s * 2, q = first + (s + 1) % sides * 2; this.i.push(p, q, p + 1); }
    return this;
  }

  // A flat plate with a little thickness. pts go around the edge.
  plate(pts, thick, color, bone = 0, edge = color) {
    const w = i => Array.isArray(bone) && Array.isArray(bone[0]) ? bone[i] : Array.isArray(bone) ? bone : [bone, 0, 1], V = pts.map(p => new Vector3(...p)), mid = V.reduce((s, v) => s.add(v), new Vector3()).divideScalar(V.length);
    const n = new Vector3(); V.forEach((v, i) => n.add(new Vector3().subVectors(v, mid).cross(new Vector3().subVectors(V[(i + 1) % V.length], mid)))); n.normalize();
    for (const f of [1, -1]) {
      const c = this.point(mid.x + n.x * thick * f, mid.y + n.y * thick * f, mid.z + n.z * thick * f, n.x * f, n.y * f, n.z * f, color, w(0)), first = this.count;
      V.forEach((v, i) => { const o = new Vector3().subVectors(v, mid).normalize(); this.point(v.x, v.y, v.z, n.x * f + o.x * .5, n.y * f + o.y * .5, n.z * f + o.z * .5, edge, w(i)); });
      V.forEach((_, i) => { const a = first + i, b = first + (i + 1) % V.length; f > 0 ? this.i.push(c, a, b) : this.i.push(c, b, a); });
    }
    return this;
  }

  // A sail or crest: low and high edges, each a list of points.
  fin(low, high, color, bones) {
    for (const f of [1, -1]) {
      const first = this.count;
      low.forEach((a, i) => { const b = high[i], w = bones ? bones[i] : [0, 0, 1]; for (const [k, t] of [[0, 0], [1, .5], [2, 1]]) this.point(a[0] + (b[0] - a[0]) * t + f * .025 * (1 - t), a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, f, .25, 0, color(i / (low.length - 1), t, i), w); });
      for (let i = 0; i < low.length - 1; i++) for (let k = 0; k < 2; k++) { const a = first + i * 3 + k, b = a + 3; f > 0 ? this.i.push(a, a + 1, b, a + 1, b + 1, b) : this.i.push(a, b, a + 1, a + 1, b, b + 1); }
    }
    return this;
  }

  // Mirrors whatever fn builds onto the other side. fn gets 1 or -1.
  both(fn) { fn(1); fn(-1); return this; }

  done(skinned) {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new Float32BufferAttribute(this.c, 3));
    if (skinned) { g.setAttribute('skinIndex', new Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', new Float32BufferAttribute(this.sw, 4)); }
    g.setIndex(this.i); g.computeBoundingSphere();
    return g;
  }
}
