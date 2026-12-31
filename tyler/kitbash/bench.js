// The workshop: spend gold on parts and paint, put them on miniatures, and decide who fights.
// Tap something and then the empty place where it goes, or drag it. Dragging onto another miniature swaps the two. The server owns gold and ownership; the arrangement is kept here
// and sent along.
import { UNITS, CALLINGS, FACTIONS, RARITY } from './units.js';
import { PARTS, KIND_NAMES, SLOTS, describe, priceOf } from './parts.js';
import { growth, BENCH, CELLS, autofield, capOf, checkArmy, copies, factionsOf, fits, onBench, onField, sellPrice, spare } from './army.js';
import { REROLL, ROUNDS } from './draft.js';
import { $, grows, badge, bonuses, coin, band, dot, esc, fieldNote, fxOf, kindOf, nums, numbers, partText, showFaction, showFields, stars, toast, pop, unpop } from './ui.js';
import { tipsOn, benchTip } from './tips.js';
import { partPic, miniPic } from './photo.js';
import { play } from './sound.js';
import { closeup } from './closeup.js';
import { practice } from './practice.js';

let tab = 'rest'; // on a phone the bench, the parts and the bonuses take turns in one place
let army = [], key = '', sel = null, info = null, S, send, root, wait, past = [], sure = false, bought = null;
const field = () => S.fields[S.round - 1], cap = () => capOf(S.round), byU = u => army.find(m => m.u === u);
const paints = () => [...new Set(S.gear.filter(id => PARTS[id].kind === 'paint'))];
const loose = () => { const n = spare(S.gear, army); return Object.keys(n).filter(id => n[id] > 0).map(id => [id, n[id]]); };

export function bench(r, state, tell) {
  root = r; S = state; send = tell;
  const k = `${S.game}.${S.round}`;
  if (key !== k) { key = k; army = structuredClone(S.army); sel = null; info = null; past = []; sure = false; bought = null; }
  else { // someone was sold, or a part is gone
    army = army.filter(m => S.army.some(o => o.u === m.u)); for (const o of S.army) if (!byU(o.u)) army.push(structuredClone(o));
    const n = spare(S.gear, army); for (const id in n) for (const m of army) if (n[id] < 0 && m[PARTS[id].kind] === id) { m[PARTS[id].kind] = null; n[id]++; }
  }
  if (sel?.u !== undefined && !byU(sel.u)) sel = null;
  if (bought && loose().some(x => x[0] === bought)) { toast(`${PARTS[bought].name} is with your parts.`); bought = null; tab = 'loose'; } // not picked up yet, so the next tap can't use or sell it by accident
  if (sel?.part && !loose().some(x => x[0] === sel.part)) sel = null;
  paint(); look();
}
const sync = () => { clearTimeout(wait); wait = setTimeout(() => { if (!S.ready) send({ do: 'army', army }); }, 500); };
function changed(sound = 'snap') { play(sound); sure = false; sync(); paint(); }
const keep = () => { past.push(structuredClone(army)); if (past.length > 40) past.shift(); };
// Things the server has to do. The arrangement goes along, so nothing gets lost on the way.
function ask(m, sound) { clearTimeout(wait); if (send({ ...m, army })) { play(sound); past = []; info = null; } }

