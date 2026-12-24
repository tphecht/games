// The characters of Rainbow House: little round children and plush pets. Everything is modelled here; only the poses
// (how somebody walks, eats, waves) come from violet/wildhearth. Lengths are in meters before the character is scaled.
import * as T from '../../violet/wildhearth/lib/three.js';
import { Shape, col, mix, clamp, smooth, mixN } from '../../violet/wildhearth/geo.js';

const PI = Math.PI, sin = Math.sin, cos = Math.cos;
const bump = (x, at, wide) => Math.exp(-(((x - at) / wide) ** 2));
const glow = (c, t = .3) => { const q = col(c).clone(); q.r += (q.r * .6 + .02) * t; q.g += (q.g * .6 + .016) * t; q.b += (q.b * .6 + .02) * t; return q; }; // brighter, but still the same color
const shade = (c, t = .3) => mix(c, '#7a2f6a', t); // shadows are plum colored, never grey

// Soft and matte, like a toy, with a little light round the edge
let toy;
export const toyMat = () => toy ||= (() => {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .72, side: T.DoubleSide });
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float rim = pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 2.5);\noutgoingLight += diffuseColor.rgb * (rim * .3 + .1);\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'toy'; return m;
})();

// A ball that can be pushed out of shape: form(x, y, z) gives how much wider, taller and deeper it is in that direction
function blob(s, c, r, color, o = {}) {
  const n = o.n || 36, k = o.k || 24, rows = [], form = o.form || (() => [1, 1, 1]);
  for (let j = 0; j <= k; j++) {
    const row = [], p = j / k * PI;
    for (let i = 0; i <= n; i++) { const t = i / n * PI * 2, x = sin(p) * sin(t), y = -cos(p), z = sin(p) * cos(t), f = form(x, y, z); row.push(s.vert(c[0] + x * r[0] * f[0], c[1] + y * r[1] * f[1], c[2] + z * r[2] * f[2], typeof color === 'function' ? color(x, y, z) : color)); }
    s.seams.push([row[0], row[n]]); rows.push(row);
  }
  s.seams.push(rows[0], rows[k]);
  for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) { if (j) s.tri(rows[j][i], rows[j][i + 1], rows[j + 1][i + 1]); s.tri(rows[j][i], rows[j + 1][i + 1], rows[j + 1][i]); }
}
// Points on a ball: az goes round to the side, el goes up. facing() draws something lying flat on that spot.
const dirOf = (az, el) => [sin(az) * cos(el), sin(el), cos(az) * cos(el)];
const onBall = (c, r, az, el, out = 0, form) => { const d = dirOf(az, el), f = form ? form(...d) : [1, 1, 1]; return d.map((v, i) => c[i] + v * (r[i] * f[i] + out)); };
const facing = (s, p, az, el, fn) => s.at(...p, fn, { ry: az, rx: -el });
const tube = (s, pts, r, c, o = {}) => s.loft(pts.map((p, i) => ({ p, r: i && i < pts.length - 1 ? r : r * .55 })), { n: 7, k: 3, c, ...o });

// A big dark shiny eye. Closed, it is squeezed flat into a sleeping line.
function eye(s, w, h, color, lash = 0) {
  const d = w * .5;
  s.ball(0, 0, 0, w, (x, y) => mix('#24142c', color, clamp(-y * 1.15 - .02) * .85), { ry_: h, rz_: d, n: 20, k: 12 });
  s.ball(-w * .3, h * .38, d * .8, w * .36, '#ffffff', { ry_: h * .3, rz_: d * .3, n: 12, k: 8, flat: 1 });
  s.ball(w * .34, -h * .38, d * .8, w * .17, '#ffffff', { ry_: h * .14, rz_: d * .25, n: 10, k: 6, flat: 1 });
  if (lash) for (const q of [0, 1]) tube(s, [[lash * w * .8, h * (.52 - q * .3), d * .5], [lash * w * 1.22, h * (.72 - q * .28), d * .25], [lash * w * 1.5, h * (.98 - q * .26), 0]], w * .1, '#24142c');
}
// The same eye when it is closed: a soft curve. shut() swaps the two
const lidOf = (s, w, h) => tube(s, [-1, -.5, 0, .5, 1].map(q => [q * w * 1.05, -h * .1 - (1 - q * q) * h * .32, w * .42 - Math.abs(q) * w * .22]), w * .15, '#3a1f36');
export function shut(B, closed) { for (const n of ['L', 'R']) { B['eye' + n].scale.setScalar(closed ? .001 : 1); B['lid' + n].scale.setScalar(closed ? 1 : .001); } }
const bonesOf = list => { const bones = [], index = {}, at = {}; for (const [name, parent, x, y, z] of list) { const b = new T.Bone(), p = parent ? at[parent] : [0, 0, 0]; b.name = name; at[name] = [x, y, z]; b.position.set(x - p[0], y - p[1], z - p[2]); index[name] = bones.length; bones.push(b); if (parent) bones[index[parent]].add(b); } return { bones, index }; };
// Puts a new body into the mesh of an old one
function wear(mesh, s, bones) {
  mesh.geometry.dispose(); mesh.skeleton?.dispose(); mesh.geometry = s.build(true); mesh.material = toyMat(); mesh.position.set(0, 0, 0); mesh.rotation.set(0, 0, 0); mesh.scale.setScalar(1);
  for (const c of [...mesh.children]) mesh.remove(c); mesh.add(bones[0]); mesh.updateMatrixWorld(true); mesh.bind(new T.Skeleton(bones));
  const bone = {}; for (const b of bones) { bone[b.name] = b; b.userData.at = b.position.clone(); } return bone;
}

// ---------- Children ----------
export const KID = { size: .9, hip: .42, neck: .85, head: [0, 1.125, .015], r: [.315, .285, .29] };
const HC = KID.head, HR = KID.r;
// Round at the top, full at the cheeks, and a small soft chin
const headForm = (x, y, z) => [1 + .06 * bump(y, -.25, .35) + .09 * bump(y, -.72, .3), y < 0 ? .97 : 1, 1 + (z > 0 ? .03 * bump(y, -.35, .4) + .05 * bump(y, -.75, .3) : -.02)];
const face = (az, el, out) => onBall(HC, HR, az, el, out, headForm);

