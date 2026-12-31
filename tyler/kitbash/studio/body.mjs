// Skeletons to hang things on, and the clothes, armor and faces most figures share.
import * as T from '../../../violet/wildhearth/lib/three.js';
import { rng, mixp } from './clay.mjs';

const V = (x, y, z) => new T.Vector3(x, y, z), PI = Math.PI;
export const pair = f => { f(-1); f(1); };
const E = (rx = 0, ry = 0, rz = 0) => new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), mv = (x, y, z) => new T.Matrix4().makeTranslation(x, y, z);
const egg = (X, Y, Z, x, y, z, a, b, c) => { X -= x; Y -= y; Z -= z; const k = Math.hypot(X / a, Y / b, Z / c); return k * (k - 1) / (Math.hypot(X / a / a, Y / b / b, Z / c / c) || 1e-6); };
// A frame at a with y running to b and z as close to front as it can be
export function bone(a, b, front = [0, 0, 1]) {
  const y = V(...b).sub(V(...a)), len = y.length(); y.normalize(); const z = V(...front); z.addScaledVector(y, -z.dot(y)).normalize(); const x = V(0, 0, 0).crossVectors(y, z);
  return Object.assign(new T.Matrix4().makeBasis(x, y, z).setPosition(...a), { len });
}
// Where the joint of a limb goes when its ends are fixed
function bend(a, c, l1, l2, pole) {
  const A = V(...a), C = V(...c), d = C.clone().sub(A), D = Math.min(d.length(), (l1 + l2) * .999); d.normalize(); const p = V(...pole); p.addScaledVector(d, -p.dot(d)).normalize();
  const x = (l1 * l1 - l2 * l2 + D * D) / 2 / D, h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); return A.addScaledVector(d, x).addScaledVector(p, h).toArray();
}

// o.hip: where the hips are. o.turn: how they face. o.chest: [forward, turn, lean]. R and L: feet as { at: [x, z], yaw, lift, tip }.
// o.beast: legs that bend backward at the ankle.
export function rig(o = {}) {
  const hip = o.hip || [0, .5, 0], w = o.w || .11, P = mv(...hip).multiply(E(o.lean || 0, o.turn || 0, o.roll || 0)), at = (m, p) => V(...p).applyMatrix4(m).toArray();
  const C = P.clone().multiply(mv(0, o.waist ?? .09, 0)).multiply(E(...(o.chest || [0, 0, 0]))), sw = o.sw || .27, sh = o.sh || .35, J = { pelvis: P, chest: C, legs: {}, o };
  for (const [k, x] of [['R', -1], ['L', 1]]) {
    const f = { at: [x * .17, .02], yaw: x * .3, lift: 0, tip: 0, ...o[k] }, top = at(P, [x * w, 0, 0]), F = mv(f.at[0], f.lift, f.at[1]).multiply(E(0, f.yaw, 0)).multiply(E(f.tip, 0, 0)), front = V(Math.sin(f.yaw), .25, Math.cos(f.yaw)).toArray();
    if (o.beast) {
      const h = o.hock ?? .2, ball = at(F, [0, .05, .03]), heel = at(F, [0, h, -.1]), l = (o.leg || hip[1] - h + .06) * .56, knee = bend(top, heel, l, l, front);
      J.legs[k] = { x, foot: F, thigh: bone(top, knee, front), shin: bone(knee, heel, front), hock: bone(heel, ball, front), knee, top };
    } else {
      const ankle = at(F, [0, .085, -.02]), l = (o.leg || hip[1] - .02) * .51, knee = bend(top, ankle, l, l, V(...front).add(V(x * (o.bow || 0), 0, 0)).toArray());
      J.legs[k] = { x, foot: F, thigh: bone(top, knee, front), shin: bone(knee, ankle, front), knee, top };
    }
  }
  J.arms = [at(C, [-sw, sh, o.sz || 0]), at(C, [sw, sh, o.sz || 0])];
  const neck = o.neck || [0, sh + .1, .02], look = o.look || [0, 0, 0];
  // The head looks ahead unless told otherwise, whatever the chest does
  const nk = at(C, neck), e = new T.Euler().setFromRotationMatrix(C, 'YXZ'), keep = o.keep ?? .75;
  J.neck = mv(...nk).multiply(E(e.x * (1 - keep) + look[0], e.y * (1 - keep) + look[1], e.z * (1 - keep) + look[2]));
  J.back = C.clone().multiply(mv(...(o.back || [0, sh, -.14])));
  J.p = (p, m = C) => at(m, p); J.sw = sw; J.sh = sh; return J;
}
export const legs = (s, J, f) => { for (const k of ['R', 'L']) f(J.legs[k], k); };

