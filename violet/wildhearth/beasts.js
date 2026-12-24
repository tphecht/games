// The bodies of all animals. One builder makes every kind from a list of measurements (KINDS), and one
// set of poses moves them all: the feet are given places on the ground, and the legs are bent to reach them.
import * as T from './lib/three.js';
import { Shape, col, mix, dark, light, rng, clamp, mixN, smooth, texture } from './geo.js';
import { BEASTS } from './beasts-data.js';

const PI = Math.PI, sin = Math.sin, cos = Math.cos;

// Measurements of a grown animal, in steps of about a meter. H height of the back, L length between the legs,
// R chest, W waist, P hips; neck [length, angle, thick at the base, thick at the head]; head [size, snout, tip];
// leg [thick, thin, paw]; tail [length, thick, angle, shape]
const cat = { H: .27, L: .3, R: .085, W: .078, P: .083, neck: [.1, .75, .066, .064], head: [.09, .022, .04], leg: [.034, .02, .026], tail: [.38, .019, .75, 'thin'], ears: 'cat', whisk: 1 };
const dragon = { H: .5, L: .56, R: .155, W: .12, P: .14, neck: [.46, 1.0, .1, .062], head: [.108, .15, .05], leg: [.075, .034, .05], tail: [.95, .085, .05, 'spade'], ears: 'none', wings: 'bat', horns: 'back', spikes: 1, scales: 1, angular: 1, claws: 1, slit: 1 };
export const KINDS = {
  cat,
  wingcat: { ...cat, H: .3, L: .32, ruff: 1, wings: 'feather', span: .55, tail: [.4, .035, .5, 'plume'] },
  dog: { H: .5, L: .5, R: .135, W: .105, P: .115, neck: [.2, .9, .095, .078], head: [.105, .1, .05], leg: [.05, .027, .036], tail: [.4, .035, .2, 'plume'], ears: 'flop', ruff: .7, shaggy: 1 },
  fox: { H: .32, L: .36, R: .09, W: .078, P: .085, neck: [.13, .7, .07, .062], head: [.084, .07, .024], leg: [.032, .018, .024], tail: [.42, .062, -.1, 'brush'], ears: 'tall', ruff: .8, socks: 1 },
  moonfox: { H: .36, L: .4, R: .096, W: .082, P: .09, neck: [.15, .8, .072, .062], head: [.084, .07, .024], leg: [.032, .018, .024], tail: [.5, .055, .35, 'brush'], tails: 5, ears: 'tall', ruff: 1, socks: 1, mark: 1 },
  rabbit: { H: .19, L: .2, R: .078, W: .085, P: .1, neck: [.06, .8, .055, .048], head: [.074, .022, .036], leg: [.034, .02, .026], tail: [.06, .04, .6, 'puff'], ears: 'long' },
  jackalope: { H: .24, L: .25, R: .086, W: .09, P: .108, neck: [.08, .85, .058, .05], head: [.078, .025, .036], leg: [.036, .02, .027], tail: [.07, .045, .6, 'puff'], ears: 'long', horns: 'antler', ruff: .6 },
  pony: { H: .82, L: .72, R: .2, W: .185, P: .2, neck: [.38, .95, .15, .1], head: [.142, .17, .088], leg: [.085, .036, .05], tail: [.6, .05, -.9, 'hair'], ears: 'cat', mane: 1, hoof: 1 },
  unicorn: { H: .9, L: .74, R: .19, W: .165, P: .185, neck: [.45, 1.05, .14, .09], head: [.136, .17, .08], leg: [.078, .032, .046], tail: [.75, .05, -.8, 'hair'], ears: 'cat', mane: 1, hoof: 1, horns: 'one', fetlock: 1 },
  griffin: { H: .62, L: .6, R: .17, W: .13, P: .14, neck: [.28, 1.0, .13, .085], head: [.1, .05, .05], leg: [.07, .034, .05], tail: [.7, .03, .25, 'tuft'], ears: 'cat', beak: 1, wings: 'feather', span: 1.25, ruff: 1, claws: 1, twoTone: 1 },
  owl: { bird: 1, H: .17, L: .1, R: .105, W: .1, P: .075, neck: [.05, 1.3, .092, .088], head: [.095, .01, .06], leg: [.024, .014, .022], tail: [.14, .035, -.35, 'fan'], ears: 'tuft', beak: .5, wings: 'feather', span: .42, disc: 1 },
  phoenix: { bird: 1, H: .32, L: .2, R: .11, W: .1, P: .08, neck: [.24, 1.15, .07, .046], head: [.058, .015, .032], leg: [.03, .015, .026], tail: [.95, .035, -.25, 'flame'], ears: 'none', beak: .7, wings: 'feather', span: .8, crest: 1, glow: 1 },
  ember: { ...dragon },
  frost: { ...dragon, H: .52, horns: 'crown', tail: [.95, .08, .05, 'ice'], neck: [.5, 1.1, .095, .06] },
  leaf: { ...dragon, H: .46, horns: 'branch', tail: [.9, .075, .05, 'leaf'], spikes: 2, R: .15 },
  storm: { ...dragon, L: .5, W: .1, horns: 'long', tail: [1.05, .07, .05, 'fork'], span: 1.35, neck: [.44, .95, .09, .058] },
  tide: { ...dragon, H: .44, L: .64, horns: 'fin', tail: [1.05, .085, .05, 'fin'], spikes: 3, neck: [.52, 1.0, .095, .06] },
  night: { ...dragon, H: .55, horns: 'ram', tail: [1, .08, .05, 'spade'], span: 1.4, stars: 1, neck: [.5, 1.1, .1, .062] },
};
const SPAN = 1.15; // wings of a dragon

// ---------- Skins ----------
let skins;
function getSkins() {
  if (skins) return skins;
  const r = rng(5);
  const scales = texture(128, (g, s) => {
    const n = 8, q = s / n;
    for (let y = n; y >= -1; y--) for (let x = -1; x <= n; x++) {
      const px = (x + (y % 2 ? .5 : 0)) * q, py = y * q, k = 205 + (r() * 34 | 0);
      const gr = g.createLinearGradient(0, py, 0, py + q * 1.4); gr.addColorStop(0, `rgb(${k},${k},${k})`); gr.addColorStop(1, '#fff');
      g.fillStyle = gr; g.strokeStyle = 'rgba(60,60,80,.45)'; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + q * .04, py + q, px + q / 2, py + q * 1.35); g.quadraticCurveTo(px + q * .96, py + q, px + q, py); g.closePath(); g.fill(); g.stroke();
    }
  });
  const fur = texture(128, (g, s) => {
    g.lineCap = 'round';
    for (let i = 0; i < 700; i++) {
      const x = r() * s, y = r() * s, l = 7 + r() * 9, d = r() < .5;
      g.strokeStyle = d ? 'rgba(70,60,60,.15)' : 'rgba(255,255,255,.4)'; g.lineWidth = .8 + r();
      for (const ox of [0, s, -s]) for (const oy of [0, -s]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + r() * 2 - 1, y + oy + l / 2, x + ox + r() * 4 - 2, y + oy + l); g.stroke(); }
    }
  });
  const mk = (map, rough, o = {}) => {
    const m = new T.MeshStandardMaterial({ vertexColors: true, map, roughness: rough, metalness: 0, ...o });
    // A thin edge of light, so that a dark animal still stands out from a dark floor
    m.onBeforeCompile = s => {
      s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
        float rim = pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 3.);
        outgoingLight += diffuseColor.rgb * rim * ${o.glowy ? '1.1' : '.45'} ${o.glowy ? '+ diffuseColor.rgb * .35' : ''};
        #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => o.glowy ? 'glowy' : 'rim';
    return m;
  };
  const glow = mk(fur, .8); glow.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * .55;\n#include <opaque_fragment>'); }; glow.customProgramCacheKey = () => 'glowy';
  return skins = { scales: mk(scales, .55), fur: mk(fur, .9), glow };
}

