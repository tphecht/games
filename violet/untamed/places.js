// The places of the valley: what they are called and where they are. studio/shape.mjs builds the ground around them.
// x goes east, z goes south, in meters, from the middle. Water stands at height 0.
const { sin, cos, abs, min, max, floor, hypot, sqrt, PI } = Math;
export const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), mix = (a, b, t) => a + (b - a) * t, soft = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const HALF = 800, STEP = 2, N = HALF * 2 / STEP + 1, EDGE = 745, TREELINE = 105, FAR = 2600, FARSTEP = 40, FARN = FAR * 2 / FARSTEP + 1;

export function rolls(seed) { let s = seed % 2147483647 || 1; return () => (s = (s * 48271) % 2147483647) / 2147483647; }
const perm = new Uint8Array(512); { const r = rolls(20261227), p = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i > 0; i--) { const j = floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) perm[i] = p[i & 255]; }
const GX = new Float32Array(256), GZ = new Float32Array(256); for (let i = 0; i < 256; i++) { GX[i] = cos(i / 256 * 2 * PI) * 1.5; GZ[i] = sin(i / 256 * 2 * PI) * 1.5; }
export function noise(x, z) { const i = floor(x), j = floor(z), a = x - i, b = z - j, u = a * a * a * (a * (a * 6 - 15) + 10), v = b * b * b * (b * (b * 6 - 15) + 10), I = i & 255, J = j & 255, p = perm[I] + J, q = perm[I + 1] + J, A = perm[p], B = perm[q], C = perm[p + 1], D = perm[q + 1], g = GX[A] * a + GZ[A] * b, h = GX[B] * (a - 1) + GZ[B] * b, k = GX[C] * a + GZ[C] * (b - 1), l = GX[D] * (a - 1) + GZ[D] * (b - 1); return g + (h - g) * u + (k + (l - k) * u - g - (h - g) * u) * v; }
export const fbm = (x, z, o) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += noise(x, z) * a; a *= .5; x = x * 2.03 + 17.1; z = z * 2.03 - 9.7; } return s; };

