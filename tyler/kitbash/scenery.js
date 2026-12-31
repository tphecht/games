// What each battlefield looks like: the painted ground, the light, and the scenery around the edge.
// The middle always stays clear, so the scenery never hides a fight.
import { Shape, mix, rng, texture } from '../../violet/wildhearth/geo.js';
import { W, H } from './fight.js';

// ground: base color, blotches, path (two bands) or none, specks. sun, sky: light. fog: color, near and far as shares of the camera distance
const GRASS = { base: '#6f7d4a', blots: ['90,106,58', '132,128,82', '84,96,52', '120,104,70'], path: ['142,120,86', '164,140,102'], specks: ['40,48,24', '190,186,130'] };
export const LOOKS = {
  plain: { ...GRASS, props: meadow },
  fog: { base: '#7b8578', blots: ['96,108,98', '142,150,140', '84,98,90', '120,126,114'], path: ['120,118,108', '140,138,126'], specks: ['50,58,52', '205,212,204'], sun: ['#dfe9ee', 1.5], sky: 1.9, fog: ['#a9b5b8', .72, 1.55], props: mist },
  bramble: { base: '#4f5f38', blots: ['58,76,38', '96,92,52', '48,62,36', '88,70,46'], path: ['98,78,56', '116,94,66'], specks: ['28,36,18', '150,160,96'], props: brambles },
  spring: { base: '#5f8a56', blots: ['78,130,70', '120,150,86', '66,112,74', '104,140,96'], path: ['64,140,168', '110,190,208'], specks: ['36,70,40', '214,236,180'], sun: ['#fff4d8', 2.8], props: springs },
  contest: { base: '#28456b', blots: ['34,60,96', '52,84,124', '36,56,90', '44,72,112'], specks: ['20,34,56', '120,150,190'], few: 1, line: 'rgba(255,214,120,.4)', props: contest },
  sprue: { base: '#8d979d', blots: ['128,140,146', '160,170,176', '136,146,152', '150,158,162'], specks: ['90,100,106', '205,212,216'], few: 1, line: 'rgba(255,255,255,.35)', props: frames },
  grave: { base: '#4a4a42', blots: ['60,62,52', '84,78,64', '46,48,46', '70,60,54'], path: ['84,76,66', '98,90,78'], specks: ['24,26,24', '150,150,136'], sun: ['#c9d5ff', 2.5], sky: 1.75, fog: ['#2a323e', 1.02, 2.5], props: graves },
  skirmish: { base: '#b8945c', blots: ['196,160,102', '160,124,76', '206,176,120', '172,134,82'], path: ['150,116,74', '134,102,64'], specks: ['104,78,48', '236,214,164'], sun: ['#ffe8bd', 3], props: camp },
  siege: { base: '#6e6152', blots: ['92,80,66', '122,108,88', '78,68,58', '104,86,66'], path: ['86,68,50', '70,56,42'], specks: ['40,34,28', '164,150,128'], props: walls },
  show: { base: '#4b2f63', blots: ['84,54,108', '64,40,86', '92,60,116', '72,46,96'], specks: ['44,26,60', '140,108,164'], few: 1, line: 'rgba(255,206,110,.45)', sun: ['#fff0d0', 3], props: stage },
  duel: { base: '#9a6f45', blots: ['160,116,72', '146,102,62', '172,128,82', '138,96,58'], specks: ['96,64,38', '204,164,116'], few: 1, boards: 1, line: 'rgba(255,244,214,.28)', props: school },
};