// ---------- Building ----------
const LEGS = ['fl', 'fr', 'bl', 'br'];
function skeletonOf(k) {
  const hx = k.R * .62, bx = k.P * .62, [nl, na] = k.neck, bones = [], index = {};
  const add = (name, parent, x, y, z) => { const b = new T.Bone(); b.name = name; b.position.set(x, y, z); index[name] = bones.length; bones.push(b); if (parent) bones[index[parent]].add(b); return b; };
  add('body', null, 0, k.H, 0);
  add('hips', 'body', 0, 0, -k.L / 2);
  add('chest', 'body', 0, 0, k.L / 2);
  const ny = sin(na) * nl, nz = cos(na) * nl;
  add('neck1', 'chest', 0, k.R * .35, k.R * .35);
  add('neck2', 'neck1', 0, ny * .5, nz * .5);
  add('head', 'neck2', 0, ny * .5, nz * .5);
  add('jaw', 'head', 0, -k.head[0] * .25, k.head[0] * .35);
  add('eyeL', 'head', 0, 0, 0); add('eyeR', 'head', 0, 0, 0);
  add('earL', 'head', 0, 0, 0); add('earR', 'head', 0, 0, 0);
  const [tl, , ta] = k.tail, seg = tl / 5;
  let par = 'hips';
  for (let i = 0; i < 5; i++) { add('t' + i, par, 0, i ? sin(ta) * seg : k.P * .35, i ? -cos(ta) * seg : -k.P * .7); par = 't' + i; }
  // Legs hang straight down here. Lengths leave some bend when the animal stands.
  const front = k.H * .98, back = k.H * 1.0;
  k.fl = { a: front * .45, b: front * .42, m: front * .12 };
  k.bl = { a: back * .41, b: back * .41, m: back * .3 };
  for (const l of LEGS) {
    if (k.bird && l[0] === 'f') continue;
    const s = l[1] === 'l' ? 1 : -1, f = l[0] === 'f', d = f ? k.fl : k.bl;
    add(l + 'a', f ? 'chest' : 'hips', s * (f ? hx : bx), f ? -k.R * .1 : 0, f ? 0 : 0);
    add(l + 'b', l + 'a', 0, -d.a, 0); add(l + 'm', l + 'b', 0, -d.b, 0); add(l + 'p', l + 'm', 0, -d.m, 0);
  }
  if (k.wings) for (const s of [1, -1]) {
    const n = s > 0 ? 'L' : 'R', w = k.span || SPAN;
    add('w1' + n, 'chest', s * k.R * .55, k.R * .62, -k.R * .1);
    add('w2' + n, 'w1' + n, s * w * .3, 0, 0);
    for (let i = 0; i < 3; i++) add(`f${i}${n}`, 'w2' + n, s * w * .32, 0, 0);
  }
  return { bones, index };
}

function bend(x, y, z, dirY, dirZ, len, curl, n = 4, side = 0) { // points along a curved horn
  const out = []; let a = Math.atan2(dirY, dirZ);
  for (let i = 0; i <= n; i++) { out.push([x, y, z]); a += curl / n; y += sin(a) * len / n; z += cos(a) * len / n; x += side * len / n; }
  return out;
}

