// The miniatures, made from simple solids at run time. A whole miniature is one mesh, so a fight is cheap to draw.
// Everything faces +z. A person is about 1.5 high. Unpainted miniatures are bare gray plastic, as they come off the sprue.
import * as T from '../../violet/wildhearth/lib/three.js';
import { Shape, dark, light, mix, rng } from '../../violet/wildhearth/geo.js';
import { PARTS } from './parts.js';

const G = (p, d, m) => ({ P: p, D: d, M: m, T: '#a3abb1', W: '#868e95', L: '#7d858c', S: '#99a1a7', K: '#666e75', B: '#aab1b6', F: '#a9b0b6', E: '#b4bbc0', H: '#7b838a', ground: '#858d94', grass: '#8e969c', bare: true });
const real = (P, D, T_, o = {}) => ({ P, D, T: T_, M: '#a9b4be', W: '#7a5130', L: '#5a3b26', S: '#d79b74', K: '#2c2f36', B: '#e4dac0', F: '#ff9a2e', E: '#7fe0ff', H: '#4a2f1f', ground: '#6b5a46', grass: '#7c9a45', ...o });
export const PALETTES = {
  none: G('#8f979d', '#7a8289', '#9da5ab'),
  ember: real('#cc3f2b', '#7c2219', '#e0a83c'),
  moss: real('#5c9139', '#32552a', '#d8b45a', { S: '#a8784f' }),
  cobalt: real('#3269d0', '#1c397c', '#d5dde6', { S: '#e2ad88', H: '#c7a25a' }),
  bone: real('#e2d8bd', '#94846a', '#8c2f3b', { S: '#b9c0a8', M: '#8f98a0', F: '#a6ff5e', E: '#a6ff5e', H: '#2b2b30', ground: '#4e4a4c', grass: '#8d8a66' }),
};

const V = (x, y, z) => new T.Vector3(x, y, z);
const PI = Math.PI;

