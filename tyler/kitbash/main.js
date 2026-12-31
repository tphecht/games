// Which screen to show, the start page, the lobby and the last page
import { Line, newTable, store } from './net.js';
import { $, esc, toast, pop, unpop, bandRow, points, partCard, dot, showFields } from './ui.js';
import { ALL, PARTS, PAINTS, PAINT_IDS } from './parts.js';
import { PICKS, ROUNDS, wayOf, pointsFor } from './draft.js';
import { draft } from './draft-view.js';
import { bench } from './bench.js';
import { battle, leaveBattle, watched, standings, arenaForTests } from './battle.js';
import { miniPic, partPic } from './photo.js';
import { tipsOn, turnTips } from './tips.js';
import * as sound from './sound.js';

const app = $('#app'), bar = $('#bar');
let line = null, S = null, phase = '', ends = 0, held = false, waiting = null, linked = true;
const name = () => store.get('kitbash:name') || '';
const send = m => { if (!line?.send(m)) { toast('Not connected. Trying again.'); return false; } return true; };

// Don't swap the screen under a finger that is pressing something
addEventListener('pointerdown', () => { held = true; }, true);
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { held = false; if (waiting) setTimeout(() => { if (waiting && !held) { const s = waiting; waiting = null; arrive(s); } }, 30); }, true);

function arrive(s) {
  if (held) { waiting = s; return; }
  S = s; ends = s.left === null ? 0 : performance.now() + s.left;
  if (phase !== s.phase) { dispatchEvent(new Event('leave')); if (s.phase !== 'battle') leaveBattle(); app.onclick = app.ondblclick = app.onkeydown = app.onsubmit = null; phase = s.phase; unpop(); app.scrollTop = 0; scrollTo(0, 0); }
  top();
  if (s.phase === 'lobby') lobby(); else if (s.phase === 'draft') draft(app, S, send); else if (s.phase === 'build') bench(app, S, send); else if (s.phase === 'battle') battle(app, S, send); else final();
}

