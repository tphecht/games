// What each dinosaur looks like and how it moves. Everyone faces +z, stands on y = 0,
// and is about 2.6 long at scale 1.
import { SkinnedMesh, Skeleton, Bone, MeshStandardMaterial, Vector3 } from '../../violet/wildhearth/lib/three.js';
import { Shape, along, weigh, blend } from './shape.js';
import { KINDS } from './kinds.js';

// back, belly, marks, extra (crests, plates, sails), eye
export const COATS = {
  forest: ['#4f8f3a', '#e3d590', '#24552b', '#c8512e', '#ffd23e'], rust: ['#c25a2b', '#f3d09a', '#6e2417', '#f2a62e', '#fff06a'],
  shadow: ['#3b4157', '#a9a7b8', '#1c1f30', '#e0473a', '#ff5a3c'], ice: ['#7fc4dd', '#f2f8fa', '#2f6f9c', '#4d5fd0', '#ffe14d'],
  tiger: ['#f08a24', '#fff0cf', '#3a2417', '#2f8f8a', '#c9f04d'], sky: ['#3f8fd6', '#e9f3f7', '#1f4590', '#ffb12e', '#ffe14d'],
  jungle: ['#2f9a63', '#e9e59a', '#14503f', '#f0533a', '#ffd23e'], clay: ['#a8764a', '#eed9b0', '#69412a', '#df6a35', '#ffd23e'],
  sea: ['#1f8f9c', '#d8f0dc', '#0d4b63', '#ff8a3a', '#ffe14d'], plum: ['#8450b8', '#f1d8ee', '#44247a', '#3fc5a8', '#ffe14d'],
  neon: ['#8fd02c', '#f7f6b8', '#2c7a3c', '#f0357c', '#ff7a2e'], stone: ['#8b8a7c', '#e4dcc4', '#555448', '#c79a5a', '#ffd23e'],
  leaf: ['#6fae3c', '#f2ebb0', '#2f6b35', '#ee7d2b', '#ffd23e'], sunset: ['#e0633f', '#ffe3b0', '#8a2747', '#f6b93a', '#fff06a'],
  lava: ['#2b2227', '#ff7a1f', '#ff4a12', '#ff9a1f', '#fff27a'], frost: ['#22304f', '#5fe0ff', '#39b8ff', '#9af0ff', '#ffffff'],
  toxic: ['#1f2b22', '#a8ff3a', '#6bea2a', '#d6ff5a', '#fff27a'], gold: ['#8a5a12', '#ffd84a', '#ffc21f', '#fff0a0', '#ff4a3a'],
};
const BONE = '#f6ecd2', GUM = '#b8404a', CLAW = '#3a322c';