export function ground(look, L, D) {
  const k = LOOKS[look] || LOOKS.plain;
  return texture(1024, (g, n) => {
    const q = rng(5); g.fillStyle = k.base; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 900; i++) { const x = q() * n, y = q() * n, d = 20 + q() * 90, f = g.createRadialGradient(x, y, 0, x, y, d), c = k.blots[q() * 4 | 0]; f.addColorStop(0, `rgba(${c},${k.few ? .16 : .35})`); f.addColorStop(1, `rgba(${c},0)`); g.fillStyle = f; g.fillRect(x - d, y - d, d * 2, d * 2); }
    if (k.boards) for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(60,34,16,${.05 + q() * .14})`; g.fillRect(i * n / 16, 0, n / 16, n); g.fillStyle = 'rgba(40,22,10,.55)'; g.fillRect(i * n / 16, 0, 3, n); g.fillRect(i * n / 16, q() * n, n / 16, 3); }
    if (k.path) { g.lineCap = 'round'; for (const [w, c, a] of [[120, k.path[0], .55], [80, k.path[1], .6]]) { g.strokeStyle = `rgba(${c},${a})`; g.lineWidth = w; g.beginPath(); g.moveTo(-40, n * .56); g.bezierCurveTo(n * .3, n * .4, n * .6, n * .64, n + 40, n * .47); g.stroke(); } }
    for (let i = 0; i < (k.few ? 1500 : 5200); i++) { g.fillStyle = `rgba(${k.specks[q() < .5 ? 0 : 1]},${.1 + q() * .2})`; g.fillRect(q() * n, q() * n, 1 + q() * 3, 1 + q() * 3); }
    const bx = n * .55 / (L * 2), by = n * .55 / (D * 2), cw = (n - bx * 2) / W, ch = (n - by * 2) / H; g.lineWidth = 2; g.strokeStyle = k.line || 'rgba(255,250,220,.17)';
    for (let i = 0; i <= W; i++) { g.beginPath(); g.moveTo(bx + i * cw, by); g.lineTo(bx + i * cw, n - by); g.stroke(); } for (let i = 0; i <= H; i++) { g.beginPath(); g.moveTo(bx, by + i * ch); g.lineTo(n - bx, by + i * ch); g.stroke(); }
    if (look === 'duel') { g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 5; for (const r of [.17, .19]) { g.beginPath(); g.ellipse(n / 2, n / 2, n * r * D / L, n * r, 0, 0, 7); g.stroke(); } }
    if (look === 'show') { g.strokeStyle = '#d9a94a'; g.lineWidth = 12; g.strokeRect(16, 16, n - 32, n - 32); }
  }, false);
}

export function scenery(look, L, D) { const s = new Shape(); (LOOKS[look] || LOOKS.plain).props(s, L, D, rng(77)); return s.build(); }

// ---------- Pieces ----------
// Runs fn at places along the edge of the mat. The far sides, -L and -D, can carry tall things.
function edge(q, L, D, n, fn, only) {
  for (let i = 0; i < n; i++) {
    const side = only ?? (q() * 4 | 0), a = q() * 2 - 1;
    const [x, z, ry] = side === 0 ? [-L + .2, a * (D - .3), Math.PI / 2] : side === 1 ? [a * (L - .3), -D + .2, 0] : side === 2 ? [L - .2, a * (D - .3), Math.PI / 2] : [a * (L - .3), D - .2, 0];
    fn(x, z, ry, side);
  }
}
// Evenly along the two far sides
function far(L, D, step, fn) {
  for (let z = -D + step / 2, i = 0; z < D; z += step, i++) fn(-L + .16, z, Math.PI / 2, i);
  for (let x = -L + step, i = 0; x < L; x += step, i++) fn(x, -D + .16, 0, i);
}
const stone = (s, x, z, q, a = '#8d8a80', b = '#5f5d56', k = 1) => s.ball(x, -.1, z, (.12 + q() * .12) * k, mix(a, b, q()), { n: 7, k: 4 });
const tuft = (s, x, z, q, a = '#8aa04a', b = '#55702f') => { for (let k = 0; k < 7; k++) s.at(x + (q() - .5) * .4, -.1, z + (q() - .5) * .4, s => s.cyl(0, 0, 0, .03, .16 + q() * .22, mix(a, b, q()), { r2: .001, n: 4 }), { rx: (q() - .5) * .8, rz: (q() - .5) * .8 }); };
const flower = (s, x, z, q, c) => { s.cyl(x, -.1, z, .012, .2, '#4d7a35', { n: 4 }); s.ball(x, .12, z, .055, c, { n: 6, k: 4 }); };
function deadTree(s, x, z, q, h = 1) {
  s.at(x, -.1, z, s => { s.cyl(0, 0, 0, .1 * h, .8 * h, '#4b4038', { r2: .06 * h, n: 7 }); for (let i = 0; i < 6; i++) s.at(0, (.45 + i * .07) * h, 0, s => { s.cyl(0, 0, 0, .04 * h, (.35 + q() * .3) * h, '#54483e', { r2: .008, n: 5 }); }, { ry: i * 2.1, rx: .55 + q() * .5 }); }, { rx: (q() - .5) * .2 });
}
function bush(s, x, z, q, a, b, k = 1) { for (let i = 0; i < 5; i++) s.ball(x + (q() - .5) * .4 * k, .02 + q() * .12 * k, z + (q() - .5) * .4 * k, (.14 + q() * .1) * k, mix(a, b, q()), { n: 7, k: 5 }); }

// ---------- Fields ----------
function meadow(s, L, D, q) { edge(q, L, D, 46, (x, z) => q() < .5 ? stone(s, x, z, q) : tuft(s, x, z, q)); edge(q, L, D, 14, (x, z) => flower(s, x, z, q, ['#f2e3a2', '#e9b6c0', '#dfe6ff'][q() * 3 | 0])); }
function mist(s, L, D, q) { edge(q, L, D, 30, (x, z) => q() < .5 ? stone(s, x, z, q, '#8f9896', '#646e6e') : tuft(s, x, z, q, '#8f9c82', '#606f5c')); far(L, D, 1.9, (x, z, r, i) => i % 2 ? deadTree(s, x, z, q, 1.1 + q() * .5) : stone(s, x, z, q, '#8f9896', '#646e6e', 2.2)); }
function brambles(s, L, D, q) {
  edge(q, L, D, 26, (x, z) => bush(s, x, z, q, '#3f5a2a', '#2c4220', .8));
  const vine = (x, z, ry, r) => s.at(x, -.12, z, s => { for (let i = 0; i <= 9; i++) { const a = i / 9 * Math.PI, X = Math.cos(a) * r, Y = Math.sin(a) * r * .8; s.at(X, Y, 0, s => { s.cyl(0, -.12 * r, 0, .045, .42 * r, '#5b4030', { n: 6 }); s.cyl(.03, 0, 0, .02, .13, '#d8c9a0', { r2: .001, n: 4 }); s.at(0, 0, 0, s => s.cyl(0, 0, .03, .02, .13, '#d8c9a0', { r2: .001, n: 4 }), { rx: 1.4 }); }, { rz: a }); } }, { ry });
  far(L, D, 1.3, (x, z, ry) => vine(x, z, ry + (q() - .5) * .7, .45 + q() * .3)); edge(q, L, D, 8, (x, z, ry, side) => side > 1 && vine(x, z, ry, .28));
  edge(q, L, D, 12, (x, z) => s.ball(x, .16, z, .05, '#b4304a', { n: 6, k: 4 }));
}
function springs(s, L, D, q) {
  edge(q, L, D, 34, (x, z) => q() < .4 ? stone(s, x, z, q, '#a9b3ae', '#6d7a78') : tuft(s, x, z, q, '#9ccf62', '#4d8a3c')); edge(q, L, D, 30, (x, z) => flower(s, x, z, q, ['#fff', '#ffd1e2', '#ffe27a', '#bfe2ff'][q() * 4 | 0]));
  far(L, D, 2.6, (x, z) => { for (let i = 0; i < 6; i++) stone(s, x + Math.cos(i) * .34, z + Math.sin(i) * .34, q, '#b8c0ba', '#7a8684', 1.1); s.cyl(x, -.1, z, .3, .12, '#6fd0e6', { n: 16, shade: 0 }); s.cyl(x, .02, z, .07, .3, '#c9f3ff', { n: 8, r2: .02, shade: 0 }); });
}
function contest(s, L, D, q) {
  const cup = (x, z, c) => s.at(x, -.1, z, s => { s.box(0, 0, 0, .34, .16, .34, '#2b2320', { b: .02 }); s.cyl(0, .16, 0, .05, .2, c, { n: 10 }); s.lathe(0, .34, 0, [[.05, 0], [.17, .12], [.2, .32], [.21, .36]], c, { n: 14 }); for (const k of [-1, 1]) s.box(k * .22, .5, 0, .08, .18, .04, c, { b: .015 }); });
  const rosette = (x, z, c) => s.at(x, .22, z, s => { for (let i = 0; i < 10; i++) s.ball(Math.cos(i * .628) * .13, Math.sin(i * .628) * .13, 0, .055, c, { n: 6, k: 4 }); s.ball(0, 0, .03, .1, '#fff3cf', { n: 10, k: 6 }); s.box(-.06, -.36, 0, .07, .26, .015, c, { b: .003 }); s.box(.06, -.36, 0, .07, .26, .015, c, { b: .003 }); }, { ry: Math.PI / 4 });
  far(L, D, 1.7, (x, z, r, i) => i % 3 === 0 ? cup(x, z, '#e6b43c') : i % 3 === 1 ? rosette(x, z, ['#d8432f', '#3f8fd8', '#f0ead8'][i % 2 + (i > 4)]) : cup(x, z, '#c3ccd2'));
  edge(q, L, D, 12, (x, z, r, side) => side > 1 && s.at(x, -.06, z, s => { s.cyl(0, 0, 0, .03, .7, ['#d8432f', '#e6b43c', '#3b7f4a'][q() * 3 | 0], { n: 7 }); s.cyl(0, .7, 0, .03, .1, '#c3ccd2', { n: 7 }); s.cyl(0, .8, 0, .03, .14, '#5b3a24', { n: 7, r2: .003 }); }, { rx: Math.PI / 2, ry: q() * 6 }));
}
function frames(s, L, D, q) {
  const c = '#aab4ba', rod = (x, z, len, ry) => s.at(x, -.03, z, s => s.box(0, 0, 0, len, .1, .1, c, { b: .03 }), { ry });
  for (const k of [-1, 1]) { rod(k * (L - .18), 0, D * 2 - .3, Math.PI / 2); rod(0, k * (D - .18), L * 2 - .3, 0); }
  far(L, D, 1.15, (x, z, ry, i) => { const g = mix('#b9c2c7', '#8f9aa1', q()); s.at(x, -.02, z, s => { if (i % 4 === 0) { s.cyl(0, 0, 0, .24, .1, g, { n: 18 }); } else if (i % 4 === 1) { s.box(0, 0, 0, .1, .62, .06, g, { b: .02 }); s.box(0, .16, 0, .34, .07, .08, g, { b: .02 }); } else if (i % 4 === 2) { s.box(0, 0, 0, .34, .4, .1, g, { b: .05 }); } else { s.ball(0, .16, 0, .17, g, { n: 10, k: 7 }); } }, { ry }); });
}
function graves(s, L, D, q) {
  edge(q, L, D, 26, (x, z) => q() < .5 ? stone(s, x, z, q, '#77776e', '#4c4c48') : tuft(s, x, z, q, '#6d7350', '#474c38'));
  const tomb = (x, z, ry, i) => s.at(x, -.12, z, s => { const c = mix('#8c8d88', '#63655f', q()); if (i % 3 === 2) { s.box(0, 0, 0, .1, .72, .1, c, { b: .02 }); s.box(0, .4, 0, .42, .1, .1, c, { b: .02 }); } else { s.box(0, 0, 0, .44, .46, .12, c, { b: .03 }); s.at(0, .46, 0, s => s.cyl(0, -.06, 0, .22, .12, c, { n: 18 }), { rx: Math.PI / 2 }); s.box(0, .3, .062, .24, .03, .01, '#4b4c48', { b: .001 }); s.box(0, .22, .062, .18, .03, .01, '#4b4c48', { b: .001 }); } s.box(0, 0, 0, .56, .08, .26, '#55564f', { b: .02 }); }, { ry: ry === 0 ? 0 : Math.PI / 2, rz: (q() - .5) * .22, rx: (q() - .5) * .14 });
  far(L, D, 1.05, (x, z, ry, i) => i % 4 === 3 ? deadTree(s, x, z, q, 1.2) : tomb(x, z, ry, i)); edge(q, L, D, 7, (x, z) => s.ball(x, .0, z, .1, '#e4dcc4', { n: 9, k: 6 }));
}
function camp(s, L, D, q) {
  edge(q, L, D, 28, (x, z) => q() < .7 ? stone(s, x, z, q, '#c9a873', '#94724a') : tuft(s, x, z, q, '#c2b062', '#8d7d42'));
  far(L, D, 1.75, (x, z, ry, i) => { if (i % 2) { const c = ['#c14a36', '#e9dfc6', '#3f6fa0'][q() * 3 | 0]; s.at(x, -.1, z, s => { s.cyl(0, 0, 0, .42, .62, c, { n: 7, r2: .02 }); s.cyl(0, .55, 0, .015, .3, '#6b4a2c', { n: 5 }); s.box(.09, .74, 0, .18, .1, .01, '#ffd26a', { b: .002 }); }); } else { s.at(x, -.1, z, s => { s.cyl(0, 0, 0, .09, .5, '#5f8a4c', { n: 8, r2: .08 }); s.ball(0, .5, 0, .08, '#5f8a4c', { n: 8, k: 5 }); s.at(.08, .22, 0, s => s.cyl(0, 0, 0, .05, .2, '#6b9a56', { n: 7 }), { rz: -1 }); s.cyl(.24, .3, 0, .05, .16, '#6b9a56', { n: 7, r2: .04 }); }); } });
}
function walls(s, L, D, q) {
  far(L, D, .74, (x, z, ry, i) => s.at(x, -.12, z, s => { const c = mix('#9a948a', '#77726a', q()); s.box(0, 0, 0, .72, .52, .24, c, { b: .02 }); s.box(-.18, .5, 0, .26, .2, .24, mix(c, '#ffffff', .06), { b: .02 }); if (i % 5 === 2) { s.cyl(0, 0, 0, .34, 1.0, c, { n: 12 }); s.cyl(0, 1, 0, .4, .1, mix(c, '#000000', .15), { n: 12 }); s.cyl(0, 1.1, 0, .02, .5, '#5a4632', { n: 5 }); s.box(.15, 1.4, 0, .28, .17, .012, '#b5372e', { b: .002 }); } }, { ry }));
  edge(q, L, D, 18, (x, z, ry, side) => side > 1 && s.at(x, -.1, z, s => { for (const k of [-1, 1]) s.at(0, .12, 0, s => s.cyl(0, -.2, 0, .035, .5, '#7a5a3a', { n: 6, r2: .01 }), { rz: k * .8 }); }, { ry: ry + .3 })); edge(q, L, D, 18, (x, z) => stone(s, x, z, q, '#8f8679', '#5e564c'));
}
function stage(s, L, D, q) {
  const post = (x, z) => { s.cyl(x, -.1, z, .12, .05, '#c9972f', { n: 14 }); s.cyl(x, -.05, z, .035, .5, '#e6b43c', { n: 10 }); s.ball(x, .48, z, .07, '#f3cd66', { n: 10, k: 7 }); };
  const rope = (x0, z0, x1, z1) => { let a = null; for (let i = 0; i <= 8; i++) { const t = i / 8, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; s.ball(x, .4 - Math.sin(t * Math.PI) * .16, z, .042, '#a3223a', { n: 6, k: 4 }); a = x; } return a; };
  const A = (n, f) => { let p = null; for (let i = 0; i <= n; i++) { const c = f(i / n * 2 - 1); post(...c); if (p) rope(...p, ...c); p = c; } };
  A(8, t => [-L + .2, t * (D - .2)]); A(5, t => [t * (L - .2), -D + .2]); A(5, t => [t * (L - .2), D - .2]);
}
function school(s, L, D, q) {
  far(L, D, 1.6, (x, z, ry, i) => s.at(x, -.1, z, s => { if (i % 2) { for (const k of [-.36, .36]) s.box(k, 0, 0, .07, .62, .07, '#6b4426', { b: .01 }); s.box(0, .46, 0, .84, .07, .09, '#7b5030', { b: .01 }); for (let k = 0; k < 4; k++) s.at(-.25 + k * .17, .02, .07, s => { s.box(0, 0, 0, .04, .55, .015, '#cfd7dd', { b: .004 }); s.box(0, .5, 0, .13, .03, .03, '#c49a3a', { b: .004 }); s.cyl(0, .53, 0, .018, .12, '#5a2f22', { n: 6 }); }, { rx: -.08 }); } else { s.cyl(0, 0, 0, .05, .5, '#6b4426', { n: 8 }); s.ball(0, .56, 0, .19, '#d9c08a', { n: 10, k: 7 }); s.ball(0, .86, 0, .11, '#d9c08a', { n: 9, k: 6 }); s.at(0, .62, 0, s => s.cyl(0, -.36, 0, .03, .72, '#8a5a34', { n: 6 }), { rz: Math.PI / 2 }); } }, { ry }));
  edge(q, L, D, 10, (x, z, r, side) => side > 1 && s.at(x, -.1, z, s => { s.cyl(0, 0, 0, .13, .26, '#8a5f38', { n: 12, r2: .13 }); s.cyl(0, .05, 0, .135, .03, '#4c4f52', { n: 12 }); s.cyl(0, .18, 0, .135, .03, '#4c4f52', { n: 12 }); }));
}