// A round bar from a to b
function limb(s, a, b, r1, r2, c, o = {}) {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length();
  if (len < .001) return;
  const q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize());
  s.stack.push(s.m.clone().multiply(new T.Matrix4().compose(V(...a), q, V(1, 1, 1))));
  s.cyl(0, 0, 0, r1, len, c, { r2, n: o.n || 8, shade: .12 });
  if (o.ends !== 0) { s.ball(0, 0, 0, r1, c, { n: 8, k: 5 }); s.ball(0, len, 0, r2, c, { n: 8, k: 5 }); }
  s.stack.pop();
}
const between = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// ---------- Weapons: held at the origin, pointing up, edge toward +z ----------
const WEAPONS = {
  club(s, c) { s.cyl(0, -.16, 0, .035, .4, c.W); s.cyl(0, .2, 0, .06, .42, c.W, { r2: .1 }); s.ball(0, .62, 0, .1, c.W); for (let i = 0; i < 5; i++) s.at(Math.sin(i * 2.4) * .09, .35 + i * .06, Math.cos(i * 2.4) * .09, s => s.ball(0, 0, 0, .028, c.M, { n: 6, k: 4 })); },
  sword(s, c) { grip(s, c, .13); s.box(0, .1, 0, .07, .05, .3, c.T, { b: .015 }); blade(s, c, .15, .82, .1, .032); },
  dagger(s, c) { grip(s, c, .1); s.box(0, .08, 0, .05, .04, .2, c.T, { b: .01 }); blade(s, c, .12, .42, .085, .028); },
  axe(s, c) { s.cyl(0, -.2, 0, .032, .82, c.W); s.at(0, .47, .02, s => s.slab([[-.03, -.07], [.1, -.17], [.27, -.23], [.31, 0], [.27, .23], [.1, .13], [-.03, .07]], .05, c.M, { edge: light(c.M, .5) }), { ry: -PI / 2 }); s.box(0, .4, -.03, .08, .14, .1, c.T, { b: .02 }); },
  mace(s, c) { grip(s, c, .14); s.cyl(0, .08, 0, .03, .42, c.W); s.ball(0, .58, 0, .115, c.M); for (let i = 0; i < 6; i++) s.at(0, .58, 0, s => s.box(0, -.12, .12, .035, .24, .09, c.M, { b: .012 }), { ry: i * PI / 3 }); s.cyl(0, .68, 0, .04, .09, c.T, { r2: .005 }); },
  shield(s, c) { s.at(0, .06, .07, s => { s.slab([[-.27, .3], [0, .37], [.27, .3], [.26, -.02], [.15, -.27], [0, -.42], [-.15, -.27], [-.26, -.02]], .06, c.P, { edge: c.M }); s.slab([[-.045, .34], [.045, .34], [.045, -.36], [-.045, -.36]], .085, c.T); s.slab([[-.24, .11], [.24, .11], [.24, .03], [-.24, .03]], .085, c.T); s.ball(0, .07, .04, .075, c.M, { rz_: .05 }); }); },
  torch(s, c) { s.cyl(0, -.2, 0, .035, .62, c.W, { r2: .05 }); s.cyl(0, .38, 0, .075, .1, c.M, { r2: .1 }); flame(s, c, 0, .47, 0, 1); },
  pistol(s, c) { s.at(0, 0, 0, s => { s.box(0, -.12, -.02, .07, .2, .1, c.W, { b: .02 }); s.box(0, .05, .1, .09, .11, .34, c.M, { b: .02 }); s.at(0, .11, .24, s => s.cyl(0, 0, 0, .042, .26, c.M, { n: 10, r2: .055, top: c.K }), { rx: PI / 2 }); s.box(0, .15, .04, .035, .07, .06, c.T); }); },
  knives(s, c) { for (const k of [-1, 0, 1]) s.at(k * .05, 0, 0, s => { s.cyl(0, -.05, 0, .02, .14, c.L, { n: 6 }); blade(s, c, .1, .34, .06, .02); }, { rz: -k * .42 }); },
  wand(s, c) { s.cyl(0, -.18, 0, .025, .6, c.W, { r2: .032 }); for (const k of [0, 1, 2]) s.at(0, .42, 0, s => limb(s, [.03, 0, 0], [.1, .13, 0], .022, .014, c.T), { ry: k * PI * 2 / 3 }); gem(s, 0, .56, 0, .075, c.bare ? c.E : '#7dff9a'); },
  buckler(s, c) { s.at(0, .05, .07, s => { s.at(0, 0, 0, s => { s.cyl(0, 0, 0, .27, .05, c.P, { n: 16, r2: .25 }); s.cyl(0, .045, 0, .1, .05, c.T, { n: 12, r2: .08 }); for (let i = 0; i < 8; i++) { const a = i * PI / 4; s.cyl(Math.sin(a) * .18, .04, Math.cos(a) * .18, .035, .12, c.M, { r2: .002, n: 6 }); } s.cyl(0, .09, 0, .06, .2, c.M, { r2: .002, n: 8 }); }, { rx: PI / 2 }); }); },
  rapier(s, c) { grip(s, c, .13); s.lathe(0, .02, 0, [[.03, .1], [.1, .06], [.13, .0], [.12, .0], [.09, .07], [.03, .11]], c.T); s.cyl(0, .1, 0, .022, .95, c.M, { r2: .004, n: 6 }); },
  spear(s, c) { s.cyl(0, -.62, 0, .03, 1.55, c.W, { n: 8 }); s.cyl(0, .86, 0, .05, .08, c.T); blade(s, c, .92, .36, .15, .03); s.box(0, .8, 0, .02, .02, .22, c.M); s.at(0, .82, 0, s => s.slab([[0, 0], [.16, -.04], [.13, -.12], [.2, -.2], [0, -.17]], .02, c.P), { ry: PI / 2 }); },
  greatsword(s, c) { s.cyl(0, -.32, 0, .034, .44, c.L); s.ball(0, -.34, 0, .055, c.T); s.box(0, .12, 0, .08, .07, .46, c.T, { b: .02 }); s.box(0, .17, 0, .05, .14, .2, c.M, { b: .01 }); blade(s, c, .2, 1.1, .18, .045); },
  longbow(s, c) { const p = [[-.05, -.72, -.17], [-.02, -.6, -.08], [0, -.3, .06], [0, 0, .1], [0, .3, .06], [-.02, .6, -.08], [-.05, .72, -.17]]; for (let i = 0; i < 6; i++) limb(s, p[i], p[i + 1], i === 0 ? .014 : .032, i === 5 ? .014 : .032, c.W); s.cyl(0, -.09, .1, .042, .18, c.L); limb(s, p[0], [0, 0, -.36], .007, .007, c.B, { ends: 0, n: 4 }); limb(s, p[6], [0, 0, -.36], .007, .007, c.B, { ends: 0, n: 4 }); limb(s, [0, 0, -.36], [0, 0, .3], .012, .012, c.W, { n: 5 }); s.at(0, 0, .3, s => s.cyl(0, 0, 0, .035, .1, c.M, { r2: .001, n: 5 }), { rx: PI / 2 }); },
  crossbow(s, c) { s.box(0, -.04, .1, .09, .09, .72, c.W, { b: .02 }); s.box(0, -.15, -.12, .06, .14, .08, c.W); for (const k of [-1, 1]) { limb(s, [0, .02, .4], [k * .26, .02, .36], .035, .028, c.M); limb(s, [k * .26, .02, .36], [k * .4, .02, .22], .028, .015, c.M); limb(s, [k * .4, .02, .22], [0, .05, .06], .008, .008, c.B, { ends: 0, n: 4 }); } limb(s, [0, .07, .05], [0, .07, .52], .014, .014, c.W, { n: 5 }); s.at(0, .07, .52, s => s.cyl(0, 0, 0, .035, .1, c.M, { r2: .001, n: 5 }), { rx: PI / 2 }); },
  hammer(s, c) { s.cyl(0, -.42, 0, .036, 1.22, c.W); s.box(0, .6, 0, .24, .26, .46, c.M, { b: .05 }); s.box(0, .57, 0, .26, .32, .09, c.T, { b: .02 }); s.box(0, .565, .19, .27, .33, .05, c.T, { b: .015 }); s.box(0, .565, -.19, .27, .33, .05, c.T, { b: .015 }); s.cyl(0, .86, 0, .05, .1, c.T, { r2: .01 }); },
  scythe(s, c) { s.cyl(0, -.55, 0, .03, 1.5, c.W); s.box(0, .82, 0, .08, .12, .1, c.T); s.at(0, .9, 0, s => s.slab([[-.06, .06], [.25, .05], [.52, -.07], [.74, -.33], [.5, -.17], [.25, -.08], [-.06, -.06]], .035, c.M, { edge: light(c.M, .5) }), { ry: -PI / 2 }); s.box(.0, .05, .07, .04, .04, .16, c.W); },
  staff(s, c) { s.cyl(0, -.6, 0, .03, 1.35, c.W, { r2: .038 }); for (const k of [0, 1, 2, 3]) s.at(0, .74, 0, s => { limb(s, [.03, 0, 0], [.15, .12, 0], .026, .022, c.T); limb(s, [.15, .12, 0], [.07, .32, 0], .022, .01, c.T); }, { ry: k * PI / 2 }); gem(s, 0, .9, 0, .105, c.E); s.cyl(0, .68, 0, .06, .06, c.T); },
  cannon(s, c) { s.at(0, 0, -.2, s => { s.cyl(0, 0, 0, .13, .26, c.M, { n: 12, r2: .12 }); s.cyl(0, .26, 0, .1, .4, c.M, { n: 12, r2: .1 }); s.cyl(0, .62, 0, .15, .1, c.T, { n: 12, r2: .17, top: c.K }); s.cyl(0, .22, 0, .145, .06, c.T, { n: 12 }); s.ball(0, 0, 0, .13, c.M); s.cyl(0, -.17, 0, .04, .08, c.T); }, { rx: PI / 2 }); s.box(0, -.2, -.02, .07, .16, .1, c.W); s.at(.0, .13, -.06, s => limb(s, [0, 0, 0], [.02, .13, -.05], .014, .01, c.B)); },
};
function grip(s, c, l) { s.cyl(0, -l, 0, .03, l + .1, c.L, { n: 8 }); s.ball(0, -l - .01, 0, .045, c.T, { n: 8, k: 5 }); }
function blade(s, c, y, len, w, d) { const h = w / 2, hi = light(c.M, .55); s.at(0, y, 0, s => { for (const k of [1, -1]) { const p = [[0, 0, h, c.M], [0, len * .82, h * .85, hi], [0, len, 0, hi], [0, len * .82, -h * .85, hi], [0, 0, -h, c.M]].map(q => s.vert(q[0], q[1], q[2], q[3])), m = s.vert(k * d, 0, 0, dark(c.M, .12)), n = s.vert(k * d * .7, len * .8, 0, c.M); const f = (a, b, q) => k > 0 ? s.tri(a, b, q) : s.tri(a, q, b); f(m, n, p[0]); f(n, p[1], p[0]); f(n, p[2], p[1]); f(n, p[3], p[2]); f(n, m, p[3]); f(m, p[4], p[3]); } }); }
function gem(s, x, y, z, r, c) { s.geo(new T.OctahedronGeometry(r, 0).translate(x, y, z), (px, py) => py > y ? light(c, .45) : c); }
function flame(s, c, x, y, z, k) { const a = c.bare ? c.F : '#ff6a1f', b = c.bare ? c.F : c.F === '#a6ff5e' ? '#a6ff5e' : '#ffd24a'; s.at(x, y, z, s => { s.lathe(0, 0, 0, [[.05, 0, b], [.11, .08, a], [.09, .18, a], [.03, .3, b], [0, .38, b]], a, { n: 8 }); s.lathe(.05, .02, .03, [[.03, 0, b], [.06, .06, a], [.03, .16, a], [0, .22, b]], a, { n: 7 }); s.lathe(-.05, .02, -.02, [[.03, 0, b], [.06, .08, a], [.02, .19, a], [0, .26, b]], a, { n: 7 }); }, { s: k }); }