function equip(id, u) {
  const p = PARTS[id], m = byU(u); if (!m || !loose().some(x => x[0] === id)) return;
  if (!fits(m, id)) return toast(UNITS[m.id].no.includes(p.kind) ? `${UNITS[m.id].name} runs on four legs and can’t hold a weapon.` : p.need ? `${UNITS[m.id].name} doesn’t cast spells.` : p.kind === 'weapon' ? `${UNITS[m.id].name} ${p.use === 'ranged' ? 'fights up close and can’t use that' : 'fights from afar and can’t use that'}.` : 'That doesn’t fit there.');
  keep(); m[p.kind] = id; if (!loose().some(x => x[0] === id)) sel = null; changed(p.kind === 'paint' ? 'brush' : 'snap');
}
function strip(u, kind) { keep(); byU(u)[kind] = null; changed('tap'); }
// cell: a place on the battlefield, or null for the bench
function move(u, cell, swap) {
  const m = byU(u), other = cell === null ? byU(swap) : army.find(o => o.cell === cell);
  if (other === m || (cell === null && m.cell === null)) { sel = null; return paint(); }
  if (cell !== null && m.cell === null && !other && onField(army).length >= cap()) return toast(`Only ${cap()} can fight this round. Drag it onto someone to swap.`);
  keep(); if (other) other.cell = m.cell; m.cell = cell; sel = null; changed('tap');
}
// The bench keeps the order of the list. before: whose place it takes, or nothing for the end
function reorder(u, before) {
  const m = byU(u); sel = null; if (!m || u === before) return paint();
  const idle = onBench(army).map(o => o.u), later = idle.indexOf(u) < idle.indexOf(before);
  keep(); army = army.filter(o => o !== m); m.cell = null;
  const at = before === undefined ? army.length : army.findIndex(o => o.u === before) + (later ? 1 : 0);
  army.splice(at, 0, m); changed('tap');
}
const byKind = (a, b) => UNITS[a.id].faction.localeCompare(UNITS[b.id].faction) || a.id.localeCompare(b.id) || b.lv - a.lv;
function buy(slot) {
  const id = S.shop[slot]; if (!id) return;
  if (priceOf(id) > S.gold) return toast(`That costs ${priceOf(id)} gold and you have ${S.gold}. Selling miniatures you don’t need brings some in.`);
  if (id !== 'knife') bought = id; ask({ do: 'buy', slot }, 'coins');
}
const sell = u => { sel = null; ask({ do: 'sell', u }, 'coins'); }, scrap = id => { sel = null; ask({ do: 'scrap', part: id }, 'coins'); };

