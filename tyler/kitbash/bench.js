// The workbench: put parts on miniatures, paint them, and place them on the table.
// Tap a part and then a miniature, or drag it there. Tap a part on a miniature to put it back in the box.
import { PARTS, PAINTS, PAINT_IDS, KIND_NAMES } from './parts.js';
import { STARTER, MAX_MINIS, newMini, leftover, handsOf, handsUsed, hasSlot, paintCount, autobuild, checkBand } from './build.js';
import { $, esc, partText, numbers, dot, toast, STATS, fieldNote } from './ui.js';
import { tipsOn, benchTip } from './tips.js';
import { partPic, miniPic } from './photo.js';
import { play } from './sound.js';
import { practice } from './practice.js';

const KINDS = ['head', 'back', 'base', 'paint'];
let band = [], key = '', sel = null, info = null, S, send, root, wait, past = [];

export function bench(r, state, tell) {
  root = r; S = state; send = tell;
  const k = `${S.game}.${S.round}`;
  if (key !== k) { key = k; band = structuredClone(S.band); sel = null; info = null; past = []; }
  paint();
}
const field = () => S.fields[S.round - 1];
const bits = () => [...STARTER, ...S.bits];
function changed(sound = 'snap') {
  play(sound); clearTimeout(wait); wait = setTimeout(() => { if (!S.ready) send({ do: 'band', band }); }, 500); paint();
}
const keep = () => { past.push(structuredClone(band)); if (past.length > 40) past.shift(); };
const freeCell = () => [2, 1, 3, 0, 4, 7, 6, 8, 5, 9, 12, 11, 13, 10, 14].find(c => !band.some(m => m.cell === c));

function trim(m) { for (const k of KINDS) if (!hasSlot(m, k)) m[k] = null; while (handsUsed(m) > handsOf(m)) m.hands.pop(); }
function equip(id, i) {
  const p = PARTS[id], m = band[i];
  if (!(leftover(bits(), band)[id] > 0)) return;
  if (p.kind !== 'body' && !m) return;
  if (p.kind === 'hand' && p.hands > handsOf(m)) return toast(`${PARTS[m.body].name} doesn't have enough hands for that.`);
  if (KINDS.includes(p.kind) && !hasSlot(m, p.kind)) return toast(`${PARTS[m.body].name} has no room for a ${KIND_NAMES[p.kind].toLowerCase()} part.`);
  keep();
  if (p.kind === 'body') { if (m) { m.body = id; trim(m); } else if (band.length < MAX_MINIS) band.push(newMini(id, freeCell())); }
  else if (p.kind === 'hand') { while (handsUsed(m) + p.hands > handsOf(m)) m.hands.shift(); m.hands.push(id); }
  else m[p.kind] = id;
  if (!(leftover(bits(), band)[id] > 0)) sel = null;
  changed(p.kind === 'paint' ? 'brush' : 'snap');
}
function remove(i, kind, n) {
  keep(); const m = band[i];
  if (kind === 'body') band.splice(i, 1);
  else if (kind === 'hand') m.hands.splice(n, 1);
  else m[kind] = null;
  if (kind === 'back') trim(m);
  changed('tap');
}
function place(i, cell) {
  const other = band.find(m => m.cell === cell); keep();
  if (other) other.cell = band[i].cell;
  band[i].cell = cell; sel = null; changed('tap');
}

function mini(m, i, can) {
  const n = numbers(band, i, field()), free = handsOf(m) - handsUsed(m);
  const slot = (id, kind, k = 0) => `<button class="slot full" data-off="${i},${kind},${k}" data-tip="${id}" aria-label="Remove ${PARTS[id].name}"><img src="${partPic(id)}" alt=""></button>`;
  const hole = (kind, name) => `<span class="slot" data-hole="${kind}">${name}</span>`;
  const glow = can && fits(can, m) ? 'can' : '';
  return `<article class="mini ${glow} ${sel?.mini === i ? 'on' : ''}" data-mini="${i}">
    <button class="off" data-off="${i},body" aria-label="Take apart">×</button>
    <img class="look" src="${miniPic(m)}" alt="" draggable="false">
    <h3>${PARTS[m.body].name}${n.full ? ' <em>Complete</em>' : ''}</h3>
    <p class="nums"><span title="Health">${STATS.hp}${n.hp}</span><span title="Armor">${STATS.armor}${n.armor}</span>${n.shield ? `<span class="sh" title="Shield">${STATS.armor}${n.shield}</span>` : ''}<span title="Damage a second">${STATS.dps}${n.dps.toFixed(0)}</span>${n.range > 1 ? `<span title="Range">${STATS.range}${n.range}</span>` : ''}</p>
    <div class="slots">${m.hands.map((h, k) => slot(h, 'hand', k)).join('')}${Array.from({ length: free }, () => hole('hand', 'Hand')).join('')}${KINDS.filter(k => hasSlot(m, k)).map(k => m[k] ? slot(m[k], k) : hole(k, KIND_NAMES[k])).join('')}</div>
  </article>`;
}
const fits = (id, m) => { const p = PARTS[id]; return p.kind === 'body' || (p.kind === 'hand' ? p.hands <= handsOf(m) : hasSlot(m, p.kind)); };