// ---------- Heads: the neck joint is at the origin ----------
function face(s, c, o = {}) {
  s.cyl(0, -.06, 0, .07, .1, c.S); s.ball(0, .15, 0, .155, c.S, { ry_: .175, rz_: .16 });
  s.box(0, .02, .04, .17, .09, .17, c.S, { b: .04 }); s.ball(0, .13, .165, .03, light(c.S, .1), { ry_: .04, n: 6, k: 4 });
  if (o.eyes !== 0) for (const k of [-1, 1]) s.ball(k * .06, .175, .142, .022, c.bare ? c.K : o.eye || '#1c1512', { n: 6, k: 4 });
  s.box(0, .195, .13, .19, .03, .05, dark(o.hair === 0 ? c.S : c.H, .15), { b: .01 });
}
const HEADS = {
  bare(s, c) { face(s, c); s.ball(0, .235, -.035, .165, c.H, { ry_: .11, rz_: .165 }); s.box(0, .08, -.13, .24, .2, .07, c.H, { b: .03 }); },
  greathelm(s, c) { s.cyl(0, -.06, 0, .08, .1, c.L); s.cyl(0, -.03, .01, .19, .3, c.M, { r2: .185, n: 12 }); s.cyl(0, .27, .01, .185, .07, c.M, { r2: .12, n: 12 }); s.box(0, .15, .185, .3, .035, .03, c.K, { b: .005 }); s.box(0, -.02, .19, .035, .32, .035, c.T, { b: .008 }); s.cyl(0, .24, .01, .197, .035, c.T, { n: 12 }); s.at(0, .33, -.02, s => s.slab([[-.2, 0], [.15, 0], [.12, .1], [-.05, .17], [-.24, .1]], .06, c.P), { ry: PI / 2 }); },
  horns(s, c) { face(s, c); s.ball(0, .2, -.01, .19, c.M, { ry_: .17 }); s.cyl(0, .17, -.01, .197, .05, c.T, { n: 14 }); s.box(0, .08, .17, .045, .14, .035, c.M); for (const k of [-1, 1]) { const p = [[k * .17, .24, 0], [k * .3, .27, .02], [k * .37, .4, .04], [k * .33, .54, .07]]; limb(s, p[0], p[1], .06, .05, c.B); limb(s, p[1], p[2], .05, .032, c.B); limb(s, p[2], p[3], .032, .006, c.B); } s.box(0, -.06, .13, .16, .12, .08, c.H, { b: .03 }); },
  hood(s, c) { s.cyl(0, -.06, 0, .07, .1, c.S); s.lathe(0, 0, -.05, [[.24, -.1], [.23, .05], [.21, .2], [.15, .32], [0, .39]], c.P, { n: 14 }); s.ball(0, .15, .07, .15, c.K, { ry_: .17, rz_: .13 }); s.at(0, .15, .13, s => s.geo(new T.TorusGeometry(.15, .038, 7, 18).scale(1, 1.18, 1), c.D), { rx: -.12 }); for (const k of [-1, 1]) s.ball(k * .055, .17, .192, .024, c.bare ? c.B : c.F, { n: 6, k: 4 }); s.cyl(0, -.12, -.01, .27, .1, c.D, { r2: .21, n: 12 }); limb(s, [0, .33, -.1], [0, .3, -.3], .1, .02, c.P); },
  goggles(s, c) { face(s, c, { eyes: 0 }); s.ball(0, .235, -.03, .17, c.L, { ry_: .13, rz_: .17 }); for (const k of [-1, 1]) { s.box(k * .15, .04, -.02, .05, .18, .12, c.L, { b: .02 }); s.at(k * .068, .18, .13, s => { s.cyl(0, 0, 0, .06, .07, c.T, { n: 10 }); s.cyl(0, .05, 0, .046, .03, c.E, { n: 10, top: light(c.E, .5) }); }, { rx: PI / 2 }); } s.cyl(0, .155, 0, .17, .045, c.K, { n: 14 }); },
  crown(s, c) { face(s, c); s.ball(0, .22, -.04, .165, c.H, { ry_: .1 }); s.box(0, .02, -.14, .26, .24, .07, c.H, { b: .03 }); s.box(0, -.05, .12, .19, .12, .1, c.H, { b: .04 }); s.cyl(0, .23, 0, .175, .07, c.T, { n: 14, open: 1, r2: .19 }); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; s.cyl(Math.sin(a) * .18, .29, Math.cos(a) * .18, .035, .12, c.T, { r2: .004, n: 5 }); s.ball(Math.sin(a) * .19, .27, Math.cos(a) * .19, .022, c.P, { n: 6, k: 4 }); } },
  leafcap(s, c) { face(s, c); const cap = c.bare ? c.D : '#b8432f'; s.lathe(0, .2, 0, [[.1, .03, c.B], [.3, 0, c.B], [.32, .05, cap], [.24, .17, cap], [.1, .24, cap], [0, .25, cap]], cap, { n: 14 }); for (const [x, y, z, r] of [[.12, .38, .14, .045], [-.15, .37, .08, .055], [.02, .43, -.06, .05], [-.05, .33, .22, .04], [.2, .33, -.05, .04]]) s.ball(x, y, z, r, c.B, { n: 7, k: 4, ry_: r * .6 }); s.box(0, -.06, .13, .16, .14, .08, c.grass, { b: .04 }); },
  mask(s, c) { s.cyl(0, -.06, 0, .08, .1, c.L); s.ball(0, .15, 0, .18, c.L, { ry_: .2 }); limb(s, [0, .11, .13], [0, .04, .38], .075, .015, c.B); for (const k of [-1, 1]) s.at(k * .08, .19, .14, s => { s.cyl(0, 0, 0, .05, .04, c.T, { n: 10 }); s.cyl(0, .02, 0, .038, .03, c.F, { n: 10 }); }, { rx: PI / 2, ry: k * .3 }); s.cyl(0, .28, 0, .3, .03, c.K, { n: 16 }); s.cyl(0, .3, 0, .17, .16, c.K, { r2: .15, n: 14 }); s.cyl(0, .31, 0, .175, .04, c.P, { n: 14 }); },
  skull(s, c) { s.cyl(0, -.06, 0, .07, .1, c.K); s.ball(0, .18, 0, .185, c.B, { ry_: .175 }); s.box(0, -.02, .06, .2, .13, .17, c.B, { b: .03 }); for (const k of [-1, 1]) { s.ball(k * .07, .165, .15, .048, c.K, { n: 8, k: 5 }); s.ball(k * .07, .165, .185, .018, c.F, { n: 6, k: 4 }); } s.box(0, .07, .165, .03, .05, .03, c.K); for (const x of [-.06, -.02, .02, .06]) s.box(x, -.005, .15, .012, .06, .02, c.K, { b: .001 }); s.cyl(0, .27, -.02, .15, .05, c.P, { n: 12, r2: .1 }); },
  wizard(s, c) { face(s, c); s.lathe(0, -.12, .1, [[0, -.2], [.05, -.1], [.12, .08], [.1, .2], [0, .22]], c.bare ? c.B : '#d9d9d6', { n: 8, s: 1 }); s.cyl(0, .24, 0, .34, .035, c.P, { n: 18 }); s.cyl(0, .26, 0, .19, .26, c.P, { r2: .11, n: 12 }); limb(s, [0, .5, 0], [.03, .68, -.07], .11, .06, c.P); limb(s, [.03, .68, -.07], [.14, .78, -.14], .06, .012, c.P); s.cyl(0, .27, 0, .196, .055, c.T, { n: 12, r2: .185 }); },
  halo(s, c) { face(s, c); s.ball(0, .235, -.035, .168, c.T, { ry_: .11 }); s.box(0, .02, -.13, .25, .25, .07, c.T, { b: .03 }); s.at(0, .27, -.17, s => { s.geo(new T.TorusGeometry(.27, .028, 7, 24), c.bare ? c.B : '#ffdf73'); for (let i = 0; i < 12; i++) s.at(0, 0, 0, s => s.cyl(0, .28, 0, .022, i % 2 ? .1 : .17, c.bare ? c.B : '#ffdf73', { r2: .002, n: 5 }), { rz: i * PI / 6 }); }); },
};