export function buildBeast(kindName, coat) {
  const k = KINDS[kindName], { bones, index } = skeletonOf(k), s = new Shape(index);
  const C = { belly: light(coat.base, .45), back: dark(coat.base, .35), eye: '#e8b23a', horn: '#d9ceb4', ...coat };
  const furry = !k.scales, base = col(C.base);
  // Paint for the body
  const spot = rng(kindName.length * 7 + 3), spots = Array.from({ length: 26 }, () => [spot(), spot() * PI * 2, .02 + spot() * .05]);
  const paint = (side, along, c, sn) => {
    let q = mix(c, C.back, clamp(1 - side * 4.2) * (C.dorsal ?? .75) * (along > .7 ? .5 : 1));
    if (C.pattern === 'tabby' && side < .72) q = mix(q, C.mark || C.back, clamp(sin(along * 62 + side * 3) * 2 - .5) * .75);
    if (C.pattern === 'spots') for (const p of spots) { const d = Math.hypot(along - p[0], (Math.acos(1 - 2 * side) * Math.sign(sn || 1) - (p[1] - PI)) * .13); if (d < p[2]) q = mix(q, C.mark || C.back, .85); }
    if (C.pattern === 'patch' && side < .8 && sin(along * 9 + (sn > 0 ? 1.2 : 3)) > .35) q = col(C.mark || C.back);
    if (C.pattern === 'saddle' && side < .45) q = mix(q, C.mark || C.back, .9);
    return mix(q, C.belly, smooth(clamp((side - .66) / .2)));
  };
  const [nl, na, n0, n1] = k.neck, [hr, sl, st] = k.head;
  const chestY = k.H, neckAt = t => [0, chestY + k.R * .35 + sin(na) * nl * t, k.L / 2 + k.R * .35 + cos(na) * nl * t];
  const front = k.twoTone ? C.mark || C.belly : base;
  const barrel = k.angular ? 1 : 1.04;
  s.loft([
    { p: [0, k.H + k.P * .1, -k.L / 2 - k.P * 1.02], r: k.P * .3, b: 'hips' },
    { p: [0, k.H + k.P * .04, -k.L / 2 - k.P * .7], r: k.P * .78, b: 'hips' },
    { p: [0, k.H, -k.L / 2], rx: k.P * .95, ry: k.P * 1.08, b: 'hips' },
    { p: [0, k.H - (k.P - k.W) * .1, -k.L * .12], rx: k.W * .95, ry: k.W * barrel, b: 'body' },
    { p: [0, k.H - k.R * .06, k.L * .25], rx: k.R * .95, ry: k.R * 1.1, b: 'chest' },
    { p: [0, k.H + k.R * .02, k.L / 2], rx: k.R * .88, ry: k.R * 1.08, b: 'chest', c: k.twoTone ? mix(base, front, .5) : base },
    { p: [0, chestY + k.R * .3, k.L / 2 + k.R * .42], r: mixN(k.R * .86, n0, .55), b: 'neck1', c: front },
    { p: neckAt(.3), r: mixN(n0, n1, .3), b: 'neck1', c: front },
    { p: neckAt(.65), r: mixN(n0, n1, .75), b: 'neck2', c: front },
    { p: neckAt(1), r: n1, b: 'head', c: front },
  ], { n: 16, k: 4, c: base, paint, dense: furry ? 3 : 5, wrap: furry ? 3 : 4 });

  // Head. Its own little space: z forward, middle of the skull at 0
  const [, hy, hz] = neckAt(1), HX = 0, H0 = [HX, hy + hr * .3, hz + hr * .25];
  const hp = (x, y, z) => [H0[0] + x, H0[1] + y, H0[2] + z], hc = k.twoTone ? front : base;
  const face = C.face || C.belly;
  const headPaint = (side, along, c, sn) => {
    let q = mix(c, C.back, clamp(1 - side * 5) * (C.dorsal ?? .7) * .8);
    if (C.pattern === 'tabby' && side < .5 && along < .6) q = mix(q, C.mark || C.back, clamp(sin(along * 40)) * .6);
    if (C.blaze && Math.abs(sn) < .5 && side < .5 && along > .35) q = col(C.blaze);
    return mix(q, face, smooth(clamp((side - (along > .6 ? .5 : .68)) / .15)));
  };
  s.on('head', () => {
    const dz = hr * .75 + sl, sq = k.angular ? .55 : .1;
    s.loft([
      { p: hp(0, -hr * .06, -hr * .82), r: hr * .5 },
      { p: hp(0, hr * .04, -hr * .42), rx: hr * .88, ry: hr * .86 },
      { p: hp(0, hr * .08, hr * .1), rx: hr * (k.angular ? .92 : 1), ry: hr * .93, sq: sq * .5 },
      { p: hp(0, -hr * .04, hr * .6), rx: hr * .76, ry: hr * .7, sq },
      { p: hp(0, -hr * .26, hr * .75 + sl * .35), rx: mixN(hr * .7, st, .62), ry: mixN(hr * .6, st, .65) * .86, sq },
      { p: hp(0, -hr * .34, dz), rx: st * 1.02, ry: st * .8, sq },
      { p: hp(0, -hr * .37, dz + st * .75), rx: st * .62, ry: st * .5 },
    ], { n: 14, k: 3, c: hc, paint: headPaint, dense: 6 });
    if (k.beak) {
      const b = hr * .42 * (k.beak === 1 ? 1.1 : 1), z0 = hr * (k.disc ? 1.02 : k.crest ? .95 : 1.2);
      s.loft([{ p: hp(0, -hr * .1, z0 - b * .3), rx: b * .72, ry: b * .72 }, { p: hp(0, -hr * .1, z0 + b * .6), rx: b * .55, ry: b * .55 }, { p: hp(0, -hr * .32, z0 + b * 1.35), rx: b * .25, ry: b * .3 }, { p: hp(0, -hr * .72, z0 + b * 1.45), r: .002 }], { n: 8, k: 3, c: C.beak || '#e0a33c' });
    } else { // nose and nostrils
      const nz = hr * .75 + sl + st * .62;
      if (k.angular) for (const x of [1, -1]) s.ball(...hp(x * st * .5, -hr * .34 + st * .62, nz - st * .35), st * .2, dark(C.back, .5), { n: 6, k: 4 });
      else if (!k.hoof) s.ball(...hp(0, -hr * .37 + st * .34, nz + st * .1), st * .38, C.nose || '#2b2226', { ry_: st * .26, rz_: st * .22, n: 8, k: 6 });
      else for (const x of [1, -1]) s.ball(...hp(x * st * .55, -hr * .3, nz + st * .05), st * .22, dark(C.back, .5), { n: 6, k: 4 });
    }
    if (k.disc) for (const x of [1, -1]) s.ball(...hp(x * hr * .42, hr * .08, hr * .84), hr * .47, C.face || light(base, .5), { rz_: hr * .2, ry: x * .25 });
    if (k.whisk) for (const x of [1, -1]) for (const a of [-.15, .1, .35]) s.at(...hp(x * st * .7, -hr * .4, hr * .75 + sl), () => s.box(hr * .6, 0, 0, hr * 1.1, .0022, .0022, '#e9e4da', { b: 0, flat: 1 }), { ry: x > 0 ? -.25 : PI + .25, rz: a });
    if (k.angular) for (const x of [1, -1]) { // cheek and brow
      s.loft([{ p: hp(x * hr * .62, hr * .56, hr * .75), r: .004 }, { p: hp(x * hr * .74, hr * .58, hr * .2), rx: hr * .16, ry: hr * .13 }, { p: hp(x * hr * .72, hr * .62, -hr * .55), r: .004 }], { n: 6, c: C.back });
      s.loft([{ p: hp(x * hr * .62, -hr * .3, hr * .1), r: hr * .2 }, { p: hp(x * hr * 1.0, -hr * .25, -hr * .8), r: .004 }], { n: 6, c: C.back });
    }
    horns(s, k, C, hp, hr);
    if (k.crest) for (let i = 0; i < 5; i++) s.loft(bend(0, H0[1] + hr * .7, H0[2] - hr * (.1 + i * .16), .9, -.5 - i * .1, hr * (2.6 - i * .2), .7 + i * .12).map((p, j) => ({ p: [(i - 2) * .006 * j, p[1], p[2]], r: [.006, .009, .008, .013, .002][j], c: mix(C.mark, C.accent, j / 4) })), { n: 5, k: 2 });
    if (k.mark) s.ball(...hp(0, hr * .72, hr * .6), hr * .2, C.accent, { flat: 1, ry_: hr * .3, rz_: hr * .12 });
  });
  s.on('jaw', () => {
    if (k.beak) return;
    const dz = hr * .7 + sl;
    s.loft([{ p: hp(0, -hr * .5, hr * .15), rx: hr * .5, ry: hr * .22 }, { p: hp(0, -hr * .58, hr * .6 + sl * .3), rx: mixN(hr * .5, st, .6), ry: hr * .17 }, { p: hp(0, -hr * .4 - st * .5, dz), rx: st * .7, ry: st * .3 }, { p: hp(0, -hr * .4 - st * .42, dz + st * .4), rx: st * .3, ry: st * .1 }], { n: 10, k: 2, c: face });
    if (k.angular) for (const x of [1, -1]) for (const z of [.92, .6]) s.loft([{ p: hp(x * st * .72, -hr * .42 - st * .3, dz * z), r: st * .11 }, { p: hp(x * st * .8, -hr * .42 + st * .12, dz * z), r: .001 }], { n: 5, k: 1, c: '#f4ecd8' });
  });
  // Eyes
  const er = hr * (k.disc ? .27 : k.hoof ? .2 : k.angular ? .23 : .27);
  for (const [n, x] of [['L', 1], ['R', -1]]) {
    const at = k.disc ? hp(x * hr * .42, hr * .14, hr * 1.0) : hp(x * hr * (k.angular ? .86 : k.hoof ? .87 : .58), hr * (k.angular ? .3 : .26), hr * (k.angular ? .46 : k.hoof ? .42 : k.beak ? .72 : .78));
    const out = k.disc ? .25 : k.angular || k.hoof ? 1.1 : .6;
    const b = bones[index['eye' + n]], hb = [0, hy, hz];
    b.position.set(at[0] - hb[0], at[1] - hb[1], at[2] - hb[2]);
    s.on('eye' + n, () => s.at(...at, () => {
      s.ball(0, 0, 0, er * 1.1, '#15121a', { rz_: er * .5, n: 12, k: 8, flat: 1 });
      s.ball(0, 0, er * .1, er * .95, (a, b, c) => mix(C.eye, dark(C.eye, .45), clamp(b * .9 + .1)), { rz_: er * .5, n: 14, k: 8 });
      s.ball(0, 0, er * .32, er * .5, '#0b0a10', { flat: 1, ry_: k.slit || k.ears === 'cat' ? er * .76 : er * .56, ...(k.slit ? { rx: 0 } : {}), s: k.slit ? [.55, 1, 1] : 1, rz_: er * .32, n: 10, k: 6 });
      s.ball(er * .26, er * .34, er * .56, er * .16, new T.Color(1.5, 1.5, 1.5), { flat: 1, n: 6, k: 4 });
    }, { ry: x * out }));
    if (!k.disc) s.on('head', () => s.at(...at, () => s.ball(0, er * (k.angular || k.beak ? .68 : .9), -er * .08, er * 1.22, mix(hc, C.back, .5), { ry_: er * .62, rz_: er * .72, n: 12, k: 6, flat: 1 }), { ry: x * out, rz: x * (k.angular || k.beak ? -.38 : k.hoof || k.ears === 'long' ? .1 : -.04) }));
    ears(s, k, C, hp, hr, n, x, bones, index, hb, hc);
  }
  if (k.ruff) s.on('neck1', () => { // chest fur, in pointed locks
    const r = rng(9), q = k.ruff * n0, tip = C.ruff || C.belly;
    for (let i = 0; i < 17; i++) { const a = (i / 16 - .5) * 3.6, row = i % 2, p = neckAt(.12 + row * .3), y = p[1] - cos(a) * n0 * .55, x = sin(a) * n0 * .85, z = p[2] + cos(a) * n0 * .55;
      s.loft([{ p: [x * .85, y + q * .5, z - q * .2], r: q * .3, c: mix(front, tip, .6) }, { p: [x * 1.15, y - q * .3, z + cos(a) * q * .32], r: q * .3, c: tip }, { p: [x * 1.25, y - q * (1.15 + r() * .4), z + cos(a) * q * .18], r: .001, c: light(tip, .2) }], { n: 6, k: 2 }); }
  });
  if (k.mane) mane(s, k, C, neckAt, H0, hr);
  if (k.spikes) spine(s, k, C, neckAt);
  if (k.stars) { const r = rng(12); for (let i = 0; i < 46; i++) { const z = (r() - .5) * k.L * 1.3, a = (r() - .5) * 3.2, q = z > 0 ? k.R : k.P; s.on(z > k.L * .15 ? 'chest' : z < -k.L * .15 ? 'hips' : 'body', () => s.ball(sin(a) * q * .97, k.H + cos(a) * q * 1.08, z, .005 + r() * .006, new T.Color(1.3, 1.35, 1.7), { flat: 1, n: 5, k: 4 })); } }

  // Legs
  for (const l of LEGS) {
    if (!(l + 'a' in index)) continue;
    const f = l[0] === 'f', sd = l[1] === 'l' ? 1 : -1, d = f ? k.fl : k.bl, [r0, r1, pw] = k.leg;
    const x = sd * (f ? k.R * .62 : k.P * .62), y0 = k.H - (f ? k.R * .1 : 0), z0 = f ? k.L / 2 : -k.L / 2;
    const cTop = k.twoTone && f ? front : base, low = k.socks ? C.back : C.sock || (k.twoTone && f ? C.beak || '#e0a33c' : cTop);
    const Y = [y0, y0 - d.a, y0 - d.a - d.b, y0 - d.a - d.b - d.m];
    const big = f ? 1 : 1.35;
    s.loft([
      { p: [x * .5, y0 + r0 * .1, z0], r: r0 * .45 * big, b: l + 'a', c: cTop },
      { p: [x, y0 - d.a * .25, z0], rx: r0 * .9, ry: r0 * 1.2 * big, b: l + 'a', c: cTop },
      { p: [x, y0 - d.a * .75, z0], rx: r0 * .78, ry: r0 * .98, b: l + 'a', c: cTop },
      { p: [x, Y[1], z0], r: mixN(r0, r1, .68), b: l + 'b', c: cTop },
      { p: [x, y0 - d.a - d.b * .6, z0], r: r1 * 1.12, b: l + 'b', c: mix(cTop, low, .5) },
      { p: [x, Y[2], z0], r: r1, b: l + 'm', c: low },
      { p: [x, Y[3], z0], r: r1 * (k.hoof ? 1.15 : 1.1), b: l + 'p', c: low },
    ], { n: 10, k: 3, up: [0, 0, 1], dense: furry ? 3 : 7, wrap: 2 });
    s.on(l + 'p', () => {
      if (k.hoof) {
        if (k.fetlock) for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; s.loft([{ p: [x + sin(a) * r1 * .8, Y[3] + pw * 1.1, z0 + cos(a) * r1 * .8], r: r1 * .5 }, { p: [x + sin(a) * pw * 1.2, Y[3] + pw * .1, z0 + cos(a) * pw * 1.2], r: .001 }], { n: 5, k: 2, c: C.mane || C.belly }); }
        s.cyl(x, Y[3] - pw * .2, z0 + pw * .12, pw * 1.12, pw * .9, C.hoof || '#4a3d38', { r2: pw * .85, n: 10 });
      } else if (k.bird) {
        for (const a of [-.5, 0, .5, PI]) s.at(x, Y[3], z0, () => s.loft([{ p: [0, .004, 0], r: r1 * .8 }, { p: [0, 0, pw * 1.5], r: r1 * .6 }, { p: [0, -r1 * .6, pw * 2.1], r: .001 }], { n: 5, k: 2, c: C.beak || '#e0a33c' }), { ry: a });
      } else {
        const eagle = k.twoTone && f;
        s.loft([{ p: [x, Y[3] + pw * .3, z0 - pw * .75], r: pw * .42 }, { p: [x, Y[3] + pw * .32, z0], rx: pw * .92, ry: pw * .62 }, { p: [x, Y[3] + pw * .2, z0 + pw * .9], rx: pw * 1.02, ry: pw * .5 }, { p: [x, Y[3] + pw * .06, z0 + pw * 1.5], rx: pw * .7, ry: pw * .28 }], { n: 10, k: 2, c: low });
        for (const i of [-1, 0, 1]) {
          if (k.claws) s.loft([{ p: [x + i * pw * .55, Y[3] + pw * .3, z0 + pw * 1.2], r: pw * .2 }, { p: [x + i * pw * .66, Y[3] + pw * .3, z0 + pw * 1.75], r: pw * .15 }, { p: [x + i * pw * .7, Y[3] - pw * .1, z0 + pw * (eagle ? 2.5 : 2.2)], r: .001 }], { n: 5, k: 2, c: C.claw || '#2b2529' });
          else s.ball(x + i * pw * .5, Y[3] + pw * .18, z0 + pw * 1.3, pw * .38, low, { n: 7, k: 5 });
        }
      }
    });
  }
  tail(s, k, C, base);
  if (k.wings) wings(s, k, C, base);
  const mesh = new T.SkinnedMesh(s.build(true), k.glow ? getSkins().glow : k.scales ? getSkins().scales : getSkins().fur);
  mesh.add(bones[0]);
  mesh.bind(new T.Skeleton(bones));
  mesh.castShadow = true; mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  const bone = {}; bones.forEach(b => bone[b.name] = b);
  for (const b of bones) b.userData.at = b.position.clone();
  return { mesh, bone, k, kind: kindName };
}

