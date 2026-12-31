// Small helpers for the screens
import { PARTS, PAINTS, PAINT_IDS, KIND_NAMES, SLOTS, describe, lines, matchLine } from './parts.js';
import { CALLINGS, CALLING_IDS, FACTIONS, FACTION_IDS, RARITY, SIDES, UNITS, membersOf } from './units.js';
import { bonds, copies, effects, factionsOf, isFull, isRanged, muster, newMini, onField, paintCount, wouldMerge } from './army.js';
import { FIELDS } from './fields.js';
import { partPic, miniPic, unitPic } from './photo.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const points = n => `${Math.floor(n) || (n % 1 ? '' : 0)}${n % 1 ? '½' : ''}`;

let timer;
export function toast(text) { const t = $('#toast'); t.textContent = text; t.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => t.classList.remove('on'), 3200); }

// A window over the game. Give it html, and a function to call for data-do buttons.
let back;
export function pop(html, act = () => {}, cls = '') {
  const p = $('#pop'); if (p.hidden) back = document.activeElement;
  p.innerHTML = `<div class="sheet ${cls}" role="dialog" aria-modal="true" tabindex="-1">${html}<button class="x" data-do="close" aria-label="Close">×</button></div>`;
  p.hidden = false; $('.sheet', p).focus({ preventScroll: true });
  p.onclick = e => { const b = e.target.closest('[data-do]'); if (e.target === p || b?.dataset.do === 'close') return unpop(); if (b) act(b.dataset.do, b); };
}
export function unpop() { const p = $('#pop'); if (p.hidden) return; p.hidden = true; p.innerHTML = ''; back?.focus?.({ preventScroll: true }); }
addEventListener('keydown', e => { if (e.key === 'Escape') unpop(); });

const GLYPH = {
  kingdom: 'M3 15h14l1-9-4.500 3.500L10 4 6.500 9.500 2 6z', dwarves: 'M3 4h11l3 3v3H11v8H8v-8H3z', elves: 'M10 2c5 4 6 9 0 16-6-7-5-12 0-16zM9.400 7v7h1.200V7z',
  wild: 'M10 10c3 0 5 2.500 4.500 5S11.500 17 10 17s-4 .500-4.500-2S7 10 10 10zM4 8a1.800 2.300 0 1 0 .1 0zM16 8a1.800 2.300 0 1 0 .1 0zM7.500 3a1.800 2.500 0 1 0 .1 0zM12.500 3a1.800 2.500 0 1 0 .1 0z',
  drakes: 'M10 2c1 4 6 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 .500 1.500 1 2 2 2 0-3-1-5 1-9z', orcs: 'M3 13c-1-4 0-7 1-9 1 3 2 5 4 6h4c2-1 3-3 4-6 1 2 2 5 1 9-1 3-4 4-7 4s-6-1-7-4z',
  undead: 'M10 2c5 0 7 3 7 6.500 0 2-1 3.500-2.500 4.500v4h-9v-4C4 12 3 10.500 3 8.500 3 5 5 2 10 2zM7 7.500a1.700 1.700 0 1 0 .1 0zM13 7.500a1.700 1.700 0 1 0 .1 0z', fiends: 'M3 2c0 4 2 5 4 5.500a6 6 0 0 1 6 0C15 7 17 6 17 2c3 5 1 8-1 10 0 4-3 6-6 6s-6-2-6-6C2 10 0 7 3 2z',
  guardian: 'M10 2.500l6.500 2.300v4.700c0 3.700-2.800 6.500-6.500 8-3.700-1.500-6.500-4.300-6.500-8V4.800z', warrior: 'M17.500 2l-1 4.200-7.300 7.300-2.200-2.200L14.300 3zM4.800 11.300l4.200 4.200-1.500 1.500-1.200-1.200-2.300 2.300-1.700-1.700 2.300-2.300-1.300-1.300z',
  shadow: 'M12.500 2a8 8 0 1 0 5 11.500A6.800 6.800 0 0 1 12.500 2z', shooter: 'M18 2l-1.200 6.500-1.900-1.900-7.600 7.600.500 2.400-1.900 1.600-1.200-2.700L2 14.300l1.600-1.900 2.400.500 7.600-7.600-1.900-1.900z',
  hero: 'M10 1.500l2.500 5.600 6.100.700-4.500 4.100 1.200 6L10 14.900 4.700 17.900l1.200-6L1.400 7.800l6.100-.700z',
  mage: 'M10 1l2.300 6.700L19 10l-6.700 2.300L10 19l-2.300-6.700L1 10l6.700-2.300z', beast: 'M4.500 3c2.800 4 2.800 9.500.600 14-1.300-4.500-1.800-9.500-.600-14zM9.800 2c2.800 4.500 2.800 11 .400 16-1.500-5-1.800-11-.400-16zM15 3c2.800 4 2.800 9.500.200 14-1.200-4.500-1.400-9.500-.200-14z',
};
// Factions and callings work alike: a name, a color, and bonuses for enough different characters
export const kinOf = f => FACTIONS[f] || CALLINGS[f];
export const badge = f => `<svg class="badge ${CALLINGS[f] ? 'round' : ''}" viewBox="0 0 20 20" style="--f:${kinOf(f).hex}" aria-hidden="true"><path fill-rule="evenodd" d="${GLYPH[f]}"/></svg>`;
export const stars = lv => lv > 1 ? `<b class="lv l${lv}" aria-label="Level ${lv}">${'★'.repeat(lv)}</b>` : '';
// The band under a miniature: one color for every faction it counts for
export const band = m => { const c = factionsOf(m).map(f => FACTIONS[f].hex); return `<i class="tag" style="background:${c.length > 1 ? `linear-gradient(90deg,${c[0]} 50%,${c[1]} 50%)` : c[0]}"></i>`; };
export const dot = paint => `<i class="dot ${paint}"></i>`;
export const coin = n => `<span class="coin">${n}</span>`;