// ---------- Backs: fixed between the shoulders, sticking out toward -z ----------
const BACKS = {
  cape(s, c) { const w = [[.3, .12, -.05], [.33, -.2, -.16], [.4, -.55, -.26], [.47, -.92, -.42]]; for (let i = 0; i < 3; i++) { const [a, b] = [w[i], w[i + 1]]; for (let k = 0; k < 6; k++) { const f = (r, t) => { const x = (t / 6 * 2 - 1); return [x * r[0], r[1], r[2] - Math.abs(Math.sin(t * PI)) * 0 + (t % 2 ? .035 : -.02) * (1 + i * .5) + x * x * .12]; }; const q = [f(a, k), f(a, k + 1), f(b, k + 1), f(b, k)], cc = k % 2 ? c.P : c.D; for (const back of [0, 1]) { const v = q.map(p => s.vert(p[0], p[1], p[2] - back * .015, back ? cc : c.D)); back ? s.quad(v[0], v[1], v[2], v[3]) : s.quad(v[3], v[2], v[1], v[0]); } } } s.box(0, .08, -.05, .56, .09, .09, c.T, { b: .03 }); },
  quiver(s, c) { s.at(.06, -.2, -.14, s => { s.cyl(0, -.25, 0, .1, .55, c.L, { r2: .12, n: 10 }); s.cyl(0, .24, 0, .13, .06, c.T, { n: 10 }); s.cyl(0, -.27, 0, .105, .06, c.T, { n: 10 }); for (let i = 0; i < 5; i++) { const x = Math.sin(i * 2.5) * .055, z = Math.cos(i * 2.5) * .055; s.cyl(x, .2, z, .012, .3, c.W, { n: 5 }); s.box(x, .42, z, .06, .13, .012, i % 2 ? c.P : c.B, { b: .004 }); s.box(x, .42, z, .012, .13, .06, i % 2 ? c.P : c.B, { b: .004 }); } }, { rz: -.45 }); },
  keg(s, c) { s.at(0, -.36, -.27, s => { s.lathe(0, 0, 0, [[0, 0], [.17, 0], [.22, .14], [.235, .25], [.22, .36], [.17, .5], [0, .5]], c.W, { n: 14 }); for (const y of [.07, .4]) s.cyl(0, y, 0, .205, .045, c.M, { n: 14, r2: .21 }); s.cyl(0, .23, 0, .243, .05, c.P, { n: 14 }); limb(s, [0, .5, 0], [.04, .64, 0], .014, .012, c.B); s.ball(.045, .66, 0, .04, c.F, { n: 6, k: 4 }); }); },
  satchel(s, c) { s.box(0, -.42, -.2, .46, .42, .22, c.L, { b: .05 }); s.box(0, -.14, -.21, .48, .16, .25, dark(c.L, .15), { b: .05 }); const w = c.bare ? c.B : '#f2f0e6', r = c.bare ? c.K : '#d23a35'; s.box(0, -.38, -.32, .22, .22, .02, w, { b: .005 }); s.box(0, -.35, -.335, .05, .16, .02, r, { b: .003 }); s.box(0, -.295, -.335, .16, .05, .02, r, { b: .003 }); s.at(0, .1, -.2, s => s.cyl(0, -.24, 0, .08, .48, c.B, { n: 10 }), { rz: PI / 2 }); },
  banner(s, c) { limb(s, [0, -.4, -.12], [0, 1.12, -.2], .028, .024, c.W); s.at(0, 1.06, -.2, s => limb(s, [-.3, 0, 0], [.3, 0, 0], .022, .022, c.T)); s.cyl(0, 1.1, -.2, .045, .16, c.T, { r2: .003, n: 6 }); s.at(0, 1.05, -.18, s => { s.slab([[-.27, 0], [.27, 0], [.27, -.5], [.14, -.62], [0, -.5], [-.14, -.62], [-.27, -.5]].reverse(), .025, c.P); s.slab([[0, -.12], [.1, -.27], [0, -.42], [-.1, -.27]].reverse(), .05, c.T); s.box(0, -.07, 0, .54, .04, .035, c.D, { b: .005 }); }); },
  wings(s, c) { for (const k of [-1, 1]) s.at(k * .07, .02, -.1, s => { limb(s, [0, 0, 0], [k * .34, .32, -.12], .045, .035, c.P); const w = c.bare ? c.B : light(c.P, .35); for (let i = 0; i < 6; i++) { const t = i / 5, a = [k * (.34 - t * .28), .32 - t * .26, -.12 + t * .06], b = [k * (.86 - t * .5), .3 - t * .62 + (i ? 0 : .22), -.24 + t * .04], m = between(a, b, .55); s.sheet([[a[0], a[1] + .05, a[2], undefined, c.P], [m[0], m[1] + .08, m[2], undefined, w], [b[0], b[1], b[2] - .01 * i, undefined, w], [m[0] - k * .02, m[1] - .07, m[2] + .01, undefined, dark(w, .2)], [a[0], a[1] - .05, a[2], undefined, c.D]], k > 0 ? [[0, 1, 2, 3, 4]] : [[4, 3, 2, 1, 0]]); } }); },
  servo(s, c) { s.box(0, -.3, -.13, .32, .38, .16, c.M, { b: .04 }); s.cyl(.0, -.16, -.24, .06, .06, c.T, { n: 8 }); const a = [.12, .05, -.18], b = [.42, .36, -.26], d = [.5, .5, .18]; limb(s, a, b, .06, .05, c.M); s.ball(...b, .075, c.T, { n: 8, k: 5 }); limb(s, b, d, .045, .04, c.M); s.ball(...d, .055, c.T, { n: 8, k: 5 }); },
  shell(s, c) { s.at(0, -.3, -.1, s => { s.ball(0, 0, 0, .36, c.P, { ry_: .44, rz_: .24, n: 14 }); for (const [x, y, z] of [[0, .28, -.18], [0, 0, -.25], [0, -.26, -.18], [.2, .14, -.17], [-.2, .14, -.17], [.2, -.14, -.17], [-.2, -.14, -.17]]) limb(s, [x, y, z], [x * 1.7, y * 1.45 + .02, z * 1.75], .05, .004, c.B); }); s.cyl(0, -.32, -.09, .372, .06, c.T, { n: 14, s: [1, 1, .66] }); },
  reactor(s, c) { s.box(0, -.36, -.18, .4, .5, .22, c.M, { b: .05 }); s.at(0, -.12, -.29, s => { s.cyl(0, 0, 0, .14, .06, c.T, { n: 14 }); s.cyl(0, .04, 0, .1, .04, c.E, { n: 14, top: light(c.E, .6) }); }, { rx: -PI / 2 }); for (const k of [-1, 1]) { s.cyl(k * .15, .1, -.18, .06, .34, c.M, { n: 10 }); s.cyl(k * .15, .4, -.18, .075, .06, c.T, { n: 10, top: c.K }); s.cyl(k * .15, .2, -.18, .066, .05, c.F, { n: 10 }); } },
};