// spine: tail tip to the back of the skull, [y, z, half width, half height]. at: where the bones sit along it.
const TWO = { legs: 2, at: { t4: 1, t3: 2, t2: 3, t1: 3.7, hips: 4.4, chest: 5.2, neck: 6.2, neck2: 7 } };
const LOOKS = {
  rex: {
    ...TWO, spine: [[1.12, -1.62, .02, .02], [1.05, -1.3, .07, .08], [1.02, -.98, .12, .14], [1.01, -.62, .18, .22], [1, -.28, .26, .33], [1, .06, .31, .39], [1.08, .4, .29, .36], [1.3, .66, .22, .28], [1.5, .82, .2, .25]],
    head: { at: [1.55, .82], len: .82, wide: .235, high: .25, snout: .7, teeth: 7, tooth: .075, brow: 1 }, hip: [.24, .95, 0], thigh: .2, foot: .15, arm: { at: [.2, 1.02, .52], len: .2, r: .045 }, marks: 'stripes', ridge: .05,
  },
  raptor: {
    ...TWO, spine: [[1.12, -1.72, .015, .015], [1.02, -1.35, .04, .045], [.96, -1, .07, .08], [.92, -.62, .11, .13], [.9, -.28, .18, .21], [.92, .04, .21, .25], [1.02, .34, .18, .21], [1.24, .54, .12, .15], [1.44, .66, .11, .13]],
    head: { at: [1.47, .66], len: .6, wide: .135, high: .14, snout: .5, teeth: 6, tooth: .045, brow: .7 }, hip: [.16, .86, 0], thigh: .14, foot: .12, hook: true, arm: { at: [.15, .95, .42], len: .3, r: .04 }, marks: 'stripes', quills: true,
  },
  dilo: {
    ...TWO, spine: [[1.1, -1.65, .015, .015], [1.02, -1.3, .045, .05], [.97, -.96, .08, .09], [.95, -.6, .12, .14], [.93, -.26, .2, .23], [.95, .06, .23, .27], [1.06, .36, .19, .22], [1.32, .56, .125, .155], [1.54, .68, .12, .14]],
    head: { at: [1.57, .68], len: .62, wide: .15, high: .155, snout: .6, teeth: 6, tooth: .05, brow: .5 }, hip: [.18, .89, 0], thigh: .15, foot: .13, arm: { at: [.17, .98, .46], len: .26, r: .042 }, marks: 'spots', twin: true, collar: true,
  },
  spino: {
    ...TWO, spine: [[.98, -1.72, .02, .03], [.96, -1.36, .05, .1], [.97, -1, .09, .15], [.98, -.62, .15, .2], [.97, -.26, .22, .28], [.98, .1, .25, .32], [1.06, .44, .22, .27], [1.28, .7, .15, .19], [1.46, .88, .14, .16]],
    head: { at: [1.49, .88], len: .9, wide: .15, high: .155, snout: .42, teeth: 9, tooth: .055, brow: .6 }, hip: [.2, .92, 0], thigh: .17, foot: .15, arm: { at: [.18, 1, .54], len: .34, r: .055 }, marks: 'stripes', sail: true,
  },
  trike: {
    legs: 4, at: { t4: .8, t3: 1.5, t2: 2.2, t1: 3, hips: 3.7, chest: 5, neck: 6.4, neck2: 7 },
    spine: [[.55, -1.35, .02, .02], [.62, -1.1, .06, .07], [.7, -.84, .13, .15], [.78, -.55, .25, .29], [.83, -.22, .36, .4], [.83, .14, .39, .41], [.82, .48, .33, .35], [.86, .72, .23, .25], [.9, .84, .2, .22]],
    head: { at: [.92, .8], len: .72, wide: .22, high: .23, snout: .42, teeth: 0, brow: .5, beak: true }, hip: [.25, .78, -.3], front: [.25, .72, .42], thigh: .17, foot: .13, marks: 'spots', horns: true,
  },
  ankylo: {
    legs: 4, at: { t4: .7, t3: 1.4, t2: 2.1, t1: 3, hips: 3.7, chest: 5, neck: 6.4, neck2: 7 },
    spine: [[.6, -1.6, .09, .07], [.6, -1.3, .07, .07], [.62, -1, .13, .11], [.64, -.66, .3, .22], [.66, -.26, .47, .3], [.67, .14, .5, .31], [.66, .5, .38, .27], [.68, .74, .24, .2], [.7, .84, .2, .17]],
    head: { at: [.71, .8], len: .5, wide: .23, high: .17, snout: .62, teeth: 0, brow: .8, beak: true }, hip: [.33, .6, -.3], front: [.33, .58, .42], thigh: .14, foot: .12, marks: 'plain', shell: true,
  },
  stego: {
    legs: 4, at: { t4: .8, t3: 1.5, t2: 2.2, t1: 3, hips: 3.7, chest: 5, neck: 6.2, neck2: 7 },
    spine: [[.92, -1.6, .02, .02], [.9, -1.28, .06, .07], [.92, -.94, .12, .14], [.98, -.6, .22, .27], [1.02, -.24, .32, .4], [.92, .14, .33, .4], [.76, .48, .25, .3], [.68, .78, .14, .17], [.7, .98, .11, .13]],
    head: { at: [.72, .96], len: .46, wide: .125, high: .125, snout: .5, teeth: 0, brow: .5, beak: true }, hip: [.23, .9, -.28], front: [.22, .66, .36], thigh: .17, foot: .12, marks: 'spots', plates: true,
  },
  brachio: {
    legs: 4, at: { t4: .8, t3: 1.5, t2: 2.2, t1: 3, hips: 3.7, chest: 5, neck: 6.1, neck2: 7.4 },
    spine: [[.62, -1.62, .015, .015], [.66, -1.28, .045, .05], [.74, -.94, .1, .11], [.86, -.6, .2, .23], [.98, -.22, .32, .37], [1.06, .16, .33, .38], [1.24, .5, .22, .26], [1.66, .76, .13, .15], [2.08, .92, .1, .115], [2.42, 1.02, .1, .1]],
    head: { at: [2.45, 1.0], len: .46, wide: .125, high: .125, snout: .72, teeth: 0, brow: .3, bump: true }, hip: [.23, .84, -.26], front: [.23, .92, .3], thigh: .17, foot: .13, marks: 'spots',
  },
};
LOOKS.magma = { ...LOOKS.rex, marks: 'cracks', ridge: .11, glow: true };

