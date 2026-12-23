// How a friend moves with whatever they are holding, wearing or sitting on. Only poses live here:
// play.js decides when they happen, and makes the sounds and sparkles.
//
// Arm angles are in radians: 0 hangs down, positive is outwards and up, negative is across the body.
//   own    the arm holding the thing      other  the free arm
//   turn   how far the thing is tipped    dx, dy, sx   nudge it, or flip and squeeze it
//   up, lean, mouth, eyes                 what the rest of the friend does
// front is [x, y, turn, size]: where the thing goes when it is held in front of a person, with both arms over it.
// under puts the free arm behind it. always keeps it there; otherwise it goes there only while they are busy with it.
const s = Math.sin, hop = v => Math.abs(s(v));
const hug = { front: [0, -88, 0, .95], always: 1, pose: t => ({ own: -.32, other: -.32, lean: s(t * 2.2) * .1, eyes: 'glad' }) };
const nibble = (y, turn = 0) => ({ front: [6, y, turn, .95], pose: t => ({ own: -2.1 + s(t * 6) * .1, dy: s(t * 6) * 3 }) });
const admire = { pose: t => ({ own: 2.5 + s(t * 2) * .12, turn: s(t * 3) * .3, eyes: 'star', mouth: 'grin' }) };
const carryFlat = { front: [0, -92, 0, .9], always: 1, pose: t => ({ own: -.25, other: -.25, turn: s(t * 2) * .03, up: hop(t * 4) * 3 }) };