export const STATS = {
  hp: '<svg viewBox="0 0 20 20"><path d="M10 17.500 3 10.600A4.400 4.400 0 0 1 10 5.300 4.400 4.400 0 0 1 17 10.600z"/></svg>',
  armor: '<svg viewBox="0 0 20 20"><path d="M10 2l7 2.500v5c0 4-3 7-7 8.500-4-1.500-7-4.500-7-8.500v-5z"/></svg>',
  dps: '<svg viewBox="0 0 20 20"><path d="M17 2l-1 4-7.500 7.500-2-2L14 4zM5 11.500 8.500 15l-1.500 1.500-1.300-1.300L3.500 17.500 2.500 16.500l2.300-2.200L3.500 13z"/></svg>',
  range: '<svg viewBox="0 0 20 20"><path style="fill:none;stroke:var(--soft);stroke-width:2.2;stroke-linecap:round" d="M4.500 2.500C11 1.800 18.200 9 17.500 15.500"/><path style="fill:none;stroke:var(--soft);stroke-width:1.100" d="M4.500 2.500 5.500 14.500 17.500 15.500"/><path style="fill:none;stroke:var(--soft);stroke-width:1.700;stroke-linecap:round" d="M2.500 17.500 15.500 4.500"/><path d="M19 1 17.700 6.900 13.100 2.300z"/></svg>',
};
// The numbers of one miniature, as it would enter the fight
export function numbers(army, m, place = 'plain') {
  const field = m.cell === null ? [{ ...m, cell: 0 }] : onField(army), u = muster(field, place).find(x => x.u === m.u), fx = u.fx;
  return { hp: u.hp, armor: u.armor, shield: u.shield, dps: u.power * (100 + u.dmg + (u.range > 2 ? fx.shot || 0 : 0)) / 100 * 10 / u.cd * (100 + (fx.haste || 0)) / 100, range: u.range, full: isFull(m) };
}
export const nums = n => `<p class="nums"><span title="Health">${STATS.hp}${n.hp}</span><span title="Damage a second">${STATS.dps}${n.dps.toFixed(0)}</span>${n.armor ? `<span title="Armor">${STATS.armor}${n.armor}</span>` : ''}${n.shield ? `<span class="sh" title="Shield">${STATS.armor}${n.shield}</span>` : ''}${n.range > 1 ? `<span title="Range">${STATS.range}${n.range}</span>` : ''}</p>`;
const bare = (id, lv = 1) => ({ ...newMini(id, 1, lv), cell: null });
const SHORT = { heal: 'Healing', boom: 'Burst', burn: 'Burn', scorch: 'Burn around it', thorns: 'Hurts attackers', poison: 'Poison', shield: 'Shield', regen: 'Healing a second', cheer: 'Neighbors’ damage', cast: 'Spell', spawn: 'Raises' };
export const grows = id => { const a = effects(bare(id, 1), []), b = effects(bare(id, 2), []); return Object.keys(a).some(k => a[k] !== b[k]); };
export const levelOf = (id, lv) => numbers([], bare(id, lv));
const strong = (id, lv) => { const n = numbers([], bare(id, lv)); return `${n.hp} health, ${n.dps.toFixed(0)} damage`; };
// What each level of a character is worth, side by side
export function levels(id, lv = 1) {
  const row = l => { const n = numbers([], bare(id, l)); return [n.hp, n.dps.toFixed(0), n.armor, ...grown.map(k => fx(l)[k])]; }, fx = l => effects(bare(id, l), []), at = [1, 2, 3].map(fx);
  const grown = Object.keys(at[0]).filter(k => at[0][k] !== at[2][k]), all = [1, 2, 3].map(row), heads = ['Health', 'Damage', 'Armor', ...grown.map(k => SHORT[k] || 'Ability')];
  return `<table class="levels"><tr><th>Level</th>${[1, 2, 3].map(l => `<th class="${l === lv ? 'now' : ''}">${l}</th>`).join('')}</tr>${heads.map((h, i) => `<tr><td>${h}</td>${all.map((r, l) => `<td class="${l + 1 === lv ? 'now' : ''}">${r[i]}</td>`).join('')}</tr>`).join('')}</table><p class="quiet">Three copies make level 2, and two of level 2 make level 3.</p>`;
}
export const fxOf = (army, m, place) => effects(m, m.cell === null ? [{ ...m, cell: 0 }] : onField(army), place);