function ears(s, k, C, hp, hr, n, x, bones, index, hb, hc) {
  if (k.ears === 'none') return;
  const E = {
    cat: { at: [.55, .52, -.05], len: .82, w: .5, tip: [.2, 1, -.05] }, tall: { at: [.52, .52, -.1], len: 1.4, w: .56, tip: [.28, 1, 0] },
    flop: { at: [.72, .62, -.15], len: 1.15, w: .42, tip: [.75, -.75, .15], flop: 1 }, long: { at: [.36, .72, -.25], len: 2.5, w: .36, tip: [.2, 1, -.35], long: 1 },
    tuft: { at: [.62, .62, .1], len: .75, w: .24, tip: [.5, 1, -.1] },
  }[k.ears];
  const f = k.hoof ? .72 : 1, at = hp(x * hr * E.at[0], hr * E.at[1], hr * E.at[2]), L = hr * E.len * f, W = hr * E.w * f;
  bones[index['ear' + n]].position.set(at[0] - hb[0], at[1] - hb[1], at[2] - hb[2]);
  const d = E.tip, end = t => [at[0] + x * d[0] * L * t, at[1] + d[1] * L * t, at[2] + d[2] * L * t];
  s.on('ear' + n, () => {
    const mid = E.flop ? [at[0] + x * W * .7, at[1] + W * .25, at[2]] : end(.45);
    s.loft([{ p: at, rx: W, ry: W * .34 }, { p: mid, rx: W * (E.long ? 1.05 : .72), ry: W * .3 }, ...(E.long ? [{ p: end(.8), rx: W * .7, ry: W * .22 }] : []), { p: end(1), r: .003, c: k.ears === 'tall' ? C.back : hc }], { n: 10, k: 3, c: hc, up: [x * .55, 0, .84], paint: (sd, al, c) => sd > .3 ? c : mix(c, C.earIn || '#c99a92', .8) });
  });
}

function horns(s, k, C, hp, hr) {
  const h = C.horn, tip = C.hornTip || dark(h, .35), kind = k.horns;
  const horn = (pts, r, o = {}) => s.loft(pts.map((p, i) => ({ p, r: i === pts.length - 1 ? .0015 : r * (1 - i / pts.length * .7), c: mix(h, tip, i / (pts.length - 1)) })), { n: 7, k: 2, ...o });
  if (kind === 'one') {
    const p0 = hp(0, hr * .75, hr * .45), L = hr * 3;
    s.loft(Array.from({ length: 12 }, (_, i) => ({ p: [p0[0], p0[1] + L * .82 * i / 11, p0[2] + L * .5 * i / 11], r: Math.max(.001, hr * .17 * (1 - i / 11) * (i % 2 ? 1.12 : .9)), c: mix(h, light(h, .6), i / 11) })), { n: 8, k: 2 });
    return;
  }
  for (const x of [1, -1]) {
    const at = (a, b, c) => hp(x * hr * a, hr * b, hr * c);
    if (kind === 'back') { horn(bend(...at(.5, .6, -.3), .5, -1, hr * 2.4, -.55, 5, x * .16), hr * .2); horn(bend(...at(.78, .25, -.5), .1, -1, hr * 1.1, -.4, 4, x * .3), hr * .13); }
    if (kind === 'crown') for (const [a, l, q] of [[.18, 1.9, 0], [.45, 1.6, .22], [.7, 1.2, .45], [.85, .8, .7]]) horn(bend(...at(a, .8 - a * .4, -.35), 1, -.75, hr * l, -.1, 2, x * q), hr * .13);
    if (kind === 'long') { horn(bend(...at(.45, .6, -.3), .15, -1, hr * 3.3, .45, 6, x * .1), hr * .17); horn(bend(...at(.8, .1, -.3), -.1, -1, hr * 1.4, .3, 3, x * .25), hr * .1); }
    if (kind === 'ram') { const c0 = at(.62, .55, -.35), pts = []; for (let i = 0; i <= 12; i++) { const a = -.6 + i / 12 * 5.2, r = hr * (.85 - i * .035); pts.push([c0[0] + x * hr * (.1 + i * .055), c0[1] - hr * .35 + cos(a) * r, c0[2] - hr * .3 - sin(a) * r]); } horn(pts, hr * .27); }
    if (kind === 'fin') { const a = at(.6, .45, -.1); for (const [b, l] of [[1, 1.7], [.35, 1.9], [-.4, 1.4]]) horn(bend(...a, b, -1, hr * l, -.1, 3, x * .3), hr * .06); const w = hr * 1.75, P = (b, l) => { const n = Math.hypot(b, 1); return [a[0] + x * .3 * w * l, a[1] + b / n * w * l, a[2] - w * l / n, 'head', C.accent]; }; s.sheet([[...a, 'head', C.back], P(1, .9), P(.7, .72), P(.35, 1), P(0, .74), P(-.4, .75)], [[0, 1, 2, 3, 4, 5]]); }
    if (kind === 'branch' || kind === 'antler') {
      const g = kind === 'antler' ? 1.15 : 1, main = bend(...at(.4, .72, -.3), 1, -.55, hr * 2.2 * g, .55, 5, x * .32);
      horn(main, hr * .13);
      horn(bend(...main[2], 1, .5, hr * .8 * g, .2, 3, x * .4), hr * .08); horn(bend(...main[3], .9, -.9, hr * .75 * g, .3, 3, x * .35), hr * .075);
      if (kind === 'branch') for (const p of [main[5], main[4], main[3]]) for (const a of [0, 2, 4]) s.at(...p, () => s.sheet([[0, 0, 0, 'head', C.accent], [hr * .22, 0, hr * .3, 'head', C.accent], [0, 0, hr * .75, 'head', light(C.accent, .2)], [-hr * .22, 0, hr * .3, 'head', C.accent]], [[0, 1, 2, 3]]), { ry: a, rx: -.5 });
    }
  }
}

function spine(s, k, C, neckAt) {
  const put = (bone, p, size, i) => s.on(bone, () => {
    const c = k.spikes === 2 ? C.accent : k.spikes === 3 ? C.accent : C.horn;
    s.sheet([[0, p[1] - size * .3, p[2] + size * .75, bone, C.back], [0, p[1] + size * (k.spikes === 3 ? 1.15 : 1), p[2] - size * .55, bone, c], [0, p[1] - size * .3, p[2] - size * .7, bone, C.back], [size * .12, p[1], p[2], bone, dark(c, .2)], [-size * .12, p[1], p[2], bone, dark(c, .2)]], [[0, 3, 1], [3, 2, 1], [0, 1, 4], [4, 1, 2]]);
  });
  const [, , n0, n1] = k.neck;
  for (let i = 0; i < 5; i++) { const p = neckAt(.12 + i * .19); put(i < 2 ? 'neck1' : 'neck2', [0, p[1] + cos(k.neck[1]) * mixN(n0, n1, i / 5) * .95, p[2] - sin(k.neck[1]) * mixN(n0, n1, i / 5) * .95], k.R * .42, i); }
  for (let i = 0; i < 6; i++) { const t = i / 5, z = k.L * (.5 - t * 1.05); put(t < .35 ? 'chest' : t < .65 ? 'body' : 'hips', [0, k.H + mixN(k.R, k.P, t) * 1.02, z], k.R * (.5 - Math.abs(t - .3) * .12), i); }
}