// ---------- Legs ----------
export function trousers(s, J, c = 'D', r = .1, o = {}) {
  legs(s, J, (l, k) => { s.in(l.thigh, s => s.tube([[0, -.02, 0], [0, l.thigh.len * .4, .012], [0, l.thigh.len, 0]], [r * 1.12, r * 1.08, r * .8], c, { k: .04 })); s.in(l.shin, s => s.tube([[0, 0, 0], [0, l.shin.len * .35, -.015], [0, l.shin.len, 0]], [r * .8, r * .82, r * .55], c, { k: .03 }));
    if (o.folds !== 0) { s.in(l.thigh, s => s.bump((x, y, z) => .005 * Math.sin(y * 62 + x * 25 + z * 10) * Math.max(0, 1 - Math.abs(y - l.thigh.len * .75) * 7), [-.16, 0, -.16], [.16, l.thigh.len, .16], c)); } });
}
export function boots(s, J, c = 'L', r = .1, o = {}) {
  legs(s, J, l => {
    const n = l.shin.len, top = o.top ?? .35;
    s.in(l.shin, s => { s.loft([[n * top, r * .92], [n * .7, r * .8], [n, r * .74]], c, { k: .012 }); if (o.cuff) s.loft([[n * top - .035, r * 1.12], [n * top + .035, r * 1.02]], o.cuff, { k: .003 }); if (o.wraps) for (let i = 0; i < 5; i++) s.torus(0, n * (top + .1 + i * .13), 0, r * .84, .011, o.wraps, { k: .004, rz: (i % 2 ? .25 : -.25) }); if (o.strap) for (const q of [.55, .8]) { s.torus(0, n * q, 0, r * .84, .012, o.strap, { k: .004 }); s.box(l.x * r * .84, n * q, .01, .015, .035, .035, 'T', { k: .003 }); } });
    foot(s, l, c, r, o);
  });
}
export function foot(s, l, c, r, o = {}) {
  s.in(l.foot, s => { s.tube([[0, .055, -.055], [0, .06, .03], [0, .042, .125]], [r * .68, r * .72, r * .55], c, { k: .025 }); if (o.sole !== 0) s.loft([[-.005, r * .72, r * 1.6, 0, .035], [.022, r * .72, r * 1.6, 0, .035]], 'K', { k: .002, sq: 2.6 }); if (o.toe) s.ball(0, .045, .145, [r * .5, r * .45, r * .5], o.toe, { k: .004 }); });
}
export function greaves(s, J, c = 'M', r = .1, o = {}) {
  legs(s, J, l => {
    const n = l.shin.len;
    s.in(l.thigh, s => { s.loft([[.03, r * 1.22, r * 1.2, 0, .01], [l.thigh.len * .85, r * .96, r, 0, .005]], c, { k: .006 }); s.torus(0, l.thigh.len * .82, 0, r * 1.0, .012, o.trim || 'T', { k: .003 }); });
    s.in(l.shin, s => { s.loft([[.0, r * .92, r * .95], [n * .35, r * .98, r * 1.02, 0, -.006], [n * .75, r * .76], [n + .015, r * .85]], c, { k: .006 }); s.tube([[0, .02, r * .95], [0, n * .4, r * 1.03], [0, n * .9, r * .8]], [.014, .012, .008], c + '+', { k: .012 }); s.torus(0, n * .93, 0, r * .84, .011, o.trim || 'T', { k: .003 });
      s.ball(0, -.005, r * .55, [r * .84, r * .9, r * .62], o.knee || c, { k: .003 }); s.at(0, -.005, r * .75, s => { s.torus(0, 0, .0, r * .6, .011, o.trim || 'T', { rx: PI / 2, k: .003 }); if (o.spike) s.cone(0, 0, .0, .03, .003, .11, 'M+', { rx: PI / 2, k: .003 }); }); s.ball(l.x * r * .95, -.005, 0, [.02, r * .6, r * .55], o.knee || c, { k: .004 }); });
    s.in(l.foot, s => { s.tube([[0, .06, -.055], [0, .065, .03], [0, .042, .135]], [r * .74, r * .78, r * .56], c, { k: .012 }); for (let i = 0; i < 3; i++) s.at(0, .055, .035 + i * .038, s => s.torus(0, 0, 0, r * (.78 - i * .09), .009, i === 1 && o.trim || c + '+', { rx: PI / 2 - .2, k: .002 })); s.loft([[-.005, r * .78, r * 1.75, 0, .035], [.018, r * .78, r * 1.75, 0, .035]], 'K', { k: .002, sq: 2.6 }); });
  });
}
// Legs of beasts, drakes and fiends: strong thighs, a raised heel, claws or a hoof
export function haunches(s, J, c = 'S', r = .11, o = {}) {
  legs(s, J, l => {
    s.in(l.thigh, s => { s.tube([[0, -.02, -.01], [0, l.thigh.len * .45, .0], [0, l.thigh.len, 0]], [r * 1.3, r * 1.25, r * .75], c, { k: .06 }); });
    s.in(l.shin, s => { s.tube([[0, 0, 0], [0, l.shin.len * .35, -.02], [0, l.shin.len, 0]], [r * .78, r * .78, r * .42], c, { k: .035 }); });
    s.in(l.hock, s => s.tube([[0, 0, 0], [0, l.hock.len, 0]], [r * .44, r * .46], c, { k: .02 }));
    s.in(l.foot, s => {
      if (o.hoof) { s.loft([[-.005, r * .78, r * .95, 0, .045], [.09, r * .5, r * .55, 0, .015]], o.hoof, { k: .006 }); s.box(0, .03, .12, .014, .1, .12, 'K', { op: 'cut', b: .004, k: .004 }); for (let i = 0; i < 9; i++) { const a = i * .7; s.tube([[Math.sin(a) * r * .42, .16, .01 + Math.cos(a) * r * .42], [Math.sin(a) * r * .75, .07, .015 + Math.cos(a) * r * .8]], [.03, .004], o.tuft || 'H', { k: .008 }); } }
      else { s.ball(0, .045, .03, [r * .62, .05, r * .8], c, { k: .03 }); for (const a of [-.42, 0, .42]) { const x = Math.sin(a), z = Math.cos(a); s.tube([[x * r * .3, .045, .04], [x * r * 1.05, .055, .04 + z * r * .9], [x * r * 1.25, .03, .04 + z * r * 1.25]], [r * .34, r * .3, r * .24], c, { k: .016 }); s.tube([[x * r * 1.2, .038, .04 + z * r * 1.2], [x * r * 1.5, .04, .04 + z * r * 1.55], [x * r * 1.65, .0, .04 + z * r * 1.75]], [r * .17, r * .13, .003], 'B', { k: .005 }); } s.tube([[0, .07, -.02], [0, .05, -.09], [0, .01, -.12]], [r * .22, r * .17, .003], 'B', { k: .006 }); }
    });
  });
}

