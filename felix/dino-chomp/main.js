// Runs Dino Chomp: the menu, the controls, the numbers on the screen, and saving.
import { Island } from './map.js';
import { Game, Dino, RUN_TIME, canEat } from './play.js';
import { KINDS, KIND_IDS, titleAt, nextTitle, unlocked } from './kinds.js';
import { View, GOOD, BAD } from './view.js';
import { COATS } from './dinos.js';
import { icon } from './icons.js';
import * as Sound from './sound.js';

const $ = id => document.getElementById(id), hud = $('hud'), screen = $('screen'), stick = $('stick');
const save = { best: 0, eaten: 0, games: 0, kind: 'rex', colors: {}, tips: [], sound: true };
let game, view, island, mode = 'menu', pick = 0, E = {}, speed = 1, endAt = 0;
const input = { keys: new Set(), mouse: null, useMouse: false, down: false, runBtn: false, stick: null };

function store() { GameProgress.save('felix', 'dino-chomp', save); }
const make = (html, box) => { box.innerHTML = html; const out = {}; for (const e of box.querySelectorAll('[data-e]')) out[e.dataset.e] = e; return out; };
function toast(text, loud, time = 2600) { const box = $('toasts'), t = document.createElement('div'); t.className = 'toast' + (loud ? ' loud' : ''); t.textContent = text; while (box.children.length > 1) box.firstChild.remove(); box.append(t); setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, time); }
// A tip is only shown the first time it helps.
function tip(id, text) { if (save.tips.includes(id)) return; save.tips.push(id); toast(text, false, 4200); }
const touchy = () => document.body.classList.contains('touch');