// ---------- Bases: the top is at y = 0 ----------
const R0 = .56;
function disc(s, c, top) { s.cyl(0, -.12, 0, R0 + .05, .12, c.bare ? c.K : '#23262b', { n: 28, r2: R0, top, shade: 0 }); }
const BASES = {
  plain(s, c) { disc(s, c, c.bare ? c.H : c.ground); },
  cobbles(s, c) { disc(s, c, dark(c.ground, .3)); const r = rng(4), st = c.bare ? c.T : '#8b8d92'; for (let i = 0; i < 26; i++) { const a = i * 2.4, d = Math.sqrt(i / 26) * .5; s.ball(Math.sin(a) * d, 0, Math.cos(a) * d, .075 + r() * .025, mix(st, c.K, r() * .35), { ry_: .035, n: 7, k: 4 }); } },
  grass(s, c) { disc(s, c, c.ground); const r = rng(8); for (let i = 0; i < 46; i++) { const a = r() * 7, d = .2 + r() * .33, x = Math.sin(a) * d, z = Math.cos(a) * d, h = .12 + r() * .2; s.at(x, 0, z, s => s.cyl(0, 0, 0, .022, h, mix(c.grass, c.D, r() * .5), { r2: .001, n: 4, shade: .3 }), { rx: (r() - .5) * .7, rz: (r() - .5) * .7 }); } s.ball(.36, .02, .28, .06, c.bare ? c.B : '#e8c84c', { n: 6, k: 4 }); },
  bones(s, c) { disc(s, c, dark(c.ground, .35)); const r = rng(5); for (const [x, z, a] of [[.36, .26, .4], [-.4, .2, -.7], [.1, .47, .1], [-.2, -.42, 2.6]]) s.at(x, .06, z, s => { s.ball(0, 0, 0, .1, c.B, { ry_: .095 }); s.box(0, -.09, .05, .11, .07, .09, c.B, { b: .02 }); for (const k of [-1, 1]) s.ball(k * .04, 0, .085, .026, c.K, { n: 6, k: 4 }); }, { ry: a }); for (let i = 0; i < 12; i++) { const a = r() * 7, d = .15 + r() * .35, x = Math.sin(a) * d, z = Math.cos(a) * d, b = r() * 6; limb(s, [x, .02, z], [x + Math.sin(b) * .18, .03 + r() * .05, z + Math.cos(b) * .18], .02, .02, c.B, { n: 5 }); } },
  rock(s, c) { disc(s, c, c.ground); const st = c.bare ? c.W : '#7d7a75', r = rng(3); const jag = (R, h, y, x, z) => s.lathe(x, y, z, [[R * 1.1, 0], [R, h * .5], [R * .86, h], [0, h]], (st), { n: 7, ry: r() * 3 }); jag(.48, .13, 0, 0, 0); jag(.38, .11, .12, -.02, -.02); jag(.15, .2, .05, .4, .22); jag(.12, .12, .02, -.42, .24); },
  ice(s, c) { const ic = c.bare ? c.B : '#a9dcf2'; disc(s, c, ic); const r = rng(6); for (let i = 0; i < 9; i++) { const a = i * .72 + .3, d = .4 + r() * .1; s.at(Math.sin(a) * d, 0, Math.cos(a) * d, s => s.cyl(0, -.02, 0, .06, .14 + r() * .24, ic, { r2: .004, n: 5, top: '#fff', shade: .1 }), { rx: Math.cos(a) * .35, rz: -Math.sin(a) * .35 }); } },
  lava(s, c) { const hot = c.bare ? c.B : c.F === '#a6ff5e' ? '#a6ff5e' : '#ff7a1c'; disc(s, c, hot); const r = rng(9); for (let i = 0; i < 17; i++) { const a = i * 2.4, d = Math.sqrt(i / 17) * .5; s.cyl(Math.sin(a) * d, -.01, Math.cos(a) * d, .1 + r() * .03, .045 + r() * .03, c.bare ? c.H : '#33292a', { n: 6, r2: .075 }); } flame(s, c, .42, 0, .2, .5); flame(s, c, -.4, 0, .28, .4); flame(s, c, .1, 0, -.46, .5); },
  ruin(s, c) { disc(s, c, dark(c.ground, .2)); const st = c.bare ? c.T : '#a29a8c', r = rng(12); for (let row = 0; row < 4; row++) for (let i = 0; i < 5 - (row > 1 ? row - 1 : 0) * 1.4; i++) { const a = PI + (i - 2) * .36 + (row % 2) * .16; s.at(Math.sin(a) * .47, row * .13, Math.cos(a) * .47, s => s.box(0, 0, 0, .17, .125, .11, mix(st, c.K, r() * .25), { b: .018 }), { ry: a }); } for (const [x, z] of [[.4, .28], [-.38, .3]]) s.at(x, 0, z, s => s.box(0, 0, 0, .15, .09, .1, st, { b: .02 }), { ry: x * 4 }); },
  plinth(s, c) { const w = c.bare ? c.L : '#5b3522', g = c.bare ? c.T : '#d8a83e'; s.lathe(0, -.3, 0, [[.66, 0], [.66, .06], [.6, .09], [.57, .22], [.62, .26], [.62, .3], [0, .3]], w, { n: 28 }); s.cyl(0, -.045, 0, .625, .03, g, { n: 28 }); s.box(0, -.21, .575, .32, .1, .04, g, { b: .01 }); s.cyl(0, -.005, 0, .5, .012, c.bare ? c.H : c.ground, { n: 28 }); },
};