// ---------- Trunk ----------
export function torso(s, J, c, w = 1, o = {}) { s.in(J.pelvis, s => s.ball(0, .0, 0, [.17 * w, .13, .135 * w], o.hips || c, { k: .05 })); s.in(J.chest, s => s.loft([[-.08, .16 * w, .125 * w], [.04, .165 * w, .13 * w], [.2, .215 * w, .16 * w, 0, .01], [.33, .21 * w, .145 * w], [.42, .09 * w, .085 * w]], c, { k: .05 })); }
export function cuirass(s, J, c = 'M', w = 1, o = {}) {
  s.in(J.chest, s => {
    s.loft([[-.045, .178 * w, .145 * w], [.05, .175 * w, .148 * w], [.2, .238 * w, .195 * w, 0, .018], [.33, .23 * w, .165 * w, 0, .004], [.42, .12 * w, .11 * w]], c, { k: .012 });
    s.tube([[0, .36, .13 * w], [0, .22, .213 * w], [0, .06, .152 * w]], [.012, .016, .01], c, { k: .035 });
    s.loft([[-.05, .19 * w, .158 * w], [-.02, .187 * w, .156 * w]], o.trim || 'T', { k: .003 }); s.torus(0, .395, .012, [.135 * w, .13 * w], .017, o.trim || 'T', { k: .004, rx: .12 });
    pair(k => { s.tube([[k * .075 * w, .4, .1 * w], [k * .13 * w, .33, .165 * w], [k * .19 * w, .2, .15 * w]], .01, o.trim || 'T', { k: .003 }); s.ball(k * .1, .1, .152 * w, .013, o.trim || 'T', { k: .002 }); });
  });
}
export function faulds(s, J, c = 'M', w = 1, o = {}) {
  s.in(J.pelvis, s => { for (let i = 2; i >= 0; i--) s.loft([[.03 - i * .055 - .05, (.2 + i * .022) * w, (.165 + i * .02) * w], [.03 - i * .055 + .02, (.178 + i * .016) * w, (.145 + i * .015) * w]], c, { k: .002 }); });
  if (o.tassets !== 0) legs(s, J, l => s.in(l.thigh, s => { s.at(l.x * .035, .06, .105 * w, s => { s.prism([[-.07, -.05], [.07, -.05], [.075, .07], [0, .14], [-.075, .07]], .028, c, { k: .004 }); s.prism([[-.055, -.035], [.055, -.035], [.058, .06], [0, .115], [-.058, .06]], .02, o.trim || 'P', { z: .008, k: .001 }); }, { rx: .1 }); }));
}
export function belt(s, J, c = 'L', w = 1, o = {}) { s.in(J.pelvis, s => { const y = o.y ?? .075; s.loft([[y - .028, .19 * w, .155 * w], [y + .028, .185 * w, .152 * w]], c, { k: .003 }); if (o.buckle !== 0) { s.box(0, y, .16 * w, .09, .075, .025, o.buckle || 'T', { b: .012, k: .002 }); s.box(0, y, .172 * w, .045, .035, .02, 'K', { b: .004, k: 0 }); } }); }
// Things that hang from a belt: at is an angle around the hips
export function hang(s, J, what, at, w = 1, y = .03) {
  s.in(J.pelvis, s => s.at(Math.sin(at) * .2 * w, y, Math.cos(at) * .165 * w, s => {
    if (what === 'pouch') { s.box(0, -.045, .02, .1, .1, .06, 'L', { b: .022, k: .004 }); s.box(0, -.018, .028, .108, .055, .062, 'L-', { b: .018, k: .002 }); s.ball(0, -.038, .062, .012, 'T', { k: .001 }); }
    if (what === 'potion') { s.ball(0, -.07, .02, .042, 'E', { k: .003 }); s.cone(0, -.045, .02, .017, .017, .045, 'E-', { k: .003 }); s.ball(0, .005, .02, .016, 'W', { k: .001 }); s.torus(0, -.028, .02, .02, .008, 'L', { k: .001 }); }
    if (what === 'scroll') { s.tube([[-.07, -.04, .025], [.07, -.05, .025]], .027, 'N', { k: .002 }); for (const x of [-.075, .075]) s.ball(x, x < 0 ? -.04 : -.05, .025, .02, 'W', { k: .002 }); s.torus(0, -.045, .025, .028, .008, 'R', { rz: PI / 2, k: .001 }); }
    if (what === 'skull') skull(s, 0, -.08, .035, .42);
    if (what === 'dagger') { s.at(0, -.03, .02, s => { s.prism([[-.022, .03], [.022, .03], [.018, -.17], [0, -.2], [-.018, -.17]], .024, 'L-', { k: .002 }); s.box(0, .04, 0, .08, .018, .03, 'T', { k: .002 }); s.tube([[0, .04, 0], [0, .11, 0]], .013, 'K', { k: .002 }); s.ball(0, .12, 0, .019, 'T', { k: .002 }); }, { rz: .25 }); }
    if (what === 'rope') for (let i = 0; i < 3; i++) s.torus(0, -.07 - i * .006, .02 + i * .017, .052, .012, 'B-', { rx: PI / 2, k: .002, rz: i * .1 });
    if (what === 'lantern') { s.cone(0, -.13, .035, .045, .045, .02, 'T', { k: .002 }); s.cone(0, -.115, .035, .034, .034, .07, 'F', { k: .002 }); for (let i = 0; i < 4; i++) s.tube([[Math.sin(i * PI / 2) * .04, -.12, .035 + Math.cos(i * PI / 2) * .04], [Math.sin(i * PI / 2) * .04, -.045, .035 + Math.cos(i * PI / 2) * .04]], .008, 'T', { k: 0 }); s.cone(0, -.05, .035, .05, .015, .04, 'T', { k: .002 }); s.torus(0, .01, .035, .02, .006, 'M', { rx: PI / 2, k: .001 }); }
    if (what === 'seal') { s.prism([[-.022, 0], [.022, 0], [.026, -.15], [.008, -.135], [-.02, -.16]], .012, 'N', { z: .02, k: .001 }); s.ball(0, 0, .03, [.034, .034, .014], 'R', { k: .001 }); }
    if (what === 'book') { s.box(0, -.09, .03, .11, .15, .05, 'D', { b: .008, k: .002 }); s.box(.006, -.09, .03, .11, .13, .034, 'N', { b: .003, k: 0 }); s.box(0, -.09, .058, .04, .04, .014, 'T', { b: .004, k: 0 }); s.tube([[0, -.01, .03], [0, .04, 0]], .012, 'L', { k: .001 }); }
    if (what === 'bomb') { s.ball(0, -.07, .03, .05, 'K', { k: .003 }); s.cone(0, -.03, .03, .018, .018, .025, 'T', { k: .002 }); s.tube([[0, -.01, .03], [.02, .02, .04]], .007, 'B', { k: .001 }); }
  }, { ry: at }));
}
export function skull(s, x, y, z, k = .5, o = {}) {
  s.at(x, y, z, s => { s.ball(0, .03, 0, [.13, .125, .15], 'B', { k: .003 }); s.box(0, -.085, .06, .13, .1, .12, 'B', { b: .03, k: .02 }); pair(q => { s.ball(q * .055, .0, .13, [.037, .04, .04], 'K', { op: 'cut', k: .01 }); s.ball(q * .055, .0, .1, .025, 'K', { k: 0 }); }); s.prism([[-.018, -.055], [.018, -.055], [0, -.02]], .06, 'K', { op: 'cut', z: .14 }); if (o.teeth !== 0) for (const q of [-.036, -.012, .012, .036]) s.box(q, -.1, .125, .006, .055, .03, 'K', { op: 'paint', b: 0 }); }, { s: k, ...o });
}