// ---------- What it looks like ----------
const figure = m => `<img src="${miniPic(m)}" alt="" draggable="false">${stars(m.lv)}${band(m)}`;
function spot(m, at, extra = '') {
  const can = sel?.part ? m && fits(m, sel.part) : sel?.u !== undefined && (!m || !!drag);
  return `<button class="spot ${can ? 'can' : ''} ${m && sel?.u === m.u ? 'on' : ''} ${extra}" ${at} ${m ? `data-u="${m.u}" aria-label="${UNITS[m.id].name}${m.lv > 1 ? `, level ${m.lv}` : ''}"` : 'aria-label="Empty place"'}>${m ? figure(m) : ''}</button>`;
}
function shop() {
  const p = S.pay, why = [`Round pay ${p.wage}`, p.interest && `savings +${p.interest}`, p.comfort && `consolation +${p.comfort}`].filter(Boolean).join(', '), free = S.free > 0;
  return `<section class="shop" data-sell aria-label="Shop"><div class="till"><p class="gold">${coin(S.gold)}<span>gold</span></p><p class="quiet">${why}. ${S.round < ROUNDS ? 'Every 5 saved earn 1 more next round.' : 'The last shop, so spend it all.'}</p>
      <div class="two"><button data-act="reroll" ${free || S.gold >= REROLL ? '' : 'disabled'}>Reroll ${free ? `<small>${S.free} free</small>` : coin(REROLL)}</button><button data-act="freeze" class="${S.frozen ? 'on ice' : ''}" aria-pressed="${S.frozen}" ${S.round === ROUNDS ? 'disabled' : ''}>${S.frozen ? 'Frozen' : 'Freeze'}</button></div></div>
    ${S.shop.map((id, i) => id ? `<div class="ware ${S.frozen ? 'ice' : ''} t${PARTS[id].tier}" data-tip="${id}"><img src="${partPic(id)}" alt=""><div><h3>${PARTS[id].name}</h3><p class="kind">${kindOf(PARTS[id])}</p>${partText(id, paints())}</div><button class="buy ${priceOf(id) > S.gold ? 'poor' : 'go'}" data-buy="${i}" aria-label="Buy ${PARTS[id].name} for ${priceOf(id)} gold">${coin(priceOf(id))}</button></div>` : '<div class="ware sold"><span>Sold</span></div>').join('')}</section>`;
}
// On a phone this takes the place of the bar on top and stays put: what you have, and a place to sell
const FLAKE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M3.300 7l17.400 10M20.700 7 3.300 17M9 3.500l3 2.500 3-2.500M9 20.500l3-2.500 3 2.500M3 10.500l3.700-1.300L6 5.500M21 13.500l-3.700 1.300.700 3.700M21 10.500l-3.700-1.300.700-3.700M3 13.500l3.700 1.300-.7 3.700"/></svg>';
const TURN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.500-3.500L3.500 10M3.500 4.500V10H9M4 13a8 8 0 0 0 14.500 3.500l2-2.500M20.500 19.500V14H15"/></svg>';
function quick() {
  const m = byU(sel?.u), id = sel?.part, free = S.free > 0;
  return `<div class="quick"><p class="gold" aria-label="${S.gold} gold, round ${S.round} of ${ROUNDS}">${coin(S.gold)}<small>Round ${S.round} of ${ROUNDS}</small></p><p class="clock" hidden></p>
    <button class="sellbox ${m || id ? 'go' : ''}" data-sell data-act="${id ? 'scrap' : 'sell'}">${m || id ? `<span>Sell ${m ? UNITS[m.id].name : PARTS[id].name}</span>${coin(m ? sellPrice(m) : priceOf(id) - 1)}` : '<span>Sell<small>Drag one here</small></span>'}</button>
    <button data-act="freeze" class="${S.frozen ? 'ice' : ''}" aria-pressed="${S.frozen}" aria-label="Freeze the shop" ${S.round === ROUNDS ? 'disabled' : ''}>${FLAKE}</button>
    <button data-act="reroll" aria-label="Reroll the shop, ${free ? 'free' : `${REROLL} gold`}" ${free || S.gold >= REROLL ? '' : 'disabled'}>${TURN}${free ? '<small>Free</small>' : coin(REROLL)}</button>
    <button class="menu" data-menu aria-label="Menu"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button></div>`;
}
function about() {
  const id = info?.part || (!info && sel?.part), m = byU(info?.u ?? (info ? undefined : sel?.u));
  if (m) return card(m, sel?.u === m.u && `<button data-act="sell">Sell ${coin(sellPrice(m))}</button>${m.cell === null ? '' : '<button data-act="rest">To the bench</button>'}`);
  if (id) return `<h3>${PARTS[id].name}</h3><p class="kind">${kindOf(PARTS[id])}</p>${partText(id, paints())}${sel?.part === id ? `<p class="two"><button data-act="scrap">Sell ${coin(priceOf(id) - 1)}</button></p><p class="quiet">Now tap the miniature that gets it.</p>` : ''}`;
  return tipsOn() ? `<p class="tip">${benchTip(S, army)}</p>` : '<p class="quiet">Tap a miniature or a part, then where it goes.</p>';
}
function card(m, buttons) {
  const u = UNITS[m.id], n = numbers(army, m, field());
  return `<div class="who"><button class="zoom" data-zoom="${m.u}" aria-label="Look at ${u.name} up close"><img src="${miniPic(m)}" alt=""><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13M15.500 15.500 21 21M10.500 7.500v6M7.500 10.500h6"/></svg></button><div><h3>${u.name} ${stars(m.lv)}</h3><p class="kind">${factionsOf(m).map(f => `<span>${badge(f)}${FACTIONS[f].name}</span>`).join(' ')} <span>${badge(u.calling)}${CALLINGS[u.calling].name}</span> ${u.rarity > 3 ? '' : `<em class="r${u.rarity}">${RARITY[u.rarity]}</em>`}${n.full ? ' <em class="r3">Complete</em>' : ''}</p>${nums(n)}</div></div>
    <div class="slots">${SLOTS.map(k => m[k] ? `<button class="slot" data-off="${m.u},${k}" data-tip="${m[k]}" aria-label="Take off ${PARTS[m[k]].name}"><img src="${partPic(m[k])}" alt=""></button>` : u.no.includes(k) ? '<span class="slot no">No hands</span>' : `<span class="slot">${KIND_NAMES[k]}</span>`).join('')}</div>
    ${buttons ? `<p class="two">${buttons}</p>` : ''}
    <ul>${describe(fxOf(army, m, field()), m.id).map(l => `<li>${l}</li>`).join('')}</ul>
    ${m.lv < 3 ? `<p class="quiet">${need(m)}</p>` : ''}`;
}
const need = m => { const n = army.filter(o => o.id === m.id && o.lv === m.lv).length, k = (m.lv === 1 ? 3 : 2) - n; return `${copies(army, m.id)} ${copies(army, m.id) === 1 ? 'copy' : 'copies'} so far. ${k} more of level ${m.lv} make${k === 1 ? 's' : ''} level ${m.lv + 1}: health ×${(growth(m.id).hp[m.lv + 1] / growth(m.id).hp[m.lv]).toFixed(1)}, damage ×${(growth(m.id).dmg[m.lv + 1] / growth(m.id).dmg[m.lv]).toFixed(1)}${grows(m.id) ? ', stronger ability' : ''}.`; };

