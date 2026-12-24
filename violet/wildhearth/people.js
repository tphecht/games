// The bodies of housemates, and how they move.
import * as T from './lib/three.js';
import { Shape, texture, col, mix, dark, light, rng, clamp, mixN, smooth } from './geo.js';
import { FOLK, SKINS, HAIRS, EYES, CLOTHES, STYLES, OUTFITS } from './people-data.js';

const PI = Math.PI, sin = Math.sin, cos = Math.cos;
const HIP = .86, HEAD = 1.458;
let skin;
const material = () => skin ||= (() => {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, map: texture(128, (g, n) => { const q = rng(12); for (let i = 0; i < 1500; i++) { const v = 245 + q() * 10 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(q() * n, q() * n, q() < .5 ? 1 : 5, q() < .5 ? 5 : 1); } }) });
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float rim = pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 3.);\noutgoingLight += diffuseColor.rgb * rim * .16;\n#include <opaque_fragment>'); };
  return m;
})();

export function buildPerson(look) {
  const folk = FOLK[look.folk].id, style = STYLES[look.style].id, outfit = OUTFITS[look.outfit].id;
  const sk = SKINS[look.skin], hair = HAIRS[look.hair], eye = EYES[look.eyes], c1 = CLOTHES[look.c1], c2 = CLOTHES[look.c2];
  const bones = [], index = {};
  const add = (name, parent, x, y, z) => { const b = new T.Bone(); b.name = name; const p = parent ? bones[index[parent]].userData.w : [0, 0, 0]; b.userData.w = [x, y, z]; b.position.set(x - p[0], y - p[1], z - p[2]); index[name] = bones.length; bones.push(b); if (parent) bones[index[parent]].add(b); };
  add('hips', null, 0, HIP, 0); add('spine', 'hips', 0, HIP + .1, 0); add('chest', 'spine', 0, 1.12, 0); add('neck', 'chest', 0, 1.33, -.01); add('head', 'neck', 0, HEAD, 0);
  add('eyeL', 'head', .05, HEAD + .085, .105); add('eyeR', 'head', -.05, HEAD + .085, .105); add('browL', 'head', .05, HEAD + .13, .118); add('browR', 'head', -.05, HEAD + .13, .118); add('mouth', 'head', 0, HEAD + .005, .118);
  add('pony1', 'head', 0, HEAD + .12, -.13); add('pony2', 'pony1', 0, HEAD - .06, -.18);
  add('tail1', 'hips', 0, HIP, -.1); add('tail2', 'tail1', 0, HIP - .18, -.25); add('tail3', 'tail2', 0, HIP - .28, -.45);
  for (const [n, x] of [['L', 1], ['R', -1]]) {
    add('arm' + n, 'chest', x * .165, 1.27, -.005); add('fore' + n, 'arm' + n, x * .175, 1.02, -.005); add('hand' + n, 'fore' + n, x * .18, .79, 0);
    add('leg' + n, 'hips', x * .085, HIP - .02, 0); add('shin' + n, 'leg' + n, x * .09, .46, 0); add('foot' + n, 'shin' + n, x * .092, .07, -.01);
  }
  const s = new Shape(index), up = [0, 0, 1];
  const robe = outfit === 'robe', dress = outfit === 'dress', boots = dark(outfit === 'vest' ? '#5a4030' : '#4a362a', .05), pants = robe || dress ? dark(c1, .12) : outfit === 'vest' || outfit === 'cloak' ? c2 : dark(c2, .15);
  const belt = '#4a3324';

  // Legs: thigh, a knee that bends in one place, calf, and boots with a turned edge, a heel and a sole
  const thin = robe || dress ? .82 : 1, sole = dark(boots, .45);
  for (const [n, x] of [['L', 1], ['R', -1]]) {
    const L = 'leg' + n, S = 'shin' + n;
    s.loft([{ p: [x * .076, HIP + .03, -.002], rx: .082 * thin, ry: .097 * thin, b: L }, { p: [x * .083, .74, .004], rx: .079 * thin, ry: .088 * thin, b: L }, { p: [x * .088, .6, .006], rx: .064 * thin, ry: .07 * thin, b: L }, { p: [x * .09, .505, .01], rx: .053, ry: .059, b: L }, { p: [x * .09, .465, .014], rx: .053, ry: .06, b: L, c: light(pants, .05) }, { p: [x * .09, .425, .006], rx: .05, ry: .056, b: S, c: dark(pants, .1) }, { p: [x * .091, .36, -.008], rx: .053, ry: .058, b: S }, { p: [x * .091, .32, -.01], rx: .052, ry: .058, b: S }], { n: 14, k: 2, c: pants, up });
    s.loft([{ p: [x * .091, .325, -.01], rx: .054, ry: .061, b: S, c: dark(boots, .3) }, { p: [x * .091, .352, -.01], rx: .07, ry: .076, b: S, c: light(boots, .1) }, { p: [x * .091, .345, -.01], rx: .073, ry: .079, b: S, c: light(boots, .1) }, { p: [x * .091, .305, -.011], rx: .07, ry: .076, b: S, c: light(boots, .1) }, { p: [x * .091, .3, -.011], rx: .06, ry: .068, b: S, c: dark(boots, .2) }, { p: [x * .091, .24, -.014], rx: .057, ry: .067, b: S }, { p: [x * .092, .14, -.012], rx: .042, ry: .05, b: S }, { p: [x * .092, .085, -.008], rx: .041, ry: .052, b: 'foot' + n }, { p: [x * .092, .02, -.004], rx: .043, ry: .058, b: 'foot' + n }], { n: 14, k: 2, c: boots, up });
    s.on('foot' + n, () => { s.loft([{ p: [x * .092, .05, -.066], rx: .036, ry: .04 }, { p: [x * .092, .062, -.02], rx: .044, ry: .052 }, { p: [x * .094, .058, .05], rx: .046, ry: .046 }, { p: [x * .1, .044, .115], rx: .052, ry: .032 }, { p: [x * .1, .034, .165], rx: .044, ry: .022 }, { p: [x * .098, .03, .188], rx: .02, ry: .01 }], { n: 12, k: 2, c: boots }); s.box(x * .092, 0, -.052, .074, .026, .058, sole, { b: .006 }); s.loft([{ p: [x * .092, .01, -.02], rx: .036, ry: .01 }, { p: [x * .096, .011, .06], rx: .05, ry: .011 }, { p: [x * .1, .011, .13], rx: .055, ry: .011 }, { p: [x * .099, .013, .196], rx: .022, ry: .009 }], { n: 10, k: 2, c: sole }); });
  }
  // Body: hips, a waist, a chest that is wider than it is deep, and shoulders that slope into the neck
  const top = outfit === 'vest' ? '#e6dcc4' : c1, low = outfit === 'vest' ? pants : top;
  s.loft([
    { p: [0, HIP - .08, -.002], rx: .118, ry: .098, b: 'hips', c: low, sq: .2 }, { p: [0, HIP + .0, -.006], rx: .15, ry: .112, b: 'hips', c: low, sq: .15 }, { p: [0, HIP + .1, 0], rx: .118, ry: .088, b: 'spine' }, { p: [0, HIP + .15, .002], rx: .116, ry: .088, b: 'spine' },
    { p: [0, 1.1, .008], rx: .138, ry: .104, b: 'chest', sq: .15 }, { p: [0, 1.19, .01], rx: .152, ry: .108, b: 'chest', sq: .25 }, { p: [0, 1.265, -.002], rx: .15, ry: .088, b: 'chest', sq: .2 }, { p: [0, 1.31, -.01], rx: .1, ry: .066, b: 'chest' }, { p: [0, 1.338, -.012], rx: .059, ry: .055, b: 'chest' },
  ], { n: 22, k: 3, c: top, up, paint: (sd, al, c, sn) => mix(c, dark(c, .3), Math.pow(Math.abs(sn), 6) * .45 + (sd > .8 && al > .25 ? Math.pow(1 - Math.abs(sn), 8) * .25 : 0)) }); // darker under the arms and along the back
  s.loft([{ p: [0, 1.322, -.012], rx: .058, ry: .056, b: 'chest', c: dark(top, .35) }, { p: [0, 1.352, -.01], rx: .056, ry: .055, b: 'chest', c: light(top, .12) }, { p: [0, 1.356, -.01], rx: .05, ry: .05, b: 'chest', c: light(top, .12) }, { p: [0, 1.325, -.01], rx: .046, ry: .046, b: 'chest', c: dark(top, .5) }], { n: 16, k: 1, c: top, up, open: 1 }); // collar
  s.loft([{ p: [0, 1.3, -.012], rx: .046, ry: .046, b: 'neck' }, { p: [0, 1.36, -.008], rx: .039, ry: .042, b: 'neck' }, { p: [0, 1.4, -.004], rx: .039, ry: .042, b: 'head' }, { p: [0, 1.45, 0], r: .046, b: 'head' }], { n: 12, k: 2, c: dark(sk, .14), up });
  // Arms: a shoulder that stays on the body, an elbow that bends in one place, a narrow wrist, and a hand with fingers
  for (const [n, x] of [['L', 1], ['R', -1]]) {
    const A = 'arm' + n, F = 'fore' + n, sleeve = outfit === 'armor' ? c2 : top, short = outfit === 'tunic', fold = dark(sleeve, .3);
    s.loft([{ p: [x * .095, 1.268, -.008], rx: .05, ry: .056, b: 'chest' }, { p: [x * .14, 1.274, -.007], rx: .052, ry: .06, b: A }, { p: [x * .17, 1.25, -.006], rx: .05, ry: .056, b: A }, { p: [x * .174, 1.17, -.004], rx: .046, ry: .05, b: A }, { p: [x * .175, 1.09, -.006], rx: .038, ry: .042, b: A }, { p: [x * .1755, 1.045, -.012], rx: .038, ry: .043, b: A, c: light(sleeve, .05) }, { p: [x * .176, 1.0, -.008], rx: .037, ry: .041, b: F, c: fold }, { p: [x * .177, .955, 0], rx: .04, ry: .042, b: F }, ...(short ? [{ p: [x * .177, .94, 0], rx: .041, ry: .043, b: F, c: fold }] : robe || dress ? [] : [{ p: [x * .179, .88, .001], rx: .033, ry: .035, b: F }, { p: [x * .18, .828, .002], rx: .032, ry: .034, b: F }])], { n: 12, k: 2, up, c: sleeve });
    s.on(F, () => {
      s.loft([{ p: [x * .177, .97, 0], rx: .034, ry: .037 }, { p: [x * .178, .92, .002], rx: .034, ry: .037 }, { p: [x * .18, .845, .002], rx: .024, ry: .027 }, { p: [x * .18, .8, .002], rx: .021, ry: .026 }], { n: 10, k: 2, up, c: sk });
      if (robe || dress) { const w = robe ? 1.7 : 1.15; s.loft([{ p: [x * .177, .965, 0], rx: .04, ry: .042 }, { p: [x * .179, .9, .001], rx: .035 * w, ry: .041 * w }, { p: [x * .181, .84, -.004], rx: .036 * w, ry: .05 * w }, { p: [x * .181, .825, -.005], rx: .037 * w, ry: .053 * w, c: c2 }, { p: [x * .181, .82, -.005], rx: .031 * w, ry: .046 * w, c: dark(c2, .3) }, { p: [x * .18, .86, -.002], rx: .028, ry: .032, c: dark(c1, .65) }], { n: 14, k: 2, up, c: sleeve, open: 1 }); }
      else if (outfit === 'tunic' || outfit === 'armor') { s.loft([{ p: [x * .177, .955, .001], rx: .034, ry: .038, c: '#3e2a1c' }, { p: [x * .177, .95, .001], rx: .043, ry: .046 }, { p: [x * .1785, .9, .002], rx: .038, ry: .042 }, { p: [x * .18, .84, .002], rx: .031, ry: .034 }, { p: [x * .18, .836, .002], rx: .024, ry: .028, c: '#3e2a1c' }], { n: 12, k: 1, c: '#7a5636', up }); for (const y of [.925, .87]) s.loft([{ p: [x * .178, y + .007, .002], rx: .0445 - (.95 - y) * .1, ry: .048 - (.95 - y) * .1 }, { p: [x * .178, y - .007, .002], rx: .0445 - (.96 - y) * .1, ry: .048 - (.96 - y) * .1 }], { n: 12, k: 1, c: '#46301f', up, open: 1 }); }
      else s.loft([{ p: [x * .18, .852, .002], rx: .035, ry: .038 }, { p: [x * .18, .822, .002], rx: .036, ry: .039 }, { p: [x * .18, .818, .002], rx: .026, ry: .029, c: fold }], { n: 12, k: 1, c: light(sleeve, .12), up });
    });
    s.on('hand' + n, () => {
      s.loft([{ p: [x * .18, .815, .002], rx: .02, ry: .025 }, { p: [x * .18, .785, .004], rx: .017, ry: .033, sq: .3 }, { p: [x * .179, .75, .005], rx: .0155, ry: .037, sq: .3 }, { p: [x * .178, .738, .005], rx: .012, ry: .034 }], { n: 10, k: 2, c: sk, up });
      for (let i = 0; i < 4; i++) { const z = .031 - i * .0175, l = [.052, .06, .056, .042][i], q = i * .004; s.loft([{ p: [x * .179, .748, z], r: .0098 }, { p: [x * (.176 - q * .3), .748 - l * .5, z * 1.04], r: .0088 }, { p: [x * (.168 - q), .748 - l * .96, z * 1.02], r: .0074 }, { p: [x * (.166 - q), .748 - l * 1.03, z], r: .002 }], { n: 6, k: 1, c: sk, up }); }
      s.loft([{ p: [x * .176, .79, .022], r: .0125 }, { p: [x * .168, .762, .046], r: .011 }, { p: [x * .162, .736, .053], r: .0085 }, { p: [x * .16, .728, .053], r: .002 }], { n: 6, k: 2, c: sk, up });
    });
  }
  // Skirts swing with the legs and bend at the knee: each corner follows the leg on its own side. Folds grow toward the hem.
  const skirt = (rings, c, paint, folds = .05) => {
    const from = s.pos.length / 3, y0 = rings[0].p[1], y1 = rings[rings.length - 1].p[1], long = y1 < .4;
    s.loft(rings.map(r => ({ ...r, b: 'hips' })), { n: 56, k: 3, c, up, open: 1, paint: (sd, al, k, sn) => { const a = Math.atan2(sn, 1 - 2 * sd), q = cos(a * 9 + 1.2) * .5 + cos(a * 5) * .5, k2 = paint ? paint(sd, al, k, a) : k; return mix(k2, dark(k2, .4), clamp(-q * .55 * al)); } });
    for (let i = from; i < s.pos.length / 3; i++) { const x = s.pos[i * 3], y = s.pos[i * 3 + 1], z = s.pos[i * 3 + 2], t = clamp((y0 - y) / (y0 - y1)), a = Math.atan2(x, z), l = clamp(.5 + x * 6), f = 1 + (cos(a * 9 + 1.2) * .5 + cos(a * 5) * .5) * folds * t; s.pos[i * 3] *= f; s.pos[i * 3 + 2] *= f;
      if (long && y < .5) { const k = smooth(clamp((.5 - y) / .12)); s.si.splice(i * 4, 4, index.legL, index.legR, index.shinL, index.shinR); s.sw.splice(i * 4, 4, l * (1 - k), (1 - l) * (1 - k), l * k, (1 - l) * k); }
      else { const w = long ? smooth(clamp((y0 - y) / (y0 - .5))) : smooth(clamp(t * 1.3)) * .88; s.si.splice(i * 4, 4, index.hips, index.legL, index.legR, 0); s.sw.splice(i * 4, 4, 1 - w, w * l, w * (1 - l), 0); } }
  };
  if (dress || robe) skirt([{ p: [0, HIP + .11, 0], rx: .13, ry: .102 }, { p: [0, HIP + .02, 0], rx: .166, ry: .134 }, { p: [0, HIP - .06, 0], rx: .19, ry: .162 }, { p: [0, .5, 0], rx: robe ? .195 : .235, ry: robe ? .185 : .22 }, { p: [0, robe ? .06 : .24, 0], rx: robe ? .235 : .31, ry: robe ? .235 : .3, c: dark(c1, .12) }, { p: [0, robe ? .05 : .22, 0], rx: robe ? .2 : .27, ry: robe ? .2 : .26, c: dark(c1, .5) }], c1, (sd, al, c, a) => al > .78 && al < .88 ? col(c2) : robe && Math.abs(a) < .34 ? (Math.abs(a) > .2 ? dark(c2, .3) : col(c2)) : c, .09);
  if (outfit === 'tunic' || outfit === 'cloak') skirt([{ p: [0, HIP + .1, 0], rx: .13, ry: .102 }, { p: [0, HIP + .02, 0], rx: .162, ry: .13 }, { p: [0, HIP - .06, 0], rx: .18, ry: .152 }, { p: [0, .62, 0], rx: .19, ry: .165 }, { p: [0, .61, 0], rx: .15, ry: .125, c: dark(c1, .5) }], c1, (sd, al, c) => al > .62 && al < .74 ? mix(c, c2, .8) : c);
  if (outfit === 'armor') { skirt([{ p: [0, HIP + .08, 0], rx: .13, ry: .104 }, { p: [0, HIP + .02, 0], rx: .164, ry: .132 }, { p: [0, HIP - .06, 0], rx: .182, ry: .156 }, { p: [0, .68, 0], rx: .19, ry: .16 }, { p: [0, .67, 0], rx: .15, ry: .12 }], '#6b4a30', (sd, al, c, a) => Math.abs(sin(a * 6)) < .3 ? dark(c, .55) : al > .7 && al < .82 ? mix(c, '#c9a25a', .55) : c, .02); // leather strips
    s.loft([{ p: [0, .98, .003], rx: .136, ry: .107, b: 'spine' }, { p: [0, 1.13, .01], rx: .16, ry: .124, b: 'chest' }, { p: [0, 1.25, .002], rx: .165, ry: .112, b: 'chest' }, { p: [0, 1.3, -.004], rx: .11, ry: .085, b: 'chest' }], { n: 18, k: 3, c: c1, up});
    for (const [n, x] of [['L', 1], ['R', -1]]) s.on('arm' + n, () => { for (let i = 2; i >= 0; i--) { const y = 1.318 - i * .042, c = i % 2 ? light(c1, .1) : c1, g = 1 - i * .06; s.loft([{ p: [x * .15, y, -.006], rx: .02, ry: .024 }, { p: [x * .158, y - .012, -.006], rx: .056 * g, ry: .062 * g }, { p: [x * .172, y - .045, -.006], rx: .068 * g, ry: .076 * g }, { p: [x * .176, y - .062, -.006], rx: .07 * g, ry: .079 * g }, { p: [x * .1762, y - .063, -.006], rx: .072 * g, ry: .081 * g, c: '#c9a25a' }, { p: [x * .178, y - .072, -.006], rx: .072 * g, ry: .081 * g, c: '#c9a25a' }, { p: [x * .1782, y - .073, -.006], rx: .056 * g, ry: .064 * g, c: dark(c1, .5) }], { n: 18, k: 1, c, up }); } }); }
  if (outfit === 'vest') s.loft([{ p: [0, .875, 0], rx: .168, ry: .13, b: 'hips', c: dark(c1, .3) }, { p: [0, .885, 0], rx: .169, ry: .131, b: 'hips' }, { p: [0, 1.0, .002], rx: .137, ry: .108, b: 'spine' }, { p: [0, 1.1, .008], rx: .154, ry: .12, b: 'chest', sq: .15 }, { p: [0, 1.19, .01], rx: .167, ry: .123, b: 'chest', sq: .25 }, { p: [0, 1.265, -.002], rx: .165, ry: .102, b: 'chest', sq: .2 }, { p: [0, 1.312, -.01], rx: .114, ry: .08, b: 'chest' }], { n: 72, k: 3, c: c1, up, open: 1, paint: (sd, al, c) => sd < .035 * al * al ? col('#e6dcc4') : sd < .035 * al * al + .012 ? light(c1, .3) : c });
  if (outfit !== 'dress') s.loft([{ p: [0, HIP + .105, .001], rx: outfit === 'vest' ? .148 : .139, ry: outfit === 'vest' ? .118 : .11, b: 'spine' }, { p: [0, HIP + .145, .002], rx: outfit === 'vest' ? .144 : .137, ry: outfit === 'vest' ? .115 : .109, b: 'spine' }], { n: 18, k: 1, c: belt, up, open: 1 });
  else s.loft([{ p: [0, HIP + .09, .001], rx: .139, ry: .11, b: 'spine' }, { p: [0, HIP + .15, .002], rx: .136, ry: .108, b: 'spine' }], { n: 18, k: 1, c: c2, up, open: 1 });
  if (outfit !== 'dress') s.on('spine', () => s.box(0, HIP + .105, outfit === 'vest' ? .118 : .11, .045, .04, .012, '#d8b566', { b: .006 }));
  if (outfit === 'cloak' || robe) { // hood on the shoulders, cape down the back
    s.on('chest', () => s.loft([{ p: [0, 1.19, -.005], rx: .222, ry: .142 }, { p: [0, 1.25, -.008], rx: .208, ry: .137 }, { p: [0, 1.315, -.014], rx: .135, ry: .1 }, { p: [0, 1.35, -.02], rx: .078, ry: .078 }], { n: 18, k: 3, c: c2, up, open: 1 }));
    if (!robe) { const y = [1.3, 1.1, .8, .5, .34], B = ['chest', 'chest', 'spine', 'hips', 'hips'], xs = [...Array(17)].map((_, i) => i / 8 - 1); s.sheet([].concat(...y.map((q, i) => xs.map((x, j) => { const w = cos(j * PI / 2); return [x * (.15 + i * .032), q, -.09 - i * .035 - (1 - x * x) * .03 - w * .005 * (i + .4), B[i], i === 4 ? light(c2, .15) : mix(c2, dark(c2, .4), (w + 1) * .14 * Math.min(i, 2))]; }))), [].concat(...[0, 1, 2, 3].map(i => xs.slice(1).map((_, j) => { const a = i * 17 + j; return [a, a + 17, a + 18, a + 1]; })))); }
  }

  trimmings(s, { outfit, folk, c1, c2, sk, boots, top, up });

  // Head: rings from the chin up
  const H = (x, y, z) => [x, HEAD + y, z];
  s.on('head', () => {
    s.loft([{ p: H(0, -.062, .062), rx: .03, ry: .025 }, { p: H(0, -.04, .04), rx: .064, ry: .064 }, { p: H(0, .01, .014), rx: .094, ry: .103 }, { p: H(0, .07, .004), rx: .11, ry: .117 }, { p: H(0, .13, 0), rx: .113, ry: .12 }, { p: H(0, .19, -.005), rx: .098, ry: .105 }, { p: H(0, .235, -.008), rx: .05, ry: .055 }, { p: H(0, .245, -.008), r: .01 }], { n: 18, k: 3, c: sk, up,
      paint: (sd, al, c, sn) => folk === 'dragon' && sd > .22 && sd < .5 ? mix(c, dark(sk, .4), .5) : c });
    s.loft([{ p: H(0, .075, .117), r: .009 }, { p: H(0, .045, .135), r: .013 }, { p: H(0, .032, .132), r: .012 }, { p: H(0, .024, .118), r: .004 }], { n: 8, k: 2, c: mix(sk, '#c0604a', .1) });
    for (const x of [1, -1]) {
      if (folk === 'cat') { s.loft([{ p: H(x * .07, .175, -.01), rx: .05, ry: .022 }, { p: H(x * .088, .245, -.005), rx: .036, ry: .014 }, { p: H(x * .1, .32, .005), r: .002 }], { n: 10, k: 3, c: hair, up: [x * .4, 0, .9], paint: (sd, al, c) => sd < .25 ? mix(c, '#d99a90', .8) : c }); }
      else { const L = folk === 'elf' ? .115 : folk === 'dragon' ? .1 : .045; s.loft([{ p: H(x * .108, .055, -.008), rx: .03, ry: .016 }, { p: H(x * (.12 + L * .35), .068 + L * .28, -.014 - L * .2), rx: .026, ry: .012 }, { p: H(x * (.118 + L * .9), .07 + L * .75, -.02 - L * .55), rx: folk === 'human' ? .014 : .002, ry: .006 }], { n: 8, k: 3, c: mix(sk, '#c0604a', .08), up: [0, 0, 1] }); }
      if (folk === 'dragon') s.loft([[.055, .2, .03], [.075, .265, -.02], [.082, .315, -.09], [.07, .335, -.17]].map((p, i) => ({ p: H(x * p[0], p[1], p[2]), r: [.021, .017, .011, .001][i], c: mix('#efe2c4', '#5a4a40', i / 3) })), { n: 8, k: 3 });
    }
  });
  for (const [n, x] of [['L', 1], ['R', -1]]) {
    s.on('eye' + n, () => s.at(x * .05, HEAD + .085, .1, () => {
      s.ball(0, 0, 0, .028, '#f7f2ea', { ry_: .024, rz_: .014, flat: 1, n: 14, k: 8 });
      s.ball(x * -.002, -.001, .0075, .0175, (a, b) => mix(eye, dark(eye, .5), clamp(b * .8 + .2)), { ry_: .0205, rz_: .009, n: 12, k: 8 });
      s.ball(x * -.002, -.001, .012, .0085, '#0c0a0e', { ry_: folk === 'cat' || folk === 'dragon' ? .016 : .0105, rz_: .0062, flat: 1, s: folk === 'cat' || folk === 'dragon' ? [.6, 1, 1] : 1, n: 8, k: 6 });
      s.ball(.006, .008, .0165, .0046, new T.Color(1.4, 1.4, 1.4), { flat: 1, n: 6, k: 4 });
      s.loft([{ p: [x * -.028, .012, .008], r: .003 }, { p: [0, .0255, .0125], rx: .0045, ry: .006 }, { p: [x * .03, .013, .004], r: .0045 }, { p: [x * .037, .018, -.002], r: .001 }], { n: 6, k: 3, c: '#221a1e' });
    }, { ry: x * .3 }));
    s.on('brow' + n, () => s.loft([{ p: [x * .024, HEAD + .127, .12], r: .003 }, { p: [x * .05, HEAD + .136, .115], rx: .004, ry: .0065 }, { p: [x * .08, HEAD + .127, .094], r: .002 }], { n: 6, k: 3, c: dark(hair, .25) }));
  }
  s.on('mouth', () => { s.loft([-2, -1, 0, 1, 2].map(i => ({ p: [i * .0125, HEAD + .002 + i * i * .0017, .1165 - i * i * .0016], rx: .004, ry: i % 2 || !i ? .0055 : .002 })), { n: 6, k: 2, c: mix(sk, '#7a2424', .75) }); });
  hairOn(s, style, hair, H, folk);
  if (folk === 'cat' || folk === 'dragon') {
    const c = folk === 'cat' ? hair : sk, r = folk === 'cat' ? 1 : 1.7;
    s.loft([{ p: [0, HIP + .02, -.08], r: .03 * r, b: 'tail1' }, { p: [0, HIP - .1, -.17], r: .027 * r, b: 'tail1' }, { p: [0, HIP - .2, -.27], r: .024 * r, b: 'tail2' }, { p: [0, HIP - .28, -.45], r: .022 * r * (r > 1 ? .7 : 1), b: 'tail3' }, { p: [0, HIP - .24, -.62], r: .02 * (r > 1 ? .7 : 1), b: 'tail3' }, { p: [0, HIP - .16, -.72], r: .003, b: 'tail3', c: folk === 'cat' ? light(c, .4) : dark(c, .3) }], { n: 10, k: 3, c });
  }
  const mesh = new T.SkinnedMesh(s.build(true), material());
  mesh.add(bones[0]); mesh.bind(new T.Skeleton(bones));
  mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  const bone = {}; bones.forEach(b => { bone[b.name] = b; b.userData.at = b.position.clone(); });
  return { mesh, bone };
}

