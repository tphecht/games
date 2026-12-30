// Walking through the house: what is in the way, and how to get from here to there.
import { PLOTS, CAGES, ROOMS, GATES, SPOTS, STAND, roomAt, front } from './places.js';
const { max, min, hypot, abs, sin, round, floor, ceil } = Math, R = .27, G = .25, X0 = -19.5, Z0 = -15.5, W = ceil(34.5 / G), D = ceil(22 / G);
export class Walk {
  constructor(H) { this.H = H; this.solid(); }
  solid() {
    const H = this.H, s = this.boxes = []; PLOTS.forEach((P, i) => { const C = H.plots[i]; if (!C) return; const K = CAGES[C.kind], t = abs(sin(P.ry)) > .5; s.push([P.x - (t ? K.d : K.w) / 2, P.z - (t ? K.w : K.d) / 2, P.x + (t ? K.d : K.w) / 2, P.z + (t ? K.w : K.d) / 2]); });
    for (const k of ['sink', 'food', 'bin', 'desk', 'incubator', 'tubs', 'pairs', 'lab']) { const o = SPOTS[k]; s.push([o.x - o.w, o.z - o.d, o.x + o.w, o.z + o.d]); } if (H.look.plant) for (const [x, z] of [[-1.55, -5.4], [1.55, -5.4]]) s.push([x - .2, z - .2, x + .2, z + .2]);
    this.rounds = [[0, -10.65, 1.4], [-14, 0, .62], [-12.6, 1.25, .35]]; this.grid = null; this.key = this.sign();
  }
  sign() { return this.H.plots.map(C => C ? C.kind[0] : '-').join('') + (this.H.level >= 5) + !!this.H.moon + this.H.look.plant; }
  fresh() { if (this.sign() !== this.key) this.solid(); }
  // Can a keeper stand here?
  free(x, z, r = R) { const open = { nursery: true, rain: this.H.level >= 5, moon: !!this.H.moon }; let ok = false; for (const k in ROOMS) { const b = ROOMS[k].box; if (k !== 'hall' && !open[k]) continue; if (x > b[0] + r && x < b[2] - r && z > b[1] + r && z < b[3] - r) { ok = true; break; } } if (!ok) for (const k in GATES) { const g = GATES[k], t = k === 'rain'; if (open[k] && x > g[0] + (t ? r * .4 : -.2) && x < g[2] - (t ? r * .4 : -.2) && z > g[1] + (t ? -.2 : r * .4) && z < g[3] - (t ? -.2 : r * .4)) { ok = true; break; } } if (!ok) return false; for (const b of this.boxes) if (x > b[0] - r && x < b[2] + r && z > b[1] - r && z < b[3] + r) return false; for (const [a, c, q] of this.rounds) if (hypot(x - a, z - c) < q + r * .7) return false; return true; }
  // Takes a step and slides along whatever is in the way
  step(me, dx, dz) { const n = max(1, ceil(hypot(dx, dz) / .06)); for (let i = 0; i < n; i++) { const a = dx / n, b = dz / n; if (this.free(me.x + a, me.z + b)) { me.x += a; me.z += b; } else if (this.free(me.x + a, me.z)) me.x += a; else if (this.free(me.x, me.z + b)) me.z += b; else if (!this.free(me.x, me.z)) { const p = this.nearest(me.x, me.z); me.x += (p.x - me.x) * .3; me.z += (p.z - me.z) * .3; } } }
  nearest(x, z) { if (this.free(x, z)) return { x, z }; for (let r = .1; r < 4; r += .1) for (let a = 0; a < 16; a++) { const p = { x: x + Math.cos(a * .3927) * r, z: z + sin(a * .3927) * r }; if (this.free(p.x, p.z)) return p; } return { x: 0, z: 3 }; }
  clear(a, b) { const d = hypot(b.x - a.x, b.z - a.z), n = ceil(d / .1); for (let i = 1; i < n; i++) if (!this.free(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n)) return false; return true; }
  // The way from a to b as a few points, or null
  path(a, b) {
    this.fresh(); const g = this.grid ||= (() => { const g = new Uint8Array(W * D); for (let i = 0; i < W; i++) for (let j = 0; j < D; j++) g[j * W + i] = this.free(X0 + i * G, Z0 + j * G) ? 1 : 0; return g; })(); const A = this.nearest(a.x, a.z), B = this.nearest(b.x, b.z); if (this.clear(A, B)) return [B]; const cell = p => { let i = round((p.x - X0) / G), j = round((p.z - Z0) / G); for (let r = 0; r < 4; r++) for (let u = -r; u <= r; u++) for (let v = -r; v <= r; v++) if (g[(j + v) * W + i + u]) return (j + v) * W + i + u; return -1; }, s = cell(B), e = cell(A); if (s < 0 || e < 0) return null; const from = new Int32Array(W * D).fill(-1), q = [s]; from[s] = s; for (let n = 0; n < q.length && from[e] < 0; n++) { const c = q[n]; for (const d of [1, -1, W, -W]) if (g[c + d] && from[c + d] < 0) { from[c + d] = c; q.push(c + d); } } if (from[e] < 0) return null;
    const P = []; for (let c = e; c !== s; c = from[c]) P.push({ x: X0 + c % W * G, z: Z0 + floor(c / W) * G }); P.push(B); const out = []; let at = A, i = 0; while (i < P.length) { let k = i; for (let j = P.length - 1; j >= i; j--) if (this.clear(at, P[j])) { k = j; break; } out.push(P[k]); at = P[k]; i = k + 1; } return out;
  }
  // Where to stand for a plot or a thing
  stand(t) { if (t.plot !== undefined) { const C = this.H.plots[t.plot]; for (const d of [1.55, 1.3, 1.1, .95]) { const p = front(PLOTS[t.plot], d); if (this.free(p.x, p.z)) return p; } return front(PLOTS[t.plot], 1.2); } if (t.spot === 'nest') return { x: -11.6, z: 1.6, yaw: -Math.PI / 2 - .2 }; const s = STAND[t.spot]; return { x: s[0], z: s[1], yaw: s[2] * Math.PI / 2 }; }
}