function paint() {
  const y = root.scrollTop, side = $('.side', root)?.scrollTop || 0, tally = $('.coats', root)?.scrollTop || 0, on = onField(army).length, idle = onBench(army), left = loose(), over = idle.length - BENCH;
  root.className = `bench at-${tab}` + (S.ready ? ' locked' : '') + (sel?.part ? ' holding' : '') + (drag?.ghost ? ' dragging' : '');
  root.innerHTML = `${quick()}${shop()}
    <section class="side" aria-label="About"><div class="info">${about()}</div></section>
    <div class="mid"><section class="board" aria-label="Battlefield"><div class="boxhead"><h3>Battlefield <small class="${on < cap() && idle.length ? 'warn' : ''}">${on} of ${cap()} fighting</small></h3>${fieldNote(S)}</div><p class="front">Enemy side</p>
      <div class="cells">${Array.from({ length: CELLS }, (_, c) => spot(army.find(m => m.cell === c), `data-cell="${c}"`)).join('')}</div></section>
    <nav class="share">${[['rest', 'Bench', idle.length], ['loose', 'Parts', left.reduce((n, x) => n + x[1], 0)], ['coats', 'Bonuses', '']].map(([id, name, n]) => `<button data-tab="${id}" aria-pressed="${tab === id}" class="${id === 'rest' && over > 0 ? 'over' : ''}">${name}${n === '' ? '' : ` <small>${n}${id === 'rest' ? `/${BENCH}` : ''}</small>`}</button>`).join('')}</nav>
    <section class="rest" aria-label="Bench"><h3>Bench <small class="${over > 0 ? 'warn' : ''}">${idle.length} of ${BENCH}${over > 0 ? `. Sell or field ${over}` : ''}</small>${idle.length > 1 ? '<button class="sort" data-act="sort" aria-label="Sort the bench by faction">Sort</button>' : ''}</h3><div class="cells" style="--n:${Math.max(8, idle.length)}">${idle.map(m => spot(m, 'data-rest', over > 0 ? 'full' : '')).join('')}${Array.from({ length: Math.max(0, BENCH - idle.length) }, () => spot(null, 'data-rest')).join('')}</div></section></div>
    <div class="right"><section class="loose" data-shelf aria-label="Parts"><h3>Parts <small>${left.length ? 'not in use' : ''}</small></h3><div class="bits">${left.map(([id, n]) => `<button class="bit ${sel?.part === id ? 'on' : ''}" data-part="${id}" data-tip="${id}" aria-label="${PARTS[id].name}"><img src="${partPic(id)}" alt="" draggable="false">${n > 1 ? `<b>${n}</b>` : ''}${PARTS[id].match ? dot(PARTS[id].match[0]) : ''}<span>${PARTS[id].name}</span></button>`).join('') || `<p class="quiet">${S.gear.length ? 'Every part is in use.' : 'Parts you buy land here. Then tap a miniature to add them.'}</p>`}</div>
      ${S.knives && S.round < ROUNDS ? `<p class="quiet knives"><img src="${partPic('knife')}" alt="">${S.knives > 1 ? `${S.knives} hobby knives` : 'One hobby knife'} for the next draft</p>` : ''}</section>
    <section class="coats" aria-label="Bonuses">${bonuses(army, S.factions) || '<p class="quiet">Put miniatures on the battlefield to see what they add up to.</p>'}</section></div>
    <footer class="acts">${S.ready ? `<p class="hold">${others()}</p>` : ''}<button data-act="auto" aria-label="Set up for me">Set up</button><button data-act="undo" ${past.length ? '' : 'disabled'}>Undo</button>${alone() ? `<button data-act="practice" ${on ? '' : 'disabled'} aria-label="Practice fight">Practice</button>` : ''}
      <button class="go" data-act="ready" ${on ? '' : 'disabled'}>${S.ready ? 'Change something' : 'Ready for battle'}</button></footer>`;
  root.scrollTop = y; $('.side', root).scrollTop = side; $('.coats', root).scrollTop = tally; dispatchEvent(new Event('painted'));
}
// Trying an army out is for playing alone: with friends at the table it would only keep them waiting
const alone = () => S.seats.filter(s => s.bot === null).length === 1;
const others = () => { const w = S.seats.filter((s, i) => s.busy && i !== S.me).map(s => esc(s.name)); return w.length ? `Ready. Waiting for ${w.join(' and ')}.` : 'Ready.'; };