// The small things that make clothes look worn by somebody: laces, straps, buttons, bags, buckles
function trimmings(s, { outfit, folk, c1, c2, sk, boots, top, up }) {
  const gold = '#d8b566', leather = '#5d402b';
  // Every triangle of the body and its clothes, without arms and legs, so that a strap can be laid on what is really there
  const armBones = new Set(['armL', 'armR', 'foreL', 'foreR', 'handL', 'handR', 'footL', 'footR'].map(n => s.bones[n])), P = s.pos, tris = [];
  for (let i = 0; i < s.idx.length; i += 3) { const t = [s.idx[i], s.idx[i + 1], s.idx[i + 2]]; if (t.every(v => P[v * 3 + 1] > .6 && !armBones.has(s.si[v * 4]))) tris.push(t); }
  const on = (x, y, out = .004, side = 1) => {
    let z = -9, near = 0;
    for (const [a, b, c] of tris) {
      const ay = P[a * 3 + 1], by = P[b * 3 + 1], cy = P[c * 3 + 1]; if ((ay > y && by > y && cy > y) || (ay < y && by < y && cy < y)) continue;
      const ax = P[a * 3], bx = P[b * 3], cx = P[c * 3], d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(d) < 1e-9) continue;
      const u = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / d, v = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / d; if (u < 0 || v < 0 || u + v > 1) continue;
      const q = side * (u * P[a * 3 + 2] + v * P[b * 3 + 2] + (1 - u - v) * P[c * 3 + 2]); if (q > z) { z = q; near = u > v && u > .33 ? a : v > .33 ? b : c; }
    }
    const p = [x, y, z < -1 ? 0 : side * (z + out)]; p.near = near; return p;
  };
  const bone = y => y > 1.06 ? 'chest' : y > .93 ? 'spine' : 'hips';
  const strip = (pts, w, c, { out = .003, side = 1, th = .0035 } = {}) => {
    const all = []; pts.forEach(([x, y], i) => { const [a, b] = pts[i + 1] || [x, y], n = i < pts.length - 1 ? Math.max(1, Math.round(Math.hypot(a - x, b - y) / .012)) : 1; for (let j = 0; j < n; j++) all.push(on(mixN(x, a, j / n), mixN(y, b, j / n), out, side)); });
    const from = P.length / 3; s.loft(all.map(p => ({ p, rx: w, ry: th })), { n: 8, k: 1, c, up });
    for (let i = from; i < P.length / 3; i++) { const j = Math.min(all.length - 1, Math.floor((i - from) / 9)), v = all[i === P.length / 3 - 2 ? 0 : j].near; for (let q = 0; q < 4; q++) { s.si[i * 4 + q] = s.si[v * 4 + q]; s.sw[i * 4 + q] = s.sw[v * 4 + q]; } } // it bends as the cloth below it does
  };
  const stud = (x, y, r, c = gold, out = .002) => s.on(bone(y), () => s.ball(...on(x, y, out), r, c, { rz_: r * .6, n: 8, k: 5 }));
  const laces = (y0, y1, n, w, c, out) => { for (let i = 0; i < n; i++) { const a = mixN(y0, y1, i / n), b = mixN(y0, y1, (i + 1) / n); for (const x of [1, -1]) strip([[x * w, a], [0, (a + b) / 2], [-x * w, b]], .0032, c, { out: out + (x > 0 ? .002 : 0), th: .0026 }); } };
  const legs = [['L', 1], ['R', -1]];

  // Boots: laces up the front and a strap with a buckle
  for (const [n, x] of legs) s.on('shin' + n, () => {
    s.loft([{ p: [x * .092, .137, -.011], rx: .047, ry: .056 }, { p: [x * .092, .115, -.01], rx: .047, ry: .057 }], { n: 14, k: 1, c: dark(boots, .4), up, open: 1 });
    s.box(x * .137, .114, -.004, .008, .024, .026, gold, { b: .003 });
    for (let i = 0; i < 3; i++) s.loft([-1, 0, 1].map(q => ({ p: [x * .0915 + q * .02, .17 + i * .036 + q * (i % 2 ? .007 : -.007), [.034, .043, .034][q + 1] + i * .004], r: .0042 })), { n: 6, k: 2, c: '#b99a6c', up });
  });

  if (outfit === 'tunic') { // laced neck, and a bag on a strap
    strip([[0, 1.322], [0, 1.27], [0, 1.2]], .02, sk, { out: .001 }); for (const x of [1, -1]) strip([[x * .03, 1.33], [x * .025, 1.26], [0, 1.185]], .007, c2, { out: .003 });
    laces(1.3, 1.215, 2, .02, '#efe2c4', .005);
    const path = [[-.082, 1.312], [-.05, 1.24], [0, 1.145], [.055, 1.04], [.1, .965], [.152, .85]];
    for (const side of [1, -1]) strip(path, .0135, leather, { side, out: .004 });
    s.loft([{ p: [-.081, 1.3, .045], rx: .0135, ry: .004 }, { p: [-.084, 1.33, .012], rx: .0135, ry: .004 }, { p: [-.084, 1.332, -.03], rx: .0135, ry: .004 }, { p: [-.081, 1.304, -.07], rx: .0135, ry: .004 }].map(q => ({ ...q, b: 'chest' })), { n: 8, k: 3, c: leather, up: [0, 1, 0] });
    s.on('chest', () => s.at(...on(-.012, 1.165, .006), () => s.box(0, -.014, 0, .032, .028, .006, gold, { b: .004 }), { rz: .45 }));
    s.on('hips', () => { s.box(.187, .765, 0, .055, .115, .15, '#7a5636', { b: .016 }); s.box(.194, .815, 0, .056, .075, .158, leather, { b: .016 }); s.box(.222, .818, 0, .008, .026, .026, gold, { b: .004 }); });
  }
  if (outfit === 'dress') { // laced front, gathered shoulders, a bow behind
    strip([[0, 1.2], [0, 1.1], [0, 1.02]], .032, light(c1, .3), { out: .002 }); for (const x of [1, -1]) strip([[x * .046, 1.215], [x * .036, 1.1], [x * .026, 1.015]], .006, c2, { out: .004 });
    laces(1.195, 1.03, 4, .03, c2, .006);
    for (const [n, x] of legs) s.on('arm' + n, () => { s.loft([{ p: [x * .13, 1.31, -.007], rx: .02, ry: .03 }, { p: [x * .148, 1.302, -.007], rx: .058, ry: .066 }, { p: [x * .17, 1.255, -.006], rx: .071, ry: .078 }, { p: [x * .175, 1.205, -.005], rx: .062, ry: .068 }, { p: [x * .175, 1.182, -.004], rx: .05, ry: .054 }], { n: 28, k: 3, c: c1, up, paint: (sd, al, c, sn) => mix(c, dark(c1, .4), Math.abs(cos(Math.atan2(sn, 1 - 2 * sd) * 7)) * .35 * clamp(al * 1.6)) }); s.loft([{ p: [x * .175, 1.19, -.004], rx: .053, ry: .057 }, { p: [x * .175, 1.172, -.004], rx: .052, ry: .056 }], { n: 16, k: 1, c: c2, up, open: 1 }); });
    s.on('spine', () => { for (const x of [1, -1]) { s.loft([{ p: [0, .985, -.1], rx: .01, ry: .012 }, { p: [x * .04, 1.01, -.118], rx: .03, ry: .012 }, { p: [x * .085, 1.005, -.118], rx: .034, ry: .01 }, { p: [x * .1, .995, -.112], rx: .012, ry: .006 }], { n: 10, k: 3, c: c2, up }); s.loft([{ p: [x * .008, .98, -.106], rx: .01, ry: .005 }, { p: [x * .03, .9, -.15], rx: .02, ry: .005 }, { p: [x * .045, .8, -.185], rx: .025, ry: .004 }], { n: 8, k: 3, c: dark(c2, .12), up }); } s.ball(0, .985, -.112, .018, dark(c2, .15), { n: 10, k: 6 }); });
  }
  if (outfit === 'vest') { // neckerchief, buttons, a pocket with something in it
    const red = mix(c1, '#c8503c', .75);
    s.on('chest', () => { s.loft([{ p: [0, 1.318, -.008], rx: .078, ry: .074 }, { p: [0, 1.345, -.01], rx: .068, ry: .068 }, { p: [0, 1.357, -.01], rx: .054, ry: .055 }], { n: 18, k: 2, c: red, up, open: 1 }); s.loft([{ p: [0, 1.335, .052], rx: .05, ry: .008 }, { p: [0, 1.295, .082], rx: .044, ry: .008 }, { p: [0, 1.235, .125], rx: .018, ry: .006 }, { p: [0, 1.205, .132], rx: .003, ry: .003 }], { n: 10, k: 3, c: red, up }); s.ball(0, 1.315, .076, .015, dark(red, .25), { n: 10, k: 6 }); });
    for (const y of [1.17, 1.12, 1.07, 1.02]) stud(.02, y, .0085);
    s.on('chest', () => { s.at(...on(.085, 1.155, .001), () => { s.box(0, -.03, 0, .056, .05, .008, light(c1, .08), { b: .004 }); s.box(0, .012, .001, .06, .013, .01, dark(c1, .3), { b: .004 }); s.box(-.01, .02, -.001, .02, .022, .005, '#efe2c4', { b: .002 }); }, { ry: .5 }); });
  }
  if (outfit === 'armor') { // raised edge, crest, rivets and a collar of metal
    strip([[0, 1.262], [0, 1.18], [0, 1.08], [0, 1.0]], .005, light(c1, .25), { out: 0, th: .006 });
    for (const x of [1, -1]) { strip([[x * .012, 1.02], [x * .06, 1.085], [x * .115, 1.12]], .005, gold, { out: .001 }); for (const [a, b] of [[.045, 1.01], [.09, 1.02], [.05, 1.262], [.095, 1.25]]) stud(x * a, b, .0068, gold, .001); }
    s.on('chest', () => { s.at(...on(0, 1.17, .002), () => { s.box(0, -.024, 0, .048, .048, .008, gold, { b: .005 }); s.box(0, -.015, .004, .03, .03, .008, c2, { b: .004 }); }, { rz: PI / 4 }); s.loft([{ p: [0, 1.292, -.006], rx: .115, ry: .09 }, { p: [0, 1.325, -.01], rx: .082, ry: .074 }, { p: [0, 1.362, -.01], rx: .065, ry: .064 }, { p: [0, 1.37, -.01], rx: .067, ry: .066, c: gold }, { p: [0, 1.366, -.01], rx: .056, ry: .055, c: dark(c1, .5) }], { n: 20, k: 2, c: light(c1, .12), up, open: 1 }); });
  }
  if (outfit === 'cloak' || outfit === 'robe') s.on('chest', () => { // a clasp, and the opening of the hood
    s.ball(0, 1.232, .138, .021, gold, { rz_: .008, n: 12, k: 6 }); s.ball(0, 1.232, .145, .0125, outfit === 'robe' ? c1 : '#4fb0a0', { rz_: .008, n: 10, k: 6 });
    s.loft([{ p: [0, 1.198, -.005], rx: .223, ry: .143 }, { p: [0, 1.187, -.005], rx: .226, ry: .145 }, { p: [0, 1.183, -.005], rx: .214, ry: .136 }], { n: 30, k: 1, c: outfit === 'robe' ? c1 : light(c2, .22), up, open: 1 });
    s.loft([{ p: [0, 1.325, -.055], rx: .1, ry: .075 }, { p: [0, 1.36, -.075], rx: .112, ry: .085 }, { p: [0, 1.385, -.08], rx: .098, ry: .072 }, { p: [0, 1.37, -.07], rx: .07, ry: .05, c: dark(c2, .5) }], { n: 20, k: 3, c: c2, up });
  });
  if (outfit === 'cloak') { // two pouches on the belt
    s.on('hips', () => { for (const [x, w] of [[.13, .06], [-.125, .05]]) { s.at(x, .87, .098, () => { s.box(0, 0, 0, w, .07, .042, '#7a5636', { b: .012 }); s.box(0, .038, .003, w + .006, .036, .044, leather, { b: .01 }); s.ball(0, .042, .028, .006, gold, { n: 8, k: 5 }); }, { ry: x > 0 ? .75 : -.75 }); } });
  }
  if (outfit === 'robe') s.on('hips', () => { for (const [x, l] of [[.028, .2], [.044, .15]]) { s.loft([{ p: [x, .975, .112], r: .006 }, { p: [x + .006, .92, .142], r: .006 }, { p: [x + .01, .975 - l, .186 - (.2 - l) * .3], r: .006 }], { n: 7, k: 3, c: gold }); s.loft([{ p: [x + .01, .98 - l, .187 - (.2 - l) * .3], r: .011 }, { p: [x + .01, .94 - l, .191 - (.2 - l) * .3], r: .014 }, { p: [x + .01, .938 - l, .191 - (.2 - l) * .3], r: .004 }], { n: 8, k: 1, c: dark(gold, .15) }); } });

  // Dragon folk have a row of small spines from the neck to the tail
  if (folk === 'dragon' && outfit !== 'cloak' && outfit !== 'robe') for (const [y, h] of [[1.3, .03], [1.23, .036], [1.16, .036], [1.09, .032]]) { const p = on(0, y, 0, -1); s.loft([{ p, rx: .011, ry: .02 }, { p: [0, y - .008, p[2] - h * .6], rx: .007, ry: .012 }, { p: [0, y - .02, p[2] - h], r: .001 }].map(q => ({ ...q, b: 'chest' })), { n: 7, k: 2, c: dark(sk, .3), up: [0, 1, 0] }); }
}