function mane(s, k, C, neckAt, H0, hr) {
  const r = rng(4), m = C.mane || C.back, m2 = C.mane2 || light(m, .25), n0 = k.neck[2];
  for (let i = 0; i < 22; i++) {
    const t = i / 21, p = t > .92 ? [0, H0[1] + hr * .85, H0[2] + hr * .1] : neckAt(.05 + t * 1.0), side = i % 3 === 0 ? -1 : 1, b = t > .8 ? 'head' : t > .42 ? 'neck2' : 'neck1';
    const w = n0 * (1 - t * .35), up = t > .92 ? 0 : w * .75, l = .2 + r() * .1, c = mix(m, m2, r());
    s.on(b, () => s.loft([
      { p: [0, p[1] + up * .75, p[2] - up * .8], r: .028 }, { p: [side * w * .75, p[1] + up * .5, p[2] - up * .55], rx: .04, ry: .02 },
      { p: [side * w * 1.18, p[1] - l * .5, p[2] - up * .3 - .02], rx: .038, ry: .014 }, { p: [side * w * 1.1, p[1] - l * 1.15, p[2] - up * .2 + (r() - .5) * .06], r: .002 }], { n: 7, k: 3, c }));
  }
  s.on('head', () => { for (const x of [-.3, .1, .4]) s.loft([{ p: [0, H0[1] + hr * .9, H0[2] - hr * .1], r: .025 }, { p: [x * hr * .8, H0[1] + hr * .85, H0[2] + hr * .55], rx: .026, ry: .014 }, { p: [x * hr * 1.4, H0[1] + hr * .3, H0[2] + hr * 1.0], r: .002 }], { n: 6, k: 3, c: mix(m, m2, .5 + x) }); });
}

function tail(s, k, C, base) {
  const [len, r, a, type] = k.tail, seg = len / 5, y0 = k.H + k.P * .35, z0 = -k.L / 2 - k.P * .7;
  const many = k.tails || 1;
  for (let q = 0; q < many; q++) {
    const spread = many > 1 ? (q - (many - 1) / 2) * .42 : 0, lift = many > 1 ? -Math.abs(spread) * .35 : 0;
    const at = i => { const d = i * seg; return [sin(spread) * d * .9, y0 + sin(a + lift) * d, z0 - cos(a + lift) * d * cos(spread)]; };
    const prof = { thin: [1, .95, .9, .9, .85, .6], plume: [.8, 1.5, 1.9, 1.8, 1.2, .05], brush: [.45, .85, 1.1, 1.15, .85, .03], puff: [.6, 1, 1.1, 1, .7, .1], hair: [.8, .9, 1, 1, .7, .05], tuft: [1.2, .8, .7, .65, .6, .4], fan: [1, 1, .9, .7, .5, .2], flame: [1, .7, .5, .4, .3, .1] }[type] || [1, .78, .58, .4, .26, .12];
    if (type === 'hair') { const rr = rng(6); for (let i = 0; i < 12; i++) { const x = (rr() - .5) * .1, c = mix(C.mane || C.back, C.mane2 || C.belly, rr()), l = .8 + rr() * .3; s.loft([0, 1, 2, 3, 4, 5].map(j => { const p = at(j * l); return { p: [x * (1 + j * .5), p[1] + (rr() - .5) * .02, p[2] - sin(j / 5 * PI) * .09 + (rr() - .5) * .03], rx: r * .6 * [.8, 1, 1, .9, .6, .03][j], ry: r * .4 * [.8, 1, 1, .9, .6, .03][j], b: 't' + Math.min(j, 4) }; }), { n: 6, k: 2, c, up: [0, 0, 1] }); } continue; }
    if (type === 'flame' || type === 'fan') {
      const n = type === 'fan' ? 7 : 9;
      for (let i = 0; i < n; i++) { const t = (i / (n - 1) - .5) * (type === 'fan' ? .7 : .75), l = type === 'fan' ? 1 : 1 - Math.abs(t) * .7;
        const P = j => { const p = at(j * l); return [sin(t) * j * seg, p[1] - j * j * .002 * (type === 'fan' ? 0 : 1), p[2]]; }, w = r * (type === 'fan' ? .55 : .5);
        const cs = type === 'fan' ? [base, base, C.back, C.belly] : [C.base, C.mark, C.accent, '#ffe9a0'];
        s.loft([0, 1.6, 3.4, 4.4, 5].map((j, q2) => ({ p: P(j), rx: w * [.5, .8, type === 'fan' ? 1.2 : 1, type === 'fan' ? 1.1 : 2, .05][q2], ry: .006, c: cs[Math.min(3, q2)], b: 't' + Math.min(4, Math.floor(j)) })), { n: 6, k: 2 });
        if (type === 'flame' && i % 2 === 0) { const p = P(4.35); s.on('t4', () => s.ball(p[0], p[1] + .008, p[2], w * 1.05, C.eyeSpot || '#fff2c0', { flat: 1, ry_: .008, n: 8, k: 4 })); }
      }
      continue;
    }
    s.loft(prof.map((f, i) => ({ p: at(i), r: r * f, b: 't' + Math.min(i, 4), c: (type === 'brush' && i > 3) || (type === 'plume' && i > 4) ? C.tip || C.belly : base })), { n: 10, k: 3, dense: k.scales ? 6 : 3, wrap: 3, paint: (side, al, c) => k.scales ? mix(mix(c, C.back, clamp(1 - side * 4) * .85), C.belly, smooth(clamp((side - .66) / .2)) * (1 - al * .6)) : C.pattern === 'tabby' ? mix(c, C.mark || C.back, clamp(sin(al * 26) * 2) * .7) : c });
    const e = at(5), z = e[2], y = e[1], b = 't4', R = r;
    if (type === 'tuft') s.on(b, () => { for (let i = 0; i < 6; i++) { const t = i * 1.05; s.loft([{ p: [0, y, z + .06], r: R * .7 }, { p: [sin(t) * .035, y + cos(t) * .035, z - .04], r: R * .9 }, { p: [sin(t) * .02, y + cos(t) * .02, z - .16], r: .001 }], { n: 6, k: 2, c: C.mark || C.back }); } });
    const flat = (pts, c1, c2) => s.sheet(pts.map((p, i) => [p[0], y + (p[2] || 0), z + p[1], b, i ? c1 : c2]), [pts.map((_, i) => i)]);
    if (type === 'spade') { flat([[0, .05], [.11, -.06], [.05, -.1], [0, -.24], [-.05, -.1], [-.11, -.06]], C.accent, C.back); }
    if (type === 'leaf') { for (const q3 of [-.55, 0, .55]) s.at(0, 0, z, () => s.sheet([[0, y, .04, b, C.back], [.06, y, -.07, b, C.accent], [0, y + .01, -.22, b, light(C.accent, .25)], [-.06, y, -.07, b, C.accent]], [[0, 1, 2, 3]]), { ry: q3 }); }
    if (type === 'fork') for (const x of [1, -1]) s.on(b, () => s.loft([{ p: [0, y, z + .05], r: R * .2 }, { p: [x * .06, y, z - .06], r: R * .18 }, { p: [x * .04, y, z - .22], r: .001 }], { n: 6, k: 3, c: C.accent }));
    if (type === 'fin') { flat([[0, .22], [.14, -.03], [.15, -.2], [.05, -.13], [0, -.17], [-.05, -.13], [-.15, -.2], [-.14, -.03]], C.accent, C.back); }
    if (type === 'ice') for (let i = 0; i < 7; i++) { const t = i / 7 * PI * 2; s.on(b, () => s.loft([{ p: [0, y, z + .09], r: R * .2 }, { p: [sin(t) * .05, y + cos(t) * .05, z - .02 - (i % 2) * .05], r: .012 }, { p: [sin(t) * .08, y + cos(t) * .08, z - .1 - (i % 3) * .04], r: .001 }], { n: 5, k: 1, c: C.accent })); }
  }
}