export function pauldron(s, J, k, c = 'M', r = .15, o = {}) {
  s.in(J.chest, s => s.at(k * (J.sw + .02), J.sh + .02, J.o.sz || 0, s => {
    const flat = -r * .48 - (o.lames ?? 3) * .012, co = Math.cos(.22), si = Math.sin(.22) * k;
    for (let i = (o.lames ?? 3) - 1; i >= 0; i--) { const x = k * i * .028, y = -i * .052, R = [r * (1 - i * .05), r * .74, r * (1.06 - i * .05)]; s.put((X, Y, Z) => Math.max(egg(X, Y, Z, x, y, 0, ...R), flat - (Y * co + X * si)), [x - R[0], y - R[1], -R[2]], [x + R[0], y + R[1], R[2]], i ? c : o.top || c, { k: .002 }); }
    s.at(0, 0, 0, s => { s.torus(k * .006, -r * .02, 0, [r * 1.0, r * 1.06], .014, o.trim || 'T', { rz: k * -.1, k: .003 }); if (o.studs !== 0) for (let i = 0; i < 7; i++) { const a = -1.2 + i * .4; s.ball(k * Math.cos(a) * r * .86, r * .24, Math.sin(a) * r * .9, .013, o.stud || 'T', { k: .001 }); } if (o.rim) { s.at(-k * r * .72, r * .52, 0, s => s.prism([[-.012, 0], [.012, 0], [.014, .13], [-.006, .14]], r * 1.5, c, { k: .006 }), { rz: k * .25 }); s.at(-k * r * .72, r * .52, 0, s => s.tube([[0, .135, -r * .7], [0, .15, 0], [0, .135, r * .7]], .012, o.trim || 'T', { k: .002 }), { rz: k * .25 }); } o.more?.(s, k, r); }, { rz: k * -.12 });
  }));
}
export const spike = (s, a, b, r, c = 'B', o = {}) => s.tube([a, mixp(a, b, .5), b], [r, r * .72, .003], c, { k: .008, ...o });
export function horn(s, pts, r, c = 'B', o = {}) { const n = pts.length - 1; s.tube(pts, pts.map((_, i) => Math.max(.004, r * (1 - (i / n) ** 1.3))), c, { k: .012, n: 6, ...o }); }

