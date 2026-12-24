// Rooms: drawing them, making them bigger, and rooms that come with everything in them. No drawing on the screen in here.
import { Sim, LOT } from './sim.js';
import { BY } from './catalog.js';

export const TILE = 5, ROOMS = 24;
// items: [thing, x, z, turned]. f is the floor, l the wallpaper (numbers in catalog.js)
export const KITS = [
  { id: 'greenhouse', name: 'Greenhouse', icon: 'plant', w: 6, d: 5, f: 4, l: 2, about: 'Garden beds that do not mind the snow.', items: [['fern', 0, 0], ['planter', 1, 0], ['planter', 2, 0], ['planter', 3, 0], ['planter', 4, 0], ['fern', 5, 0], ['planter', 2, 2], ['planter', 3, 2], ['flowers', 0, 4], ['flowers', 5, 4], ['glowshroom', 0, 2], ['birdbath', 5, 2]] },
  { id: 'library', name: 'Library', icon: 'book', w: 6, d: 5, f: 1, l: 6, about: 'Three shelves, two good chairs, and silence.', items: [['shelf', 0, 0], ['shelf', 1, 0], ['shelf', 2, 0], ['globe', 4, 0], ['candles', 5, 0], ['rug', 2, 2], ['armchair', 1, 2, 1], ['armchair', 4, 2, 3], ['chess', 0, 4], ['fern', 5, 4]] },
  { id: 'dragonhall', name: 'Dragon hall', icon: 'dragon', w: 8, d: 7, f: 2, l: 5, about: 'A cave, a hoard, and room for very long tails.', items: [['dragoncave', 0, 0], ['flametarget', 4, 0], ['hoard', 6, 0], ['banner', 3, 0], ['statue', 0, 6], ['bignest', 5, 4], ['crystals', 7, 6], ['bowl', 7, 3]] },
  { id: 'playhall', name: 'Creature playhouse', icon: 'ball', w: 8, d: 6, f: 0, l: 7, about: 'Balls, a tower, a tunnel and a see-saw.', items: [['ballpit', 0, 0], ['trampoline', 3, 0], ['tower', 6, 0], ['seesaw', 0, 4], ['tunnel', 4, 4], ['toybox', 3, 5]] },
  { id: 'bathhouse', name: 'Bath house', icon: 'bath', w: 6, d: 4, f: 3, l: 3, about: 'A tub for people and a tub for paws.', items: [['tub', 0, 0], ['pettub', 2, 0], ['basin', 5, 0], ['privy', 5, 3, 3], ['mirror', 0, 3, 1], ['fern', 0, 2]] },
  { id: 'kitchen', name: 'Big kitchen', icon: 'pot', w: 6, d: 5, f: 5, l: 0, about: 'An oven, a full pantry, and a table for four.', items: [['pantry', 0, 0], ['counter', 1, 0], ['stove', 2, 0], ['counter', 3, 0], ['sink', 4, 0], ['chair', 2, 2], ['chair', 3, 2], ['table', 2, 3], ['chair', 2, 4, 2], ['chair', 3, 4, 2], ['bowl', 5, 4]] },
  { id: 'startower', name: 'Star room', icon: 'stars', w: 5, d: 5, f: 6, l: 6, about: 'For looking up, and for looking ahead.', items: [['crystal', 0, 0], ['telescope', 2, 0], ['globe', 4, 0], ['hide', 1, 2], ['cauldron', 4, 3], ['candles', 0, 4], ['glowshroom', 4, 4]] },
  { id: 'musicroom', name: 'Music room', icon: 'harp', w: 6, d: 4, f: 1, l: 4, about: 'Everything that makes a sound.', items: [['harp', 0, 0], ['chimes', 1, 0], ['drum', 3, 0], ['musicbox', 5, 0], ['sofa', 2, 3, 2], ['candles', 0, 3], ['banner', 5, 3, 3]] },
  { id: 'nursery', name: 'Hatchling nursery', icon: 'egg', w: 6, d: 4, f: 0, l: 4, about: 'Three egg nests, soft cushions, and a night light.', items: [['eggnest', 0, 0], ['eggnest', 2, 0], ['eggnest', 4, 0], ['cushions', 0, 2], ['basket', 5, 3], ['basket', 5, 2], ['bowl', 3, 3], ['candles', 5, 0]] },
  { id: 'bedroom', name: 'Quiet bedroom', icon: 'bed', w: 5, d: 4, f: 1, l: 3, about: 'A carved bed for two, and a place to read.', items: [['grandbed', 0, 0], ['candles', 2, 0], ['dresser', 3, 0], ['mirror', 4, 0], ['hide', 2, 2], ['armchair', 4, 3, 3]] },
];
export const kitPrice = k => Math.round((k.items.reduce((n, [id]) => n + BY[id].price, 0) * .85 + k.w * k.d * TILE) / 10) * 10;