function hairOn(s, style, c, H, folk) {
  const r = rng(style.length * 13 + 5), hi = light(c, .18), lo = dark(c, .3);
  // A cap over the skull. How far down it reaches depends on the direction.
  const cap = (front, side, back, fat = 1) => s.on('head', () => {
    const n = 26, k = 7, rows = [];
    for (let j = 0; j <= k; j++) {
      const row = [];
      for (let i = 0; i <= n; i++) {
        const a = i / n * PI * 2, f = cos(a), reach = f > 0 ? mixN(side, front, Math.pow(f, 1.5)) : mixN(side, back, -f), p = j / k * reach;
        const bump = 1 + (j > 0 ? sin(i * 2.4) * .012 : 0), R = [.125, .132, .133];
        row.push(s.vert(...H(sin(a) * sin(p) * R[0] * fat * bump, .124 + cos(p) * R[1] * (fat * .5 + .56), cos(a) * sin(p) * R[2] * fat * bump - .006), mix(hi, c, clamp(j / 2.5)).lerp(col(lo), clamp((j - 4) / 5) + (i % 2) * .1)));
      }
      s.seams.push([row[0], row[n]]); rows.push(row);
    }
    s.seams.push(rows[0]);
    for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) s.quad(rows[j][i], rows[j + 1][i], rows[j + 1][i + 1], rows[j][i + 1]);
  });
  const lock = (pts, w, bone = 'head', flat = .45) => s.on(bone, () => s.loft(pts.map((p, i) => ({ p: H(...p), rx: w * [.8, 1, .85, .6, .3][Math.min(i, 4)] * (i === pts.length - 1 ? .08 : 1), ry: w * flat * (i === pts.length - 1 ? .1 : 1), c: i ? mix(c, i === pts.length - 1 ? hi : c, .7) : c })), { n: 7, k: 3, up: [0, 0, 1] }));
  const bangs = (l, n = 5) => { for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) / n * .2; lock([[x * .5, .238, .05], [x * .95, .205, .105], [x * 1.12, .165 - l * .3, .123 - Math.abs(x) * .16], [x * 1.22 + .008, .15 - l, .12 - Math.abs(x) * .22]], .026); } };
  const sides = (len, w = .03) => { for (const x of [1, -1]) lock([[x * .07, .22, .05], [x * .112, .14, .062], [x * .125, .05 - len * .3, .055], [x * .118, -len, .05]], w); };
  const back = (len, wide = .12, bone) => { for (let i = 0; i < 9; i++) { const a = PI + (i - 4) * .36, x = sin(a), z = cos(a); lock([[x * .07, .2, z * .07], [x * wide * 1.05, .1, z * .135], [x * wide * 1.1, -.02 - len * .3, z * .138 - .005], [x * wide * (1.05 + len * .35), -len * .75, z * .14 - .012], [x * wide * 1.02, -len - r() * .04, z * .15 - .01]], .046, bone); } };
  switch (style) {
    case 'short': cap(.95, 1.65, 2.15); bangs(.005, 5); break;
    case 'bob': cap(.95, 1.8, 2.2, 1.03); bangs(.015, 6); sides(.045, .036); back(.05, .125); break;
    case 'long': cap(.95, 1.8, 2.2, 1.02); bangs(0, 4); sides(.2, .033); back(.34, .13); break;
    case 'tail': cap(.98, 1.7, 2.0); bangs(.01, 4); sides(.02, .02);
      s.loft([{ p: H(0, .15, -.115), r: .03, b: 'head' }, { p: H(0, .155, -.165), r: .035, b: 'pony1' }, { p: H(0, .09, -.21), rx: .048, ry: .045, b: 'pony1' }, { p: H(0, -.05, -.215), rx: .046, ry: .04, b: 'pony2' }, { p: H(0, -.18, -.19), rx: .03, ry: .025, b: 'pony2' }, { p: H(0, -.25, -.17), r: .002, b: 'pony2' }], { n: 10, k: 3, c, up: [0, 1, 0] });
      s.on('head', () => s.ball(...H(0, .152, -.135), .036, '#c79a3c', { rz_: .014 })); break;
    case 'braids': cap(1.0, 1.75, 2.1); bangs(0, 4); for (const x of [1, -1]) s.on('head', () => { for (let i = 0; i < 9; i++) s.ball(...H(x * (.118 + (i % 2 ? .006 : -.006)), .03 - i * .032, .035 + (i > 3 ? .02 : i * .006)), .024 - i * .0008, i === 8 ? hi : c, { ry_: .024, n: 8, k: 6 }); s.ball(...H(x * .118, -.245, .055), .014, '#c79a3c'); s.ball(...H(x * .118, -.275, .056), .018, hi, { ry_: .03 }); }); break;
    case 'curly': cap(1.0, 1.9, 2.3, 1.05); s.on('head', () => { for (let i = 0; i < 62; i++) { const a = r() * PI * 2, f = cos(a), max = f > .3 ? 1.02 : 2.35, p = Math.acos(1 - r() * (1 - cos(max))); s.ball(...H(sin(a) * sin(p) * .138, .115 + cos(p) * .135, cos(a) * sin(p) * .14 - .008), .03 + r() * .016, mix(c, r() < .5 ? hi : lo, r() * .5), { n: 7, k: 5 }); } }); break;
    case 'spiky': cap(.95, 1.6, 2.1); s.on('head', () => { for (let i = 0; i < 26; i++) { const a = i * 2.4, p = .25 + (i / 26) * 1.5, f = cos(a); if (f > .4 && p > 1.1) continue; const d = [sin(a) * sin(p), cos(p), cos(a) * sin(p)], q = .115, l = .07 + r() * .04; s.loft([{ p: H(d[0] * q, .118 + d[1] * q, d[2] * q - .005), r: .034 }, { p: H(d[0] * (q + l * .6), .125 + d[1] * (q + l * .6), d[2] * (q + l * .6) - .012), r: .02 }, { p: H(d[0] * (q + l), .135 + d[1] * (q + l), d[2] * (q + l) - .03), r: .001, c: hi }], { n: 6, k: 2, c }); } }); bangs(.01, 5); break;
    case 'bun': cap(1.0, 1.7, 2.1); bangs(-.01, 3); sides(.0, .018); s.on('head', () => { s.ball(...H(0, .25, -.07), .058, c, { ry_: .05 }); for (let i = 0; i < 6; i++) s.ball(...H(sin(i * 1.05) * .036, .255 + cos(i * 1.05) * .01, -.07 + cos(i * 1.05) * .036), .03, i % 2 ? hi : c, { n: 8, k: 6 }); s.ball(...H(0, .215, -.062), .045, '#c79a3c', { ry_: .012 }); }); break;
  }
}

