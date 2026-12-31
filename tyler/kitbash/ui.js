// Small helpers for the screens
import { PARTS, PAINTS, KIND_NAMES, lines, matchLine } from './parts.js';
import { effects, muster, isFull } from './build.js';
import { FIELDS } from './fields.js';
import { partPic, miniPic } from './photo.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const points = n => `${Math.floor(n) || (n % 1 ? '' : 0)}${n % 1 ? '½' : ''}`;

let timer;
export function toast(text) { const t = $('#toast'); t.textContent = text; t.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => t.classList.remove('on'), 3200); }

// A window over the game. Give it html, and a function to call for data-do buttons.
let back;
export function pop(html, act = () => {}, cls = '') {
  const p = $('#pop'); back = document.activeElement;
  p.innerHTML = `<div class="sheet ${cls}" role="dialog" aria-modal="true" tabindex="-1">${html}<button class="x" data-do="close" aria-label="Close">×</button></div>`;
  p.hidden = false; $('.sheet', p).focus({ preventScroll: true });
  p.onclick = e => { const b = e.target.closest('[data-do]'); if (e.target === p || b?.dataset.do === 'close') return unpop(); if (b) act(b.dataset.do, b); };
}
export function unpop() { const p = $('#pop'); if (p.hidden) return; p.hidden = true; p.innerHTML = ''; back?.focus?.({ preventScroll: true }); }
addEventListener('keydown', e => { if (e.key === 'Escape') unpop(); });

export const dot = paint => `<i class="dot ${paint}"></i>`;
// have: the parts you own, to show which extras would work for you
export function partText(id, have = []) {
  const p = PARTS[id], m = matchLine(p);
  return `<ul>${lines(p).map(l => `<li>${l}</li>`).join('')}</ul>${m ? `<p class="match ${m.paint} ${have.includes(m.paint) ? 'have' : ''}">${dot(m.paint)}<span>In ${PAINTS[m.paint].short}: ${m.text}</span></p>` : ''}`;
}
export const partCard = (id, have) => `<div class="pic"><img src="${partPic(id)}" alt="" draggable="false"></div><div class="txt"><h3>${PARTS[id].name}</h3><p class="kind">${KIND_NAMES[PARTS[id].kind]}</p>${partText(id, have)}</div>`;

export function numbers(band, i, field) {
  const u = muster(band, field)[i], fx = effects(band[i], band, field);
  const dps = u.arms.reduce((n, a) => n + a.dmg * (100 + u.dmg + (a.range > 2 ? fx.shot || 0 : 0)) / 100 * 10 / a.cd * (100 + (fx.haste || 0)) / 100, 0);
  return { hp: u.hp, armor: u.armor, shield: u.shield, dps, range: Math.max(...u.arms.map(a => a.range)), full: isFull(band[i]) };
}
export function miniLabel(m) { const w = m.hands.map(h => PARTS[h].name).join(' and '); return PARTS[m.body].name + (w ? ` with ${w}` : ''); }
export function bandRow(band, cls = '') {
  if (!band.length) return '<p class="quiet">Nothing on the table yet. You will see their miniatures at the first battle.</p>';
  return `<div class="band ${cls}">${band.map((m, i) => { const n = numbers(band, i); return `<figure><img src="${miniPic(m)}" alt=""><figcaption><b>${PARTS[m.body].name}</b><span>${[...m.hands, m.head, m.back, m.base].filter(Boolean).map(id => PARTS[id].name).join(', ') || 'Nothing added'}</span><span>${m.paint ? dot(m.paint) + PAINTS[m.paint].short : 'Unpainted'}, ${n.hp} health</span></figcaption></figure>`; }).join('')}</div>`;
}
// What this round's battlefield does, and what comes after it
export const fieldNote = (S, all) => `<p class="place">${all && S.fields[S.round - 1] === 'plain' ? '' : `<b>${FIELDS[S.fields[S.round - 1]].name}.</b> ${FIELDS[S.fields[S.round - 1]].words}`}${all && S.round < 3 ? ` <button class="plain" data-fields>${S.round === 1 ? 'Battlefields to come' : 'All battlefields'}</button>` : ''}</p>`;
export const STATS = {
  hp: '<svg viewBox="0 0 20 20"><path d="M10 17.5 3 10.6A4.4 4.4 0 0 1 10 5.300 4.400 4.400 0 0 1 17 10.600z"/></svg>',
  armor: '<svg viewBox="0 0 20 20"><path d="M10 2l7 2.500v5c0 4-3 7-7 8.500-4-1.500-7-4.500-7-8.500v-5z"/></svg>',
  dps: '<svg viewBox="0 0 20 20"><path d="M17 2l-1 4-7.500 7.500-2-2L14 4zM5 11.500 8.500 15l-1.500 1.500-1.300-1.300L3.500 17.500 2.500 16.500l2.300-2.200L3.500 13z"/></svg>',
  range: '<svg viewBox="0 0 20 20"><path d="M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm0 2.500a5.500 5.500 0 1 1 0 11 5.500 5.500 0 0 1 0-11zm0 3.300a2.200 2.200 0 1 0 0 4.400 2.200 2.200 0 0 0 0-4.400z"/></svg>',
};
export function showFields(S) { pop(`<h2>Battlefields</h2><ol class="fields">${S.fields.map((f, i) => `<li class="${i + 1 === S.round ? 'now' : ''}"><h3>Round ${i + 1}: ${FIELDS[f].name}</h3><p>${FIELDS[f].words}</p></li>`).join('')}</ol>`); }
