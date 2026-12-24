// The country around the house, as it is seen from the back of a flying creature: what stands where, and the courses of rings.
// No drawing here, so that the tests and the recorder of the narrator can read it. Saved by number: add at the end.
import { noise } from './house.js';
import { clamp, smooth, mixN } from './geo.js';

export const SEA = -1.1, LAKE = [56, 46, 25], PEAK = [70, -86], RIVER = [[56, 46], [30, 60], [0, 60], [-30, 56], [-62, 46], [-100, 38]];
// place: a shape from realm-shapes.js. h: how high above the ground.
export const SIGHTS = [
  { name: 'The Windmill Hill', place: 'windmill', x: 36, z: -20, s: 1.7, a: -2.2, icon: 'land', text: 'The old windmill still turns, though nobody has brought it any grain for a hundred years.' },
  { name: 'The Broken Keep', place: 'ruin', x: -54, z: -60, s: 2.6, a: .7, icon: 'ruin', text: 'Kings lived here once. Now it belongs to the owls, who have better manners.' },
  { name: 'The Lighthouse at the End', place: 'tower', x: -104, z: -28, s: 2.2, a: 1.6, icon: 'lantern', text: 'Sailors say that the light burns without any oil. It only wants somebody to come home to.' },
  { name: 'The Sleeping Ship', place: 'ship', x: -92, z: 66, s: 2.2, a: .9, icon: 'compass', text: 'A whole ship lies asleep on the shore, with flowers growing out of the cannons.' },
  { name: 'The Stone Giant', place: 'giant', x: 106, z: 14, s: 3, a: -1.6, icon: 'question', text: 'The giant sat down to rest one evening. It has not decided yet if the rest is over.' },
  { name: 'The Temple in the Pines', place: 'temple', x: 20, z: 112, s: 2, a: 3.1, icon: 'moon', text: 'Somebody sweeps the steps of this temple every morning. Nobody has ever seen who.' },
  { name: 'The Dragon of Ice', place: 'icedragon', x: 70, z: -88, s: 1.9, a: -.7, icon: 'dragon', text: 'On the very top of the mountain sleeps a dragon made of ice. It is as old as the mountain itself.' },
  { name: 'The Camp by the Lake', place: 'camp', x: 78, z: 66, s: 1.7, a: -2.4, icon: 'fire', text: 'The people of the road camp here in summer. They wave at everything that flies.' },
  { name: 'The Throne in the Sky', place: 'skythrone', x: -24, z: -112, s: 2, a: .2, isle: 3, icon: 'crown', text: 'An empty throne on an island in the sky. The wind sits in it when it is tired.' },
  { name: 'The Singing Crystals', place: 'crystals', x: -74, z: 102, s: 2.3, a: 2.4, icon: 'gem', text: 'The crystals hum one long note. Fly close to them and you can feel it in your teeth.' },
  { name: 'The Oldest Tree', place: 'tree', x: -36, z: 20, s: 2.3, a: 1.9, icon: 'tree', text: 'This tree was already old when the first stone of your house was laid.' },
  { name: 'The Cloud Whale', whale: 1, icon: 'magic', text: 'It swims between the clouds and sings so low that you feel it more than you hear it. Nobody will believe you.' },
];
// Islands in the sky: x, y, z, how wide
export const ISLES = [[62, 30, 96, 2.1], [-8, 27, 82, 1.5], [-62, 32, 6, 1.7], [-24, 37, -112, 3], [18, 41, -62, 1.8], [112, 34, -38, 2.2], [40, 48, 18, 1.4], [-88, 41, -84, 2]];
// Feathers that the wind has lost: [x, height over the ground, z] or [x, height, z, 1] for a true height
export const FEATHERS = [[36, 11, -20], [-54, 9, -60], [-104, 16.5, -28], [106, 13, 14], [56, 2.2, 46], [70, 9, -88], [-24, 44, -112, 1], [40, 52, 18, 1], [-36, 15, 20], [-92, 9, 66], [112, 39, -38, 1], [20, 9, 112]];
// Fire bowls that a breath can light
export const BOWLS = [[22, 4], [-30, -34], [92, 40], [-66, 74], [44, -52], [-12, 96]];
// p: [x, height, z], the height is over the ground, or true when there is a 1 behind it
export const COURSES = [
  { id: 'river', name: 'Down the river', icon: 'wave', hard: 1, n: 12, r: 5.2, par: 40, about: 'Low over the water, from the lake to the sea.', p: [[36, 14, -6], [62, 10, 4], [82, 8, 28], [74, 6, 56], [52, 5, 64], [28, 5, 62], [0, 5, 60], [-30, 5, 56], [-62, 6, 46], [-94, 9, 36], [-108, 13, 8]] },
  { id: 'peak', name: 'Around the old mountain', icon: 'peaks', hard: 2, n: 13, r: 4.8, par: 62, about: 'A long climb around the mountain, over the top, and all the way down again.', p: [[14, 10, -14], [36, 14, -38], [48, 20, -66, 1], [54, 26, -104, 1], [80, 32, -113, 1], [101, 38, -90, 1], [96, 44, -62, 1], [68, 52, -76, 1], [44, 46, -94, 1], [22, 34, -84, 1], [8, 20, -56, 1], [4, 11, -26]] },
  { id: 'isles', name: 'The islands in the sky', icon: 'cloud', hard: 3, n: 16, r: 4.4, par: 92, about: 'Up and up, in and out between the islands. Only for good friends.', p: [[-14, 12, 14], [-44, 24, 4, 1], [-64, 38, -8, 1], [-84, 44, -40, 1], [-88, 49, -78, 1], [-58, 45, -104, 1], [-24, 50, -108, 1], [6, 47, -84, 1], [22, 48, -58, 1], [44, 44, -30, 1], [58, 53, 6, 1], [56, 49, 36, 1], [48, 42, 66, 1], [52, 37, 94, 1], [32, 35, 114, 1], [4, 34, 104, 1], [-12, 32, 78, 1], [-10, 18, 50, 1], [0, 9, 24]] },
];

