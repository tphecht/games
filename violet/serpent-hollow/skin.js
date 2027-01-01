// Paints the skin of a snake from its genes. Real colors come from pigments, as in a real snake: every spot of the skin
// has some black (m), red (r), yellow (y) and, for tree pythons, blue (b). A gene takes pigment away or moves the pattern.
// Moonborn are painted freely, with a second picture for the parts that glow. No browser needed; textures are made in snake.js.
import { SPECIES, KIN } from './species.js';
import { shows } from './gene.js';
const { abs, sin, cos, min, max, floor, sqrt, exp, PI, hypot } = Math, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mx = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (x, y, s) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const noise = (x, y, s) => { const i = floor(x), j = floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mx(mx(hash(i, j, s), hash(i + 1, j, s), a), mx(hash(i, j + 1, s), hash(i + 1, j + 1, s), a), b); };
export const HEAD = .12; // this much of the picture belongs to the head

// ---------- Patterns ----------
// u: along the body 0 to 1, s: 0 on the back to 1 under the belly, q: left or right side (-1, 1). Answers [m, r, y, b].
const box = (f, a, s, b, p = 4) => (abs(f / a) ** p + abs(s / b) ** p) ** (1 / p);
const P = {
  corn(u, s, q, o) {
    const G = [.13, .42 + .03 * noise(u * 90, s * 9, o.sd), .42], B = [.36, 1.15, .5], E = [1.75, .25, .2], n = 34 - o.size, w = (noise(u * 60, s * 5 * q + 9, o.sd) - .5) * .22, c = u * n, k = floor(c), f = c - k - .5, fat = 1 + (hash(k, 1, o.sd) - .5) * .35;
    let d = 9; if (o.stripe) { d = abs(s - .27) / .10 + w * 1.4; if (s < .17) d = 1.3; } else if (o.motley) { const hole = hypot(f / .30, s / .19) + w; d = s < .42 ? (hole < 1 ? 2 - hole : .5 + max(0, s - .28) * 3.4) : 2; } else if (o.tessera) { d = s < .13 ? .4 + s * 4.2 : s > .28 && s < .78 ? .55 + noise(u * 170, s * 16 + q * 30, o.sd) * 1.15 : 2; } else { d = box(f, .33 * fat * o.big, s, .40, 3) + w; const f2 = (c + .5) % 1 - .5, d2 = box(f2, .22, s - .62, .12, 2.4) + w; d = min(d, d2); }
    let edge = ss(.72, .84, d) * (1 - ss(1.02, 1.16, d)), inn = 1 - ss(.86, 1, d); if (o.diffused) { const z = ss(.25, .5, s); edge *= .18 * (1 - z); inn *= .55 * (1 - z); }
    let v = [0, 1, 2].map(i => mx(mx(G[i], B[i], inn), E[i], edge)); if (o.diffused) { v[1] += .55; v[0] += .08; }
    if (s > .80) { const t = ss(.80, .86, s), ch = !o.stripe && !o.motley && !o.diffused && hash(floor(u * 150), floor((q * s + 1) * 9), o.sd) > .56; const W = ch ? [1.6, .05, .05] : [.02, .10, .10]; v = v.map((x, i) => mx(x, W[i], t)); } return v;
  },
  ball(u, s, q, o) {
    const D = [1.75, .32, .45], T = [.30, .17, .52], n = 21 - o.size * .7, c = u * n + (q > 0 ? .35 : 0) + (hash(floor(u * n), q + 3, o.sd) - .5) * .18, k = floor(c), f = c - k - .5, w = (noise(u * 46, s * 5 + q * 11, o.sd) - .5) * .5, r = hash(k, q + 5, o.sd); let t = 0, eye = 0;
    if (o.pinstripe) { const ln = min(abs(s - .16 - w * .10), abs(s - .5 - w * .3 - .05 * sin(u * 80)), abs(s - .72 + w * .2)) / .03; t = ss(.7, 1.4, ln + (noise(u * 70, 5 + q, o.sd) > .72 ? 1 : 0)); }
    else if (o.clown) { t = ss(.13, .2, s + w * .07 + (hash(floor(u * 24), 2, o.sd) > .7 ? .05 : 0)); const h = box(f, .16, s - .5, .10, 2) + w; if (r > .5) t *= ss(.8, 1.1, h); }
    else { const d = box(f, (.30 + r * .14) * o.big, s - .50, .27, 3) + w; t = 1 - ss(.86, 1.04, d); const e1 = hypot((f - .1 * (r - .5)) / .10, (s - .40) / .055), e2 = hypot((f + .13) / .07, (s - .60) / .05); eye = max(1 - ss(.8, 1.2, e1 + w * .6), r > .45 ? 1 - ss(.8, 1.2, e2 + w * .6) : 0); const g = u * n * .9 + .5, gk = floor(g), db = box(g - gk - .5, .16 + hash(gk, 9, o.sd) * .16, s, .085, 2.2) + w * .6; if (hash(gk, 4, o.sd) > .35) t = max(t, 1 - ss(.8, 1.1, db)); }
    if (o.mojave) { t = max(t, .25); eye *= .5; } if (o.lesser) t = max(t, .42); const rim = t * (1 - t) * 4; let v = [0, 1, 2].map(i => mx(D[i], T[i], t)); v[0] += eye * 1.5 * t; v[0] -= rim * .1; if (s < .8) v[0] *= .86 + .28 * noise(u * 200, s * 20, o.sd + 3);
    if (s > .77) { const W = [.02, .05, .10 + .1 * noise(u * 30, 3, o.sd)], z = ss(.77, .84, s + w * .06); v = v.map((x, i) => mx(x, W[i], z)); } return v;
  },
  hognose(u, s, q, o) {
    const G = [.26, .16, .42], B = [1.05, .30, .45], n = (o.conda ? 26 : 38) - o.size, c = u * n, k = floor(c), f = c - k - .5, w = (noise(u * 80, s * 6 + q * 5, o.sd) - .5) * .4; let d = 9; if (!o.super) { d = o.conda ? hypot(f / .30, s / .20) + w : box(f, .31 * o.big, s, .24, 2.6) + w; if (o.conda && hash(k, 7, o.sd) < .22) d = 9; const f2 = (c + .5) % 1 - .5; if (!o.conda) d = min(d, hypot(f2 / .26, (s - .40) / .10) + w, hypot(f / .22, (s - .60) / .08) + w); }
    const inn = 1 - ss(.85, 1.05, d), edge = ss(.68, .85, d) * (1 - ss(.98, 1.15, d)); let v = [0, 1, 2].map(i => mx(G[i], B[i], inn)); v[0] += edge * .55; v[0] += (noise(u * 300, s * 26 * q + 40, o.sd) - .5) * .22; if (o.super) { v[0] += .28 * (1 - s); }
    if (s > .78) { const dark = o.conda || o.super ? 1 : hash(floor(u * 90), floor(s * 12) + q * 9, o.sd) > .34 ? 1 : 0, W = dark ? [2.3, .05, .1] : [.05, .12, .35]; const z = ss(.78, .83, s); v = v.map((x, i) => mx(x, W[i], z)); } return v;
  },
  king(u, s, q, o) {
    const D = [2.15, .15, .28], L = [.03, .04, .20], n = 33 - o.size, w = (noise(u * 70, s * 4 + q * 3, o.sd) - .5) * .3; let t; if (o.striped) { t = 1 - ss(.075, .115, s + w * .10); const lat = abs(s - .66) / .055 + (noise(u * 110, 2 + q, o.sd) - .4) * 1.6; t = max(t, 1 - ss(.7, 1.3, lat)); if (s > .82) t = max(t, hash(floor(u * 60), 2, o.sd) > .5 ? 1 : .0); }
    else { const c = u * n + (hash(floor(u * n), 3, o.sd) - .5) * .1, f = c - floor(c) - .5, half = .13 + s * s * .16 + (o.big - 1) * .1; t = 1 - ss(.82, 1.12, (abs(f) + w * .1) / half); } return [0, 1, 2].map(i => mx(D[i], L[i], t));
  },
  rainbow(u, s, q, o) {
    const G = [.34, .95, .72], n = 33 - o.size, c = u * n, k = floor(c), f = c - k - .5, w = (noise(u * 60, s * 5, o.sd) - .5) * .2, d = hypot(f / (.40 * o.big), s / .29) + w; const ring = ss(.55, .70, d) * (1 - ss(.95, 1.08, d)), core = 1 - ss(.5, .66, d); let v = [G[0] + ring * 1.9 - core * .16, G[1] * (1 - ring * .6) + core * .1, G[2] * (1 - ring * .5)];
    const f2 = (c + .5) % 1 - .5, e = hypot(f2 / .27, (s - .58) / .115) + w; if (e < 1.12) { const up = s < .575 - f2 * f2 * .5; v = up ? [.06, .55, .75] : [mx(2.0, .3, ss(.9, 1.12, e)), .4, .4]; } if (s > .8) { const z = ss(.8, .88, s); v = [mx(v[0], .04, z), mx(v[1], .08, z), mx(v[2], .22, z)]; } return v;
  },
  garter(u, s, q, o) {
    const w = (noise(u * 120, s * 4, o.sd) - .5) * .03, st = max(1 - ss(.055, .085, s + w), 1 - ss(.045, .07, abs(s - .60) + w)), n = 95, a = floor(u * n), b = floor((s - .1) * 9), ch = (a + b) % 2 ? 1 : 0; const spot = ss(.25, .5, ch * (1 - abs((u * n) % 1 - .5) * 1.1)); let v = [1.05 + spot * .9, .18 + (1 - spot) * .55 * ss(.3, .45, s), .5]; const Y = [.10, .06, .95]; v = v.map((x, i) => mx(x, Y[i], st)); if (s > .70) { const z = ss(.70, .76, s), W = [.16, .02, .34]; v = v.map((x, i) => mx(x, W[i], z)); if (abs(s - .76) < .02 && (u * 150) % 1 < .4) v[0] += 1.3; } return v;
  },
  tree(u, s, q, o) {
    const c = u * 46, k = floor(c), f = c - k - .5, w = (noise(u * 90, s * 7 + q * 4, o.sd) - .5) * .7, d = hypot(f / (.24 * o.big), s / (.10 + hash(k, 5, o.sd) * .10)) + w, fl = (1 - ss(.7, 1.1, d)) * (hash(k, 8, o.sd) > .18 ? 1 : 0), scat = hash(floor(u * 420), floor(s * 34) + q * 60, o.sd) > .985 - o.flake * .06 ? 1 : 0; const white = max(fl, scat * (s < .7 ? 1 : 0));
    const gr = [.10 + .16 * noise(u * 40, s * 4, o.sd), 0, .95 * o.yel, 1.05], wh = [.02, 0, o.flakeY, .06]; let v = gr.map((x, i) => mx(x, wh[i], white)); if (s > .72) { const z = ss(.72, .85, s); v = v.map((x, i) => mx(x, [.02, 0, .85 * o.yel + .1, .15][i], z)); }
    if (o.young > 0) { const red = o.red, base = red ? [.5, 1.35, .75, 0] : [.02, .10, 1.15, 0], mk = red ? [.05, .1, .6, 0] : [1.1, .5, .5, 0], z = (1 - ss(.6, 1, hypot(f / .3, s / .14) + w)); const y = base.map((x, i) => mx(x, mk[i], z)); if (s > .6) y[0] *= .4; v = v.map((x, i) => mx(x, y[i], o.young)); } return v;
  },
  boa(u, s, q, o) {
    const tail = ss(.80, .86, u), n = 24 - o.size * .6, w = (noise(u * (o.jungle ? 30 : 60), s * 4 + q * 2, o.sd) - .5) * (o.jungle ? 1.3 : .25), c = u * n + (o.jungle ? w * .5 : 0), k = floor(c), f = c - k - .5; const waist = .34 - .16 * sin(cl(s / .42) * PI) * (1 - tail * .4) + max(0, .06 - s) * 1.2, d = box(f, waist * o.big, s, .43, 5) + w * .5; const inn = 1 - ss(.88, 1, d), edge = ss(.8, .9, d) * (1 - ss(1, 1.12, d)), halo = ss(1.05, 1.15, d) * (1 - ss(1.25, 1.5, d)); let G = [.40 - tail * .28, .22, .33], B = [1.15 - tail * .55, .55 + tail * 1.5, .5 + tail * .3]; let v = [0, 1, 2].map(i => mx(G[i], B[i], inn)); v[0] += edge * 1.1 - halo * .24; v[1] *= 1 - edge * .6;
    const f2 = (c + .5) % 1 - .5, e = box(f2, .20, s - .64, .13, 1.4) + w * .5; const e1 = 1 - ss(.85, 1.05, e); v[0] += e1 * 1.1 * (1 - ss(.0, .5, .5 - e)); v[1] += e1 * .2; if (s < .8) v[0] += (noise(u * 330, s * 24 * q + 50, o.sd) - .45) * .28; if (s > .82) { const z = ss(.82, .9, s), sp = hash(floor(u * 130), floor(s * 16) + q * 5, o.sd) > .7 ? .9 : .06; v = [mx(v[0], sp, z), mx(v[1], .12, z), mx(v[2], .16, z)]; } return v;
  },
};
// ---------- What each gene does to the pigments ----------
const lav = o => { o.lav = 1; };
const DYE = {
  amel: v => { v[0] = 0; }, albino: v => { if (v[0] > 1.2) { v[1] *= .25; v[2] *= .22; } v[0] = 0; }, anery: v => { v[1] *= .05; v[2] *= .22; v[0] += .05; }, axanthic: v => { v[1] *= .05; v[2] *= .10; }, hypo: v => { v[0] *= .42; }, hypo2: v => { v[0] *= .20; }, caramel: v => { v[2] += v[1] * .62; v[1] *= .20; v[0] *= .92; }, diffused: () => {}, pastel: v => { v[0] *= .72; v[2] *= 1.45; }, pastel2: v => { v[0] *= .44; v[2] *= 1.1; v[1] *= .4; }, black: v => { v[0] = max(v[0], 1.7) + .5; v[1] = .1; v[2] = .1; },
  mojave: v => { v[0] *= .74; v[1] *= .9; }, lesser: v => { v[0] *= .5; v[1] += .06; v[2] *= .85; }, blue2: v => { v[0] = v[1] = 0; v[2] = .05; }, arctic: v => { v[1] *= .3; v[2] *= .35; v[0] = v[0] > .5 ? v[0] * 1.35 : v[0] * .75; }, arctic2: v => { v[1] *= .1; v[2] *= .12; v[0] = v[0] > .7 ? v[0] * 1.3 : v[0] * .3; },
};
const KM = [1.42, 1.62, 1.86], KN = [1.5, 1.52, 1.55], KL = [1.0, 1.32, .86], KR = [.07, 1.02, 1.34], KY = [.03, .30, 1.62], KB = [1.65, .36, .62];
const light = (v, o, out) => { const [m, r, y, b = 0] = v, w = cl((r + y) * 1.6); for (let i = 0; i < 3; i++) { const k = o.lav ? KL[i] : mx(KN[i], KM[i], w); out[i] = [.985, .965, .93][i] * exp(-(max(0, m) * k + max(0, r) * KR[i] + max(0, y) * KY[i] + b * KB[i])); } return out; };