// ---------- Picking a dinosaur ----------
const needText = need => need.best ? `Reach size ${need.best} to unlock` : `Eat ${need.eaten} dinosaurs to unlock`;
function menu() {
  mode = 'menu'; hud.hidden = true; document.body.classList.remove('fear'); $('toasts').replaceChildren();
  pick = Math.max(0, KIND_IDS.indexOf(save.kind)); view.clear();
  game = new Game(island, {}); const p = game.player, at = SHOW; Object.assign(p, { x: at[0], z: at[1], dir: .75, want: .75, safe: 0 }); game.dinos = [p]; game.meat = []; game.treats = []; game.king = null; view.cut = true;
  E = make(`<h1 class="title">Dino Chomp</h1>
    <div class="corner"><a class="tool" href="../" aria-label="Back to Felix's games">${icon('home')}</a><button class="tool" data-e="sound" aria-label="Sound"></button><button class="tool" data-e="help" aria-label="How to play">${icon('help')}</button></div>
    <section class="panel pick"><div class="who"><button data-e="prev" aria-label="Last dinosaur">${icon('left')}</button><h1 data-e="name"></h1><button data-e="next" aria-label="Next dinosaur">${icon('right')}</button></div>
    <div class="dots" data-e="dots"></div><div class="facts" data-e="facts"></div><div class="colors" data-e="colors"></div><button class="btn go" data-e="go">Play</button><p class="best" data-e="best"></p></section>`, screen);
  E.prev.onclick = () => choose(pick - 1); E.next.onclick = () => choose(pick + 1); E.go.onclick = () => { Sound.wake(); if (save.games) start(); else help(start); }; E.help.onclick = () => help(); soundButton();
  E.dots.replaceChildren(...KIND_IDS.map((id, i) => { const b = document.createElement('button'), open = unlocked(id, save); b.innerHTML = icon(open ? 'foot' : 'lock'); b.className = open ? '' : 'no'; b.ariaLabel = open ? KINDS[id].name : 'Locked dinosaur'; b.onclick = () => choose(i); return b; }));
  E.best.textContent = save.games ? `Biggest ever: ${save.best}  ·  Dinosaurs eaten: ${save.eaten}` : 'Eat smaller dinosaurs. Run from bigger ones!';
  choose(pick, true);
}
const SHOW = [2, 12];
function soundButton() { E.sound.innerHTML = icon(Sound.isOn() ? 'sound' : 'mute'); E.sound.onclick = () => { Sound.turn(!Sound.isOn()); save.sound = Sound.isOn(); Sound.wake(); store(); soundButton(); }; }
function choose(i, quiet) {
  pick = (i + KIND_IDS.length) % KIND_IDS.length; const id = KIND_IDS[pick], k = KINDS[id], open = unlocked(id, save), p = game.player; if (!quiet) { Sound.wake(); Sound.play('tap'); }
  if (open) save.kind = id; const color = save.colors[id] || 0;
  const fresh = new Dino(id, 3.4, p.x, p.z, color); p.id = fresh.id; p.kind = id; p.color = color; p.size(3.4); view.body(p).mystery(!open); view.body(p).size = p.scale * (quiet ? 1 : .8); p.act = 0;
  E.name.textContent = open ? k.name : '???'; [...E.dots.children].forEach((b, j) => b.classList.toggle('on', j === pick)); E.dots.children[pick].ariaCurrent = 'true';
  E.facts.className = 'facts' + (open ? '' : ' lock'); E.facts.innerHTML = open ? `<i>${icon(k.icon)}</i><div><b>${k.power}</b><p>${k.about}</p></div>` : `<i>${icon('lock')}</i><div><b>${needText(k.need)}</b><p>${k.need.best ? `Your biggest so far is ${save.best}.` : `You have eaten ${save.eaten} so far.`}</p></div>`;
  E.colors.hidden = !open; E.colors.replaceChildren(...k.colors.map((c, j) => { const b = document.createElement('button'), q = COATS[c]; b.style.background = `linear-gradient(135deg,${q[0]} 50%,${id === 'magma' ? q[2] : q[3]} 50%)`; b.ariaLabel = `Color ${j + 1}`; b.ariaPressed = j === color; b.onclick = () => { save.colors[id] = j; choose(pick); }; return b; }));
  E.go.disabled = !open; E.go.textContent = open ? 'Play' : 'Locked';
}
function help(then) {
  const box = document.createElement('div'); box.className = 'mid'; const t = touchy();
  box.innerHTML = `<section class="panel card"><h1>How to play</h1><div class="how">
    <p><b style="color:${GOOD}">3</b>A green number means it is smaller than you. Eat it!</p><p><b style="color:${BAD}">9</b>A red number means it is bigger than you. Stay away!</p>
    <p><b>${icon('foot')}</b>${t ? 'Slide your finger anywhere to walk.' : 'Point the mouse where you want to go, or use the arrow keys.'}</p><p><b>${icon('run')}</b>${t ? 'Hold the blue button to run.' : 'Hold the mouse button or Shift to run.'}</p>
    <p><b>${icon('fire')}</b>${t ? 'Tap the orange button for your special power.' : 'Press Space for your special power.'}</p><p><b>${icon('leaf')}</b>Hide in tall ferns while you are small.</p></div><button class="btn go">Got it</button></section>`;
  box.querySelector('button').onclick = () => { Sound.wake(); Sound.play('tap'); box.remove(); then?.(); }; screen.append(box);
}