export const HELD = {
  guitar: { front: [8, -88, -1.12, 1.1], always: 1, under: 1, pose: t => ({ own: -.75 + s(t * 11.2) * .32, other: 1.3 + s(t * 1.9) * .14, lean: s(t * 5.6) * .07, up: hop(t * 5.6) * 6, eyes: 'glad', mouth: 'grin' }) },
  trumpet: { front: [-32, -156, .28, .95], pose: t => ({ own: -2.3, other: 2.6, turn: s(t * 5.6) * .1, lean: s(t * 5.6) * .06, up: hop(t * 5.6) * 5, eyes: 'glad', mouth: 'wow' }) },
  drum: { front: [0, -76, 0, .85], always: 1, pose: t => ({ own: s(t * 11.2) > 0 ? .7 : -.35, other: s(t * 11.2) > 0 ? -.35 : .7, up: hop(t * 5.6) * 6, eyes: 'glad', mouth: 'grin' }) },
  maraca: { pose: t => ({ own: 1.9 + s(t * 22.4) * .32, other: 1 + s(t * 11.2) * .4, turn: s(t * 22.4) * .35, lean: s(t * 5.6) * .1, up: hop(t * 5.6) * 7, mouth: 'grin' }) },
  phone: { pose: t => ({ own: 2.55, other: .7 + s(t * 6) * .45, turn: -.15, lean: s(t * 1.8) * .05, mouth: s(t * 11) > 0 ? 'wow' : 'smile' }) },
  camera: { front: [0, -174, 0, 1], pose: () => ({ own: 3, other: 3, mouth: 'grin' }) },
  wand: { pose: t => ({ own: 1.7 + s(t * 5) * .75, turn: s(t * 5) * .5, up: hop(t * 2.5) * 6, eyes: 'star', mouth: 'grin' }) },
  sword: { pose: t => ({ own: 1.6 + s(t * 7) * .85, other: .9, turn: s(t * 7) * .7, lean: s(t * 7) * .09, mouth: 'grin' }) },
  shield: { front: [18, -84, 0, 1], pose: t => ({ own: -.2, other: .9, up: hop(t * 5) * 4 }) },
  parasol: { pose: t => ({ own: 2.05, turn: -.35, sx: .82 + s(t * 7) * .18, lean: s(t * 2.6) * .08, eyes: 'glad' }) },
  book: { front: [0, -84, 0, .95], always: 1, pose: t => ({ own: -.35, other: -.35, turn: s(t * 1.5) * .04, mouth: s(t * 9) > .2 ? 'wow' : 'smile' }) },
  bubblewand: { front: [-14, -124, .6, 1], pose: () => ({ own: -1.7, mouth: 'wow' }) },
  wateringcan: { pose: t => ({ own: 1.35, turn: .5 + s(t * 4) * .08, sx: -1, lean: .06, eyes: 'glad' }), calm: () => ({ sx: -1 }) },
  teapot: { pose: t => ({ own: 1.5, turn: .5 + s(t * 3) * .06, sx: -1 }), calm: () => ({ sx: -1 }) },
  shovel: { pose: t => ({ own: .55 + s(t * 6) * .6, turn: -s(t * 6) * .35, lean: s(t * 6) * .1 }) },
  fishingrod: { pose: t => ({ own: 1.35 + s(t * 2.2) * .22, turn: s(t * 2.2) * .12, other: .7 }) },
  seeds: { pose: t => ({ own: 1.3, turn: 1.5 + s(t * 15) * .25 }) },
  flower: { front: [26, -92, -.38, 1], pose: t => ({ own: -.1, lean: s(t * 2) * .05, eyes: 'shut', mouth: 'smile' }) },
  lantern: { pose: t => ({ own: 1.45, turn: s(t * 2.6) * .25 }) },
  snowglobe: { front: [0, -88, 0, 1], pose: t => ({ own: -.22 + s(t * 16) * .1, other: -.22 - s(t * 16) * .1, turn: s(t * 16) * .22, eyes: 'star' }) },
  paintbrush: { pose: t => ({ own: 1.7 + s(t * 3.4) * .7, turn: s(t * 3.4) * .4, lean: s(t * 3.4) * .06, mouth: 'silly' }) },
  pinwheel: { front: [22, -100, -.2, 1], pose: () => ({ own: -.1, mouth: 'wow' }) },
  balloon: { pose: t => ({ own: 2.6, turn: s(t * 1.6) * .16, up: 7 + s(t * 2.4) * 6, eyes: 'glad' }), calm: t => ({ own: 2.4, turn: s(t * 1.3) * .1 }) },
  ball: { pose: t => ({ own: 1.25 - hop(t * 3.2) * .3, dy: -hop(t * 3.2) * 95, mouth: 'grin' }) },
  duck: { pose: t => ({ own: 1.5, dy: -hop(t * 5) * 8, turn: s(t * 10) * .15, mouth: 'grin' }) },
  shell: { pose: t => ({ own: 2.55, turn: -.2, lean: .08 + s(t * 1.5) * .04, eyes: 'shut' }) },
  bucket: { pose: t => ({ own: .5 + s(t * 4) * .4, turn: s(t * 4) * .3, up: hop(t * 4) * 5 }) },
  pillow: { pose: t => ({ own: 1.8 + s(t * 6.5) * .9, turn: s(t * 6.5) * .6, lean: s(t * 6.5) * .12, eyes: 'glad', mouth: 'grin' }) },
  soap: { front: [0, -100, 0, .9], pose: t => ({ own: -.4 + s(t * 9) * .45, other: -.4 - s(t * 9) * .45, dx: s(t * 9) * 14, eyes: 'glad' }) },
  toiletroll: { pose: t => ({ own: 2.4 + s(t * 7) * .5, turn: s(t * 7) * .5, up: hop(t * 7) * 9, mouth: 'silly', eyes: 'glad' }) },
  toothbrush: { front: [36, -150, -1.35, 1], pose: t => ({ own: 2.9, dx: s(t * 18) * 8, mouth: 'bite', eyes: 'glad' }) },
  hairbrush: { pose: t => ({ own: 2.6 + s(t * 4.4) * .3, turn: -.7, eyes: 'shut', mouth: 'smile', lean: -.05 }) },
  gift: { front: [0, -92, 0, .85], always: 1, pose: t => ({ own: -.22 + s(t * 15) * .12, other: -.22 - s(t * 15) * .12, turn: s(t * 15) * .13, mouth: 'wow' }) },
  capsule: { front: [0, -92, 0, 1], always: 1, pose: t => ({ own: -.22 + s(t * 15) * .12, other: -.22 - s(t * 15) * .12, turn: s(t * 15) * .3, mouth: 'wow' }) },
  batter: { front: [0, -88, 0, .95], always: 1, pose: t => ({ own: -.6 + s(t * 7) * .35, other: -.4, turn: s(t * 7) * .06, lean: s(t * 7) * .04 }) },
  marshmallow: { pose: t => ({ own: 1.4, turn: s(t * 2) * .2 }) },
  cone: nibble(-98, -.12), popsicle: nibble(-98), lollipop: nibble(-84),
  smoothie: nibble(-128, .1), milk: nibble(-132, .35), teacup: nibble(-142, .2), soup: { front: [0, -112, 0, .9], pose: t => ({ own: -1, other: -1, turn: s(t * 3) * .1 }) },
  potion: { pose: t => ({ own: 1.7, turn: s(t * 12) * .3, mouth: 'wow' }) },
  teddy: hug, plushie: hug, dragonegg: hug, plate: carryFlat, tray: carryFlat, cake: carryFlat, pie: carryFlat,
  gem: admire, pearl: admire, coin: { pose: t => ({ own: 1.3, dy: -hop(t * 3) * 80, sx: s(t * 13), mouth: 'grin' }) }, starling: admire, starfish: admire,
  crumbs: nibble(-138), // any other food
  friend: { pose: t => ({ own: 1.1 + s(t * 2.4) * .16, turn: s(t * 2.4) * .22, lean: s(t * 2.4) * .06, eyes: 'glad' }) }, // a baby or a pet
  other: { pose: t => ({ own: 1.5 + s(t * 3) * .3, turn: s(t * 3) * .25, mouth: 'grin' }) },
};
export const heldBy = (k, food, being) => HELD[k] || HELD[being ? 'friend' : food ? 'crumbs' : 'other'];