const act = {
  sort() { keep(); army = [...onField(army), ...onBench(army).sort(byKind)]; sel = null; changed('tap'); },
  auto() { keep(); const b = autofield(army, S.gear, cap(), Math.random, field(), 900); army = b; sel = null; changed(); },
  practice() { practice(S, structuredClone(army)); },
  undo() { if (past.length) { army = past.pop(); sel = null; changed('tap'); } },
  reroll() { ask({ do: 'reroll' }, 'roll'); },
  freeze() { ask({ do: 'freeze' }, 'tap'); },
  sell() { if (sel?.u !== undefined) sell(sel.u); else toast('Drag a miniature or part here, or tap it to see it and sell it.'); },
  scrap() { if (sel?.part) scrap(sel.part); },
  rest() { if (sel?.u !== undefined) move(sel.u, null); },
  ready() {
    clearTimeout(wait);
    if (S.ready) return send({ do: 'wait' });
    const idle = onBench(army).length, on = onField(army).length;
    if (idle > BENCH) return toast(`Your bench holds ${BENCH}. Sell or field ${idle - BENCH} first.`);
    if (on < cap() && idle && !sure) { sure = true; return toast(`There is room for ${cap() - on} more on the battlefield. Press again to go anyway.`); }
    if (!checkArmy(S.army, S.gear, cap(), army)) return toast('Something there doesn’t fit.');
    if (send({ do: 'ready', army })) play('ready');
  },
};
function tap(el) {
  const f = el.closest('[data-faction]'); if (f) return showFaction(f.dataset.faction, army);
  if (el.closest('[data-fields]')) return showFields(S);
  const z = el.closest('[data-zoom]'); if (z) return closeup(byU(+z.dataset.zoom));
  const go = el.closest('[data-tab]'); if (go) { tab = go.dataset.tab; play('tap'); return paint(); }
  const a = el.closest('[data-act]'); if (a) return act[a.dataset.act]();
  if (S.ready) return;
  const b = el.closest('[data-buy]'); if (b) return buy(+b.dataset.buy);
  const off = el.closest('[data-off]'); if (off) { const [u, kind] = off.dataset.off.split(','); info = null; return strip(+u, kind); }
  const part = el.closest('[data-part]'); if (part) { sel = sel?.part === part.dataset.part ? null : { part: part.dataset.part }; info = null; play('tap'); return paint(); }
  const s = el.closest('.spot'); if (!s) return;
  const u = s.dataset.u === undefined ? undefined : +s.dataset.u, cell = s.dataset.cell === undefined ? null : +s.dataset.cell;
  if (sel?.part) return u === undefined ? undefined : equip(sel.part, u);
  if (u !== undefined && u === sel?.u) { sel = null; return paint(); }
  if (u === undefined) return sel ? move(sel.u, cell) : undefined; // an empty place. Two miniatures only trade places by dragging
  if (small.matches && sel) { sel = null; paint(); }
  if (u !== undefined && small.matches) { play('tap'); return look(u); }
  if (u !== undefined) { sel = { u }; info = null; play('tap'); paint(); }
}