function paint() {
  const left = leftover(bits(), band), can = sel?.bit, scroll = $('.bitsbox', root)?.scrollTop || 0, y = root.scrollTop;
  const groups = ['body', 'hand', ...KINDS].map(k => [k, Object.keys(left).filter(id => left[id] > 0 && PARTS[id].kind === k)]);
  root.className = 'bench' + (S.ready ? ' locked' : '');
  root.innerHTML = `
    <section class="minis" aria-label="Your warband">${band.map((m, i) => mini(m, i, can)).join('')}${Array.from({ length: MAX_MINIS - band.length }, (_, i) => `<div class="mini empty ${can && PARTS[can].kind === 'body' ? 'can' : ''}" data-mini="${band.length + i}"><span>${i ? '' : can && PARTS[can]?.kind === 'body' ? 'Tap to build here' : 'Pick a body to start another miniature'}</span></div>`).join('')}</section>
    <section class="bitsbox" aria-label="Bits box"><div class="boxhead"><h3>Bits box</h3>${fieldNote(S)}</div>${groups.map(([k, ids]) => ids.length ? `<div class="group"><h4>${KIND_NAMES[k]}</h4><div class="bits">${ids.map(id => `<button class="bit ${sel?.bit === id ? 'on' : ''}" data-bit="${id}" data-tip="${id}" aria-label="${PARTS[id].name}"><img src="${partPic(id)}" alt="" draggable="false">${left[id] > 1 ? `<b>${left[id]}</b>` : ''}${PARTS[id].match ? dot(PARTS[id].match[0]) : ''}<span>${PARTS[id].name}</span></button>`).join('')}</div></div>` : '').join('') || ''}${groups.every(g => !g[1].length) ? '<p class="quiet">Every part is in use.</p>' : ''}</section>
    <section class="side">
      <div class="info">${about()}</div>
      <div class="field"><p class="front">Enemy side</p><div class="cells">${Array.from({ length: 15 }, (_, c) => { const i = band.findIndex(m => m.cell === c); return `<button class="cell ${sel?.mini !== undefined ? 'can' : ''} ${sel?.mini === i && i >= 0 ? 'on' : ''}" data-cell="${c}" ${i >= 0 ? `data-has="${i}" aria-label="${PARTS[band[i].body].name}"` : 'aria-label="Empty place"'}>${i >= 0 ? `<img src="${miniPic(band[i])}" alt="" draggable="false">` : ''}</button>`; }).join('')}</div></div>
      <div class="coats">${PAINT_IDS.map(p => [p, paintCount(band, p)]).filter(x => x[1]).map(([p, n]) => `<div class="coat ${p}"><h4>${dot(p)}${PAINTS[p].name} <small>${n} painted</small></h4><ul>${[1, 2, 4].map((need, k) => `<li class="${n >= need ? 'yes' : ''}">${need > 1 ? `${need}: ` : ''}${PAINTS[p].words[k]}</li>`).join('')}</ul></div>`).join('') || '<p class="quiet">Paint miniatures alike and they share a bonus, at two and at four.</p>'}</div>
    </section>
    <footer class="acts"><button data-act="auto">Build for me</button><button data-act="practice" ${band.length ? '' : 'disabled'}>Practice fight</button><button data-act="undo" ${past.length ? '' : 'disabled'}>Undo</button><button data-act="clear" ${band.length ? '' : 'disabled'}>Take all apart</button>
      <button class="go" data-act="ready" ${band.length ? '' : 'disabled'}>${S.ready ? 'Change something' : 'Ready for battle'}</button></footer>
    ${S.ready ? `<p class="hold">${others()}</p>` : ''}`;
  $('.bitsbox', root).scrollTop = scroll; root.scrollTop = y;
}
const others = () => { const w = S.seats.filter((s, i) => s.busy && i !== S.me).map(s => esc(s.name)); return w.length ? `Ready. Waiting for ${w.join(' and ')}.` : 'Ready.'; };
function about() {
  const id = info || sel?.bit;
  if (sel?.mini !== undefined && !info) return `<p class="quiet">Now tap where ${PARTS[band[sel.mini].body].name} should stand.</p>`;
  return id ? `<h3>${PARTS[id].name}</h3>${partText(id, bits())}` : tipsOn() ? `<p class="tip">${benchTip(band, bits())}</p>` : '<p class="quiet">Tap a part, then a miniature. Tap a part on a miniature to put it back.</p>';
}