// ---------- Bodies ----------
// Each returns where things attach. arms is a list of [right shoulder, left shoulder] pairs. big is the size of the base.
function legs(s, c, o = {}) {
  const w = o.w || .15, h = o.h || .5, r = o.r || .1, pant = o.pant || c.D, boot = o.boot || c.L, st = o.stride || 0;
  for (const k of [-1, 1]) {
    const hip = [k * w * .8, h, 0], knee = [k * w * 1.15, h * .54, .07 + k * st * .6], foot = [k * w * 1.25, .1, -.02 + k * st];
    limb(s, hip, knee, r * 1.1, r * .92, pant); limb(s, knee, foot, r * .9, r * .8, boot);
    s.box(foot[0], 0, foot[2] + .05, r * 2, .12, r * 3.1, boot, { b: .035 });
    if (o.guard) s.ball(knee[0], knee[1], knee[2] + r * .55, r * .78, o.guard, { n: 8, k: 5 });
  }
}
function chest(s, c, y, o = {}) {
  const w = o.w || .25, h = o.h || .42, d = o.d || .17, k = o.c || c.P;
  s.loft([{ p: [0, y, 0], rx: w * .8, ry: d * .9, c: k }, { p: [0, y + h * .35, .01], rx: w * .84, ry: d * .98, c: k }, { p: [0, y + h * .8, .01], rx: w * 1.02, ry: d * 1.08, c: k }, { p: [0, y + h, 0], rx: w * .62, ry: d * .66, c: k }], { n: 14, up: [0, 0, 1] });
  s.cyl(0, y - .03, 0, w * .86, .09, o.belt || c.L, { n: 14, s: [1, 1, d / w * 1.1] }); s.box(0, y - .03, d * .93, .1, .09, .04, c.T, { b: .015 });
}
const BODIES = {
  recruit(s, c) { legs(s, c); chest(s, c, .52, { w: .22, d: .15 }); s.cyl(0, .36, 0, .24, .18, c.P, { r2: .19, n: 12, s: [1, 1, .8] }); return { arms: [[[-.27, .87, 0], [.27, .87, 0]]], neck: [0, .97, 0], back: [0, .86, -.13], sleeve: 'P' }; },
  footman(s, c) { legs(s, c, { r: .115, guard: c.M, boot: c.M }); chest(s, c, .52, { w: .28, d: .2, c: c.M }); s.slab([[-.13, .94], [.13, .94], [.1, .42], [-.1, .42]].reverse(), .44, c.P); for (const k of [-1, 1]) { s.at(k * .34, .88, 0, s => s.ball(0, 0, 0, .17, c.P, { ry_: .13 })); s.box(k * .2, .36, .06, .16, .18, .3, c.M, { b: .04 }); } return { arms: [[[-.34, .85, 0], [.34, .85, 0]]], neck: [0, .99, 0], back: [0, .86, -.19], sleeve: 'M' }; },
  runner(s, c) { legs(s, c, { r: .08, h: .54, stride: .2, pant: c.K, boot: c.P }); s.at(0, .56, 0, s => chest(s, c, 0, { w: .2, h: .4, d: .14 }), { rx: .22 }); s.at(0, .96, .1, s => { s.geo(new T.TorusGeometry(.12, .055, 7, 14).rotateX(PI / 2), c.T); limb(s, [.05, 0, -.1], [.18, -.06, -.36], .05, .035, c.T); limb(s, [.18, -.06, -.36], [.14, .02, -.6], .035, .012, c.T); }); return { arms: [[[-.24, .9, .08], [.24, .9, .08]]], neck: [0, 1, .12], back: [0, .88, -.07], sleeve: 'K' }; },
  hauler(s, c) { legs(s, c, { r: .15, h: .4, w: .19, pant: c.L }); chest(s, c, .42, { w: .38, h: .48, d: .29 }); for (const k of [-1, 1]) { s.box(k * .27, .38, .17, .17, .19, .13, c.L, { b: .03 }); s.box(k * .27, .52, .18, .18, .06, .14, dark(c.L, .2), { b: .02 }); limb(s, [k * .1, .44, .31], [k * .23, .87, .16], .035, .035, c.L); s.ball(k * .36, .82, 0, .15, c.D, { n: 10, k: 6 }); } s.at(0, .4, -.33, s => s.cyl(0, -.3, 0, .085, .6, c.B, { n: 10 }), { rz: PI / 2 }); return { arms: [[[-.4, .8, 0], [.4, .8, 0]]], neck: [0, .92, .02], back: [0, .82, -.25], sleeve: 'D', thick: 1.35 }; },
  priest(s, c) { s.lathe(0, 0, 0, [[.36, 0], [.33, .1], [.25, .42], [.21, .58]], c.P, { n: 14 }); chest(s, c, .54, { w: .23, h: .42, d: .16 }); const w = c.bare ? c.B : '#f2f0e6', r = c.bare ? c.K : '#d23a35'; s.at(0, .08, .02, s => s.slab([[-.13, .8], [.13, .8], [.19, 0], [-.19, 0]].reverse(), .02, w), { rx: -.12, s: 1 }); s.at(0, .09, .3, s => { s.slab([[-.12, .78], [.12, .78], [.19, 0], [-.19, 0]].reverse(), .03, w); s.box(0, .47, .02, .05, .17, .02, r, { b: .003 }); s.box(0, .53, .02, .17, .05, .02, r, { b: .003 }); }, { rx: -.17 }); for (let i = 0; i < 3; i++) { s.cyl(-.24 + i * .06, .5, .17 - (2 - i) * .045, .028, .1, [c.E, c.F, c.T][i], { n: 7 }); } return { arms: [[[-.26, .89, 0], [.26, .89, 0]]], neck: [0, .97, 0], back: [0, .86, -.14], sleeve: 'P', holds: 1 }; },
  ogre(s, c) { legs(s, c, { r: .17, h: .46, w: .24, pant: c.L, boot: c.S }); s.ball(0, .74, .06, .42, c.S, { ry_: .38, rz_: .38, n: 16, k: 10 }); s.loft([{ p: [0, .8, -.02], rx: .42, ry: .32, c: c.S }, { p: [0, 1.08, -.04], rx: .5, ry: .3, c: c.S }, { p: [0, 1.28, -.02], rx: .3, ry: .2, c: c.S }], { n: 14, up: [0, 0, 1] }); s.cyl(0, .44, .02, .42, .14, c.L, { n: 16, s: [1, 1, .9] }); s.slab([[-.2, .5], [.2, .5], [.16, .18], [0, .12], [-.16, .18]].reverse(), .82, c.P); limb(s, [-.42, 1.2, .1], [.3, .58, .4], .06, .06, c.L); s.ball(.44, 1.14, 0, .23, c.P, { ry_: .18 }); for (const a of [-.4, 0, .4]) limb(s, [.44 + a * .3, 1.28, 0], [.47 + a * .55, 1.45, 0], .04, .004, c.B); return { arms: [[[-.5, 1.08, 0], [.5, 1.08, 0]]], neck: [0, 1.27, .08], back: [0, 1.1, -.3], sleeve: 'S', thick: 1.9, big: 1.32, reach: 1.35, wScale: 1.25, head: 1.1 }; },
  fourarms(s, c) { legs(s, c, { r: .11, h: .55, pant: c.K, boot: c.P }); s.loft([{ p: [0, .52, 0], rx: .2, ry: .15, c: c.S }, { p: [0, .74, .01], rx: .23, ry: .16, c: c.S }, { p: [0, .98, .01], rx: .33, ry: .2, c: c.S }, { p: [0, 1.12, 0], rx: .18, ry: .13, c: c.S }], { n: 14, up: [0, 0, 1] }); s.cyl(0, .48, 0, .23, .1, c.T, { n: 14, s: [1, 1, .8] }); s.slab([[-.14, .5], [.14, .5], [.1, .16], [-.1, .16]].reverse(), .36, c.P); s.geo(new T.TorusGeometry(.18, .045, 7, 16).rotateX(PI / 2.2).translate(0, 1.07, .03), c.T); limb(s, [-.2, 1.05, .15], [.17, .58, .15], .035, .035, c.P); return { arms: [[[-.36, 1.02, 0], [.36, 1.02, 0]], [[-.28, .74, .02], [.28, .74, .02]]], neck: [0, 1.11, .01], back: [0, .98, -.17], sleeve: 'S' }; },
  automaton(s, c) { for (const k of [-1, 1]) { s.box(k * .2, 0, .02, .24, .14, .38, c.K, { b: .03 }); limb(s, [k * .2, .12, 0], [k * .18, .48, 0], .07, .07, c.M); s.box(k * .19, .22, .03, .18, .18, .2, c.P, { b: .03 }); } s.box(0, .44, 0, .4, .14, .28, c.K, { b: .03 }); s.box(0, .56, 0, .62, .48, .42, c.P, { b: .07 }); s.box(0, .66, .2, .36, .24, .05, c.M, { b: .02 }); for (let i = 0; i < 3; i++) s.box(0, .69 + i * .065, .23, .28, .028, .02, c.K, { b: .003 }); s.cyl(0, 1.03, 0, .22, .06, c.M, { n: 14 }); s.ball(0, 1.08, 0, .2, c.M, { ry_: .17 }); s.at(0, 1.13, .16, s => { s.cyl(0, 0, 0, .075, .06, c.T, { n: 10 }); s.cyl(0, .04, 0, .052, .035, c.F, { n: 10, top: light(c.F, .4) }); }, { rx: PI / 2 }); limb(s, [.1, 1.2, -.05], [.15, 1.42, -.08], .014, .01, c.M); s.ball(.15, 1.43, -.08, .03, c.F, { n: 6, k: 4 }); for (const [x, y] of [[-.25, .62], [.25, .62], [-.25, .96], [.25, .96]]) s.ball(x, y, .21, .022, c.T, { n: 6, k: 4 }); for (const k of [-1, 1]) s.ball(k * .36, .92, 0, .13, c.M, { n: 10, k: 6 }); return { arms: [[[-.4, .92, 0], [.4, .92, 0]]], back: [0, .92, -.21], sleeve: 'M', thick: 1.25, big: 1.1 }; },
  wraith(s, c) { const r = rng(2); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; limb(s, [Math.sin(a) * .2, .42, Math.cos(a) * .17], [Math.sin(a) * (.3 + r() * .1), .03 + r() * .16, Math.cos(a) * .3 - .06], .1, .008, i % 2 ? c.P : c.D); } limb(s, [0, .05, -.02], [0, .3, 0], .05, .12, c.E); s.lathe(0, .34, 0, [[.26, 0], [.23, .15], [.21, .28]], c.P, { n: 12 }); chest(s, c, .58, { w: .25, h: .42, d: .16, belt: c.D }); s.cyl(0, .93, 0, .3, .09, c.D, { r2: .16, n: 12 }); gem(s, 0, .8, .19, .055, c.E); return { arms: [[[-.28, .92, 0], [.28, .92, 0]]], neck: [0, 1, .03], back: [0, .9, -.14], sleeve: 'P', thick: .85, hand: 'B' }; },
  centaur(s, c) { const h = c.bare ? c.S : c.H; for (const [x, z, k] of [[-.16, .24, 1], [.16, .3, 0], [-.17, -.42, 0], [.17, -.38, 1]]) { limb(s, [x, .5, z], [x * 1.1, .27, z + .05 + k * .08], .1, .06, h); limb(s, [x * 1.1, .27, z + .05 + k * .08], [x * 1.1, .07 + k * .06, z + k * .02], .055, .045, h); s.cyl(x * 1.1, k * .06, z + .01 + k * .02, .075, .09, c.K, { r2: .055, n: 8 }); } s.loft([{ p: [0, .6, -.55], rx: .1, ry: .12, c: h }, { p: [0, .62, -.42], rx: .22, ry: .23, c: h }, { p: [0, .58, -.05], rx: .22, ry: .22, c: h }, { p: [0, .64, .28], rx: .21, ry: .23, c: h }, { p: [0, .7, .4], rx: .1, ry: .13, c: h }], { n: 12 }); s.loft([{ p: [0, .74, -.42], rx: .25, ry: .13, c: c.P }, { p: [0, .72, 0], rx: .25, ry: .13, c: c.P }], { n: 12 }); for (const k of [-1, 1]) s.box(k * .225, .48, -.2, .03, .28, .4, c.P, { b: .01 }); limb(s, [0, .68, -.58], [0, .6, -.76], .07, .08, c.K); limb(s, [0, .6, -.76], [0, .22, -.84], .08, .01, c.K); s.at(0, .74, .27, s => { chest(s, c, 0, { w: .25, h: .42, d: .17, c: c.M }); s.slab([[-.1, .4], [.1, .4], [.07, 0], [-.07, 0]].reverse(), .38, c.P); }); return { arms: [[[-.3, 1.08, .27], [.3, 1.08, .27]]], neck: [0, 1.17, .29], back: [0, 1.06, .1], sleeve: 'M', big: 1.4 }; },
  colossus(s, c) { const st = c.bare ? c.W : '#77736f'; for (const k of [-1, 1]) { s.box(k * .29, 0, .03, .32, .2, .46, st, { b: .06 }); s.box(k * .28, .18, 0, .26, .32, .28, dark(st, .1), { b: .06 }); s.box(k * .28, .24, .12, .22, .2, .1, c.P, { b: .03 }); } s.box(0, .46, 0, .62, .2, .42, dark(st, .15), { b: .05 }); s.box(0, .62, 0, .94, .66, .56, st, { b: .13 }); s.box(0, .92, .02, 1, .2, .6, c.P, { b: .08 }); s.at(0, .8, .27, s => { s.cyl(0, 0, 0, .19, .06, c.M, { n: 14 }); s.cyl(0, .03, 0, .15, .05, c.F, { n: 14, top: light(c.F, .4) }); }, { rx: PI / 2 }); for (let i = -1; i < 2; i++) s.box(i * .09, .65, .335, .03, .3, .03, c.K, { b: .005 }); for (const k of [-1, 1]) { s.at(k * .6, 1.12, 0, s => { s.box(0, -.14, 0, .36, .34, .46, st, { b: .1 }); s.box(0, .13, 0, .3, .1, .38, c.P, { b: .04 }); }); } for (const [x, z] of [[.2, -.2], [-.24, -.16]]) { s.cyl(x, 1.24, z, .06, .26, c.M, { n: 10 }); s.cyl(x, 1.46, z, .075, .05, c.T, { n: 10, top: c.K }); } return { arms: [[[-.62, 1.02, .02], [.62, 1.02, .02]]], neck: [0, 1.3, .16], back: [0, 1.1, -.27], sleeve: 'stone', thick: 2.3, big: 1.5, reach: 1.45, wScale: 1.4, head: 1.1 }; },
};

