// Builds the ground of the valley and the mountains around it:  node studio/shape.mjs  writes land.bin, which map.js reads.
import fs from 'node:fs';
import { HALF, STEP, N, FAR, FARSTEP, FARN, TREELINE, LAKE, POOLS, DENS, TREE, BONES, STONES, riverAt, noise, fbm, near, clamp, mix, soft } from '../places.js';
const { abs, min, max, hypot } = Math;
const ridge = (x, z, o) => { let s = 0, a = .5, w = 1; for (let i = 0; i < o; i++) { const n = 1 - abs(noise(x, z)) * 1.5, m = n * n * w; s += m * a; w = clamp(m * 1.6); a *= .5; x = x * 2.05 + 5.3; z = z * 2.05 + 11.9; } return s; };
const FLATS = [...DENS.map(d => [d.x, d.z, 16, null]), [TREE[0], TREE[1], 26, null], [BONES[0], BONES[1], 30, null], [STONES[0], STONES[1], 24, null], [-90, -560, 40, 92]];
const seg = (x, z, ax, az, bx, bz) => { const vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)); return hypot(ax + vx * t - x, az + vz * t - z); };

function raw(x, z) {
  const wx = x + noise(x * .006, z * .006) * 38, wz = z + noise(x * .006 + 40, z * .006) * 38, rd = riverAt(x, z), out = max(abs(wx) * .97, abs(wz)), far = max(abs(x), abs(z));
  let h = 4.5 + fbm(x * .0042, z * .0042, 5) * 26 * soft(30, 260, rd) + fbm(x * .021, z * .021, 3) * 3.2 + soft(60, 520, rd) * 20;
  // mountains all around, highest in the north
  const north = soft(-300, -760, wz), rim = soft(520, 830, out); h += rim * (55 + 150 * ridge(x * .0034, z * .0034, 5)) + north * (30 + 190 * ridge(x * .0031 + 9, z * .0031, 6)) * soft(-330, -560, wz); if (far > 1000) h *= mix(1, .35, soft(1500, 2600, far));
  const tr = seg(wx, wz, -640, 130, -400, 470); h += soft(170, 0, tr) * (52 + 30 * ridge(x * .009, z * .009, 4)); const tt = hypot(wx - 480, wz + 480); h += soft(190, 20, tt) * (30 + 95 * ridge(x * .0125, z * .0125, 4) ** 1.4); h += soft(150, 10, hypot(x - 235, z - 640)) * 42;
  const pass = soft(120, 20, abs(x + 90 + (z + 560) * .2)) * soft(-330, -470, z); h = mix(h, min(h, 60 + soft(-420, -640, z) * 45 + noise(x * .02, z * .02) * 5), pass * .85);
  // open, level ground
  const lev = (cx, cz, r, y, k = 1) => { const w = soft(r, r * .45, hypot(x - cx, z - cz)) * k; h = mix(h, y + fbm(x * .012, z * .012, 3) * 5, w); }; lev(-150, 235, 250, 13, .85); lev(415, -160, 150, 16, .6); lev(560, 130, 130, 20, .5); lev(-418, 75, 95, 1.6, .97); lev(150, 200, 90, 4, .6);
  { const w = soft(135, 60, hypot(x - 345, z - 425)); h = mix(h, .45 + noise(x * .045, z * .045) * 1.5 + noise(x * .11, z * .11) * .5, w); }
  // the cliff of the falls, and the hollow under it
  { const dx = x + 478, dz = z + 478, along = (dx + dz) * .7071, side = (dx - dz) * .7071, w = soft(95, 40, abs(side)); h = mix(h, along < 0 ? 46 + fbm(x * .02, z * .02, 3) * 12 - along * .12 : max(2, 12 - along * .12) + noise(x * .05, z * .05) * 2, w * soft(130, 60, abs(along)) * (along < 0 ? 1 : .8)); }
  return [h, rd];
}
const flatY = FLATS.map(([x, z, r, y]) => y ?? max(2.4, raw(x, z)[0]));
function shapeAt(x, z) {
  let [h, rd] = raw(x, z); FLATS.forEach(([cx, cz, r], i) => { const d = hypot(x - cx, z - cz); if (d < r * 2) h = mix(h, flatY[i], soft(r * 2, r * .7, d)); });
  // water: the river, the lake and the pools are cut out of the ground
  const ld = hypot((x - LAKE[0]) / 1.35, z - LAKE[1]) + noise(x * .016, z * .016) * 16, ford = soft(26, 10, hypot(x + 190, z + 200)), fall = soft(26, 6, hypot(x + 462, z + 462)), wide = 9 + noise(x * .015, z * .015) * 3.5 + soft(250, 700, z) * 6 + fall * 9;
  const above = (x + 478 + z + 478) < -2 ? 1 : 0; if (!above) { const bank = soft(wide + 34, wide + 3, rd); h = mix(h, min(h, 1.5 + abs(noise(x * .03, z * .03)) * 1.2), bank); const bed = soft(wide + 3.5, wide * .35, rd); h = mix(h, mix(-2.6, -.38, ford), bed); }
  { const bank = soft(128, 98, ld); h = mix(h, min(h, 1.1), bank); h = mix(h, -6.5 - noise(x * .02, z * .02), soft(99, 48, ld)); }
  for (const [px, pz, r] of POOLS) { const d = hypot(x - px, z - pz) + noise(x * .15, z * .15) * 1.5; if (d < r * 2.4) { h = mix(h, .55, soft(r * 2.4, r * 1.35, d)); h = mix(h, -1.5, soft(r * 1.12, r * .6, d)); } }
  return h;
}

