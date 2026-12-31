// Playing with a controller, or with the sticks and buttons of a handheld. Button numbers are those every browser uses for an Xbox layout.
import { Cards, $ } from './ui.js';
import * as Sound from './sound.js';
const { abs, hypot, max, min, exp, sign } = Math, A = 0, B = 1, X = 2, Y = 3, LB = 4, RB = 5, LT = 6, RT = 7, VIEW = 8, MENU = 9, L3 = 10, R3 = 11, UP = 12, DOWN = 13, LEFT = 14, RIGHT = 15;
// What is written on the buttons while a controller is in use
export const LABELS = ['A', 'X', 'Y'];
const dead = (x, y) => { const d = hypot(x, y), k = d < .16 ? 0 : min(1, (d - .16) / .76) / d; return [x * k, y * k]; };

export class Pad {
  constructor(game) { this.g = game; this.on = false; this.was = []; this.move = null; this.repeat = 0; this.spot = -1; }
  // The controller that was touched last; there may be more than one
  find() { let best = null; for (const p of navigator.getGamepads?.() || []) if (p?.connected && p.buttons.length >= 10 && p.axes.length >= 4) { const busy = p.buttons.some(b => b.pressed || b.value > .3) || p.axes.slice(0, 4).some(a => abs(a) > .35); if (busy) return this.last = p.index, p; if (!best || p.index === this.last) best = p; } return best; }
  use(v) { if (this.on === v) return; this.on = v; document.body.classList.toggle('padded', v); if (!v) { this.move = null; this.fast = false; this.unmark(); } this.g.hud.labels(v ? LABELS : null); }
  buzz(strong, ms) { const p = this.on && this.g.save.options.buzz !== false && this.find(); p?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: strong * .7 })?.catch?.(() => {}); }
  // Called every frame, before anything moves
  step(dt) {
    const p = this.find(); if (!p) { if (this.on) this.use(false); return; } const now = Array.from({ length: 17 }, (_, i) => { const b = p.buttons[i]; return !!b && (b.pressed || b.value > .35); }), hit = i => now[i] && !this.was[i], [lx, ly] = dead(p.axes[0], p.axes[1]), [rx, ry] = dead(p.axes[2], p.axes[3]); if (!this.on && (now.some(Boolean) || lx || ly || rx || ry)) this.use(true); if (!this.on) { this.was = now; return; } if (now.some((b, i) => b && !this.was[i])) this.g.wake();
    const g = this.g; if (g.mode === 'play' && !Cards.open && !g.isDark) this.play(dt, now, hit, lx, ly, rx, ry); else { this.move = null; this.fast = false; if (!g.isDark || Cards.open) this.menu(dt, now, hit, lx, ly, rx, ry); } this.was = now;
  }
  play(dt, now, hit, lx, ly, rx, ry) {
    const g = this.g; this.unmark(); this.move = hypot(lx, ly) ? { x: lx, y: ly } : null; this.fast = now[LT] || now[RT] || now[L3]; if (rx || ry) g.turn(-rx * abs(rx) ** .6 * 2.5 * dt, ry * abs(ry) ** .6 * 1.5 * dt);
    if (hit(A)) g.hud.key(0); if (hit(X)) g.hud.key(1); if (hit(Y)) g.hud.key(2); if (hit(UP)) g.guide(); if (hit(LB)) g.snap(1); if (hit(RB)) g.snap(-1); if (hit(LEFT)) g.snap(1); if (hit(RIGHT)) g.snap(-1); if (hit(DOWN)) g.snap(2); if (hit(VIEW)) g.pages.book(); if (hit(MENU)) g.pages.pause(); if (hit(R3)) g.pages.plan();
  }
  // ---------- Menus: a frame moves from button to button ----------
  root() { return Cards.open ? Cards.top().box : $('menu').hidden ? null : $('menu'); }
  list(root) { return [...root.querySelectorAll('button, a')].filter(e => !e.disabled && e.offsetParent !== null); }
  mark(e) { if (this.at === e) return; this.at?.classList.remove('here'); this.at = e; if (e) { e.classList.add('here'); e.scrollIntoView({ block: e.closest('.panel') ? 'center' : 'nearest' }); } } unmark() { if (this.at) this.mark(null); }
  menu(dt, now, hit, lx, ly, rx, ry) {
    const g = this.g, root = this.root(); if (!root) return; const list = this.list(root); if (!list.length) return;
    // a page that was drawn again has new buttons: stay at the same place in the row
    const all = [...root.querySelectorAll('button, a')]; if (!this.at || !list.includes(this.at)) { const old = this.rootWas === root ? this.spot : -1, first = list.find(e => e.classList.contains('go')) || list.find(e => !e.classList.contains('x')) || list[0]; this.mark(old < 0 ? first : list.reduce((a, b) => abs(all.indexOf(b) - old) < abs(all.indexOf(a) - old) ? b : a)); } this.rootWas = root;
    const c = Cards.open && Cards.top(), care = g.care.card && c === g.care.card, piece = care && g.care.tab === 'decorate' && g.care.sel; let dx = (now[RIGHT] ? 1 : 0) - (now[LEFT] ? 1 : 0), dy = (now[DOWN] ? 1 : 0) - (now[UP] ? 1 : 0); if (!dx && !dy && hypot(lx, ly) > .5) { if (abs(lx) > abs(ly)) dx = sign(lx); else dy = sign(ly); }
    this.repeat -= dt; if (!dx && !dy) { this.repeat = 0; this.held = null; } else if (this.repeat <= 0) { this.repeat = this.held ? .13 : .34; this.held = true; this.go(list, dx, dy); } this.spot = all.indexOf(this.at);
    if (piece && (rx || ry)) { g.care.shift(rx * dt * .55, ry * dt * .9); } else if (ry) { const s = [...root.querySelectorAll('*')].find(e => e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)); if (s) s.scrollTop += ry * dt * 900; } if (piece && (hit(LT) || hit(RT))) g.care.turn(hit(RT) ? .3927 : -.3927);
    if (hit(LB) || hit(RB)) { const t = [...root.querySelectorAll('.tabs button:not(.x)')], i = t.findIndex(e => e.classList.contains('on')), n = t[(i + (hit(RB) ? 1 : -1) + t.length) % t.length]; if (n) { n.click(); this.mark(null); const e = root.querySelector('.tabs .on'); if (e) this.mark(e); } return; }
    if (hit(A)) { this.at?.click(); return; } if (hit(B)) { if (c) { if (piece) g.care.pickBit(null); else if (!c.o.fixed) c.close(); } return; } if (c && !c.o.fixed && (hit(MENU) || hit(VIEW))) c.close();
  }
  go(list, dx, dy) { // the nearest button in that direction, a sideways step costs more
    const r = this.at.getBoundingClientRect(), cx = r.x + r.width / 2, cy = r.y + r.height / 2; let best = null, val = 1e9; const roll = dy && this.at.closest('.body, .leaf'); for (const e of list) { if (e === this.at) continue; const q = e.getBoundingClientRect(), gapX = max(0, q.x - r.right, r.x - q.right), gapY = max(0, q.y - r.bottom, r.y - q.bottom), ex = q.x + q.width / 2 - cx, ey = q.y + q.height / 2 - cy; if (dx ? ex * dx < 4 || gapY > 0 && gapX < 1 : ey * dy < 4 || gapY < 1 && abs(ey) < r.height * .6) continue; const v = dx ? gapX + abs(ex) * .2 + gapY * 4 + abs(ey) * .5 : gapY + abs(ey) * .2 + gapX * 2 + abs(ex) * .15 + (roll && !roll.contains(e) ? 4000 : 0); if (v < val) { val = v; best = e; } }
    if (dy > 0 && roll && (!best || !roll.contains(best))) best = list.find(e => e.closest('.foot') && e.classList.contains('go')) || list.find(e => e.closest('.foot')) || best; // the buttons below a rolling page lie over it
    if (best) { this.mark(best); Sound.play('tap', null, .4); }
  }
}