// ---------- Places ----------
export const LAKE = [170, 90];
const BEND = [[-478, -478], [-400, -400], [-300, -318], [-190, -200], [-75, -135], [40, -60], [170, 90], [290, 180], [400, 255], [505, 380], [585, 590], [640, 860]];
export const RIVER = []; for (let i = 0; i < BEND.length - 1; i++) { const p = BEND[max(0, i - 1)], a = BEND[i], b = BEND[i + 1], q = BEND[min(BEND.length - 1, i + 2)]; for (let k = 0; k < 14; k++) { const t = k / 14, c = j => .5 * (2 * a[j] + (b[j] - p[j]) * t + (2 * p[j] - 5 * a[j] + 4 * b[j] - q[j]) * t * t + (3 * a[j] - p[j] - 3 * b[j] + q[j]) * t * t * t); RIVER.push([c(0), c(1)]); } }
export function riverAt(x, z) { let d = 1e9; for (let i = 0; i < RIVER.length - 1; i++) { const [ax, az] = RIVER[i], [bx, bz] = RIVER[i + 1], vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)), e = (ax + vx * t - x) ** 2 + (az + vz * t - z) ** 2; if (e < d) d = e; } return sqrt(d); }
export const POOLS = [[-432, 48, 15, '#1f9db0'], [-398, 82, 10, '#3fb6a0'], [-458, 92, 8, '#d08a3a'], [-415, 118, 7, '#48b7c4'], [-376, 40, 6, '#7cc6a2']];
// say: what the game tells you when you first find the place
export const PLACES = [
  { id: 'falls', name: 'Silverveil Falls', x: -462, z: -455, r: 55, icon: 'waterfall', say: 'The river leaps from the cliff here. Its mist hides your scent.' },
  { id: 'springs', name: 'The Steaming Pools', x: -418, z: 75, r: 60, icon: 'steam', say: 'Hot water rises from deep under the valley. Snow never stays here for long.' },
  { id: 'meadow', name: 'Goldgrass Meadow', x: -150, z: 235, r: 120, icon: 'grass', say: 'Herds come here to graze. The tall grass hides a patient hunter.' },
  { id: 'lake', name: 'Mirror Lake', x: 150, z: 200, r: 60, icon: 'lake', say: 'On still mornings the lake holds the whole sky.' },
  { id: 'grandmother', name: 'The Grandmother Tree', x: 255, z: -325, r: 40, icon: 'oldtree', say: 'She was old before the first clan came. Every animal in the valley knows her.' },
  { id: 'bones', name: 'The Old Bones', x: 622, z: -120, r: 45, icon: 'bones', say: 'Something enormous lay down here long ago. Even dragons walk softly past it.' },
  { id: 'stones', name: 'The Moonstones', x: 20, z: 520, r: 40, icon: 'stones', say: 'Nobody remembers who stood these stones up. Under a full moon they seem to hum.' },
  { id: 'aspens', name: 'Aspen Hollow', x: 415, z: -160, r: 80, icon: 'leaf', say: 'White trees whisper together, even when there is no wind.' },
  { id: 'burn', name: 'The Ghostwood', x: 560, z: 130, r: 80, icon: 'snag', say: 'Fire passed through many summers ago. Now flowers grow between the silver trunks.' },
  { id: 'marsh', name: 'Heron Marsh', x: 345, z: 425, r: 85, icon: 'reeds', say: 'Soft ground, tall reeds, and a hundred places to hide.' },
  { id: 'teeth', name: 'The Dragon\'s Teeth', x: 470, z: -470, r: 85, icon: 'peaks', say: 'Sharp black rocks bite at the sky. Goats know the only safe paths.' },
  { id: 'ridge', name: 'Thunder Ridge', x: -510, z: 330, r: 70, icon: 'storm', say: 'From up here you can see half the valley. Storms always reach this ridge first.' },
  { id: 'pines', name: 'The Whispering Pines', x: -300, z: 575, r: 90, icon: 'pine', say: 'The oldest forest in the valley. Sounds are soft here, and secrets keep.' },
  { id: 'pass', name: 'Snowpass', x: -90, z: -560, r: 70, icon: 'snow', say: 'The way over the mountains, for those who dare. The wind never rests.' },
  { id: 'ford', name: 'Stepping Stone Ford', x: -190, z: -200, r: 38, icon: 'paws', say: 'The river runs shallow here. Many tracks cross, old ones and new ones.' },
  { id: 'overlook', name: 'Eagle Overlook', x: 235, z: 640, r: 50, icon: 'eagle', say: 'An eagle family has nested on this hill for as long as anyone knows.' },
];
export const DENS = [
  { id: 'hill', name: 'Hillside Den', x: -28, z: 372, turn: 2.6, say: 'A dry hollow above the meadow. Prey is close, and so is everybody else.', safe: 2, food: 3 },
  { id: 'root', name: 'Root Cave', x: -345, z: 470, turn: .6, say: 'A snug cave under great roots, deep in the pines. Hard to find.', safe: 3, food: 1 },
  { id: 'river', name: 'Riverbank Den', x: -120, z: -70, turn: -2.4, say: 'Fresh water at the door, and the ford nearby.', safe: 1, food: 3 },
  { id: 'aspen', name: 'Aspen Den', x: 372, z: -78, turn: .2, say: 'Hidden among white trees. Deer pass by in the evening.', safe: 2, food: 2 },
  { id: 'ledge', name: 'Ledge Den', x: 330, z: -430, turn: -.7, say: 'High among the rocks, with a view of all who come near.', safe: 3, food: 2 },
  { id: 'spring', name: 'Warmstone Den', x: -330, z: -38, turn: 1.2, say: 'Warm ground all winter long, thanks to the pools.', safe: 2, food: 2 },
];
export const TREE = [255, -325], BONES = [622, -120], STONES = [20, 520];
export const near = (x, z, cx, cz, a, b) => soft(b, a, hypot(x - cx, z - cz));
export const burnt = (x, z) => near(x, z, 560, 130, 60, 125), pale = (x, z) => near(x, z, -418, 75, 55, 100), aspen = (x, z) => max(near(x, z, 415, -160, 60, 130), soft(.32, .5, noise(x * .008 + 60, z * .008)) * .9);