function wings(s, k, C, base) {
  const w = k.span || SPAN, y = k.H + k.R * .62, z = k.L / 2 - k.R * .1;
  for (const x of [1, -1]) {
    const n = x > 0 ? 'L' : 'R', X = d => x * (k.R * .55 + d), W1 = 'w1' + n, W2 = 'w2' + n, F = i => `f${i}${n}`;
    const wr = w * .62, el = w * .3; // where the wrist and the elbow are
    if (k.wings === 'bat') {
      const arm = C.back, th = k.R * .2;
      s.loft([{ p: [X(-.03), y, z], r: th, b: W1 }, { p: [X(el * .5), y, z], r: th * .7, b: W1 }, { p: [X(el), y, z], r: th * .6, b: W2 }, { p: [X((el + wr) / 2), y, z], r: th * .45, b: W2 }, { p: [X(wr), y, z], r: th * .5, b: W2 }], { n: 7, k: 2, c: arm });
      s.on(W2, () => s.loft([{ p: [X(wr), y, z], r: th * .35 }, { p: [X(wr + .02), y + .01, z + .1], r: .001 }], { n: 5, k: 2, c: C.horn }));
      const tips = [[wr + w * .52, .08], [wr + w * .36, -w * .42], [wr + w * .06, -w * .56]];
      tips.forEach((t, i) => s.loft([{ p: [X(wr), y, z], r: th * .4, b: F(i) }, { p: [X(mixN(wr, t[0], .5)), y + .015, z + t[1] * .42 + (i ? 0 : .05)], r: th * .24, b: F(i) }, { p: [X(t[0]), y, z + t[1]], r: .002, b: F(i) }], { n: 5, k: 3, c: arm }));
      const m = C.accent, m2 = C.accent2 || mix(m, C.back, .5);
      // Corners of the skin between the fingers. Its edge curves in between them.
      const P = [[X(0), y, z, W1, m2], [X(el), y, z, W2, m2], [X(wr), y, z, W2, m2], ...tips.map((t, i) => [X(t[0]), y, z + t[1], F(i), m]),
        [X(mixN(tips[0][0], tips[1][0], .5) - w * .09), y - .02, z + mixN(tips[0][1], tips[1][1], .5) + w * .05, F(1), m], [X(mixN(tips[1][0], tips[2][0], .5) - w * .02), y - .02, z + mixN(tips[1][1], tips[2][1], .5) + w * .1, F(2), m],
        [X(el * .9), y - .03, z - w * .36, W2, m], [X(0), y - .05, z - k.L * .75, 'chest', m2], [X(mixN(wr, tips[1][0], .5)), y + .012, z + tips[1][1] * .42, F(1), m2], [X(mixN(wr, tips[2][0], .5)), y + .012, z + tips[2][1] * .42, F(2), m2]];
      const faces = [[2, 3, 6], [2, 6, 10], [10, 6, 4], [2, 10, 7], [10, 4, 7], [2, 7, 11], [11, 7, 5], [2, 11, 8], [11, 5, 8], [1, 2, 8], [0, 1, 8], [0, 8, 9]];
      s.sheet(P, x > 0 ? faces : faces.map(f => f.slice().reverse()));
    } else {
      const c1 = C.wing || base, c2 = C.wingTip || C.back, c3 = C.wing2 || light(c1, .2), th = k.R * .24;
      s.loft([{ p: [X(-.02), y, z], r: th, b: W1 }, { p: [X(el), y, z], r: th * .85, b: W2 }, { p: [X(wr), y, z], r: th * .5, b: W2 }, { p: [X(wr + w * .07), y, z - .01], r: .003, b: F(0) }], { n: 8, k: 3, c: c1 });
      const feather = (bone, px, pz, ang, len, wd, c, tip, dy) => s.at(X(px), y + dy, z + pz, () => {
        const f = x * ang, P = (a, b) => [x * 0 + sin(f) * b + cos(f) * a, 0, -cos(f) * b + sin(f) * a];
        const pts = [P(-wd * .4, 0), P(wd * .4, 0), P(wd * .62, len * .5), P(wd * .42, len * .9), P(0, len), P(-wd * .5, len * .88), P(-wd * .55, len * .5)];
        s.sheet(pts.map((p, i) => [p[0], p[1], p[2], bone, i > 2 && i < 6 ? tip : c]), [[0, 1, 2, 3, 4, 5, 6]]);
      });
      const W = w * .095;
      for (let i = 0; i < 9; i++) { const t = i / 8; feather(F(Math.min(2, Math.floor(i / 3))), wr + w * .015 * (1 - t), -.01, 1.35 - t * 1.05, w * (.46 - t * .1), W, mix(c1, c2, .35), c2, -.004 * i); }
      for (let i = 0; i < 6; i++) feather(W2, mixN(wr, el, i / 5), 0, .22 - i * .05, w * (.36 - i * .012), W * 1.05, c1, mix(c1, c2, .8), -.03 - .003 * i);
      for (let i = 0; i < 5; i++) feather(W1, mixN(el, .02, i / 4), 0, -.05, w * (.3 - i * .02), W * 1.05, c1, mix(c1, c2, .6), -.045);
      for (let i = 0; i < 9; i++) { const t = i / 8; feather(t < .5 ? W1 : W2, mixN(.03, wr + .02, t), .004, .12 + t * .5, w * .19, W * .95, c3, mix(c3, c1, .5), .012); }
      for (let i = 0; i < 4; i++) feather(F(0), wr + w * .02, 0, 1.2 - i * .3, w * .2, W * .8, c3, c1, .012);
    }
  }
}

// ---------- Poses ----------
// Every pose fills in these numbers, and the body slides from its present ones to the wanted ones.
const REST = { y: 0, z: 0, pitch: 0, roll: 0, bendY: 0, hipP: 0, np: 0, ny: 0, hp: 0, hy: 0, hr: 0, jaw: 0, tp: 0, ty: 0, tc: 0, tcp: 0, wo: 0, wf: 0, ear: 0, eye: 1, yaw: 0, lift: 0,
  flz: 0, fly: 0, frz: 0, fry: 0, blz: 0, bly: 0, brz: 0, bry: 0, fph: .12, bph: .42 };