// ---------- Playing ----------
function start() {
  Sound.play('level'); const id = save.kind; screen.replaceChildren(); $('toasts').replaceChildren(); view.clear(); input.down = input.runBtn = false; input.useMouse = false; input.stick = null; stick.hidden = true;
  game = new Game(island, { kind: id, color: save.colors[id] || 0 }); game.before = { ...save }; view.cut = true; view.zoom = 9; mode = 'play'; speed = 1; save.games++; store(); drawHud();
  toast('Eat the green ones!', true, 1900);
}
function drawHud() {
  const k = KINDS[game.player.kind]; hud.hidden = false;
  E = make(`<div class="tl"><button class="tool" data-e="pause" aria-label="Pause">${icon('pause')}</button><div class="size"><div><b data-e="size"></b><span data-e="title"></span></div><div class="bar"><i data-e="bar"></i></div></div></div>
    <div class="chief"><h2>Biggest dinosaurs</h2><div data-e="list"></div></div>
    <div class="acts"><button class="act run" data-e="run" aria-label="Run"><em>Shift</em>${icon('run')}</button><button class="act power" data-e="power" aria-label="${k.power}"><em>Space</em>${icon(k.icon)}</button></div>`, hud);
  E.pause.onclick = pause; const hold = (b, on, off) => { b.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); try { b.setPointerCapture(e.pointerId); } catch {} b.classList.add('down'); on(); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { b.classList.remove('down'); off?.(); }; };
  hold(E.run, () => { input.runBtn = true; }, () => { input.runBtn = false; }); hold(E.power, power); E.power.onclick = e => { if (!e.detail) power(); };
}
let listAt = 0;
function updateHud(now) {
  const p = game.player, next = nextTitle(p.n), t = titleAt(p.n), set = (e, v) => { if (e.textContent !== v) e.textContent = v; };
  set(E.size, `Size ${p.level}`); set(E.title, t[1]); E.bar.style.width = `${next ? (p.n - t[0]) / (next[0] - t[0]) * 100 : 100}%`;
  const rest = KINDS[p.kind].rest; E.power.style.setProperty('--fill', `${1 - p.power / rest}turn`); E.power.classList.toggle('off', p.power > 0); E.power.classList.toggle('ready', !p.power);
  E.run.style.setProperty('--fill', `${p.chili ? 1 : p.run / RUN_TIME}turn`); E.run.classList.toggle('off', p.winded);
  if (now < listAt) return; listAt = now + 400; const row = (d, i) => { const e = document.createElement('p'), n = document.createElement('span'), b = document.createElement('b'); e.append(`${i}.`, n, b); n.textContent = d.name; b.textContent = d.level; if (d === p) e.className = 'me'; return e; };
  const rows = game.best.map((d, i) => row(d, i + 1)); if (!game.best.includes(p) && !game.over) rows.push(row(p, p.rank)); E.list.replaceChildren(...rows);
}
function power() { if (mode !== 'play') return; Sound.wake(); if (!game.usePower() && !game.over) Sound.play('no', 0, .3); }
function pause() {
  if (mode !== 'play' || game.over) return; mode = 'pause'; Sound.play('tap'); document.body.classList.remove('fear');
  const e = make(`<div class="mid"><section class="panel card"><h1>Paused</h1><button class="btn go" data-e="go">Keep playing</button><div class="row"><button class="btn" data-e="menu">Pick a dinosaur</button><button class="btn" data-e="sound"></button></div></section></div>`, screen);
  const label = () => { e.sound.textContent = Sound.isOn() ? 'Sound: on' : 'Sound: off'; }; label(); e.sound.onclick = () => { Sound.turn(!Sound.isOn()); save.sound = Sound.isOn(); store(); label(); }; e.go.onclick = resume; e.menu.onclick = () => { record(); menu(); };
}
function resume() { if (mode !== 'pause') return; screen.replaceChildren(); mode = 'play'; Sound.wake(); input.down = input.runBtn = false; }

function record() { if (game.saved) return; game.saved = true; const p = game.player; save.best = Math.max(save.best, Math.floor(p.top)); save.eaten += p.eaten; store(); }
function lost() {
  mode = 'over'; const was = game.before, p = game.player, by = p.dead; record(); hud.hidden = true; stick.hidden = true; $('toasts').replaceChildren();
  const fresh = KIND_IDS.filter(id => !unlocked(id, was) && unlocked(id, save)), top = Math.floor(p.top), goal = KIND_IDS.find(id => !unlocked(id, save));
  const e = make(`<div class="mid"><section class="panel card"><h1 data-e="head"></h1><div class="score"><div><b>${top}</b>your size</div><div><b>${p.eaten}</b>eaten</div><div><b>${save.best}</b>biggest ever</div></div>
    ${top > was.best && was.games ? '<p class="record">New record!</p>' : ''}${fresh.map(id => `<div class="new">New dinosaur: ${KINDS[id].name}!<button class="btn" data-e="as_${id}">Play as ${KINDS[id].name}</button></div>`).join('')}
    ${!fresh.length && goal ? `<p>${KINDS[goal].need.best ? `Reach size ${KINDS[goal].need.best}` : `Eat ${KINDS[goal].need.eaten - save.eaten} more dinosaurs`} to unlock a new dinosaur.</p>` : ''}
    <button class="btn go" data-e="go">Play again</button><button class="btn" data-e="menu">Pick a dinosaur</button></section></div>`, screen);
  e.head.textContent = `${by.name} the ${KINDS[by.kind].name} ate you!`; e.go.onclick = start; e.menu.onclick = menu; for (const id of fresh) e['as_' + id].onclick = () => { save.kind = id; start(); };
  if (fresh.length) Sound.play('king'); else if (top > was.best) Sound.play('level');
}

