// The draft: a sprue in the middle, your bits box below. Clip one part, pass the rest.
import { PARTS, KIND_NAMES } from './parts.js';
import { wayOf } from './draft.js';
import { $, esc, partCard, dot, toast, fieldNote, showFields } from './ui.js';
import { tipsOn, draftTip } from './tips.js';
import { partPic } from './photo.js';
import { play } from './sound.js';

let chosen = [], cut = false, shown = '';
export function draft(root, S, send) {
  const key = `${S.game}.${S.round}.${S.pick}`, fresh = shown !== key, way = wayOf(S.round), n = S.seats.length;
  if (fresh) { chosen = []; cut = false; shown = key; if (S.pick > 1) play('pass'); root.scrollTop = 0; scrollTo(0, 0); }
  const from = S.seats[(S.me - way + n) % n], to = S.seats[(S.me + way + n) % n], done = S.picked !== null;
  const waiting = S.seats.filter((s, i) => s.busy && i !== S.me).map(s => esc(s.name));
  const left = S.pack.filter(p => p.id).length - (done ? 1 : 0), two = S.pack.filter(p => p.id && p.id !== 'knife').length > 1;
  const name = i => PARTS[S.pack[i].id].name, mine = i => done && (i === S.picked || i === S.second);
  root.className = 'draft ' + (way > 0 ? 'west' : 'east');
  root.innerHTML = `
    <div class="say"><h2>${done ? `You clipped the ${name(S.picked)}${S.second === null ? '' : ` and the ${name(S.second)}`}.` : cut ? 'Clip two parts. The knife stays on the sprue.' : S.again ? 'This sprue is back. See what is gone.' : 'Clip one part, pass the rest.'}</h2>
    <p>${done ? (waiting.length ? `Waiting for ${waiting.join(' and ')}.` : 'Passing.') : `From <b>${esc(from.name)}</b>, going to <b>${esc(to.name)}</b>${left > 1 ? ` with ${left - 1} part${left > 2 ? 's' : ''} left` : ''}.`}</p>
    ${!done && tipsOn() && draftTip(S) ? `<p class="tip">${draftTip(S)}</p>` : ''}<div class="tools">${fieldNote(S, true)}
    ${!done && S.knives > 0 && two ? `<button class="knife ${cut ? 'on' : ''}" data-knife aria-pressed="${cut}"><img src="${partPic('knife')}" alt="">${cut ? 'Put the knife away' : `Use ${S.knives > 1 ? `a hobby knife (you have ${S.knives})` : 'your hobby knife'} to take two`}</button>` : ''}</div></div>
    <div class="sprue n${S.pack.length} ${fresh ? 'arrive' : ''} ${done ? 'done' : ''}">${S.pack.map((p, i) => {
      if (!p.id) return `<div class="cell gap">${p.gone === true ? '<span>Clipped</span>' : `<img src="${partPic(p.gone)}" alt=""><span>${PARTS[p.gone].name}<br>is gone</span>`}</div>`;
      if (mine(i)) return `<div class="cell gap yours"><img src="${partPic(p.id)}" alt=""><span>Yours</span></div>`;
      const on = chosen.includes(i), last = on && chosen.length === (cut ? 2 : 1) && chosen.at(-1) === i;
      return `<div class="cell ${on ? 'on' : ''}" data-slot="${i}" role="button" tabindex="${done ? -1 : 0}" aria-pressed="${on}" aria-label="${PARTS[p.id].name}">${partCard(p.id, S.bits)}${p.was ? `<p class="was">Took the ${PARTS[p.was].name}</p>` : ''}${last ? `<button class="go clip" data-clip>${cut ? 'Clip both' : 'Clip it'}</button>` : ''}</div>`;
    }).join('')}</div>
    ${box(S)}`;
  const again = () => draft(root, S, send);
  const pick = (slot, second = null) => { if (S.picked !== null) return; if (send(second === null ? { do: 'pick', slot } : { do: 'pick', slot, second })) { play('clip'); S.picked = slot; S.second = second; again(); } };
  root.onclick = e => {
    if (e.target.closest('[data-fields]')) return showFields(S);
    if (S.picked !== null) return;
    if (e.target.closest('[data-knife]')) { cut = !cut; chosen = cut ? chosen.filter(i => S.pack[i].id !== 'knife') : chosen.slice(-1); play('tap'); return again(); }
    const c = e.target.closest('[data-slot]');
    if (!c) return;
    const slot = +c.dataset.slot;
    if (e.target.closest('[data-clip]')) return pick(...chosen);
    if (cut && S.pack[slot].id === 'knife') return toast('The knife can’t clip another knife.');
    if (!cut) { if (chosen[0] === slot) return; chosen = [slot]; }
    else chosen = chosen.includes(slot) ? chosen.filter(i => i !== slot) : [...chosen, slot].slice(-2);
    play('tap'); again(); $(`[data-slot="${slot}"]`, root)?.focus({ preventScroll: true });
  };
  root.ondblclick = e => { const c = e.target.closest('[data-slot]'); if (c && !cut) pick(+c.dataset.slot); };
  root.onkeydown = e => { const c = e.target.closest('[data-slot]'); if (c && (e.key === 'Enter' || e.key === ' ') && !e.target.closest('button')) { e.preventDefault(); chosen.length === (cut ? 2 : 1) && chosen.includes(+c.dataset.slot) ? pick(...chosen) : c.click(); } };
}

// Everything clipped so far, sorted, with the numbers that matter when choosing the next part
function box(S) {
  const by = { body: [], hand: [], head: [], back: [], base: [], paint: [] };
  for (const id of S.bits) by[PARTS[id].kind].push(id);
  const hands = by.body.reduce((n, id) => n + PARTS[id].hands, 0) + by.back.filter(b => b === 'servo').length, held = by.hand.reduce((n, id) => n + PARTS[id].hands, 0);
  const note = { body: `${hands} hands`, hand: `needs ${held} hands`, paint: 'covers two each' };
  return `<section class="box"><h3>Your bits box <small>${S.bits.length ? `${S.bits.length} part${S.bits.length > 1 ? 's' : ''}, plus three Recruits with clubs` : 'Three Recruits with clubs to start'}</small></h3>
    <div class="kinds">${Object.entries(by).map(([k, ids]) => `<div class="group ${ids.length ? '' : 'none'}"><h4>${KIND_NAMES[k]}${ids.length && note[k] ? ` <small>${note[k]}</small>` : ''}</h4><div class="bits">${ids.map(id => `<button class="bit" data-tip="${id}" aria-label="${PARTS[id].name}"><img src="${partPic(id)}" alt="">${PARTS[id].match ? dot(PARTS[id].match[0]) : ''}</button>`).join('') || '<i class="hole"></i>'}</div></div>`).join('')}</div></section>`;
}
