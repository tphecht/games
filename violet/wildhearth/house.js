// The ground, the garden fence, the floors, and the walls that get out of the way of the camera.
import * as T from './lib/three.js';
import { Shape, col, mix, dark, light, rng, texture, clamp, smooth } from './geo.js';
import { LOT } from './sim.js';
import { FLOORS, WALLS } from './catalog.js';
import { thingGeo, thingMat } from './things.js';
import { BY } from './catalog.js';

const HIGH = 2.45, LOW = .3, HALF = .06, PI = Math.PI;
export const wind = { value: 0 }, snow = { value: 0 };

// Soft hills of numbers, always the same
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x, z) { const X = Math.floor(x), Z = Math.floor(z), u = smooth(x - X), v = smooth(z - Z); return (hash(X, Z) * (1 - u) + hash(X + 1, Z) * u) * (1 - v) + (hash(X, Z + 1) * (1 - u) + hash(X + 1, Z + 1) * u) * v; }
const cloud = (x, z) => noise(x, z) * .55 + noise(x * 2.1 + 7, z * 2.1) * .3 + noise(x * 4.3, z * 4.3 + 3) * .15;
const PATH = [[11.5, 10.4], [11.4, 13], [11.9, 15.6], [11.3, 18.4], [11.5, 21], [11.9, 25], [9, 31], [3, 38], [-8, 48]];
const toPath = (x, z) => { let m = 99; for (let i = 1; i < PATH.length; i++) { const [a, b] = PATH[i - 1], [c, d] = PATH[i], t = clamp(((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)); m = Math.min(m, Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t)); } return m; };
const outside = (x, z) => Math.max(0, LOT.x0 - x, x - LOT.x1, LOT.z0 - z, z - LOT.z1);
export const ground = (x, z) => { const o = outside(x, z); return -.03 + smooth(clamp((o - 2) / 22)) * (cloud(x * .06 + 5, z * .06) * 9 - 1.6) * (toPath(x, z) < 4 ? smooth(clamp(toPath(x, z) / 4)) : 1); };

