// Trying an army out before the battle
import { fight } from './fight.js';
import { Arena } from './arena.js';
import { $, esc, pop } from './ui.js';
import { SPAR } from './spar.js';
import { miniPic } from './photo.js';
import { onField } from './army.js';

const FOES = round => SPAR[round - 1].map(a => a.map((m, i) => ({ ...m, u: i })));

// How an army does against ordinary ones from the same round
function odds(S, army) {
  let n = 0, all = 0;
  for (const [i, foe] of FOES(S.round).entries()) for (let k = 0; k < 4; k++) { const w = fight(army, foe, i * 7919 + k * 131 + 13, false, S.fields[S.round - 1]).winner; n += w === 0 ? 1 : w < 0 ? .5 : 0; all++; }
  return Math.round(n / all * 100);
}
export function practice(S, army) {
  const others = S.seats.map((s, i) => ({ ...s, i })).filter(s => s.i !== S.me && s.army.length);
  pop(`<h2>Practice fight</h2><p class="odd"><strong>${odds(S, army)}%</strong><span>wins against ordinary round ${S.round} armies</span><button data-do="spar">Watch one</button></p>
    ${others.length ? `<h4>Against an army from the last battle</h4><p class="quiet">They have drafted and shopped since then.</p><ul class="odds">${others.map(o => `<li><div class="line"><b>${esc(o.name)}</b><span>${onField(o.army).map(m => `<img src="${miniPic(m)}" alt="">`).join('')}</span></div><button data-do="watch" data-n="${o.i}">Watch one</button></li>`).join('')}</ul>` : ''}`,
  (what, b) => {
    if (what === 'watch') watch(S, army, S.seats[+b.dataset.n]);
    if (what === 'spar') { const l = FOES(S.round); watch(S, army, { name: 'Sparring partner', army: l[Math.random() * l.length | 0] }); }
  }, 'mid');
}
function watch(S, army, foe) {
  const box = document.createElement('div'); box.className = 'trial';
  box.innerHTML = `<div class="table"><canvas class="three"></canvas><canvas class="over"></canvas></div><div class="vs"><b class="near">${esc(S.seats[S.me].name)}</b><i>vs</i><b class="far">${esc(foe.name)}</b><small>Practice, no points</small></div><div class="ctrl"><button data-end>Back to the workshop</button></div>`;
  document.body.append(box);
  let arena; const end = () => { arena?.end(); box.remove(); removeEventListener('leave', end); };
  addEventListener('leave', end);
  $('[data-end]', box).onclick = end; $('[data-end]', box).focus();
  try { arena = new Arena($('.three', box), $('.over', box)); arena.speed = 1.5; arena.load(army, foe.army, Math.random() * 2 ** 32 >>> 0, false, S.fields[S.round - 1], (_, f) => { $('.vs small', box).textContent = f.winner < 0 ? 'A draw' : f.winner === 0 ? 'You won this one' : 'You lost this one'; }); } catch { end(); }
}