// ---------- Poses ----------
const REST = { y: 0, z: 0, lie: 0, turn: 0, tilt: 0, lean: 0, sp: 0, tw: 0, sz: 0, hx: 0, hy: 0, hz: 0, lax: 0, laz: .09, lay: 0, lfx: -.16, rax: 0, raz: .09, ray: 0, rfx: -.16, lhx: 0, rhx: 0, ltx: 0, ltz: .03, lsx: 0, rtx: 0, rtz: .03, rsx: 0, lf: 0, rf: 0, mo: .0, sm: .3, br: 0, eye: 1 };
const NUMS = Object.keys(REST);

// name is "legs+arms", for example "sit+read"; either half can stand alone
export function personPose(name, t, o = {}) {
  const p = { ...REST }, [a, b] = name.split('+'), breath = sin(t * 1.7);
  p.sp = breath * .012; p.hy = sin(t * .43) * .22; p.hx = sin(t * .7) * .04; p.lax = sin(t * .9) * .03; p.rax = -sin(t * .9) * .03;
  const step = (rate, reach, bend) => { const q = (o.ph ?? t * rate) * PI * 2; p.ltx = -sin(q) * reach; p.rtx = sin(q) * reach; p.lsx = Math.max(0, cos(q)) * bend + .06; p.rsx = Math.max(0, -cos(q)) * bend + .06; p.lax = sin(q) * reach * .9; p.rax = -sin(q) * reach * .9; p.y = -Math.abs(sin(q)) * reach * .055; p.tw = sin(q) * .08; p.hy = 0; p.lf = -p.ltx * .3; p.rf = -p.rtx * .3; };
  const seat = h => { p.y = h - HIP; p.ltx = p.rtx = -1.48; p.lsx = p.rsx = 1.42; p.lax = p.rax = -.42; p.lfx = p.rfx = -.75; p.ltz = p.rtz = .1; };
  const sm = v => { p.sm = v; };
  switch (a) {
    case 'walk': step(1.05, .5, .85); break;
    case 'sneak': step(.6, .35, .7); p.lean = .35; p.y -= .08; p.lfx = p.rfx = -1.4; p.lax -= .3; p.rax -= .3; break;
    case 'run': step(1.6, .85, 1.5); p.lean = .16; p.lfx = p.rfx = -1.5; sm(.8); break;
    case 'sit': seat(.55); break;
    case 'floor': p.y = .13 - HIP; p.ltx = p.rtx = -1.45; p.ltz = p.rtz = .62; p.lsx = p.rsx = 2.1; p.lax = p.rax = -.35; p.lfx = p.rfx = -.7; break;
    case 'kneel': p.y = -.36; p.z = -.05; p.ltx = -1.35; p.lsx = 1.5; p.rtx = .2; p.rsx = 1.55; p.rf = .7; p.lean = .16; break;
    case 'squat': p.y = -.42; p.ltx = p.rtx = -1.75; p.lsx = p.rsx = 2.2; p.ltz = p.rtz = .25; p.lean = .3; break;
    case 'lie': p.lie = 1; p.lax = p.rax = -.15; p.laz = p.raz = .22; p.lfx = p.rfx = -.3; p.eye = o.awake ? 1 : .06; p.hy = .25; p.sp = breath * .03; p.hx = .12; break;
    case 'tub': seat(.36); p.ltx = p.rtx = -1.2; p.lsx = p.rsx = .5; p.lean = -.28; p.laz = p.raz = .5; p.lax = p.rax = -.3; sm(.8); p.eye = .5; break;
    case 'swim': p.y = -.62; p.lean = .3; { const q = t * 2.6; p.lax = -1.6 + sin(q) * .7; p.rax = -1.6 - sin(q) * .7; p.laz = p.raz = .5; p.ltx = sin(q * 1.4) * .4; p.rtx = -p.ltx; } sm(.9); break;
    case 'ride': p.y = 0; p.ltx = p.rtx = -1.15; p.ltz = p.rtz = .58; p.lsx = p.rsx = 1.2; p.lax = p.rax = -.75; p.lfx = p.rfx = -.8; p.lean = .1 + sin(t * 5) * .03; sm(1); break;
    case 'dance': { const q = t * 5.2, m = Math.floor(t / 3.1) % 4; p.y = -Math.abs(sin(q)) * .05; p.sz = sin(q) * .14; p.tw = sin(q * .5) * .35; p.hz = -sin(q) * .16; p.ltx = -Math.max(0, sin(q)) * .55; p.lsx = Math.max(0, sin(q)) * 1; p.rtx = -Math.max(0, -sin(q)) * .55; p.rsx = Math.max(0, -sin(q)) * 1;
      if (m === 0) { p.lax = -1.3 + sin(q) * .5; p.rax = -1.3 - sin(q) * .5; p.lfx = p.rfx = -1.3; } else if (m === 1) { p.laz = 2.3 + sin(q) * .3; p.raz = 2.3 - sin(q) * .3; } else if (m === 2) { p.turn = t * 5; p.laz = p.raz = 1.35; } else { p.laz = 1.2 + sin(q) * .9; p.raz = 1.2 + sin(q + PI) * .9; p.lfx = p.rfx = -1; }
      sm(1); p.eye = .8; break; }
    case 'jump': { const u = Math.abs(sin(t * 5)); p.y = u * .24 - .04; p.ltx = p.rtx = -.5 * (1 - u); p.lsx = p.rsx = 1 * (1 - u); p.laz = p.raz = 2.3 + u * .5; p.lfx = p.rfx = -.2; sm(1); p.mo = .7; break; }
    case 'archer': p.turn = -1.2; p.ltz = p.rtz = .16; break;
  }
  if (a === 'idle' && !b) { // small things people do while they wait
    const at = t + 40, u = at / 6.5 % 1, w = smooth(clamp(Math.min(u, 1 - u) * 6)), to = q => { for (const n in q) p[n] += (q[n] - p[n]) * w; }, j = sin(t * 9);
    switch (Math.floor(at / 6.5) * 7 % 11) {
      case 0: to({ tilt: .07, sz: -.09, ltz: -.02, rtz: .12, rsx: .2, rtx: -.12, hz: .06 }); break;
      case 1: to({ hx: -.28, hy: sin(t * .9) * .8, sp: -.05 }); break;
      case 2: to({ laz: 2.5 + j * .02, raz: 2.4, lfx: -.5, rfx: -.7, hx: -.25, sp: -.12, mo: .4, eye: .2 }); break;
      case 3: to({ rax: -2.3, rfx: -2.05 + j * .12, raz: .28, hz: .14, hx: .1, br: .4 }); break;
      case 4: to({ laz: .72, raz: .72, lfx: -1.45, rfx: -1.45, lay: -1.1, ray: -1.1, tilt: -.05, sz: .06 }); break;
      case 5: to({ lean: sin(t * 2.4) * .06, lax: .5, rax: .5, lfx: -.55, rfx: -.55, lay: .5, ray: .5, sm: .7 }); break;
      case 6: to({ rax: -.95, rfx: -1.35 + j * .16, ray: -.55, lax: -.35, lfx: -.6, hx: .32, hy: .45 }); break;
      case 7: to({ rtx: -Math.max(0, sin(t * 3.4)) * .65 + .15, rsx: .35, hx: .35, laz: .3, raz: .3 }); break;
      case 8: to({ tilt: -.07, sz: .09, rtz: -.02, ltz: .12, lsx: .2, ltx: -.12 }); break;
    }
  }
  if (!b && ['idle', 'walk', 'sit', 'floor'].includes(a)) {
    if (o.look !== undefined) { p.hy = o.look; p.hx -= (o.up || 0) * .8; }
    if (o.mood < 36) { p.hx += .24; p.sp += .12; p.sm = -.8; p.br = .5; p.lax *= .5; p.rax *= .5; } else if (o.mood > 76) { p.sm = .9; if (a === 'walk') p.y += Math.abs(sin((o.ph || 0) * PI * 2)) * .035; }
  }
  if (o.bank && !p.lie) p.tilt -= o.bank;
  const arms = (lx, rx, lf, rf, lz = .09, rz = .09) => { p.lax = lx; p.rax = rx; p.lfx = lf; p.rfx = rf; p.laz = lz; p.raz = rz; };
  switch (b || (['idle', 'walk', 'sit', 'floor'].includes(a) ? '' : a)) {
    case 'talk': p.rax = -.55 + sin(t * 2.3) * .3; p.rfx = -1.2 + sin(t * 3.1) * .4; p.raz = .25 + sin(t * 1.9) * .15; p.lfx = -.7 + sin(t * 2) * .2; p.mo = Math.max(0, sin(t * 9) * .5 + sin(t * 5.3) * .4); p.hx = sin(t * 2.6) * .08; p.hz = sin(t * 1.4) * .08; p.hy = 0; sm(.6); break;
    case 'listen': p.hx = .06 + Math.max(0, sin(t * 2.2)) * .1; p.hz = .1; p.hy = 0; sm(.5); break;
    case 'laugh': p.sp = .12 + sin(t * 14) * .035; p.hx = -.2 + sin(t * 14) * .04; p.mo = .8; sm(1); arms(-.5, -.6, -1.5, -1.5, .15, .15); p.eye = .3; p.hy = 0; break;
    case 'tell': p.lax = -.9 + sin(t * 1.3) * .4; p.rax = -.9 + sin(t * 1.3 + 2) * .4; p.laz = .5 + sin(t * 1.1) * .4; p.raz = .5 + sin(t * 1.1 + 1) * .4; p.lfx = p.rfx = -.8; p.mo = Math.max(0, sin(t * 8) * .6); p.br = .5; p.hy = sin(t * .8) * .4; sm(.7); break;
    case 'read': arms(-.62, -.62, -1.35, -1.35, -.06, -.06); p.hx = .32; p.hy = sin(t * 1.3) * .1; sm(.4); break;
    case 'write': arms(-.6, -.75 + sin(t * 6) * .02, -1.0, -.95, .1, .02 + sin(t * 5) * .06); p.hx = .36; p.sp = .16; p.hy = 0; break;
    case 'eat': p.lax = -.5; p.lfx = -1.15; { const u = Math.max(0, sin(t * 2.4)); p.rax = -.55 - u * .5; p.rfx = -1.2 - u * 1.05; p.raz = .06; p.mo = u > .8 ? .6 : Math.abs(sin(t * 9)) * .25; } p.hx = .1; p.hy = 0; sm(.6); break;
    case 'drink': p.rax = -1.0 - Math.max(0, sin(t)) * .25; p.rfx = -1.7 - Math.max(0, sin(t)) * .3; p.hx = -Math.max(0, sin(t)) * .2; p.eye = .6; break;
    case 'cook': arms(-.5, -.75 + sin(t * 4) * .14, -1.0, -.85, .12, .1 + cos(t * 4) * .14); p.hx = .26; p.sp = .07; p.hy = 0; break;
    case 'paint': arms(-.2, -1.05 + sin(t * 2.1) * .25, -1.3, -.6 + sin(t * 3) * .1, .12, .1 + sin(t * 1.4) * .25); p.hy = sin(t * .8) * .15; p.hx = .02; sm(.5); break;
    case 'strum': arms(-.5, -.45, -1.6, -1.45 + sin(t * 9) * .1, .35, .05 + sin(t * 9) * .1); p.lay = .3; p.hz = sin(t * 2) * .12; p.hx = .12; sm(.8); p.sz = sin(t * 2) * .05; break;
    case 'harp': arms(-1.1 + sin(t * 3) * .12, -1.0 + sin(t * 3.4 + 1) * .15, -.7 + sin(t * 5) * .12, -.75 + sin(t * 4.4) * .12, .02, .02); p.hz = .14; p.eye = .5; sm(.7); break;
    case 'drum': arms(-.7 - Math.max(0, sin(t * 11)) * .4, -.7 - Math.max(0, -sin(t * 11)) * .4, -1.1, -1.1, .15, .15); p.hx = .1 + sin(t * 11) * .08; sm(1); break;
    case 'wave': p.raz = 2.55 + sin(t * 9) * .28; p.rfx = -.35; sm(1); p.hy = 0; break;
    case 'call': arms(-1.3, -1.3, -2.1, -2.1, .3, .3); p.mo = .8; p.hx = -.12; break;
    case 'cheer': p.laz = 2.6 + sin(t * 12) * .15; p.raz = 2.6 - sin(t * 12) * .15; p.lfx = p.rfx = -.3; p.mo = .7; sm(1); p.hx = -.15; break;
    case 'five': { const q = t * .7 % 1, u = q < .35 ? q / .35 : q < .5 ? 1 : 0; p.rax = -.5 - u * 1.9; p.rfx = -.7 + u * .5; p.raz = .1; sm(1); p.mo = u; p.hy = 0; break; }
    case 'count': arms(-1.75, -1.75, -1.95, -1.95, .12, .12); p.lay = p.ray = -.45; p.hx = .28; p.eye = .05; p.hy = 0; break;
    case 'shade': p.rax = -1.95; p.rfx = -1.75; p.ray = -.5; p.raz = .1; p.hy = sin(t * 1.5) * .8; p.lean = .08; break;
    case 'clap': { const u = .12 + Math.abs(sin(t * 8)) * .22; arms(-1.0, -1.0, -.95, -.95, -.18 + u, -.18 + u); p.lay = -.5; p.ray = -.5; sm(1); break; }
    case 'think': p.rax = -.75; p.rfx = -2.2; p.raz = -.05; p.lax = -.45; p.lfx = -1.5; p.laz = -.15; p.hx = .12; p.hz = .12; p.br = .4; sm(.1); break;
    case 'point': p.rax = -1.45; p.rfx = -.05; p.raz = .1; p.br = -.3; break;
    case 'sad': p.hx = .45; p.sp = .16; arms(.05, .05, -.1, -.1); p.br = .9; sm(-1); p.eye = .6; p.hy = 0; break;
    case 'angry': arms(-.62, -.72, -1.75, -1.65, -.2, -.24); p.br = -1; sm(-.7); p.hx = .06; p.hy = sin(t * 3) * .1; break;
    case 'argue': p.rax = -1.1 + sin(t * 7) * .18; p.rfx = -.7; p.lfx = -1.7; p.laz = .5; p.mo = Math.abs(sin(t * 8)) * .8; p.br = -1; sm(-.8); p.hx = .08; p.hy = 0; break;
    case 'hug': arms(-1.35, -1.25, -.75, -.8, .28, .28); p.lay = -.7; p.ray = -.7; p.hz = .22; p.eye = .06; p.sp = .1; sm(1); p.hy = .2; break;
    case 'pet': p.rax = -.95 + sin(t * 3.4) * .22; p.rfx = -.35; p.raz = .05; p.lax = -.5; p.lfx = -.9; p.hx = .3; p.sp = .22; p.hy = 0; sm(1); break;
    case 'offer': arms(-.9, -1.05, -.75, -.4, .05, .02); p.hx = .22; p.hy = 0; sm(.8); break;
    case 'cuddle': arms(-.95, -.95, -1.45, -1.45, .1, .1); p.lay = -.5; p.ray = -.5; p.hx = .35; p.hz = .15 + sin(t * 1.6) * .08; p.sz = sin(t * 1.6) * .06; sm(1); p.eye = .4; p.hy = 0; break;
    case 'brush': p.rax = -1.0 + sin(t * 3) * .35; p.rfx = -.4; p.lax = -.9; p.lfx = -.5; p.hx = .25; p.sp = .15; p.hy = 0; sm(.8); break;
    case 'throw': { const q = t * .55 % 1; p.rax = q < .3 ? 1.0 - q * 2 : q < .45 ? -2.4 : -.6; p.rfx = q < .3 ? -1.4 : -.2; p.tw = q < .3 ? -.4 : .3; p.lax = -.5; sm(1); p.hy = 0; break; }
    case 'dig': { const u = sin(t * 3.4); arms(-1.1 - u * .55, -1.0 - u * .55, -.4, -.5, .0, .0); p.sp = .25 + u * -.18; p.hx = .2; p.lean = .1; p.hy = 0; break; }
    case 'water': arms(-.75, -1.0 + sin(t * 1.6) * .1, -.8, -.45, .05, .05); p.tw = sin(t * 1.1) * .25; p.hx = .3; p.hy = 0; break;
    case 'pick': arms(-1.0 + sin(t * 3) * .3, -1.0 - sin(t * 3) * .3, -.4, -.4, .08, .08); p.hx = .3; p.sp = .3; p.hy = 0; break;
    case 'wash': arms(-1.0 + sin(t * 6) * .15, -1.0 - sin(t * 6) * .15, -.9, -.9, .0, .0); p.hx = .2; p.sp = .15; p.hy = 0; break;
    case 'scrub': p.lax = -1.3; p.lfx = -.6; p.rax = -.7 + sin(t * 8) * .3; p.rfx = -1.5; p.hz = sin(t * 4) * .1; p.eye = .4; sm(.8); break;
    case 'sweep': { const u = sin(t * 3.6); arms(-.75 + u * .1, -.6 + u * .1, -.9, -.75, .05 + u * .2, .05 - u * .2); p.tw = u * .3; p.hx = .28; p.sp = .1; p.hy = 0; break; }
    case 'cast': arms(-1.9 + sin(t * 2.2) * .15, -1.9 - sin(t * 2.2) * .15, -.45, -.45, .35, .35); p.hx = -.2; p.br = .5; p.eye = .8; p.sp = -.08; break;
    case 'scope': arms(-1.35, -1.4, -1.35, -1.35, .02, .02); p.hx = -.12; p.sp = .1; p.eye = .5; p.hy = 0; break;
    case 'chess': { const u = clamp(sin(t * .8) * 3); p.rax = -.6 - u * .55; p.rfx = -1.4 + u * .7; p.lax = -.6; p.lfx = -2.1; p.laz = -.1; p.hx = .24; p.hy = 0; p.br = -.2; break; }
    case 'spar': { const u = sin(t * 6.5); arms(-1.1 + u * .7, -.9 - u * .6, -.9, -.7 + u * .3, .1, .15); p.ltx = -.4; p.lsx = .5; p.rtx = .35; p.rsx = .3; p.tw = u * .35; p.y = -.06; p.br = -.5; sm(.6); p.hy = 0; break; }
    case 'bow': arms(-1.5, -1.45, -.05, -2.0 + (t * .5 % 1 > .8 ? .8 : 0), .75, .55); p.hy = 1.1; p.br = -.3; break;
    case 'roast': p.rax = -.95; p.rfx = -.35 + sin(t * 1.2) * .08; p.lax = -.4; p.lfx = -.9; p.hx = .15; sm(.8); break;
    case 'yawn': p.mo = clamp(sin(t * 1.1) * 1.4) * .9; p.eye = 1 - p.mo; p.laz = 1.2 + p.mo * 1.1; p.lfx = -1.4; p.rax = -1.2 * p.mo; p.rfx = -2 * p.mo - .2; p.hx = -.2 * p.mo; break;
    case 'whistle': p.rax = -1.0; p.rfx = -2.35; p.raz = -.15; p.mo = .3; sm(-.2); p.hx = -.05; break;
    case 'carry': arms(-.85, -.85, -1.0, -1.0, .06, .06); break;
    case 'meditate': arms(-.35, -.35, -.75, -.75, .5, .5); p.eye = .05; p.hy = 0; sm(.6); break;
    case 'shiver': arms(-.7, -.7, -1.9, -1.9, -.18, -.18); p.sz = sin(t * 30) * .015; p.hx = .2; p.hy = sin(t * 30) * .03; break;
    case 'reins': p.lfx = p.rfx = -.85 + sin(t * 5) * .06; break;
  }
  return p;
}

