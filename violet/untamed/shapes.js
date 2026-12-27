// Builds meshes out of simple parts: tubes, stones, leaf cards. Every part can have its own color.
import * as T from './lib/three.js';
import { noise } from './places.js';
const { sin, cos, PI, hypot, max, abs } = Math, V = T.Vector3;
export class Clump {
  constructor() { this.p = []; this.n = []; this.c = []; this.uv = []; this.k = []; this.i = []; }
  vert(p, n, uv = [0, 0], c = [1, 1, 1], k = 0) { this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.uv.push(...uv); this.c.push(...c); this.k.push(k); return this.k.length - 1; }
  quad(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
  // A bent pipe along points, with a width at each point
  tube(path, r, { sides = 6, c = [1, 1, 1], k = 0, around = 1, up = 1, cap = false, rough = 0 } = {}) {
    const P = path.map(p => new V(...p)), start = this.k.length, side = new V(), out = new V(), d = new V(); let long = 0, ref = abs(P[1].y - P[0].y) > .9 * P[0].distanceTo(P[1]) ? new V(1, 0, 0) : new V(0, 1, 0);
    P.forEach((q, j) => { d.copy(P[Math.min(j + 1, P.length - 1)]).sub(P[max(0, j - 1)]).normalize(); side.crossVectors(d, ref).normalize(); out.crossVectors(side, d); if (j) long += q.distanceTo(P[j - 1]); for (let s = 0; s <= sides; s++) { const a = s / sides * 2 * PI, n = new V().addScaledVector(side, cos(a)).addScaledVector(out, sin(a)), w = r[j] * (1 + rough * noise(cos(a) * 1.3 + j * .37 + 5, sin(a) * 1.3 + q.y * .4)); this.vert(q.clone().addScaledVector(n, w), n, [s / sides * around, long * up], c, k); } });
    for (let j = 0; j < P.length - 1; j++) for (let s = 0; s < sides; s++) { const a = start + j * (sides + 1) + s; this.i.push(a, a + 1, a + sides + 1, a + 1, a + sides + 2, a + sides + 1); }
    if (cap) { const m = this.vert(P[P.length - 1], d, [.5, long], c, k), l = start + (P.length - 1) * (sides + 1); for (let s = 0; s < sides; s++) this.i.push(l + s, l + s + 1, m); } return this;
  }
  // A lumpy stone or any rounded thing
  stone(at, r, { detail = 2, rough = .25, seed = 1, c = [1, 1, 1], k = 0, turn = 0, flat = 0, freq = 1.1 } = {}) {
    const g = new T.IcosahedronGeometry(1, detail), p = g.attributes.position, v = new V(), start = this.k.length, map = new Map(), q = new T.Quaternion().setFromAxisAngle(new V(0, 1, 0), turn), idx = [];
    for (let j = 0; j < p.count; j++) { v.fromBufferAttribute(p, j); const key = v.toArray().map(x => x.toFixed(3)).join(); let i = map.get(key); if (i === undefined) { const m = 1 + rough * (noise(v.x * freq + seed * 7.3, v.y * freq + v.z * freq * .8 + seed) + .5 * noise(v.z * 2.3 * freq + seed, v.x * 2.3 * freq - v.y * 1.7)); const w = v.clone().multiplyScalar(m); if (flat && w.y < -flat) w.y = -flat; w.set(w.x * r[0], w.y * r[1], w.z * r[2]).applyQuaternion(q); i = this.vert(w.add(new V(...at)), new V(), [0, 0], c, k); map.set(key, i); } idx.push(i); }
    g.dispose(); this.i.push(...idx); this.smooth(start, idx); return this;
  }
  smooth(start, idx) { const a = new V(), b = new V(), c = new V(), n = this.n, P = i => new V(this.p[i * 3], this.p[i * 3 + 1], this.p[i * 3 + 2]); for (let j = 0; j < idx.length; j += 3) { a.copy(P(idx[j])); b.copy(P(idx[j + 1])).sub(a); c.copy(P(idx[j + 2])).sub(a); b.cross(c); for (let m = 0; m < 3; m++) { n[idx[j + m] * 3] += b.x; n[idx[j + m] * 3 + 1] += b.y; n[idx[j + m] * 3 + 2] += b.z; } } for (let i = start; i < this.k.length; i++) { const l = hypot(n[i * 3], n[i * 3 + 1], n[i * 3 + 2]) || 1; n[i * 3] /= l; n[i * 3 + 1] /= l; n[i * 3 + 2] /= l; } }
  build() { const g = new T.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new T.Float32BufferAttribute(a, n)); f('position', this.p, 3); f('normal', this.n, 3); f('uv', this.uv, 2); f('color', this.c, 3); f('part', this.k, 1); g.setIndex(this.i); g.computeBoundingSphere(); return g; }
}
