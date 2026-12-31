// Looking at one miniature from all sides: drag to turn it, pinch or scroll to come closer.
import { stage } from './photo.js';
import { UNITS, FACTIONS, CALLINGS, RARITY } from './units.js';
import { PARTS, SLOTS } from './parts.js';
import { factionsOf } from './army.js';
import { badge, stars } from './ui.js';

const hold = (n, a, b) => Math.max(a, Math.min(b, n));
// Turns fingers and mouse into view.turn, view.tip and view.zoom. tap(e) is a press that went nowhere.
export function spin(el, view, tap = () => {}) {
  const down = new Map(); let gone = 0;
  el.style.touchAction = 'none';
  el.addEventListener('pointerdown', e => { if (e.button) return; if (!down.size) gone = 0; down.set(e.pointerId, [e.clientX, e.clientY]); });
  const move = e => {
    const was = down.get(e.pointerId); if (!was) return;
    const dx = e.clientX - was[0], dy = e.clientY - was[1], gap = () => { const [a, b] = [...down.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
    const before = down.size === 2 && gap(); down.set(e.pointerId, [e.clientX, e.clientY]); gone += Math.hypot(dx, dy);
    if (before) view.zoom = hold(view.zoom * gap() / before, .7, 2.6); else if (gone > 6) { view.turn -= dx * .011; view.tip = hold(view.tip + dy * .007, -.05, 1.2); view.held = true; }
  };
  const up = e => { if (down.delete(e.pointerId) && !down.size && gone <= 6 && e.type === 'pointerup') tap(e); };
  addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  const wheel = e => { e.preventDefault(); view.zoom = hold(view.zoom * Math.exp(-e.deltaY * .0012), .7, 2.6); }; el.addEventListener('wheel', wheel, { passive: false });
  return () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
}
export function caption(m) {
  const u = UNITS[m.id], on = SLOTS.filter(k => m[k]).map(k => PARTS[m[k]].name);
  return `<h3>${u.name} ${stars(m.lv)}</h3><p class="kind">${factionsOf(m).map(f => `<span>${badge(f)}${FACTIONS[f].name}</span>`).join(' ')} <span>${badge(u.calling)}${CALLINGS[u.calling].name}</span> ${u.rarity > 3 ? '' : `<em class="r${u.rarity}">${RARITY[u.rarity]}</em>`}</p>${on.length ? `<p>${on.join(', ')}</p>` : ''}`;
}
// Over everything else, on a table of its own
export function closeup(m) {
  document.querySelector('.closeup')?.remove();
  const box = document.createElement('div'), back = document.activeElement; box.className = 'closeup'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', UNITS[m.id].name);
  box.innerHTML = `<canvas></canvas><div class="cap">${caption(m)}</div><button class="x" aria-label="Close">×</button>`;
  document.body.append(box);
  const canvas = box.querySelector('canvas'), view = { turn: .42, tip: .2, zoom: 1, held: matchMedia('(prefers-reduced-motion: reduce)').matches }, show = stage(m, canvas);
  const end = () => { if (!alive) return; alive = false; off(); show.end(); box.remove(); removeEventListener('leave', end); removeEventListener('keydown', key, true); back?.focus?.({ preventScroll: true }); };
  const key = e => { if (e.key === 'Escape') { e.stopPropagation(); end(); } };
  let alive = true, last = performance.now(); const off = spin(canvas, view);
  const loop = now => { if (!alive) return; if (!box.isConnected) return end(); if (!view.held) view.turn += (now - last) / 1000 * .5; last = now; show.draw(view); requestAnimationFrame(loop); };
  requestAnimationFrame(loop); addEventListener('leave', end); addEventListener('keydown', key, true);
  const x = box.querySelector('.x'); x.onclick = end; x.focus();
}
