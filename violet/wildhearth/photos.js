// The camera: the clock stops, everybody holds still, and the picture can be made as fine as you like. The album stays on this device.
import { $, el, pic, btn, card, toast, ask, icon } from './ui.js';
import * as Sound from './sound.js';
import { LOOKS, Lens } from './lens.js';

let G = null, box = null, at = { look: 0, blur: 0, frame: 0, words: '' }, back = null; const KEY = 'wildhearth-album', MOST = 24;
const FRAMES = ['No frame', 'White card', 'Gold frame', 'Old paper'];
const POSES = { p: [['idle', 'Stand'], ['idle+wave', 'Wave'], ['idle+cheer', 'Cheer'], ['dance', 'Dance'], ['floor', 'Sit down'], ['kneel', 'Kneel'], ['idle+laugh', 'Laugh'], ['idle+cast', 'Magic'], ['idle+shade', 'Look far away'], ['idle+think', 'Think']], b: [['idle', 'Stand'], ['sit', 'Sit'], ['lie', 'Lie down'], ['show', 'Show off'], ['call', 'Call'], ['play', 'Playful'], ['belly', 'On its back'], ['howl', 'Howl'], ['shy', 'Shy'], ['stretch', 'Stretch']] };
export const album = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const keep = l => { while (l.length) try { localStorage.setItem(KEY, JSON.stringify(l)); return true; } catch { l.shift(); } try { localStorage.removeItem(KEY); } catch { /* no place to keep them */ } return false; };