// c1 and c2 are the colors of the clothes; outfit and style are the names in Wildhearth's lists
export function kidBody(mesh, { skin, hair, eyes, c1, c2, outfit, style }) {
  const girly = !['short', 'spiky'].includes(style), long = style === 'long';
  const list = [['hips', null, 0, .42, 0], ['spine', 'hips', 0, .5, 0], ['chest', 'spine', 0, .62, 0], ['neck', 'chest', 0, .8, 0], ['head', 'neck', 0, KID.neck, 0], ['mouth', 'head', ...face(0, -.42)], ['open', 'head', ...face(0, -.45)]];
  const hang = style === 'tail' ? [[0, 1.24, -.27], [0, 1.05, -.42]] : [[0, 1.0, -.2], [0, .8, -.19]];
  list.push(['skirtF', 'hips', 0, .56, 0], ['skirtB', 'hips', 0, .56, 0], ['pony1', 'head', ...hang[0]], ['pony2', 'pony1', ...hang[1]]);
  for (const [n, x] of [['L', 1], ['R', -1]]) list.push(['eye' + n, 'head', ...face(x * .47, -.13)], ['lid' + n, 'head', ...face(x * .47, -.13)], ['brow' + n, 'head', ...face(x * .47, .22)], ['arm' + n, 'chest', x * .125, .745, 0], ['fore' + n, 'arm' + n, x * .13, .62, 0], ['hand' + n, 'fore' + n, x * .133, .495, 0], ['leg' + n, 'hips', x * .078, .41, 0], ['shin' + n, 'leg' + n, x * .08, .235, 0], ['foot' + n, 'shin' + n, x * .082, .06, 0]);
  const { bones, index } = bonesOf(list), s = new Shape(index), up = [0, 0, 1], white = '#fffaf4', tone = col(skin), blush = mix(skin, '#ff5f7a', .16 + .3 * tone.g), gown = outfit === 'robe', dress = outfit === 'dress' || gown, bib = outfit === 'vest';

  // Legs, socks and round shoes
  const trousers = bib ? c1 : dress ? null : c2, shoe = dress ? c2 === '#ffffff' ? '#ff7eb6' : c2 : bib ? '#ff6b6b' : '#ffffff', sole = shoe === '#ffffff' ? '#ff7eb6' : white;
  for (const [n, x] of [['L', 1], ['R', -1]]) {
    const L = 'leg' + n, S = 'shin' + n, X = x * .08;
    s.loft([{ p: [X * .9, .45, 0], r: .066, b: L }, { p: [X, .34, 0], r: .068, b: L }, { p: [X, .235, 0], r: .058, b: S }, { p: [X, .15, 0], r: .053, b: S }, { p: [X, .05, 0], r: .05, b: S }], { n: 18, k: 4, c: skin, up });
    if (trousers) s.loft([{ p: [X * .9, .47, 0], r: .082, b: L }, { p: [X, .34, 0], r: .086, b: L }, { p: [X, .235, 0], r: .08, b: S }, ...(bib ? [{ p: [X, .13, 0], r: .076, b: S }, { p: [X, .115, 0], r: .066, b: S, c: shade(trousers) }] : [{ p: [X, .22, 0], r: .066, b: S, c: shade(trousers) }])], { n: 18, k: 3, c: trousers, up });
    else s.loft([{ p: [X, .16, 0], r: .056, b: S }, { p: [X, .145, 0], r: .064, b: S }, { p: [X, .05, 0], r: .056, b: S }], { n: 18, k: 2, c: white, up });
    s.on('foot' + n, () => { blob(s, [X * 1.04, .058, .028], [.07, .062, .1], shoe, { n: 20, k: 14, form: (a, b) => [1, b < 0 ? .8 : 1, 1] }); s.loft([{ p: [X * 1.04, .004, .028], rx: .066, ry: .094 }, { p: [X * 1.04, .022, .028], rx: .073, ry: .103 }], { n: 22, k: 1, c: sole, up }); if (dress) s.ball(X * 1.04, .108, .075, .017, white, { n: 8, k: 6 }); });
  }
  // A little egg of a body
  const shirt = bib ? (c2 === c1 ? white : c2) : c1;
  s.loft([{ p: [0, .36, 0], rx: .09, ry: .075, b: 'hips' }, { p: [0, .4, .003], rx: .146, ry: .125, b: 'hips' }, { p: [0, .48, .008], rx: .16, ry: .14, b: 'hips' }, { p: [0, .58, .006], rx: .15, ry: .128, b: 'spine' }, { p: [0, .68, 0], rx: .135, ry: .11, b: 'chest' }, { p: [0, .755, 0], rx: .11, ry: .092, b: 'chest' }, { p: [0, .8, 0], rx: .066, ry: .064, b: 'chest' }], {
    n: 30, k: 5, c: shirt, up, paint: (side, al, c, sn) => { if (dress) return c; if (!bib) return al < .32 ? col(trousers) : c; const y = al * 6; return y < 3.1 || side < .16 && y < 4.35 || Math.abs(Math.abs(sn) - .52) < .16 && y > 3 ? col(c1) : c; } });
  s.loft([{ p: [0, .77, 0], r: .055, b: 'chest' }, { p: [0, .9, 0], r: .055, b: 'head' }], { n: 14, k: 2, c: shade(skin, .12), up });
  s.on('chest', () => { // a collar, and something nice on the front
    s.loft([{ p: [0, .762, .004], rx: .1, ry: .09 }, { p: [0, .79, .002], rx: .085, ry: .08 }, { p: [0, .806, 0], r: .062 }], { n: 24, k: 2, c: dress ? white : mix(shirt, '#ffffff', .45), up, open: 1 });
    if (bib) for (const x of [1, -1]) s.ball(x * .062, .7, .104, .016, '#ffd24a', { rz_: .01, n: 10, k: 6 });
    else if (!dress) s.at(0, .635, .118, () => heart(s, .042, white), { rx: -.12 });
  });
  if (dress) {
    const hem = gown ? .035 : .235, rings = gown ? [[.6, .15, .13], [.52, .178, .158], [.4, .215, .2], [.22, .262, .252], [hem + .035, .3, .29], [hem, .285, .275]] : [[.6, .15, .13], [.53, .186, .168], [.43, .235, .222], [.32, .272, .262], [hem + .02, .285, .275], [hem, .265, .255]];
    const from = s.pos.length / 3; s.loft(rings.map(([y, rx, ry], i) => ({ p: [0, y, .002], rx, ry, b: 'hips', c: i === 5 ? shade(c1) : c1 })), { n: 48, k: 3, c: c1, up, open: 1, paint: (sd, al, c, sn) => { const a = Math.atan2(sn, 1 - sd * 2), edge = (gown ? .74 : .72) + .045 * Math.abs(sin(a * 6)); return al > edge && al < .97 ? col(c2) : mix(c, '#ffffff', al * .12 + .05 * cos(a * 12)); } });
    for (let i = from; i < s.pos.length / 3; i++) { const t = clamp((.57 - s.pos[i * 3 + 1]) / (.57 - hem) * 1.8), l = smooth(clamp(.5 + s.pos[i * 3 + 2] * 2.6)), w = smooth(t); s.si.splice(i * 4, 4, index.hips, index.skirtF, index.skirtB, 0); s.sw.splice(i * 4, 4, 1 - w, w * l, w * (1 - l), 0); }
    s.on('spine', () => { s.loft([{ p: [0, .575, .004], rx: .158, ry: .137 }, { p: [0, .595, .004], rx: .161, ry: .139 }, { p: [0, .615, .004], rx: .153, ry: .13 }], { n: 30, k: 2, c: c2, up, open: 1 }); for (const x of [1, -1]) s.ball(x * .036, .596, .142, .034, c2, { ry_: .027, rz_: .016, rz: x * .25, n: 12, k: 8 }); s.ball(0, .596, .15, .015, mix(c2, '#ffffff', .4), { n: 10, k: 7 }); });
    s.on('spine', () => { for (const x of [1, -1]) s.ball(x * .06, .6, -.145, .055, c2, { ry_: .04, rz_: .022, rz: x * .3, n: 12, k: 8 }); });
  }
  // Arms, short sleeves and mitten hands
  for (const [n, x] of [['L', 1], ['R', -1]]) {
    const A = 'arm' + n, F = 'fore' + n, puff = dress ? .072 : .058;
    s.loft([{ p: [x * .1, .752, 0], r: .04, b: A }, { p: [x * .128, .73, 0], r: .046, b: A }, { p: [x * .13, .62, 0], r: .041, b: F }, { p: [x * .133, .5, 0], r: .037, b: F }], { n: 16, k: 4, c: skin, up });
    if (gown) s.loft([{ p: [x * .13, .66, 0], r: .052, b: A }, { p: [x * .13, .62, 0], r: .052, b: F }, { p: [x * .133, .535, 0], r: .052, b: F }, { p: [x * .133, .525, 0], r: .04, b: F }], { n: 16, k: 3, c: mix(c1, '#ffffff', .35), up });
    s.on(A, () => { s.loft([{ p: [x * .085, .772, 0], r: .035 }, { p: [x * .118, .75, 0], r: puff }, { p: [x * .13, .695, 0], r: puff * 1.04 }, { p: [x * .131, .655, 0], r: puff * .94 }, { p: [x * .131, .65, 0], r: .044, c: shade(shirt) }], { n: 18, k: 3, c: shirt, up }); if (dress) s.loft([{ p: [x * .131, .672, 0], r: .066 }, { p: [x * .131, .652, 0], r: .064 }], { n: 18, k: 1, c: c2, up, open: 1 }); });
    s.on('hand' + n, () => { blob(s, [x * .134, .472, .002], [.041, .047, .045], skin, { n: 16, k: 12 }); s.ball(x * .118, .485, .038, .017, skin, { ry_: .023, flat: 1, n: 10, k: 7 }); });
  }

  // The head, with the blush painted on
  const bl = dirOf(.74, -.36);
  s.on('head', () => {
    blob(s, HC, HR, (x, y, z) => { const d = Math.hypot(Math.abs(x) - bl[0], (y - bl[1]) * 1.3, z - bl[2]); return mix(mix(skin, shade(skin, .12), clamp(-y - .55) * 1.4), blush, smooth(clamp(1.15 - d / .23)) * .8); }, { n: 48, k: 30, form: headForm });
    s.ball(...face(0, -.225, .001), .02, mix(skin, '#ff6a6a', .16), { ry_: .015, rz_: .013, flat: 1, n: 12, k: 8 });
    for (const x of [1, -1]) { const p = face(x * 1.56, -.13, -.004); s.ball(...p, .036, skin, { ry_: .056, rz_: .046, flat: 1, n: 14, k: 10 }); s.ball(p[0] + x * .02, p[1], p[2] + .014, .02, blush, { ry_: .033, rz_: .026, flat: 1, n: 10, k: 8 }); }
  });
  for (const [n, x] of [['L', 1], ['R', -1]]) {
    s.on('eye' + n, () => facing(s, face(x * .47, -.13, -.008), x * .4, -.05, () => eye(s, .046, .064, eyes, girly ? x : 0))); s.on('lid' + n, () => facing(s, face(x * .47, -.13, -.003), x * .4, -.05, () => lidOf(s, .05, .064)));
    s.on('brow' + n, () => tube(s, [-1, 0, 1].map(i => face(x * (.47 + i * .13), .235 - i * i * .045 + (i * .01), .004)), .0085, mix(hair, '#3a1f30', .35)));
  }
  s.on('mouth', () => tube(s, [-2, -1, 0, 1, 2].map(i => face(i * .088, -.475 + i * i * .03, .002)), .0085, mix(skin, '#8a1f3a', .78)));
  s.on('open', () => facing(s, face(0, -.46, -.004), 0, -.4, () => { s.ball(0, 0, 0, .05, '#8a2440', { ry_: .042, rz_: .02, flat: 1, n: 18, k: 12 }); s.ball(0, -.017, .011, .03, '#ff8fa3', { ry_: .019, rz_: .014, flat: 1, n: 12, k: 8 }); }));
  hairOn(s, style, hair, girly);
  mesh.userData.long = long; return wear(mesh, s, bones);
}
function heart(s, r, c) { for (const x of [1, -1]) s.ball(x * r * .42, r * .25, 0, r * .56, c, { ry_: r * .72, rz_: r * .3, rz: x * -.7, flat: 1, n: 14, k: 10 }); }

