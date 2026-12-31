// Which screen to show, the start page, the lobby and the last page
import { Line, newTable, store } from './net.js';
import { $, esc, toast, pop, unpop, armyRow, badge, bonuses, points, partCard, showFaction, showFields } from './ui.js';
import { ALL } from './parts.js';
import { ALL_UNITS, CALLINGS, CALLING_IDS, FACTIONS, FACTION_IDS, SIDES } from './units.js';
import { PICKS, ROUNDS, wayOf, pointsFor } from './draft.js';
import { report } from './report.js';
import { draft, onBar, nameOf, picOf } from './draft-view.js';
import { bench } from './bench.js';
import { battle, leaveBattle, watched, standings, arenaForTests } from './battle.js';
import { miniPic } from './photo.js';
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
  document.body.classList.toggle('drafting', S.phase === 'draft');
  document.body.classList.toggle('shopping', S.phase === 'build' && !S.seats[S.me].auto);
  if (bar.hidden) return;
  const way = S.phase === 'draft' ? wayOf(S.round) : 0;
  const what = { draft: `Pick ${S.pick} of ${PICKS}`, build: 'Workshop', battle: 'Battle', done: 'Final result' }[S.phase];
  bar.innerHTML = `<p class="where"><b>${S.phase === 'done' ? 'Kitbash' : `Round ${S.round} of ${ROUNDS}`}</b><span>${what}</span></p>
    <div class="seats">${S.seats.map((s, i) => `${way < 0 ? `<i class="arrow">◂</i>` : ''}<button class="seat ${i === S.me ? 'me' : ''} ${s.busy ? 'busy' : ''} ${s.away ? 'away' : ''}" data-seat="${i}"><b>${esc(s.name)}</b><span>${points(scoreOf(s))}</span></button>${way > 0 ? `<i class="arrow">▸</i>` : ''}`).join('')}</div>
    ${S.seats[S.me].auto ? '<button class="go" data-back>Take back over</button>' : ''}
    <p class="clock" ${ends ? '' : 'hidden'}></p>
    ${S.phase === 'draft' ? '<button class="small" data-cut hidden></button><button class="small" data-help aria-label="What to do now">?</button>' : ''}
    <button class="menu" data-menu aria-label="Menu"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>`;
  const row = $('.seats', bar), mine = $('.seat.me', bar); row.scrollLeft = mine.offsetLeft - row.offsetLeft - (row.clientWidth - mine.offsetWidth) / 2;
  tick();
}
bar.onclick = e => { if (e.target.closest('[data-cut]')) return onBar.cut(); if (e.target.closest('[data-help]')) return onBar.help(); if (e.target.closest('[data-back]')) return send({ do: 'back' }); const s = e.target.closest('[data-seat]'); if (s) seat(+s.dataset.seat); else if (e.target.closest('[data-menu]')) menu(); };
function tick() { if (!ends) return; const s = Math.max(0, Math.ceil((ends - performance.now()) / 1000)); for (const c of document.querySelectorAll('.clock')) { c.hidden = false; c.textContent = `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; c.classList.toggle('late', s <= 10); } }
addEventListener('painted', tick); app.addEventListener('click', e => { if (e.target.closest('[data-menu]')) menu(); });
setInterval(tick, 500);

function seat(i) {
  const s = S.seats[i], now = S.phase === 'battle' || S.phase === 'done';
  pop(`<h2>${esc(s.name)}${i === S.me ? ' (you)' : ''}</h2>${s.bot !== null ? `<p>Computer drafter. Likes ${esc(s.bot)}.</p>` : s.auto ? '<p>Away. The computer is playing for them.</p>' : s.away ? '<p>Not connected. After a minute the computer plays for them.</p>' : ''}
    <h4>${now ? 'Army' : 'Army in the last battle'}</h4>${armyRow(s.army)}${s.army.length ? `<div class="coats wide">${bonuses(s.army, [], true)}</div>` : ''}
    ${S.host === S.me && i !== S.me && s.bot === null && !s.auto && s.busy ? '<p class="row"><button data-do="cover">Let the computer play for them</button></p>' : ''}`, what => { if (what === 'cover') { send({ do: 'cover', seat: i }); unpop(); } }, 'wide');
}
function menu() {
  pop(`<h2>Menu</h2><div class="stack">${S.phase === 'build' ? `<h4>Round ${S.round} of ${ROUNDS}. Tap a player to see their last army</h4><div class="mates">${S.seats.map((s, i) => `<button data-do="seat" data-n="${i}" class="${i === S.me ? 'me' : ''}">${esc(s.name)} <b>${points(scoreOf(s))}</b></button>`).join('')}</div>` : ''}<button data-do="how">How to play</button><button data-do="folk">All characters</button><button data-do="parts">All parts</button><button data-do="fields">Battlefields in this game</button><button data-do="link">Copy the link to this table</button><button data-do="sound">Sound: ${sound.isOn() ? 'on' : 'off'}</button><button data-do="tips">Tips: ${tipsOn() ? 'on' : 'off'}</button><button data-do="bug">Report a bug</button><button data-do="leave">Leave the table</button></div>`, (what, b) => {
    if (what === 'seat') seat(+b.dataset.n); if (what === 'how') how(); if (what === 'folk') folk(); if (what === 'parts') parts(); if (what === 'fields') showFields(S); if (what === 'link') copy();
    if (what === 'tips') { turnTips(!tipsOn()); b.textContent = `Tips: ${tipsOn() ? 'on' : 'off'}`; if (phase === 'draft') draft(app, S, send); if (phase === 'build') bench(app, S, send); }
    if (what === 'sound') { sound.turn(!sound.isOn()); b.textContent = `Sound: ${sound.isOn() ? 'on' : 'off'}`; }
    if (what === 'bug') report(S);
    if (what === 'leave') { location.hash = ''; }
  });
}
const linkOf = () => location.origin + location.pathname + '#' + S.code;
async function copy() { try { await navigator.clipboard.writeText(linkOf()); toast('Link copied.'); } catch { pop(`<h2>Link to this table</h2><p class="link">${esc(linkOf())}</p>`); } }

const RULES = [
  ['Clip', `Everyone opens a sprue of miniatures. Take one, pass the rest, and do it again with the sprue you are handed, until you have clipped ${PICKS}.`],
  ['Cut twice', 'You start with one hobby knife. Use it to clip two miniatures from one sprue. The knife stays on that sprue, and whoever clips it can use it next.'],
  ['Merge', 'Three copies of a character merge into level 2, and two of level 2 into level 3. Rarer characters gain more: a common gets half again as strong at level 2, and a rare at level 2 beats a common at level 3.'],
  ['Shop', 'Spend gold on weapons, gear and paint, or save it. Reroll for other goods, or freeze the shop to keep them for next round.'],
  ['Fight', `Five fight in round one, and one more every round. Your army fights everyone at the table by itself. After ${ROUNDS} rounds, most points wins.`],
];
function how() {
  pop(`<h2>How to play</h2><ol class="how">${RULES.map(r => `<li><h3>${r[0]}</h3><p>${r[1]}</p></li>`).join('')}</ol><h3>Worth knowing</h3><ul class="tips"><li>A win is worth 1, 1, 2, 2 and 3 points from the first round to the last.</li><li>Faction bonuses count <b>different</b> characters on the battlefield: 2, 4 and 6. Copies don’t add to them, so merging and spreading out pull in different directions.</li><li>Every character also has a calling, such as Guardian or Mage, that runs across all factions. Callings give bonuses at 2 and 4 different characters, so two half factions can be as good as a whole one.</li><li>Mages gather mana with every blow they strike or take. With enough mana they cast a spell, which goes through armor and shields.</li><li>From round 4 on, every sprue holds a hero: one for each faction, with a spell that hits hard and moves enemies around. One hero on the battlefield already helps your whole army.</li><li>A crest makes a miniature count for a second faction. Animals on four legs can’t hold weapons.</li><li>Good and evil armies get a bonus of their own at 4 and 7. Neutral ones join whichever side you have more of.</li><li>Paint works across factions. Miniatures in the same paint share a bonus at 2 and 4, and many parts have an extra in one color.</li><li>Every 5 gold you keep earn 1 more next round, up to 3. Fights you lost pay a little too.</li><li>Selling gives gold back: more for rare and merged miniatures.</li><li>Five of the eight factions are in each game. Tap one to see who belongs to it.</li><li>Miniatures walk to the nearest enemy. Tough ones go in front, archers and casters behind, helpers in between.</li><li>Rounds three and five are fought on a battlefield with its own rule. You can see both from the start.</li></ul>`, () => {}, 'wide');
}
function folk() { const here = S?.factions || []; pop(`<h2>All ${ALL_UNITS.length} characters</h2>${here.length ? '<p>The factions in this game come first.</p>' : ''}<div class="stack">${[...FACTION_IDS].sort((a, b) => here.includes(b) - here.includes(a)).map(f => `<button class="fline" data-do="open" data-f="${f}">${badge(f)}<b>${FACTIONS[f].name}</b><span>${FACTIONS[f].blurb}. ${FACTIONS[f].side === 'neutral' ? 'Neutral' : SIDES[FACTIONS[f].side].name}</span></button>`).join('')}<h4>Callings</h4>${CALLING_IDS.map(c => `<button class="fline" data-do="open" data-f="${c}">${badge(c)}<b>${CALLINGS[c].name}</b><span>${CALLINGS[c].blurb}</span></button>`).join('')}</div>`, (_, b) => showFaction(b.dataset.f, S?.army || []), 'mid'); }
function parts() { pop(`<h2>All ${ALL.length} parts</h2><p>Better parts turn up more often in later rounds.</p><div class="list">${ALL.map(p => `<div class="cell">${partCard(p.id)}</div>`).join('')}</div>`, () => {}, 'wide'); }

// ---------- Start page ----------
const HEROES = [
  { id: 'warden', lv: 1, paint: 'moss' }, { id: 'warboss', lv: 2, paint: 'bone' }, { id: 'dragon', lv: 3, paint: 'ember' }, { id: 'paladin', lv: 2, paint: 'cobalt' }, { id: 'bear', lv: 1 },
];
function home(note = '') {
  line?.close(); line = null; S = null; phase = 'home'; leaveBattle(); unpop(); bar.hidden = true; document.body.classList.remove('playing');
  const code = codeOf();
  app.className = 'home'; app.onclick = app.ondblclick = app.onkeydown = null;
  app.innerHTML = `<a class="out" href="../">All games</a>
    <div class="heroes">${HEROES.map(m => `<img src="${miniPic(m, .3)}" alt="">`).join('')}</div>
    <div class="intro"><h1>Kitbash</h1><p>Draft fantasy miniatures off a sprue and pass it on. Merge them, kit them out in the shop, and watch your army fight for itself. For one to six players.</p>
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
    no: why => { if (why === 'full') { line.close(); history.replaceState(null, '', location.pathname + location.search); home('That table is full.'); } else if (why === 'too dear') toast('Not enough gold.'); else if (why !== 'not now' && why !== 'bad army') toast('That didn’t work. Try again.'); },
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

// Finished armies, kept in this browser
function shelf() { try { return JSON.parse(store.get('kitbash:shelf2')) || []; } catch { return []; } }
function showShelf() {
  const th = n => ['', '1st', '2nd', '3rd'][n] || n + 'th';
  pop(`<h2>Your shelf</h2><p>The armies you finished with, on this device.</p><div class="shelf">${shelf().map(g => `<div><h4>${th(g.place)} with ${points(g.score)} points <small>${new Date(g.day).toLocaleDateString()}, against ${esc(g.foes.join(', '))}</small></h4>${armyRow(g.army)}</div>`).join('')}</div>`, () => {}, 'wide');
}

// ---------- Last page ----------
// Every sprue a player was handed in one round, with what they took. Open to everybody once the game is over.
function lookBack(who, round) {
  const rows = (S.logs?.[who] || []).slice((round - 1) * PICKS, round * PICKS);
  pop(`<h2>The draft</h2>
    <div class="tabs">${S.seats.map((s, i) => `<button data-do="who" data-n="${i}" class="${i === who ? 'on' : ''}" aria-pressed="${i === who}">${esc(s.name)}</button>`).join('')}</div>
    <div class="tabs">${Array.from({ length: ROUNDS }, (_, i) => i + 1).map(n => `<button data-do="round" data-n="${n}" class="${n === round ? 'on' : ''}" aria-pressed="${n === round}">Round ${n}</button>`).join('')}</div>
    <ol class="log">${rows.map(([parts, took]) => `<li><p>${took.map(k => nameOf(parts[k])).join(' and ')}</p><div>${parts.map((id, k) => `<span class="${took.includes(k) ? 'took' : ''}" title="${nameOf(id)}"><img src="${picOf(id)}" alt="${nameOf(id)}${took.includes(k) ? ', taken' : ''}"></span>`).join('')}</div></li>`).join('')}</ol>`,
    (what, b) => lookBack(what === 'who' ? +b.dataset.n : who, what === 'round' ? +b.dataset.n : round), 'wide');
}
let cheered = 0;
function final() {
  const top = Math.max(...S.seats.map(s => s.score)), best = S.seats.filter(s => s.score === top), me = S.seats[S.me].score === top;
  app.className = 'final';
  app.innerHTML = `<h1>${best.length > 1 ? `${best.map(b => esc(b.name)).join(' and ')} tie` : me ? 'You win' : `${esc(best[0].name)} wins`}</h1>
    ${armyRow((best.length > 1 && me ? S.seats[S.me] : best[0]).army, 'big')}${standings(S)}
    <p class="row">${S.host === S.me ? '<button class="go" data-again>Play again with this table</button>' : `<span>${esc(S.seats[S.host]?.name || 'The host')} can start another game.</span>`}<button data-look>Look back at the draft</button><button data-leave>Leave</button></p>`;
  app.onclick = e => { if (e.target.closest('[data-again]')) send({ do: 'again' }); if (e.target.closest('[data-look]')) lookBack(S.me, 1); if (e.target.closest('[data-leave]')) location.hash = ''; };
  const id = `${S.code}.${S.game}`, all = shelf();
  if (!all.some(g => g.id === id)) store.set('kitbash:shelf2', JSON.stringify([{ id, day: Date.now(), place: S.seats.filter(s => s.score > S.seats[S.me].score).length + 1, score: S.seats[S.me].score, foes: S.seats.filter((_, i) => i !== S.me).map(s => s.name), army: S.seats[S.me].army }, ...all].slice(0, 15)));
  if (store.get('kitbash:tips') === null) turnTips(false);
  if (cheered !== S.game) { cheered = S.game; sound.play(me ? 'win' : 'lose'); }
}

if (codeOf() && name()) sit(codeOf()); else home();
window.KITBASH = { get state() { return S; }, get arena() { return arenaForTests(); } };
