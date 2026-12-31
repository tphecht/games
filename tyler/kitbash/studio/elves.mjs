// The elves: slim, long lines, leaves and curved plates.
import { mixp, rng } from './clay.mjs';
import * as B from './body.mjs';
import { on } from './backs.mjs';
import { bark } from './arms.mjs';
const { pair, rig, face, hair } = B, PI = Math.PI;
const slim = o => rig({ hip: [0, .58, 0], w: .095, sw: .225, sh: .345, waist: .1, ...o });
const leaf = (s, a, b, w, c = 'P', o = {}) => { const m = mixp(a, b, .45); s.at(0, 0, 0, s => s.sheet([[[a[0] - w * .3, a[1], a[2]], [a[0], a[1], a[2] + .006], [a[0] + w * .3, a[1], a[2]]], [[m[0] - w, m[1], m[2]], [m[0], m[1], m[2] + .022], [m[0] + w, m[1], m[2]]], [[b[0] - .004, b[1], b[2]], [b[0], b[1], b[2]], [b[0] + .004, b[1], b[2]]]], o.t || .018, c, { k: .002, n: 3 })); };
// A skirt of overlapping leaves
const leaves = (s, J, c = 'P', len = .3, o = {}) => s.in(J.pelvis, s => { for (const [row, y, l, n] of [[1, .05, len, 11], [0, .07, len * .6, 9]]) for (let i = 0; i < n; i++) { const a = i * PI * 2 / n + row * .3; if (o.open && Math.abs(Math.atan2(Math.sin(a - o.open), Math.cos(a - o.open))) < .55) continue; s.at(Math.sin(a) * .16, y, Math.cos(a) * .135, s => leaf(s, [0, 0, 0], [0, -l, .1 + row * .05], .062, row ? c : c + '-'), { ry: a }); } });
const bodice = (s, J, c = 'M') => s.in(J.chest, s => { s.loft([[-.06, .142, .118], [.06, .148, .122], [.2, .195, .155, 0, .014], [.32, .19, .13]], c, { k: .006 }); s.tube([[0, .33, .11], [0, .2, .172], [0, -.05, .118]], [.01, .018, .012], c + '+', { k: .02 }); pair(k => { for (let i = 0; i < 3; i++) s.tube([[k * .17, .3 - i * .09, .06], [k * .08, .24 - i * .09, .15 - i * .01], [0, .16 - i * .085, .165 - i * .014]], .01, 'T', { k: .003 }); }); });
const eface = (s, o = {}) => { face(s, { jaw: .86, chin: .012, thick: .85, angry: .3, ...o }); B.ears(s, 'S', o.earl || 1); };
const long = (s, o = {}) => { hair(s, { len: .1, n: 13, ...o }); const r = rng(o.seed || 9), [wx, wz] = o.blow || [.1, -.2]; for (let i = 0; i < 11; i++) { const q = i / 10 * 2 - 1, l = (o.long || .5) * (.8 + r() * .35); s.tube([[q * .13, .22, -.13 + Math.abs(q) * .06], [q * .155, .04, -.17 + Math.abs(q) * .06], [q * .15 + wx * .4, .04 - l * .5, -.17 + wz * .5], [q * .11 + wx, .04 - l, -.15 + wz + Math.sin(i * 2) * .03]], [.045, .05, .042, .004], i % 3 === 1 ? 'H+' : i % 3 ? 'H' : 'H-', { k: .008, n: 4 }); } };
const tall = (s, J, c = 'L', cut) => { B.trousers(s, J, 'D', .078, { folds: 0 }); B.boots(s, J, c, .08, { top: -.02, cuff: c + '-' }); B.legs(s, J, l => s.in(l.shin, s => { s.tube([[0, -.03, .075], [0, l.shin.len * .5, .085], [0, l.shin.len * .95, .06]], [.012, .02, .008], 'T', { k: .008 }); leaf(s, [0, .06, .08], [0, -.13, .11], .05, 'T'); })); };