const toRiver = (x, z) => { let m = 1e9; for (let i = 1; i < RIVER.length; i++) { const [a, b] = RIVER[i - 1], [c, d] = RIVER[i], t = clamp(((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)); m = Math.min(m, Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t)); } return m; };
export { toRiver };
export function ground(x, z) {
  const n = noise(x * .028 + 4, z * .028 + 9), m = noise(x * .075, z * .075 + 3), r = Math.hypot(x, z), flat = smooth(clamp((r - 20) / 26));
  let y = 1.2 + (n * 12 + m * 3.4 - 4.4) * flat;
  const far = Math.max(r * .92, Math.abs(z), x); y += smooth(clamp((far - 112) / 46)) * (24 + n * 34) * smooth(clamp((x + 95) / 50)); // mountains all around, but not where the sea is
  const q = Math.hypot(x - PEAK[0], z - PEAK[1]); y += Math.pow(clamp(1 - q / 50), 1.35) * (36 + m * 7); // the old mountain
  for (const s of SIGHTS) if (s.place && !s.isle) { const d = Math.hypot(x - s.x, z - s.z), k = smooth(clamp((s.s * 5.5 - d) / 9)); if (k) y = mixN(y, s.place === 'icedragon' ? 39 : s.place === 'windmill' ? 8 : s.place === 'ship' ? .1 : Math.max(2, base(s, n)), k); }
  y = mixN(y, -4.2, smooth(clamp((-x - 84 + (n - .5) * 26) / 17)) * (Math.hypot(x + 104, z + 28) < 13 ? 0 : 1) * (Math.hypot(x + 92, z - 66) < 12 ? .1 : 1)); // the sea in the west
  const l = Math.hypot(x - LAKE[0], z - LAKE[1]); y = mixN(y, -3.6, smooth(clamp((LAKE[2] + (m - .5) * 8 - l) / 9)));
  const v = toRiver(x, z); if (v < 11) y = mixN(y, Math.min(y, -2.4), smooth(clamp((9.5 + (m - .5) * 3 - v) / 6))); return y;
}
const base = s => s.y0 ??= 1.6 + noise(s.x * .028 + 4, s.z * .028 + 9) * 8;
export const over = (x, z) => Math.max(ground(x, z), SEA);

// Rings along a course, all the same distance from each other: { x, y, z, dx, dy, dz }
export function rings(c) {
  const P = c.p.map(([x, h, z, abs]) => [x, abs ? Math.max(h, over(x, z) + 5) : over(x, z) + h, z]), at = u => { const i = Math.min(P.length - 2, Math.floor(u)), t = u - i, g = k => P[clamp(k, 0, P.length - 1)], [a, b, d, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return [0, 1, 2].map(q => .5 * (2 * b[q] + (d[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * d[q] - e[q]) * t * t + (3 * b[q] - a[q] - 3 * d[q] + e[q]) * t * t * t)); };
  const fine = [], N = (P.length - 1) * 24; let len = 0; for (let i = 0; i <= N; i++) { const p = at(i / 24); if (i) len += Math.hypot(...p.map((v, q) => v - fine[i - 1].p[q])); fine.push({ p, len }); }
  return Array.from({ length: c.n }, (_, k) => { const want = len * (k + .35) / (c.n - .35), i = Math.max(1, fine.findIndex(f => f.len >= want)), a = fine[Math.max(0, i - 3)].p, b = fine[Math.min(N, i + 3)].p, d = b.map((v, q) => v - a[q]), l = Math.hypot(...d) || 1, [x, y, z] = fine[i].p; return { x, y: Math.max(y, over(x, z) + c.r + .6), z, dx: d[0] / l, dy: d[1] / l, dz: d[2] / l }; });
}
export const FLIGHT_TEXTS = { free: 'Fly wherever you like. Look for lost feathers, old places and fire bowls.', borrow: 'The griffin of the gate has flown with a hundred riders. It will take good care of you.', rings: 'Fly through the rings, one after the other.' };