const act = {
  auto() { keep(); band = autobuild(bits(), Math.random, { field: field() }, 1500); sel = null; changed(); },
  practice() { practice(S, structuredClone(band)); },
  undo() { if (past.length) { band = past.pop(); sel = null; changed('tap'); } },
  clear() { keep(); band = []; sel = null; changed('tap'); },
  ready() {
    clearTimeout(wait);
    if (S.ready) return send({ do: 'band', band });
    if (!checkBand(bits(), band)) return toast('Something in that warband doesn’t fit.');
    if (send({ do: 'ready', band })) play('ready');
  },
};
function tap(el) {
  const a = el.closest('[data-act]'); if (a) return act[a.dataset.act]();
  if (S.ready) return;
  const off = el.closest('[data-off]');
  if (off && !sel?.bit) { const [i, kind, n] = off.dataset.off.split(','); return remove(+i, kind, +n); }
  const bit = el.closest('[data-bit]');
  if (bit) { sel = sel?.bit === bit.dataset.bit ? null : { bit: bit.dataset.bit }; info = null; play('tap'); return paint(); }
  const cell = el.closest('[data-cell]');
  if (cell) {
    const has = cell.dataset.has;
    if (sel?.mini !== undefined) return +has === sel.mini ? (sel = null, paint()) : place(sel.mini, +cell.dataset.cell);
    if (sel?.bit && has !== undefined) return equip(sel.bit, +has);
    if (has !== undefined) { sel = { mini: +has }; info = null; play('tap'); paint(); }
    return;
  }
  const m = el.closest('[data-mini]');
  if (m && sel?.bit) return equip(sel.bit, +m.dataset.mini);
}

// One pointer does tapping and dragging
let drag = null;
addEventListener('pointerdown', e => {
  if (!root?.classList.contains('bench') || !root.contains(e.target) || e.button) return;
  const b = e.target.closest('[data-bit]'), c = e.target.closest('[data-has]');
  drag = { x: e.clientX, y: e.clientY, bit: b?.dataset.bit, mini: c && !b ? +c.dataset.has : undefined, img: (b || c)?.querySelector('img')?.src, touch: e.pointerType === 'touch' };
});
addEventListener('pointermove', e => {
  if (!drag || S?.ready || (!drag.bit && drag.mini === undefined)) return;
  if (!drag.ghost) {
    const dx = Math.abs(e.clientX - drag.x), dy = Math.abs(e.clientY - drag.y);
    if (Math.hypot(dx, dy) < 9) return;
    drag.ghost = document.createElement('img'); drag.ghost.src = drag.img; drag.ghost.className = 'ghost'; document.body.append(drag.ghost);
    sel = drag.bit ? { bit: drag.bit } : { mini: drag.mini }; paint();
  }
  drag.ghost.style.translate = `${e.clientX}px ${e.clientY}px`;
});
const drop = e => {
  if (!drag) return;
  const d = drag; drag = null;
  if (!d.ghost) return;
  d.ghost.remove();
  const el = e.type === 'pointerup' && document.elementFromPoint(e.clientX, e.clientY), was = sel;
  quiet = true; setTimeout(() => { quiet = false; });
  const c = el && el.closest('[data-cell]'), m = el && el.closest('[data-mini]');
  sel = null;
  if (d.bit) { const i = m ? +m.dataset.mini : c?.dataset.has; if (i !== undefined) { sel = was; equip(d.bit, +i); sel = null; } }
  else if (c) place(d.mini, +c.dataset.cell);
  paint();
};
let quiet = false;
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
addEventListener('click', e => { if (root?.classList.contains('bench') && root.contains(e.target) && !quiet) tap(e.target); });
addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse' || !root?.classList.contains('bench') || drag) return;
  const t = e.target.closest?.('[data-tip]')?.dataset.tip || null, box = $('.bench .info');
  if (box && t !== info) { info = t; box.innerHTML = about(); }
});
