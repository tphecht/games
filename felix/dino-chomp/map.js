// The island: how high the ground is, what grows where, and what gets in the way.
// No drawing in here, so check.mjs can use it too.

export const WATER = 0; // height of the sea and the lakes

export function random(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

const wave = (x, z) => Math.sin(x * .071 + Math.sin(z * .053) * 1.7) * .5 + Math.sin(z * .083 + Math.sin(x * .047 + 2) * 1.5) * .5;
const ripple = (x, z) => Math.sin(x * .21 + z * .13) * .5 + Math.sin(z * .27 - x * .11 + 1.3) * .5;

const LAKES = [{ x: 46, z: 50, r: 25 }, { x: -66, z: 34, r: 15 }, { x: 18, z: -44, r: 11 }];
export const VOLCANO = { x: -26, z: -64, r: 25, top: 24 };
const DESERT = { x: 74, z: -42, r: 44 }, SWAMP = { x: -66, z: 34, r: 40 };

// How far inside the shore a spot is. Negative is out at sea.
export function shore(x, z) {
  const a = Math.atan2(z, x);
  return 120 + 8 * Math.sin(3 * a + 1) + 4 * Math.sin(7 * a + 2) - Math.hypot(x, z);
}

export function height(x, z) {
  const inland = shore(x, z);
  let h = mix(-3.2, 1, smooth(-9, 9, inland));
  h += (wave(x, z) * .55 + ripple(x, z) * .1) * smooth(6, 26, inland);
  for (const l of LAKES) {
    const d = Math.hypot(x - l.x, z - l.z) + wave(x * 2.4, z * 2.4) * 2.5;
    h = mix(-1.5, h, smooth(l.r * .55, l.r * 1.12, d));
  }
  const v = Math.hypot(x - VOLCANO.x, z - VOLCANO.z) + ripple(x * 2, z * 2) * 1.2;
  if (v < VOLCANO.r) {
    const up = 1 - v / VOLCANO.r;
    h += VOLCANO.top * Math.pow(up, 1.5) * 1.45;
    if (v < 5.5) h = Math.min(h, 17 + v * .5);
  }
  return h;
}

export function biome(x, z) {
  const n = wave(x * 1.7, z * 1.7) * 7;
  if (Math.hypot(x - VOLCANO.x, z - VOLCANO.z) + n < 38) return 'ash';
  if (Math.hypot(x - DESERT.x, z - DESERT.z) + n < DESERT.r) return 'desert';
  if (Math.hypot(x - SWAMP.x, z - SWAMP.z) + n < SWAMP.r) return 'swamp';
  return wave(x + 40, z - 25) > .05 ? 'jungle' : 'meadow';
}

// hard: the size a dinosaur needs to knock it over. r: how wide it is where dinosaurs bump into it.
export const PLANTS = {
  palm: { r: .32, hard: 28 },
  pine: { r: .4, hard: 40 },
  jungle: { r: .55, hard: 50 },
  dead: { r: .3, hard: 22 },
  cactus: { r: .35, hard: 16 },
  rock: { r: .95, hard: 80 },
  mesa: { r: 3.4, hard: 140 },
};
const GROWS = {
  jungle: ['jungle', 'jungle', 'palm', 'pine', 'rock'],
  meadow: ['pine', 'jungle', 'palm', 'rock'],
  swamp: ['jungle', 'dead', 'palm', 'dead', 'jungle'],
  desert: ['cactus', 'cactus', 'rock', 'mesa', 'cactus'],
  ash: ['dead', 'rock', 'dead', 'rock'],
};
const CHANCE = { jungle: 1, meadow: .4, swamp: .8, desert: .5, ash: .55 };

const CELL = 8, SPAN = 40;
const cellOf = v => clamp(Math.floor(v / CELL) + SPAN / 2, 0, SPAN - 1);

export class Island {
  constructor(seed = 8) {
    const rnd = random(seed), spot = () => [(rnd() * 2 - 1) * 122, (rnd() * 2 - 1) * 122];
    this.things = []; // trees and rocks
    this.bushes = []; // tall ferns to hide in
    this.cells = Array.from({ length: SPAN * SPAN }, () => []);
    const free = (x, z, gap) => !this.things.some(t => Math.hypot(t.x - x, t.z - z) < gap + t.r) && !this.bushes.some(t => Math.hypot(t.x - x, t.z - z) < gap + t.r * .6);
    for (let i = 0; i < 2600 && this.things.length < 470; i++) {
      const [x, z] = spot(), b = biome(x, z);
      if (rnd() > CHANCE[b] || shore(x, z) < 7 || height(x, z) < .45 || this.onVolcano(x, z, 1)) continue;
      const kind = GROWS[b][Math.floor(rnd() * GROWS[b].length)], s = .8 + rnd() * .5, r = PLANTS[kind].r * s;
      if (!free(x, z, 2.6 + rnd() * 2)) continue;
      this.things.push({ kind, x, z, r, s, turn: rnd() * 6.3, hard: PLANTS[kind].hard, down: 0, fall: 0 });
    }
    for (let i = 0; i < 1500 && this.bushes.length < 150; i++) {
      const [x, z] = spot(), b = biome(x, z);
      if (b === 'desert' || b === 'ash' || shore(x, z) < 8 || height(x, z) < .4 || this.onVolcano(x, z, 3)) continue;
      const r = 1.3 + rnd() * 1.1;
      if (free(x, z, r + 1)) this.bushes.push({ x, z, r, turn: rnd() * 6.3 });
    }
    this.things.forEach(t => {
      const reach = t.r + .1;
      for (let i = cellOf(t.x - reach); i <= cellOf(t.x + reach); i++) for (let j = cellOf(t.z - reach); j <= cellOf(t.z + reach); j++) this.cells[i * SPAN + j].push(t);
    });
  }

  onVolcano(x, z, room) { return Math.hypot(x - VOLCANO.x, z - VOLCANO.z) < VOLCANO.r * .84 + room; }

  // Calls fn for the trees and rocks that touch a circle.
  near(x, z, r, fn) {
    const seen = new Set();
    for (let i = cellOf(x - r); i <= cellOf(x + r); i++) for (let j = cellOf(z - r); j <= cellOf(z + r); j++) {
      for (const t of this.cells[i * SPAN + j]) {
        if (seen.has(t) || Math.hypot(t.x - x, t.z - z) > r + t.r) continue;
        seen.add(t); fn(t);
      }
    }
  }

  bushAt(x, z) { return this.bushes.find(b => Math.hypot(b.x - x, b.z - z) < b.r); }

  open(x, z, room) {
    if (shore(x, z) < 6 || height(x, z) < .2 || this.onVolcano(x, z, room + 1)) return false;
    let free = true;
    this.near(x, z, room, () => { free = false; });
    return free;
  }
  // A dry spot with nothing on it.
  spot(rnd, room = 1) {
    for (let i = 0; i < 60; i++) {
      const a = rnd() * 6.283, d = Math.sqrt(rnd()) * 108, x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (this.open(x, z, room)) return { x, z };
    }
    return { x: 0, z: 0 };
  }
}