// ---------- Things that just happened ----------
const MEATY = ['#e2574c', '#ff9a7a', '#fff1d6', '#ffd23e'];
const near = d => { const p = game.player, far = Math.hypot(d.x - p.x, d.z - p.z); return Math.max(0, 1 - far / (14 + p.scale * 9)); };
function react(e) {
  const p = game.player, deep = Math.min(1, p.scale / 7), plus = n => `+${n < 1 ? n.toFixed(1).replace('0.', '.') : Math.round(n * 10) / 10}`;
  if (e.type === 'chomp') { view.swallow(e.who, p); view.burst(e.who, e.who.scale, MEATY, 12); view.word(e.who, plus(e.worth), GOOD, 1 + Math.min(.6, e.worth / p.n * 6)); view.shake(.18); Sound.play('chomp', deep); p.pulse = 1; if (e.who.n > p.n * .6 && Math.random() < .16) setTimeout(() => { if (mode === 'play' && !game.over) { Sound.play('burp'); view.word(p, 'BURP!', '#c8f04a', 1.2); } }, 500); if (p.eaten === 3) tip('grow', 'Every bite makes you bigger. Try bigger dinner next!'); }
  else if (e.type === 'snack') { Sound.play('snack'); p.pulse = .5; }
  else if (e.type === 'wildchomp') { view.swallow(e.at, e.who); if (near(e.at)) { view.burst(e.at, e.at.scale, MEATY, 8); Sound.play('chomp', .5, .2); } }
  else if (e.type === 'cook') { view.burst(e.who, e.who.scale, ['#ffdf5a', '#ff8a1f', '#6b5a50'], 14, true); view.word(e.who, 'Cooked!', '#ff9a2f', .9); Sound.play('snack'); }
  else if (e.type === 'grow') {
    const t = titleAt(e.level), old = titleAt(e.was); if (t !== old) { toast(`${t[1]}!`, true); Sound.play('level'); view.shock(p, p.scale * 4, '#ffd23e'); view.burst(p, p.scale, ['#ffd23e', '#fff6b0', '#ff8a1f'], 24, true); if (t[0] === 25) tip('trees', 'Soon you will be big enough to knock down trees!'); } else Sound.play('grow');
    for (const id of KIND_IDS) { const n = KINDS[id].need?.best; if (n && e.was < n && e.level >= n && save.best < n && !(game.told ||= {})[id]) { game.told[id] = 1; setTimeout(() => toast(`You unlocked ${KINDS[id].name}!`, false, 3600), 1500); } }
  } else if (e.type === 'hunt') { Sound.play('alarm', 0, 1.2); Sound.play('growl', Math.min(1, e.who.scale / 7), .8); tip('hunt', touchy() ? 'You are being chased! Hold the blue button to run.' : 'You are being chased! Hold the mouse button or Shift to run.'); }
  else if (e.type === 'lost') tip('lost', 'You got away! Hunters get tired after a while.');
  else if (e.type === 'hide') { Sound.play('hide'); view.word(p, 'Hidden!', '#8ff08a', .9); if (save.tips.includes('hide')) return; tip('hide', 'Bigger dinosaurs can’t see you in the ferns.'); }
  else if (e.type === 'treat') { Sound.play('treat'); view.burst(p, p.scale, { gold: ['#ffd23e', '#fff6b0'], chili: ['#ff5a2f', '#ffd23e'], shield: ['#6fd0ff', '#ffffff'] }[e.kind], 18, true); view.word(p, { gold: 'Growth egg!', chili: 'Hot egg! Run!', shield: 'Bubble shield!' }[e.kind], '#fff', 1.1); if (e.kind === 'shield') tip('shield', 'The bubble saves you from one bite.'); }
  else if (e.type === 'topple') { const n = near(e.thing); if (e.thing.kind === 'rock' || e.thing.kind === 'mesa') { const big = e.thing.kind === 'mesa'; view.burst(e.thing, big ? 6 : 2, big ? ['#c9713c', '#e09a5a', '#a84a2a'] : ['#8d8a86', '#b5b1aa', '#6a6763'], big ? 26 : 14); e.thing.tilt = 2; e.thing.grown = 0; } else view.dust(e.thing, 2, 5); view.land.topple(e.thing); if (n) { Sound.play('crash', 0, .15); if (e.by === p) { view.shake(.2); tip('smash', 'Smash! Nothing gets in your way now.'); } } }
  else if (e.type === 'regrow') view.land.falling.add(e.thing);
  else if (e.type === 'ram') { view.burst(e.at, e.at.scale, ['#ffd23e', '#ffffff'], 16); view.word(e.at, 'BONK!', '#ffd23e', 1.4); view.shake(.7); Sound.play('clang'); Sound.play('quake', 0, .3); }
  else if (e.type === 'clang') { view.word(e.who, 'CLANG!', '#ffd23e', 1.3); view.burst(p, p.scale, ['#ffd23e', '#ffffff'], 14, true); view.shake(.5); Sound.play('clang'); }
  else if (e.type === 'shield') { view.word(p, 'Saved!', '#8fe0ff', 1.5); view.burst(p, p.scale * 1.4, ['#6fd0ff', '#ffffff'], 26, true); view.shock(p, p.scale * 4, '#6fd0ff'); view.shake(.6); Sound.play('clang'); }
  else if (e.type === 'goo') { view.burst(e.at, e.at.scale, ['#b6ff2e', '#7fd01a'], 10); Sound.play('splat'); }
  else if (e.type === 'king') { toast('You are the biggest!', true, 3000); Sound.play('king'); view.burst(p, p.scale, ['#ffd23e', '#fff6b0'], 30, true); }
  else if (e.type === 'power') powerShow(e.kind, p);
  else if (e.type === 'lose') { view.swallow(p, e.by); view.burst(p, p.scale, MEATY, 20); view.shake(1); Sound.play('chomp', 1); Sound.play('roar', Math.min(1, e.by.scale / 7), .1); Sound.play('lose'); document.body.classList.remove('fear'); speed = .35; endAt = performance.now() + 1700; if (navigator.vibrate) try { navigator.vibrate(120); } catch {} }
}
function powerShow(kind, p) {
  const s = p.scale;
  ({ rex: () => { Sound.play('roar', Math.min(1, .25 + s / 8)); view.shake(.9); for (let i = 0; i < 3; i++) setTimeout(() => view.shock(p, 7 + s * 5.5, '#fff1b8', .8), i * 130); view.word(p, 'ROAAAR!', '#ff9a2f', 1.7, 1.4); }, raptor: () => { Sound.play('whoosh'); view.dust(p, s * 1.4, 8); }, trike: () => { Sound.play('charge'); view.dust(p, s * 1.5, 10); }, dilo: () => Sound.play('goo'), ankylo: () => { Sound.play('armor'); view.shock(p, s * 3, '#ffb43a'); },
    stego: () => { Sound.play('whoosh'); Sound.play('clang'); view.shock(p, 1.5 + s * 2.6, '#ffffff', .5); view.shake(.4); }, spino: () => Sound.play('gulp'), brachio: () => setTimeout(() => { Sound.play('quake'); view.shake(1.2); for (let i = 0; i < 3; i++) setTimeout(() => view.shock(p, 5 + s * 3.8, '#e8d3a0', .7), i * 110); view.burst(p, s * 1.3, ['#a88a5a', '#d9c79c', '#7a6240'], 26); }, 260), magma: () => { Sound.play('fire'); view.shake(.3); } })[kind]();
}