// On a phone a tapped miniature opens in a window. Drawn again when the table changes, closed when the miniature is gone.
const small = matchMedia('(max-width:760px)');
function look(open) {
  const old = $('#pop .unit'), u = open ?? (old ? +old.dataset.u : undefined); if (u === undefined) return;
  const m = byU(u); if (!m || S.ready) return unpop();
  const html = card(m, `<button data-unit="sell">Sell ${coin(sellPrice(m))}</button><button data-unit="move">Move</button>${m.cell === null ? '' : '<button data-unit="rest">To the bench</button>'}`);
  if (old) { old.innerHTML = html; return; }
  pop(`<div class="unit info" data-u="${u}">${html}</div>`);
  $('#pop .unit').onclick = e => {
    if (e.target.closest('[data-zoom]')) return closeup(byU(u));
    const off = e.target.closest('[data-off]'); if (off) { strip(u, off.dataset.off.split(',')[1]); return look(u); }
    const what = e.target.closest('[data-unit]')?.dataset.unit; if (!what) return;
    unpop();
    if (what === 'sell') sell(u); else if (what === 'rest') move(u, null); else { sel = { u }; paint(); toast('Now tap an empty place.'); }
  };
}

// One pointer does tapping and dragging
let drag = null, quiet = false;
const active = () => root?.classList.contains('bench');
addEventListener('pointerdown', e => {
  if (!active() || !root.contains(e.target) || e.button || S.ready) return;
  const p = e.target.closest('[data-part]'), c = e.target.closest('.spot[data-u]');
  if (p || c) drag = { x: e.clientX, y: e.clientY, part: p?.dataset.part, u: c ? +c.dataset.u : undefined, img: (p || c).querySelector('img').src };
});
addEventListener('pointermove', e => {
  if (!drag) return;
  if (!drag.ghost) {
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 9) return;
    drag.ghost = document.createElement('img'); drag.ghost.src = drag.img; drag.ghost.className = 'ghost'; document.body.append(drag.ghost);
    sel = drag.part ? { part: drag.part } : { u: drag.u }; info = null; paint(); for (const el of root.querySelectorAll('.shop, .sellbox')) el.classList.add('selling');
  }
  // Held over a tab, it opens
  const over = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-tab]')?.dataset.tab; if (over && over !== tab && over !== 'coats') { tab = over; paint(); for (const el of root.querySelectorAll('.shop, .sellbox')) el.classList.add('selling'); }
  drag.ghost.style.translate = `${e.clientX}px ${e.clientY}px`;
});
const drop = e => {
  if (!drag) return;
  const d = drag; drag = null; if (!d.ghost) return;
  d.ghost.remove(); quiet = true; setTimeout(() => { quiet = false; });
  const el = e.type === 'pointerup' && document.elementFromPoint(e.clientX, e.clientY), s = el && el.closest('.spot'), u = s?.dataset.u === undefined ? undefined : +s.dataset.u;
  sel = null;
  if (el && el.closest('[data-sell]')) return d.part ? scrap(d.part) : sell(d.u);
  const idle = d.u !== undefined && byU(d.u)?.cell === null;
  if (idle && el && el.closest('.rest')) return reorder(d.u, u);
  if (d.u !== undefined && el?.closest('[data-tab=rest]')) move(d.u, null);
  if (d.part && u !== undefined) equip(d.part, u);
  else if (d.u !== undefined && s) move(d.u, s.dataset.cell === undefined ? null : +s.dataset.cell, u);
  else if (d.u !== undefined && el && el.closest('.rest')) move(d.u, null);
  paint();
};
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
addEventListener('click', e => { if (active() && root.contains(e.target) && !quiet) tap(e.target); });
// With a mouse, pointing at something shows what it is
addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse' || !active() || drag) return;
  if (e.target.closest?.('.info, .shop')) return;
  const p = e.target.closest?.('[data-tip]')?.dataset.tip, u = e.target.closest?.('.spot[data-u]')?.dataset.u, now = p ? { part: p } : u !== undefined ? { u: +u } : null, box = $('.info', root);
  if (box && JSON.stringify(now) !== JSON.stringify(info)) { info = now; box.innerHTML = about(); }
});

