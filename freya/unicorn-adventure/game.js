(() => {
  const A = Art, FX = Sound.fx, $ = s => document.querySelector(s);
  const stage = $('#stage'), caption = $('#caption'), bag = $('#bag'), point = $('#point'), starBar = $('#stars');
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const mix = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- progress ----------
  // chapter: 0 = new game, 1-5 = the scene to pick up from. princess / unicorn: which look was chosen.
  const fresh = () => ({ v: 1, chapter: 0, princess: 0, unicorn: 0, finished: 0 });
  let me = fresh();
  const whole = (n, max) => Number.isInteger(n) && n >= 0 && n <= max ? n : 0;
  const load = async () => {
    try {
      const d = await Promise.race([window.GameProgress?.load('freya', 'unicorn-adventure'), wait(4000)]);
      if (d && d.v === 1) me = { v: 1, chapter: whole(d.chapter, 5), princess: whole(d.princess, 2), unicorn: whole(d.unicorn, 2), finished: whole(d.finished, 9999) };
    } catch { /* play on without saved progress */ }
  };
  const save = async () => { try { await window.GameProgress?.save('freya', 'unicorn-adventure', { ...me }); } catch { /* play on */ } };

  // ---------- talking ----------
  let talkId = 0, lastSaid = [], hintLevel = 0, idle;
  const say = (...ids) => talk(ids, false);
  // Like say, but taps work again as soon as the last line, the question, begins.
  const ask = (...ids) => talk(ids, true);
  const talk = async (ids, question) => {
    const mine = ++talkId;
    lastSaid = ids;
    clearTimeout(idle);
    for (const id of ids) {
      while (document.hidden) await wait(300);   // the story pauses when the tablet is put down
      if (mine !== talkId) return false;
      const [who, text] = LINES[id];
      if (question && id === ids[ids.length - 1]) busy = false;
      const name = { luna: 'Luna', giraffe: 'Gigi', frog: 'Freddy', owl: 'Oliver', bunny: 'Bunny', turtle: 'Turtle' }[who];
      caption.textContent = '';
      if (name) { const b = document.createElement('b'); b.textContent = name + ': '; caption.append(b); }
      caption.append(text);
      await Sound.speak(id, who, text);
      if (mine !== talkId) return false;       // something newer is being said
    }
    restIdle();
    return true;
  };
  const restIdle = () => { clearTimeout(idle); idle = setTimeout(() => { if (!busy && !document.hidden) hint(); }, 13000); };

  // ---------- pointing at things ----------
  const el = id => stage.querySelector(`[data-h="${id}"]`);
  const middle = e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  let pointedAt = null;
  const pointAt = e => { pointedAt = e; point.hidden = !e; if (e) { const [x, y] = middle(e); point.style.left = x + 'px'; point.style.top = y + 'px'; } };
  addEventListener('resize', () => pointAt(pointedAt?.isConnected ? pointedAt : null));

  // First hint says the question again. After that, or after two misses, it also shows where to tap.
  const hint = () => {
    const h = scene.hint?.();
    if (!h) return;
    hintLevel++;
    if (hintLevel > 1 && h.show) pointAt(h.show());
    say(...h.say);
  };
  const step = () => { hintLevel = 0; pointAt(null); };
  const miss = () => { hintLevel++; FX.no(); if (hintLevel >= 2) { const h = scene.hint?.(); if (h?.show) pointAt(h.show()); } };

  // ---------- bag ----------
  let held = [], chosen = null;
  const icon = inner => `<svg viewBox="-62 -62 124 124" aria-hidden="true">${inner}</svg>`;
  const drawBag = () => {
    bag.hidden = !held.length;
    bag.innerHTML = held.map(h => `<button data-i="${h.id}" class="${chosen === h.id ? 'sel' : ''}" aria-pressed="${chosen === h.id}" aria-label="${h.name}">${icon(h.art)}</button>`).join('');
  };
  const take = (id, name, art) => { held.push({ id, name, art }); chosen = null; drawBag(); FX.pick(); };
  const choose = id => { chosen = id; drawBag(); };
  const drop = id => { held = held.filter(h => h.id !== id); if (chosen === id) chosen = null; drawBag(); };
  const emptyBag = () => { held = []; chosen = null; drawBag(); };

  // Tap a thing then a place, or drag it there: both work.
  let drag = null;
  bag.addEventListener('pointerdown', e => {
    const b = e.target.closest('button');
    if (!b || busy) return;
    e.preventDefault();
    choose(b.dataset.i); FX.tap(); restIdle();
    drag = { id: b.dataset.i, x: e.clientX, y: e.clientY, pointer: e.pointerId, ghost: null };
  });
  bag.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !busy && e.detail === 0) choose(b.dataset.i); });   // keyboard
  addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.pointer) return;
    if (!drag.ghost && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 14) {
      drag.ghost = document.createElement('div');
      drag.ghost.className = 'ghost';
      drag.ghost.innerHTML = icon(held.find(h => h.id === drag.id).art);
      document.body.append(drag.ghost);
    }
    if (drag.ghost) drag.ghost.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
    if (drag.ghost) { drag.ghost.style.left = 0; drag.ghost.style.top = 0; }
  });
  const endDrag = e => {
    if (!drag || e.pointerId !== drag.pointer) return;
    const d = drag; drag = null;
    if (!d.ghost) return;
    d.ghost.remove();
    if (e.type === 'pointerup') { const t = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-h]'); if (t) tap(t.dataset.h); }
  };
  addEventListener('pointerup', endDrag);
  addEventListener('pointercancel', endDrag);

  // ---------- scenes ----------
  let scene = {}, busy = true, lockId = 0;
  // hot spot with a generous invisible pad so small fingers don't miss
  const hot = (id, label, x, y, r, inner, dy = 0) =>
    `<g data-h="${id}" role="button" tabindex="0" aria-label="${label}" transform="translate(${x} ${y})"><ellipse cy="${dy}" rx="${r}" ry="${r}" fill="#fff" opacity="0"/>${inner}</g>`;
  const draw = inner => { stage.innerHTML = A.defs + inner; };
  const scenes = {};
  const go = async n => {
    const mine = ++lockId;
    busy = true;
    step(); emptyBag(); caption.textContent = '';
    stage.classList.add('fade');
    await wait(360);
    if (n >= 1 && n <= 5) { me.chapter = n; save(); }
    scene = scenes[n]();
    draw(scene.art);
    drawStars(n === 0 ? -1 : n === 5 ? 3 : Math.max(0, n - 2));
    $('#again').hidden = n === 0;
    stage.classList.remove('fade');
    if (me.finished) busy = false;      // she knows the story by now, so let her tap straight away
    await scene.start();
    if (mine !== lockId) return;
    busy = false;
    restIdle();
  };
  // Runs a little scripted moment while taps are paused.
  const act = async fn => { const mine = ++lockId; busy = true; pointAt(null); clearTimeout(idle); try { await fn(); } finally { if (mine === lockId) { busy = false; restIdle(); } } };

  const tap = id => {
    if (busy) return;
    Sound.wake();
    Sound.fetchAll(Object.keys(LINES));
    pointAt(null);
    restIdle();
    if (id === 'luna' && !scene.ownLuna) { FX.boing(); bounce('luna'); hint(); return; }
    if (id === 'freya') { FX.boing(); bounce('freya'); return; }
    if (chosen && scene.use && scene.use(chosen, id) !== false) return;
    scene.tap(id);
  };
  stage.addEventListener('click', e => { const t = e.target.closest('[data-h]'); if (t) tap(t.dataset.h); else scene.sky?.(e); });
  stage.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const t = e.target.closest('[data-h]'); if (t) { e.preventDefault(); tap(t.dataset.h); } });

  // ---------- movement ----------
  // Moves go on an inner wrapper so they never fight the element's own position.
  const anim = (node, frames, ms, easing = 'ease-in-out', keep = true) => {
    if (!node) return Promise.resolve();
    const a = node.animate(frames, { duration: calm ? 1 : ms, easing, fill: keep ? 'forwards' : 'none' });
    return Promise.race([a.finished.catch(() => {}), wait(ms + 400)]);
  };
  const inner = id => el(id)?.querySelector('.body');
  const bounce = id => anim(inner(id), [{ transform: 'none' }, { transform: 'translateY(-46px)' }, { transform: 'none' }], 480, 'ease-out', false);
  const wiggle = id => anim(inner(id), [0, 7, -7, 5, 0].map(d => ({ transform: `rotate(${d}deg)` })), 450, 'ease', false);
  const body = s => `<g class="body">${s}</g>`;

  const drawStars = n => {
    starBar.hidden = n < 0;
    starBar.innerHTML = [0, 1, 2].map(i => `<svg viewBox="0 0 100 100" class="${i < n ? 'on' : ''}"><path d="M50 4l14 30 32 4-24 23 7 33-29-17-29 17 7-33L4 38l32-4z"/></svg>`).join('');
  };
  const fly = async (from, toNode, r = 34) => {
    const [x, y] = middle(from), [X, Y] = middle(toNode), d = document.createElement('div');
    d.className = 'fly';
    d.innerHTML = `<svg viewBox="-62 -62 124 124">${A.magicStar(r)}</svg>`;
    document.body.append(d);
    from.style.opacity = 0;
    FX.star();
    await anim(d, [{ transform: `translate(${x}px,${y}px) scale(1)` }, { transform: `translate(${(x + X) / 2}px,${Math.min(y, Y) + 90}px) scale(2.2) rotate(180deg)` }, { transform: `translate(${X}px,${Y}px) scale(.5) rotate(360deg)` }], 1500);
    d.remove();
  };
  const winStar = async (id, n) => { await fly(el(id), starBar.children[n - 1]); drawStars(n); FX.yes(); };

  const princess = (x, y, s = 1) => hot('freya', 'Princess', x, y, 90, `<g class="walk">${body(`<g transform="scale(${s})"><g class="breathe">${A.princess(me.princess)}</g></g>`)}</g>`, -150);
  const luna = (x, y, s = 1, shiny = false) => hot('luna', 'Luna the unicorn. Tap for help', x, y, 130, `<g class="walk">${body(`<g transform="scale(${s})"><g class="breathe">${A.unicorn(me.unicorn, shiny)}</g></g>`)}</g>`, -170);
  const still = (x, y, s, art) => `<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
  const arrow = (x, y) => `<g class="exit" style="display:none">${hot('next', 'Go on', x, y, 95, A.arrow())}</g>`;
  const showArrow = () => { stage.querySelector('.exit').style.display = ''; step(); };

  // ----- 0. title and choosing -----
  scenes[0] = () => {
    const starting = me.chapter > 0;
    let mode = 'title';
    const backdrop = A.sky('title') + `<circle cx="1330" cy="180" r="66" fill="#fff4c4"/>` + A.cloud(260, 250, 1.3, .8) + A.cloud(1180, 330, 1, .7) +
      A.hill(300, 960, 760, 300, '#9d7be0') + A.hill(1400, 980, 800, 330, '#8a68d2') + still(800, 700, 1.02, A.castle()) +
      A.ground(690, '#8fdc86', '#5dbb6b') + `<path d="M752 696C740 760 620 800 560 1000L200 3400H1500L1080 1000C1000 820 850 770 848 696Z" fill="#ffe2ae"/>`;
    const title = backdrop + still(330, 850, 1.05, A.princess(me.princess)) + still(1240, 850, 1.05, A.unicorn(me.unicorn, true)) +
      A.flowers([[110, 780, 1.2, '#ff8fc4'], [560, 850, 1.2, '#fff'], [1080, 780, 1, '#ffd24a'], [1500, 800, 1.3, '#ff8fc4']]) +
      `<text x="800" y="215" text-anchor="middle" font-size="138" fill="#fff" stroke="#5a35b0" stroke-width="22" paint-order="stroke" stroke-linejoin="round">Unicorn</text>
       <text x="800" y="335" text-anchor="middle" font-size="112" fill="#ffe066" stroke="#5a35b0" stroke-width="22" paint-order="stroke" stroke-linejoin="round">Adventure</text>` +
      hot('play', 'Play', 800, 610, 125, `<g class="breathe"><circle cy="8" r="106" fill="#c9307c"/><circle r="106" fill="#ff5b9d" stroke="#fff" stroke-width="12"/><path d="M-30-52Q-34-58-26-56L56-6Q62 0 56 6L-26 56Q-34 58-30 52Z" fill="#fff" stroke="#fff" stroke-width="12" stroke-linejoin="round"/></g>`) +
      (starting ? hot('restart', 'Start a new story', 1010, 660, 65, `<circle cy="6" r="54" fill="#5a35b0"/><circle r="54" fill="#8f6be8" stroke="#fff" stroke-width="8"/><path d="M22-15A27 27 0 1 0 27 6" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M30-34V-8H4Z" fill="#fff"/>`) : '');
    const trio = (kind, art, s) => backdrop + [0, 1, 2].map(i => `<ellipse cx="${360 + i * 440}" cy="800" rx="170" ry="44" fill="#fff" opacity=".55"/>` +
      hot(kind + i, `${kind === 'p' ? 'Princess' : 'Unicorn'} ${i + 1}`, 360 + i * 440, 800, 200, body(`<g transform="scale(${s})"><g class="breathe">${art(i)}</g></g>`), -200)).join('');
    return {
      ownLuna: true, art: title,
      start: async () => {},
      hint: () => mode === 'title' ? null : { say: [mode], show: null },
      tap: id => {
        if (id === 'play' && starting) { FX.open(); return go(me.chapter); }
        if (id === 'play' || id === 'restart') { FX.open(); mode = 'pickPrincess'; draw(trio('p', A.princess, 1.45)); say(mode); return; }
        const n = +id[1];
        if (id[0] === 'p') { me.princess = n; act(async () => { FX.yes(); await bounce(id); mode = 'pickUnicorn'; draw(trio('u', i => still(-10, 0, 1, A.unicorn(i)), 1.2)); }).then(() => say(mode)); }
        else { me.unicorn = n; act(async () => { FX.yes(); await bounce(id); await go(1); }); }
      },
    };
  };

  // ----- 1. the garden gate: match the shape -----
  scenes[1] = () => {
    const lock = pick(['heart', 'star', 'moon']), spots = ['pot', 'bush', 'fountain'], keys = mix(['heart', 'star', 'moon']);
    const hidden = Object.fromEntries(spots.map((s, i) => [s, keys[i]]));
    let open = false;
    const hedge = '#3f9a55';
    const art = A.sky('day') + `<circle cx="180" cy="190" r="70" fill="#fff0a0"/>` + A.cloud(480, 240, 1.2) + A.cloud(1420, 210, 1) + A.hill(400, 700, 700, 200, '#a9e3a4') +
      still(330, 560, .85, A.castle()) + A.ground(560, '#9be48c', '#68c46c') +
      `<path d="M150 900C500 760 900 780 1140 700L1260 700C1300 800 900 860 700 1400H-100Z" fill="#ffe2ae"/>` +
      luna(1140, 700, 1) +
      // hedge wall with an archway
      `<path d="M860 710V400Q900 372 950 400Q990 372 1040 398V710ZM1360 710V398Q1410 372 1450 400Q1500 372 1560 400Q2200 372 3400 400V710Z" fill="${hedge}"/>
       <path d="M860 420Q900 392 950 420Q990 392 1040 418V398Q990 372 950 400Q900 372 860 400ZM1360 418Q1410 392 1450 420Q1500 392 1560 420Q2200 392 3400 420V400Q2200 372 1560 400Q1500 372 1450 400Q1410 372 1360 398Z" fill="#69c06a"/>
       ${[[900, 480], [980, 560], [920, 640], [1420, 470], [1520, 540], [1580, 460]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><circle r="17" fill="${i % 2 ? '#ff8fc4' : '#fff'}"/><circle r="6" fill="#ffd24a"/></g>`).join('')}` +
      hot('gate', 'The locked gate', 1200, 710, 60, `<g class="bars">${[-130, -90, -50, 50, 90, 130].map(x => `<path d="M${x} 0V-300" stroke="#b77be0" stroke-width="13" stroke-linecap="round"/>`).join('')}<path d="M-150-40H150M-150-215H150" stroke="#9a5cc8" stroke-width="15" stroke-linecap="round"/>
        <g transform="translate(0 -88) scale(.84)"><path d="M-34-44V-64A34 34 0 0 1 34-64V-44" fill="none" stroke="#e08a12" stroke-width="13"/><rect x="-66" y="-48" width="132" height="112" rx="26" fill="url(#gold)" stroke="#b86f0c" stroke-width="5"/><g transform="translate(0 9)" fill="#4a2a70">${A.shape[lock](35)}</g></g></g>`, -110) +
      `<path d="M1042 712V400A158 150 0 0 1 1358 400V712" fill="none" stroke="#fff" stroke-width="22"/><path d="M1052 712V400A148 140 0 0 1 1348 400V712" fill="none" stroke="#e3d0f2" stroke-width="7"/>` +
      hot('pot', 'A flower pot', 480, 745, 85, body(`${A.shadow(60)}<path d="M-48-66H48L36 0H-36Z" fill="#e0713f"/><rect x="-56" y="-82" width="112" height="24" rx="8" fill="#f28a55"/>${A.flowers([[-26, -78, 1.5, '#ff6fae'], [2, -82, 1.9, '#ffd24a'], [28, -78, 1.5, '#b18cff']])}`), -70) +
      hot('fountain', 'A fountain', 720, 660, 110, body(`${A.shadow(105)}<path d="M-105-50H105L88 0H-88Z" fill="#cdbfe6"/><ellipse cy="-50" rx="105" ry="22" fill="#e9e0f7"/><ellipse cy="-50" rx="88" ry="15" fill="#5cc3ee"/><rect x="-13" y="-150" width="26" height="102" fill="#cdbfe6"/><ellipse cy="-150" rx="54" ry="13" fill="#e9e0f7"/><path d="M0-156C-8-200-46-196-50-146M0-156C8-200 46-196 50-146M0-156V-196M-50-146V-56M50-146V-56" stroke="#8fdcf8" stroke-width="8" fill="none" stroke-linecap="round"/>`), -85) +
      hot('bush', 'A round bush', 1480, 780, 105, body(`${A.shadow(95)}<circle cx="-48" cy="-46" r="50" fill="#3f9a55"/><circle cx="50" cy="-46" r="50" fill="#3f9a55"/><circle cy="-76" r="60" fill="#4fb062"/><circle cx="-18" cy="-92" r="34" fill="#69c97a"/>${[[-50, -50], [30, -40], [6, -98], [58, -62], [-14, -52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#ff5b7f"/>`).join('')}`), -65) +
      princess(250, 860, .95) + hot('fly', 'A butterfly', 640, 330, 60, `<g class="drift">${A.butterfly()}</g>`) +
      A.flowers([[90, 690, 1.1, '#fff'], [600, 860, 1.3, '#ff8fc4'], [1330, 860, 1.2, '#ffd24a'], [1100, 850, 1.1, '#fff'], [60, 850, 1.3, '#b18cff']]) + arrow(1440, 560);
    const right = `key_${lock}`;
    return {
      ownLuna: true, art,
      start: async () => { await ask('garden1', 'garden2', 'garden3', `lock_${lock}`, 'gardenLook'); },
      hint: () => open ? { say: ['goPath'], show: () => el('next') }
        : held.some(h => h.id === right) ? { say: [`lock_${lock}`, 'useKey'], show: () => chosen === right ? el('gate') : bag.querySelector(`[data-i=${right}]`) }
        : { say: [`lock_${lock}`, 'gardenLook'], show: () => el(spots.find(s => hidden[s] === lock)) },
      tap: id => {
        if (id === 'next') return go(2);
        if (id === 'luna') { FX.boing(); bounce('luna'); return hint(); }
        if (id === 'fly') { FX.star(); return; }
        if (id === 'gate') { if (!open) { FX.tap(); say(`lock_${lock}`, ...(held.length ? [] : ['gardenLook'])); } return; }
        wiggle(id);
        const k = hidden[id];
        if (!k) { FX.boing(); return; }
        hidden[id] = null;
        take(`key_${k}`, `${k} key`, A.item.key(k));
        step();
        say(`key_${k}`, 'useKey');
      },
      use: (item, id) => {
        if (id !== 'gate' && id !== 'luna') return false;
        if (open) return false;
        if (item !== right) { choose(null); miss(); say(held.some(h => h.id === right) ? 'wrongKey' : 'wrongKeySearch'); return; }
        open = true;
        act(async () => {
          emptyBag(); FX.open();
          await anim(el('gate').querySelector('.bars'), [{ transform: 'none', opacity: 1 }, { transform: 'scaleX(.06)', opacity: 0 }], 900);
          el('gate').style.display = 'none';
          bounce('luna'); await say('gateOpen');
          showArrow(); await ask('goPath');
        });
      },
    };
  };

  // ----- 2. the meadow: who is tall, and what do giraffes eat? -----
  scenes[2] = () => {
    let hungry = false, done = false;
    const foods = mix(['leaves', 'fish', 'sock']), xs = [600, 760, 1330];
    const names = { leaves: 'Green leaves', fish: 'A fish', sock: 'A stripy sock' };
    const art = A.sky('noon') + `<circle cx="300" cy="200" r="78" fill="#fff3a6"/>` + A.cloud(620, 220, 1.1) + A.cloud(1000, 330, .8, .8) + A.hill(240, 720, 620, 210, '#ffe19a') + A.hill(1100, 740, 760, 200, '#ffd580') +
      A.roundTree(120, 600, .6, '#8fbf5a', '#acd670') + A.roundTree(560, 590, .45, '#8fbf5a', '#acd670') + A.ground(600, '#d9e67a', '#a9cf62') +
      hot('tree', 'A very tall tree', 1290, 690, 150, `<path d="M-34 6C-14-120-26-240-6-400H26C22-240 24-120 48 6Z" fill="#9a6238"/><path d="M8-300C40-370 90-380 120-420M2-330C-30-380-70-390-100-420" stroke="#9a6238" stroke-width="20" fill="none" stroke-linecap="round"/>
        <path d="M-210-430C-230-490-150-520-110-500C-80-560 60-570 90-510C140-540 240-510 230-440C210-390-190-390-210-430Z" fill="#4c9f4c"/><path d="M-190-450C-196-494-130-510-100-486C-70-540 50-546 80-494C130-516 200-496 206-456C120-430-110-430-190-450Z" fill="#74c25c"/>`, -440) +
      hot('star', 'A magic star', 1235, 196, 75, `<g class="twinkle">${A.magicStar(40)}</g>`) +
      hot('giraffe', 'Gigi the giraffe', 1050, 740, 135, body(`<g transform="scale(.72)">${A.giraffe()}</g>`), -220) +
      hot('bunny', 'A bunny', 700, 660, 80, body(still(0, 0, .82, A.bunny())), -70) +
      hot('turtle', 'A turtle', 1490, 730, 90, body(still(0, 0, .85, A.turtle())), -50) +
      foods.map((f, i) => hot(f, names[f], xs[i], 790, 72, body(`<ellipse cy="46" rx="58" ry="10" fill="#1d1440" opacity=".16"/>` + A.item[f]()))).join('') +
      luna(400, 800, .85) + princess(170, 860, .95) + A.flowers([[60, 690, 1, '#ff8fc4'], [880, 870, 1.2, '#fff'], [1540, 860, 1.3, '#ff9f5b'], [540, 690, .9, '#ff9f5b']]) + arrow(1470, 480);
    const askGigi = () => { hungry = true; step(); return say('giraffe1', 'giraffe2', 'meadowFood'); };
    return {
      art,
      start: () => ask('meadow1', 'meadow2'),
      hint: () => done ? { say: ['goPath'], show: () => el('next') } : !hungry ? { say: ['meadow1', 'meadow2'], show: () => el('giraffe') }
        : { say: ['meadowFood'], show: () => held.some(h => h.id === 'leaves') ? (chosen === 'leaves' ? el('giraffe') : bag.querySelector('[data-i=leaves]')) : el('leaves') },
      tap: id => {
        if (id === 'next') return go(3);
        if (done) { FX.boing(); if (id !== 'tree') bounce(id); return; }
        if (id === 'tree' || id === 'star') { FX.tap(); say('treeHigh', 'meadow2'); }
        else if (id === 'giraffe') { FX.boing(); askGigi(); }
        else if (id === 'bunny' || id === 'turtle') { FX.boing(); bounce(id); say(id); }
        else { el(id).style.display = 'none'; take(id, names[id], A.item[id]()); say(`got_${id}`, ...(hungry ? ['giveGigi'] : [])); }
      },
      use: (item, id) => {
        if (id !== 'giraffe') return false;
        if (item !== 'leaves') { choose(null); miss(); hungry = true; say(`no_${item}`, 'meadowFood'); return; }
        done = true;
        act(async () => {
          emptyBag(); FX.yes(); wiggle('giraffe');
          await say('yes_leaves');
          FX.boing();
          const g = el('giraffe');
          anim(g.querySelector('.neck'), [{ transform: 'none' }, { transform: 'scaleY(2.1) skewX(-10deg)' }], 1300);
          await anim(g.querySelector('.ghead'), [{ transform: 'none' }, { transform: 'translate(40px,-254px)' }], 1300);
          await winStar('star', 1);
          anim(g.querySelector('.neck'), [{ transform: 'scaleY(2.1) skewX(-10deg)' }, { transform: 'none' }], 900);
          await anim(g.querySelector('.ghead'), [{ transform: 'translate(40px,-254px)' }, { transform: 'none' }], 900);
          await say('star1');
          showArrow(); await ask('goPath');
        });
      },
    };
  };

  // ----- 3. the river: what comes next? -----
  scenes[3] = () => {
    const [a, b, c] = mix(['pink', 'purple', 'yellow']);
    const want = pick([[a, b, a, b, a, b], [a, b, a, b, a, b], [a, b, c, a, b, c]]);
    let at = 4, done = false;
    const X = i => 560 + i * 116, Y = 640;
    const slot = i => i < at ? `<g class="st" data-n="${i}">${A.stone(want[i])}</g>` : `<g class="st" data-n="${i}"><ellipse rx="54" ry="25" fill="#ffffff44" stroke="#fff" stroke-width="5" stroke-dasharray="14 11"/></g>`;
    const art = A.sky('river') + A.cloud(300, 230, 1.2) + A.cloud(1050, 260, 1) + A.hill(220, 600, 700, 220, '#8fd39a') + A.hill(1350, 620, 760, 250, '#7cc78c') + A.roundTree(130, 520, .8) + A.roundTree(330, 510, .55) + A.roundTree(1520, 520, .85) + A.roundTree(1330, 505, .5) +
      A.ground(520, '#8fdc7c', '#63bd68') +
      `<path d="M610 512C590 600 480 700 420 900C380 1200 380 2000 380 3400H1360C1360 2000 1360 1200 1330 900C1300 700 1170 600 1150 512Z" fill="#d9b67a"/><path d="M632 512C612 600 506 700 448 900C410 1200 410 2000 410 3400H1330C1330 2000 1330 1200 1302 900C1272 700 1148 600 1128 512Z" fill="url(#water)"/>
       <g stroke="#bfeaff" stroke-width="7" stroke-linecap="round" opacity=".6" class="drift"><path d="M720 545h60M930 565h80M680 730h70M1120 745h60M860 720h50M1160 850h60"/></g>` +
      want.map((_, i) => `<g transform="translate(${X(i)} ${Y})">${slot(i)}</g>`).join('') +
      hot('star', 'A magic star', 1420, 500, 75, A.magicStar(42)) +
      `<g transform="translate(1210 830)"><ellipse rx="78" ry="24" fill="#3f9e4c"/><path d="M0 0L70-20L76 6Z" fill="#2f86c4"/></g>` + hot('frog', 'Freddy Frog', 1200, 826, 80, body(still(0, 0, .85, A.frog())), -60) +
      `<path d="M560 846H1080Q1104 866 1080 886H560Q536 866 560 846Z" fill="#a8703f"/><ellipse cx="1082" cy="866" rx="15" ry="20" fill="#e3b983"/>` +
      ['pink', 'purple', 'yellow'].map((s, i) => hot(`c_${s}`, `${s} stone`, 660 + i * 160, 826, 78, body(still(0, 0, 1.15, A.stone(s))))).join('') +
      luna(330, 700, .8) + princess(130, 820, .95) + A.flowers([[60, 640, 1.1, '#ff8fc4'], [330, 850, 1.2, '#fff'], [1480, 820, 1.3, '#ffd24a'], [1540, 660, 1, '#ff8fc4']]) + arrow(1490, 270);
    const spot = i => stage.querySelector(`.st[data-n="${i}"]`);
    const sing = async () => {
      for (let i = 0; i < at; i++) {
        anim(spot(i), [{ transform: 'none' }, { transform: 'translateY(-22px)' }, { transform: 'none' }], 500, 'ease', false);
        FX.tap();
        if (!await say(`c_${want[i]}`)) return;
      }
      lastSaid = ['river3'];
      return ask('whatNext');
    };
    const hopOver = async (id, x0, y0, dx) => {
      const w = el(id).querySelector('.walk');
      let from = [0, 0];
      for (let i = 0; i <= 6; i++) {
        const to = i < 6 ? [X(i) - x0, Y + 4 - y0] : [1370 + dx - x0, 720 - y0];
        FX.boing();
        await anim(w, [{ transform: `translate(${from[0]}px,${from[1]}px)` }, { transform: `translate(${(from[0] + to[0]) / 2}px,${Math.min(from[1], to[1]) - 90}px)` }, { transform: `translate(${to[0]}px,${to[1]}px)` }], 400, 'linear');
        from = to;
      }
    };
    return {
      art,
      start: () => ask('river1', 'river2', 'river3'),
      hint: () => done ? { say: ['goPath'], show: () => el('next') } : { say: ['river3'], show: () => el(`c_${want[at]}`) },
      tap: id => {
        if (id === 'next') return go(4);
        if (id === 'frog') { FX.boing(); bounce('frog'); if (!done) act(sing); return; }
        if (done) return;
        if (id === 'star') { FX.tap(); say('river1', 'river3'); return; }
        if (id !== `c_${want[at]}`) {
          miss(); FX.splash();
          act(async () => { wiggle(id); await say('riverOops'); if (await sing() && hintLevel >= 2) pointAt(el(`c_${want[at]}`)); });
          return;
        }
        act(async () => {
          FX.yes();
          const s = spot(at); at++;
          s.outerHTML = slot(at - 1);
          await anim(spot(at - 1), [{ transform: 'translateY(170px) scale(1.2)' }, { transform: 'translateY(-60px)' }, { transform: 'none' }], 650);
          FX.splash(); step();
          if (at < 6) { await ask(id, 'riverNext'); lastSaid = ['river3']; return; }
          done = true;
          await say(id, 'riverYes');
          await Promise.all([hopOver('freya', 130, 820, 90), wait(700).then(() => hopOver('luna', 330, 700, -30))]);
          await winStar('star', 2);
          await say('star2');
          showArrow(); await ask('goPath');
        });
      },
    };
  };

  // ----- 4. the cave: what makes light, then follow the clues -----
  scenes[4] = () => {
    const order = mix(['pink', 'yellow', 'blue']), home = pick(order), clues = mix(order.filter(c => c !== home)).map(c => `not_${c}`);
    const things = mix(['lantern', 'umbrella', 'teapot']), names = { lantern: 'A lantern', umbrella: 'An umbrella', teapot: 'A teapot' };
    let lit = false, done = false;
    const cx = i => 860 + i * 215;
    const pine = (x, y, s, f) => still(x, y, s, `<rect x="-14" y="-40" width="28" height="44" fill="#3a2350"/><path d="M0-330L74-190H40L98-90H54L116-30H-116L-54-90H-98L-40-190H-74Z" fill="${f}"/>`);
    const art = A.sky('dusk') + `<g transform="translate(230 210)" fill="#fff4c4">${A.shape.moon(62)}</g>` +
      [[120, 160], [520, 120], [700, 250], [900, 160], [1500, 130], [1250, 190], [60, 330], [620, 380], [-200, 200], [1800, 240]].map(([x, y], i) => `<g transform="translate(${x} ${y})" fill="#fff" opacity=".85">${A.shape.star(6 + i % 3 * 3)}</g>`).join('') +
      A.hill(300, 760, 700, 260, '#4a3a8c') + pine(560, 620, .8, '#3a3280') + pine(20, 640, 1, '#3a3280') + A.ground(610, '#5aa67e', '#3f8268') +
      `<path d="M690 720C640 420 780 250 1060 235C1360 215 1580 330 1640 720Z" fill="#7b6fa6"/><path d="M690 720C660 520 700 400 800 320C770 440 770 590 800 720Z" fill="#9488bf"/><path d="M1130 232C1360 215 1580 330 1640 720H1560C1540 460 1400 290 1130 232Z" fill="#5f548b"/>
       ${pine(1640, 740, 1.1, '#2f5f5c')}` +
      hot('cave', 'A dark cave', 1075, 722, 270, `<path d="M-320 0C-340-240-190-370 0-370C200-370 340-240 320 0Z" fill="#1d1440"/><g class="light" opacity="0"><path d="M-320 0C-340-240-190-370 0-370C200-370 340-240 320 0Z" fill="url(#warm)"/><ellipse cy="-8" rx="310" ry="34" fill="#8a5a5e"/></g><g class="eyes" fill="#fff6c9"><circle cx="-150" cy="-170" r="9"/><circle cx="-122" cy="-170" r="9"/><circle cx="130" cy="-120" r="7"/><circle cx="152" cy="-120" r="7"/></g>`, -160) +
      `<g class="chests" style="display:none">${order.map((c, i) => hot(`chest_${c}`, `${c} chest`, cx(i), 712, 100, body(`<g transform="scale(.98)" class="ch">${A.chest(c)}</g>`) + `<g class="out" transform="translate(0 -170)"></g>`, -70)).join('')}</g>` +
      `<ellipse cx="520" cy="852" rx="110" ry="14" fill="#1d1440" opacity=".3"/><path d="M420 858C490 820 490 560 470 300H530C530 560 540 820 620 858Q560 842 522 862Q480 842 420 858Z" fill="#5a3a5e"/><path d="M500 430C580 410 640 424 700 404" stroke="#5a3a5e" stroke-width="22" fill="none" stroke-linecap="round"/><circle cx="500" cy="290" r="120" fill="#2f6f62"/><circle cx="410" cy="330" r="76" fill="#2f6f62"/><circle cx="580" cy="310" r="74" fill="#3a8272"/><circle cx="480" cy="250" r="78" fill="#3a8272"/>` +
      hot('owl', 'Oliver Owl', 638, 408, 85, body(still(0, 0, .8, A.owl())), -60) +
      things.map((t, i) => hot(t, names[t], [650, 1010, 1330][i], 806, 72, body(`<ellipse cy="46" rx="54" ry="10" fill="#1d1440" opacity=".3"/>` + A.item[t]()))).join('') +
      luna(380, 800, .85) + princess(150, 860, .95) + arrow(1500, 420);
    const clue = () => ({ say: ['owl1', ...clues, 'owl2'], show: () => el(`chest_${home}`) });
    return {
      art,
      start: () => ask('cave1', 'cave2'),
      hint: () => done ? { say: ['goPath'], show: () => el('next') } : lit ? { ...clue(), say: [...clues, 'owl2'] }
        : { say: ['caveDark'], show: () => held.some(h => h.id === 'lantern') ? (chosen === 'lantern' ? el('cave') : bag.querySelector('[data-i=lantern]')) : el('lantern') },
      tap: id => {
        if (id === 'next') return go(5);
        if (id === 'owl') { FX.boing(); bounce('owl'); if (!done) say(...(lit ? [...clues, 'owl2'] : ['caveDark'])); return; }
        if (id === 'cave') { if (!lit) { FX.tap(); say('caveDark'); } return; }
        if (names[id]) { if (lit) { FX.boing(); return; } el(id).style.display = 'none'; take(id, names[id], A.item[id]()); say(`got_${id}`, 'useCave'); return; }
        if (!lit || done) return;
        const c = id.slice(6), e = el(id), out = e.querySelector('.out');
        if (c !== home) {
          if (out.innerHTML) { miss(); say(...clues, 'owl2'); return; }
          act(async () => {
            miss();
            e.querySelector('.ch').innerHTML = A.chest(c, true); out.innerHTML = A.butterfly('#8fdcf8', '#fff');
            anim(out.firstElementChild.parentNode, [{ transform: 'translate(0,-110px)' }, { transform: 'translate(40px,-240px)' }], 1600);
            if (await say('empty') && hintLevel >= 2) pointAt(el(`chest_${home}`));
          }).then(() => say(...clues, 'owl2'));
          return;
        }
        done = true;
        act(async () => {
          FX.open();
          e.querySelector('.ch').innerHTML = A.chest(c, true);
          out.innerHTML = `<g data-h="star">${A.magicStar(42)}</g>`;
          await anim(out, [{ transform: 'translate(0,-60px)' }, { transform: 'translate(0,-190px)' }], 900);
          await winStar('star', 3);
          await say('star3', 'luna4');
          showArrow(); await ask('goPath');
        });
      },
      use: (item, id) => {
        if (id !== 'cave') return false;
        if (item !== 'lantern') { choose(null); miss(); say(`no_${item}`); return; }
        lit = true;
        act(async () => {
          emptyBag(); FX.open();
          things.forEach(t => { el(t).style.display = 'none'; });
          stage.querySelector('.eyes').style.display = 'none';
          await anim(stage.querySelector('.light'), [{ opacity: 0 }, { opacity: 1 }], 1100);
          stage.querySelector('.chests').style.display = '';
          step();
          await say('yes_lantern'); bounce('owl');
          await say('owl1');
        }).then(() => say(...clues, 'owl2'));
      },
    };
  };

  // ----- 5. the party: small to big, then remember the story -----
  scenes[5] = () => {
    let part = 'stars', n = 0, who = mix(['giraffe', 'frog', 'owl']);
    const sizes = mix([24, 40, 60]), ordered = [24, 40, 60];
    const flags = Array.from({ length: 27 }, (_, i) => { const x = -480 + i * 100, t = ((x + 480) % 800) / 800, y = 170 + Math.sin(t * Math.PI) * 60; return `<path d="M${x} ${y}h62l-31 56z" fill="${['#ff7fb6', '#ffd24a', '#7cc8ff', '#a77bff'][i % 4]}"/>`; }).join('');
    const guests = (hats = {}) =>
      hot('giraffe', 'Gigi the giraffe', 1360, 700, 120, body(`<g class="g">${still(0, 0, .72, A.giraffe(hats.giraffe ? A.crown(.95) : ''))}</g>`), -220) +
      hot('owl', 'Oliver Owl', 1165, 660, 90, body(`<g class="g"><path d="M-62 0H62L50 96H-50Z" fill="#8f6be8"/><rect x="-72" y="-8" width="144" height="22" rx="10" fill="#c9b3ff"/>${still(0, -10, .95, A.owl(hats.owl ? A.crown(.85) : ''))}</g>`), -60) +
      hot('frog', 'Freddy Frog', 985, 850, 90, body(`<g class="g">${still(0, 0, 1, A.frog(hats.frog ? A.crown(.85) : ''))}</g>`), -65);
    const hats = {};
    const horn = [[70, -420], [88, -370], [104, -315]];
    const art = A.sky('night') + [[90, 130], [300, 90], [560, 150], [1100, 110], [1420, 140], [1550, 320], [60, 380], [-250, 140], [1850, 160]].map(([x, y], i) => `<g transform="translate(${x} ${y})" fill="#fff" opacity=".85">${A.shape.star(7 + i % 3 * 3)}</g>`).join('') +
      `<g class="rainbow" opacity="0" fill="none" stroke-width="30">${['#ff6b8f', '#ffa64d', '#ffe066', '#6fdc8c', '#5fb8ff', '#a77bff'].map((c, i) => `<path d="M${40 + i * 30} 700A${760 - i * 30} ${600 - i * 30} 0 0 1 ${1560 - i * 30} 700" stroke="${c}"/>`).join('')}</g>` +
      `<path d="M-480 170Q-80 290 320 170T1120 170T1920 170" fill="none" stroke="#fff" stroke-width="5"/>` + flags + still(800, 640, 1.05, A.castle(true)) +
      `<rect x="-2500" y="620" width="6600" height="2800" fill="#6a4fb0"/><rect x="-2500" y="620" width="6600" height="18" fill="#9a7fe0"/><ellipse cx="800" cy="800" rx="720" ry="130" fill="#8468cc"/><ellipse cx="800" cy="800" rx="560" ry="94" fill="#9d82e2"/>` +
      `<g class="guests">${guests()}</g>` + princess(210, 850, 1) + `<g class="lunaBox">${luna(560, 850, 1.05)}</g><g class="hornStars"></g>` +
      `<g class="tray">${sizes.map((r, i) => hot(`s_${r}`, `${{ 24: 'Small', 40: 'Medium', 60: 'Big' }[r]} star`, 780 + i * 172, 400, 85, `<circle r="84" fill="#ffffff22"/>${A.magicStar(r * .9)}`)).join('')}</g>` +
      `<g class="crown" style="display:none" transform="translate(830 500)"><circle cy="-20" r="92" fill="#ffffff2e"/>${A.crown(1.5)}</g><g class="sparks"></g>` +
      `<g class="end" style="display:none">${hot('replay', 'Play again', 870, 420, 105, `<circle cy="8" r="86" fill="#c9307c"/><circle r="86" fill="#ff5b9d" stroke="#fff" stroke-width="10"/><path d="M34-24A42 42 0 1 0 42 10" fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round"/><path d="M47-54V-12H5Z" fill="#fff"/>`)}</g>`;
    const boom = (x, y) => {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), col = pick(['#ff7fb6', '#ffd24a', '#7cc8ff', '#c98bff', '#7be495']);
      g.setAttribute('transform', `translate(${x} ${y})`);
      g.innerHTML = `<g>${Array.from({ length: 12 }, (_, i) => `<g transform="rotate(${i * 30})"><path d="M0-60V-104" stroke="${col}" stroke-width="11" stroke-linecap="round"/><circle cy="-128" r="8" fill="#fff"/></g>`).join('')}</g>`;
      $('.sparks').append(g); FX.boom();
      anim(g.firstChild, [{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(1.1)', opacity: 1, offset: .5 }, { transform: 'scale(1.5)', opacity: 0 }], 1100, 'ease-out').then(() => setTimeout(() => g.remove(), calm ? 500 : 0));
    };
    const smallest = () => el(`s_${ordered[n]}`);
    return {
      art,
      start: () => ask('party1', 'party2'),
      hint: () => part === 'stars' ? { say: [['party2', 'party3', 'party4'][n]], show: smallest } : part === 'crowns' ? { say: [`who_${who[n]}`], show: () => el(who[n]) } : { say: ['end2'], show: null },
      sky: e => { if (part !== 'dance' || busy) return; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(stage.getScreenCTM().inverse()); boom(p.x, p.y); restIdle(); },
      tap: id => {
        if (id === 'replay') { Sound.party(false); return go(0); }
        if (part === 'dance') { FX.boing(); bounce(id); return; }
        if (part === 'stars') {
          if (!id.startsWith('s_')) { FX.boing(); bounce(id); return; }
          if (id !== `s_${ordered[n]}`) { miss(); say('notSmall'); return; }
          act(async () => {
            const r = ordered[n], [x, y] = horn[n];
            const target = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            target.setAttribute('transform', `translate(${560 + x * 1.05 + 90} ${850 + y * 1.05 + 10})`);
            target.innerHTML = A.magicStar(r * .5); target.style.opacity = 0;
            $('.hornStars').append(target);
            await fly(el(id), target, r * .9);
            el(id).style.display = 'none'; target.style.opacity = 1; FX.yes();
            n++; step();
            if (n < 3) return void await ask(n === 1 ? 'party3' : 'party4');
            await wait(400);
            $('.hornStars').innerHTML = ''; $('.tray').style.display = 'none';
            $('.lunaBox').innerHTML = luna(560, 850, 1.05, true);
            FX.star(); bounce('luna');
            anim($('.rainbow'), [{ opacity: 0 }, { opacity: .95 }], 1600);
            await say('shine');
            part = 'crowns'; n = 0; $('.crown').style.display = '';
            await ask('crowns', `who_${who[0]}`);
          });
          return;
        }
        if (!who.includes(id)) return;
        if (hats[id] || id !== who[n]) { miss(); say('notWho', `who_${who[n]}`); return; }
        act(async () => {
          hats[id] = true; $('.guests').innerHTML = guests(hats); FX.yes(); bounce(id);
          n++; step();
          if (n < 3) return void await ask('crownYes', `who_${who[n]}`);
          $('.crown').style.display = 'none';
          await say('crownYes');
          part = 'dance'; Sound.party(true);
          stage.querySelectorAll('.g, .breathe').forEach((g, i) => { g.setAttribute('class', 'dance'); g.style.animationDelay = -i * .19 + 's'; });
          me.finished++; me.chapter = 0; save();
          for (const [x, y] of [[300, 260], [1080, 240], [700, 180]]) { boom(x, y); await wait(280); }
          await say('end1');
          $('.end').style.display = '';
          await say('end2');
        });
      },
    };
  };

  // ---------- buttons ----------
  $('#again').addEventListener('click', () => { Sound.wake(); if (!busy && lastSaid.length) say(...lastSaid); });
  $('#music').addEventListener('click', e => { Sound.wake(); const b = e.currentTarget, on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); Sound.setMusic(on); });
  document.addEventListener('contextmenu', e => e.preventDefault());

  load().then(() => go(0));
})();