const NAMES = ['hips', 't1', 't2', 't3', 't4', 'chest', 'neck', 'neck2', 'head', 'jaw', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR', 'armL', 'handL', 'armR', 'handR', 'palmL', 'palmR'];
const B = Object.fromEntries(NAMES.map((n, i) => [n, i]));

const speck = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return s - Math.floor(s); };
const cells = (u, v) => { let best = 9; const i = Math.floor(u), j = Math.floor(v); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) best = Math.min(best, Math.hypot(i + a + .2 + speck(i + a, j + b) * .6 - u, j + b + .2 + speck(j + b, i + a + 7) * .6 - v)); return best; };
const step = (a, b, v) => Math.max(0, Math.min(1, (v - a) / (b - a)));

const made = new Map();
function build(kind, coat) {
  const key = kind + coat; if (made.has(key)) return made.get(key);
  const L = LOOKS[kind], [back, belly, marks, extra, eye] = COATS[coat], S = new Shape(), H = L.head, joint = {};
  const spine = L.spine.map(p => [0, p[0], p[1], p[2], p[3]]), on = t => along(spine, t), end = spine.length - 1;
  const at = L.at;
  // Tail bones turn everything behind them, so each stretch follows the joint in front of it.
  const chain = [[0, B.t4], [at.t4, B.t3], [at.t3, B.t2], [at.t2, B.t1], [at.t1, B.hips], [at.chest, B.chest], [at.neck, B.neck], [at.neck2, B.neck2]];
  joint.t4 = on(at.t4); joint.t3 = on(at.t3); joint.t2 = on(at.t2); joint.t1 = on(at.t1); joint.hips = on(at.hips); joint.chest = on(at.chest); joint.neck = on(at.neck); joint.neck2 = on(at.neck2);
  joint.head = [0, ...H.at]; joint.jaw = [0, H.at[0] - H.high * .3, H.at[1] + H.len * .08];

  const skin = (u, up, side, amount = 1) => {
    let c = blend(back, belly, step(-.1, -.6, up) );
    if (L.marks === 'cracks') { const e = cells(u * 2.6, side * 2.4 + up); return e > .55 ? blend(back, up < -.3 ? belly : marks, step(.55, .68, e)) : blend(back, belly, step(-.55, -.9, up)); }
    if (L.marks === 'stripes' && up > -.35) { const s = Math.sin(u * 7.4 + Math.abs(side) * 1.3 + Math.sin(u * 3) * .8); c = blend(c, marks, step(.35, .6, s) * step(-.35, .15, up) * amount); }
    if (L.marks === 'spots' && up > -.4) { const e = cells(u * 2.1, side * 2.2 + 3); c = blend(c, marks, step(.33, .24, e) * step(-.4, 0, up) * amount); }
    return L.marks === 'plain' || up < .3 ? c : blend(c, marks, step(.86, 1, up) * .5);
  };
  S.tube(spine, { joints: chain, steps: 5, sides: 16, color: skin });

  // Head
  const [hy, hz] = H.at, n = H.len, w = H.wide, h = H.high, sn = H.snout, face = (t, up, side) => up < -.62 ? GUM : L.glow ? skin(t * .8 + 9, up, side) : blend(blend(back, marks, step(.45, .8, up) * step(1.02, .8, Math.abs(side) + .25) * (L.marks === 'stripes' ? step(.1, .5, Math.sin(t * 5.2 + 1.2)) : .55) * step(4.6, 3.4, t)), belly, step(.15, -.5, up) * .8);
  S.tube([[0, hy, hz - n * .16, w * .75, h * .9], [0, hy + h * .16, hz + n * .1, w, h], [0, hy + h * .14, hz + n * .36, w * .93, h * .84], [0, hy + h * .02, hz + n * .64, w * (sn + .12), h * .64], [0, hy - h * .06, hz + n * .88, w * sn, h * .5], [0, hy - h * .12, hz + n, w * sn * .6, h * .3]], { joints: [[0, B.head]], steps: 5, sides: 14, round: .8, flat: .5, color: face });
  const jy = hy - h * .42;
  S.tube([[0, jy + h * .1, hz + n * .02, w * .72, h * .3], [0, jy, hz + n * .3, w * .84, h * .3], [0, jy, hz + n * .62, w * (sn + .02), h * .24], [0, jy + h * .02, hz + n * .86, w * sn * .86, h * .2], [0, jy + h * .04, hz + n * .95, w * sn * .5, h * .12]], { joints: [[0, B.jaw]], steps: 4, sides: 12, round: .85, color: (t, up) => up > .45 ? GUM : L.glow ? belly : blend(belly, back, step(-.3, .5, up) * .5) });
  S.ball(0, jy + h * .2, hz + n * .45, w * .42, h * .1, n * .3, '#e8707a', B.jaw, [0, 0, 0], 6); // tongue
  for (let i = 0; i < H.teeth; i++) {
    const f = i / (H.teeth - 1), z = hz + n * (.3 + f * .62), out = w * ((1 - f) * .8 + f * sn * .74), big = H.tooth * (.75 + .5 * Math.sin(f * 9 + 1) * (f < .9 ? 1 : 0) + (f > .75 ? .15 : 0));
    S.both(s => { S.cone([out * s, hy - h * .2, z], [out * s * 1.02, hy - h * .24 - big * 1.6, z + .01], big * .42, BONE, B.head, 5); if (i % 2 === 0 && f < .95) S.cone([out * s * .9, jy + h * .12, z - .03], [out * s * .94, jy + h * .16 + big * 1.2, z - .03], big * .36, BONE, B.jaw, 5); });
  }
  if (H.beak) { S.cone([0, hy - h * .02, hz + n * .86], [0, hy - h * .62, hz + n * 1.1], w * sn * .72, '#4a4038', B.head, 8); S.cone([0, jy + h * .02, hz + n * .8], [0, jy + h * .1, hz + n * 1], w * sn * .5, '#4a4038', B.jaw, 8); }
  const er = Math.max(.052, h * .27), ey = hy + h * .74, ez = hz + n * .3, ex = w * .76;
  S.both(s => {
    S.ball(ex * s, ey, ez, er * .8, er, er, eye, B.head, [0, 0, 0], 8);
    S.ball((ex + er * .5) * s, ey + er * .22, ez + er * .42, er * .36, er * .6, er * .44, '#17120f', B.head, [0, 0, 0], 6);
    S.ball((ex + er * .72) * s, ey + er * .62, ez + er * .6, er * .13, er * .18, er * .15, '#ffffff', B.head, [0, 0, 0], 4);
    S.ball((ex - er * .3) * s, ey + er * .78, ez - er * .25, er * .8, er * .34, er * 1.25, L.glow ? back : blend(back, marks, .55), B.head, [.32 * H.brow, 0, -.25 * s], 7);
    S.ball(w * sn * .5 * s, hy + h * .3, hz + n * .86, .018, .014, .024, '#2a1d18', B.head, [0, 0, 0], 4);
  });

  if (H.teeth > 6 && !L.sail) S.both(s => S.cone([w * .62 * s, hy + h * .95, hz + n * .2], [w * .8 * s, hy + h * 1.55, hz + n * .16], .05, L.glow ? marks : extra, B.head, 6));

  // Legs
  const leg = (name, [x, y, z], s, front) => {
    const [a, b, c] = name, R = L.thigh * (front ? .8 : 1), two = L.legs === 2, k = two ? [x + .01, y * .56, z + .2] : [x + .02, y * .5, z + (front ? -.05 : .1)], an = two ? [x, y * .22, z - .1] : [x, y * .17, z + (front ? .02 : -.03)], shin = L.foot * (two ? .5 : .72);
    joint[a] = [x * s, y, z]; joint[b] = [k[0] * s, k[1], k[2]]; joint[c] = [an[0] * s, an[1], an[2]];
    const c0 = (t, up, side) => L.glow ? skin(t * 1.5 + 3, .2, side) : blend(back, marks, t > 2.6 ? .55 : Math.max(0, .3 - t * .2));
    S.tube([[x * s * .8, y + R * .5, z, R * .5, R * .7], [x * s, y - R * .2, z + .02, R * .82, R * 1.25], [k[0] * s, k[1], k[2], shin * 1.35, shin * 1.5], [an[0] * s, an[1], an[2], shin, shin * 1.05], [x * s, .05, z + (two ? .02 : .01), shin * (two ? 1.1 : 1.35), shin * (two ? 1 : 1.35)]], { joints: [[0, B[a]], [2, B[b]], [3, B[c]]], steps: 4, sides: 10, color: c0 });
    const f = L.foot;
    if (two) {
      for (const t of [-1, 0, 1]) { const tx = x * s + t * f * .55, tz = z + f * (t ? 1.05 : 1.4); S.ball(x * s + t * f * .36, .045, z + f * .62, f * .3, .045, f * .72, blend(back, marks, .55), B[c], [0, t * .4, 0], 6); S.cone([tx, .05, tz], [tx + t * .02, .01, tz + f * .5], .028, CLAW, B[c], 5); }
      if (L.hook) S.cone([(x - f * .3) * s, .07, z + f * .7], [(x - f * .34) * s, .2, z + f * 1.05], .03, CLAW, B[c], 5);
    } else for (const t of [-1, 0, 1]) S.ball(x * s + t * f * .55, .035, z + f * .85, f * .24, .04, f * .26, BONE, B[c], [0, 0, 0], 5);
  };
  S.both(s => leg(s > 0 ? ['thighL', 'shinL', 'footL'] : ['thighR', 'shinR', 'footR'], L.hip, s));
  if (L.front) S.both(s => leg(s > 0 ? ['armL', 'handL', 'palmL'] : ['armR', 'handR', 'palmR'], L.front, s, true));
  if (L.arm) S.both(s => {
    const [x, y, z] = L.arm.at, l = L.arm.len, r = L.arm.r, a = s > 0 ? 'armL' : 'armR', b = s > 0 ? 'handL' : 'handR', p = s > 0 ? 'palmL' : 'palmR', e = [x * s * 1.15, y - l * .6, z + l * .1], q = [x * s * 1.05, y - l * .8, z + l * .85];
    joint[a] = [x * s, y, z]; joint[b] = e; joint[p] = q;
    S.tube([[x * s * .8, y + .04, z, r * 1.5, r * 1.7], [...e, r, r], [...q, r * .8, r * .8]], { joints: [[0, B[a]], [1, B[b]]], steps: 4, sides: 8, color: () => L.glow ? back : blend(back, marks, .25) });
    for (const t of [-1, 0, 1]) S.cone([q[0] + t * r * .7, q[1], q[2]], [q[0] + t * r * 1.1, q[1] - r * 1.1, q[2] + r * 2], r * .42, CLAW, B[b], 5);
  });

  // The parts that make each kind special
  const top = (t, lift = 0) => { const p = on(t); return [0, p[1] + p[4] * .92 + lift, p[2]]; }, bone = t => weigh(chain, t);
  if (L.ridge) for (let t = .8; t < end - .3; t += .36) { const p = top(t), r = L.ridge * (1 + (t > 3 && t < 6 ? .5 : 0)); S.cone([0, p[1] - .02, p[2]], [0, p[1] + r * 1.5, p[2] - r * .8], r * .8, L.glow ? marks : extra, bone(t), 5, L.glow ? extra : extra, .5); }
  if (L.quills) { for (let t = 5.4; t < end; t += .32) { const p = top(t); S.cone([0, p[1] - .02, p[2]], [0, p[1] + .12, p[2] - .14], .035, extra, bone(t), 5); } for (let i = 0; i < 5; i++) S.cone([0, hy + h * .8, hz + n * (.02 + i * .07)], [0, hy + h * 1.5 + .04, hz - n * .3 + i * .05], .032, extra, B.head, 5); S.both(s => { for (let i = 0; i < 4; i++) S.cone([(L.arm.at[0] * 1.15) * s, L.arm.at[1] - .1 - i * .03, L.arm.at[2] + i * .03], [(L.arm.at[0] + .16) * s, L.arm.at[1] - .16 - i * .03, L.arm.at[2] - .14 + i * .04], .035, extra, B[s > 0 ? 'armL' : 'armR'], 4); }); }
  if (L.twin) S.both(s => S.plate([[.05 * s, hy + h * .6, hz + n * .75], [.06 * s, hy + h * 1.7, hz + n * .55], [.075 * s, hy + h * 2.3, hz + n * .2], [.08 * s, hy + h * 2, hz - n * .12], [.07 * s, hy + h * .9, hz - n * .08]], .022, extra, B.head, blend(extra, '#ffffff', .25)));
  if (L.collar) S.both(s => { const c = []; for (let i = 0; i <= 8; i++) { const a = -1.25 + i / 8 * 2.5, r = .4 + (i % 2) * .05; c.push([Math.cos(a) * r * s, hy - .1 + Math.sin(a) * r, hz - .1 - Math.cos(a) * .1]); } S.plate([[.04 * s, hy - .1, hz + .02], ...c], .014, blend(extra, '#ffd23e', .35), B.neck2, extra); });
  if (L.sail) { const low = [], high = [], bones = []; for (let i = 0; i <= 16; i++) { const t = 2.6 + i / 16 * 3.7, p = top(t, -.05), a = Math.sin(Math.pow(i / 16, .85) * Math.PI); low.push(p); high.push([0, p[1] + .05 + a * .72 + (i % 2) * .035 * a, p[2] - .05]); bones.push(bone(t)); } S.fin(low, high, (u, v, i) => blend(blend(extra, marks, i % 2 ? .45 : 0), blend(extra, '#ffe08a', .5), v > .9 ? .8 : 0), bones); }
  if (L.horns) {
    const rim = []; for (let i = 0; i <= 14; i++) { const a = -.35 + i / 14 * (Math.PI + .7), r = .46 + (i % 2 ? .035 : 0); rim.push([Math.cos(a) * r, hy + .13 + Math.sin(a) * r * .86, hz - .16 - Math.sin(a) * .16]); }
    S.plate(rim, .05, blend(back, extra, .25), B.head, extra); rim.forEach((p, i) => { if (i % 2) S.cone([p[0] * .97, p[1] - .01, p[2]], [p[0] * 1.15, hy + .13 + (p[1] - hy - .13) * 1.16, p[2] - .02], .035, BONE, B.head, 5); });
    S.both(s => { S.ball(.24 * s, hy + .3, hz - .1, .085, .1, .04, marks, B.head, [.3, 0, 0], 6); const a = [.12 * s, hy + h * .75, hz + n * .22], m = [.17 * s, hy + h * 1.55, hz + n * .5], e = [.16 * s, hy + h * 1.9, hz + n * .98]; S.tube([[...a, .058, .058], [...m, .042, .042], [...e, .006, .006]], { joints: [[0, B.head]], steps: 4, sides: 8, color: t => blend('#d9c7a0', BONE, t) }); });
    S.cone([0, hy + h * .4, hz + n * .8], [0, hy + h * 1.25, hz + n * .98], .055, BONE, B.head, 7);
  }
  if (L.shell) {
    S.ball(0, .74, .06, .52, .27, .82, (x, y) => blend(marks, extra, step(.1, .9, y) * .45), [B.hips, B.chest, .5], [0, 0, 0], 12);
    for (let i = 0; i < 6; i++) for (const c of [-1.5, -.5, .5, 1.5]) { const z = -.56 + i * .24, x = c * .2 * Math.sqrt(Math.max(.1, 1 - Math.pow(z / .95, 2))), y = .74 + .27 * Math.sqrt(Math.max(0, 1 - Math.pow(x / .52, 2) - Math.pow((z - .06) / .82, 2))); S.cone([x, y - .03, z], [x * 1.25, y + .13, z - .05], .062, extra, z < 0 ? B.hips : B.chest, 6, BONE); }
    for (let i = 0; i < 6; i++) S.both(s => { const z = -.6 + i * .25, x = .47 * Math.sqrt(Math.max(.1, 1 - Math.pow(z / 1, 2))); S.cone([x * s, .68, z], [(x + .2) * s, .66, z - .06], .07, extra, z < 0 ? B.hips : B.chest, 6, BONE); });
    S.both(s => { S.cone([.17 * s, hy + h * .6, hz + n * .04], [.33 * s, hy + h * 1.2, hz - n * .16], .055, extra, B.head, 6, BONE); S.ball(.12 * s, .62, -1.68, .13, .095, .14, blend(marks, extra, .35), B.t4, [0, 0, 0], 8); }); S.ball(0, .62, -1.76, .12, .09, .12, extra, B.t4, [0, 0, 0], 7);
  }
  if (L.plates) {
    for (let i = 0; i < 9; i++) { const t = 1.3 + i * .66, p = top(t, -.04), r = .1 + .2 * Math.sin((i + .6) / 9.4 * Math.PI), s = i % 2 ? 1 : -1, x = .055 * s; S.plate([[x, p[1], p[2] - r * .5], [x * 1.6, p[1] + r * .75, p[2] - r * .82], [x * 2.2, p[1] + r * 1.75, p[2] - r * .12], [x * 1.6, p[1] + r * .8, p[2] + r * .7], [x, p[1], p[2] + r * .5]], .035, extra, bone(t), blend(extra, marks, .45)); }
    S.both(s => { for (const z of [-1.46, -1.28]) S.cone([.03 * s, .92, z], [.3 * s, 1.1, z - .12], .04, BONE, B.t4, 6); });
  }
  if (H.bump) S.ball(0, hy + h * .95, hz + n * .24, w * .62, h * .55, n * .24, blend(back, marks, .3), B.head, [0, 0, 0], 8);

  for (const k of NAMES) joint[k] ??= [0, 1, 0];
  const out = { geometry: S.done(true), joint, L }; made.set(key, out); return out;
}