function woodAt(x, z, h, s) {
  let f = soft(-.13, .22, fbm(x * .0052 + 31, z * .0052 + 4, 4)) * .95; f = max(f, near(x, z, -300, 575, 110, 230)); f = max(f, near(x, z, 415, -160, 60, 140) * .75); f = max(f, near(x, z, -345, 470, 60, 120)); f = max(f, soft(420, 640, max(abs(x), abs(z))) * .75);
  for (const [cx, cz, a, b, k] of [[-150, 235, 130, 235, .97], [-418, 75, 70, 115, 1], [345, 425, 80, 150, .92], [150, 200, 50, 110, .8], [560, 130, 70, 140, .55], [20, 520, 22, 60, 1], [255, -325, 24, 62, 1], [622, -120, 28, 70, 1], [40, -300, 60, 130, .85], [-480, -300, 30, 90, .5]]) f *= 1 - near(x, z, cx, cz, a, b) * k;
  for (const d of DENS) f *= 1 - near(x, z, d.x, d.z, 9, 24); return f * soft(TREELINE + 12, TREELINE - 28, h) * soft(1.0, .62, s) * soft(.9, 2.2, h);
}

const H = new Float32Array(N * N), W = new Uint8Array(N * N); for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++) H[k++] = shapeAt(-HALF + i * STEP, -HALF + j * STEP);
for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k++) { const gx = (H[k + (i < N - 1 ? 1 : 0)] - H[k - (i ? 1 : 0)]) / (2 * STEP), gz = (H[k + (j < N - 1 ? N : 0)] - H[k - (j ? N : 0)]) / (2 * STEP); W[k] = woodAt(-HALF + i * STEP, -HALF + j * STEP, H[k], hypot(gx, gz)) * 255; }
const F = new Float32Array(FARN * FARN); for (let j = 0, k = 0; j < FARN; j++) for (let i = 0; i < FARN; i++) F[k++] = raw(-FAR + i * FARSTEP, -FAR + j * FARSTEP)[0];
const short = a => Buffer.from(Uint16Array.from(a, h => clamp(Math.round((h + 20) * 100), 0, 65535)).buffer); fs.writeFileSync(new URL('../land.bin', import.meta.url), Buffer.concat([short(H), short(F), W]));
