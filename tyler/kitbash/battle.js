// The battle screen: your fights one after another, then how everyone did.
import { Arena } from './arena.js';
import { pointsFor, ROUNDS } from './draft.js';
import { $, badge, kinOf, esc, points, stars } from './ui.js';
import { bonds, newMini, onField } from './army.js';
import { FACTIONS, SIDES, UNITS } from './units.js';
import { miniPic } from './photo.js';
import { FIELDS } from './fields.js';
import { fight } from './fight.js';
import { play } from './sound.js';
import { store } from './net.js';

let arena = null, key = '', at = 0, mode = '', S, send, root, now, speed = +store.get('kitbash:speed') || 1;
// The scores stay secret until the fights have been watched
export const watched = () => mode === 'sum';
export function leaveBattle() { arena?.end(); arena = null; key = ''; mode = ''; }

const mineOf = S => S.fights.flat().filter(f => f.a === S.me || f.b === S.me);
export function battle(r, state, tell) {
  root = r; S = state; send = tell;
  const k = `${S.game}.${S.round}`;
  if (key !== k) {
    arena?.end(); key = k; at = 0; root.className = 'battle';
    root.innerHTML = `<div class="table"><canvas class="three"></canvas><canvas class="over"></canvas></div><div class="vs"></div><div class="sums"></div><div class="ctrl"></div><div class="after" hidden></div>`;
    try { arena = new Arena($('.three', root), $('.over', root)); } catch { arena = null; }
    // Coming back to a round that was already watched
    if (S.seats[S.me].busy === false && S.ready) { mode = 'sum'; summary(); } else show(mineOf(S)[0]);
  } else if (mode === 'sum') summary();
}
function show(f, extra) {
  now = f; mode = extra ? 'extra' : 'fight';
  const flip = f.b === S.me, near = flip ? f.b : f.a, far = flip ? f.a : f.b;
  $('.after', root).hidden = true; $('.sums', root).innerHTML = armyside(near, 'near') + armyside(far, 'far');
  const list = mineOf(S), n = list.indexOf(f);
  $('.vs', root).innerHTML = `<b class="near">${esc(S.seats[near].name)}</b><i>vs</i><b class="far">${esc(S.seats[far].name)}</b>${extra ? '' : `<small>Fight ${n + 1} of ${list.length}, worth ${pointsFor(S.round)} point${pointsFor(S.round) > 1 ? 's' : ''}. ${FIELDS[S.fields[S.round - 1]].name}</small>`}`;
  controls();
  if (!arena) return done(fight(S.seats[f.a].army, S.seats[f.b].army, f.seed, false, S.fields[S.round - 1]));
  arena.speed = speed; arena.load(S.seats[f.a].army, S.seats[f.b].army, f.seed, flip, S.fields[S.round - 1], (what, res) => { if (what === 'end') done(res); });
}
function controls() {
  $('.ctrl', root).innerHTML = `${[1, 2, 4].map(s => `<button data-speed="${s}" class="${speed === s ? 'on' : ''}" aria-pressed="${speed === s}">${s}×</button>`).join('')}<button data-skip>Skip to the end</button>`;
  $('.ctrl', root).hidden = false;
  $('.ctrl', root).onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.speed) { speed = +b.dataset.speed; store.set('kitbash:speed', speed); if (arena) arena.speed = speed; controls(); } else arena?.skip(); };
}
// Who did what, so a loss can be understood
function done(res) {
  const f = now, side = f.a === S.me ? 0 : f.b === S.me ? 1 : -1, won = f.winner < 0 ? null : side < 0 ? undefined : f.winner === side;
  $('.ctrl', root).hidden = true;
  if (side >= 0) play(won ? 'win' : 'lose');
  const seats = [f.a, f.b], near = side === 1 ? 1 : 0, most = Math.max(1, ...res.units.map(u => Math.max(u.did, u.took)));
  const row = u => { const m = u.token ? newMini(u.id, -1, u.lv) : S.seats[seats[u.side]].army.find(m => m.u === u.u); return `<li class="${u.dead ? 'dead' : ''}"><img src="${miniPic(m)}" alt=""><div><b>${UNITS[m.id].name}${u.many > 1 ? ` ×${u.many}` : ''} ${stars(m.lv)}</b><p class="meter did"><i style="width:${u.did / most * 100}%"></i><span>${u.did}</span></p><p class="meter took"><i style="width:${u.took / most * 100}%"></i><span>${u.took}</span></p></div></li>`; };
  const col = s => `<div class="${s === near ? 'near' : 'far'}"><h4>${esc(S.seats[seats[s]].name)}</h4><ul>${together(res.units.filter(u => u.side === s)).sort((a, b) => b.did - a.did).map(row).join('')}</ul></div>`;
  const list = mineOf(S), last = mode === 'extra' || at >= list.length - 1, name = i => esc(S.seats[i].name);
  const box = $('.after', root);
  box.hidden = false; box.className = 'after result';
  box.innerHTML = `<div class="sheet"><h2 class="${won ? 'won' : won === false ? 'lost' : ''}">${f.winner < 0 ? 'A draw' : won ? 'You won' : won === false ? 'You lost' : `${name(seats[f.winner])} won`}</h2><p class="legend"><span class="did">Damage dealt</span><span class="took">Damage taken</span></p><div class="cols">${col(near)}${col(1 - near)}</div><p class="row"><button data-again>Watch again</button><button class="go" data-next>${last ? 'See the standings' : 'Next fight'}</button></p></div>`;
  box.onclick = e => { if (e.target.closest('[data-again]')) show(f, mode === 'extra'); else if (e.target.closest('[data-next]')) { if (last) { mode = 'sum'; summary(); } else show(list[++at]); } };
  $('[data-next]', box).focus({ preventScroll: true });
}
// Skeletons that were called up during the fight share a line
function together(units) { const t = units.filter(u => u.token); return [...units.filter(u => !u.token), ...(t.length ? [{ ...t[0], many: t.length, did: t.reduce((n, u) => n + u.did, 0), took: t.reduce((n, u) => n + u.took, 0), dead: t.every(u => u.dead) }] : [])]; }
// The bonuses each side fights with
function armyside(i, cls) {
  const b = bonds(onField(S.seats[i].army)), list = Object.entries(b.factions).filter(([, x]) => x.tier).sort((x, y) => y[1].n - x[1].n);
  list.push(...Object.entries(b.callings).filter(([, x]) => x.tier).sort((x, y) => y[1].n - x[1].n));
  return `<ul class="${cls}">${list.map(([f, x]) => `<li>${badge(f)}<span>${kinOf(f).name}</span> ${kinOf(f).at[x.tier - 1]}</li>`).join('')}${b.tier ? `<li>${SIDES[b.side].name} ${SIDES[b.side].at[b.tier - 1]}</li>` : ''}</ul>`;
}
export function standings(S) {
  const order = S.seats.map((s, i) => ({ ...s, i })).sort((a, b) => b.score - a.score);
  return `<ol class="standings">${order.map(s => { const n = S.seats.length - 1, rec = s.record.slice(-n); return `<li class="${s.i === S.me ? 'me' : ''}"><b>${esc(s.name)}</b><span class="rec">${rec.map(w => `<i class="${w === 1 ? 'w' : w ? 'd' : 'l'}">${w === 1 ? 'W' : w ? 'D' : 'L'}</i>`).join('')}</span><strong>${points(s.score)}</strong></li>`; }).join('')}</ol>`;
}
function summary() {
  root.dispatchEvent(new Event('seen', { bubbles: true }));
  const box = $('.after', root), rest = S.fights.flat().map((f, i) => ({ f, i })), busy = S.seats.filter((s, i) => s.busy && i !== S.me).map(s => esc(s.name));
  $('.ctrl', root).hidden = true; $('.vs', root).innerHTML = $('.sums', root).innerHTML = '';
  box.hidden = false; box.className = 'after result';
  const name = i => esc(S.seats[i].name);
  box.innerHTML = `<div class="sheet"><h2>After round ${S.round} of ${ROUNDS}</h2>${standings(S)}
    <h4>Watch any fight</h4><div class="all">${rest.map(({ f, i }) => `<button data-watch="${i}"><span class="${f.winner === 0 ? 'win' : ''}">${name(f.a)}</span> vs <span class="${f.winner === 1 ? 'win' : ''}">${name(f.b)}</span></button>`).join('')}</div>
    <p class="row">${S.ready ? `<span>${busy.length ? `Waiting for ${busy.join(' and ')}.` : 'Setting up.'}</span>` : `<button class="go" data-on>${S.round < ROUNDS ? `Open the round ${S.round + 1} sprues` : 'See the final result'}</button>`}</p></div>`;
  box.onclick = e => { const w = e.target.closest('[data-watch]'); if (w) return show(S.fights.flat()[+w.dataset.watch], true); if (e.target.closest('[data-on]')) send({ do: 'watched' }); };
}
export function arenaForTests() { return arena; }