// ---------- Cloth ----------
// A panel hanging from a frame. wave: how it swings; w0 and w1 are half widths; rag tears the hem
export function panel(s, m, at, w0, w1, len, c, o = {}) {
  const rows = [], n = o.cols || 5, R = o.rows || 5, r = rng(o.seed || 7), [sx, sz] = o.swing || [0, 0], fold = o.fold ?? .018, out = o.out ?? .03;
  for (let i = 0; i < R; i++) { const t = i / (R - 1), row = []; for (let j = 0; j < n; j++) { const q = j / (n - 1) * 2 - 1, w = w0 + (w1 - w0) * t, tear = o.rag && i === R - 1 ? (j % 2 ? -o.rag : o.rag * r()) : 0; row.push([at[0] + q * w + sx * t * t, at[1] - len * t - tear, at[2] + out * t * (o.dir || 1) + sz * t * t + Math.cos(q * PI * (o.folds || 1.5) + t * 2 + (o.phase || 0)) * fold * (.3 + t) - q * q * (o.curve ?? .02) * (o.dir || 1)]); } rows.push(row); }
  s.in(m, s => { s.sheet(rows, o.thick || .024, c, { k: .004, n: 3 }); if (o.trim) { const last = rows.at(-1), up = rows.at(-2); s.tube(last.map((p, j) => mixp(p, up[j], .12)), .0165, o.trim, { k: .002, n: 3 }); } o.more?.(s, rows); });
}
// A cape from shoulder to shoulder, blown by the wind
export function cape(s, J, c = 'P', o = {}) {
  const n = 9, R = 6, len = o.len || .85, [wx, wz] = o.wind || [.1, -.25], w0 = o.w0 || J.sw * .8, w1 = o.w1 || .36, rows = [], r = rng(o.seed || 3);
  const L = J.p([-w0, J.sh + .05, -.1]), Q = J.p([w0, J.sh + .05, -.1]), M = J.p([0, J.sh + .055, -.15]);
  for (let i = 0; i < R; i++) { const t = i / (R - 1), row = []; for (let j = 0; j < n; j++) { const q = j / (n - 1), u = q * 2 - 1, top = mixp(mixp(L, M, q * 2), mixp(M, Q, q * 2 - 1), q < .5 ? 0 : 1), e = t ** 1.25; row.push([top[0] + u * (w1 - w0) * e + wx * e, Math.max(top[1] - len * t + (o.lift || 0) * t * t * (1 + u * (o.flip || 0)) - (o.rag && i === R - 1 ? (j % 2 ? o.rag : -r() * o.rag) : 0), o.floor ?? .02), top[2] - .03 - .06 * Math.sin(t * PI) + wz * e + Math.cos(u * PI * 2.4 + t * 1.5) * .045 * (.25 + t) + u * u * .07 * (1 - t * .5)]); } rows.push(row); }
  s.sheet(rows, o.thick || .028, c, { k: .004, n: 3 });
  // The lining is another color
  if (o.lining) s.sheet(rows.map(r => r.map(p => [p[0], p[1], p[2] + .014])), .014, o.lining, { k: 0, n: 3 });
  if (o.trim) s.tube(rows.at(-1).map((p, j) => mixp(p, rows.at(-2)[j], .06)), .021, o.trim, { k: .002, n: 3 });
  if (o.fur) furline(s, [J.p([-w0 - .05, J.sh + .04, .08]), J.p([-w0, J.sh + .08, -.06]), J.p([0, J.sh + .09, -.15]), J.p([w0, J.sh + .08, -.06]), J.p([w0 + .05, J.sh + .04, .08])], .065, o.fur);
  else { s.tube([L, M, Q], .034, c, { k: .01 }); pair(k => s.ball(...J.p([k * w0 * .9, J.sh + .05, .02]), .036, o.clasp || 'T', { k: .003 })); }
}
export function furline(s, pts, r, c = 'H', o = {}) {
  const q = rng(o.seed || 11); s.tube(pts, r, c, { k: .01 }); const n = o.count || 26;
  const P = i => { const t = i * (pts.length - 1), a = Math.min(pts.length - 2, t | 0); return mixp(pts[a], pts[a + 1], t - a); }, mid = pts.reduce((a, p) => a.map((v, i) => v + p[i] / pts.length), [0, 0, 0]);
  for (let i = 0; i < n; i++) { const p = P((i + .5) / n), a = q() * 6.28, out = [p[0] - mid[0], .02, p[2] - mid[2]], l = Math.hypot(...out) || 1, d = [out[0] / l + Math.sin(a) * .6, -.5 + Math.cos(a) * .8, out[2] / l + Math.cos(a * 2) * .5]; s.tube([p.map((v, i) => v + d[i] * r * .5), p.map((v, i) => v + d[i] * r * 1.25 - (i === 1 ? .02 : 0)), p.map((v, i) => v + d[i] * r * 1.6 - (i === 1 ? .05 : 0))], [r * .42, r * .26, .003], i % 3 ? c : c + '+', { k: .008, n: 2 }); }
}
// A long robe down to the ground. hem: how wide; drift: where the hem goes
export function robe(s, J, c = 'P', o = {}) {
  const [hx, hy, hz] = J.p([0, 0, 0], J.pelvis), h = o.hem || .34, [dx, dz] = o.drift || [0, 0], n = o.folds || 9, amp = o.amp || .026, y0 = o.y0 ?? .0;
  const fold = (a, t) => amp * Math.max(0, 1 - t) ** .8 * (Math.cos(a * n + t * 2.2 + (o.phase || 0)) + .45 * Math.cos(a * (n * 2 - 3) + 1.3)) + (o.wave || 0) * (1 - t) ** 3 * Math.cos(a * 3);
  s.loft([[y0, h, h * .92, hx + dx, hz + dz], [hy * .45, h * .74, h * .7, hx + dx * .4, hz + dz * .4], [hy + .02, .185, .15, hx, hz], [hy + .13, .165, .13, hx, hz]], c, { fold, deep: amp * 2, k: .012 });
  if (o.trim) { s.loft([[y0 - .005, h + .012, h * .92 + .012, hx + dx, hz + dz], [y0 + .055, h * .985 + .008, h * .905 + .008, hx + dx * .95, hz + dz * .95]], o.trim, { fold, deep: amp * 2, k: .002, sharp: 1 }); }
}
export function braid(s, pts, r, c = 'H') { const n = 9; for (let i = 0; i < n; i++) { const t = i / (n - 1) * (pts.length - 1), a = Math.min(pts.length - 2, t | 0), p = mixp(pts[a], pts[a + 1], t - a); s.ball(p[0] + (i % 2 ? 1 : -1) * r * .25, p[1], p[2], [r * .85, r * .75, r * .75], i % 2 ? c : c + '+', { k: .004 }); } }

