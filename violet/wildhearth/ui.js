// Small helpers for everything on top of the house: buttons, cards, messages.
import { icon } from './icons.js';
import * as Sound from './sound.js';

export const $ = id => document.getElementById(id);
// el('button.go', { onclick }, 'Play', …) makes an element. Text is always plain text; { html } is for our own icons.
export function el(tag, o = {}, ...kids) {
  const [name, ...cls] = tag.split('.'), e = document.createElement(name || 'div'); if (cls.length) e.className = cls.join(' ');
  if (o === null || typeof o !== 'object' || o instanceof Node || Array.isArray(o)) { kids.unshift(o); o = {}; }
  for (const [k, v] of Object.entries(o)) { if (v === undefined || v === null || v === false) continue; if (k === 'html') e.innerHTML = v; else if (k === 'say') e.dataset.say = v === true ? '' : v; else if (k.startsWith('on')) e[k] = k === 'onclick' ? ev => { Sound.play('tap'); v(ev); } : v; else if (k === 'style') e.style.cssText = v; else e.setAttribute(k, v === true ? '' : v); }
  if (name === 'button' && !e.type) e.type = 'button';
  for (const k of kids.flat(9)) if (k !== null && k !== undefined && k !== false) e.append(k); return e;
}
// The narrator's button says what it does
export const voiceBtn = hidden => el('button.narrator', { hidden, html: `<span class="talk">${icon('voice')}<b>Listen</b></span><span class="hush">${icon('hush')}<b>Stop</b></span>` });
// A name: pick one with the arrows or the dice, or type your own. get and set read and change it, used are the names taken.
export function namer(get, set, list, used = [], label = 'Name') {
  const box = el('input', { type: 'text', maxlength: 16, 'aria-label': label, value: get(), autocomplete: 'off', autocapitalize: 'words', spellcheck: 'false', enterkeyhint: 'done' }), free = () => list.filter(n => n !== get() && !used.includes(n));
  const put = n => { set(n); box.value = n; for (const e of document.querySelectorAll('[data-nm]')) e.textContent = e.dataset.nm + n; }, step = d => () => { const l = list.filter(n => n === get() || !used.includes(n)), i = l.indexOf(get()); put(i < 0 ? l[d > 0 ? 0 : l.length - 1] : l[(i + d + l.length) % l.length]); };
  box.oninput = () => { const n = box.value.replace(/\s+/g, ' ').trim(); if (n) { set(n); for (const e of document.querySelectorAll('[data-nm]')) e.textContent = e.dataset.nm + n; } }; box.onblur = () => { box.value = get(); }; box.onfocus = () => box.select(); box.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter' || e.key === 'Escape') box.blur(); };
  return el('div.namer', btn('left', '', step(-1), { title: 'Name before' }), el('label', box, pic('pencil')), btn('right', '', step(1), { title: 'Next name' }), btn('dice', '', () => { const l = free(); put(l[Math.floor(Math.random() * l.length)]); }, { title: 'Any name' }));
}
export const pic = (name, cls = '') => { const s = document.createElement('span'); s.className = 'ic ' + cls; s.innerHTML = icon(name); return s; };
export const btn = (name, text, onclick, o = {}) => el('button.btn2' + (o.cls ? '.' + o.cls : ''), { onclick, disabled: o.off, title: o.title, 'aria-label': text ? undefined : o.title, 'aria-pressed': o.on === undefined ? undefined : String(!!o.on) }, name && pic(name), text && el('span', text));
export const bar = (v, cls = '') => { const n = Math.max(0, Math.min(100, v)), e = el('span.meter' + (cls ? '.' + cls : ''), el('i', { style: `width:${n}%;background:${tone(n)}` })); e.setAttribute('role', 'img'); e.setAttribute('aria-label', `${Math.round(n)} of 100`); return e; };
export const tone = n => n < 20 ? '#c8402a' : n < 45 ? '#dc8f34' : n < 70 ? '#c9b040' : '#74a04a';

// ---------- Cards on top of the game ----------
const stack = [];
export const Cards = { onchange() {}, get open() { return stack.length; }, top: () => stack[stack.length - 1] };
// make(close) gives what is on the card. Without a title there is no closing cross.
export function card(title, make, o = {}) {
  const over = $('over'), before = document.activeElement, c = { o, close: r => { const i = stack.indexOf(c); if (i < 0) return; stack.splice(i, 1); c.box.remove(); window.Reader?.stop(); show(); before?.isConnected && before.focus?.({ preventScroll: true }); Cards.onchange(); o.onclose?.(r); } };
  const body = el('div.body'); c.body = body; c.draw = () => { const at = body.scrollTop; body.replaceChildren(...[make(c.close, c.draw)].flat(9).filter(Boolean)); body.scrollTop = at; if (c.box) c.box.querySelector('.narrator')?.toggleAttribute('hidden', !body.querySelector('[data-say]')); };
  c.draw(); c.box = el('section.sheet.card' + (o.cls ? '.' + o.cls : ''), { tabindex: -1, role: 'dialog', 'aria-label': title || 'Wildhearth' }, title && el('header', el('h2', { say: true }, title), voiceBtn(!body.querySelector('[data-say]')), o.fixed ? null : el('button.x', { onclick: () => c.close(), 'aria-label': 'Close', html: icon('x') })), body);
  const said = [...$('toasts').children]; $('toasts').replaceChildren(); stack.push(c); for (const t of said) if (t.again) toast(...t.again); over.append(c.box); show(); Cards.onchange(); c.box.focus({ preventScroll: true }); if (o.read) window.Reader?.read(c.box); else window.Reader?.stop(); return c;
}
function show() { const over = $('over'); over.hidden = !stack.length; stack.forEach((c, i) => { c.box.hidden = i < stack.length - 1; }); if (!stack.length) for (const t of later.splice(0)) toast(...t); }
export const ask = (title, text, yes, go, no = 'Not yet') => card(title, close => [el('p', text), el('div.row', el('button.go', { onclick: () => { close(); go(); } }, yes), el('button.go.quiet', { onclick: () => close() }, no))], { cls: 'small' });

// Good news waits until the cards are closed. What went wrong is said at once.
const later = [], URGENT = ['no', 'coin', 'blocked', 'question', 'pause', 'busy'];
export function toast(text, name, onclick) {
  if (stack.length && !URGENT.includes(name)) { if (!later.some(t => t[0] === text)) later.push([text, name, onclick]); if (later.length > 3) later.shift(); return; }
  const box = $('toasts'); if ([...box.children].some(t => t.dataset.t === text)) return; const t = el('button.toast', { onclick: () => { onclick?.(); t.remove(); } }, pic(name || 'star'), el('span', text)); t.dataset.t = text; t.again = [text, name, onclick]; box.append(t); while (box.children.length > 3) box.firstChild.remove(); setTimeout(() => t.classList.add('bye'), 5600); setTimeout(() => t.remove(), 6200);
}
export { icon };