// Snow settles on everything that uses one of these
function whiten(mat, strength = 1, sway = 0) {
  mat.onBeforeCompile = s => {
    s.uniforms.snow = snow; s.uniforms.wind = wind;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float snow;').replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(.6, .67, .78) * (.7 + .3 * diffuseColor.g / .5), snow * ${strength.toFixed(2)});`);
    if (sway) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float wind;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvec4 at0 = instanceMatrix * vec4(0., 0., 0., 1.);\ntransformed.x += sin(wind * 1.7 + at0.x * .8 + at0.z * .5) * position.y * ${sway.toFixed(2)};`);
  };
  return mat;
}

// Trees of the wood that stand between the camera and what it looks at step aside
const trees = [], NONE = new T.Matrix4().makeScale(0, 0, 0);
export function clearView(cam, at) {
  const dx = at.x - cam.x, dz = at.z - cam.z, l = Math.hypot(dx, dz) || 1;
  for (const t of trees) {
    const k = Math.max(0, Math.min(.8, ((t.x - cam.x) * dx + (t.z - cam.z) * dz) / l / l)), away = Math.hypot(t.x - cam.x - dx * k, t.z - cam.z - dz * k) < 3.2 && cam.y * (1 - k) < 7;
    if (away !== t.away) { t.away = away; t.q.setMatrixAt(t.i, away ? NONE : t.m); t.q.instanceMatrix.needsUpdate = true; }
  }
}
let grassArt;
export function buildGround(scene) {
  const { x0: X0, z0: Z0, x1: W, z1: D } = LOT; trees.length = 0;
  const grass = grassArt ||= texture(256, (g, s) => { const r = rng(3); for (let i = 0; i < 2600; i++) { const v = 205 + r() * 50 | 0; g.strokeStyle = `rgb(${v},${v},${v - 8})`; g.lineWidth = 1 + r(); const x = r() * s, y = r() * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 5, y - 3 - r() * 6); g.stroke(); } });
  const mat = whiten(new T.MeshLambertMaterial({ vertexColors: true, map: grass }), .92);
  const sheet = (x0, z0, x1, z1, step, skip) => {
    const nx = Math.round((x1 - x0) / step), nz = Math.round((z1 - z0) / step), pos = [], c = [], uv = [], idx = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const x = x0 + i * step, z = z0 + j * step, n = cloud(x * .22, z * .22), m = cloud(x * .9 + 40, z * .9), o = outside(x, z), p = toPath(x, z) + (m - .5) * .9;
      let k = mix('#466836', '#7d9550', n * 1.3 - .15); k = mix(k, '#6b8440', m * .5); if (o > 1) k = mix(k, '#3f5f38', clamp(o / 14) * .8);
      k = mix(k, mix('#a58a62', '#8a7150', m), 1 - smooth(clamp((p - .45) / .45)));
      const fire = Math.hypot(x - 7.5, z - 15.5); if (fire < 1.5) k = mix(k, '#7a6248', 1 - fire / 1.5);
      pos.push(x, ground(x, z), z); c.push(k.r, k.g, k.b); uv.push(x / 2.5, z / 2.5);
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * step, z = z0 + j * step; if (skip && x >= skip[0] && x < skip[2] && z >= skip[1] && z < skip[3]) continue; const a = j * (nx + 1) + i, b = a + nx + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const q = new T.Mesh(g, mat); q.receiveShadow = true; scene.add(q); return q;
  };
  sheet(X0 - 1, Z0 - 1, W + 2, D + 2, .25); sheet(X0 - 51, Z0 - 51, W + 52, D + 52, 2, [X0 - 1, Z0 - 1, W + 2, D + 2]);
  // The wood around it
  const r = rng(12), spots = []; for (let i = 0; i < 900 && spots.length < 120; i++) { const x = X0 - 34 + r() * (W - X0 + 68), z = Z0 - 34 + r() * (D - Z0 + 68), o = outside(x, z); if (o < 3 || (z > D && o < 6) || toPath(x, z) < 3 || spots.some(s => Math.hypot(s[0] - x, s[1] - z) < 2.6)) continue; spots.push([x, z]); }
  const many = (geo, list, m, size) => { const q = new T.InstancedMesh(geo, m, list.length), o = new T.Object3D(); list.forEach(([x, z], i) => { const s = size[0] + r() * size[1]; o.position.set(x, ground(x, z) - .05, z); o.rotation.y = r() * 7; o.scale.set(s, s * (.9 + r() * .3), s); o.updateMatrix(); q.setMatrixAt(i, o.matrix); if (size[0] > 1) trees.push({ q, i, x, z, m: o.matrix.clone(), away: false }); }); q.frustumCulled = false; scene.add(q); return q; };
  const white = whiten(thingMat.clone(), .45), mid = g => { const q = g.clone(); q.translate(-.5, 0, -.5); return q; };
  many(mid(thingGeo({ k: BY.pine, x: 0, z: 0 })), spots.filter((s, i) => i % 5 < 3), white, [1.3, 1.3]); many(mid(thingGeo({ k: BY.appletree, x: 0, z: 0, pickedToday: 1 })), spots.filter((s, i) => i % 5 === 3), white, [1.5, .9]); many(mid(thingGeo({ k: BY.birch, x: 0, z: 0 })), spots.filter((s, i) => i % 5 === 4), white, [1.4, .7]);
  const st = []; for (let i = 0; i < 26; i++) { const x = X0 - 14 + r() * (W - X0 + 28), z = Z0 - 14 + r() * (D - Z0 + 28); if (outside(x, z) > 1.5 && toPath(x, z) > 1.6) st.push([x, z]); } many(mid(thingGeo({ k: BY.rock, x: 0, z: 0 })), st, white, [.6, 1]);
  // The fence
  const s = new Shape(), wood = '#7a5a40', rail = (x0, z0, x1, z1) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.8)), a = Math.atan2(x1 - x0, z1 - z0); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; s.box(x, -.1, z, .13, .92, .13, mix(wood, '#8d7a60', r() * .6)); if (i < n) { const l = Math.hypot(x1 - x0, z1 - z0) / n; for (const y of [.28, .6]) s.at(x + (x1 - x0) / n / 2, y + (r() - .5) * .05, z + (z1 - z0) / n / 2, () => s.box(0, 0, 0, .05, .1, l, mix(wood, '#9a8568', r() * .5)), { ry: a, rx: (r() - .5) * .03 }); } } };
  rail(X0 - .25, Z0 - .25, W + .25, Z0 - .25); rail(X0 - .25, Z0 - .25, X0 - .25, D + .25); rail(W + .25, Z0 - .25, W + .25, D + .25); rail(X0 - .25, D + .25, 10.3, D + .25); rail(12.7, D + .25, W + .25, D + .25);
  for (const x of [10.3, 12.7]) { s.box(x, -.1, D + .25, .24, 1.6, .24, '#5d432f'); s.ball(x, 1.62, D + .25, .15, '#d9a93f'); }
  const f = new T.Mesh(s.build(), whiten(thingMat.clone(), .3)); f.castShadow = true; scene.add(f);
}

// Tufts of grass, wherever nobody walks and nothing stands
export function buildGrass(count) {
  const s = new Shape(); for (let i = 0; i < 5; i++) { const a = i * 1.26, l = .05 + (i % 3) * .02, h = .13 + (i % 2) * .06; s.at(0, 0, 0, () => { const q = [s.vert(-.016, 0, 0, '#56743a'), s.vert(.016, 0, 0, '#56743a'), s.vert(0, h, l, '#b2c468')]; s.tri(...q); s.tri(q[0], q[2], q[1]); }, { ry: a }); }
  const m = new T.InstancedMesh(s.build(), whiten(new T.MeshLambertMaterial({ vertexColors: true }), .6, .22), count); m.frustumCulled = false; m.receiveShadow = true; return m;
}
export function sowGrass(mesh, S) {
  const r = rng(77), o = new T.Object3D(), busy = new Set(); for (const it of S.items) if (!it.k.mess && it.k.id !== 'flowers') for (const t of S.tiles(it)) busy.add(t.join());
  let n = 0; for (let i = 0; i < mesh.count * 3 && n < mesh.instanceMatrix.count; i++) { const x = LOT.x0 - 2 + r() * (LOT.w + 4), z = LOT.z0 - 2 + r() * (LOT.d + 4), size = .7 + r() * .9; if (S.roomAt(x, z) >= 0 || busy.has(`${Math.floor(x)},${Math.floor(z)}`) || toPath(x, z) < .8 || cloud(x * .5, z * .5) < .4) continue; if ([[.1, 0], [-.1, 0], [0, .1], [0, -.1]].some(([a, b]) => S.roomAt(x + a, z + b) >= 0)) continue; o.position.set(x, ground(x, z), z); o.rotation.y = r() * 7; o.scale.set(size, size, size); o.updateMatrix(); mesh.setMatrixAt(n++, o.matrix); }
  o.scale.set(0, 0, 0); o.updateMatrix(); for (let i = n; i < mesh.instanceMatrix.count; i++) mesh.setMatrixAt(i, o.matrix); mesh.instanceMatrix.needsUpdate = true;
}

// ---------- Surfaces ----------
const hexOf = c => '#' + col(c).getHexString();
const FLOOR_ART = {
  oak: 'planks', dark: 'planks', moss(g, s, c) { const r = rng(4); for (let i = 0; i < 1500; i++) { g.fillStyle = hexOf(mix(dark(c, .2), light(c, .25), r())); g.beginPath(); g.arc(r() * s, r() * s, 1 + r() * 3, 0, 7); g.fill(); } },
  stone(g, s, c) { const r = rng(6); g.fillStyle = hexOf(dark(c, .45)); g.fillRect(0, 0, s, s); const rows = 4, h = s / rows; for (let j = 0; j < rows; j++) { let x = -(j % 2) * h * .5; while (x < s) { const w = h * (.8 + ((j * 3 + Math.round(x / h)) % 3) * .3); for (const o of [0, -s, s]) { g.fillStyle = hexOf(mix(dark(c, .12), light(c, .12), hash(j, Math.round(x)))); g.beginPath(); g.roundRect(x + 2 + o, j * h + 2, w - 4, h - 4, 7); g.fill(); } x += w; } } },
  tile(g, s, c) { const q = s / 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = hexOf(dark(c, .4)); g.fillRect(i * q, j * q, q, q); g.fillStyle = hexOf((i + j) % 2 ? light(c, .5) : c); g.fillRect(i * q + 1.5, j * q + 1.5, q - 3, q - 3); g.fillStyle = hexOf((i + j) % 2 ? c : light(c, .6)); g.beginPath(); g.arc((i + .5) * q, (j + .5) * q, q * .14, 0, 7); g.fill(); } },
  check(g, s, c) { const q = s / 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#5a4536' : hexOf(c); g.fillRect(i * q, j * q, q, q); g.strokeStyle = '#0002'; g.strokeRect(i * q, j * q, q, q); } },
  night(g, s, c) { const q = s / 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = hexOf(mix(c, '#22284f', hash(i, j) * .6)); g.fillRect(i * q + 1, j * q + 1, q - 2, q - 2); if ((i * 3 + j * 5) % 4 === 0) { g.fillStyle = '#e8d490'; g.save(); g.translate((i + .5) * q, (j + .5) * q); g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * PI / 4, r = k % 2 ? 4 : 13; g.lineTo(Math.sin(a) * r, Math.cos(a) * r); } g.fill(); g.restore(); } } },
  red(g, s, c) { const n = 8, h = s / n; g.fillStyle = '#6b4a3c'; g.fillRect(0, 0, s, s); for (let j = 0; j < n; j++) for (let i = -1; i < 4; i++) { g.fillStyle = hexOf(mix(dark(c, .2), light(c, .15), hash((i + 4) % 4, j))); g.fillRect(i * s / 4 + (j % 2) * s / 8 + 1.5, j * h + 1.5, s / 4 - 3, h - 3); if (i === 3 && j % 2) g.fillRect(-s / 8 + 1.5, j * h + 1.5, s / 4 - 3, h - 3); } },
};
const planks = (g, s, c) => { const n = 8, h = s / n; for (let j = 0; j < n; j++) { const cut = (hash(j, 2) * s) | 0; for (const [x, w, k] of [[0, cut, 1], [cut, s - cut, 2]]) { g.fillStyle = hexOf(mix(dark(c, .22), light(c, .12), hash(j, x ? 9 : 9))); g.fillRect(x, j * h, w, h); } g.strokeStyle = '#0003'; g.lineWidth = 1; for (let i = 0; i < 5; i++) { const y = (j + hash(i, j)) * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(s * .3, y + 3, s * .6, y - 3, s, y); g.stroke(); } g.fillStyle = '#0006'; g.fillRect(0, j * h, s, 1.6); g.fillRect(cut, j * h, 1.6, h); } };
const mats = new Map();
export const floorMat = i => { const f = FLOORS[i] || FLOORS[0], key = 'f' + f.id; if (!mats.has(key)) mats.set(key, new T.MeshLambertMaterial({ map: texture(256, (g, s) => { g.fillStyle = f.c; g.fillRect(0, 0, s, s); const a = FLOOR_ART[f.id]; (a === 'planks' ? planks : a)(g, s, f.c); }) })); return mats.get(key); };
const WALL_ART = {
  timber: (g, s, c) => { g.save(); g.translate(s, 0); g.rotate(PI / 2); planks(g, s, c); g.restore(); }, stone: (g, s, c) => FLOOR_ART.stone(g, s, c),
  plaster: (g, s, c) => { const r = rng(5); for (let i = 0; i < 240; i++) { g.fillStyle = r() < .5 ? '#ffffff14' : '#6b503010'; g.beginPath(); g.ellipse(r() * s, r() * s, 4 + r() * 22, 3 + r() * 10, r() * 3, 0, 7); g.fill(); } },
};
const paper = (g, s, c) => { const q = s / 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.save(); g.translate((i + .5) * q, (j + (i % 2) * .5 + .25) * q); g.fillStyle = hexOf(light(c, .28)); for (const a of [-.8, 0, .8]) { g.save(); g.rotate(a); g.beginPath(); g.ellipse(0, -q * .2, q * .055, q * .17, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = hexOf(dark(c, .15)); g.fillRect(-1, -q * .1, 2, q * .26); g.restore(); } };
export const wallMat = i => { const f = i < 0 ? { id: 'plaster', c: '#d9c9a8' } : WALLS[i] || WALLS[0], key = 'w' + i; if (!mats.has(key)) mats.set(key, new T.MeshLambertMaterial({ vertexColors: true, map: texture(256, (g, s) => { g.fillStyle = f.c; g.fillRect(0, 0, s, s); (WALL_ART[f.id] || paper)(g, s, f.c); }) })); return mats.get(key); };
export const surfaceArt = (kind, i) => (kind === 'f' ? floorMat(i) : wallMat(i)).map.image; // for the build menu
const wood = new T.MeshLambertMaterial({ vertexColors: true });
export const glass = new T.MeshBasicMaterial({ color: '#9fc4d8', transparent: true, opacity: .38, side: T.DoubleSide });

class Faces {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; }
  quad(a, b, c, d, n, uv, k) { for (const i of [0, 1, 2, 0, 2, 3]) { const q = [a, b, c, d][i]; this.p.push(...q); this.n.push(...n); this.u.push(...uv[i]); this.c.push(k.r, k.g, k.b); } }
  mesh(mat) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); const m = new T.Mesh(g, mat); m.receiveShadow = true; return m; }
}

export function buildFloors(S) {
  const g = new T.Group(), by = {}, white = col('#ffffff'), foot = new Faces(), stone = col('#77736b');
  for (const r of S.rooms) { const f = by[r.f] ||= new Faces(), [a, b, c, d] = [r.x, r.z, r.x + r.w, r.z + r.d]; f.quad([a, 0, d], [c, 0, d], [c, 0, b], [a, 0, b], [0, 1, 0], [[a / 2, -d / 2], [c / 2, -d / 2], [c / 2, -b / 2], [a / 2, -b / 2]], white); const e = .16, y = -.012; foot.quad([a - e, y, d + e], [c + e, y, d + e], [c + e, y, b - e], [a - e, y, b - e], [0, 1, 0], [[0, 0], [0, 0], [0, 0], [0, 0]], stone); }
  for (const k in by) g.add(by[k].mesh(floorMat(+k))); if (S.rooms.length) g.add(foot.mesh(wood)); return g;
}

// side: from where the camera looks (+1 or -1 along x and z). mode: cut, up, down
export function buildWalls(S, sx, sz, mode) {
  const { x0: X0, z0: Z0, x1: W, z1: D } = LOT, g = new T.Group(), by = {}, trim = new Shape(), panes = new Faces(), F = i => by[i] ||= new Faces(), white = col('#ffffff'), cap = col('#4a382c'), beam = '#5d4230', open = [];
  const skin = r => r < 0 ? -1 : S.rooms[r].l, full = { up: 1, down: 0 }[mode];
  const isLow = (o, x, z) => { if (full !== undefined) return !full; const behind = o === 'h' ? S.roomAt(x, sz > 0 ? z - 1 : z) : S.roomAt(sx > 0 ? x - 1 : x, z); return behind >= 0; };
  for (const o of ['h', 'v']) for (let z = Z0; z <= D; z++) for (let x = X0; x <= W; x++) {
    if (o === 'h' ? x === W : z === D) continue; if (!S.isWall(o, x, z)) continue;
    const gap = S.gaps[`${o},${x},${z}`], low = isLow(o, x, z), H = low ? LOW : HIGH, at = o === 'h' ? x : z;
    // A place on the wall: u along it, y up, w across it
    const P = o === 'h' ? (u, y, w) => [x + u, y, z + w] : (u, y, w) => [x + w, y, z + u], N = o === 'h' ? w => [0, 0, w] : w => [w, 0, 0];
    const before = o === 'h' ? S.roomAt(x, z - 1) : S.roomAt(x - 1, z), after = S.roomAt(x, z);
    const next = d => o === 'h' ? S.isWall('h', x + d, z) && x + d >= X0 && x + d < W : S.isWall('v', x, z + d) && z + d >= Z0 && z + d < D;
    const e0 = -HALF + .001, e1 = 1 + HALF - .001;
    const plate = (u0, u1, y0, y1, w, r) => { if (u1 - u0 < .001 || y1 - y0 < .001) return; const n = N(Math.sign(w)), flip = (o === 'h') === (w > 0), [a, b] = flip ? [u0, u1] : [u1, u0], T0 = r >= 0 || y0 >= .6 ? white : white, f = F(skin(r)); const q = (ya, yb, k0, k1) => { const base = f.c.length; f.quad(P(a, ya, w), P(b, ya, w), P(b, yb, w), P(a, yb, w), n, [[(at + a) / 2, ya / 2], [(at + b) / 2, ya / 2], [(at + b) / 2, yb / 2], [(at + a) / 2, yb / 2]], T0); if (k0 !== 1 || k1 !== 1) [k0, k0, k1, k0, k1, k1].forEach((k, i) => { for (let c = 0; c < 3; c++) f.c[base + i * 3 + c] *= k; }); }; const mid = Math.min(y1, .7); if (y0 < .7) { q(y0, mid, .68 + .32 * y0 / .7, .68 + .32 * mid / .7); if (y1 > .7) q(.7, y1, 1, 1); } else q(y0, y1, 1, 1); };
    const holes = low ? (gap === 'd' ? [[.06, .94, 0, 9]] : gap === 'a' ? [[-.0, 1, 0, 9]] : []) : gap === 'd' ? [[.06, .94, 0, 2.06]] : gap === 'a' ? [[0, 1, 0, 2.16]] : gap === 'w' ? [[.14, .86, .95, 2.0]] : [];
    const solid = holes.length ? [] : [[e0, e1, 0, H]];
    for (const [a, b, c, d] of holes) { solid.push([e0, a, 0, H], [b, e1, 0, H]); if (c > 0) solid.push([a, b, 0, c]); if (d < H) solid.push([a, b, d, H]); }
    for (const [a, b, c, d] of solid) { plate(a, b, c, d, HALF, after); plate(a, b, c, d, -HALF, before); }
    // The cut edge on top, and the ends
    const top = F(-2); const lid = (a, b, y) => { const w = HALF; top.quad(...(o === 'h' ? [P(a, y, w), P(b, y, w), P(b, y, -w), P(a, y, -w)] : [P(b, y, -w), P(b, y, w), P(a, y, w), P(a, y, -w)]), [0, 1, 0], [[0, 0], [0, 0], [0, 0], [0, 0]], cap); };
    if (low && holes.length) { lid(e0, holes[0][0], H); lid(holes[0][1], e1, H); } else lid(e0, e1, H);
    const end = (u, s, y0, y1) => { const w = HALF, pts = [P(u, y0, w), P(u, y0, -w), P(u, y1, -w), P(u, y1, w)], fl = (o === 'h') === (s > 0); top.quad(...(fl ? pts : pts.slice().reverse()), o === 'h' ? [s, 0, 0] : [0, 0, s], [[0, 0], [0, 0], [0, 0], [0, 0]], col(low ? '#6b5442' : '#6b5442')); };
    end(e0, -1, 0, H); end(e1, 1, 0, H);
    for (const [a, b, c, d] of holes) { end(a, 1, c, Math.min(d, H)); end(b, -1, c, Math.min(d, H)); if (d < H) { const w = HALF, y = d; top.quad(...(o === 'h' ? [P(a, y, -w), P(b, y, -w), P(b, y, w), P(a, y, w)] : [P(a, y, -w), P(a, y, w), P(b, y, w), P(b, y, -w)]), [0, -1, 0], [[0, 0], [0, 0], [0, 0], [0, 0]], cap); } if (c > 0) { const w = HALF + .05; const [px, , pz] = P(.5, 0, 0); trim.box(px, c - .05, pz, o === 'h' ? .84 : w * 2, .06, o === 'h' ? w * 2 : .84, beam); } }
    // Skirting inside, timber and stone outside
    const B = (u, y, w, lu, hh, lw, c, b = .01) => { const [px, , pz] = P(u, 0, w); trim.box(px, y, pz, o === 'h' ? lu : lw, hh, o === 'h' ? lw : lu, c, { b, shade: .1 }); };
    for (const [r, s] of [[after, 1], [before, -1]]) {
      const w = s * HALF, pieces = holes.length && holes[0][2] === 0 ? [[e0, holes[0][0]], [holes[0][1], e1]] : [[e0, e1]];
      for (const [a, b] of pieces) { if (b - a < .03) continue; if (r >= 0) B((a + b) / 2, 0, w + s * .008, b - a, .12, .03, '#6b4c35'); else B((a + b) / 2, -.05, w + s * .025, b - a + (holes.length ? 0 : .04), low ? .3 : .42, .07, mix('#7f8079', '#9a968a', hash(x, z)), .02); }
      if (!low) { if (r >= 0) B(.5, H - .1, w + s * .01, e1 - e0, .09, .035, '#6b4c35'); else { B(.5, H - .16, w + s * .02, e1 - e0 + .04, .16, .06, beam); if (at % 2 === 0 || !next(-1)) B(0, .3, w + s * .02, .13, H - .3, .06, beam); if (!next(1)) B(1, .3, w + s * .02, .13, H - .3, .06, beam); if (!gap && at % 4 === 1) { const [px, , pz] = P(.5, 0, w + s * .012); trim.at(px, 1.35, pz, () => trim.box(0, -.75, 0, o === 'h' ? .1 : .04, 1.5, o === 'h' ? .04 : .1, beam), o === 'h' ? { rz: .55 } : { rx: .55 }); } } }
    }
    if (gap === 'w' && !low) { const [px, , pz] = P(.5, 0, 0), a = P(.14, .95, 0), b = P(.86, .95, 0), c = P(.86, 2, 0), d = P(.14, 2, 0); panes.quad(a, b, c, d, N(1), [[0, 0], [0, 0], [0, 0], [0, 0]], white); for (const q of [.14, .5, .86]) B(q, .95, 0, q === .5 ? .035 : .07, 1.05, q === .5 ? .05 : .17, '#7a5a40'); for (const y of [.95, 1.46, 1.96]) B(.5, y, 0, .76, y === 1.46 ? .035 : .07, y === 1.46 ? .05 : .17, '#7a5a40'); }
    if (gap === 'd') { for (const q of [.03, .97]) B(q, 0, 0, .08, low ? LOW + .03 : 2.1, .19, '#5d4230'); if (!low) B(.5, 2.06, 0, 1.02, .1, .2, '#5d4230'); open.push({ o, x, z, low }); }
    if (gap === 'a' && !low) for (const q of [0, 1]) B(q, 0, 0, .1, 2.2, .17, '#5d4230'), B(.5, 2.14, 0, 1.0, .1, .17, '#5d4230');
  }
  for (const k in by) { const m = by[k].mesh(+k === -2 ? wood : wallMat(+k)); m.castShadow = true; g.add(m); }
  if (trim.pos.length) { const m = new T.Mesh(trim.build(), wood); m.castShadow = m.receiveShadow = true; g.add(m); }
  if (panes.p.length) g.add(panes.mesh(glass)); g.userData.doors = open; return g;
}
let leaf;
export function doorLeaf() { if (!leaf) { const s = new Shape(); s.box(.42, 0, 0, .84, 2.02, .055, '#7d5638'); for (const y of [.3, 1.0, 1.6]) s.box(.42, y, 0, .8, .1, .075, '#5d4230'); for (const q of [1, -1]) { s.ball(.74, 1.0, q * .05, .035, '#d9a93f'); s.box(.42, 1.28, q * .03, .22, .22, .012, '#c79a4a', { rz: 0 }); } leaf = s.build(); } const m = new T.Mesh(leaf, wood); m.castShadow = true; const p = new T.Group(); p.add(m); return p; }