function hairOn(s, style, c, girly) {
  const hi = glow(c, .5), lo = shade(c, .28), strand = (a, p) => mix(mix(hi, c, clamp(p * .9)), lo, clamp(p - 1.5) * .8 + .1 * (.5 + .5 * sin(a * 16)));
  // A thick rounded cap. reach(a) is how far down it comes on each side: 0 is the top of the head, 1.57 the middle
  const cap = (front, side, back, o = {}) => s.on('head', () => {
    const n = 64, k = 10, fat = o.fat ?? .1, rows = [];
    const reach = a => { const f = cos(a), e = smooth(clamp((1 - Math.abs(((a + PI) % (PI * 2)) - PI) / 1.05) * 1.6)), base = f > -.2 ? side : mixN(side, back, smooth(clamp((-f - .2) / .6))), m = ((a + PI) % (PI * 2)) - PI; return mixN(base, front + .1 * Math.abs(cos((m + (o.part || 0)) * (o.locks || 3.2))) + (o.sweep || 0) * m, e); };
    for (let j = 0; j <= k + 2; j++) { const row = []; for (let i = 0; i <= n; i++) {
      const a = i / n * PI * 2, R = reach(a), t = Math.min(1, j / k), p = t * R, d = [sin(a) * sin(p), cos(p), cos(a) * sin(p)], f = headForm(...d), puff = j > k ? j === k + 1 ? .45 : -.05 : fat * (1 - .35 * Math.pow(t, 6)) + .012 * cos(a * 16) * t;
      const q = j > k ? 1 + puff * fat * 1 : 1 + puff; row.push(s.vert(HC[0] + d[0] * HR[0] * f[0] * q, HC[1] + d[1] * HR[1] * f[1] * q + (j > k ? .006 : 0), HC[2] - .004 + d[2] * HR[2] * f[2] * q, j > k ? lo : strand(a, p)));
    } s.seams.push([row[0], row[n]]); rows.push(row); }
    s.seams.push(rows[0]); for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) s.quad(rows[j][i], rows[j + 1][i], rows[j + 1][i + 1], rows[j][i + 1]);
  });
  const H = (az, el, out = 0) => face(az, el, out);
  const lock = (pts, w, o = {}) => s.loft(pts.map((p, i) => ({ p, rx: w * (o.w?.[i] ?? 1), ry: w * (o.flat || .6) * (o.w?.[i] ?? 1), b: o.b?.[i] ?? 'head', c: mix(c, i % 2 ? hi : c, .35) })), { n: 14, k: 4, c, up: o.up || [0, 0, 1] });
  const temples = len => { for (const x of [1, -1]) lock([[x * .27, 1.27, .08], [x * .328, 1.13, .085], [x * .33, 1.12 - len * .6, .07], [x * .27, 1.12 - len, .075]], .085, { w: [.6, 1, .95, .2], flat: .42, up: [1, 0, 0] }); };
  const back = (rings, b) => s.loft(rings.map(([y, z, rx, ry], i) => ({ p: [0, y, z], rx, ry, b: b[i], c: i === rings.length - 1 ? lo : c })), { n: 40, k: 5, c, up: [0, 0, 1], paint: (sd, al, k, sn) => mix(k, lo, .16 * (.5 + .5 * sin(sn * 17))) });
  switch (style) {
    case 'short': cap(1.0, 1.42, 2.25, { sweep: .16, locks: 2.6 }); for (const [x, l] of [[-.03, .1], [.045, .085]]) lock([[x, 1.41, -.03], [x * 1.8, 1.47, -.02], [x * 3.2, 1.45 + l * .3, .03]], .034, { w: [1, .8, .2] }); break;
    case 'bob': cap(1.02, 1.62, 1.9, { locks: 4 }); back([[1.24, -.04, .2, .12], [1.08, -.09, .345, .21], [.95, -.075, .345, .205], [.875, -.07, .3, .17], [.88, -.07, .2, .1]], ['head', 'head', 'head', 'head', 'head']); temples(.2); break;
    case 'long': cap(1.0, 1.6, 1.9, { part: .5 }); back([[1.24, -.04, .2, .12], [1.05, -.12, .325, .16], [.85, -.17, .3, .1], [.66, -.19, .25, .085], [.53, -.185, .15, .06], [.49, -.18, .03, .02]], ['head', 'head', 'pony1', 'pony2', 'pony2', 'pony2']); temples(.34); break;
    case 'tail': cap(.98, 1.5, 2.3, { sweep: -.14 }); lock([[0, 1.27, -.26], [0, 1.3, -.37], [0, 1.17, -.45], [0, .97, -.44], [0, .84, -.38]], .11, { w: [.5, .95, 1.1, .85, .12], flat: .85, b: ['head', 'pony1', 'pony1', 'pony2', 'pony2'] }); s.on('head', () => s.ball(0, 1.285, -.3, .062, '#ff7eb6', { rz_: .035, n: 14, k: 9 })); temples(.12); break;
    case 'braids': cap(1.0, 1.58, 2.3, { part: .5 }); s.on('head', () => { for (const x of [1, -1]) { for (let i = 0; i < 4; i++) s.ball(x * (.315 + .012 * i), .985 - i * .083, .01 + i * .012, .064 - i * .005, i % 2 ? hi : c, { ry_: .055, n: 14, k: 10 }); s.ball(x * .352, .69, .05, .03, '#ff7eb6', { n: 10, k: 7 }); s.ball(x * .355, .645, .055, .044, c, { ry_: .05, n: 12, k: 8 }); } }); break;
    case 'curly': cap(1.0, 1.6, 1.9, { fat: .12 }); s.on('head', () => { for (let i = 0; i < 64; i++) { const y = 1 - (i + .5) / 64 * 1.5, a = i * 2.39996, r = Math.sqrt(1 - y * y), az = Math.atan2(sin(a), cos(a)), el = Math.asin(y); if (Math.abs(az) < 1.15 && el < .52 || el < -.35 && Math.abs(az) < 1.9) continue; s.ball(...H(az, el, .035), .088 + .014 * sin(i * 5), i % 3 ? c : hi, { n: 10, k: 7 }); } for (const x of [-.62, -.22, .2, .6]) s.ball(...H(x, .6, .025), .07, x > 0 ? hi : c, { n: 12, k: 9 }); }); break;
    case 'spiky': cap(.98, 1.42, 2.2, { locks: 4 }); s.on('head', () => { for (const [az, el, l] of [[0, 1.0, .1], [.75, .85, .1], [-.75, .85, .1], [1.5, .75, .09], [-1.5, .75, .09], [2.3, .8, .1], [-2.3, .8, .1], [3.14, .75, .1], [0, 1.5, .12], [2.7, .25, .08], [-2.7, .25, .08]]) { const p = H(az, el, .0), q = H(az, el, l * .7), e = H(az, el, l * 1.35); s.loft([{ p, r: .1 }, { p: q, r: .062 }, { p: [e[0], e[1] + .03, e[2] + .01], r: .016 }], { n: 14, k: 4, c, up: [.3, .2, .9] }); } }); break;
    case 'bun': cap(.98, 1.5, 2.3, { part: .5 }); s.on('head', () => { for (const x of [1, -1]) { const p = H(x * 1.35, .85, .075); blob(s, p, [.108, .102, .108], (a, b) => mix(b > .3 ? hi : c, lo, .1 * (.5 + .5 * sin(Math.atan2(b, a) * 7))), { n: 20, k: 14 }); s.ball(...H(x * 1.35, .85, .01), .075, '#ff7eb6', { ry_: .05, rz: x * -.7, n: 14, k: 8 }); } }); temples(.13); break;
  }
}

