// Little pictures of snakes and decorations for the pages. Each one is drawn once, one after the other, while a page is open.
import * as T from '../wildhearth/lib/three.js';
import { Shape } from '../wildhearth/geo.js';
import { Snake } from './snake.js';
import { surround } from './scales.js';
import { grain, along } from './room.js';
import { MAKE } from './things.js';
import { DECOR } from './decor.js';
import { SPECIES } from './species.js';
import { allelesOf, lociOf } from './gene.js';
import { KIN } from './species.js';
import { el } from './ui.js';
const V = (x, y, z) => new T.Vector3(x, y, z), done = new Map(), wait = new Map(); let r, scene, cam, busy = false;
function start() { const c = document.createElement('canvas'); r = new T.WebGLRenderer({ canvas: c, alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(360, 270, false); r.toneMapping = T.NeutralToneMapping; r.setClearColor('#000000', 0); scene = new T.Scene(); scene.add(new T.HemisphereLight('#f0f4ff', '#6a5a4a', 1.1)); scene.environment = surround(r, 3); scene.environmentIntensity = .6; const d = new T.DirectionalLight('#fff0d8', 1.8); d.position.set(-2, 4, 3); scene.add(d); const e = new T.DirectionalLight('#a8c0ff', .8); e.position.set(3, 1, -2); scene.add(e); cam = new T.PerspectiveCamera(30, 4 / 3, .01, 20); }
function shoot(root, w, h, y) { cam.fov = 30; const d = Math.max(w / 2 / Math.tan(.262) / (4 / 3), h / 2 / Math.tan(.262)) * 1.06 + w * .22; cam.position.set(0, y + d * .56, d * .83); cam.lookAt(0, y, 0); cam.updateProjectionMatrix(); scene.add(root); r.render(scene, cam); scene.remove(root); return r.domElement.toDataURL('image/webp', .9); }
const JOBS = {
  snake(o) { const s = { seed: 7, q: [5, 5, 5, 5], ...o }, b = new Snake(s, { size: o.stage === 0 ? .4 : 1, stage: o.stage ?? 2, small: true }), R = Math.sqrt(b.len * b.r * 2.25 / Math.PI), g = new T.Group(); b.coilUp(V(0, b.r, 0), -.75, false); for (let i = 0; i < 20; i++) { const k = (1 - i / 20) ** 2; b.spine[i].y += k * b.r * 4.2; b.spine[i].z += k * b.r * 1.4; } b.t = 3; b.spread = .8; b.shape(0); g.add(b.group); const u = shoot(g, R * 2 + b.r * 3 + (b.wing || 0) * .9, R * 1.5 + (b.wing || 0) * .5, b.r); b.dispose(); return u; },
  thing(t) { const s = new Shape(), gl = new Shape(), D = DECOR[t], g = new T.Group(); MAKE[D.id](s, gl, (x, y, z, a, b) => { s.at(x, y, z, () => s.cyl(0, -.001, 0, a, .002, '#5aa0b8', { n: 20 }), { s: [1, 1, (b || a) / a] }); }); g.add(new T.Mesh(along(s.build()), grain(new T.MeshStandardMaterial({ vertexColors: true, roughness: .72, side: T.DoubleSide }), { k: 1.7, name: 'things' }))); if (gl.idx.length) g.add(new T.Mesh(gl.build(), new T.MeshBasicMaterial({ vertexColors: true }))); const b = new T.Box3().setFromObject(g), w = b.max.x - b.min.x, h = b.max.y - b.min.y, m = g; m.position.set(-(b.max.x + b.min.x) / 2, -b.min.y, -(b.max.z + b.min.z) / 2); m.rotation.y = .0; const u = shoot(m, Math.max(w, b.max.z - b.min.z) * 1.1, h * 1.35, h * .45); g.traverse(o => o.geometry?.dispose()); return u; },
};
function next() { const k = wait.keys().next().value; if (!k) { busy = false; return; } busy = true; const { job, arg, imgs } = wait.get(k); wait.delete(k); if (imgs.some(i => i.isConnected) || !imgs.length) { if (!r) start(); let u = ''; try { u = JOBS[job](arg); } catch (e) { console.error(e); } done.set(k, u); if (done.size > 260) done.delete(done.keys().next().value); for (const i of imgs) i.src = u; } setTimeout(next, 12); }
const get = (job, k, arg, cls, alt) => { const i = el('img.shot' + (cls ? '.' + cls : ''), { alt, draggable: 'false' }); if (done.has(k)) i.src = done.get(k); else { const w = wait.get(k); if (w) w.imgs.push(i); else wait.set(k, { job, arg, imgs: [i] }); if (!busy) { busy = true; setTimeout(next, 30); } } return i; };
export const portrait = (s, stage, cls = '') => el('span.frame' + (SPECIES[s.sp].real ? '' : '.myth') + (cls ? '.' + cls : ''), get('snake', ['s', s.sp, s.g, SPECIES[s.sp].line ? (s.q || []).join('') : '', s.seed ?? 7, stage ?? 2].join(), { sp: s.sp, g: s.g, q: s.q || [5, 5, 5, 5], seed: s.seed ?? 7, stage: stage ?? 2 }, '', ''));
export const thing = t => get('thing', 'd' + t, t, 'thing', DECOR[t].name);
// A snake that shows what is written in the book: turns 'amel+anery' back into genes
export function fromKey(sp, key) { const t = new Set(key.split('+')); let g = ''; const line = SPECIES[sp].line; lociOf(sp).forEach(l => { const A = allelesOf(l); let r = '00'; if (l.kin) { const k = KIN.filter(x => t.has(x)).map(x => KIN.indexOf(x) + 1).sort(); r = k.length ? '' + k[0] + (k[1] ?? k[0]) : '11'; } else { A.forEach((a, n) => { if (t.has(a.id)) r = a.kind === 'rec' ? '' + (n + 1) + (n + 1) : '0' + (n + 1); if (t.has(a.id + '2')) r = '' + (n + 1) + (n + 1); }); if (l.two && t.has(l.id + '2')) r = A.length > 1 ? '12' : '11'; } g += r; }); const q = [5, 5, 5, 5]; if (line) { const n = line.indexOf(key); if (n >= 0) { q[[0, 2, 1][n]] = 9; } } return { sp, g, q, seed: 7 }; }