// ---------- Moonborn ----------
const hex = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255], T = (g, m, a, l, e) => ({ g: hex(g), m: hex(m), a: hex(a), l: hex(l), e });
export const TONES = { // ground, markings, belly, light, eyes
  ember: T('#241a1e', '#5a2418', '#7a3418', '#ff7a22', '#ffb52e'), tide: T('#12508a', '#1f9ab0', '#bfe6e2', '#58f0ff', '#c8fff4'), thorn: T('#3f5a2a', '#7a9a3c', '#cfc58e', '#c8ff6a', '#ffd76a'), sky: T('#e08a7c', '#f6c987', '#fff0d8', '#ffd2f0', '#5fb4ff'), glass: T('#1c1a48', '#4a3a92', '#8f86d8', '#b8b0ff', '#ffffff'),
  'ember+tide': T('#4a5a68', '#c4d4d6', '#e8eee8', '#ff9a5a', '#9ff0ff'), 'ember+thorn': T('#8a3a1c', '#d9902a', '#f0cf84', '#ffb04a', '#ffe08a'), 'ember+sky': T('#b8281c', '#ffb02e', '#ffe6a0', '#ffd24a', '#fff2b0'), 'ember+glass': T('#241430', '#7a2a5a', '#c06a4a', '#ff6a8a', '#ffd0a0'), 'thorn+tide': T('#1a6a5a', '#5ac08a', '#dff0b8', '#7affc8', '#f4ffb0'), 'sky+tide': T('#5a86c8', '#a8c8f0', '#f4f6ff', '#a8e8ff', '#ffe68a'), 'glass+tide': T('#0a1a3a', '#164a7a', '#4a86a8', '#4affd8', '#b0fff0'), 'sky+thorn': T('#e8b0c0', '#9ac27a', '#fff4ec', '#ffc0e0', '#5a8a3a'), 'glass+thorn': T('#2a4a4e', '#8a7ac8', '#d8d0f4', '#d8b8ff', '#e8fff0'), 'glass+sky': T('#2a2a6a', '#3aa88a', '#c890d8', '#7affb0', '#ffe0ff') };