// ---------- The bar ----------
addEventListener('seen', () => top());
function scoreOf(s) {
  if (S.phase !== 'battle' || watched()) return s.score;
  return s.score - s.record.slice(-(S.seats.length - 1)).reduce((n, w) => n + w, 0) * pointsFor(S.round);
}
function top() {
  bar.hidden = S.phase === 'lobby';
  document.body.classList.toggle('playing', !bar.hidden);
  if (bar.hidden) return;
  const way = S.phase === 'draft' ? wayOf(S.round) : 0;
  const what = { draft: `Part ${S.pick} of ${PICKS}`, build: 'Workbench', battle: 'Battle', done: 'Final result' }[S.phase];
  bar.innerHTML = `<p class="where"><b>${S.phase === 'done' ? 'Kitbash' : `Round ${S.round} of ${ROUNDS}`}</b><span>${what}</span></p>
    <div class="seats">${S.seats.map((s, i) => `${way < 0 ? `<i class="arrow">◂</i>` : ''}<button class="seat ${i === S.me ? 'me' : ''} ${s.busy ? 'busy' : ''} ${s.away ? 'away' : ''}" data-seat="${i}"><b>${esc(s.name)}</b><span>${points(scoreOf(s))}</span></button>${way > 0 ? `<i class="arrow">▸</i>` : ''}`).join('')}</div>
    ${S.seats[S.me].auto ? '<button class="go" data-back>Take back over</button>' : ''}
    <p class="clock" ${ends ? '' : 'hidden'}></p>
    <button class="menu" data-menu aria-label="Menu"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>`;
  const row = $('.seats', bar), mine = $('.seat.me', bar); row.scrollLeft = mine.offsetLeft - row.offsetLeft - (row.clientWidth - mine.offsetWidth) / 2;
  tick();
}
bar.onclick = e => { if (e.target.closest('[data-back]')) return send({ do: 'back' }); const s = e.target.closest('[data-seat]'); if (s) seat(+s.dataset.seat); else if (e.target.closest('[data-menu]')) menu(); };
function tick() { const c = $('.clock', bar); if (!c || !ends) return; const s = Math.max(0, Math.ceil((ends - performance.now()) / 1000)); c.textContent = `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; c.classList.toggle('late', s <= 10); }
setInterval(tick, 500);

function seat(i) {
  const s = S.seats[i], paints = PAINT_IDS.map(p => [p, s.band.filter(m => m.paint === p).length]).filter(x => x[1]);
  pop(`<h2>${esc(s.name)}${i === S.me ? ' (you)' : ''}</h2>${s.bot !== null ? `<p>Computer drafter. Likes: ${s.bot.toLowerCase()}.</p>` : s.auto ? '<p>Away. The computer is playing for them.</p>' : s.away ? '<p>Not connected. After a minute the computer plays for them.</p>' : ''}
    <h4>${S.phase === 'battle' || S.phase === 'done' ? 'Warband' : 'Warband in the last battle'}</h4>${bandRow(s.band)}${paints.length ? `<p class="mix">${paints.map(([p, n]) => `${dot(p)}${n} ${PAINTS[p].short}`).join(' &nbsp; ')}</p>` : ''}
    ${S.host === S.me && i !== S.me && s.bot === null && !s.auto && s.busy ? '<p class="row"><button data-do="cover">Let the computer play for them</button></p>' : ''}`, what => { if (what === 'cover') { send({ do: 'cover', seat: i }); unpop(); } }, 'wide');
}
function menu() {
  pop(`<h2>Menu</h2><div class="stack"><button data-do="how">How to play</button><button data-do="parts">All 60 parts</button><button data-do="fields">Battlefields in this game</button><button data-do="link">Copy the link to this table</button><button data-do="sound">Sound: ${sound.isOn() ? 'on' : 'off'}</button><button data-do="tips">Tips: ${tipsOn() ? 'on' : 'off'}</button><button data-do="leave">Leave the table</button></div>`, (what, b) => {
    if (what === 'how') how(); if (what === 'parts') parts(); if (what === 'fields') showFields(S); if (what === 'link') copy();
    if (what === 'tips') { turnTips(!tipsOn()); b.textContent = `Tips: ${tipsOn() ? 'on' : 'off'}`; if (phase === 'draft') draft(app, S, send); if (phase === 'build') bench(app, S, send); }
    if (what === 'sound') { sound.turn(!sound.isOn()); b.textContent = `Sound: ${sound.isOn() ? 'on' : 'off'}`; }
    if (what === 'leave') { location.hash = ''; }
  });
}
const linkOf = () => location.origin + location.pathname + '#' + S.code;
async function copy() { try { await navigator.clipboard.writeText(linkOf()); toast('Link copied.'); } catch { pop(`<h2>Link to this table</h2><p class="link">${esc(linkOf())}</p>`); } }

const RULES = [
  ['clip', 'Clip', `Everyone opens a sprue of parts. Take one, pass the rest, and do it again with the sprue you are handed. You get ${PICKS} parts a round.`],
  ['cut', 'Cut twice', 'You start with one hobby knife. Use it to clip two parts from one sprue. The knife stays on that sprue, and whoever clips it can use it next.'],
  ['build', 'Build', 'Put your parts on up to five miniatures. Paint is a pick too: each pot covers two miniatures, and miniatures painted alike share a bonus.'],
  ['fight', 'Fight', 'Place your warband and watch it fight everyone at the table by itself. Wins are worth 1 point in the first round, 2 in the second and 3 in the third.'],
  ['again', 'Rebuild', 'After three rounds of sprues, most points wins. You can take everything apart and rebuild between rounds.'],
];
function how() {
  pop(`<h2>How to play</h2><ol class="how">${RULES.map(r => `<li><h3>${r[1]}</h3><p>${r[2]}</p></li>`).join('')}</ol><h3>Worth knowing</h3><ul class="tips"><li>With four at the table, every sprue comes back to you once. The gaps show what the others wanted.</li><li>A weapon needs free hands. A Greatsword takes two.</li><li>Many parts have an extra that only works in one paint. Look for the colored dot.</li><li>Armor takes its number off every hit, so it stops many small blows better than one big one.</li><li>Miniatures walk to the nearest enemy. Tough ones go in front, bows behind.</li><li>Banners, crowns and medics help the miniatures standing next to them.</li><li>Rounds two and three are fought on a battlefield with its own rule. You can see both from the start, so plan for them.</li><li>Bare fists do almost nothing, so arm everyone.</li></ul>`, () => {}, 'wide');
}
function parts() { pop(`<h2>All 60 parts</h2><p>Better parts turn up in later rounds.</p><div class="list">${ALL.filter(p => !p.starter).map(p => `<div class="cell">${partCard(p.id)}</div>`).join('')}</div>`, () => {}, 'wide'); }

// ---------- Start page ----------
const HEROES = [
  { body: 'footman', hands: ['sword', 'shield'], head: 'greathelm', back: 'cape', base: 'cobbles', paint: 'cobalt' },
  { body: 'wraith', hands: ['scythe'], head: 'skull', back: null, base: 'bones', paint: 'bone' },
  { body: 'ogre', hands: ['greatsword'], head: 'horns', back: 'shell', base: 'lava', paint: 'ember' },
  { body: 'hauler', hands: ['cannon'], head: 'goggles', back: 'keg', base: 'rock', paint: null },
  { body: 'priest', hands: ['wand'], head: 'leafcap', back: 'satchel', base: 'grass', paint: 'moss' },
];
function home(note = '') {
  line?.close(); line = null; S = null; phase = 'home'; leaveBattle(); unpop(); bar.hidden = true; document.body.classList.remove('playing');
  const code = codeOf();
  app.className = 'home'; app.onclick = app.ondblclick = app.onkeydown = null;
  app.innerHTML = `<a class="out" href="../">All games</a>
    <div class="heroes">${HEROES.map(m => `<img src="${miniPic(m, .3)}" alt="">`).join('')}</div>
    <div class="intro"><h1>Kitbash</h1><p>Draft miniature parts off a sprue, pass it on, and build a warband that fights for itself. For one to six players.</p>
    ${note ? `<p class="note" role="alert">${note}</p>` : ''}
    <form><label>Your name<input name="who" maxlength="16" autocomplete="nickname" value="${esc(name())}" required></label>
    ${code ? `<button class="go" value="join">Join table ${code}</button><button type="button" data-new class="plain">Start my own table instead</button>` : `<button class="go" value="new">Start a table</button>
    <div class="or"><label>Or join a friend’s<input name="code" maxlength="4" placeholder="Code" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><button value="join">Join</button></div>`}</form>
    <p class="row"><button class="plain" data-how>How to play</button>${shelf().length ? '<button class="plain" data-shelf>Your shelf</button>' : ''}</p></div>`;
  app.onclick = e => { if (e.target.closest('[data-shelf]')) showShelf(); if (e.target.closest('[data-how]')) how(); if (e.target.closest('[data-new]')) { history.replaceState(null, '', location.pathname + location.search); home(); } };
  app.onsubmit = async e => {
    e.preventDefault(); const f = e.target, who = f.who.value.trim(); if (!who) return;
    store.set('kitbash:name', who);
    const typed = f.code?.value.trim().toUpperCase(), want = code || (e.submitter?.value === 'join' || typed ? typed : '');
    if (e.submitter?.value === 'join' && !/^[A-Z]{4}$/.test(want || '')) return toast('A table code has four letters.');
    try { sit(want || await newTable()); } catch { toast('Could not start a table. Check your connection and try again.'); }
  };
}
const codeOf = () => location.hash.slice(1).toUpperCase().match(/^[A-Z]{4}$/)?.[0] || '';
function sit(code) {
  if (codeOf() !== code) { quietHash = true; location.hash = code; }
  phase = 'joining'; app.className = ''; app.onsubmit = null; app.innerHTML = '<p class="wait">Finding the table…</p>';
  line?.close();
  line = new Line(code, name(), {
    state: arrive,
    link: on => { if (linked !== on) { linked = on; document.body.classList.toggle('cut', !on); if (!on) toast('Connection lost. Trying again.'); } },
    gone: () => { history.replaceState(null, '', location.pathname + location.search); home('That table is no longer there. Start a new one?'); },
    no: why => { if (why === 'full') { line.close(); history.replaceState(null, '', location.pathname + location.search); home('That table is full.'); } else if (why !== 'not now') toast('That didn’t work. Try again.'); },
  });
}
let quietHash = false;
addEventListener('hashchange', () => { if (quietHash) { quietHash = false; return; } home(); });

// ---------- Lobby ----------
function lobby() {
  const host = S.host === S.me, seats = Math.max(S.size, S.seats.length), bots = seats - S.seats.length;
  app.className = 'lobby';
  app.innerHTML = `<div class="ticket"><p>Table code</p><h1>${S.code}</h1><button data-copy>Copy the link for your friends</button></div>
    <div class="room"><h2>At the table</h2><ul>${S.seats.map((s, i) => `<li><b>${esc(s.name)}</b>${i === S.me ? '<span>You</span>' : i === S.host ? '<span>Host</span>' : ''}</li>`).join('')}${Array.from({ length: bots }, () => '<li class="bot"><b>Computer drafter</b><span>Until someone joins</span></li>').join('')}</ul>
    <fieldset ${host ? '' : 'disabled'}><legend class="hide">Options</legend>
      <div class="opt"><span>Seats</span>${[4, 5, 6].map(n => `<button data-size="${n}" class="${S.size === n ? 'on' : ''}" aria-pressed="${S.size === n}" ${n < S.seats.length ? 'disabled' : ''}>${n}</button>`).join('')}</div>
      <div class="opt"><span>Timer</span><button data-timed="0" class="${S.timed ? '' : 'on'}" aria-pressed="${!S.timed}">Off</button><button data-timed="1" class="${S.timed ? 'on' : ''}" aria-pressed="${S.timed}">One minute a pick</button></div>
      <div class="opt"><span>Computers</span><button data-sharp="0" class="${S.sharp ? '' : 'on'}" aria-pressed="${!S.sharp}">Relaxed</button><button data-sharp="1" class="${S.sharp ? 'on' : ''}" aria-pressed="${S.sharp}">Sharp</button></div></fieldset>
    ${host ? '<button class="go" data-start>Open the sprues</button>' : `<p class="quiet">Waiting for ${esc(S.seats[S.host]?.name || 'the host')} to start.</p>`}
    <p class="row"><button class="plain" data-how>How to play</button><button class="plain" data-leave>Leave</button></p></div>`;
  app.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if ('copy' in b.dataset) copy(); else if ('how' in b.dataset) how(); else if ('leave' in b.dataset) location.hash = '';
    else if (b.dataset.size) send({ do: 'options', size: +b.dataset.size }); else if (b.dataset.timed) send({ do: 'options', timed: b.dataset.timed === '1' }); else if (b.dataset.sharp) send({ do: 'options', sharp: b.dataset.sharp === '1' }); else if ('start' in b.dataset) send({ do: 'start' });
  };
}

// Finished warbands, kept in this browser
function shelf() { try { return JSON.parse(store.get('kitbash:shelf')) || []; } catch { return []; } }
function showShelf() {
  const th = n => ['', '1st', '2nd', '3rd'][n] || n + 'th';
  pop(`<h2>Your shelf</h2><p>The warbands you finished with, on this device.</p><div class="shelf">${shelf().map(g => `<div><h4>${th(g.place)} with ${points(g.score)} points <small>${new Date(g.day).toLocaleDateString()}, against ${esc(g.foes.join(', '))}</small></h4>${bandRow(g.band)}</div>`).join('')}</div>`, () => {}, 'wide');
}

// ---------- Last page ----------
// Every sprue a player was handed in one round, with what they took. Open to everybody once the game is over.
function lookBack(who, round) {
  const rows = (S.logs?.[who] || []).slice((round - 1) * PICKS, round * PICKS);
  pop(`<h2>The draft</h2>
    <div class="tabs">${S.seats.map((s, i) => `<button data-do="who" data-n="${i}" class="${i === who ? 'on' : ''}" aria-pressed="${i === who}">${esc(s.name)}</button>`).join('')}</div>
    <div class="tabs">${[1, 2, 3].map(n => `<button data-do="round" data-n="${n}" class="${n === round ? 'on' : ''}" aria-pressed="${n === round}">Round ${n}</button>`).join('')}</div>
    <ol class="log">${rows.map(([parts, took]) => `<li><p>${took.map(k => PARTS[parts[k]].name).join(' and ')}</p><div>${parts.map((id, k) => `<span class="${took.includes(k) ? 'took' : ''}" title="${PARTS[id].name}"><img src="${partPic(id)}" alt="${PARTS[id].name}${took.includes(k) ? ', taken' : ''}"></span>`).join('')}</div></li>`).join('')}</ol>`,
    (what, b) => lookBack(what === 'who' ? +b.dataset.n : who, what === 'round' ? +b.dataset.n : round), 'wide');
}
let cheered = 0;
function final() {
  const top = Math.max(...S.seats.map(s => s.score)), best = S.seats.filter(s => s.score === top), me = S.seats[S.me].score === top;
  app.className = 'final';
  app.innerHTML = `<h1>${best.length > 1 ? `${best.map(b => esc(b.name)).join(' and ')} tie` : me ? 'You win' : `${esc(best[0].name)} wins`}</h1>
    ${bandRow((best.length > 1 && me ? S.seats[S.me] : best[0]).band, 'big')}${standings(S)}
    <p class="row">${S.host === S.me ? '<button class="go" data-again>Play again with this table</button>' : `<span>${esc(S.seats[S.host]?.name || 'The host')} can start another game.</span>`}<button data-look>Look back at the draft</button><button data-leave>Leave</button></p>`;
  app.onclick = e => { if (e.target.closest('[data-again]')) send({ do: 'again' }); if (e.target.closest('[data-look]')) lookBack(S.me, 1); if (e.target.closest('[data-leave]')) location.hash = ''; };
  const id = `${S.code}.${S.game}`, all = shelf();
  if (!all.some(g => g.id === id)) store.set('kitbash:shelf', JSON.stringify([{ id, day: Date.now(), place: S.seats.filter(s => s.score > S.seats[S.me].score).length + 1, score: S.seats[S.me].score, foes: S.seats.filter((_, i) => i !== S.me).map(s => s.name), band: S.seats[S.me].band }, ...all].slice(0, 15)));
  if (store.get('kitbash:tips') === null) turnTips(false);
  if (cheered !== S.game) { cheered = S.game; sound.play(me ? 'win' : 'lose'); }
}

if (codeOf() && name()) sit(codeOf()); else home();
window.KITBASH = { get state() { return S; }, get arena() { return arenaForTests(); } };