export class Person {
  constructor(look) { Object.assign(this, buildPerson(look)); this.look = look; this.p = { ...REST }; this.blinkAt = 1; this.scale = 1; }
  update(dt, t, name, o = {}) {
    const want = personPose(name, t, o), p = this.p, B = this.bone, f = 1 - Math.exp(-dt * (o.snap ? 60 : 10)), fast = 1 - Math.exp(-dt * 24), go = /^(walk|run|dance|jump)/.test(name);
    for (const n of NUMS) { if (n === 'turn') { let d = want.turn - p.turn; d -= Math.round(d / (PI * 2)) * PI * 2; p.turn += d * f; } else p[n] += (want[n] - p[n]) * (go ? fast : f); }
    this.blinkAt -= dt; if (this.blinkAt < 0) this.blinkAt = 1.8 + Math.random() * 3.5;
    const eye = this.blinkAt < .12 ? .06 : p.eye, L = p.lie;
    B.hips.position.set(0, mixN(HIP + p.y, .1, L), mixN(p.z, -HIP, L)); // lying: head toward -z ... turned below
    B.hips.rotation.set(p.lean - L * PI / 2, p.turn, p.tilt, 'YXZ');
    B.spine.rotation.set(p.sp * .5, p.tw * .5, p.sz * .5); B.chest.rotation.set(p.sp * .5, p.tw * .5, p.sz * .5);
    B.neck.rotation.set(p.hx * .35 - p.lean * .5, p.hy * .4, p.hz * .4); B.head.rotation.set(p.hx * .65 - p.lean * .3, p.hy * .6, p.hz * .6);
    B.armL.rotation.set(p.lax, p.lay, p.laz, 'XZY'); B.armR.rotation.set(p.rax, -p.ray, -p.raz, 'XZY');
    B.foreL.rotation.set(p.lfx, 0, 0); B.foreR.rotation.set(p.rfx, 0, 0);
    B.legL.rotation.set(p.ltx - p.lean * (1 - L), 0, p.ltz); B.legR.rotation.set(p.rtx - p.lean * (1 - L), 0, -p.rtz);
    B.shinL.rotation.x = p.lsx; B.shinR.rotation.x = p.rsx; B.footL.rotation.x = p.lf - (p.ltx + p.lsx) * .35 * (1 - L); B.footR.rotation.x = p.rf - (p.rtx + p.rsx) * .35 * (1 - L);
    B.eyeL.scale.y = B.eyeR.scale.y = Math.max(.08, eye);
    B.browL.rotation.z = -p.br * .3; B.browR.rotation.z = p.br * .3; B.browL.position.y = B.browL.userData.at.y + Math.abs(p.br) * .006 * Math.sign(p.br + .2); B.browR.position.y = B.browL.position.y;
    B.mouth.scale.set(1 + p.sm * .25 - p.mo * .35, (p.sm < 0 ? -1 : 1) * (1 + Math.abs(p.sm) * .4) + p.mo * 2.6, 1);
    B.pony1.rotation.x = sin(t * 2) * .06 - p.lean * .5 + (go ? sin(t * 12) * .12 : 0); B.pony2.rotation.x = sin(t * 2 - 1) * .08 + (go ? sin(t * 12 - 1) * .15 : 0);
    B.tail1.rotation.set(L ? .9 : 0, sin(t * 1.4) * .25, 0); B.tail2.rotation.y = sin(t * 1.4 - .8) * .3; B.tail3.rotation.y = sin(t * 1.4 - 1.6) * .35;
  }
  spot(name, out = new T.Vector3()) {
    if (name === 'head') return out.set(0, .36, 0).applyMatrix4(this.bone.head.matrixWorld);
    if (name === 'mouth') return out.set(0, .02, .14).applyMatrix4(this.bone.head.matrixWorld);
    return out.set(0, 0, 0).applyMatrix4(this.bone.handR.matrixWorld);
  }
  dispose() { this.mesh.geometry.dispose(); this.mesh.skeleton.dispose(); }
}