const cells = (x, y, s) => { let a = 9, b = 9; const i = floor(x), j = floor(y); for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) { const dx = i + p + hash(i + p, j + q, s) - x, dy = j + q + hash(i + p, j + q, s + 7) - y, d = dx * dx + dy * dy; if (d < a) { b = a; a = d; } else if (d < b) b = d; } return [sqrt(a), sqrt(b)]; };
const MARK = { // how strong the markings are, and how strong the light
  ember(u, s, q, sd) { const [a, b] = cells(u * 58, s * q * 7 + 20, sd), c = 1 - ss(.02, .13, b - a); return [ss(.3, .7, noise(u * 40, s * 5, sd)) * .5, c * (1 - s * .5) * (.55 + .45 * noise(u * 16, s * 3, sd))]; },
  tide(u, s, q, sd) { const w = sin(u * 150 + sin(s * 9 + u * 40) * 2.2 + s * 8) * .5 + .5, r = ss(.55, .9, w); return [r, ss(.86, .99, w) * (1 - s) * .9]; },
  thorn(u, s, q, sd) { const c = u * 34, f = c - floor(c) - .5, l = abs(s - .32 - f * .22 * 1.6) / .16 + abs(f) * 1.1, vein = abs(s - .32 - f * .35) < .012 ? 1 : 0; return [(1 - ss(.7, 1, l)) * (1 - vein * .5) + (1 - ss(.03, .06, s)) * .8, (1 - ss(.02, .045, s)) * .5]; },
  sky(u, s, q, sd) { const c = u * 70 + (floor(s * 9) % 2) * .5, f = c - floor(c) - .5, r = s * 9 - floor(s * 9), e = ss(.75, 1, hypot(f * 1.6, r) * .9); return [e * .8 * (1 - s) + ss(.4, .8, noise(u * 12, s * 3, sd)) * .5, 0]; },
  glass(u, s, q, sd) { const nb = noise(u * 18, s * 3 + q, sd) * .6 + noise(u * 50, s * 7, sd + 1) * .4, x = u * 210, y = s * q * 24 + 50, h = hash(x, y, sd), d = hypot(x - floor(x) - .5, y - floor(y) - .5), st = h > .93 ? 1 - ss(.12, .42, d) : 0; return [ss(.42, .7, nb), st]; },
};