// How a child moves. Wildhearth's poses are for grown-ups, so the hips are put where short legs need them.
const SEAT = { sit: .47, floor: .13, kneel: .25, squat: .2, tub: .3, swim: .12 };
export function moveKid(body, want, dt, t, name, o) {
  const p = body.p, B = body.bone, f = 1 - Math.exp(-dt * (o.snap ? 60 : 10)), go = /^(walk|run|dance|jump)/.test(name), g = go ? 1 - Math.exp(-dt * 24) : f, legs = name.split('+')[0];
  for (const n in want) { if (n === 'turn') { let d = want.turn - p.turn; d -= Math.round(d / (PI * 2)) * PI * 2; p.turn += d * f; } else p[n] = (p[n] ?? want[n]) + (want[n] - (p[n] ?? want[n])) * g; }
  const seat = SEAT[legs] ?? KID.hip + want.y * (legs === 'ride' ? 0 : 1); body.hipY = (body.hipY ?? seat) + (seat - (body.hipY ?? seat)) * g;
  body.blinkAt -= dt; if (body.blinkAt < 0) body.blinkAt = 2 + Math.random() * 3.5; const closed = body.blinkAt < .12 || p.eye < .45, L = p.lie, arm = v => Math.min(1.95, v + .24 * (1 - L));
  B.hips.position.set(0, mixN(body.hipY, .17, L), mixN(p.z * .5, -.78, L)); B.hips.rotation.set(p.lean * .7 - L * PI / 2, p.turn, p.tilt, 'YXZ');
  B.spine.rotation.set(p.sp * .5, p.tw * .6, p.sz * .6); B.chest.rotation.set(p.sp * .5, p.tw * .5, p.sz * .5);
  B.neck.rotation.set(p.hx * .2 - p.lean * .3, p.hy * .4, p.hz * .5); B.head.rotation.set(p.hx * .5 - p.lean * .2, p.hy * .6, p.hz * .8 + (go ? sin((o.ph ?? t * 1.05) * PI * 2) * .05 : 0));
  B.armL.rotation.set(p.lax, p.lay * .7, arm(p.laz), 'XZY'); B.armR.rotation.set(p.rax, -p.ray * .7, -arm(p.raz), 'XZY'); B.foreL.rotation.x = p.lfx * .8; B.foreR.rotation.x = p.rfx * .8;
  const wide = legs === 'sit' || legs === 'ride' ? 0 : .02; B.legL.rotation.set(p.ltx * 1.05 - p.lean * .7 * (1 - L), 0, p.ltz + wide); B.legR.rotation.set(p.rtx * 1.05 - p.lean * .7 * (1 - L), 0, -p.rtz - wide);
  // The front of a skirt goes where the legs go, and lies over the lap when sitting
  const lap = { sit: -.95, floor: -1.0, ride: -.75, kneel: -.8, squat: -.95 }[legs], sf = lap ?? Math.min(p.ltx, p.rtx) * .62, sb = lap ? .5 : Math.max(p.ltx, p.rtx, 0) * .6; B.skirtF.rotation.x += (sf - B.skirtF.rotation.x) * g; B.skirtB.rotation.x += (sb - B.skirtB.rotation.x) * g;
  B.shinL.rotation.x = p.lsx; B.shinR.rotation.x = p.rsx; B.footL.rotation.x = p.lf - (p.ltx + p.lsx) * .35 * (1 - L); B.footR.rotation.x = p.rf - (p.rtx + p.rsx) * .35 * (1 - L);
  shut(B, closed);
  for (const [b, x] of [[B.browL, 1], [B.browR, -1]]) { b.rotation.z = x * -p.br * .22; b.position.y = b.userData.at.y + p.br * .012; }
  const open = clamp(p.mo * 1.15); B.open.scale.setScalar(open < .16 ? .001 : .45 + open * .6); B.mouth.scale.set(open < .16 ? 1 + Math.max(0, p.sm) * .15 : .001, p.sm < -.3 ? -.8 : .75 + Math.max(0, p.sm) * .5, 1);
  B.pony1.rotation.x = sin(t * 2) * .04 + Math.max(0, -p.hx) * .2 + (go ? sin(t * 11) * .07 : 0); B.pony2.rotation.x = sin(t * 2 - 1) * .06 + (go ? sin(t * 11 - 1) * .1 : 0);
}

