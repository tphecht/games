// What lies over the picture while you walk: hearts, coins, the goal, the clock, and what you can do right here.
import { el, pic, btn, $ } from './ui.js';
import { LEVELS, NIGHT } from './house.js';
import { howTo } from './goals.js';
import { LABELS } from './pad.js';
import * as Sound from './sound.js';
const clock = h => { const a = h | 0, m = (h - a) * 6 | 0, b = a % 12 || 12; return `${b}:${m}0 ${a < 12 ? 'am' : 'pm'}`; };
export class Hud {
  constructor(g) {
    this.g = g; const h = $('hud'); this.lv = el('button.level', { onclick: () => g.pages.book('goals'), 'aria-label': 'Keeper level and goals' }, pic('heart'), this.lvn = el('b', '1')); this.co = el('span.cash', pic('coin'), this.con = el('b', '0')); this.goal = el('button.goal', { onclick: () => g.guide() }); this.clock = el('div.clock'); this.offer = el('div.offer'); this.where = el('div.where'); this.dot = el('div.aim'); this.stick = el('div.stick', el('i')); this.stick.hidden = true;
    h.replaceChildren(el('div.me', this.lv, this.co), this.goal, this.where, el('div.tools', this.clock, btn('build', '', () => g.pages.plan(), { title: 'Build a cage' }), btn('book', '', () => g.pages.book(), { title: 'Keeper’s book' }), btn('gear', '', () => g.pages.pause(), { title: 'Rest and settings' })), this.dot, this.offer, this.stick); this.last = {};
  }
  labels(l) { this.pad = l; this.last.offer = null; }
  set(k, v, f) { if (this.last[k] === v) return; this.last[k] = v; f(v); }
  key(n) { const o = this.offers?.[n]; if (o) { Sound.play('tap'); o.go(); } }
  step() {
    const g = this.g, H = g.H, L = H.level; this.set('lv', L, v => { this.lvn.textContent = v; }); this.set('xp', H.hearts, v => this.lv.style.setProperty('--xp', (LEVELS[L] ? (v - LEVELS[L - 1]) / (LEVELS[L] - LEVELS[L - 1]) * 100 : 100) + '%')); this.set('coins', H.coins, v => { this.con.textContent = v; this.co.classList.remove('hop'); void this.co.offsetWidth; this.co.classList.add('hop'); }); const go = H.goal(), way = go && g.hasWay(go); const how = go && howTo(go, H); this.set('goal', go ? go.id + !!way + how : '', () => { this.goal.hidden = !go; if (go) this.goal.replaceChildren(pic('star'), el('span', el('b', go.name), el('small', how)), way ? el('span.go', pic('walk')) : ''); this.goal.title = way ? 'Walk there' : ''; });
    this.set('clock', H.day + clock(H.hour), () => this.clock.replaceChildren(pic(H.hour >= 18 ? 'moon' : 'sun'), el('span', `Day ${H.day}`, el('small', H.hour >= NIGHT ? 'Late' : clock(H.hour))))); const o = this.offers = g.offers(); this.set('offer', o.map(x => x.id).join() + !!this.pad, () => this.offer.replaceChildren(...o.map((x, i) => el('button', { onclick: x.go }, pic(x.icon), el('span', x.name), el('kbd', this.pad ? LABELS[i] : ['E', 'Q', 'R'][i]))))); this.dot.classList.toggle('on', !!o.length);
  }
  room(name) { this.where.textContent = name; this.where.classList.remove('show'); void this.where.offsetWidth; this.where.classList.add('show'); }
  say(text, icon = 'snake', o = {}) { const box = $('says'); if ([...box.children].some(e => e.dataset.t === text && !e.classList.contains('bye'))) return; while (box.children.length > 3) box.firstChild.remove(); const e = el('div.say' + (o.big ? '.big' : ''), { 'data-t': text }, pic(icon), el('span', text)); box.append(e); const t = 2600 + text.length * 62; setTimeout(() => e.classList.add('bye'), t); setTimeout(() => e.remove(), t + 400); }
}
