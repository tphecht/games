// The draft: a sprue in the middle, your bits box below. Clip one part, pass the rest.
import { PARTS, KIND_NAMES } from './parts.js';
import { wayOf } from './draft.js';
import { $, esc, partCard, dot } from './ui.js';
import { partPic } from './photo.js';
import { play } from './sound.js';

let chosen = null, shown = '';
export function draft(root, S, send) {
  const key = `${S.game}.${S.round}.${S.pick}`, fresh = shown !== key, way = wayOf(S.round), n = S.seats.length;
  if (fresh) { chosen = null; shown = key; if (S.pick > 1) play('pass'); }
  const from = S.seats[(S.me - way + n) % n], to = S.seats[(S.me + way + n) % n], done = S.picked !== null;
  const waiting = S.seats.filter((s, i) => s.busy && i !== S.me).map(s => esc(s.name));
  const left = S.pack.filter(p => p.id).length - (done ? 1 : 0);
  root.className = 'draft ' + (way > 0 ? 'west' : 'east');
  root.innerHTML = `
    <div class="say"><h2>${done ? `You clipped the ${PARTS[S.pack[S.picked].id].name}.` : S.again ? 'This sprue is back. See what is gone.' : 'Clip one part, pass the rest.'}</h2>
    <p>${done ? (waiting.length ? `Waiting for ${waiting.join(' and ')}.` : 'Passing.') : `From <b>${esc(from.name)}</b>, going to <b>${esc(to.name)}</b>${left > 1 ? ` with ${left - 1} part${left > 2 ? 's' : ''} left` : ''}.`}</p></div>
    <div class="sprue n${S.pack.length} ${fresh ? 'arrive' : ''} ${done ? 'done' : ''}">${S.pack.map((p, i) => {
      if (!p.id) return `<div class="cell gap">${p.gone === true ? '<span>Clipped</span>' : `<img src="${partPic(p.gone)}" alt=""><span>${PARTS[p.gone].name}<br>is gone</span>`}</div>`;
      if (done && i === S.picked) return `<div class="cell gap yours"><img src="${partPic(p.id)}" alt=""><span>Yours</span></div>`;
      return `<div class="cell ${chosen === i ? 'on' : ''}" data-slot="${i}" role="button" tabindex="${done ? -1 : 0}" aria-pressed="${chosen === i}" aria-label="${PARTS[p.id].name}">${partCard(p.id)}${chosen === i ? '<button class="go clip" data-clip>Clip it</button>' : ''}</div>`;
    }).join('')}</div>
    ${box(S)}`;
  const pick = slot => { if (S.picked !== null) return; if (send({ do: 'pick', slot })) { play('clip'); S.picked = slot; draft(root, S, send); } };
  root.onclick = e => {
    const c = e.target.closest('[data-slot]');
    if (!c || S.picked !== null) return;
    const slot = +c.dataset.slot;
    if (e.target.closest('[data-clip]')) return pick(slot);
    if (chosen !== slot) { chosen = slot; play('tap'); draft(root, S, send); $(`[data-slot="${slot}"]`, root)?.focus({ preventScroll: true }); }
  };
  root.ondblclick = e => { const c = e.target.closest('[data-slot]'); if (c) pick(+c.dataset.slot); };
  root.onkeydown = e => { const c = e.target.closest('[data-slot]'); if (c && (e.key === 'Enter' || e.key === ' ') && !e.target.closest('button')) { e.preventDefault(); +c.dataset.slot === chosen ? pick(chosen) : c.click(); } };
}

// Everything clipped so far, sorted, with the numbers that matter when choosing the next part
function box(S) {
  const by = { body: [], hand: [], head: [], back: [], base: [], paint: [] };
  for (const id of S.bits) by[PARTS[id].kind].push(id);
  const hands = by.body.reduce((n, id) => n + PARTS[id].hands, 0) + by.back.filter(b => b === 'servo').length, held = by.hand.reduce((n, id) => n + PARTS[id].hands, 0);
  const note = { body: `${hands} hands`, hand: `needs ${held} hands`, paint: 'covers two each' };
  return `<section class="box"><h3>Your bits box <small>${S.bits.length ? `${S.bits.length} parts, plus three Recruits with clubs` : 'Three Recruits with clubs to start'}</small></h3>
    <div class="kinds">${Object.entries(by).map(([k, ids]) => `<div class="group ${ids.length ? '' : 'none'}"><h4>${KIND_NAMES[k]}${ids.length && note[k] ? ` <small>${note[k]}</small>` : ''}</h4><div class="bits">${ids.map(id => `<button class="bit" data-tip="${id}" aria-label="${PARTS[id].name}"><img src="${partPic(id)}" alt="">${PARTS[id].match ? dot(PARTS[id].match[0]) : ''}</button>`).join('') || '<i class="hole"></i>'}</div></div>`).join('')}</div></section>`;
}