// ---------- Pets ----------
// H height of the back, L length between the legs, R chest, W middle, P hips; neck [length, angle, thick below, thick above];
// head [size, snout, tip]; leg [thick, thin, paw]; tail [length, thick, angle, shape]. The walking of Wildhearth uses them too.
const kitty = { H: .2, L: .19, R: .1, W: .104, P: .108, neck: [.03, .95, .085, .08], head: [.158, .03, .05], leg: [.042, .036, .042], tail: [.3, .027, .95, 'thin'], ears: 'cat', whisk: 1, eye: [.5, -.06, .235, .3], muzzle: [.33, .22, .2, -.36] };
export const PETS = {
  cat: kitty, wingcat: { ...kitty, wings: 'feather', span: .36, tail: [.3, .04, .8, 'plume'] },
  dog: { H: .22, L: .21, R: .112, W: .11, P: .112, neck: [.04, .95, .095, .09], head: [.165, .06, .06], leg: [.05, .043, .05], tail: [.2, .036, .8, 'plume'], ears: 'flop', eye: [.5, 0, .2, .26], muzzle: [.45, .33, .42, -.34] },
  fox: { ...kitty, H: .21, head: [.155, .06, .04], tail: [.34, .085, .25, 'brush'], ears: 'tall', whisk: 0, socks: 1, eye: [.55, -.04, .21, .28], muzzle: [.34, .24, .44, -.38] },
  rabbit: { H: .165, L: .14, R: .1, W: .112, P: .12, neck: [.02, .95, .08, .075], head: [.15, .02, .04], leg: [.044, .037, .044], tail: [.05, .06, .6, 'puff'], ears: 'long', eye: [.62, 0, .215, .29], muzzle: [.3, .2, .17, -.34] },
  pony: { H: .5, L: .4, R: .185, W: .186, P: .19, neck: [.17, 1.05, .14, .115], head: [.225, .12, .1], leg: [.082, .066, .074], tail: [.46, .085, -.95, 'hair'], ears: 'cat', mane: 1, hoof: 1, eye: [.8, .05, .2, .28], muzzle: [.56, .43, .55, -.42] },
  unicorn: { H: .52, L: .4, R: .175, W: .172, P: .18, neck: [.2, 1.1, .13, .11], head: [.22, .12, .1], leg: [.076, .06, .068], tail: [.5, .085, -.9, 'hair'], ears: 'cat', mane: 1, hoof: 1, horns: 'one', eye: [.8, .05, .2, .28], muzzle: [.54, .42, .52, -.42] },
  giraffe: { H: .6, L: .36, R: .17, W: .165, P: .165, neck: [.5, 1.3, .115, .085], head: [.185, .12, .1], leg: [.066, .054, .062], tail: [.32, .02, -1.0, 'tuft'], ears: 'cat', hoof: 1, eye: [.78, .08, .21, .29], muzzle: [.56, .42, .6, -.4] },
  ember: { H: .33, L: .32, R: .165, W: .172, P: .172, neck: [.12, 1.1, .125, .115], head: [.21, .1, .1], leg: [.08, .066, .074], tail: [.44, .1, -.05, 'heart'], ears: 'none', wings: 'bat', span: .62, eye: [.68, .06, .21, .29], muzzle: [.62, .42, .5, -.36] },
  owl: { bird: 1, H: .15, L: .04, R: .14, W: .145, P: .13, neck: [.015, 1.3, .12, .115], head: [.15, .01, .06], leg: [.026, .022, .03], tail: [.1, .05, -.35, 'fan'], ears: 'tuft', beak: 1, wings: 'feather', span: .3, eye: [.44, .02, .23, .27] },
};
const petHead = k => { const [nl, na] = k.neck, r = k.head[0]; return [0, k.H + k.R * .35 + sin(na) * nl + r * .5, k.L / 2 + k.R * .35 + cos(na) * nl + r * .2]; };
const petNeck = (k, t) => [0, k.H + k.R * .35 + sin(k.neck[1]) * k.neck[0] * t, k.L / 2 + k.R * .35 + cos(k.neck[1]) * k.neck[0] * t];