const TWO_AIMED = { crossbow: 1, cannon: 1 };
export function build(m) {
  const s = new Shape(), c = PALETTES[m.paint || 'none'], big = bigOf(m.body);
  const lift = m.base === 'rock' ? .2 : m.base === 'plinth' ? .02 : 0;
  s.at(0, 0, 0, s => BASES[m.base || 'plain'](s, c), { s: big });
  s.at(0, lift * big, 0, s => {
    const a = BODIES[m.body](s, c), th = a.thick || 1, rch = a.reach || 1, ws = a.wScale || 1;
    if (a.neck) s.at(...a.neck, s => HEADS[m.head || 'bare'](s, c), { s: a.head || 1 });
    if (m.back) s.at(...a.back, s => BACKS[m.back](s, c), { s: big > 1.25 ? 1.2 : 1 });
    // Hand out the weapons: big ones get a pair of hands
    const one = m.hands.filter(h => PARTS[h].hands === 1), two = m.hands.filter(h => PARTS[h].hands === 2);
    const sleeve = a.sleeve === 'stone' ? (c.bare ? c.W : '#77736f') : c[a.sleeve], skin = a.hand ? c[a.hand] : a.sleeve === 'stone' ? sleeve : m.body === 'automaton' ? c.M : c.S;
    const arm = (sh, h, k) => { const el = [(sh[0] + h[0]) / 2 + k * .09 * rch, Math.min(sh[1], h[1]) + Math.abs(sh[1] - h[1]) * .3 - .07, (sh[2] + h[2]) / 2 - .06]; limb(s, sh, el, .085 * th, .072 * th, sleeve); limb(s, el, h, .07 * th, .055 * th, a.sleeve === 'P' ? sleeve : skin); s.ball(...h, .072 * Math.sqrt(th), skin, { n: 8, k: 6 }); };
    const hold = (id, p, o) => s.at(...p, s => WEAPONS[id](s, c), { s: ws, ...o });
    a.arms.forEach((pair, n) => {
      const [R, L] = pair, mid = [0, (R[1] + L[1]) / 2, (R[2] + L[2]) / 2], low = n ? -.02 : 0, tilt = n ? .35 : 0;
      const canTwo = !a.holds && two.length;
      if (canTwo) {
        const id = two.shift();
        if (TWO_AIMED[id]) { const g = [R[0] * .45, mid[1] - .2 * rch + low, mid[2] + .3 * rch + .04]; hold(id, g, { ry: .12 }); arm(R, [g[0], g[1] - .05, g[2] - .06], -1); arm(L, [g[0] + .06, g[1] - .02, g[2] + .24 * ws], 1); }
        else if (id === 'longbow') { const g = [L[0] * .75, mid[1] - .06 + low, mid[2] + .52 * rch]; hold(id, [g[0], g[1], g[2] - .1], { rz: .12 }); arm(L, g, 1); arm(R, [L[0] * .5, g[1] + .02, mid[2] + .1], -1); }
        else { const g = [L[0] * .12, mid[1] - .36 * rch + low, mid[2] + .3 * rch], rz = .62 + tilt * .6, rx = .22 + tilt, up = V(0, .36 * ws, 0).applyEuler(new T.Euler(rx, 0, rz, 'YXZ')); hold(id, g, { rz, rx }); arm(L, g, 1); arm(R, [g[0] + up.x, g[1] + up.y, g[2] + up.z], -1); }
        return;
      }
      [[R, -1], [L, 1]].forEach(([sh, k]) => {
        if (a.holds && k > 0) { const h = [sh[0] * .9, sh[1] - .3, sh[2] + .24]; arm(sh, h, k); s.at(h[0], h[1], h[2] + .03, s => { s.cyl(0, 0, 0, .075, .12, c.B, { n: 10 }); s.box(0, .11, 0, .05, .04, .05, c.T); }); return; }
        const id = one.shift() || two.shift();
        if (!id) { arm(sh, [sh[0] * 1.18, sh[1] - .42 * rch, sh[2] + .08], k); return; }
        const guard = id === 'shield' || id === 'buckler', aim = id === 'pistol';
        const h = guard ? [sh[0] * 1.02, sh[1] - .26 * rch + low, sh[2] + .27 * rch] : aim ? [sh[0] * 1.02, sh[1] - .06 + low, sh[2] + .42 * rch] : [sh[0] * 1.32, sh[1] - .24 * rch + low + (n ? -.06 : 0), sh[2] + .24 * rch];
        arm(sh, h, k);
        hold(id, h, guard ? { ry: k * .3 } : aim ? {} : { rx: .3 + tilt, rz: -k * (.22 + tilt * .7) });
      });
    });
    if (m.back === 'servo') { const id = one.shift() || two.shift(), p = [a.back[0] + .5, a.back[1] + .5, a.back[2] + .18]; if (id) hold(id, big > 1.25 ? [p[0] + .1, p[1] + .1, p[2] + .04] : p, { rx: .35, rz: -.25 }); }
  });
  return shade(s.build());
}
export const bigOf = body => ({ ogre: 1.32, automaton: 1.1, centaur: 1.4, colossus: 1.5 })[body] || 1;

