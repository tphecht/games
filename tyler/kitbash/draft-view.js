// The draft: a sprue of characters in the middle, your collection below. Clip one, pass the rest.
import { UNITS, CALLINGS, CALLING_IDS, FACTIONS } from './units.js';
import { wayOf, PICKS } from './draft.js';
import { sellPrice } from './army.js';
import { $, levels, levelOf, badge, esc, unitCard, partText, stars, toast, fieldNote, showFields, showFaction, pop } from './ui.js';
import { tipsOn, draftTip } from './tips.js';
import { partPic, unitPic, miniPic } from './photo.js';
import { play } from './sound.js';

const gain = (id, lv) => { const [a, b] = [lv - 1, lv].map(l => levelOf(id, l)); return `Health ${a.hp} to ${b.hp}, damage ${a.dps.toFixed(0)} to ${b.dps.toFixed(0)}.`; };
// On a phone the knife and the words about this pick live in the bar on top
export const onBar = { cut() {}, help() {} };
let chosen = [], cut = false, shown = '';
export const nameOf = id => id === 'knife' ? 'hobby knife' : UNITS[id].name;
export const picOf = id => id === 'knife' ? partPic('knife') : unitPic(id);
export function draft(root, S, send) {
  const key = `${S.game}.${S.round}.${S.pick}`, fresh = shown !== key, way = wayOf(S.round), n = S.seats.length;
  if (fresh) {
    chosen = []; cut = false; shown = key; if (S.pick > 1) play('pass'); root.scrollTop = 0; scrollTo(0, 0);
    const up = S.pick > 1 && S.news.find(x => x[1] > 1); if (up) { play('merge'); toast(`${UNITS[up[0]].name} is now level ${up[1]}! ${gain(up[0], up[1])}`); }
  }
  const from = S.seats[(S.me - way + n) % n], to = S.seats[(S.me + way + n) % n], done = S.picked !== null;
  const waiting = S.seats.filter((s, i) => s.busy && i !== S.me).map(s => esc(s.name));
  const left = S.pack.filter(p => p.id).length - (done ? 1 : 0), two = S.pack.filter(p => p.id && p.id !== 'knife').length > 1;
  const name = i => nameOf(S.pack[i].id), mine = i => done && (i === S.picked || i === S.second);
  const what = done ? `You clipped the ${name(S.picked)}${S.second === null ? '' : ` and the ${name(S.second)}`}.` : cut ? 'Clip two miniatures. The knife stays on the sprue.' : S.again ? 'This sprue is back. See who is gone.' : 'Clip one miniature, pass the rest.';
  const where = done ? (waiting.length ? `Waiting for ${waiting.join(' and ')}.` : 'Passing.') : `From <b>${esc(from.name)}</b>, going to <b>${esc(to.name)}</b>${left > 1 ? ` with ${left - 1} left` : ''}.`;
  root.className = 'draft ' + (way > 0 ? 'west' : 'east');
  root.innerHTML = `
    <div class="say"><h2>${what}</h2>
    <p>${where}</p>
    ${!done && tipsOn() && draftTip(S) ? `<p class="tip">${draftTip(S)}</p>` : ''}<div class="tools">${fieldNote(S)}
    ${!done && S.knives > 0 && two ? `<button class="knife ${cut ? 'on' : ''}" data-knife aria-pressed="${cut}"><img src="${partPic('knife')}" alt="">${cut ? 'Put the knife away' : `Use ${S.knives > 1 ? `a hobby knife (you have ${S.knives})` : 'your hobby knife'} to take two`}</button>` : ''}</div></div>
    <div class="sprue ${fresh ? 'arrive' : ''} ${done ? 'done' : ''}">${S.pack.map((p, i) => {
      if (!p.id) return `<div class="cell gap">${p.gone === true ? '<span>Clipped</span>' : `<img src="${picOf(p.gone)}" alt=""><span>${nameOf(p.gone)}<br>is gone</span>`}</div>`;
      if (mine(i)) return `<div class="cell gap yours"><img src="${picOf(p.id)}" alt=""><span>Yours</span></div>`;
      const on = chosen.includes(i), last = on && chosen.length === (cut ? 2 : 1) && chosen.at(-1) === i, u = UNITS[p.id], clip = last ? `<button class="go clip" data-clip>${cut ? 'Clip both' : 'Clip it'}</button>` : '';
      return `<div class="cell ${on ? 'on' : ''} ${u ? 'r' + u.rarity : ''}" data-slot="${i}" role="button" tabindex="${done ? -1 : 0}" aria-pressed="${on}" aria-label="${nameOf(p.id)}">${u ? unitCard(p.id, S.army, clip) : `<div class="pic"><img src="${partPic('knife')}" alt="" draggable="false">${clip}</div><div class="txt"><h3>Hobby Knife</h3>${partText('knife')}</div>`}${p.was ? `<p class="was">Took the ${nameOf(p.was)}</p>` : ''}</div>`;
    }).join('')}</div>
    ${collection(S)}`;
  const again = () => draft(root, S, send);
  const swap = () => { cut = !cut; chosen = cut ? chosen.filter(i => S.pack[i].id !== 'knife') : chosen.slice(-1); play('tap'); again(); };
  const knife = $('#bar [data-cut]'), now = $('#bar .where span'), usable = !done && S.knives > 0 && two;
  if (knife) { knife.hidden = !usable; knife.className = 'small' + (cut ? ' on' : ''); knife.setAttribute('aria-pressed', cut); knife.setAttribute('aria-label', cut ? 'Put the knife away' : 'Use your hobby knife to take two'); knife.innerHTML = `<img src="${partPic('knife')}" alt="">${S.knives > 1 ? `<b class="x2">${S.knives}</b>` : ''}`; }
  if (now) now.textContent = done ? (waiting.length ? `Waiting for ${waiting.length === 1 ? S.seats.find((s, i) => s.busy && i !== S.me).name : `${waiting.length} others`}` : 'Passing') : cut ? 'Clip two' : `Pick ${S.pick} of ${PICKS}`;
  onBar.cut = () => { swap(); if (cut) toast('Clip two miniatures. The knife stays on the sprue.'); };
  onBar.help = () => { const tip = !done && tipsOn() && draftTip(S); pop(`<h2>${what}</h2><p>${where}</p>${tip ? `<p class="tip">${tip}</p>` : ''}${usable ? `<p>You have ${S.knives > 1 ? `${S.knives} hobby knives` : 'a hobby knife'}. Tap the knife at the top to take two miniatures from this sprue. It stays on the sprue, and whoever clips it can use it next.</p>` : ''}<div class="tools">${fieldNote(S)}</div>`, () => {}, 'aid'); $('#pop [data-fields]')?.addEventListener('click', () => showFields(S)); };
  const pick = (slot, second = null) => { if (S.picked !== null) return; if (send({ do: 'pick', slot, second, at: S.round * 10 + S.pick })) { play('clip'); S.picked = slot; S.second = second; again(); } };
  root.onclick = e => {
    if (e.target.closest('[data-fields]')) return showFields(S);
    const f = e.target.closest('[data-faction]'); if (f) return showFaction(f.dataset.faction, S.army);
    const own = e.target.closest('[data-own]'); if (own) return pop(`<div class="one">${unitCard(own.dataset.own, null, '', +own.dataset.lv)}</div>${levels(own.dataset.own, +own.dataset.lv)}`);
    if (S.picked !== null) return;
    if (e.target.closest('[data-knife]')) return swap();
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

// Everyone clipped so far, by faction, with how far each bonus is
function collection(S) {
  const side = k => new Set(S.army.filter(m => FACTIONS[UNITS[m.id].faction].side === k).map(m => m.id)).size, good = side('good'), evil = side('evil'), any = side('neutral');
  return `<section class="box"><h3>Your collection <small>${S.army.length ? `Good ${good}, evil ${evil}, neutral ${any}. ${good >= evil ? 'Good' : 'Evil'} with neutral makes ${Math.max(good, evil) + any}, and a side bonus starts at 4` : 'Five factions are in this game. Tap one to see who belongs to it'}</small></h3>
    <div class="calls">${CALLING_IDS.map(c => { const C = CALLINGS[c], n = new Set(S.army.filter(m => UNITS[m.id].calling === c).map(m => m.id)).size; return `<button class="fhead" data-faction="${c}">${badge(c)}<b>${C.name}</b><span class="steps3">${C.at.map(a => `<i class="${n >= a ? 'on' : ''}">${a}</i>`).join('')}</span><small>${n}</small></button>`; }).join('')}</div>
    <div class="kinds">${S.factions.map(f => {
      const F = FACTIONS[f], own = S.army.filter(m => UNITS[m.id].faction === f), n = new Set(own.map(m => m.id)).size, groups = {};
      for (const m of own) (groups[m.id + m.lv] ||= { m, n: 0 }).n++;
      return `<div class="group"><button class="fhead" data-faction="${f}">${badge(f)}<b>${F.name}</b><span class="steps3">${F.at.map(a => `<i class="${n >= a ? 'on' : ''}">${a}</i>`).join('')}</span></button><div class="bits">${Object.values(groups).sort((a, b) => sellPrice(b.m) - sellPrice(a.m)).map(({ m, n }) => `<button class="bit" data-own="${m.id}" data-lv="${m.lv}" aria-label="${UNITS[m.id].name}, level ${m.lv}${n > 1 ? `, ${n} copies` : ''}"><img src="${miniPic({ id: m.id, lv: m.lv })}" alt="">${stars(m.lv)}${n > 1 ? `<b class="x2">×${n}</b>` : ''}</button>`).join('') || '<i class="hole"></i>'}</div></div>`;
    }).join('')}</div></section>`;
}
export { PICKS };