const P = Sim.prototype;
const holds = (r, x, z) => x >= r.x && z >= r.z && x < r.x + r.w && z < r.z + r.d;
// Why a room cannot be there, or ''. grow: the number of the room that gets this new shape
P.roomWhy = function (r, grow = -1) {
  if (r.w < 2 || r.d < 2) return 'A room needs at least two by two squares.';
  if (grow < 0 && this.rooms.length >= ROOMS) return 'That is as many rooms as this house can carry.';
  if (r.x < LOT.x0 || r.z < LOT.z0 || r.x + r.w > LOT.x1 || r.z + r.d > LOT.z1) return 'Outside the garden.';
  for (let z = r.z; z < r.z + r.d; z++) for (let x = r.x; x < r.x + r.w; x++) { const o = this.roomAt(x, z); if (o >= 0 && o !== grow) return 'There is a room already. Start beside it.'; }
  for (const it of this.items) {
    if (it.k.mess || (grow >= 0 && holds(this.rooms[grow], it.x, it.z))) continue; const n = this.tiles(it).filter(([x, z]) => holds(r, x, z)).length;
    if (n && it.k.out && !(it.k.green && r.f === 4)) return `First move this: ${it.k.name.toLowerCase()}. It belongs outside.`; if (n && n < it.k.w * it.k.d) return `First move this: ${it.k.name.toLowerCase()}.`;
  }
  return '';
};
const doorOk = (S, o, x, z) => (o === 'h' ? [[x, z - 1], [x, z]] : [[x - 1, z], [x, z]]).every(([a, b]) => S.walkable(a, b));
P.doorOk = function (o, x, z) { return doorOk(this, o, x, z); };
// A new room gets a door right away, best to another room, and two windows
P.addRoom = function (r) {
  this.rooms.push({ f: 0, l: 0, ...r }); this.rebuild(); const spots = [];
  for (let x = r.x; x < r.x + r.w; x++) spots.push(['h', x, r.z, this.roomAt(x, r.z - 1)], ['h', x, r.z + r.d, this.roomAt(x, r.z + r.d)]);
  for (let z = r.z; z < r.z + r.d; z++) spots.push(['v', r.x, z, this.roomAt(r.x - 1, z)], ['v', r.x + r.w, z, this.roomAt(r.x + r.w, z)]);
  const ok = spots.filter(([o, x, z]) => doorOk(this, o, x, z)).sort((a, b) => (b[3] >= 0) - (a[3] >= 0)), put = l => { if (l.length) { const [o, x, z] = l[Math.floor(l.length / 2)]; this.gaps[`${o},${x},${z}`] = 'd'; } };
  put(ok.filter(s => s[3] >= 0)); put(ok.filter(s => s[3] < 0));
  const free = spots.filter(([o, x, z, n]) => n < 0 && !this.gaps[`${o},${x},${z}`]); for (const i of [.2, .75]) { const s = free[Math.floor(free.length * i)]; if (s) this.gaps[`${s[0]},${s[1]},${s[2]}`] = 'w'; }
  this.rebuild(); this.count('rooms');
};
// Doors and windows in a wall that moves come along
P.growRoom = function (i, r) {
  const q = this.rooms[i], old = { ...q }, moved = {}, inX = x => x >= old.x && x < old.x + old.w, inZ = z => z >= old.z && z < old.z + old.d;
  for (const [k, v] of Object.entries(this.gaps)) { let [o, x, z] = k.split(','); x = +x; z = +z; if (o === 'h' && inX(x)) { if (z === old.z && r.z !== old.z) z = r.z; else if (z === old.z + old.d) z = r.z + r.d; else continue; } else if (o === 'v' && inZ(z)) { if (x === old.x && r.x !== old.x) x = r.x; else if (x === old.x + old.w) x = r.x + r.w; else continue; } else continue; const n = `${o},${x},${z}`; if (n !== k && !this.gaps[n]) moved[n] = v; }
  Object.assign(q, r); Object.assign(this.gaps, moved); this.rebuild(); this.count('rooms');
};
P.kitWhy = function (k, x, z) {
  const r = { x, z, w: k.w, d: k.d }, why = this.roomWhy(r); if (why) return why;
  const it = this.items.find(i => !i.k.mess && this.tiles(i).some(t => holds(r, ...t))); return it ? `First move this: ${it.k.name.toLowerCase()}.` : '';
};
P.placeKit = function (k, x, z) {
  this.rooms.push({ x, z, w: k.w, d: k.d, f: k.f, l: k.l }); this.rebuild(); const lost = [];
  for (const [id, a, b, r = 0] of k.items) { if (this.blocked(BY[id], x + a, z + b, r)) lost.push(id); else this.place(id, x + a, z + b, r); this.rebuild(); }
  this.rooms.pop(); this.addRoom({ x, z, w: k.w, d: k.d, f: k.f, l: k.l }); this.count('kits'); return lost;
};