// Little dances and poses. l and r are the arms, ll and lr the legs, sx turns the whole friend round.
export const ACTS = {
  hop: t => ({ up: hop(t * 8) * 34, l: 1.1, r: 1.1, ll: .2, lr: .2, mouth: 'grin', eyes: 'glad' }),
  spin: t => ({ sx: Math.cos(t * 7), l: 1.4, r: 1.4, up: 5, mouth: 'grin', eyes: 'glad' }),
  bow: t => ({ low: hop(t * 2.2) * .16, l: .9, r: -.7, lean: s(t * 2.2) * .12, eyes: 'glad' }),
  royal: t => ({ r: 2.35 + s(t * 6) * .22, l: .3, eyes: 'glad' }),
  march: t => ({ l: Math.max(0, s(t * 8)) * 1.2, r: Math.max(0, -s(t * 8)) * 1.2, ll: Math.max(0, s(t * 8)) * .5, lr: Math.max(0, -s(t * 8)) * .5, up: hop(t * 8) * 9, lean: s(t * 8) * .05 }),
  groove: t => ({ lean: s(t * 5.6) * .12, up: hop(t * 5.6) * 9, l: .9 + s(t * 5.6) * .5, r: .9 - s(t * 5.6) * .5, eyes: 'glad' }),
  hero: t => ({ r: 2.95, l: .75, up: 16 + s(t * 5) * 6, lean: .12, mouth: 'grin' }),
  fly: t => ({ up: 36 + s(t * 3.4) * 16, l: 1.5 + s(t * 11) * .3, r: 1.5 + s(t * 11) * .3, ll: .15, lr: .3, lean: s(t * 1.7) * .12, mouth: 'grin' }),
  cool: t => ({ l: .75, r: 1.9 + s(t * 2) * .1, lean: -.1, mouth: 'grin' }),
  pirate: t => ({ l: .8, r: 2.1 + s(t * 7) * .5, lean: s(t * 3.5) * .13, up: hop(t * 3.5) * 7, mouth: 'grin' }),
  sing: t => ({ l: 1.1 + s(t * 2.8) * .4, r: 1.1 + s(t * 2.8 + 1) * .4, lean: s(t * 2.8) * .08, mouth: s(t * 11) > -.2 ? 'wow' : 'smile', eyes: s(t * 1.4) > 0 ? 'glad' : '' }),
  splash: t => ({ l: 1.5 + s(t * 9) * .7, r: 1.5 - s(t * 9) * .7, mouth: 'grin', eyes: 'glad' }),
  relax: t => ({ l: 1.35, r: 1.35, lean: s(t * 1.2) * .05, eyes: 'shut' }),
  warm: t => ({ l: -.35 + s(t * 7) * .12, r: -.35 - s(t * 7) * .12, lean: s(t * 1.8) * .05, eyes: 'glad' }),
  gee: t => ({ r: 2.5 + s(t * 7) * .35, l: -.3, lean: s(t * 4.4) * .1, up: hop(t * 4.4) * 7, mouth: 'grin' }),
  look: t => ({ r: s(t * .9) > 0 ? 2.5 + s(t * 9) * .3 : .5, l: s(t * .9) > 0 ? .5 : 2.5 + s(t * 9) * .3, lean: s(t * .9) * .08, mouth: 'grin' }),
  row: t => ({ l: 1 + s(t * 3.2) * .55, r: 1 + s(t * 3.2) * .55, lean: s(t * 3.2) * .1, mouth: 'grin' }),
  keys: t => ({ l: .55 + hop(t * 5.6) * .35, r: .55 + hop(t * 5.6 + 1.5) * .35, lean: s(t * 2.8) * .08, eyes: 'glad', mouth: 'smile' }),
  mallets: t => ({ l: .2 + hop(t * 5.6) * .8, r: .2 + hop(t * 5.6 + 1.57) * .8, up: hop(t * 5.6) * 5, mouth: 'grin', eyes: 'glad' }),
  surf: t => ({ l: 1.45 + s(t * 3) * .3, r: 1.45 - s(t * 3) * .3, lean: s(t * 3) * .13, mouth: 'grin' }),
  paddle: t => ({ l: 1 + s(t * 4) * .6, r: 1 - s(t * 4) * .6, lean: s(t * 2) * .1, mouth: 'grin' }),
  kick: t => ({ ll: s(t * 4) * .28 + .1, lr: -s(t * 4) * .28 + .1 }),
  pump: (t, o) => ({ l: 1.9, r: 1.9, ll: .1, lr: .1, lean: (o.at?.to.lean || 0) * .5, mouth: 'grin', eyes: 'glad' }),
};
// What sitting in each place looks like
export const SITTING = {
  tub: 'splash', throne: 'royal', swing: 'pump', starswing: 'pump', log: 'warm', ship: 'row', balloon: 'look', piano: 'keys', xylophone: 'mallets', rocker: 'gee', seahorse: 'gee', dolphin: 'gee', spa: 'relax', toilet: 'kick', pond: 'hop', nest: 'fly',
  wagon: 'gee', skateboard: 'surf', broom: 'gee', floatring: 'paddle', chair: 'kick', stool: 'kick', uni: 'gee', gir: 'gee',
};
export const seatName = to => to.fixture ? to.id.replace(/\d+$/, '') : to.k;

// Worn things that move by themselves: returns a canvas transform. busy is true while the wearer shows it off.
export function flutter(k, t, busy) {
  if (k === 'wings') return [.8 + s(t * (busy ? 15 : 5)) * .22, 0, 0, 1, 0, 0];
  if (k === 'cape') { const v = s(t * (busy ? 9 : 2.6)) * (busy ? .24 : .1); return [1, 0, v, 1, v * 98, 0]; }
  if (k === 'bunnyears') return [1, 0, s(t * (busy ? 10 : 2)) * (busy ? .22 : .06), 1, 0, 0];
  if (k === 'moustache') { const v = s(t * (busy ? 14 : 1.5)) * (busy ? .2 : .03); return [1, v, 0, 1, 0, 0]; }
  if (k === 'clownnose' && busy) { const v = 1 + hop(t * 7) * .4; return [v, 0, 0, v, 0, (v - 1) * 12]; }
  if (k === 'backpack' && busy) return [1, 0, 0, 1, 0, -hop(t * 8) * 6];
  return null;
}