// Lighter where the light falls from above, darker in the folds and near the ground, the way miniatures are painted
function shade(g, ground = 0) {
  const n = g.attributes.normal, p = g.attributes.position, c = g.attributes.color;
  for (let i = 0; i < n.count; i++) {
    const k = .8 + .26 * Math.max(0, n.getY(i)) - .16 * Math.max(0, -n.getY(i)) + Math.min(.1, Math.max(-.06, (p.getY(i) - ground) * .1 - .03));
    c.setXYZ(i, Math.min(1, c.getX(i) * k), Math.min(1, c.getY(i) * k), Math.min(1, c.getZ(i) * k));
  }
  return g;
}

// One part on its own, for the sprue
export function buildPart(id) {
  const s = new Shape(), p = PARTS[id], c = PALETTES.none;
  if (p.kind === 'hand') WEAPONS[id](s, c);
  else if (p.kind === 'head') HEADS[id](s, c);
  else if (p.kind === 'back') BACKS[id](s, c);
  else if (p.kind === 'base') BASES[id](s, c);
  else if (p.kind === 'body') { const a = BODIES[id](s, c); if (a.neck) s.ball(...a.neck, .07 * (a.head || 1), c.S, { n: 8, k: 5 }); const th = a.thick || 1; for (const pair of a.arms) pair.forEach((sh, k) => { const d = k ? 1 : -1, h = [sh[0] * 1.15 + d * .06, sh[1] - .4 * (a.reach || 1), sh[2] + .14]; const stone = a.sleeve === 'stone' ? c.W : c[a.sleeve]; limb(s, sh, [h[0], (sh[1] + h[1]) / 2, sh[2] + .02], .085 * th, .072 * th, stone); limb(s, [h[0], (sh[1] + h[1]) / 2, sh[2] + .02], h, .07 * th, .055 * th, stone); s.ball(...h, .07 * Math.sqrt(th), c.S, { n: 8, k: 6 }); }); }
  else if (id === 'knife') { s.cyl(0, -.5, 0, .075, .85, '#ffc93c', { n: 10 }); for (let i = 0; i < 5; i++) s.cyl(0, .02 + i * .05, 0, .08, .02, '#2c2f36', { n: 10 }); s.cyl(0, .35, 0, .06, .14, '#b9c2c9', { n: 10, r2: .045 }); s.slab([[-.045, .47], [.045, .47], [.045, .62], [-.045, .9]], .02, '#e4ebef', { edge: '#fff' }); }
  else if (p.kind === 'paint') pot(s, PALETTES[p.paint].P);
  return s.build();
}
function pot(s, paint) {
  s.lathe(0, 0, 0, [[.0, 0], [.3, 0], [.33, .04], [.33, .42], [.27, .5], [.27, .54]], paint, { n: 20 });
  s.cyl(0, .13, 0, .337, .24, '#f1efe6', { n: 20, shade: .05 }); s.cyl(0, .17, 0, .342, .05, paint, { n: 20, shade: 0 });
  s.at(0, .54, 0, s => { s.cyl(0, 0, 0, .3, .16, '#23262b', { n: 20, top: '#34383f' }); s.box(0, .02, .32, .16, .05, .1, '#23262b', { b: .02 }); s.cyl(0, .155, 0, .16, .015, paint, { n: 16, shade: 0 }); });
  s.at(.5, -.0, .28, s => { s.ball(0, .0, 0, .17, paint, { ry_: .035, n: 12 }); s.ball(.17, 0, .06, .06, paint, { ry_: .02, n: 8 }); });
}