// ---------- Controls ----------
const KEYS = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ShiftLeft: 'run', ShiftRight: 'run' };
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return; Sound.wake();
  if (mode === 'menu') { if (e.code === 'ArrowLeft') choose(pick - 1); else if (e.code === 'ArrowRight') choose(pick + 1); else if (e.code === 'Enter' && document.activeElement === document.body && !screen.querySelector('.mid')) E.go.click(); return; }
  if (e.code === 'Escape' || e.code === 'KeyP') { if (mode === 'pause') resume(); else pause(); return; } if (mode === 'over' && e.code === 'Enter' && document.activeElement === document.body) return start(); if (mode !== 'play') return;
  if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) power(); } const k = KEYS[e.code]; if (k) { input.keys.add(k); if (k !== 'run') input.useMouse = false; e.preventDefault(); }
});
addEventListener('keyup', e => { const k = KEYS[e.code]; if (k) input.keys.delete(k); });
addEventListener('blur', () => { input.keys.clear(); input.down = false; });
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); Sound.sleep(); store(); } else Sound.wake(); });
addEventListener('pointerdown', e => {
  Sound.wake(); document.body.classList.toggle('touch', e.pointerType !== 'mouse'); if (mode !== 'play' || e.target.closest?.('button,a')) return;
  if (e.pointerType === 'mouse') { if (e.button === 2) power(); else { input.down = true; input.useMouse = true; input.mouse = [e.clientX, e.clientY]; } }
  else if (!input.stick) { input.stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; stick.hidden = false; stick.style.left = e.clientX + 'px'; stick.style.top = e.clientY + 'px'; knob(); }
});
const knob = () => { stick.firstChild.style.transform = `translate(${input.stick.dx}px,${input.stick.dy}px)`; };
addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 1) input.useMouse = true; input.mouse = [e.clientX, e.clientY]; }
  const s = input.stick; if (s && s.id === e.pointerId) { let dx = e.clientX - s.x, dy = e.clientY - s.y; const l = Math.hypot(dx, dy); if (l > 52) { dx *= 52 / l; dy *= 52 / l; } s.dx = dx; s.dy = dy; knob(); }
});
const up = e => { if (e.pointerType === 'mouse') input.down = false; if (input.stick?.id === e.pointerId) { input.stick = null; stick.hidden = true; } };
addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('contextmenu', e => e.preventDefault());
for (const t of ['gesturestart', 'dblclick']) addEventListener(t, e => e.preventDefault());
function steer() {
  const p = game.player, k = input.keys; let dx = (k.has('r') ? 1 : 0) - (k.has('l') ? 1 : 0), dy = (k.has('d') ? 1 : 0) - (k.has('u') ? 1 : 0), go = !!(dx || dy);
  if (input.stick) { ({ dx, dy } = input.stick); go = Math.hypot(dx, dy) > 9; } else if (!go && input.useMouse && input.mouse) { const [x, y] = view.spot(p.x, p.scale * .5, p.z); dx = input.mouse[0] - x; dy = (input.mouse[1] - y) / .78; go = Math.hypot(dx, dy) > 34; }
  p.go = go; if (go) p.want = Math.atan2(dx, dy); p.wantRun = input.runBtn || input.down || k.has('run');
}