// ---------- The whole picture ----------
export const seedOf = s => (s.seed * 7 + 13) | 0;
// What the skin looks like, as one text: the same text means the same picture
export const skinKey = (s, stage, blue) => [s.sp, s.g, s.q.slice(0, 3).join(''), s.seed, stage, blue ? 1 : 0].join('.');
// Only the head, larger, with its plates: every small scale has one color, and there is a dark line between two plates
export function paintHead(s, o, plates) { return paintSkin(s, { ...o, plates }); }
export function paintSkin(s, { stage = 2, blue = false, W = 1024, H = 128, plates = null } = {}) {
  const t = shows(s.sp, s.g), ids = new Set(t.map(x => x.id)), sd = seedOf(s), px = new Uint8ClampedArray(W * H * 4), star = s.sp === 'star', glow = star ? new Uint8ClampedArray(W * H * 4) : null; const [rich, con, size] = s.q; const o = { sd, size: (size - 4) * .9, big: .86 + size * .035 }; for (const i of ids) o[i] = 1; o.conda = ids.has('conda'); o.super = ids.has('conda2'); o.jungle = ids.has('jungle') || ids.has('jungle2'); if (ids.has('lavender')) lav(o);
  if (s.sp === 'tree') { o.young = stage === 0 ? 1 : stage === 1 ? .45 : 0; o.red = s.seed % 5 < 2; o.yel = rich >= 8 ? .22 : 1.05 - rich * .03; o.flake = size >= 8 ? 1.6 : con >= 8 ? .8 : .1; o.flakeY = size >= 8 ? .95 : .12; o.big = .7 + (size + con) * .05; }
  const R = .74 + rich * .062, K = .80 + con * .045, dyes = [...ids].map(i => DYE[i]).filter(Boolean), fn = P[s.sp], c = [0, 0, 0], pied = ids.has('pied'), ban = ids.has('banana') || ids.has('banana2'), fade = stage === 0 ? 1.12 : 1;
  const kin = star && t.find(x => x.kin), tone = kin && TONES[kin.id], ks = kin && kin.id.split('+'), pearl = ids.has('pearl'), starry = ids.has('starry'), g1 = ids.has('glow') ? 1 : ids.has('glow2') ? 2 : 0;
  for (let x = 0; x < W; x++) {
    const X = (x + .5) / W, head = plates ? true : X < HEAD, u = head ? 0 : (X - HEAD) / (1 - HEAD), h0 = plates ? X : X / HEAD; let h = h0; let white = 0; if (pied && !head) { const z = noise(u * 5 + 3, 1, sd) + noise(u * 14, 2, sd) * .25; white = ss(.50, .56, z) * ss(.03, .08, u) * (1 - ss(.93, .97, u) * .7); }
    for (let y = 0; y < H; y++) {
      const v = (y + .5) / H; let a = (v - .5) * 2, groove = 1, tint = 1; if (plates) { const k = floor((y + .5) / H * plates.H) * plates.W + floor((x + .5) / W * plates.W), id = plates.id[k], e = plates.edge[k] / plates.wide; groove = .42 + .58 * ss(.05, .75, e); tint = .93 + .14 * hash(id, 7, sd); h = h0; if (plates.small || h0 > .76) { h = plates.site[id][0]; a = plates.site[id][1]; } } const sgn = a < 0 ? -1 : 1, d = abs(a), i = (y * W + x) * 4; let g = 0, r0, r1, r2;
      if (star) {
        const uu = head ? .02 + h * .03 : u; let mk = 0, li = 0; for (const [n, k] of ks.entries()) { const [p, l] = MARK[k](uu, d, sgn, sd + n * 11), e = ks.length > 1 ? .75 : 1; mk = max(mk, p * e); li = max(li, l * e); } const bel = ss(.70, .84, d); for (let j = 0; j < 3; j++) c[j] = mx(mx(tone.g[j], tone.m[j], mk), tone.a[j], bel); if (pearl) { const w = .5 + .5 * sin(uu * 40 + d * 5); c[0] = mx(c[0], .93 - .06 * w, .74); c[1] = mx(c[1], .90, .74); c[2] = mx(c[2], .92 + .06 * w, .74); }
        if (starry) { const p = hash(x / 5, y / 4, sd + 3); if (p > .965 && d < .75) { li = max(li, 1); } } if (head) { const eye = hypot((h - .42) * 2.2, (d - .45) * 2.4); li = max(li, (1 - ss(.10, .26, abs(eye - .32))) * .5); if (abs(d - .69) < .012 && h < .75) { c[0] *= .4; c[1] *= .4; c[2] *= .4; } } li = li * [.42, .8, 1.25][g1] + g1 * .10 * mk; const q = 1.0 + (rich - 4) * .04; r0 = c[0] * q; r1 = c[1] * q; r2 = c[2] * q; for (let j = 0; j < 3; j++) glow[i + j] = 255 * min(1, li * tone.l[j]); glow[i + 3] = 255;
        r0 = mx(r0, tone.l[0], min(.7, li * .5)); r1 = mx(r1, tone.l[1], min(.7, li * .5)); r2 = mx(r2, tone.l[2], min(.7, li * .5));
      } else {
        let p; if (head) p = headAt(s.sp, h, d, sgn, o, fn); else p = fn(u, d, sgn, o); if (s.sp !== 'tree') { p[0] = p[0] > .6 ? p[0] * K : p[0]; p[1] *= R; p[2] *= .85 + rich * .035; } for (const f of dyes) f(p); if (ids.has('lavender')) { p[0] = min(p[0], 1.6) * .52; p[1] *= .42; p[2] *= .25; if (s.sp === 'king') p[0] *= 1.0; } if (ban) { const dark = cl(p[0] / 1.6); p[0] = dark * .34; p[1] = .12 + dark * .22; p[2] = .95 - dark * .55; if (ids.has('banana2')) p[0] *= .5; if (stage > 1 && hash(x / 3, y / 2, sd) > .985 && d < .8) p[0] += 1.3; o.lav = dark > .4 ? 1 : 0; }
        if (white) for (let j = 0; j < 3; j++) p[j] = mx(p[j], j === 2 ? .04 : 0, white); if (fade > 1 && s.sp !== 'tree') { p[0] = p[0] > .6 ? p[0] * 1.15 : p[0]; } light(p, o, c); r0 = c[0]; r1 = c[1]; r2 = c[2];
      }
      if (blue) { const l = (r0 + r1 + r2) / 3, k = .42; r0 = mx(r0, l * .8 + .16, k); r1 = mx(r1, l * .8 + .18, k); r2 = mx(r2, l * .8 + .22, k); }
      const n = (.94 + .10 * noise(x * .35, y * .5, sd + 5)) * groove * tint; px[i] = 255 * min(1, r0 * n) ** .92; px[i + 1] = 255 * min(1, r1 * n) ** .92; px[i + 2] = 255 * min(1, r2 * n) ** .92; px[i + 3] = 255;
    }
  }
  return { px, glow, W, H };
}
// The head: h goes from the nose (0) to the neck (1), d from the top (0) to the chin (1). The mouth line is at d .69, a little higher at the back.
function headAt(sp, h, d, q, o, fn) {
  const sd = o.sd, n1 = noise(h * 16 + 3, d * 9 + q * 5, sd) - .5, n2 = noise(h * 46, d * 30 + q * 9, sd + 2) - .5, calm = ss(.01, .10, h), H = h + (n1 * .05 + n2 * .02) * calm, D = d + (n1 * .045 + n2 * .02) * calm, G = fn(.021, max(.02, min(.7, d)), q, { ...o, stripe: 0, motley: 0, tessera: 0 }), neck = ss(.80, .97, h + n2 * .06), lip = ss(.50, .56, D), low = ss(.685, .70, d), L = (a, b, w) => 1 - ss(w * .7, w * 1.15, abs(a - b)), to = (v, c, k) => { for (let i = 0; i < 3; i++) v[i] = mx(v[i], c[i], k); }, seam = (e, k) => k * (lip * (1 - low) + low * ss(.86, .80, d)) * ss(.055, .03, abs(((h * e) % 1 + 1) % 1 - .5) / e * 2); let v;
  // a bar from the eye to the corner of the mouth; E is where the eye is
  const E = { corn: [.40, .395], king: [.39, .40], garter: [.39, .385], hognose: [.42, .37], ball: [.33, .375], rainbow: [.35, .375], boa: [.34, .36], tree: [.34, .36] }[sp], bar = (slope, w) => ss(E[0] - .03, E[0] + .03, H) * L(D, E[1] + .01 + (H - E[0]) * slope, w) * (1 - ss(.78, .9, h)), front = (slope, w) => (1 - ss(E[0] - .03, E[0], H)) * L(D, E[1] - .01 - (E[0] - H) * slope, w);
  if (sp === 'corn') { v = [.20, .72, .55]; to(v, [.14, .9, .62], ss(.2, .6, noise(h * 9, d * 6, sd + 4)) * .7); const top = [.34, 1.12, .55], rim = [1.5, .42, .3]; // a spear point between the eyes that opens toward the neck
    const mid = H > .30 ? .03 + .26 * ss(.34, .95, H) : 0, in_ = H > .30 && D < mid ? 1 : 0, sp1 = H > .30 ? L(D, mid + .012, .026) : 0, bk = L(H, .255 - d * .16, .040) * (1 - ss(.42, .5, D)), bkr = L(H, .255 - d * .16, .062) * (1 - ss(.42, .5, D)); to(v, top, in_ * .55); to(v, rim, max(sp1, bkr) * .8); to(v, top, max(bk, 0)); const b = bar(.42, .075), br = bar(.42, .10); to(v, rim, br * .85); to(v, top, b); to(v, [.06, .22, .24], lip * (1 - bar(.42, .075))); v[0] += seam(9.5, .75); if (o.diffused) to(v, [.14, 1.25, .6], .8); }
  else if (sp === 'ball') { v = [1.55, .36, .55]; v[0] += n2 * .5; const line_ = ss(-.02, .06, H) * L(D, .30 + .02 * sin(h * 9) - .05 * ss(.5, .9, h), .040); to(v, [.26, .18, .55], line_); to(v, [1.9, .3, .4], max(bar(.16, .075), front(.0, .06))); if (o.clown) { to(v, [.3, .25, .62], ss(.14, .2, D)); to(v, [1.8, .3, .4], (D < .14 && h > .3 ? 1 : 0) + bar(.9, .05)); } to(v, [.05, .07, .16], lip); v[0] += lip * (1 - low) * ss(.1, .2, h) * .10; }
  else if (sp === 'hognose') { v = [.34, .20, .46]; v[0] += n2 * .5; to(v, [1.15, .32, .45], max(L(H, .33, .05) * (1 - ss(.36, .44, D)), (H > .48 ? L(D, .07 + (H - .48) * .36, .055) : 0), (H > .62 ? L(D, 0, .03) : 0), bar(.55, .07), front(-.5, .035) * ss(.06, .14, h))); to(v, [.06, .14, .28], ss(.58, .66, D)); }
  else if (sp === 'king') { v = [2.1, .15, .25]; const W = [.05, .05, .22]; to(v, W, (1 - ss(.17, .22, H + d * .05)) * (1 - ss(.9, 1, d) * 0)); to(v, W, lip * ss(.35, .5, noise(h * 10, 3 + low * 5, sd)) * .95); if (!o.striped) to(v, W, L(H, .80 - d * .10, .05) * (1 - ss(.5, .6, d))); v[0] += seam(9.5, .7); }
  else if (sp === 'rainbow') { v = [.34, .95, .78]; const k = [1.8, .45, .35]; to(v, k, max(L(D, 0, .030) * ss(.02, .08, h), ss(.05, .12, h) * L(D, .19 + h * .07, .030), bar(.26, .045), front(.1, .03))); to(v, [.10, .42, .55], ss(.56, .66, D)); }
  else if (sp === 'garter') { v = [1.05, .42, .6]; v[0] += n2 * .35; to(v, [.12, .08, .9], ss(.66, .74, h) * L(D, 0, .035)); to(v, [.1, .06, .55], L(H, .58, .025) * L(D, .045, .018)); to(v, [.14, .05, .55], lip); v[0] += seam(9.5, 1.3); }
  else if (sp === 'tree') { v = fn(.5, max(.3, min(.6, d)), q, o).slice(); v[0] += n2 * .1; if (o.young > .3) { to(v, [1.0, .6, .5], o.young * max(bar(.1, .035), front(0, .03))); } if (!o.young) { to(v, [.03, 0, .8 * o.yel], ss(.58, .68, D)); v[3] = mx(v[3] || 0, .30, ss(.58, .68, D)); } const w = ss(.90, .96, noise(h * 26, d * 20 + q * 7, sd + 8)); to(v, [.02, 0, .15], w * .8); v[3] = (v[3] || 0) * (1 - w * .8); }
  else { v = [.44, .34, .46]; v[0] += n2 * .55; to(v, [1.35, .5, .42], max(L(D, 0, .026 + .05 * ss(.5, 1, h)) * ss(.03, .1, h), bar(.30, .075), front(.25, .045) * .8)); to(v, [.16, .22, .30], ss(.56, .64, D) * (1 - bar(.3, .07))); v[0] += L(H, .36, .035) * ss(.5, .56, D) * 1.0; }
  v = [v[0], v[1], v[2], v[3] || 0]; const ch = ss(.78, .88, d); for (let i = 0; i < 4; i++) v[i] = mx(v[i], [.03, .07, .12, 0][i], ch * .9); const mouth = .69 - .018 * ss(.45, .72, h); v[0] += (1 - ss(.004, .012, abs(d - mouth))) * (1 - ss(.70, .78, h)) * 1.6; v[0] += (1 - ss(.008, .016, hypot(h - .075, (d - .385) * .8))) * 2.4; if (/ball|tree/.test(sp)) for (let i = 0; i < 5; i++) v[0] += (1 - ss(.006, .013, hypot(h - .03 - i * .05, (d - .585) * .8))) * 1.5;
  const eye = hypot((h - E[0]) * 1.25, d - E[1]); v[0] += (1 - ss(.045, .075, eye)) * .5; G[3] ||= 0; return v.map((x, i) => mx(x, G[i] || 0, neck));
}
// The color of the eye and the tongue
export function eyeOf(s) { const ids = new Set(shows(s.sp, s.g).map(t => t.id)); if (s.sp === 'star') { const e = TONES[shows(s.sp, s.g)[0].id].e; return { c: '#' + e.slice(1), p: '#0a0614', slit: 1, glow: 1 }; } const slit = SPECIES[s.sp].pupil === 'slit'; if (ids.has('blue2')) return { c: '#8fc4f0', p: '#1a2a44', slit }; if (ids.has('amel') || ids.has('albino')) return { c: '#f29a92', p: '#a81c26', slit }; if (ids.has('lavender')) return { c: '#a04a58', p: '#5a0c1c', slit }; const c = { corn: '#c4682c', ball: '#5a4030', hognose: '#8a6238', king: '#6a4a34', rainbow: '#8a4a24', garter: '#b88a3c', tree: '#c9c48a', boa: '#a08a70' }[s.sp]; return { c: ids.has('anery') || ids.has('axanthic') || ids.has('arctic2') ? '#8c8c92' : c, p: '#0b0708', slit }; }