export const Photos = {
  setup(g) { G = g; }, get on() { return !!box; },
  open() {
    if (box) return; const W = G.W, S = G.S; G.menuOff(); back = { tilt: W.tilt, dist: W.want.dist, x: W.want.x, z: W.want.z, y: W.want.y, yaw: W.want.yaw, follow: W.follow }; if (!G.trip) { if (G.sel && !G.sel.away) { const v = W.actors.get(G.sel.id); if (v) Object.assign(W.want, { x: v.x, z: v.z, dist: G.sel.type === 'b' ? 5.4 + v.body.scale * 1.4 : 5.6 }); } W.tilt = -.28; }
    W.shooting = true; W.lens ||= new Lens(W.r); W.posing = new Map(); at.blur = 0; at.look = 0; this.put(); document.body.classList.add('shooting'); box = el('div'); box.id = 'photo'; document.body.append(box); this.draw(); Sound.play('tap');
  },
  close() { if (!box) return; const W = G.W; W.shooting = false; W.posing = null; W.lens.blur = 0; W.lens.look = 0; box.remove(); box = null; document.body.classList.remove('shooting'); W.tilt = back.tilt; Object.assign(W.want, { x: back.x, z: back.z, dist: back.dist, yaw: back.yaw }); W.follow = back.follow; },
  put() { const l = G.W.lens; l.look = at.look; l.blur = at.blur; },
  draw() {
    const S = G.S, a = G.trip ? null : G.sel?.away ? null : G.sel, chips = (list, now, go) => el('div.chips', list.map((n, i) => el('button', { 'aria-pressed': String(i === now), onclick: () => { go(i); this.draw(); } }, n))), slide = el('input', { type: 'range', min: 0, max: 100, value: at.blur * 100, 'aria-label': 'Blur' }); slide.oninput = () => { at.blur = slide.value / 100; this.put(); };
    const words = el('input', { type: 'text', maxlength: 34, value: at.words, placeholder: 'Write something under it', 'aria-label': 'Words' }); words.oninput = () => { at.words = words.value; }; words.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') words.blur(); }; const mine = a && G.W.posing.get(a.id), poses = a && POSES[a.type], left = box.querySelector('.chips')?.scrollLeft || 0;
    box.replaceChildren(el('div.lenses', !G.trip && el('div.crewrow', S.household.filter(b => !b.away).map(b => { const e = el('button.face' + (b === a ? '.on' : ''), { onclick: () => { G.select(b); const v = G.W.actors.get(b.id); if (v) { G.W.want.x = v.x; G.W.want.z = v.z; } this.draw(); }, 'aria-label': b.name }, G.face(b)); return e; })), a && !a.on && !a.riding ? el('label', 'Pose', chips(poses.map(p => p[1]), poses.findIndex(p => p[0] === mine), i => G.W.posing.set(a.id, poses[i][0]))) : null, el('label', 'Light', chips(LOOKS.map(l => l.name), at.look, i => { at.look = i; this.put(); })), el('label', 'Frame', chips(FRAMES, at.frame, i => { at.frame = i; })), el('div.fine', el('label', 'Blur', slide), at.frame ? el('label', 'Words', words) : null)),
      el('div.shoot', btn('book', 'Album', () => gallery()), el('button.shutter', { onclick: () => this.take(), 'aria-label': 'Take the picture', html: icon('photo') }), btn('x', 'Done', () => this.close()))); const c = box.querySelector('.chips'); if (c) c.scrollLeft = left;
  },
  // Draw once more and copy it before the browser throws it away
  take() {
    const W = G.W, S = G.S; if (G.trip) G.R.draw(); else W.update(0, 0, true); const s = W.canvas, fr = at.frame, w = Math.min(1600, s.width), h = Math.round(w * s.height / s.width), m = fr ? Math.round(Math.min(w, h) * [0, .045, .06, .05][fr]) : 0, foot = fr && at.words.trim() ? Math.round(Math.min(w, h) * .1) : 0, c = document.createElement('canvas'); c.width = w + m * 2; c.height = h + m * 2 + foot; const g = c.getContext('2d');
    if (fr) { const q = g.createLinearGradient(0, 0, c.width, c.height); (fr === 1 ? ['#fffdf6', '#f3ecdc'] : fr === 2 ? ['#f0cf7a', '#8a5a1e', '#ffe9a8', '#9a6a28'] : ['#e8d3a0', '#cfae72', '#e2c98f']).forEach((k, i, l) => q.addColorStop(i / (l.length - 1), k)); g.fillStyle = q; g.fillRect(0, 0, c.width, c.height); if (fr === 2) { g.strokeStyle = '#5a3812'; g.lineWidth = m * .09; g.strokeRect(m * .3, m * .3, c.width - m * .6, c.height - m * .6); } }
    g.drawImage(s, m, m, w, h); if (fr) { g.strokeStyle = '#3a241055'; g.lineWidth = 2; g.strokeRect(m, m, w, h); } if (foot) { g.fillStyle = '#3a2410'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${Math.round(foot * .56)}px Almendra, Georgia, serif`; g.fillText(at.words.trim(), c.width / 2, h + m * 1.5 + foot * .5, w); }
    Sound.play('shutter'); const f = el('div.flash'); document.body.append(f); setTimeout(() => f.remove(), 400); const small = document.createElement('canvas'), k = Math.min(1, 800 / c.width); small.width = c.width * k; small.height = c.height * k; small.getContext('2d').drawImage(c, 0, 0, small.width, small.height); const l = album(); l.push({ d: S.day, u: small.toDataURL('image/jpeg', .84) }); while (l.length > MOST) l.shift(); const kept = keep(l); S.count('photos'); S.checkGoals?.();
    card('A new picture', close => [el('img.shot', { src: c.toDataURL('image/jpeg', .92), alt: 'The picture' }), el('p.kind', kept ? 'It is in your album now.' : 'This device has no room for an album, so save it if you like it.'), el('div.row.foot', el('button.go', { onclick: () => save(c) }, 'Save it as a file'), el('button.go.quiet', { onclick: () => close() }, 'Take another one'))]);
  },
};
const save = c => { const a = document.createElement('a'); a.download = 'wildhearth.jpg'; a.href = typeof c === 'string' ? c : c.toDataURL('image/jpeg', .94); document.body.append(a); a.click(); a.remove(); };
export function gallery() {
  card('The album', (close, draw) => { const l = album(); return [l.length ? el('div.album', l.map((q, i) => el('button', { onclick: () => look(i, draw) }, el('img', { src: q.u, alt: `Day ${q.d}` }), el('small', `Day ${q.d}`))).reverse()) : el('p', { say: true }, 'No pictures yet. Open the camera and catch somebody being wonderful.'), el('p.kind', `The album holds ${MOST} pictures and stays on this device.`), Photos.on ? null : el('div.row.foot', el('button.go', { onclick: () => { close(); Photos.open(); } }, 'Open the camera'))]; }, { cls: 'wide' });
}
function look(i, draw) { const q = album()[i]; if (!q) return; card(`Day ${q.d}`, close => [el('img.shot', { src: q.u, alt: 'The picture' }), el('div.row.foot', el('button.go', { onclick: () => save(q.u) }, 'Save it as a file'), el('button.go.quiet', { onclick: () => ask('Throw it away?', 'This picture will be gone for good.', 'Throw it away', () => { const l = album(); l.splice(i, 1); keep(l); close(); draw(); }, 'Keep it') }, 'Throw it away'))], { cls: 'wide' }); }