// ---------- The clock ----------
let last = 0, tread = 0;
function frame(now) {
  requestAnimationFrame(frame); const ms = now - last; last = now; const dt = Math.min(.05, ms / 1000); if (ms < 200) view.watch(ms);
  const p = game.player;
  if (mode === 'menu') { game.time += dt; p.dir = .75 + Math.sin(now / 2600) * .45; p.want = p.dir; p.gape = Math.max(0, Math.sin(now / 1300) * 3 - 2); view.draw(game, dt, { menu: true }); Sound.music(false, 0); return; }
  if (mode !== 'pause') {
    if (!game.over) steer(); game.step(dt * speed); for (const e of game.events) react(e); game.events.length = 0;
    if (!game.over) {
      let fear = 0; for (const d of game.dinos) if (d.mind.foe === p && d.mind.todo === 'hunt' && canEat(d, p)) fear = Math.max(fear, near(d)); document.body.classList.toggle('fear', fear > .25); Sound.music(true, fear > .15 ? 1 : 0); updateHud(now);
      const beat = Math.floor(p.step * (4.2 / Math.PI)); if (beat !== tread) { tread = beat; if (p.scale > 2.6 && !p.wet) { Sound.play('thud', p.scale / 9, .1); if (p.scale > 4.5) view.shake(.06 + p.running * .06); } }
    } else { Sound.music(false, 0); if (mode === 'play' && now > endAt) lost(); }
  }
  view.draw(game, mode === 'pause' ? 0 : dt * (game.over ? speed : 1));
}

(async () => {
  if (matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch');
  const [old] = await Promise.all([GameProgress.load('felix', 'dino-chomp'), document.fonts?.load('20px "Lilita One"').catch(() => {})]);
  if (old && typeof old === 'object') Object.assign(save, old, { colors: old.colors || {}, tips: old.tips || [] }); if (!KINDS[save.kind] || !unlocked(save.kind, save)) save.kind = 'rex'; Sound.turn(save.sound !== false);
  island = new Island();
  try { view = new View($('view'), $('over'), island); } catch (e) { console.error(e); $('wait').textContent = 'This device can’t show the dinosaurs. Try a newer tablet or computer.'; return; }
  menu(); document.body.classList.remove('loading'); requestAnimationFrame(t => { last = t; frame(t); });
})();