// Why a character might be a good pick for this player: a copy to merge, a bonus to reach
export function hints(army, id) {
  const out = [], n1 = army.filter(m => m.id === id && m.lv === 1).length, lv2 = army.some(m => m.id === id && m.lv === 2), up = wouldMerge(army, id);
  if (up) out.push([1, `Makes level ${up}: ${strong(id, up)}`]); else if (n1) out.push([0, `You have ${n1}. ${n1 === 2 ? 'One' : 'Two'} more for level ${lv2 ? 3 : 2}`]); else if (lv2) out.push([0, 'Three more for level 3']);
  if (!copies(army, id)) {
    const more = []; // on the way to a bonus, in one line
    for (const [k, K] of [['faction', FACTIONS], ['calling', CALLINGS]]) {
      const f = UNITS[id][k], F = K[f], n = new Set(army.filter(m => UNITS[m.id][k] === f).map(m => m.id)).size + 1, next = F.at.find(a => a >= n);
      if (n === next) out.push([1, `${F.name} ${n}`, F.words[F.at.indexOf(n)].replace(new RegExp(`^${F.name}s? `), '').replace(/^get /, '')]); else if (next) more.push(`${F.name} ${n} of ${next}`);
    }
    if (more.length) out.push([0, more.join(', ')]);
  }
  return out;
}
// clip: a button to put under the picture
export function unitCard(id, army, clip = '', lv = 1) {
  const u = UNITS[id], m = bare(id, lv), why = army ? hints(army, id) : [];
  return `<div class="pic"><img src="${unitPic(id, lv)}" alt="" draggable="false">${clip}</div><div class="txt"><h3>${u.name} ${lv > 1 ? stars(lv) : ''}</h3><p class="kind"><span>${badge(u.faction)}${FACTIONS[u.faction].name}</span> <span>${badge(u.calling)}${CALLINGS[u.calling].name}</span> ${u.rarity > 3 ? '' : `<em class="r${u.rarity}">${RARITY[u.rarity]}</em>`}</p>${nums(numbers([], m))}
    <ul>${describe(effects(m, []), id).map(l => `<li>${l}</li>`).join('')}</ul></div>${why.length ? `<div class="hints">${why.map(([big, t, more]) => `<p class="why ${big ? 'big' : ''}">${t}${more ? `<span>: ${more}</span>` : ''}</p>`).join('')}</div>` : ''}`;
}
// paints: the paints you use, to show which extras would work for you
export function partText(id, paints = []) {
  const p = PARTS[id], m = matchLine(p);
  return `<ul>${lines(p).map(l => `<li>${l}</li>`).join('')}</ul>${m ? `<p class="match ${m.paint} ${paints.includes(m.paint) ? 'have' : ''}">${dot(m.paint)}<span>In ${PAINTS[m.paint].short}: ${m.text}</span></p>` : ''}`;
}
export const kindOf = p => p.kind === 'weapon' ? (p.use === 'ranged' ? 'Weapon for ranged fighters' : 'Weapon for close fighters') : p.need ? `${KIND_NAMES[p.kind]} for spell casters` : KIND_NAMES[p.kind];
export const partCard = (id, paints) => `<div class="pic"><img src="${partPic(id)}" alt="" draggable="false"></div><div class="txt"><h3>${PARTS[id].name}</h3><p class="kind">${kindOf(PARTS[id])}</p>${partText(id, paints)}</div>`;