export const elves = {
  scout: {
    // A deep lunge, blades out
    rig: () => slim({ hip: [0, .4, .02], leg: .56, turn: -.35, chest: [.5, .15, -.06], look: [-.05, .1, 0], neck: [0, .43, .05], R: { at: [-.12, -.42], yaw: -.5, tip: .5, lift: .02 }, L: { at: [.13, .34], yaw: .05 } }), arm: 'sleeve', thick: .88,
    body(s, J) {
      B.trousers(s, J, 'D', .078); B.boots(s, J, 'L', .082, { top: .12, cuff: 'L-', wraps: 'L-' }); B.torso(s, J, 'P', .86); s.in(J.pelvis, s => s.loft([[-.15, .21, .19, 0, -.03], [-.02, .165, .14], [.08, .15, .12]], 'P', { fold: (a, t) => .014 * Math.cos(a * 7) * (1 - t), deep: .02, k: .01 }));
      s.in(J.chest, s => { s.loft([[-.05, .142, .118], [.1, .16, .132], [.31, .188, .138]], 'L', { k: .003 }); s.tube([[.17, .38, .02], [0, .2, .15], [-.13, .0, .1]], .018, 'L-', { k: .002 }); for (const t of [.25, .5, .75]) { const p = mixp([.13, .34, .09], [-.1, .06, .13], t); s.at(p[0], p[1], p[2] + .05, s => { s.prism([[-.012, .03], [.012, .03], [.012, -.03], [0, -.08], [-.012, -.03]], .014, 'M', { k: 0 }); }, { rz: -.6 }); } s.loft([[.28, .2, .16], [.38, .16, .15, 0, .0], [.45, .12, .13, 0, .0]], 'P-', { fold: a => .012 * Math.cos(a * 6), deep: .02, k: .004 }); });
      B.belt(s, J, 'L-', .88); B.hang(s, J, 'pouch', 1.8, .86); B.hang(s, J, 'pouch', -1.9, .86); B.hang(s, J, 'potion', -1.1, .86);
    },
    cape(s, J) { B.cape(s, J, 'P-', { len: .62, w1: .3, wind: [.22, -.42], lift: .3, rag: .05, clasp: 'T' }); },
    head(s) { eface(s, { angry: .8 }); s.tube([[-.12, .06, .12], [0, .055, .185], [.12, .06, .12]], .045, 'P-', { k: .01 }); hair(s, { len: .06, n: 7, under: 1 }); // A pointed hood
      const h = (x, y, z) => { const g = (a, b, c, d) => Math.hypot(x / a, (y - d) / b, (z + .02) / c) - 1, o = g(.205, .215, .215, .19) * .19, i = g(.165, .2, .19, .17) * .16; return Math.max(o, -Math.min(i, Math.max(z < .02 ? 1 : -1, Math.hypot(x / .15, (y - .16) / .19) - 1) * .15)); }; s.put(h, [-.21, -.05, -.24], [.21, .41, .2], 'P', { k: 0 }); s.tube([[0, .36, .02], [0, .4, -.1], [.01, .36, -.24], [.03, .25, -.34]], [.06, .085, .065, .004], 'P', { k: .05 }); s.tube([[-.13, .02, .13], [-.17, .2, .13], [-.09, .36, .13], [0, .4, .14], [.09, .36, .13], [.17, .2, .13], [.13, .02, .13]], .016, 'T', { k: .003 }); },
    hold: { R: [-.12, .0, .3, 1.35, .35, 0], L: [.2, -.1, -.25, -1.1, -.4, 0], up: 0 },
  },
  archer: {
    rig: () => slim({ hip: [0, .6, -.06], turn: -1.0, chest: [-.12, .12, -.1], look: [-.12, .0, .05], keep: 1, R: { at: [-.08, -.27], yaw: -1.2 }, L: { at: [.05, .24], yaw: -.05, lift: .24 } }), arm: 'elf', thick: .92,
    cape: on('quiver'),
    body(s, J) {
      B.rock(s, .06, .25, .2, .25, 14, 'W'); s.ball(.02, .245, .22, [.09, .015, .07], 'grass', { k: .01 }); tall(s, J, 'L'); B.torso(s, J, 'P', .86); leaves(s, J, 'P', .32, { open: 0 }); s.in(J.chest, s => { s.loft([[-.06, .14, .116], [.1, .16, .13], [.24, .19, .15, 0, .008], [.33, .185, .13]], 'L', { k: .004 }); pair(k => s.tube([[k * .06, .34, .1], [k * .12, .2, .14], [k * .03, -.03, .125]], .011, 'T', { k: .002 })); s.tube([[.17, .39, .0], [.0, .2, .165], [-.15, -.0, .08]], .018, 'L-', { k: .003 }); });
      B.belt(s, J, 'L-', .86); B.hang(s, J, 'pouch', -1.3, .85); B.hang(s, J, 'dagger', 1.7, .85);
      s.in(J.chest, s => { for (let i = 0; i < 3; i++) leaf(s, [.225 + i * .012, .42 - i * .035, 0], [.36 - i * .01, .3 - i * .05, .02], .09 - i * .012, i % 2 ? 'P-' : 'P', { t: .02 }); });
    },
    head(s) { eface(s, { angry: .2 }); long(s, { blow: [.22, -.2], long: .42 }); s.torus(0, .24, 0, [.158, .165], .011, 'T', { k: .002, rx: .08 }); leaf(s, [0, .22, .162], [0, .31, .16], .025, 'T'); pair(k => leaf(s, [k * .13, .24, .1], [k * .2, .34, .0], .03, 'T')); },
    hold: { two: [.05, .06, .5, -.12, .2, 0] },
  },
  warden: {
    // Thrusting from a wide stance
    rig: () => slim({ hip: [0, .5, .02], leg: .56, turn: -.5, chest: [.25, .0, .0], look: [-.05, .2, 0], R: { at: [-.18, -.32], yaw: -1 }, L: { at: [.16, .3], yaw: .05 } }), arm: 'elf', thick: .98,
    body(s, J) {
      tall(s, J, 'M'); B.torso(s, J, 'P', .88); leaves(s, J, 'P', .36); bodice(s, J, 'M'); B.belt(s, J, 'T', .87);
      s.in(J.chest, s => pair(k => { for (let i = 0; i < 3; i++) s.at(k * (.2 + i * .022), .41 - i * .05, 0, s => s.sheet([[[0, .02, -.1], [k * .02, .035, 0], [0, .02, .1]], [[k * .09, .0, -.085], [k * .11, .02, 0], [k * .09, .0, .085]], [[k * .17, -.05, -.02], [k * .185, -.05, 0], [k * .17, -.05, .02]]], .022, i === 1 ? 'T' : 'M', { k: .002 })); }));
      B.hang(s, J, 'pouch', 2.0, .86); const [x, , z] = J.legs.L.foot.elements.slice(12, 15); void x; void z;
    },
    cape: (s, J) => B.cape(s, J, 'P', { len: .88, w1: .32, wind: [.12, -.42], lift: .16, lining: 'D', trim: 'T' }),
    head(s) { eface(s, { angry: .6 }); long(s, { len: .04, under: 1, blow: [.08, -.26], long: .4 }); s.loft([[.19, .175, .185], [.27, .165, .178], [.35, .1, .12], [.38, .04, .05]], 'M', { k: .002 }); s.prism([[-.016, .24], [.016, .24], [0, .1]], .024, 'M', { z: .182, k: .002 }); pair(k => { s.at(k * .16, .09, .04, s => s.prism([[-.05, .14], [.06, .14], [.05, .0], [.01, -.09], [-.03, .0]], .02, 'M', { k: .002 }), { ry: k * 1.3 }); for (let i = 0; i < 4; i++) s.at(k * .17, .24, -.02, s => s.sheet([[[0, -.02, .02], [0, .03, .03]], [[k * .05, .02 + i * .035, -.03], [k * .05, .07 + i * .035, -.02]], [[k * (.1 - i * .012), .1 + i * .07, -.14], [k * (.1 - i * .012), .14 + i * .07, -.15]]], .018, i % 2 ? 'T' : 'M+', { k: .002 })); }); s.tube([[-.165, .2, .06], [-.08, .215, .16], [0, .25, .19], [.08, .215, .16], [.165, .2, .06]], .013, 'T', { k: .002 }); s.at(0, .33, 0, s => s.sheet([[[0, 0, .1], [0, .1, .11]], [[0, .05, 0], [0, .17, .0]], [[0, .02, -.14], [0, .1, -.2]]], .03, 'P', { k: .003 })); },
    hold: { two: [-.12, -.2, .1, 1.35, -.1, -.1], gap: .34, top: 'L' },
  },
  dancer: {
    // On one foot, turning
    rig: () => slim({ hip: [.02, .62, .02], leg: .6, turn: .5, roll: -.06, chest: [-.12, .35, .12], look: [0, -.35, .05], keep: .8, L: { at: [.03, .03], yaw: .3 }, R: { at: [-.2, -.2], yaw: -.3, lift: .3, tip: .9 }, bow: .4 }), arm: 'elf', thick: .88,
    body(s, J) {
      tall(s, J, 'L'); B.torso(s, J, 'P', .82); bodice(s, J, 'P'); B.belt(s, J, 'T', .82, { buckle: 'E' }); s.in(J.pelvis, s => { for (const [a, l, q] of [[-.5, .4, -.1], [.4, .42, .12], [1.7, .36, .1], [2.8, .4, -.04], [-1.8, .4, -.14]]) s.at(Math.sin(a) * .15, .07, Math.cos(a) * .125, s => leaf(s, [0, 0, 0], [q, -l, .16], .07, a > 0 ? 'P' : 'P-'), { ry: a }); });
      s.in(J.chest, s => pair(k => { for (let i = 0; i < 2; i++) leaf(s, [k * .2, .42 - i * .03, 0], [k * (.36 - i * .02), .32 - i * .06, .02], .08, i ? 'T' : 'M'); }));
    },
    head(s) { eface(s, { angry: .1 }); hair(s, { len: .05, n: 11 }); s.ball(0, .39, -.09, .07, 'H', { k: .015 }); s.torus(0, .345, -.075, .046, .014, 'T', { k: .002, rx: -.4 }); const r = rng(4); for (let i = 0; i < 9; i++) { const q = i / 8 * 2 - 1; s.tube([[q * .03, .4, -.1], [q * .06 + .08, .47, -.24], [q * .08 + .26, .36, -.36], [q * .1 + .42, .2 + r() * .12, -.38 + r() * .1]], [.035, .042, .035, .003], i % 3 ? 'H' : i % 2 ? 'H+' : 'H-', { k: .008 }); } s.torus(0, .24, 0, [.157, .163], .011, 'T', { k: .002 }); B.gem(s, 0, .245, .165, .026, 'E'); },
    hold: { R: [-.34, .22, .1, -.5, 1.15, 0], L: [.36, -.12, .24, .75, -.95, 0], up: .35 },
  },
  moonmage: {
    // Floating above a swirl of robes
    rig: () => slim({ hip: [0, .72, 0], leg: .5, turn: .1, chest: [-.16, .1, 0], look: [.05, 0, 0], R: { at: [-.1, -.06], lift: .2, tip: .6 }, L: { at: [.1, .08], lift: .17, tip: .6 } }), arm: 'robe', offhand: 0, thick: .92,
    body(s, J) {
      B.torso(s, J, 'P', .84); const [hx, hy, hz] = J.p([0, 0, 0], J.pelvis), f = (a, t) => .03 * (1 - t) ** .7 * Math.cos(a * 7 + t * 5) + .02 * (1 - t) * Math.cos(a * 3 + t * 6);
      s.loft([[.14, .04, .04, -.12, -.2], [.24, .17, .15, -.05, -.1], [.42, .25, .22, 0, -.03], [hy, .165, .135, hx, hz], [hy + .13, .14, .115, hx, hz]], 'P', { fold: f, deep: .05, k: .012 }); pair(k => s.in(J.legs[k < 0 ? 'R' : 'L'].foot, s => s.tube([[0, .05, -.02], [0, .04, .12]], [.05, .025], 'T', { k: .01 })));
      B.panel(s, J.pelvis, [0, .08, .13], .06, .07, .5, 'N', { swing: [-.03, -.06], out: .16, trim: 'T', fold: .012, more: (s, r) => { const p = r[2][2]; s.at(p[0], p[1], p[2] + .016, s => { s.put((x, y, z) => Math.max(Math.hypot(x, y) - .05, .042 - Math.hypot(x - .022, y - .012), Math.abs(z) - .01), [-.05, -.05, -.01], [.05, .05, .01], 'T', { k: 0 }); }); } });
      s.in(J.chest, s => { s.loft([[.2, .25, .19], [.32, .23, .165], [.42, .12, .115]], 'N', { fold: (a, t) => .012 * Math.cos(a * 8) * (1 - t), deep: .02, k: .004 }); s.at(0, .28, .185, s => { s.torus(0, 0, 0, .04, .01, 'T', { rx: PI / 2, k: .001 }); s.ball(0, 0, 0, .03, 'E', { k: 0 }); }); }); B.belt(s, J, 'T', .84, { y: .1, buckle: 'E' });
      // Stones and light drift around the mage
      const r = rng(6); for (let i = 0; i < 7; i++) { const a = i * .9 + .3, d = .33 + r() * .1; B.gem(s, Math.sin(a) * d, .1 + r() * .34, Math.cos(a) * d, .03 + r() * .025, i % 2 ? 'E' : 'E+'); } B.rock(s, -.1, -.2, .13, .12, 8, 'W'); for (let i = 0; i < 5; i++) s.tube([[Math.sin(i * 1.26) * .1 - .12, .05, Math.cos(i * 1.26) * .1 - .18], [Math.sin(i * 1.26 + .8) * .17 - .1, .14, Math.cos(i * 1.26 + .8) * .17 - .14], [Math.sin(i * 1.26 + 1.7) * .1 - .1, .26, Math.cos(i * 1.26 + 1.7) * .1 - .12]], [.008, .022, .003], 'E', { k: .004 });
    },
    cape: (s, J) => B.cape(s, J, 'P', { len: .72, w1: .5, wind: [.12, -.34], lift: .22, flip: .3, lining: 'T-', trim: 'T' }),
    head(s) { eface(s, { angry: -.2, glow: 1, eye: 'E', earl: 1.2 }); long(s, { blow: [.3, -.3], long: .5 }); s.torus(0, .235, 0, [.158, .165], .012, 'T', { k: .002, rx: .1 }); s.at(0, .35, .13, s => s.put((x, y, z) => Math.max(Math.hypot(x, y) - .1, .085 - Math.hypot(x, y - .04), Math.abs(z) - .014), [-.1, -.1, -.014], [.1, .1, .014], 'T+', { k: 0 }), { rx: -.15 }); B.gem(s, 0, .33, .14, .034, 'E'); },
    hold: { two: [-.17, -.1, .2, -.1, .22, 0], gap: .24 },
  },
  oak: {
    rig: () => rig({ hip: [0, .5, -.02], w: .14, turn: .25, chest: [.12, .1, .06], sw: .3, sh: .42, waist: .12, neck: [0, .5, .06], R: { at: [-.23, -.2], yaw: -.6 }, L: { at: [.2, .2], yaw: .2 } }), arm: 'branch', thick: 1.35, reach: 1.15, grip: 1.3, box: 1,
    body(s, J) {
      const r = rng(12); B.legs(s, J, (l, k) => { s.in(l.thigh, s => s.tube([[0, -.06, 0], [.02, l.thigh.len * .5, .02], [0, l.thigh.len, 0]], [.17, .13, .115], 'W', { k: .06 })); s.in(l.shin, s => s.tube([[0, 0, 0], [-.015, l.shin.len * .5, -.01], [0, l.shin.len, 0]], [.115, .1, .12], 'W', { k: .05 })); s.in(l.foot, s => { for (let i = 0; i < 6; i++) { const a = -1.2 + i * .85, d = .2 + r() * .08; s.tube([[0, .1, -.02], [Math.sin(a) * d * .6, .06, Math.cos(a) * d * .6], [Math.sin(a) * d, .0, Math.cos(a) * d]], [.09, .055, .008], 'W', { k: .04 }); } }); });
      s.in(J.pelvis, s => s.ball(0, 0, 0, [.2, .15, .17], 'W', { k: .07 })); s.in(J.chest, s => { s.loft([[-.1, .17, .15], [.08, .19, .165, .01, 0], [.28, .27, .22], [.42, .29, .2], [.54, .14, .14]], 'W', { k: .07 });
        // Twisted roots over the chest
        for (let i = 0; i < 6; i++) { const a = -1 + i * .42; s.tube([[Math.sin(a) * .18, -.12, Math.cos(a) * .15], [Math.sin(a + .5) * .2, .12, Math.cos(a + .5) * .19], [Math.sin(a + .9) * .27, .33, Math.cos(a + .9) * .22], [Math.sin(a + .7) * .22, .48, Math.cos(a + .7) * .16]], [.045, .05, .055, .03], 'W-', { k: .03 }); }
        s.ball(.06, .24, .2, [.06, .085, .06], 'K', { op: 'cut', k: .02 }); s.ball(.06, .235, .165, .045, 'E', { k: 0 }); s.torus(.06, .24, .2, [.07, .02], .018, 'W', { rx: PI / 2, s: [1, 1.25, 1], k: .02 }); });
      s.bump((x, y, z) => { const a = Math.atan2(x, z); return .009 * Math.sin(a * 11 + Math.sin(y * 12) * 1.8) - .004 * Math.sin(y * 42 + a * 3); }, [-.9, 0, -.9], [.9, 1.4, .9], 'W');
      // Leaves, moss and mushrooms
      s.in(J.chest, s => { for (const [x, y, z, k] of [[-.3, .52, -.02, .17], [-.17, .56, -.12, .15], [.3, .5, -.03, .16], [.17, .56, -.13, .15], [0, .55, -.19, .15]]) foliage(s, x, y, z, k, r); for (const [x, y, z] of [[-.2, .1, .13], [-.22, .16, .1], [.23, .06, .09]]) { s.tube([[x, y, z], [x * 1.15, y + .015, z + .05]], .013, 'B', { k: .002 }); s.at(x * 1.2, y + .03, z + .055, s => { s.ball(0, 0, 0, [.045, .028, .045], 'R', { k: 0 }); s.ball(.015, .022, .015, .008, 'N', { k: 0 }); s.ball(-.02, .018, .012, .007, 'N', { k: 0 }); }); } });
      for (const [x, z] of [[-.4, .24], [-.35, .32]]) { s.tube([[x, 0, z], [x, .07, z]], .016, 'B', { k: .002 }); s.ball(x, .08, z, [.05, .032, .05], 'R', { k: 0 }); }
    },
    cape(s, J) { s.in(J.chest, s => { const r = rng(5); for (const [x, y, z, a, b] of [[-.16, .5, -.12, -.35, .95], [.14, .52, -.12, .3, 1.02], [0, .5, -.17, .05, .9], [-.25, .42, -.08, -.6, .72], [.26, .42, -.08, .62, .75]]) { s.tube([[x, y - .1, z], [mixp([x], [a], .5)[0], y + .18, z - .08], [a, b, z - .02]], [.055, .04, .012], 'W', { k: .02 }); s.tube([[mixp([x], [a], .6)[0], y + .22, z - .06], [a * .7 + .12, b - .05, z + .1]], [.025, .005], 'W', { k: .01 }); foliage(s, a, b, z - .02, .17, r); foliage(s, a * .8 + .06, b - .12, z + .07, .13, r); foliage(s, a * 1.1, b - .14, z - .1, .12, r); } }); },
    head(s) { s.tube([[0, -.12, -.03], [0, .1, 0]], [.13, .12], 'W', { k: .03 }); s.loft([[-.06, .1, .11, 0, .03], [.06, .145, .15, 0, .01], [.2, .15, .16], [.3, .1, .11]], 'W', { k: .03 }); s.tube([[-.14, .2, .1], [-.05, .175, .175], [0, .16, .18], [.05, .175, .175], [.14, .2, .1]], .034, 'W', { k: .02 }); s.tube([[0, .17, .16], [0, .1, .23], [.01, .06, .21]], [.03, .042, .02], 'W', { k: .02 }); pair(k => { s.ball(k * .062, .13, .165, [.036, .022, .04], 'K', { op: 'cut', k: .01 }); s.ball(k * .062, .13, .13, .024, 'E+', { k: 0 }); s.tube([[k * .13, .2, 0], [k * .25, .28, -.03], [k * .26, .42, -.02]], [.035, .022, .004], 'W', { k: .02 }); s.tube([[k * .2, .25, -.02], [k * .33, .27, .02]], [.018, .003], 'W', { k: .01 }); }); s.tube([[-.07, .04, .15], [0, .02, .175], [.07, .04, .15]], .018, 'K', { op: 'cut', k: .01, c: 'K' }); for (let i = 0; i < 9; i++) { const q = i / 8 * 2 - 1; s.tube([[q * .1, .02, .11 - Math.abs(q) * .04], [q * .11, -.1, .15 - q * q * .06], [q * .06 + .02 * Math.sin(i * 3), -.26 + Math.abs(q) * .1, .13]], [.028, .03, .004], i % 2 ? 'grass' : 'grass-', { k: .01 }); } s.bump((x, y, z) => .006 * Math.sin(Math.atan2(x, z) * 12 + Math.sin(y * 20) * 1.5), [-.4, -.2, -.3], [.4, .5, .3], 'W'); const r = rng(3); for (const [x, y, z, k] of [[0, .33, -.02, .13], [-.12, .3, -.06, .1], [.12, .3, -.06, .1], [.26, .42, -.02, .07], [-.26, .42, -.02, .07]]) foliage(s, x, y, z, k, r); },
    hold: { R: [-.22, .16, .24, -.6, .3, 0], L: [.26, -.2, .3, .5, -.35, 0], up: .6 },
  },
};
function foliage(s, x, y, z, k, r) { s.ball(x, y, z, k * .72, 'P-', { k: .02 }); for (let i = 0; i < 24; i++) { const v = 1 - 2 * (i + .5) / 24, a = i * 2.4, u = Math.sqrt(1 - v * v), d = [Math.sin(a) * u, v, Math.cos(a) * u], q = .85 + r() * .4, t = [r() - .5, -.3 - r() * .5, r() - .5]; s.tube([d.map((w, j) => [x, y, z][j] + w * k * .6), d.map((w, j) => [x, y, z][j] + w * k * q + t[j] * .02), d.map((w, j) => [x, y, z][j] + w * k * (q + .22) + t[j] * .09)], [k * .2, k * .19, .003], i % 4 === 1 ? 'P+' : i % 3 ? 'P' : 'grass', { k: .004, n: 2 }); } }
export { eface, long, foliage, bark };
export { slim, leaves, bodice };
