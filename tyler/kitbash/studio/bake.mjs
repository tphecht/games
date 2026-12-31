// Sculpts everything and packs it into ../minis.bin. Needs meshoptimizer: npm i --no-save meshoptimizer
//   node bake.mjs            all of it, a few minutes
//   node bake.mjs knight     only things with that in their name; the rest comes from the last time
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { serialize, deserialize } from 'node:v8';
import { gzipSync } from 'node:zlib';
import { cpus, tmpdir } from 'node:os';
import { Clay } from './clay.mjs';
import { FIGS } from './figures.mjs';
import { ARMS } from './arms.mjs';
import * as KIT0 from './kit.mjs';
import { BASES } from './ground.mjs';
import { BACKS } from './backs.mjs';
import { HATS, FACES, EXTRAS } from './hats.mjs';
const KIT = { ...KIT0, BASES, BACKS, HATS, FACES, EXTRAS };

const STORE = process.env.STORE || tmpdir() + '/kitbash-clay'; mkdirSync(STORE, { recursive: true });
const jobs = {}, job = (name, min, max, voxel, tris, fn) => { jobs[name] = { min, max, voxel, tris, fn }; };
for (const [id, f] of Object.entries(FIGS)) {
  const b = f.box || 1; job(`body.${id}`, [-.95 * b, -.02, -1.0 * b], [.95 * b, 1.5 * b, .95 * b], f.voxel || .0085, f.tris || 4600, s => f.body(s, f.rig()));
  if (f.cape) job(`cape.${id}`, [-1.0, -.02, -1.15], [1.0, 2.3, .7], .009, 1100, s => f.cape(s, f.rig()));
  if (f.head) job(`head.${id}`, [-.62, -.75, -.62], [.62, .95, .75], .0068, f.headTris || 2300, s => f.head(s));
}
for (const [id, a] of Object.entries(ARMS)) for (const k of ['up', 'fore', 'hand']) job(`arm.${id}.${k}`, [-.3, -.2, -.35], [.3, .5, .35], .0062, k === 'hand' ? 520 : 480, s => a[k](s));
for (const [id, f] of Object.entries(KIT.WEAPONS)) job(`weapon.${id}`, [-.5, -.85, -.5], [.5, 1.55, 1.0], .0066, 1000, f);
for (const [kind, set, lo, hi, n] of [['prop', KIT.PROPS, [-.4, -.4, -.4], [.4, .7, .4], 700], ['hat', KIT.HATS, [-.6, -.6, -.65], [.6, 1, .65], 1500], ['face', KIT.FACES, [-.62, -.6, -.6], [.62, .95, .7], 1500], ['extra', KIT.EXTRAS, [-.62, -.6, -.6], [.62, .95, .7], 900], ['back', KIT.BACKS, [-.65, -.95, -.95], [1.15, 1.45, .5], 1400], ['base', KIT.BASES, [-.72, -.32, -.72], [.72, .6, .72], 1500]]) for (const [id, f] of Object.entries(set || {})) job(`${kind}.${id}`, lo, hi, kind === 'back' || kind === 'base' ? .0085 : .0068, n, f);

// Small steps become small numbers, and low and high bytes go apart: that compresses best
const zig = v => v < 0 ? -v * 2 - 1 : v * 2, split = a => { const b = new Uint8Array(a.length * 2); a.forEach((v, i) => { b[i] = v & 255; b[a.length + i] = v >> 8; }); return b; };
const file = n => `${STORE}/${n}.bin`;
if (!isMainThread) {
  for (const n of workerData) { const j = jobs[n], t = Date.now(); try { const s = new Clay(j.min, j.max, j.voxel); j.fn(s); const m = await s.mesh(j.tris); writeFileSync(file(n), serialize(m)); parentPort.postMessage([n, m.n, m.idx.length / 3, Date.now() - t]); } catch (e) { parentPort.postMessage([n, e.stack.split('\n').slice(0, 4).join(' | ')]); } }
} else {
  const want = process.argv.slice(2), list = Object.keys(jobs).filter(n => (want[0] !== 'pack') && (!want.length || want.some(w => n.includes(w)) || !existsSync(file(n)))), N = Math.min(cpus().length, list.length);
  await Promise.all(Array.from({ length: N }, (_, i) => new Promise(done => { const w = new Worker(new URL(import.meta.url), { workerData: list.filter((_, k) => k % N === i), resourceLimits: { maxOldGenerationSizeMb: 3000 } }); w.on('message', m => (m.length === 2 || process.env.TALK) && console.log(...m)); w.on('error', e => console.log(e.stack)); w.on('exit', done); })));
  // Pack: a list of what is where, then the numbers of all meshes, compressed as one
  const meshes = {}, parts = []; let at = 0; const push = a => { parts.push(Buffer.from(a.buffer, a.byteOffset, a.byteLength)); at += a.byteLength; };
  for (const n of Object.keys(jobs)) {
    if (!existsSync(file(n))) continue; const m = deserialize(readFileSync(file(n))), pos = new Uint16Array(m.n * 3), nor = new Int8Array(m.n * 2), tone = new Uint8Array(m.n), idx = new Uint16Array(m.idx.length);
    for (let q = 0; q < 3; q++) for (let i = 0, was = 0; i < m.n; i++) { const v = Math.round(m.pos[i * 3 + q] * 4000); pos[q * m.n + i] = zig(v - was); was = v; }
    for (let i = 0; i < m.n; i++) { let [x, y, z] = m.nor.subarray(i * 3, i * 3 + 3); const l = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; x /= l; y /= l; if (z < 0) [x, y] = [(1 - Math.abs(y)) * (x < 0 ? -1 : 1), (1 - Math.abs(x)) * (y < 0 ? -1 : 1)]; nor[i] = Math.round(x * 127); nor[m.n + i] = Math.round(y * 127); tone[i] = Math.round(m.fold[i] * 15) << 4 | Math.round(m.edge[i] * 15); }
    let was = 0; m.idx.forEach((v, i) => { idx[i] = zig(v - was); was = v; });
    meshes[n] = [at, m.n, m.idx.length]; push(split(pos)); push(split(idx)); push(nor); push(m.col); push(tone); if (at & 1) push(new Uint8Array(1));
  }
  const round = a => [...a].map(v => +v.toFixed(4)), figs = {};
  for (const [id, f] of Object.entries(FIGS)) { const J = f.rig(); figs[id] = { arms: f.arm ? J.arms.map(round) : null, neck: round(J.neck.elements), back: round(J.back.elements), arm: f.arm, offhand: f.offhand, thick: f.thick, reach: f.reach, head: f.headSize, grip: f.grip, hold: f.hold, strap: f.strap, wings: f.wings }; }
  const head = Buffer.from(JSON.stringify({ meshes, figs })), size = Buffer.alloc(4); size.writeUInt32LE(head.length + (head.length & 1)); const out = gzipSync(Buffer.concat([size, head, Buffer.alloc(head.length & 1, 32), ...parts]), { level: 9 });
  writeFileSync(new URL('../minis.bin', import.meta.url), out); console.log(list.length, 'sculpted,', Object.keys(meshes).length, 'packed,', (out.length / 1e6).toFixed(2), 'MB,', Object.values(meshes).reduce((n, m) => n + m[2] / 3, 0), 'triangles');
}