// ---------- Faces: the neck joint is at the origin, the top of the head near y = .33 ----------
export function face(s, o = {}) {
  const c = o.c || 'S', j = o.jaw || 1, e = o.eye || 'K';
  s.at(0, 0, 0, s => {
    if (o.neck !== 0) s.tube([[0, -.1, -.03], [0, .05, -.01]], [.085 * (o.thick || 1), .075 * (o.thick || 1)], c, { k: .03 });
    s.ball(0, .185, -.01, [.142, .15, .16], c, { k: .04 }); s.ball(0, .08, .035, [.105 * j, .085, .105], c, { k: .06 }); s.ball(0, .035 - (o.chin || 0), .105, [.05 * j, .035, .038], c, { k: .035 });
    pair(k => { s.ball(k * .078, .125, .085, [.045, .035, .045], c, { k: .035 }); s.ball(k * .056, .172, .162, [.042, .03, .035], c, { op: 'cut', k: .025 }); if (o.ears !== 0) { s.ball(k * .148, .155, -.005, [.018, .042, .03], c, { k: .012 }); } });
    s.tube([[-.1, .2, .1], [-.05, .205, .143], [0, .195, .148], [.05, .205, .143], [.1, .2, .1]], .02, c, { k: .025 });
    s.tube([[0, .185, .14], [0, .145, .175], [0, .118, .188 + (o.nose || 0)]], [.014, .019, .026 + (o.nose || 0) * .4], c, { k: .015 }); pair(k => s.ball(k * .023, .114, .172, .017, c, { k: .01 }));
    pair(k => { s.ball(k * .054, .168, .128, .026, o.glow ? e : 'N', { k: .002 }); if (!o.glow) s.ball(k * .051, .166, .15, .0125, e, { k: 0 }); s.tube([[k * .024, .198, .162], [k * .06, .212 - (o.angry ?? .4) * .01, .156], [k * .098, .2 + (o.angry ?? .4) * .03, .118]], [.012, .014, .007], o.brow || 'H', { k: .004 }); });
    if (o.shout) { s.ball(0, .055, .135, [.043, .034, .045], 'K', { op: 'cut', k: .008 }); s.ball(0, .055, .1, [.04, .032, .03], 'K', { k: 0 }); s.box(0, .078, .128, .062, .013, .02, 'N', { b: .004, k: 0 }); }
    else { s.box(0, .072, .15, .075, .007, .05, 'K', { op: 'cut', b: .002, k: .006 }); s.tube([[-.035, .063, .137], [0, .06, .148], [.035, .063, .137]], .011, c + '-', { k: .008 }); }
  }, { s: o.s || 1.1 });
}
// A cap of hair with the face left open
const cap = (s, c) => s.put((x, y, z) => Math.max(egg(x, y, z, 0, .235, -.035, .165, .135, .172), -egg(x, y, z, 0, .13, .17, .125, .13, .12)), [-.17, .09, -.21], [.17, .38, .14], c, { k: .004 });
export function hair(s, o = {}) {
  const c = o.c || 'H', r = rng(o.seed || 5), n = o.n || 13, len = o.len || .12, [wx, wz] = o.wind || [0, -.06];
  if (o.under) return void s.at(0, -.0, 0, s => hair(s, { ...o, under: 0 }), { s: [.93, 1, .93] });
  cap(s, c);
  for (let i = 0; i < n; i++) { const a = 1.15 + i / (n - 1) * (2 * PI - 2.3), x = Math.sin(a), z = Math.cos(a), y = .25 + .03 * Math.sin(i * 2), l = len * (.8 + r() * .5); s.tube([[x * .1, y + .06, z * .1 - .03], [x * .178, y - .03, z * .175 - .03], [x * .185 + wx * .4, y - .03 - l * .55, z * .185 - .03 + wz * .4], [x * .15 + wx, y - .03 - l, z * .17 - .03 + wz]], [.03, .035, .03, .004], i % 3 === 1 ? c + '+' : i % 3 ? c : c + '-', { k: .008, n: 3 }); }
}
export function beard(s, o = {}) {
  const c = o.c || 'H', len = o.len || .3, n = o.n || 9, [wx, wz] = o.wind || [0, 0], w = o.w || 1;
  for (const [row, z, L, R] of [[0, .085, 1, .05], [1, .12, .8, .042]]) for (let i = 0; i < n - row; i++) { const q = (i + row * .5) / (n - 1) * 2 - 1, x = q * .13 * w; s.tube([[x, .09 - Math.abs(q) * -.03, z + .05 - q * q * .08], [x * 1.12, -.02, z + .09 - q * q * .07], [x * .75 + wx * .5, .0 - len * L * .55 * (1 - q * q * .35), z + .1 + wz * .5], [x * .25 + wx + Math.sin(i * 2.4) * .02, .02 - len * L * (1 - q * q * .5), z + .075 + wz]], [R * .8, R, R * .8, .005], (i + row) % 3 === 1 ? c + '+' : (i + row) % 3 ? c : c + '-', { k: .01, n: 4 }); }
  pair(k => horn(s, [[k * .008, .1, .2], [k * .07, .085, .215], [k * .14 * w, .035, .19], [k * .18 * w, -.01, .165]], .034, c + '+', { k: .006 }));
}
export const ears = (s, c = 'S', l = 1) => pair(k => { s.tube([[k * .14, .165, .0], [k * .215, .205, -.045], [k * (.2 + .13 * l), .23 + .06 * l, -.09 - .03 * l]], [.036, .03, .003], c, { k: .012 }); s.tube([[k * .165, .175, .012], [k * .23, .21, -.03]], [.012, .004], c + '-', { op: 'cut', k: .008 }); });
export const gem = (s, x, y, z, r, c = 'E', o = {}) => s.put((X, Y, Z) => (Math.abs(X - x) + Math.abs(Y - y) + Math.abs(Z - z) - r) * .577, [x - r, y - r, z - r], [x + r, y + r, z + r], c, { k: 0, ...o });
export function rock(s, x, z, r, h, seed = 1, c = 'ground+') { const q = rng(seed), cuts = Array.from({ length: 9 }, (_, i) => { const a = i * 2.4 + q(), t = .15 + q() * .8; return [Math.sin(a) * Math.cos(t), Math.sin(t), Math.cos(a) * Math.cos(t), .78 + q() * .2]; }); s.at(x, -.02, z, s => s.put((X, Y, Z) => { let d = -Y; for (const [a, b, c, w] of cuts) d = Math.max(d, (X / r * a + Y / h * b + Z / r * c - w) * Math.min(r, h)); d = Math.max(d, (Y / h - 1) * h); return d; }, [-r * 1.1, 0, -r * 1.1], [r * 1.1, h, r * 1.1], c, { k: .004 })); }
export function flame(s, x, y, z, k = 1, c = 'F') { s.at(x, y, z, s => { s.ball(0, .07, 0, [.085, .075, .085], c + '+', { k: .01 }); for (let i = 0; i < 7; i++) { const a = i * 2.4, q = i ? .07 : 0, h = i ? .2 + (i * 7 % 5) * .035 : .4, u = Math.sin(a) * q, v = Math.cos(a) * q, w = (i % 2 ? 1 : -1) * .045; s.tube([[u * .6, .0, v * .6], [u * 1.35, h * .3, v * 1.35], [u * 1.15 + w, h * .62, v * 1.15], [u * 1.5 - w * .5, h, v * 1.5]], [.05, i ? .046 : .06, i ? .027 : .036, .002], i % 3 ? c : c + '+', { k: .006, n: 4 }); } }, { s: k }); }