// What an army adds up to. all: also list the factions it has none of
export function bonuses(army, factions = [], onlyOn = false) {
  const field = onField(army), b = bonds(field), S = SIDES[b.side];
  const row = (cls, head, at, n, words) => `<div class="coat ${cls}"><h4>${head}<span class="pips">${n} <small>of ${at.find(a => a > n) || at.at(-1)}</small></span></h4><ul>${at.map((need, k) => { const on = n >= need, best = on && !(n >= at[k + 1]); return `<li class="${best ? 'yes' : ''}">${need}: ${words[k]}</li>`; }).filter((_, k) => !onlyOn || n >= at[k] && !(n >= at[k + 1])).join('')}</ul></div>`;
  const list = [...new Set([...factions, ...Object.keys(b.factions)])].filter(f => b.factions[f]).sort((x, y) => b.factions[y].n - b.factions[x].n);
  return list.map(f => onlyOn && !b.factions[f].tier ? '' : row('', badge(f) + FACTIONS[f].name, FACTIONS[f].at, b.factions[f].n, FACTIONS[f].words)).join('')
    + CALLING_IDS.filter(c => b.callings[c] && (!onlyOn || b.callings[c].tier)).sort((x, y) => b.callings[y].n - b.callings[x].n).map(c => row('', badge(c) + CALLINGS[c].name, CALLINGS[c].at, b.callings[c].n, CALLINGS[c].words)).join('')
    + (field.length && (!onlyOn || b.tier) ? row('', `${S.name} army`, S.at, b.n, S.words) : '')
    + PAINT_IDS.map(p => [p, paintCount(field, p)]).filter(x => x[1] && (!onlyOn || x[1] > 1)).map(([p, n]) => { const at = [1, 2, 4], w = PAINTS[p].words; return `<div class="coat"><h4>${dot(p)}${PAINTS[p].short}<span class="pips">${n} <small>of ${n < 2 ? 2 : 4}</small></span></h4><ul>${at.map((need, k) => onlyOn && n < need ? '' : `<li class="${n >= need ? 'yes' : ''}">${need}: ${w[k]}</li>`).join('')}</ul></div>`; }).join('');
}
export const partsOn = m => SLOTS.filter(k => m[k] && k !== 'paint').map(k => PARTS[m[k]].name);
export function armyRow(army, cls = '') {
  if (!army.length) return '<p class="quiet">Nothing on the table yet. You will see their miniatures at the first battle.</p>';
  return `<div class="band ${cls}">${[...army].sort((a, b) => a.cell - b.cell).map(m => { const n = numbers(army, m); return `<figure><img src="${miniPic(m)}" alt=""><figcaption><b>${UNITS[m.id].name} ${stars(m.lv)}</b><span>${partsOn(m).join(', ') || 'No parts'}</span><span>${m.paint ? dot(m.paint) + PAINTS[m.paint].short : 'Unpainted'}, ${n.hp} health</span></figcaption></figure>`; }).join('')}</div>`;
}
export function showFaction(f, army = []) {
  const F = kinOf(f), own = new Set(army.map(m => m.id));
  pop(`<h2>${badge(f)} ${F.name}</h2><p>${F.blurb}. ${!F.side ? 'A calling: it runs across all factions.' : F.side === 'neutral' ? 'Neutral: counts toward a good or an evil army, whichever is bigger.' : `${SIDES[F.side].name}.`}</p><ul class="steps">${F.words.map((w, i) => `<li><b>${F.at[i]}</b> ${w}</li>`).join('')}</ul><p class="quiet">Only different ${F.name} characters on the battlefield count, not copies.</p>
    <div class="list">${membersOf(f).map(u => `<div class="cell ${own.has(u.id) ? 'own' : ''}">${unitCard(u.id)}${own.has(u.id) ? `<p class="why big">You have ${copies(army, u.id)}</p>` : ''}</div>`).join('')}</div>`, () => {}, 'wide');
}
export const factionLine = list => FACTION_IDS.filter(f => list.includes(f)).map(f => `<button class="plain fac" data-faction="${f}">${badge(f)}${FACTIONS[f].name}</button>`).join('');
export const ranged = isRanged;
// Special battlefields: what is fought where
export function fieldNote(S) {
  const now = S.fields[S.round - 1], next = S.fields.findIndex((f, i) => i >= S.round && f !== 'plain');
  return `<p class="place">${now !== 'plain' ? `<b>${FIELDS[now].name}.</b> ${FIELDS[now].words}` : next > 0 ? `Battlefield in round ${next + 1}: <b>${FIELDS[S.fields[next]].name}</b>` : ''} <button class="plain" data-fields>Battlefields</button></p>`;
}
export function showFields(S) { pop(`<h2>Battlefields</h2><ol class="fields">${S.fields.map((f, i) => `<li class="${i + 1 === S.round ? 'now' : ''}"><h3>Round ${i + 1}: ${FIELDS[f].name}</h3><p>${FIELDS[f].words}</p></li>`).join('')}</ol>`); }