const PARENT = { t1: 'hips', t2: 't1', t3: 't2', t4: 't3', chest: 'hips', neck: 'chest', neck2: 'neck', head: 'neck2', jaw: 'head', thighL: 'hips', shinL: 'thighL', footL: 'shinL', thighR: 'hips', shinR: 'thighR', footR: 'shinR', armL: 'chest', handL: 'armL', palmL: 'handL', armR: 'chest', handR: 'armR', palmR: 'handR' };
const SCALY = new MeshStandardMaterial({ vertexColors: true, roughness: .72, metalness: 0 });
const GLOWING = new MeshStandardMaterial({ vertexColors: true, roughness: .8, metalness: 0 });
GLOWING.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'float hot = max(vColor.r, max(vColor.g, vColor.b)); totalEmissiveRadiance += vColor.rgb * smoothstep(.45, .95, hot) * .9;'); };
const MYSTERY = new MeshStandardMaterial({ color: '#23301f', roughness: 1 });

export class Body {
  constructor(kind, color = 0) {
    const { geometry, joint, L } = build(kind, KINDS[kind].colors[color] ?? KINDS[kind].colors[0]);
    this.L = L; this.b = {};
    const list = NAMES.map(n => { const b = this.b[n] = new Bone(); return b; });
    for (const n of NAMES) { const p = PARENT[n], a = joint[n], o = p ? joint[p] : [0, 0, 0]; this.b[n].position.set(a[0] - o[0], a[1] - o[1], a[2] - o[2]); if (p) this.b[p].add(this.b[n]); }
    this.high = joint.hips[1];
    this.mesh = new SkinnedMesh(geometry, L.glow ? GLOWING : SCALY); this.mesh.add(this.b.hips); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false;
    this.mesh.updateMatrixWorld(true); this.mesh.bind(new Skeleton(list)); this.mesh.rotation.order = 'YXZ';
    this.look = 0; this.bend = 0; this.open = 0; this.rise = Math.random() * 9;
  }
  mystery(yes) { this.mesh.material = yes ? MYSTERY : this.L.glow ? GLOWING : SCALY; }