export function petBody(mesh, k, C, kind, bone) {
  const bones = mesh.skeleton.bones, index = {}; for (const n of ['lidL', 'lidR']) { const b = new T.Bone(); b.name = n; b.userData.at = new T.Vector3(); bones.push(b); bones.find(q => q.name === 'head').add(b); }
  bones.forEach((b, i) => { index[b.name] = i; b.scale.setScalar(1); b.rotation.set(0, 0, 0); b.position.copy(b.userData.at); });
  const s = new Shape(index), c = C.base, belly = C.belly, [hr] = k.head, HC = petHead(k), HR = [hr * 1.08, hr * .96, hr], n1 = petNeck(k, 1), up = [0, 0, 1], pink = mix(c, '#ff6f92', .5);
  const put = (name, p) => bones[index[name]].position.set(p[0] - n1[0], p[1] - n1[1], p[2] - n1[2]), H = (az, el, out = 0) => onBall(HC, HR, az, el, out);
  const under = side => smooth(clamp((side - .6) / .16)), coat = (sd, al, q) => { let z = mix(q, C.back, clamp(1 - sd * 3.4) * .35); if (C.pattern === 'tabby' && sd < .42 && sin(al * 34) > .35) z = col(C.back); if (C.pattern === 'patch' && sin(al * 7 + 1.2) > .55 && sd < .55) z = col(C.mark); return mix(z, belly, under(sd)); };
  // The body is one soft bean
  const { P, W, R, L } = k;
  if (k.bird) s.on('body', () => blob(s, [0, k.H, 0], [R, R, R * 1.12], (x, y, z) => mix(mix(c, C.back, clamp(y) * .4), belly, smooth(clamp((-.12 - y) / .15))), { n: 32, k: 24 })); else {
  s.loft([{ p: [0, k.H + P * .06, -L / 2 - P * .98], r: P * .22, b: 'hips' }, { p: [0, k.H + P * .03, -L / 2 - P * .72], r: P * .72, b: 'hips' }, { p: [0, k.H, -L / 2 - P * .1], rx: P * 1.02, ry: P * 1.04, b: 'hips' }, { p: [0, k.H - W * .04, 0], rx: W, ry: W * 1.03, b: 'body' }, { p: [0, k.H, L / 2], rx: R, ry: R * 1.05, b: 'chest' }, { p: [0, k.H + R * .08, L / 2 + R * .6], r: R * .76, b: 'chest' }, { p: [0, k.H + R * .1, L / 2 + R * .92], r: R * .25, b: 'chest' }], { n: kind === 'giraffe' ? 48 : 32, k: kind === 'giraffe' ? 14 : 6, c, paint: coat });
  s.loft([{ p: [0, k.H + R * .1, L / 2 - R * .1], r: k.neck[2] * .95, b: 'chest' }, { p: petNeck(k, .12), r: k.neck[2], b: 'neck1' }, { p: petNeck(k, .55), r: (k.neck[2] + k.neck[3]) / 2, b: 'neck2' }, { p: n1, r: k.neck[3], b: 'head' }, { p: [0, HC[1], HC[2] - hr * .1], r: k.neck[3] * .9, b: 'head' }], { n: 26, k: k.neck[0] > .3 ? 12 : 5, c, paint: (sd, al, q) => mix(q, belly, under(sd) * (kind === 'giraffe' ? .5 : 1)) });
  }
  if (kind === 'ember') for (let i = 0; i < 6; i++) s.on(i < 2 ? 'hips' : i < 4 ? 'body' : 'chest', () => { const z = -L / 2 - P * .3 + i * (L + P * .6 + R * .3) / 5, y = k.H + P * (1.03 - (i === 0 || i === 5 ? .16 : 0)); s.loft([{ p: [0, y - .03, z], r: .05 }, { p: [0, y + .035, z - .012], r: .03 }, { p: [0, y + .062, z - .02], r: .012 }], { n: 12, k: 3, c: C.accent, up }); });

  // A big round head with a small soft muzzle, low cheeks and wide-set eyes
  const [ea, ee, ew, eh] = k.eye, cheek = dirOf(ea + .3, ee - .42), m = k.muzzle, MC = m && [HC[0], HC[1] + hr * m[3], HC[2] + hr * (.98 - m[2] * .35)], MR = m && [hr * m[0], hr * m[1], hr * m[2]], M = (az, el, out = 0) => onBall(MC, MR, az, el, out);
  const mask = C.face || belly;
  s.on('head', () => {
    blob(s, HC, HR, (x, y, z) => {
      let q = mix(c, C.back, clamp(y - .55) * .6); if (C.pattern === 'tabby' && y > .5 && z > -.2 && Math.abs(Math.abs(x) - .27) < .07 || C.pattern === 'tabby' && y > .42 && z > 0 && Math.abs(x) < .06) q = col(C.back);
      if (C.pattern === 'patch' && Math.hypot(x - .62, y - .15, z - .7) < .5) q = col(C.mark); if (C.blaze && Math.abs(x) < .16 && z > .1 && y > -.3) q = col(C.blaze);
      if (k.beak) { const d = Math.min(Math.hypot(x - .42, y - .03, z - .9), Math.hypot(x + .42, y - .03, z - .9)); q = mix(q, mask, smooth(clamp((.62 - d) / .08))); }
      else if (kind === 'fox' || kind === 'cat' || kind === 'wingcat' || kind === 'dog') q = mix(q, mask, smooth(clamp((-.22 - y + Math.abs(x) * (kind === 'fox' ? .35 : 0)) / .1)) * smooth(clamp((z + .1) / .3)));
      return mix(q, pink, smooth(clamp(1.1 - Math.hypot(Math.abs(x) - cheek[0], (y - cheek[1]) * 1.25, z - cheek[2]) / .23)) * .7);
    }, { n: 44, k: 28, form: (x, y) => [1 + .05 * bump(y, -.3, .4), 1, 1] });
    const dark = '#4a2338';
    if (m) {
      const snout = k.hoof ? mix(c, C.muzzle || pink, .28) : kind === 'ember' ? mix(c, belly, .55) : mask; blob(s, MC, MR, snout, { n: 22, k: 14 });
      if (k.hoof || kind === 'ember') for (const x of [1, -1]) s.ball(...M(x * .42, .42, -.004), hr * .055, shade(snout, .6), { ry_: hr * .04, rz_: hr * .03, flat: 1, n: 10, k: 7 });
      else { const big = kind === 'dog' ? 1.7 : 1; s.ball(...M(0, .62, 0), hr * .095 * big, kind === 'dog' || kind === 'fox' ? '#3a2233' : '#ff7f9c', { ry_: hr * .068 * big, rz_: hr * .06 * big, n: 14, k: 10 }); }
      const low = k.hoof || kind === 'ember' ? -.22 : -.12, w = k.hoof || kind === 'ember' ? .5 : .55;
      if (k.hoof || kind === 'ember') tube(s, [-2, -1, 0, 1, 2].map(i => M(i * w / 2, low - .16 + i * i * .06, .001)), hr * .026, dark);
      else for (const x of [1, -1]) tube(s, [M(0, low + .16, .001), M(x * .22, low - .16, .001), M(x * .5, low - .14, .001), M(x * .72, low + .1, .001)], hr * .024, dark);
    }
    if (k.beak) s.loft([{ p: H(0, -.02, -.01), rx: hr * .15, ry: hr * .13 }, { p: H(0, -.12, hr * .13), rx: hr * .11, ry: hr * .1 }, { p: H(0, -.27, hr * .2), r: hr * .02 }], { n: 14, k: 4, c: '#ffb02e' });
    if (k.whisk) for (const x of [1, -1]) for (const a of [-.14, .12]) { const p = H(x * .95, -.42 + a, 0); tube(s, [p, [p[0] + x * hr * .32, p[1] + a * hr * .5, p[2] - hr * .02], [p[0] + x * hr * .6, p[1] + a * hr * 1.2 - hr * .03, p[2] - hr * .1]], hr * .013, '#ffffff'); }
    if (k.horns === 'one') { const a = H(0, 1.02, -hr * .06), N = 22, len = hr * 1.25; s.loft(Array.from({ length: N }, (_, i) => { const t = i / (N - 1); return { p: [0, a[1] + len * t * .9, a[2] + len * t * .42], r: hr * .15 * (1 - t * .88) * (1 + .1 * sin(t * 26)), c: mix(C.horn, '#ffffff', .25 + .25 * sin(t * 26)) }; }), { n: 16, k: 2 }); }
    if (kind === 'giraffe') for (const x of [1, -1]) { const a = H(x * .42, 1.12, -.01), b = [a[0] * 1.15, a[1] + hr * .42, a[2]]; s.loft([{ p: a, r: hr * .085 }, { p: b, r: hr * .075 }], { n: 12, k: 2, c }); s.ball(...b, hr * .14, C.mark, { n: 14, k: 10 }); }
    if (kind === 'ember') for (const x of [1, -1]) { const a = H(x * .75, .98, -.015); s.loft([{ p: a, r: hr * .13 }, { p: [a[0] + x * hr * .1, a[1] + hr * .26, a[2] - hr * .08], r: hr * .095 }, { p: [a[0] + x * hr * .12, a[1] + hr * .46, a[2] - hr * .22], r: hr * .03 }], { n: 14, k: 4, c: C.horn }); const e = H(x * 1.65, .12, -hr * .04); s.loft([{ p: e, rx: hr * .2, ry: hr * .07 }, { p: [e[0] + x * hr * .3, e[1] + hr * .1, e[2] - hr * .1], rx: hr * .16, ry: hr * .05 }, { p: [e[0] + x * hr * .55, e[1] + hr * .24, e[2] - hr * .2], r: hr * .025 }], { n: 14, k: 4, c: C.accent, up: [0, 1, 0] }); }
  });
  for (const [n, x] of [['L', 1], ['R', -1]]) {
    const p = H(x * ea, ee, -hr * .035); put('eye' + n, p); put('lid' + n, p); s.on('lid' + n, () => facing(s, H(x * ea, ee, -hr * .01), x * ea * .92, ee, () => lidOf(s, hr * ew, hr * eh))); s.on('eye' + n, () => facing(s, p, x * ea * .92, ee, () => eye(s, hr * ew, hr * eh, C.eye, k.hoof ? x : 0)));
    if (k.ears === 'none') continue;
    const [az, el, len, w, tip] = { cat: k.hoof ? [1.25, .62, .55, .2, [.6, .8, 0]] : [.92, .78, .62, .4, [.32, 1, .02]], tall: [.95, .74, .92, .43, [.36, 1, 0]], flop: [1.45, .55, 1.0, .27, [.42, -1, .12]], long: [.55, 1.08, 1.6, .21, [.16, 1, -.12]], tuft: [1.0, .82, .42, .2, [.55, 1, -.05]] }[k.ears];
    const a = H(x * az, el, -hr * .08), f = k.hoof && kind === 'giraffe' ? 1.15 : 1, q = t => [a[0] + x * tip[0] * hr * len * f * t, a[1] + tip[1] * hr * len * f * t, a[2] + tip[2] * hr * len * f * t]; put('ear' + n, a);
    const flop = k.ears === 'flop', e1 = flop ? [a[0] + x * hr * .24, a[1] + hr * .02, a[2]] : q(.45), wide = k.ears === 'long' || flop || k.hoof ? [.72, 1.1, .95, .3] : [1, .8, .46, .16];
    s.on('ear' + n, () => s.loft([{ p: a, rx: hr * w * wide[0], ry: hr * w * .42 }, { p: e1, rx: hr * w * wide[1], ry: hr * w * .4 }, { p: flop ? [a[0] + x * hr * .36, a[1] - hr * .45, a[2] + hr * .06] : q(.8), rx: hr * w * wide[2], ry: hr * w * .32 }, { p: flop ? [a[0] + x * hr * .3, a[1] - hr * .86, a[2] + hr * .1] : q(1), r: hr * w * wide[3] * .7, c: k.ears === 'tall' ? C.back : c }], { n: 18, k: 4, c: flop ? mix(C.pattern === 'patch' ? C.mark : C.back, c, .1) : c, up: flop ? [x, .2, 0] : [x * .35, 0, .94], paint: (sd, al, z, sn) => flop || k.ears === 'tuft' ? z : mix(z, mix('#ff9cba', belly, .25), smooth(clamp((.2 - sd) / .07)) * smooth(clamp((.86 - al) / .1))) }));
  }

  // Short round legs
  for (const l of ['fl', 'fr', 'bl', 'br']) {
    if (!(l + 'a' in index)) continue;
    const f = l[0] === 'f', x = (l[1] === 'l' ? 1 : -1) * (f ? R : P) * .62, d = f ? k.fl : k.bl, z = f ? L / 2 : -L / 2, y0 = k.H - (f ? R * .1 : 0), [r0, r1, pw] = k.leg, low = k.socks ? '#6a3a3a' : C.sock || c, Y3 = y0 - d.a - d.b - d.m;
    if (k.bird) { s.loft([{ p: [x, y0 - d.a * .6, z], r: r0 * 1.5, b: l + 'a', c }, { p: [x, y0 - d.a, z], r: r1, b: l + 'b' }, { p: [x, y0 - d.a - d.b, z], r: r1, b: l + 'm' }, { p: [x, Y3, z], r: r1, b: l + 'p' }], { n: 12, k: 3, c: '#ffb02e', up }); s.on(l + 'p', () => { for (const a of [-.5, 0, .5]) s.ball(x + sin(a) * pw * .9, Y3 + .004, z + cos(a) * pw * .9, pw * .5, '#ffb02e', { ry_: pw * .36, rz_: pw * .85, ry: a, n: 10, k: 7 }); }); continue; }
    s.loft([{ p: [x * .8, y0 + r0 * .3, z], r: r0 * .8, b: l + 'a' }, { p: [x, y0 - d.a * .35, z], r: r0 * (f ? 1.12 : 1.3), b: l + 'a' }, { p: [x, y0 - d.a, z], r: r0 * 1.02, b: l + 'b' }, { p: [x, y0 - d.a - d.b, z], r: r1 * 1.05, b: l + 'm', c: mix(c, low, k.socks || C.sock ? .8 : 0) }, { p: [x, Y3 + r1 * .4, z], r: r1 * 1.04, b: l + 'p', c: low }], { n: 16, k: 3, c, up });
    s.on(l + 'p', () => {
      if (k.hoof) { s.loft([{ p: [x, Y3 + pw * .72, z + pw * .06], r: pw * .98 }, { p: [x, Y3 + pw * .3, z + pw * .1], r: pw * 1.12 }, { p: [x, Y3 - pw * .14, z + pw * .1], r: pw * 1.12 }], { n: 16, k: 2, c: C.hoof || shade(C.back, .35), up }); return; }
      blob(s, [x, Y3 + pw * .5, z + pw * .36], [pw * 1.12, pw * .72, pw * 1.32], low, { n: 20, k: 14, form: (a, b) => [1, b < 0 ? .75 : 1, 1] });
      if (kind !== 'ember') for (const i of [-1, 1]) tube(s, [[x + i * pw * .34, Y3 + pw * .86, z + pw * 1.36], [x + i * pw * .36, Y3 + pw * .45, z + pw * 1.6]], pw * .06, shade(low, .4)); else for (const i of [-1, 0, 1]) s.ball(x + i * pw * .55, Y3 + pw * .3, z + pw * (1.58 - Math.abs(i) * .2), pw * .22, C.horn, { n: 9, k: 7 });
    });
  }
  petTail(s, k, C, kind); if (k.mane) petMane(s, k, C, HC, hr, H); if (k.wings) petWings(s, k, C);
  if (kind === 'giraffe') patches(s, k, C, HC, hr);
  const out = wear(mesh, s, bones); Object.assign(bone, out); k.soft = k.neck[0] > .3 ? 1 : k.hoof ? .62 : .45;
}
// The big patches of a giraffe, with light lines in between
function patches(s, k, C, HC, hr) {
  const mark = col(C.mark), base = col(C.base), size = .115, hash = (x, y, z, q) => { const v = sin(x * 127.1 + y * 311.7 + z * 74.7 + q * 57.3) * 43758.5; return v - Math.floor(v); };
  for (let i = 0; i < s.pos.length / 3; i++) {
    const [x, y, z] = [s.pos[i * 3], s.pos[i * 3 + 1], s.pos[i * 3 + 2]]; if (y < k.H * .55 || Math.hypot(x, y - HC[1], z - HC[2]) < hr * 1.35 || z < -k.L / 2 - k.P * 1.02 || y > HC[1] - hr * .2 && z > HC[2]) continue; if (Math.abs(s.col[i * 3] - base.r) + Math.abs(s.col[i * 3 + 2] - base.b) > .16) continue;
    let d1 = 9, d2 = 9; const q = [x, y, z].map(v => Math.floor(v / size)); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const g = [q[0] + a, q[1] + b, q[2] + c], d = Math.hypot((g[0] + .2 + hash(...g, 1) * .6) * size - x, (g[1] + .2 + hash(...g, 2) * .6) * size - y, (g[2] + .2 + hash(...g, 3) * .6) * size - z); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
    const t = smooth(clamp((d2 - d1 - .016) / .012)); for (const [j, n] of ['r', 'g', 'b'].entries()) s.col[i * 3 + j] = mixN(s.col[i * 3 + j], mark[n], t);
  }
}
function petTail(s, k, C, kind) {
  const [len, r, a, type] = k.tail, y0 = k.H + k.P * .35, z0 = -k.L / 2 - k.P * .7, at = t => [0, y0 + sin(a) * len * t, z0 - cos(a) * len * t], c = C.base;
  if (type === 'puff') return s.on('t0', () => blob(s, [0, y0 - .01, z0 - r * .7], [r, r, r], C.belly, { n: 18, k: 12 }));
  if (type === 'hair') { for (const [x, l, w, q] of [[0, 1, 1, C.mane], [.045, .86, .72, C.mane2], [-.045, .9, .72, C.mane2 || C.mane], [.0, .8, .7, C.mane]]) s.loft([0, .2, .45, .7, .9, 1].map((t, i) => { const p = at(t * l); return { p: [x * (1 + t * .8), p[1] + (i === 5 ? .012 : 0), p[2] - sin(t * PI) * .1 + (i > 3 ? -.03 * (i - 3) : 0) + (w < 1 ? (x ? 0 : -.04) : 0)], r: r * w * [.5, .85, 1, .85, .5, .1][i], b: 't' + Math.min(i, 4) }; }), { n: 16, k: 4, c: q || C.mane, up: [0, 0, 1] }); return; }
  if (type === 'fan') return s.on('t0', () => { for (const x of [-.5, 0, .5]) s.ball(sin(x) * .05, y0 + .0, z0 - .06, .034, x ? C.back : c, { ry_: .014, rz_: .07, ry: -x, n: 12, k: 8 }); });
  const w = { thin: [1, 1, 1, 1, 1, .85], plume: [.8, 1.1, 1.4, 1.5, 1.2, .3], brush: [.42, .8, 1.05, 1.1, .75, .12], tuft: [1, .9, .8, .8, .8, .8], heart: [1, .82, .62, .44, .3, .2] }[type], pts = [0, .2, .4, .6, .8, 1];
  s.loft(pts.map((t, i) => ({ p: at(t), r: r * w[i], b: 't' + Math.min(i, 4), c: type === 'brush' && i > 3 || type === 'plume' && i > 4 ? C.belly : c })), { n: 20, k: 5, c, paint: (sd, al, q) => type === 'heart' ? mix(q, C.belly, smooth(clamp((sd - .62) / .16)) * (1 - al)) : C.pattern === 'tabby' && sin(al * 30) > .4 ? col(C.back) : q });
  const e = at(1); if (type === 'thin') s.on('t4', () => s.ball(...e, r * .86, C.pattern === 'tabby' ? C.back : c, { flat: 1, n: 14, k: 10 }));
  if (type === 'tuft') s.on('t4', () => blob(s, [0, e[1] - .02, e[2] - .01], [.045, .065, .045], C.mark, { n: 14, k: 10 }));
  if (type === 'heart') s.on('t4', () => s.at(0, e[1], e[2] - .05, () => heart(s, .1, C.accent), { rx: -PI / 2 }));
}
function petMane(s, k, C, HC, hr, H) {
  const c1 = C.mane, c2 = C.mane2 || C.mane, w = k.neck[2];
  // Fat curls down the back of the neck, a soft fringe between the ears
  for (let i = 0; i < 7; i++) { const t = i / 5, p = i > 3 ? H(PI, [-.15, .5, 1.1][i - 4], .0) : petNeck(k, t * 1.1 - .12), y = i > 3 ? 0 : cos(k.neck[1]) * w, z = i > 3 ? 0 : -sin(k.neck[1]) * w * .9;
    s.on(i > 3 ? 'head' : i > 1 ? 'neck2' : 'neck1', () => { for (const x of [1, -1]) blob(s, [x * w * .34, p[1] + y - (x < 0 ? .02 : 0), p[2] + z], [w * .6, w * .74, w * .56], (i + (x > 0 ? 1 : 0)) % 2 ? c1 : c2, { n: 16, k: 12 }); }); }
  s.on('neck2', () => { for (const [q, x] of [[c1, 1], [c2, -1]]) for (const [t, l] of [[.2, .16], [.7, .15]]) { const p = petNeck(k, t); s.loft([{ p: [x * w * .5, p[1] + w * .5, p[2] - w * .75], r: w * .3 }, { p: [x * w * 1.0, p[1] + .01, p[2] - w * .5], r: w * .42 }, { p: [x * w * 1.12, p[1] - l * .7, p[2] - w * .4], r: w * .34 }, { p: [x * w * 1.05, p[1] - l * 1.1, p[2] - w * .3], r: w * .06 }], { n: 14, k: 4, c: q, up: [0, 0, 1] }); } });
  s.on('head', () => { for (const [az, q, r] of [[-.55, c2, .3], [.5, c2, .3], [0, c1, .36]]) { const a = H(az * 1.3, 1.28, hr * .06), b = H(az, .95, hr * .13), e = H(az * .95, .52, hr * .07); s.loft([{ p: a, r: hr * r * .75 }, { p: b, r: hr * r }, { p: H(az, .72, hr * .12), r: hr * r * .8 }, { p: e, r: hr * .06 }], { n: 16, k: 4, c: q }); } });
}
function petWings(s, k, C) {
  const w = k.span, y = k.H + k.R * .62, z = k.L / 2 - k.R * .1;
  for (const x of [1, -1]) {
    const n = x > 0 ? 'L' : 'R', X = d => x * (k.R * .55 + d), W1 = 'w1' + n, W2 = 'w2' + n, F = i => `f${i}${n}`, wr = w * .62, el = w * .3;
    if (k.wings === 'bat') {
      const arm = C.back, th = .024, tips = [[wr + w * .42, .04], [wr + w * .3, -w * .38], [wr + w * .04, -w * .5]], m = mix(C.accent, '#ffffff', .3), m2 = mix(C.accent2, '#ffffff', .3);
      s.loft([{ p: [X(-.02), y, z], r: th * 1.2, b: W1 }, { p: [X(el), y, z], r: th, b: W2 }, { p: [X(wr), y, z], r: th, b: W2 }], { n: 12, k: 4, c: arm }); s.on(W2, () => s.ball(X(wr), y + .005, z + .012, th * 1.35, C.horn, { n: 12, k: 8 }));
      tips.forEach((t, i) => s.loft([{ p: [X(wr), y, z], r: th * .75, b: F(i) }, { p: [X(mixN(wr, t[0], .5)), y + .012, z + t[1] * .45], r: th * .6, b: F(i) }, { p: [X(t[0]), y, z + t[1]], r: th * .4, b: F(i) }], { n: 10, k: 4, c: arm }));
      const Q = [[X(0), y, z, W1, m2], [X(el), y, z, W2, m2], [X(wr), y, z, W2, m2], ...tips.map((t, i) => [X(t[0]), y, z + t[1], F(i), m]), [X(mixN(tips[0][0], tips[1][0], .5) - w * .05), y - .015, z + mixN(tips[0][1], tips[1][1], .5) + w * .03, F(1), m], [X(mixN(tips[1][0], tips[2][0], .5) - w * .02), y - .015, z + mixN(tips[1][1], tips[2][1], .5) + w * .07, F(2), m], [X(el * .9), y - .02, z - w * .36, W2, m], [X(0), y - .04, z - k.L * .7, 'chest', m2], [X(mixN(wr, tips[1][0], .5)), y + .01, z + tips[1][1] * .42, F(1), m2], [X(mixN(wr, tips[2][0], .5)), y + .01, z + tips[2][1] * .42, F(2), m2]];
      const faces = [[2, 3, 6], [2, 6, 10], [10, 6, 4], [2, 10, 7], [10, 4, 7], [2, 7, 11], [11, 7, 5], [2, 11, 8], [11, 5, 8], [1, 2, 8], [0, 1, 8], [0, 8, 9]]; s.sheet(Q, x > 0 ? faces : faces.map(f => f.slice().reverse()));
    } else { // round soft feathers
      const c1 = C.wing, c2 = C.wingTip, f = (bone, px, pz, ang, l, wd, q, dy) => s.on(bone, () => s.at(X(px), y + dy, z + pz, () => s.ball(0, 0, -l * .5, wd, (a, b, c) => mix(q, c2, clamp(-c * 1.6 - .5)), { ry_: .012, rz_: l * .62, n: 14, k: 10 }), { ry: -x * ang }));
      s.loft([{ p: [X(-.01), y, z], r: k.R * .3, b: W1 }, { p: [X(el), y, z], r: k.R * .28, b: W2 }, { p: [X(wr), y, z], r: k.R * .2, b: W2 }, { p: [X(wr + w * .06), y, z], r: k.R * .06, b: F(0) }], { n: 14, k: 4, c: c1 });
      for (let i = 0; i < 5; i++) { const t = i / 4; f(F(Math.min(2, Math.floor(i / 1.7))), wr - w * .03 * i, -.005, 1.15 - t * .95, w * (.46 - t * .06), w * .1, c1, -.005 * i); }
      for (let i = 0; i < 4; i++) f(i < 2 ? W2 : W1, mixN(wr, .03, (i + .6) / 4), -.005, .14 - i * .05, w * .36, w * .11, c1, -.022 - .004 * i); for (let i = 0; i < 5; i++) f(i < 3 ? W1 : W2, mixN(.03, wr, i / 4), .006, .15 + i * .1, w * .19, w * .1, mix(c1, '#ffffff', .5), .014);
    }
  }
}