const NUMS = Object.keys(REST);
export function beastPose(k, name, t, o = {}) {
  const p = { ...REST }, H = k.H, L = k.L, b = k.bird, br = sin(t * 1.9);
  p.y = br * H * .006; p.ty = sin(t * 1.1) * .16; p.hy = sin(t * .37) * .28 + sin(t * .9) * .06; p.np = sin(t * .6) * .03; p.hr = sin(t * .23) * .06;
  if (b) p.pitch = k.crest ? -.35 : -.95;
  const ph0 = o.ph ?? t * (o.rate || 1.5), ph1 = o.ph ?? t * (o.rate || 2.4);
  const step = (rate, reach, lift, gait) => {
    const ph = o.ph ?? t * rate; reach *= o.reach || 1;
    for (const [l, off] of gait) { const q = ((ph + off) % 1 + 1) % 1, st = .6; const z = q < st ? .5 - q / st : -.5 + (q - st) / (1 - st); p[l + 'z'] += z * reach; p[l + 'y'] += q < st ? 0 : sin((q - st) / (1 - st) * PI) * lift; }
  };
  const lie = () => { p.y = -(H - k.R * 1.02); p.flz = L * .42 + H * .1; p.frz = L * .38 + H * .1; p.blz = H * .42; p.brz = H * .38; p.bph = 1.35; p.fph = 1.2; p.tp = -.05; if (b) { p.pitch = -.4; p.y = -H * .72; p.blz = 0; p.brz = 0; p.bph = .4; } };
  const sit = () => {
    if (b) { p.y = -H * .35; return; }
    const pi = k.hoof ? -.5 : -.62; p.pitch = pi; p.y = -(H - k.P * .98) + L / 2 * sin(-pi); p.z = -.02; p.blz = L * .28 + H * .12; p.brz = p.blz; p.bph = 1.3; p.flz = -L * .1; p.frz = -L * .1; p.np = -.2 - pi * .55; p.hp = -pi * .5; p.tp = .04; p.ty = .5; p.tc = .3;
  };
  switch (name) {
    case 'walk': step(o.rate || 1.5, H * .52, H * .15, b ? [['bl', 0], ['br', .5]] : [['bl', 0], ['fl', .22], ['br', .5], ['fr', .72]]); p.y += Math.abs(sin(ph0 * PI * 2)) * H * .02; p.bendY = sin(ph0 * PI * 2) * .06; p.ty = sin(t * 5) * .2; p.hy = 0; p.np = sin(ph0 * PI * 4) * .03; break;
    case 'run': step(o.rate || 2.4, H * .95, H * .3, b ? [['bl', 0], ['br', .5]] : [['bl', 0], ['br', .12], ['fl', .5], ['fr', .62]]); p.y += (sin(ph1 * PI * 2) * .5 + .5) * H * .13; p.pitch += sin(ph1 * PI * 2 + .8) * .12; p.hy = 0; p.np += .18; p.hp = -.12; p.tp = .25; p.ear = -.5; break;
    case 'sit': sit(); if (o.hy !== undefined) p.hy += o.hy; break;
    case 'beg': sit(); p.fly = H * .3 + sin(t * 7) * H * .08; p.flz += H * .3; p.hp -= .25; p.hr = .2; p.ty = sin(t * 9) * .4; break;
    case 'lie': lie(); p.hy = sin(t * .4) * .4; break;
    case 'sleep': lie(); p.eye = .08; p.bendY = .5; p.np = b ? .5 : .85; p.ny = .55; p.hp = b ? .3 : .35; p.hy = .5; p.ty = -.75; p.tc = -.42; p.y += sin(t * 1.3) * H * .014; p.ear = -.25; p.tp = -.04; if (b) p.y = -H * .8; break;
    case 'eat': p.np = b ? .5 : 1.15 + (k.neck[0] > .3 ? .2 : 0); p.hp = .15 + sin(t * 7) * .1; p.jaw = Math.max(0, sin(t * 7)) * .3; p.pitch += b ? .7 : .16; p.y = -H * .1; p.hy = 0; p.ny = 0; p.flz = H * .06; p.frz = -H * .04; break;
    case 'sniff': p.np = .85; p.hp = .1 + sin(t * 9) * .05; p.pitch += .1; p.y = -H * .06; p.hy = sin(t * 1.4) * .4; p.ty = sin(t * 6) * .3; break;
    case 'play': { const q = (t * .9) % 1, up = Math.max(0, sin(q * PI * 2)); p.y = up * H * .5 - (1 - up) * H * .13; p.lift = up * H * .4; for (const l of LEGS) p[l + 'y'] = up * H * .42; p.pitch += .22 - up * .5; p.flz = H * .3; p.frz = H * .3; p.tp = .5; p.ty = sin(t * 13) * .5; p.jaw = .22; p.hy = 0; p.hr = sin(t * 3) * .25; if (k.wings) { p.wo = up * .7; p.wf = sin(t * 16) * .4; } break; }
    case 'bow': p.pitch += .42; p.y = -H * .18; p.flz = H * .55; p.frz = H * .5; p.np = -.25; p.hp = -.3; p.tp = .75; p.ty = sin(t * 14) * .5; p.jaw = .2; break;
    case 'groom': sit(); p.fly = H * .6; p.flz += H * .22; p.np += .3; p.hp += .55 + sin(t * 5) * .18; p.hy = .2; p.eye = .35; break;
    case 'purr': sit(); p.eye = .16; p.hp -= .3; p.hr = sin(t * 2) * .22; p.hy = 0; p.ty = sin(t * 3) * .3; p.ear = -.2; break; // being petted
    case 'belly': lie(); p.roll = PI + sin(t * 4) * .16; p.y += k.R * .25; for (const l of LEGS) { p[l + 'y'] = 0; p[l + 'z'] = sin(t * 6 + LEGS.indexOf(l)) * H * .12; } p.np = -.4; p.hp = -.2; p.hy = 0; p.jaw = .15; p.eye = .2; p.ty = sin(t * 8) * .5; p.fph = p.bph = .3; break;
    case 'howl': sit(); p.np = -.75; p.hp = -.65 + sin(t * 3) * .05; p.jaw = .35 + sin(t * 7) * .06; p.eye = .1; p.hy = 0; p.ear = -.5; break;
    case 'crawl': step(1.7, H * .4, H * .08, b ? [['bl', 0], ['br', .5]] : [['bl', 0], ['fl', .22], ['br', .5], ['fr', .72]]); p.y = -H * .42; p.bendY = sin(t * 9) * .12; p.np = .55; p.hp = -.1; p.hy = 0; p.tp = -.25; p.ear = -.6; break;
    case 'leap': p.flz = H * .5; p.frz = H * .42; p.fly = p.fry = H * .55; p.blz = -H * .55; p.brz = -H * .48; p.bly = p.bry = H * .35; p.pitch = o.pitch || 0; p.np = .1; p.hy = 0; p.tp = .25; p.ear = -.5; p.wo = k.wings ? .5 : 0; p.wf = .3; break;
    case 'bounce': { const q = sin(t * 9); for (const l of LEGS) { p[l + 'y'] = H * (.28 + q * .06); p[l + 'z'] = (l[0] === 'f' ? 1 : -1) * H * (.2 + q * .1); } p.lift = 0; p.jaw = .3; p.np = -.15; p.hy = 0; p.hr = sin(t * 5) * .2; p.tp = .5; p.ty = sin(t * 11) * .4; p.ear = .35; p.wo = k.wings ? .8 : 0; p.wf = q * .5; break; }
    case 'flip': for (const l of LEGS) p[l + 'y'] = H * .4; p.roll = (t * 1.15 % 1) * PI * 2; p.np = .3; p.hy = 0; p.tp = .4; p.jaw = .3; break;
    case 'tug': p.pitch = .2; p.y = -H * .16; p.z = -Math.abs(sin(t * 4)) * H * .1; p.flz = H * .5; p.frz = H * .4; p.blz = H * .1; p.brz = H * .02; p.np = -.1 + sin(t * 4) * .12; p.hr = sin(t * 11) * .22; p.jaw = .28; p.hy = sin(t * 7) * .12; p.ear = -.8; p.eye = .55; p.tp = .5; p.ty = sin(t * 12) * .35; break;
    case 'tap': { const q = sin(t * 5); if (b) { p.pitch = -.7; p.np = .3 + Math.max(0, q) * .5; break; } p.pitch = -.1; p.fly = Math.max(0, q) * H * .65; p.flz = Math.max(0, q) * H * .55; p.fry = Math.max(0, -q) * H * .65; p.frz = Math.max(0, -q) * H * .55; p.np = -.05; p.hr = q * .16; p.hy = q * .22; p.ear = .25; p.tp = .4; break; }
    case 'climb': step(2, H * .45, H * .25, b ? [['bl', 0], ['br', .5]] : [['bl', 0], ['fl', .5], ['br', .5], ['fr', 0]]); p.pitch = -.55; p.np = .1; p.hy = 0; p.tp = -.4; p.ear = -.3; break;
    case 'soak': lie(); p.y -= H * .06; p.np = b ? 0 : -.1; p.hp = -.1; p.eye = .12; p.hy = sin(t * .3) * .3; p.y += sin(t * 1.4) * H * .02; p.ear = -.15; break;
    case 'bask': lie(); p.np = .7; p.hp = .1; p.eye = .1; p.hy = .15 + sin(t * .3) * .1; p.wo = k.wings ? .95 : 0; p.wf = -.18 + sin(t * .8) * .03; p.tc = .1; break;
    case 'crouch': p.y = -H * .34; p.flz = H * .3; p.frz = H * .24; p.pitch = .08; p.np = .5; p.hp = -.35; p.hy = 0; p.ear = .3; p.tp = .05; p.ty = sin(t * 8) * .6; p.bendY = sin(t * 13) * .1; break;
    case 'nuzzle': p.np = .1; p.hp = .1; p.hr = sin(t * 2.6) * .4; p.hy = .15; p.eye = .2; p.ty = sin(t * 7) * .35; p.y = -H * .03; break;
    case 'roll': { lie(); const q = o.t ?? (t * .5 % 1); p.roll = q * PI * 2; p.y += Math.abs(sin(q * PI)) * k.R * .5; p.jaw = .15; p.hy = 0; for (const l of LEGS) p[l + 'y'] = H * .15; break; }
    case 'spin': p.yaw = (t * 1.1 % 1) * PI * 2; step(3, H * .4, H * .2, b ? [['bl', 0], ['br', .5]] : [['bl', 0], ['fl', .5], ['br', .5], ['fr', 0]]); p.ty = .7; p.hy = .5; break;
    case 'dig': p.pitch += .3; p.y = -H * .12; step(4, H * .5, H * .25, [['fl', 0], ['fr', .5]]); p.np = .7; p.ty = sin(t * 9) * .3; p.tp = .5; break;
    case 'shake': p.roll = sin(t * 26) * .14; p.hr = sin(t * 26 + 1) * .3; p.ear = sin(t * 26) * .5; p.ty = sin(t * 20) * .5; p.wo = k.wings ? .25 : 0; p.eye = .3; p.hy = 0; break;
    case 'stretch': p.pitch += .3; p.y = -H * .12; p.flz = H * .6; p.frz = H * .6; p.np = -.5; p.hp = -.2; p.jaw = clamp(sin(t * 1.2)) * .8; p.eye = .15; p.tp = .6; p.wo = k.wings ? .8 : 0; break;
    case 'call': p.np = -.35; p.hp = -.45 + sin(t * 6) * .05; p.jaw = .5 + sin(t * 9) * .15; p.eye = .5; p.hy = 0; p.wo = k.wings ? .35 : 0; p.wf = .4; break;
    case 'breathe': p.np = .15; p.hp = .05; p.jaw = .75; p.hy = sin(t * 2) * .2; p.wo = .6; p.wf = .4 + sin(t * 4) * .1; p.flz = H * .15; p.frz = -H * .1; break;
    case 'hiss': p.y = H * .06; p.np = .3; p.hp = -.1; p.jaw = .55; p.ear = -.9; p.tp = .7; p.roll = sin(t * 8) * .03; p.hy = 0; p.wo = k.wings ? .7 : 0; p.wf = .5; break;
    case 'scratch': p.pitch = -.75; p.y = H * .22; p.z = L * .1; p.fly = H * 1.0 + sin(t * 8) * H * .12; p.fry = H * 1.0 - sin(t * 8) * H * .12; p.flz = H * .55; p.frz = H * .55; p.blz = L * .12; p.brz = L * .12; p.np = -.05; p.tp = .4; p.eye = .4; break;
    case 'swim': p.y = -H * .55 + sin(t * 2) * H * .03; step(1.4, H * .6, H * .15, [['bl', 0], ['fl', .5], ['br', .5], ['fr', 0]].filter(g => !b || g[0][0] === 'b')); p.np = -.2; p.ty = sin(t * 3) * .5; break;
    case 'shy': p.y = -H * .3; p.np = .35; p.hp = -.1; p.ear = -.8; p.tp = -.5; p.tc = .3; p.hy = sin(t * .8) * .5; p.eye = .8; break;
    case 'sad': p.np = .7; p.hp = .25; p.ear = -.7; p.tp = -.4; p.ty = 0; p.eye = .55; p.y = -H * .05; p.hy = sin(t * .5) * .15; break;
    case 'show': p.np = -.25; p.hp = 0; p.hy = 0; p.fly = H * .3; p.flz = H * .3; p.wo = k.wings ? 1 : 0; p.wf = .45; p.tp = .4; p.pitch -= .1; break;
    case 'fly': case 'hover': {
      const f = o.flap ?? 1, rate = b ? 9 : k.span < .7 ? 11 : 5.2, q = t * rate;
      p.lift = .0; p.y = -sin(q) * H * .07 * f; p.pitch = name === 'hover' ? -.35 : o.pitch || 0; p.wo = 1; p.wf = name === 'hover' ? sin(q) * .75 + .1 : (sin(q) * .62 * f + .12 + (1 - f) * .1);
      for (const l of LEGS) { p[l + 'y'] = H * (l[0] === 'f' ? .5 : .3); p[l + 'z'] = l[0] === 'f' ? -H * .1 : -H * .55; } p.fph = 1.2; p.bph = -.9;
      p.np = .5; p.hp = -.3; p.hy = 0; p.tp = -.05 + sin(q - 1) * .06; p.ty = sin(t * 1.7) * .15; if (b) p.pitch = -.1; break;
    }
  }
  if (name === 'idle' || (name === 'sit' && o.hy === undefined)) { // small things animals do while they wait
    const at = t + 30, u = at / 5.5 % 1, w = smooth(clamp(Math.min(u, 1 - u) * 6)), to = q => { for (const n in q) p[n] += (q[n] - p[n]) * w; }, idle = name === 'idle';
    switch (Math.floor(at / 5.5) * 5 % 9) {
      case 0: to({ hr: .42, ear: .35 }); break;
      case 1: if (idle && !b) to({ np: .85 + (k.neck[0] > .3 ? .2 : 0), hp: .1 + sin(t * 9) * .06, hy: sin(t * 1.6) * .35 }); break;
      case 2: if (idle && !b) to({ fly: H * .32, flz: H * .26, np: .2, hp: .15, hy: .2 }); break;
      case 3: to({ hr: sin(t * 24) * .3, ear: sin(t * 25) * .6, eye: .3, roll: idle ? sin(t * 24) * .06 : 0 }); break;
      case 4: to({ np: -.25, hp: -.12, hy: sin(t * .8) * 1, ear: .2 }); break;
      case 5: to(k.wings ? { wo: .95, wf: .25 + sin(t * 5) * .2, np: -.15, jaw: .25 } : { jaw: .75, eye: .15, np: -.2, hp: -.2 }); break;
      case 6: to({ hy: 1.15, ny: .7, bendY: idle ? .35 : 0, ty: -.9 }); break;
      case 7: to({ ny: .8, np: .35, hy: .8, hp: .3 + sin(t * 6) * .12, eye: .3 }); break;
    }
  }
  if (o.look !== undefined && ['idle', 'sit', 'lie', 'walk'].includes(name)) { p.hy = o.look * .8; p.ny = o.look * .3; p.hp -= (o.up || 0) * .8; }
  if (o.mood < 34 && ['idle', 'walk', 'sit'].includes(name)) { p.np += .3; p.hp += .1; p.ear -= .55; p.tp -= .35; p.ty *= .3; } else if (o.mood > 78 && ['idle', 'walk', 'sit'].includes(name)) { p.ty *= 1.7; p.tp += .15; p.ear += .12; }
  if (o.bank) p.roll -= o.bank;
  return p;
}