  // s: { walk: distance walked, speed: 0 to 2, turn: -1 to 1, open: 0 to 1, act, kind, stun, leap, time }
  pose(s, dt) {
    const b = this.b, L = this.L, ease = k => 1 - Math.exp(-dt * k), go = Math.min(1, s.speed), fast = Math.max(0, Math.min(1, s.speed - .9)), T = s.time + this.rise;
    this.bend += (s.turn * go - this.bend) * ease(7); this.open += (s.open - this.open) * ease(26); this.look += (s.turn - this.look) * ease(9);
    const four = L.legs === 4, ph = s.walk * (four ? 4.2 : 3.6), swing = (four ? .5 : .68) * go * (1 + fast * .3), idle = Math.sin(T * 2.1), bend = this.bend;
    const wag = Math.sin(ph) * .1 * go + Math.sin(T * 1.6) * .07;
    b.hips.position.y = this.high * (1 - (s.stun ? .1 : 0)) + Math.abs(Math.cos(ph)) * .06 * go + idle * .008; b.hips.rotation.set((four ? 0 : .06 * fast) + (s.leap ? -.25 : 0), Math.sin(ph) * .06 * go, Math.cos(ph) * .035 * go);
    let spin = 0; if (s.kind === 'stego' && s.act > 0) spin = (1 - s.act / .6) * Math.PI * 2; b.hips.rotation.y += spin;
    for (const [k, i] of [['t1', 1], ['t2', 2], ['t3', 3], ['t4', 4]]) b[k].rotation.set(Math.sin(T * 1.3 - i * .7) * .03 + (s.stun ? .1 : 0) - fast * .03, bend * .17 + Math.sin(ph - i * .75) * .1 * go + Math.sin(T * 1.6 - i * .8) * .06 + (spin ? -.35 : 0), 0);
    const roar = s.kind === 'rex' && s.act > 0 ? Math.min(1, s.act * 4) : 0, stomp = s.kind === 'brachio' && s.act > 0 ? Math.sin(Math.min(1, (0.8 - s.act) / .35) * Math.PI) : 0, puff = s.kind === 'magma' && s.act > 0 ? 1 : 0, ram = s.kind === 'trike' && s.act > 0 ? 1 : 0;
    if (stomp > 0) b.hips.rotation.x -= stomp * .5;
    const nod = Math.sin(ph * 2) * .04 * go, shy = s.stun ? .35 + Math.sin(T * 5) * .1 : 0;
    b.chest.rotation.set(idle * .012 - roar * .1, -bend * .12, 0); b.neck.rotation.set(-nod + shy * .5 - roar * .15 + ram * .25, -bend * .16 + wag * .2, 0); b.neck2.rotation.set(shy * .5 - this.open * .1 + ram * .15, -this.look * .16, 0);
    b.head.rotation.set(nod - this.open * .26 - roar * .3 + shy * .3 + ram * .2 + (roar || puff ? Math.sin(T * 60) * .02 : 0), -this.look * .22 + (go < .1 ? Math.sin(T * .7) * .25 : 0), shy ? Math.sin(T * 4) * .25 : 0);
    b.jaw.rotation.x = .05 + Math.max(this.open, roar, puff * .8, s.kind === 'spino' && s.act > 0 ? 1 : 0) * .72;
    const leg = (a, k, f, p, r = 1) => {
      const q = Math.sin(p), lift = Math.max(0, Math.cos(p));
      if (four) { b[a].rotation.x = -q * swing * r; b[k].rotation.x = lift * .75 * go; b[f].rotation.x = -lift * .3 * go + q * swing * .4; }
      else { b[a].rotation.x = -q * swing - lift * .25 * go; b[k].rotation.x = lift * 1.05 * go + .02; b[f].rotation.x = q * swing * .55 - lift * .55 * go; }
      if (s.leap) { b[a].rotation.x = -.9; b[k].rotation.x = .7; b[f].rotation.x = -.6; }
    };
    leg('thighL', 'shinL', 'footL', ph); leg('thighR', 'shinR', 'footR', ph + Math.PI);
    if (four) { leg('armL', 'handL', 'palmL', ph + 2.2, .9); leg('armR', 'handR', 'palmR', ph + 2.2 + Math.PI, .9); if (stomp > 0) b.armL.rotation.x = b.armR.rotation.x = -stomp * .7; } else for (const [a, h, m] of [['armL', 'handL', 1], ['armR', 'handR', -1]]) { b[a].rotation.set(.15 + Math.sin(ph * 2) * .12 * go - this.open * .5, 0, m * (.05 + this.open * .15)); b[h].rotation.x = -.2 - this.open * .3 + Math.sin(T * 2.4 + m) * .06; }
  }
  // Where the mouth is right now, in the world.
  mouth(v = new Vector3()) { const H = this.L.head; return v.set(0, -H.high * .3, H.len * .8).applyMatrix4(this.b.head.matrixWorld); }
  drop() { this.mesh.skeleton.dispose(); this.mesh.removeFromParent(); }
}
