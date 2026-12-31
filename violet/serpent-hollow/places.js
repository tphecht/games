// Where everything stands. x goes east, z goes south, one unit is about a meter. Plot numbers are saved: only add at the END.
export const EYE = 1.5;
const P = (room, x, z, ry) => ({ room, x, z, ry }), N = 0, E = Math.PI / 2, S = Math.PI, W = -Math.PI / 2; // which way a cage looks
export const PLOTS = [
  P('hall', -5.7, -5.35, N), P('hall', -3.1, -5.35, N), P('hall', 3.1, -5.35, N), P('hall', 5.7, -5.35, N), P('hall', -7.4, -3.3, E), P('hall', 7.4, -3.2, W), P('hall', 7.4, 3.1, W),
  P('hall', -3.1, -1.05, S), P('hall', -3.1, -.1, N), P('hall', 3.1, -1.05, S), P('hall', 3.1, -.1, N), P('hall', -2.9, 5.35, S), P('hall', 2.9, 5.35, S),
  P('rain', -5.4, -8.2, E), P('rain', -5.4, -10.7, E), P('rain', -5.4, -13.2, E), P('rain', 5.4, -8.2, W), P('rain', 5.4, -10.7, W), P('rain', 5.4, -13.2, W), P('rain', -1.7, -14.4, N), P('rain', 1.7, -14.4, N),
  P('moon', -11.1, -5.4, N), P('moon', -13.9, -5.4, N), P('moon', -16.7, -5.4, N), P('moon', -11.1, 5.4, S), P('moon', -13.9, 5.4, S), P('moon', -16.7, 5.4, S), P('moon', -18.4, -1.7, E), P('moon', -18.4, 1.7, E),
];
// Rooms: x0, z0, x1, z1
export const ROOMS = { hall: { name: 'The Great Hall', box: [-8, -6, 8, 6], h: 4.3 }, nursery: { name: 'The Nursery', box: [8.3, -4, 14.3, 4], h: 3.2 }, rain: { name: 'The Rain Wing', box: [-6, -15, 6, -6.3], h: 4.4 }, moon: { name: 'The Moon Garden', box: [-19, -6, -8.3, 6], h: 7 } };
// Openings between rooms: where you can walk through the wall
export const GATES = { nursery: [7.7, -1.1, 8.6, 1.1], rain: [-1.15, -6.6, 1.15, -5.7], moon: [-8.6, -1.1, -7.7, 1.1] };
// Things to use, apart from cages: where they are, how big (half sizes), and where to stand
export const SPOTS = {
  sink: { x: -7.45, z: 2.4, w: .45, d: .5, y: 1, name: 'Sink' }, food: { x: -7.45, z: 3.7, w: .45, d: .6, y: 1.1, name: 'Food cupboard' }, bin: { x: -7.4, z: 5.1, w: .4, d: .4, y: .6, name: 'Bin' },
  board: { x: 6.2, z: 5.85, w: .9, d: .15, y: 1.6, name: 'Noticeboard' }, desk: { x: 5.2, z: 4.1, w: .8, d: .42, y: .95, name: 'Your desk' }, door: { x: 0, z: 5.9, w: .8, d: .2, y: 1.2, name: 'Front door' },
  incubator: { x: 11.3, z: -3.55, w: 1.1, d: .42, y: 1.2, name: 'Incubator' }, tubs: { x: 13.85, z: 0, w: .4, d: 1.5, y: 1.1, name: 'Hatchling drawers' }, pairs: { x: 9.7, z: 3.2, w: .4, d: .4, y: 1.15, name: 'Breeding book' }, lab: { x: 12.2, z: 3.5, w: .95, d: .42, y: 1.05, name: 'Little laboratory' },
  moondoor: { x: -7.9, z: 0, w: .15, d: 1.1, y: 1.4, name: 'A strange wall' }, raingate: { x: 0, z: -5.95, w: 1.1, d: .15, y: 1.4, name: 'Locked gate' },
};
export const CAGES = {
  small: { name: 'Small cage', w: .95, d: .5, h: .5, stand: .82, price: 30, note: 'For small snakes and young ones' }, wide: { name: 'Wide cage', w: 1.4, d: .65, h: .62, stand: .74, price: 60, note: 'For corn snakes, kingsnakes and ball pythons' },
  tall: { name: 'Tall cage', w: 1.05, d: .68, h: 1.25, stand: .5, price: 110, note: 'For snakes that live in trees' }, grand: { name: 'Grand cage', w: 1.95, d: .82, h: .98, stand: .55, price: 180, note: 'Room enough for a boa' }, moon: { name: 'Moon cage', w: 1.55, d: .75, h: .98, stand: .6, price: 150, note: 'Made for Moonborn, with an arch of old silver', myth: true },
};
export const KINDS = ['small', 'wide', 'tall', 'grand', 'moon'];
// Can this cage be a home for a grown snake that needs `grown`?
export const fits = (kind, grown) => ({ small: 1, wide: kind !== 'small', tall: kind === 'tall' || kind === 'grand', grand: kind === 'grand', moon: kind !== 'small' })[grown];
export const roomAt = (x, z) => Object.keys(ROOMS).find(k => { const b = ROOMS[k].box; return x > b[0] - .3 && x < b[2] + .3 && z > b[1] - .3 && z < b[3] + .3; }) || 'hall';
// In words, where a place for a cage is
export const spotName = i => { const { room, x, z } = PLOTS[i], b = ROOMS[room].box, u = (x - b[0]) / (b[2] - b[0]), v = (z - b[1]) / (b[3] - b[1]); return `${v < .25 ? 'at the back' : v > .75 ? 'at the front' : 'in the middle'}, ${u < .42 ? 'on the left' : u > .58 ? 'on the right' : 'halfway'}`; };
// Where to stand in front of a plot or a thing
export function front(o, far = 1.35) { if (o.ry !== undefined) return { x: o.x + Math.sin(o.ry) * far, z: o.z + Math.cos(o.ry) * far, yaw: o.ry + Math.PI }; return null; }
export const STAND = { sink: [-6.3, 2.4, -1], food: [-6.3, 3.7, -1], bin: [-6.4, 5, -1], board: [6.2, 4.95, 0], desk: [5.2, 3.0, 0], door: [0, 4.7, 0], incubator: [11.3, -2.3, 2], tubs: [12.4, 0, 1], pairs: [9.7, 2.2, 0], lab: [12.2, 2.3, 0], moondoor: [-6.4, 0, -1], raingate: [0, -4.6, 2] };
// Points visitors walk along, and which are joined
export const WAY = [[0, 5], [0, 2.2], [0, -.6], [0, -3], [-3.1, -3], [-5.8, -3.2], [-5.8, .9], [-3.1, 1.6], [3.1, -3], [5.8, -3.2], [5.8, .9], [3.1, 1.6], [-2.9, 3.6], [2.9, 3.6], [0, -7.6], [0, -10.6], [-3.6, -10.6], [3.6, -10.6], [0, -12.9], [-3.6, -8.2], [3.6, -8.2], [-3.6, -13], [3.6, -13]];
export const LINKS = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 1], [3, 8], [8, 9], [9, 10], [10, 11], [11, 1], [1, 12], [1, 13], [3, 14], [14, 15], [15, 16], [15, 17], [15, 18], [14, 19], [14, 20], [18, 21], [18, 22], [16, 19], [16, 21], [17, 20], [17, 22]];
