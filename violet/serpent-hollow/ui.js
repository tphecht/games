// Small helpers for everything on top of the house: buttons, cards, names, and the signs for true and made up.
import { icon } from './icons.js';
import * as Sound from './sound.js';
export const $ = id => document.getElementById(id);
// el('button.go', { onclick }, 'Play', …) makes an element. Text is always plain text; { html } is only for our own icons.
export function el(tag, o = {}, ...kids) {
  const [name, ...cls] = tag.split('.'), e = document.createElement(name || 'div'); if (cls.length) e.className = cls.join(' '); if (o === null || typeof o !== 'object' || o instanceof Node || Array.isArray(o)) { kids.unshift(o); o = {}; }
  for (const [k, v] of Object.entries(o)) { if (v === undefined || v === null || v === false || k === 'disabled' && !v) continue; if (k === 'html') e.innerHTML = v; else if (k.startsWith('on')) e[k] = k === 'onclick' ? ev => { Sound.wake(); Sound.play('tap'); v(ev); } : v; else if (k === 'style') e.style.cssText = v; else e.setAttribute(k, v === true ? '' : v); }
  if (name === 'button' && !o.type) e.type = 'button'; for (const k of kids.flat(9)) if (k !== null && k !== undefined && k !== false) e.append(k); return e;
}
export const pic = (name, cls = '') => el('span.ic.i-' + name + (cls ? '.' + cls : ''), { html: icon(name) });
export const btn = (name, text, onclick, o = {}) => el('button.b' + (o.cls ? '.' + o.cls : ''), { onclick, disabled: o.off, title: o.title, 'aria-label': text ? undefined : o.title, 'aria-pressed': o.on === undefined ? undefined : String(!!o.on) }, name && pic(name), text && el('span', text));
export const bar = (v, cls = '', label) => { const n = Math.max(0, Math.min(100, v)); return el('span.meter' + (cls ? '.' + cls : ''), { role: 'img', 'aria-label': `${label ? label + ': ' : ''}${Math.round(n)} of 100` }, el('i', { style: `width:${n}%` })); };
// Cards lie on top of each other; the house waits while one is open. make(close, draw) gives what is on the card
const stack = []; export const Cards = { onchange() {}, get open() { return stack.length; }, top: () => stack.at(-1), clear() { while (stack.length) { stack.pop().box.remove(); } Cards.onchange(); } };
export function card(title, make, o = {}) {
  const c = { o, close: r => { const i = stack.indexOf(c); if (i < 0) return; stack.splice(i, 1); c.box.remove(); Cards.onchange(); o.onclose?.(r); } }, body = el('div.body'); c.draw = () => { const at = body.scrollTop, f = document.activeElement?.dataset?.f; body.replaceChildren(...[make(c.close, c.draw)].flat(9).filter(Boolean)); body.scrollTop = at; if (f) body.querySelector(`[data-f="${f}"]`)?.focus({ preventScroll: true }); };
  c.draw(); c.box = el('div.layer' + (o.cls ? '.' + o.cls : ''), el('section.sheet.card', { tabindex: -1, role: 'dialog', 'aria-label': title || 'Serpent Hollow' }, title && el('header', o.icon && pic(o.icon), el('h2', title), o.fixed ? null : el('button.x', { onclick: () => c.close(), 'aria-label': 'Close', html: icon('x') })), body)); stack.push(c); $('over').append(c.box); c.box.firstChild.focus({ preventScroll: true }); Cards.onchange(); return c;
}
export const ask = (title, text, yes, go, o = {}) => card(title, close => [el('p', text), el('div.row', btn(o.icon, yes, () => { close(); go(); }, { cls: o.cls || 'go' }), btn('', o.no || 'Not now', () => close()))], { cls: 'small', icon: o.head });
// A name: walk through the list, throw the dice, or type your own
export function namer(get, set, list, taken = () => []) {
  const box = el('input', { type: 'text', maxlength: 14, 'aria-label': 'Name', value: get(), autocomplete: 'off', autocapitalize: 'words', spellcheck: 'false', enterkeyhint: 'done' }), put = n => { set(n); box.value = n; }, step = d => () => { const l = list.filter(n => n === get() || !taken().includes(n)), i = l.indexOf(get()); put(i < 0 ? l[0] : l[(i + d + l.length) % l.length]); };
  box.oninput = () => { const n = box.value.replace(/[^\p{L}\p{N} '-]/gu, '').replace(/\s+/g, ' ').trim(); if (n) set(n); }; box.onblur = () => { box.value = get(); }; box.onfocus = () => box.select(); box.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter' || e.key === 'Escape') box.blur(); };
  return el('div.namer', el('button.b.turn', { onclick: step(-1), 'aria-label': 'Name before', html: icon('left') }), box, el('button.b.turn.r', { onclick: step(1), 'aria-label': 'Next name', html: icon('left') }), el('button.b', { onclick: () => { const l = list.filter(n => n !== get() && !taken().includes(n)); put(l[Math.random() * l.length | 0]); }, 'aria-label': 'Any name', html: icon('dice') }));
}

// True things have a green leaf. Made-up things are purple, in another font, and have a star. The word is always there too, so nobody needs to see the color.
export const mark = (real, text) => el('span.mark.' + (real ? 'real' : 'myth'), pic(real ? 'leaf' : 'star'), el('span', text || (real ? 'True' : 'Made up')));
export const fact = (text, real) => el('p.fact.' + (real ? 'real' : 'myth'), el('span.sig', { title: real ? 'True' : 'Made up' }, pic(real ? 'leaf' : 'star'), el('small', real ? 'True' : 'Made up')), el('span', text));
export const coins = n => el('span.coins', pic('coin'), el('span', String(n)));
export const one = (n, a, b) => `${n} ${n === 1 ? a : b || a + 's'}`;