// ---------- Beasts ----------
// Tufts of fur laid over an egg shape, all pointing down and back. from and to: which angles around it (0 is the front)
export function shag(s, x, y, z, r, n, len, c = 'H', o = {}) {
  const q = rng(o.seed || 3), [a, b, d] = r, lo = o.lo ?? -.9, hi = o.hi ?? .9, from = o.from ?? -PI, to = o.to ?? PI, w = o.w || .03, [fx, fy, fz] = o.flow || [0, -1, -.3];
  for (let i = 0; i < n; i++) { const v = hi + (lo - hi) * (i + .5) / n, A = from + (i * .618034 % 1) * (to - from), u = Math.sqrt(Math.max(0, 1 - v * v)), N = [Math.sin(A) * u, v, Math.cos(A) * u], p = [x + N[0] * a, y + N[1] * b, z + N[2] * d], l = len * (.75 + q() * .5), out = o.out ?? .35;
    s.tube([[p[0] - N[0] * w * .7, p[1] - N[1] * w * .7, p[2] - N[2] * w * .7], [p[0] + (fx * .5 + N[0] * out) * l * .6, p[1] + (fy * .5 + N[1] * out) * l * .6, p[2] + (fz * .5 + N[2] * out) * l * .6], [p[0] + (fx + N[0] * out) * l, p[1] + (fy + N[1] * out) * l, p[2] + (fz + N[2] * out) * l]], [w, w * .8, .003], c + ['', '', '-', '', '+'][i % 5], { k: .006, n: 2 }); }
}
// Bare muscles: chest, belly, back
export function brawn(s, J, c = 'S', w = 1, o = {}) {
  torso(s, J, c, w); s.in(J.chest, s => {
    pair(k => { s.ball(k * .09 * w, .265, .1 * w, [.105 * w, .075, .075 * w], o.chest || c, { k: .02 }); s.ball(k * .2 * w, .31, -.03, [.1 * w, .09, .1 * w], c, { k: .04 }); s.ball(k * .115 * w, .3, -.1 * w, [.11 * w, .12, .07 * w], c, { k: .03 }); for (let i = 0; i < 3; i++) s.ball(k * .045 * w, .165 - i * .07, .135 * w - i * .008, [.043 * w, .036, .03 * w], o.belly || c, { k: .014 }); s.ball(k * .14 * w, .1, .07 * w, [.05 * w, .1, .07 * w], c, { k: .03 }); });
    s.tube([[0, .33, .155 * w], [0, .1, .165 * w], [0, -.05, .14 * w]], .008, null, { op: 'cut', k: .02 });
  });
}
// A loincloth in front and behind
export const loin = (s, J, c = 'L', w = 1, len = .34, o = {}) => { for (const d of [1, -1]) panel(s, J.pelvis, [0, .06, .155 * w * d], .1 * w, .12 * w, len, c, { dir: d, out: .07, rag: o.rag ?? .035, trim: o.trim, swing: o.swing, seed: 4 + d, cols: 5, fold: .014 }); };
export const teeth = (s, pts, l, r = .012, c = 'B+', up) => { for (const [x, y, z] of pts) s.tube([[x, y - Math.sign(l) * .01 * (up ? -1 : -1), z], [x, y + l, z + .004]], [r, .002], c, { k: .001 }); };