const Q = new T.Quaternion(), E = new T.Euler();
export class Beast {
  constructor(kind, coat) {
    Object.assign(this, buildBeast(kind, coat));
    this.p = { ...REST }; this.stage = 2; this.blinkAt = 2;
    this.grow(1);
  }
  // 0 is newly hatched, 1 is grown
  grow(g) {
    this.age = g;
    const big = BEASTS[this.kind].size || 1, sml = BEASTS[this.kind].baby || .45;
    this.scale = big * mixN(sml, 1, g);
    this.mesh.scale.setScalar(this.scale);
    this.headBig = 1 + (1 - g) * .42;
  }
  update(dt, t, name, o = {}) {
    const k = this.k, want = beastPose(k, name, t, o), p = this.p, f = 1 - Math.exp(-dt * (o.snap ? 60 : 9)), B = this.bone;
    const fast = name === 'walk' || name === 'run' || name === 'fly' || name === 'hover' || name === 'shake' ? 1 - Math.exp(-dt * 26) : f;
    for (const n of NUMS) {
      if (n === 'yaw' || n === 'roll') { let d = want[n] - p[n]; d -= Math.round(d / (PI * 2)) * PI * 2; p[n] += d * fast; } else p[n] += (want[n] - p[n]) * fast;
    }
    this.blinkAt -= dt; if (this.blinkAt < 0) this.blinkAt = 2 + Math.random() * 4;
    const eye = this.blinkAt < .13 ? .08 : p.eye;
    B.body.position.set(0, k.H + p.y + p.lift, p.z); B.body.rotation.set(p.pitch, p.yaw, p.roll, 'YXZ');
    B.hips.rotation.set(0, p.bendY, 0); B.chest.rotation.set(0, -p.bendY, 0);
    const nk = k.bird ? -p.pitch * .75 : 0;
    B.neck1.rotation.set(p.np * .55 + nk * .5, p.ny * .5, 0); B.neck2.rotation.set(p.np * .45 + nk * .5, p.ny * .5, 0);
    B.head.rotation.set(p.hp - p.np * .55 + (k.hoof ? .42 : k.angular ? .16 : 0), p.hy, p.hr, 'YXZ'); B.head.scale.setScalar(this.headBig);
    B.jaw.rotation.x = p.jaw;
    for (const n of ['L', 'R']) { B['eye' + n].scale.set(1, Math.max(.07, eye), 1); B['ear' + n].rotation.set(p.ear * .9, 0, (n === 'L' ? -1 : 1) * p.ear * -.35 + sin(t * 1.7 + (n === 'L' ? 0 : 2)) * .04); }
    for (let i = 0; i < 5; i++) B['t' + i].rotation.set(i ? p.tcp + sin(t * 1.3 - i * .7) * .03 : p.tp - p.pitch * (k.bird ? .3 : .9), (i ? p.tc + p.ty * .35 : p.ty) + sin(t * 1.5 - i * .8) * .05, 0);
    for (const l of LEGS) if (B[l + 'a']) this.leg(l, p);
    if (k.wings) this.wing(p, t);
  }
  leg(l, p) {
    const k = this.k, B = this.bone, f = l[0] === 'f', d = f ? k.fl : k.bl, pit = p.pitch;
    const zh = f ? k.L / 2 : -k.L / 2, yh = f ? -k.R * .1 : 0;
    // The top of the leg, and where the paw should be, both from the side
    const by = k.H + p.y + p.lift, hy = by + yh * cos(pit) - zh * sin(pit), hz = p.z + zh * cos(pit) + yh * sin(pit);
    const paw = k.leg[2] * (k.hoof ? .2 : k.bird ? .25 : .05), px = zh + p[l + 'z'] + (k.bird ? k.L * .5 : 0), py = paw + p[l + 'y'] + (p.lift > 0 ? 0 : 0);
    const ph = f ? p.fph : p.bph, ay = py + d.m * cos(ph), az = px - d.m * sin(ph);
    let dy = ay - hy, dz = az - hz, r = Math.hypot(dy, dz) || .001;
    const max = (d.a + d.b) * .995, min = Math.abs(d.a - d.b) + .01, rr = clamp(r, min, max);
    const th = Math.atan2(-dz, -dy), A = Math.acos(clamp((d.a * d.a + rr * rr - d.b * d.b) / (2 * d.a * rr), -1, 1)), K = Math.acos(clamp((d.a * d.a + d.b * d.b - rr * rr) / (2 * d.a * d.b), -1, 1));
    const s = f ? 1 : -1; // elbows point back, knees point forward
    const ua = th + s * A, la = ua - s * (PI - K);
    // Where the ankle really ended up, if the leg was too short to reach
    const ex = hz - sin(ua) * d.a - sin(la) * d.b, ey = hy - cos(ua) * d.a - cos(la) * d.b;
    const ma = r > max * 1.01 ? la : Math.atan2(-(px - ex), -(py - ey));
    B[l + 'a'].rotation.x = ua - pit; B[l + 'b'].rotation.x = la - ua; B[l + 'm'].rotation.x = ma - la;
    B[l + 'p'].rotation.x = -ma + (p[l + 'y'] > k.H * .2 ? .7 : 0);
  }
  wing(p, t) {
    const B = this.bone, o = smooth(clamp(p.wo)), f = p.wf, bat = this.k.wings === 'bat', bird = this.k.bird;
    for (const [n, x] of [['L', 1], ['R', -1]]) {
      // Folded: up arm back, forearm forward, fingers back again, and the whole wing tipped against the side
      const tip = bird ? -1.35 : 1.1;
      B['w1' + n].rotation.set(0, x * mixN(bat ? 1.05 : 1.3, -.05, o), x * (mixN(tip, 0, o) + f * o), 'ZYX');
      B['w2' + n].rotation.set(0, x * mixN(bat ? -1.95 : -.6, 0, o), x * f * .5 * o);
      const c = bat ? [2.3, 1.75, 1.0] : [.62, .25, -.12];
      for (let i = 0; i < 3; i++) B[`f${i}${n}`].rotation.set(0, x * mixN(c[i], 0, o), x * f * .35 * o);
    }
  }
  // Where something is, in the space of the world: 'mouth', 'back', 'head'
  spot(name, out = new T.Vector3()) {
    const [hr, sl] = this.k.head, B = this.bone;
    if (name === 'mouth') out.set(0, hr * .1, hr * 1.1 + sl).applyMatrix4(B.head.matrixWorld);
    else if (name === 'head') out.set(0, hr * 1.6, 0).applyMatrix4(B.head.matrixWorld);
    else out.set(0, this.k.R * .95, -this.k.L * .1).applyMatrix4(B.body.matrixWorld);
    return out;
  }
  dispose() { this.mesh.geometry.dispose(); this.mesh.skeleton.dispose(); }
}
