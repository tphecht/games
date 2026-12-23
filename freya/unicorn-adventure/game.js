(() => {
  const A = Art, FX = Sound.fx, $ = s => document.querySelector(s);
  const stage = $('#stage'), caption = $('#caption'), bag = $('#bag'), point = $('#point'), starBar = $('#stars');
  // Leaving a scene moves the era on. Whatever the old scene was still waiting for then never
  // comes back, so its script simply stops.
  let era = 0;
  const here = async promise => { const mine = era, got = await promise; return mine === era ? got : new Promise(() => {}); };
  const wait = ms => here(new Promise(r => setTimeout(r, ms)));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const mix = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- progress ----------
  // chapter: the one to play next, 0 = has never played. done: the chapters finished so far.
  // princess / unicorn: which look was chosen. finished: how many times a story reached its end.
  const LAST = 10, TITLES = [, 'The Locked Gate', 'The Tall Tree', 'The River', 'The Dark Cave', 'The Rainbow Party', 'The Surprise Egg', 'The Footprints', 'The Broken Bridge', 'The Snowy Mountain', 'Mama Dragon'];
  let me = { v: 1, chapter: 0, done: [], princess: 0, unicorn: 0, finished: 0 };
  const whole = (n, max) => Number.isInteger(n) && n >= 0 && n <= max ? n : 0;
  const upTo = n => Array.from({ length: n }, (_, i) => i + 1);
  const load = async () => {
    try {
      const d = await Promise.race([window.GameProgress?.load('freya', 'unicorn-adventure'), wait(4000)]);
      if (!d || d.v !== 1) return;
      me = { v: 1, chapter: whole(d.chapter, LAST), princess: whole(d.princess, 2), unicorn: whole(d.unicorn, 2), finished: whole(d.finished, 9999) };
      // Saves from when the story had five chapters have no list of finished ones.
      me.done = Array.isArray(d.done) ? upTo(LAST).filter(n => d.done.includes(n)) : upTo(me.finished ? 5 : Math.max(0, me.chapter - 1));
      if (!me.chapter && me.finished) me.chapter = 6;
    } catch { /* play on without saved progress */ }
  };
  const finished = n => { if (!me.done.includes(n)) me.done.push(n); me.chapter = n % LAST + 1; save(); };
  const save = async () => { try { await window.GameProgress?.save('freya', 'unicorn-adventure', { ...me }); } catch { /* play on */ } };

  // ---------- talking ----------
  let talkId = 0, lastSaid = [], hintLevel = 0, idle;
  const say = (...ids) => talk(ids, false);
  // Like say, but taps work again as soon as the last line, the question, begins.
  const ask = (...ids) => talk(ids, true);
  const talk = (ids, question) => here(tell(ids, question));
  const tell = async (ids, question) => {
    const mine = ++talkId;
    lastSaid = ids;
    clearTimeout(idle);
    for (const id of ids) {
      while (document.hidden) await wait(300);   // the story pauses when the tablet is put down
      if (mine !== talkId) return false;
      const [who, text] = LINES[id];
      if (question && id === ids[ids.length - 1]) busy = false;
      const name = { luna: 'Luna', giraffe: 'Gigi', frog: 'Freddy', owl: 'Oliver', bunny: 'Bunny', turtle: 'Turtle', pip: 'Pip', mama: 'Mama Dragon', beaver: 'Benny' }[who];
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
  let scene = {}, current = 0, busy = true, lockId = 0;
  // hot spot with a generous invisible pad so small fingers don't miss
  const hot = (id, label, x, y, r, inner, dy = 0) =>
    `<g data-h="${id}" role="button" tabindex="0" aria-label="${label}" transform="translate(${x} ${y})"><ellipse cy="${dy}" rx="${r}" ry="${r}" fill="#fff" opacity="0"/>${inner}</g>`;
  const draw = inner => { stage.innerHTML = A.defs + inner; };
  const scenes = {};
  const go = async n => {
    const mine = ++lockId;
    era++; talkId++; busy = true;
    Sound.hush(); Sound.party(false); clearTimeout(idle);
    document.querySelectorAll('.fly').forEach(f => f.remove());
    step(); emptyBag(); caption.textContent = '';
    stage.classList.add('fade');
    await wait(360);
    const chapter = n >= 1;
    if (chapter) { me.chapter = current = n; save(); }
    scene = scenes[n]();
    draw(scene.art);
    drawStars(!chapter || n > 5 ? -1 : n === 5 ? 3 : Math.max(0, n - 2));
    $('#again').hidden = n === 'title';
    $('#book').hidden = !chapter;
    stage.classList.remove('fade');
    if (me.done.includes(n)) busy = false;      // she knows this chapter, so let her tap straight away
    if (!chapter || await say(`t${n}`)) await scene.start();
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
    if (id === 'freya' || id === 'pip') { FX.boing(); bounce(id); return; }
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
    return here(Promise.race([a.finished.catch(() => {}), wait(ms + 400)]));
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
  const showArrow = () => { stage.querySelector('.exit').style.display = ''; step(); finished(current); };
  const finish = () => { showArrow(); return ask('goPath'); };

  // Fireworks, wherever the scene has a .sparks group
  const boom = (x, y) => {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), col = pick(['#ff7fb6', '#ffd24a', '#7cc8ff', '#c98bff', '#7be495']);
    g.setAttribute('transform', `translate(${x} ${y})`);
    g.innerHTML = `<g>${Array.from({ length: 12 }, (_, i) => `<g transform="rotate(${i * 30})"><path d="M0-60V-104" stroke="${col}" stroke-width="11" stroke-linecap="round"/><circle cy="-128" r="8" fill="#fff"/></g>`).join('')}</g>`;
    $('.sparks').append(g); FX.boom();
    anim(g.firstChild, [{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(1.1)', opacity: 1, offset: .5 }, { transform: 'scale(1.5)', opacity: 0 }], 1100, 'ease-out').then(() => setTimeout(() => g.remove(), calm ? 500 : 0));
  };
  const boomAt = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(stage.getScreenCTM().inverse()); boom(p.x, p.y); restIdle(); };

  // ----- the title, the chapter page, and choosing a princess and a unicorn -----
  const backdrop = () => A.sky('title') + `<circle cx="1330" cy="180" r="66" fill="#fff4c4"/>` + A.cloud(260, 250, 1.3, .8) + A.cloud(1180, 330, 1, .7) +
    A.hill(300, 960, 760, 300, '#9d7be0') + A.hill(1400, 980, 800, 330, '#8a68d2') + still(800, 700, 1.02, A.castle()) +
    A.ground(690, '#8fdc86', '#5dbb6b') + `<path d="M752 696C740 760 620 800 560 1000L200 3400H1500L1080 1000C1000 820 850 770 848 696Z" fill="#ffe2ae"/>`;
  scenes.title = () => ({
    ownLuna: true,
    art: backdrop() + still(330, 850, 1.05, A.princess(me.princess)) + still(1240, 850, 1.05, A.unicorn(me.unicorn, true)) +
      A.flowers([[110, 780, 1.2, '#ff8fc4'], [560, 850, 1.2, '#fff'], [1080, 780, 1, '#ffd24a'], [1500, 800, 1.3, '#ff8fc4']]) +
      `<text x="800" y="215" text-anchor="middle" font-size="138" fill="#fff" stroke="#5a35b0" stroke-width="22" paint-order="stroke" stroke-linejoin="round">Unicorn</text>
       <text x="800" y="335" text-anchor="middle" font-size="112" fill="#ffe066" stroke="#5a35b0" stroke-width="22" paint-order="stroke" stroke-linejoin="round">Adventure</text>` +
      hot('play', 'Play', 800, 610, 125, `<g class="breathe"><circle cy="8" r="106" fill="#c9307c"/><circle r="106" fill="#ff5b9d" stroke="#fff" stroke-width="12"/><path d="M-30-52Q-34-58-26-56L56-6Q62 0 56 6L-26 56Q-34 58-30 52Z" fill="#fff" stroke="#fff" stroke-width="12" stroke-linejoin="round"/></g>`),
    start: async () => {},
    tap: () => { FX.open(); go(me.chapter ? 'menu' : 'princess'); },
  });

  // Every chapter is open. The next one glows, and finished ones have a gold star.
  scenes.menu = () => {
    const W = 240, H = 186, next = me.chapter || 1;
    const card = n => {
      const x = 142 + (n - 1) % 5 * 276, y = n > 5 ? 690 : 330;
      return hot(`ch${n}`, `Chapter ${n}: ${TITLES[n]}`, x, y, 1, `${n === next ? `<rect class="glow" x="${-W / 2 - 22}" y="${-H / 2 - 22}" width="${W + 44}" height="${H + 104}" rx="38" fill="#ffd24a"/>` : ''}
        ${body(`<rect x="${-W / 2 - 10}" y="${-H / 2 - 10}" width="${W + 20}" height="${H + 80}" rx="28" fill="#fff"/><svg x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" viewBox="0 0 300 225" preserveAspectRatio="xMidYMid slice">${A.covers[n]()}</svg>
        <text y="${H / 2 + 43}" text-anchor="middle" font-size="25" fill="#4b3192">${TITLES[n]}</text>
        <circle cx="${-W / 2 + 14}" cy="${-H / 2 + 12}" r="33" fill="#ff5b9d" stroke="#fff" stroke-width="7"/><text x="${-W / 2 + 14}" y="${-H / 2 + 25}" text-anchor="middle" font-size="37" fill="#fff">${n}</text>
        ${me.done.includes(n) ? `<g transform="translate(${W / 2 - 14} ${-H / 2 + 12})" fill="url(#gold)" stroke="#fff" stroke-width="7">${A.shape.star(38)}</g>` : ''}`)}`);
    };
    return {
      ownLuna: true,
      art: A.sky('title') + A.cloud(200, 60, 1.2, .3) + A.cloud(1300, 500, 1.4, .3) + A.ground(860, '#8fdc86', '#5dbb6b') + upTo(LAST).map(card).join('') +
        hot('looks', 'Change your princess and unicorn', 1492, 505, 88, body(`<circle cy="6" r="84" fill="#5a35b0"/><circle r="84" fill="#ffc3dc" stroke="#fff" stroke-width="9"/><svg x="-76" y="-76" width="152" height="152" viewBox="-76 -76 152 152"><g transform="translate(-26 214) scale(.92)">${A.princess(me.princess)}</g><g transform="translate(-52 212) scale(.62)">${A.unicorn(me.unicorn, true)}</g></svg>`)),
      start: () => ask('menu'),
      hint: () => ({ say: ['menu'], show: () => inner(`ch${next}`) }),
      tap: id => {
        FX.open();
        if (id === 'looks') return go('princess');
        bounce(id); go(+id.slice(2));
      },
    };
  };

  const chooser = (kind, line, draw1, scale, chosen) => () => ({
    ownLuna: true,
    art: backdrop() + [0, 1, 2].map(i => `<ellipse cx="${360 + i * 440}" cy="800" rx="170" ry="44" fill="#fff" opacity=".55"/>` +
      hot(kind + i, `${kind === 'p' ? 'Princess' : 'Unicorn'} ${i + 1}`, 360 + i * 440, 800, 200, body(`<g transform="scale(${scale})"><g class="breathe">${draw1(i)}</g></g>`), -200)).join(''),
    start: () => ask(line),
    hint: () => ({ say: [line], show: null }),
    tap: id => act(async () => { FX.yes(); chosen(+id[1]); await bounce(id); await go(kind === 'p' ? 'unicorn' : 'menu'); }),
  });
  scenes.princess = chooser('p', 'pickPrincess', i => A.princess(i), 1.45, n => { me.princess = n; });
  scenes.unicorn = chooser('u', 'pickUnicorn', i => still(-10, 0, 1, A.unicorn(i)), 1.2, n => { me.unicorn = n; me.chapter ||= 1; save(); });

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
          await finish();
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
          await finish();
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
          await finish();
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
          await finish();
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
arrow(1000, 430);
    const smallest = () => el(`s_${ordered[n]}`);
    return {
      art,
      start: () => ask('party1', 'party2'),
      hint: () => part === 'stars' ? { say: [['party2', 'party3', 'party4'][n]], show: smallest } : part === 'crowns' ? { say: [`who_${who[n]}`], show: () => el(who[n]) } : { say: ['end3'], show: () => el('next') },
      sky: e => { if (part === 'dance' && !busy) boomAt(e); },
      tap: id => {
        if (id === 'next') return go(6);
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
          me.finished++; save();
          for (const [x, y] of [[300, 260], [1080, 240], [700, 180]]) { boom(x, y); await wait(280); }
          await say('end1');
          showArrow();
          await ask('end2', 'end3');
        });
      },
    };
  };

  // ---------- the second half: Pip the baby dragon ----------
  const pip = (x, y, s, mood) => hot('pip', 'Pip the baby dragon', x, y, 70, `<g class="walk">${body(still(0, 0, s, A.pip(mood)))}</g>`, -80);
  // Everyone hops along to somewhere new: [id, how far right, how far down]
  const walkTo = moves => Promise.all(moves.map(async ([id, dx, dy], i) => {
    await wait(i * 260);
    const hops = 5;
    for (let k = 0; k < hops; k++) {
      const p = [dx * k / hops, dy * k / hops], q = [dx * (k + 1) / hops, dy * (k + 1) / hops];
      if (i === 0) FX.boing();
      await anim(el(id).querySelector('.walk'), [{ transform: `translate(${p[0]}px,${p[1]}px)` }, { transform: `translate(${(p[0] + q[0]) / 2}px,${Math.min(p[1], q[1]) - 46}px)` }, { transform: `translate(${q[0]}px,${q[1]}px)` }], 330, 'linear');
    }
  }));

  // ----- 6. the egg: count the knocks, then how does Pip feel? -----
  scenes[6] = () => {
    const rounds = [2, pick([3, 4]), pick([4, 5])];
    let part = 'egg', n = 0, count = 0, ready = false, turn = 0;
    const faces = mix(['happy', 'sad', 'angry']);
    const art = A.sky('day') + `<circle cx="1420" cy="230" r="70" fill="#fff0a0"/>` + A.cloud(300, 260, 1.2) + A.cloud(1150, 230, .9) + A.hill(300, 660, 700, 200, '#a9e3a4') + A.hill(1500, 670, 700, 210, '#b4e8a8') +
      still(1270, 585, .8, A.castle()) + A.ground(570, '#9be48c', '#68c46c') + A.roundTree(90, 600, .8) + A.roundTree(1560, 640, .9) +
      `<g transform="translate(860 760)">${A.shadow(230)}${A.nest(200)}</g>` +
      hot('egg', 'A giant egg', 860, 768, 165, body(`<g class="shellArt">${still(0, 0, 1.25, A.egg(0))}</g>`), -150) + `<g transform="translate(860 760)" pointer-events="none">${A.nestFront(200)}</g>` +
      `<g class="dots" transform="translate(860 400)"></g>` +
      luna(420, 830, .9) + princess(170, 870, .95) +
      `<g class="faces" style="display:none">${faces.map((f, i) => hot(`f_${f}`, `A ${f} face`, 1130 + i * 170, 790, 80, body(A.face(f)))).join('')}</g>` +
      A.flowers([[70, 740, 1.2, '#ff8fc4'], [600, 870, 1.2, '#fff'], [1080, 880, 1.2, '#ffd24a'], [1540, 860, 1.2, '#ff8fc4']]) + arrow(1450, 500);
    const dots = (full, all = full) => { $('.dots').innerHTML = Array.from({ length: Math.max(full, all) }, (_, i) => `<g transform="translate(${(i - (Math.max(full, all) - 1) / 2) * 84} 0)" fill="${i < full ? '#ff5b9d' : '#ffffff66'}" stroke="#fff" stroke-width="7">${A.shape.heart(32)}</g>`).join(''); };
    // The egg knocks while the hearts count along
    const listen = async (...before) => {
      ready = false; count = 0; turn++; dots(0);
      if (before.length && !await say(...before)) return;
      await wait(350);
      for (let i = 1; i <= rounds[n]; i++) { FX.knock(); wiggle('egg'); dots(i); if (!await say(`n${i}`)) return; await wait(260); }
      await wait(500);
      dots(0, hintLevel ? rounds[n] : 0);
      ready = true; lastSaid = ['egg4'];
      await ask('egg4');
    };
    const crack = () => act(async () => {
      n++; step(); FX.yes(); ready = false;
      $('.shellArt').innerHTML = still(0, 0, 1.25, A.egg(n)); wiggle('egg');
      if (n < 3) { await say('eggCrack'); return listen('egg3'); }
      dots(0); FX.open();
      await wait(500);
      el('egg').style.display = 'none';
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      p.innerHTML = pip(860, 770, 1.25, 'sad');
      el('egg').before(p);
      const shell = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      shell.setAttribute('transform', 'translate(860 800) scale(1.1)'); shell.setAttribute('pointer-events', 'none');
      shell.innerHTML = A.shell(); el('egg').after(shell);
      bounce('pip'); FX.star();
      anim(shell, [{ opacity: 1 }, { opacity: 1, offset: .6 }, { opacity: 0 }], 2600);
      await say('hatch', 'pip1');
      part = 'feel'; $('.faces').style.display = '';
      await ask('feel');
    });
    // She stops knocking when she thinks it is enough, so give her a moment before checking.
    const check = async () => {
      const mine = ++turn;
      await wait(count === rounds[n] ? 1500 : 4200);
      if (mine !== turn || busy || !ready) return;
      if (count === rounds[n]) crack(); else { miss(); act(() => listen('eggMore')); }
    };
    return {
      art,
      start: async () => { if (await say('egg1', 'egg2')) await listen('egg3'); },
      hint: () => part === 'done' ? { say: ['goPath'], show: () => el('next') } : part === 'feel' ? { say: ['feel'], show: () => el('f_sad') } : { say: ['egg4'], show: () => el('egg') },
      tap: id => {
        if (id === 'next') return go(7);
        if (id === 'egg') {
          if (!ready) { act(() => listen('egg3')); return; }
          count++; FX.knock(); wiggle('egg'); dots(count, hintLevel ? rounds[n] : 0);
          if (count > rounds[n]) { miss(); turn++; act(() => listen('eggLess')); return; }
          say(`n${count}`); lastSaid = ['egg4']; check();
          return;
        }
        if (part !== 'feel') { FX.boing(); return; }
        if (id !== 'f_sad') { miss(); wiggle(id); say(`no_${id.slice(2)}`, 'feel'); return; }
        act(async () => {
          part = 'done'; FX.yes(); step();
          await say('yes_sad');
          $('.faces').style.display = 'none';
          bounce('luna'); await say('egg5');
          el('pip').querySelector('.body').innerHTML = still(0, 0, 1.25, A.pip()); bounce('pip');
          await finish();
        });
      },
    };
  };

  // ----- 7. the forest: which footprints are a dragon's? -----
  scenes[7] = () => {
    const forks = [mix(['dragon', 'bunny', 'hoof']), mix(['dragon', 'bird', 'paw']), mix(['dragon', 'small', 'five'])];
    let n = 0, done = false;
    const lanes = [[700, 860, 610, 500], [1010, 860, 1000, 480], [1310, 860, 1390, 500]];
    const label = { dragon: 'Big footprints with three toes', bunny: 'Long and round footprints', hoof: 'Hoof prints', bird: 'Skinny footprints', paw: 'Round paw prints', small: 'Tiny footprints', five: 'Footprints with five toes' };
    const tree = (x, y, s, i) => A.roundTree(x, y, s, i % 2 ? '#3f8f58' : '#4a9d5c', i % 2 ? '#5bb06a' : '#6cc07a');
    const fork = () => lanes.map(([x, y, X, Y], i) => {
      const at = t => [x + (X - x) * t, y + (Y - y) * t];
      const kind = forks[n][i], tilt = Math.atan2(X - x, y - Y) * 180 / Math.PI;
      const w = [92, 62], path = `M${x - w[0]} ${y + 90}L${X - w[1]} ${Y}H${X + w[1]}L${x + w[0]} ${y + 90}Z`;
      const mx = (x + X) / 2, my = (y + Y) / 2;
      return hot(`way${i}`, label[kind], mx, my, 1, `<g transform="translate(${-mx} ${-my})"><path d="${path}" fill="#e8cf98" stroke="#d3b375" stroke-width="8" stroke-linejoin="round"/><g class="body">${[.04, .34, .62, .88].map((t, k) => { const [a, b] = at(t); return `<g transform="translate(${a + (k % 2 ? 22 : -22) * (1 - t * .3)} ${b}) rotate(${tilt}) scale(${1.12 - t * .4})" fill="#7a4f2a">${A.print[kind]()}</g>`; }).join('')}</g></g>`);
    }).join('');
    const art = A.sky('river') + A.hill(300, 640, 900, 260, '#7fc48a') + A.hill(1400, 640, 900, 280, '#72b87f') +
      [[-60, 470, 1.1], [120, 450, 1], [300, 460, 1.2], [480, 440, .95], [800, 440, 1.05], [1190, 445, 1.1], [1570, 460, 1.2], [1700, 480, 1.2]].map(([x, y, s], i) => tree(x, y, s, i)).join('') +
      A.ground(440, '#8ed27c', '#62b465') + `<g class="fork">${fork()}</g>` +
      tree(815, 640, .62, 1) + tree(1205, 640, .62, 0) + tree(1560, 700, .8, 1) + tree(-20, 640, .9, 0) +
      luna(150, 690, .7) + princess(110, 860, .9) + pip(350, 875, .82) +
      `<g pointer-events="none"><circle cx="380" cy="668" r="9" fill="#fff"/><circle cx="396" cy="642" r="14" fill="#fff"/></g>` +
      hot('foot', 'Pip’s foot', 440, 545, 92, `<circle r="88" fill="#fff"/><circle r="76" fill="#ffe3b0"/><g fill="#e0643f" transform="translate(0 2) scale(1.15)">${A.print.dragon()}</g>`) +
      arrow(1490, 300);
    const lines = ['foot3', 'footNext', 'footLast'];
    const right = () => el(`way${forks[n].indexOf('dragon')}`);
    return {
      art,
      start: () => ask('foot1', 'foot2', 'foot3'),
      hint: () => done ? { say: ['goPath'], show: () => el('next') } : { say: hintLevel ? ['foot2', 'foot3'] : ['foot3'], show: () => right().querySelector('.body') },
      tap: id => {
        if (id === 'next') return go(8);
        if (done) { FX.boing(); return; }
        if (id === 'foot') { FX.tap(); say('foot2', 'foot3'); return; }
        if (!id.startsWith('way')) return;
        const kind = forks[n][+id[3]];
        if (kind !== 'dragon') { miss(); wiggle(id); say(`is_${kind}`, 'foot3'); return; }
        act(async () => {
          FX.yes(); step(); bounce(id); bounce('pip');
          await wait(600);
          n++;
          if (n < 3) {
            for (const w of ['pip', 'freya', 'luna']) bounce(w);
            await anim($('.fork'), [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(120px)' }], 600);
            $('.fork').innerHTML = fork();
            await anim($('.fork'), [{ opacity: 0, transform: 'translateY(-60px)' }, { opacity: 1, transform: 'none' }], 600);
            return void await ask(lines[n]);
          }
          done = true;
          await say('footYes');
          await finish();
        });
      },
    };
  };

  // ----- 8. the bridge: which log is just the right size? -----
  scenes[8] = () => {
    const sizes = [90, 150, 210], gaps = mix(sizes), logs = mix([...sizes, 280]);
    let n = 0, done = false;
    const Y = 520, x0 = 425, plank = 88;
    const gapX = i => x0 + plank * (i + 1) + gaps.slice(0, i).reduce((a, b) => a + b, 0) + gaps[i] / 2;
    const end = x0 + plank * 4 + 450;
    const deck = [0, 1, 2, 3].map(i => { const x = x0 + plank * i + gaps.slice(0, i).reduce((a, b) => a + b, 0); return `<rect x="${x}" y="${Y - 17}" width="${plank}" height="34" rx="6" fill="#c08a4e"/><path d="M${x + 30} ${Y - 15}v30M${x + 60} ${Y - 15}v30" stroke="#9a6a38" stroke-width="4"/><path d="M${x + 44} ${Y + 14}V${Y + 150}" stroke="#8a5a30" stroke-width="17"/>`; }).join('');
    const holes = () => gaps.map((g, i) => i < n ? `<g transform="translate(${gapX(i)} ${Y})">${A.log(g)}</g>`
      : `<g class="${i === n ? 'glow' : ''}"><rect data-gap="${i}" x="${gapX(i) - g / 2 + 5}" y="${Y - 21}" width="${g - 10}" height="42" rx="12" fill="${i === n ? '#fff3a8' : '#ffffff33'}" stroke="${i === n ? '#ffae1f' : '#fff'}" stroke-width="6" stroke-dasharray="14 10"/></g>`).join('');
    const at = [[600, 800], [860, 860], [1090, 790], [1360, 860]];
    const art = A.sky('river') + A.cloud(330, 240, 1.1) + A.cloud(1200, 230, 1.2) + A.hill(260, 560, 760, 240, '#8fd39a') + still(1330, 520, 1, `<path d="M-330 60L-30-330L280 60Z" fill="#94a4d6"/><path d="M-30-330L50-229Q10-250-26-216Q-60-246-108-229Z" fill="#fff"/>`) + A.hill(1500, 570, 700, 160, '#7cc78c') +
      `<rect x="-2500" y="560" width="6600" height="2800" fill="url(#water)"/><g stroke="#bfeaff" stroke-width="7" stroke-linecap="round" opacity=".6" class="drift"><path d="M520 640h70M760 610h60M980 660h80M1130 615h50"/></g>` +
      `<path d="M-2500 ${Y - 14}H${x0 - 20}Q${x0 + 18} ${Y - 10} ${x0 + 6} ${Y + 40}Q${x0 - 20} 640 ${x0 - 40} 740H-2500Z" fill="#6fbd5e"/><path d="M-2500 ${Y - 14}H${x0 - 20}Q${x0 + 18} ${Y - 10} ${x0 + 6} ${Y + 12}H-2500Z" fill="#93dc7c"/>
       <path d="M4100 ${Y - 14}H${end + 20}Q${end - 18} ${Y - 10} ${end - 6} ${Y + 40}Q${end + 20} 640 ${end + 40} 740H4100Z" fill="#6fbd5e"/><path d="M4100 ${Y - 14}H${end + 20}Q${end - 18} ${Y - 10} ${end - 6} ${Y + 12}H4100Z" fill="#93dc7c"/>` +
      deck + `<g class="holes">${holes()}</g>` +
      `<path d="M${x0} ${Y - 90}Q${(x0 + end) / 2} ${Y - 40} ${end} ${Y - 90}M${x0} ${Y - 94}V${Y}M${end} ${Y - 94}V${Y}" stroke="#8a5a30" stroke-width="11" fill="none" stroke-linecap="round" opacity=".9"/>` +
      luna(110, 560, .66) + princess(270, 580, .72) + pip(370, 590, .55) +
      A.ground(720, '#9be48c', '#68c46c') +
      hot('beaver', 'Benny Beaver', 330, 868, 90, body(still(0, 0, 1.08, A.beaver())), -90) +
      logs.map((w, i) => hot(`log${w}`, `${{ 90: 'Short', 150: 'Medium', 210: 'Long', 280: 'Very long' }[w]} log`, at[i][0], at[i][1], 60, `<rect x="${-w / 2 - 14}" y="-44" width="${w + 28}" height="88" fill="#fff" opacity="0"/>` + body(A.log(w - 6)))).join('') +
      A.flowers([[60, 800, 1.2, '#ff8fc4'], [150, 880, 1.1, '#fff'], [1540, 800, 1.2, '#ffd24a']]) + `<g class="flying"></g>` + arrow(1470, 340);
    return {
      art,
      start: () => ask('bridge1', 'bridge2', 'bridge3'),
      hint: () => done ? { say: ['goPath'], show: () => el('next') } : { say: ['bridge3'], show: () => el(`log${gaps[n]}`) },
      tap: id => {
        if (id === 'next') return go(9);
        if (id === 'beaver') { FX.boing(); bounce(id); if (!done) say('bridge3'); return; }
        if (!id.startsWith('log') || done) return;
        const w = +id.slice(3), e = el(id), [x, y] = at[logs.indexOf(w)], g = gaps[n], dx = gapX(n) - x, dy = Y - y;
        act(async () => {
          FX.tap();
          stage.querySelector('.flying').append(e);   // in front of the bridge while it moves
          const b = e.querySelector('.body');
          const go1 = [{ transform: 'none' }, { transform: `translate(${dx}px,${dy - 120}px)` }];
          await anim(b, go1, 650);
          if (w === g) {
            await anim(b, [go1[1], { transform: `translate(${dx}px,${dy}px)` }], 260, 'ease-in');
            FX.yes(); n++; step();
            e.style.display = 'none'; $('.holes').innerHTML = holes();
            if (n < 3) return void await ask('bridgeNext');
            done = true; bounce('beaver');
            await say('bridgeYes');
            await walkTo([['pip', 960, -20], ['freya', 1140, -10], ['luna', 1400, 0]]);
            await say('bridgeOver');
            return void await finish();
          }
          if (w < g) {
            await anim(b, [go1[1], { transform: `translate(${dx}px,${dy + 130}px) rotate(16deg)` }], 480, 'ease-in');
            FX.splash();
          } else {
            await anim(b, [go1[1], { transform: `translate(${dx}px,${dy - 38}px)` }, { transform: `translate(${dx}px,${dy - 80}px) rotate(-6deg)` }, { transform: `translate(${dx}px,${dy - 38}px)` }], 600);
            FX.knock();
          }
          miss();
          const back = say(w < g ? 'short' : 'long');
          await wait(500);
          await anim(b, [{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], 600);
          b.getAnimations().forEach(a => a.cancel());
          await back;
          if (hintLevel >= 2) pointAt(el(`log${g}`));
        });
      },
    };
  };

  // ----- 9. the mountain: what keeps us warm, and where has the snow melted? -----
  scenes[9] = () => {
    const warm = ['hat', 'scarf', 'cape'], things = mix([...warm, 'glasses', 'ring', 'icecream']), worn = new Set();
    const names = { hat: 'A woolly hat', scarf: 'A scarf', cape: 'A fuzzy cape', glasses: 'Sunglasses', ring: 'A swim ring', icecream: 'Ice cream' };
    const home = pick([0, 1, 2]);
    let part = 'dress';
    const dressed = () => hot('freya', 'Princess', 330, 860, 110, `<g class="walk">${body(still(0, 0, 1.25, `<g class="${worn.size < 3 ? 'shiver' : ''}">${A.princess(me.princess)}${warm.filter(w => worn.has(w)).sort((a, b) => ['cape', 'scarf', 'hat'].indexOf(a) - ['cape', 'scarf', 'hat'].indexOf(b)).map(w => A.wear[w]).join('')}</g>`))}</g>`, -180);
    const flakes = Array.from({ length: 70 }, (_, i) => { const x = -400 + (i * 397) % 2400, y = -900 + (i * 211) % 900; return [0, 900].map(d => `<circle cx="${x}" cy="${y + d}" r="${4 + i % 4 * 2}"/>`).join(''); }).join('');
    const art = `<rect x="-2500" y="-2500" width="6600" height="6000" fill="#a9c8f2"/><rect x="-2500" y="0" width="6600" height="700" fill="url(#day)" opacity=".35"/>` +
      `<path d="M-900 760L-100 240L380 560L900 90L1420 420L1800 190L2700 760Z" fill="#8b98c8"/><path d="M900 90L1068 197Q1000 190 950 240Q900 180 836 240Q800 196 732 242ZM-100 240L50 340Q-10 320-60 370Q-120 320-190 360L-235 328ZM1800 190L1890 250Q1810 240 1770 290Q1730 250 1650 290Z" fill="#fff"/>` +
      `<path d="M-2500 600Q200 520 700 520T1700 500T4100 560V3400H-2500Z" fill="#e6f0fd"/>` +
      A.pine(480, 600, .7) + A.pine(60, 640, .9) + A.pine(1590, 620, .85) +
      [0, 1, 2].map(i => hot(`den${i}`, 'A cave', 740 + i * 300, [600, 580, 600][i], 115, body(still(0, 0, 1.12, A.den(i === home))), -90)).join('') +
      `<path d="M-2500 700Q300 640 800 672T1900 660T4100 690V3400H-2500Z" fill="#fff"/>` +
      `<g fill="#fff" class="snow" pointer-events="none">${flakes}</g>` +
      luna(120, 760, .72) + `<g class="freyaBox">${dressed()}</g>` + pip(500, 870, .75) +
      `<g class="things">${things.map((t, i) => hot(t, names[t], 680 + i * 160, 800, 74, `<circle r="70" fill="#d6e4fa"/>` + body(A.clothes[t]()))).join('')}</g>` + arrow(1480, 330);
    return {
      art,
      start: () => ask('snow1', 'snow2', 'snow3'),
      hint: () => part === 'done' ? { say: ['goPath'], show: () => el('next') } : part === 'den' ? { say: ['den2', 'den3'], show: () => el(`den${home}`) }
        : { say: [worn.size ? 'snowMore' : 'snow3'], show: () => el(warm.find(w => !worn.has(w))) },
      tap: id => {
        if (id === 'next') return go(10);
        if (id.startsWith('den')) {
          if (part === 'dress') { FX.tap(); say('snow3'); return; }
          if (part === 'done') { FX.boing(); return; }
          if (id !== `den${home}`) { miss(); wiggle(id); say('denNo'); return; }
          act(async () => { part = 'done'; FX.yes(); step(); bounce('pip'); await say('denYes'); await finish(); });
          return;
        }
        if (part !== 'dress' || !names[id]) return;
        if (!warm.includes(id)) { miss(); wiggle(id); say(`no_${id}`); return; }
        act(async () => {
          FX.pick(); step();
          await anim(inner(id), [{ transform: 'none', opacity: 1 }, { transform: `translate(${330 - (680 + things.indexOf(id) * 160)}px,-160px)`, opacity: .3 }], 600);
          el(id).style.display = 'none';
          worn.add(id); $('.freyaBox').innerHTML = dressed(); FX.yes(); bounce('freya');
          if (worn.size < 3) return void await ask(`got_${id}`, 'snowMore');
          await say(`got_${id}`);
          $('.things').style.display = 'none';
          part = 'den';
          await ask('den1', 'den2', 'den3');
        });
      },
    };
  };

  // ----- 10. Mama Dragon: tell the story in order, then fly -----
  scenes[10] = () => {
    const story = ['egg', 'prints', 'bridge', 'snow'], cards = mix(story), cover = { egg: 6, prints: 7, bridge: 8, snow: 9 };
    const names = { egg: 'The egg', prints: 'The footprints', bridge: 'The bridge', snow: 'The snowy mountain' };
    let n = 0, part = 'story';
    const W = 220, H = 165;
    const picture = s => `<rect x="${-W / 2 - 9}" y="${-H / 2 - 9}" width="${W + 18}" height="${H + 18}" rx="18" fill="#fff"/><svg x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" viewBox="0 0 300 225">${A.covers[cover[s]]()}</svg>`;
    const slotX = i => 640 + i * 254, cardX = i => 640 + i * 254;
    const art = `<rect x="-2500" y="-2500" width="6600" height="6000" fill="#7a4a5e"/><ellipse cx="500" cy="420" rx="1300" ry="700" fill="url(#warm)"/>` +
      `<path d="M-2500-2500H4100V120Q1500 60 1200 150T600 110T0 150T-2500 100Z" fill="#5e3850"/><path d="M200 128l30 90 34-96M1000 140l26 74 34-78M1360 120l26 90 36-94" fill="#5e3850"/>` +
      A.ground(640, '#a8705f', '#8a5a5e', 14) + `<g transform="translate(270 690)">${A.nest(230)}</g>` +
      hot('mama', 'Mama Dragon', 265, 700, 170, body(still(0, 0, .9, A.mama())), -190) + `<g transform="translate(270 690)" pointer-events="none">${A.nestFront(230)}</g>` +
      pip(520, 880, .75) + princess(110, 885, .78) + luna(330, 890, .5) +
      `<g class="cards">${story.map((_, i) => `<g transform="translate(${slotX(i)} 350)"><rect x="${-W / 2 - 9}" y="${-H / 2 - 9}" width="${W + 18}" height="${H + 18}" rx="18" fill="#ffffff2b" stroke="#fff" stroke-width="5" stroke-dasharray="16 12"/><text y="28" text-anchor="middle" font-size="80" fill="#fff">${i + 1}</text></g>`).join('')}
        ${cards.map((s, i) => hot(`p_${s}`, names[s], cardX(i), 590, 60, body(picture(s)))).join('')}</g>`;
    const flight = () => A.sky('night') + [[90, 130], [300, 330], [560, 170], [1100, 150], [1420, 200], [1550, 420], [60, 480], [-250, 240], [1850, 260]].map(([x, y], i) => `<g transform="translate(${x} ${y})" fill="#fff" opacity=".85">${A.shape.star(8 + i % 3 * 3)}</g>`).join('') +
      `<g transform="translate(1390 240)" fill="#fff4c4">${A.shape.moon(70)}</g>` + A.hill(200, 940, 700, 230, '#4a3a8c') + A.hill(1400, 950, 800, 260, '#4a3a8c') + still(330, 860, .5, A.castle(true)) + A.ground(840, '#5aa67e', '#3f8268') + A.cloud(250, 640, 1.2, .35) + A.cloud(1250, 720, 1.4, .35) +
      `<g fill="none" stroke-width="17" opacity=".9">${['#ff6b8f', '#ffa64d', '#ffe066', '#6fdc8c', '#5fb8ff', '#a77bff'].map((c, i) => `<path d="M-1500 ${760 + i * 17}Q-200 ${880 + i * 17} 420 ${700 + i * 17}" stroke="${c}"/>`).join('')}</g>` +
      `<g class="soar">${hot('mama', 'Mama Dragon', 800, 480, 230, `<g class="body">${A.flying(still(-20, -44, .62, A.princess(me.princess)) + still(110, -50, .56, A.pip()))}</g>`, -60)}</g>` +
      `<g class="soar" style="animation-delay:-1.2s">${luna(470, 850, .72, true)}</g><g class="sparks"></g>`;
    return {
      art,
      start: () => ask('mama1', 'mama2', 'mama3'),
      hint: () => part === 'fly' ? { say: ['fly3'], show: () => $('#book') } : { say: [`order${n + 1}`], show: () => el(`p_${story[n]}`) },
      sky: e => { if (part === 'fly' && !busy) boomAt(e); },
      tap: id => {
        if (part === 'fly') { FX.boing(); bounce(id); return; }
        if (id === 'mama') { FX.boing(); bounce(id); say(`order${n + 1}`); return; }
        const s = id.slice(2), i = story.indexOf(s);
        if (i < 0 || i < n) return;
        if (i !== n) { miss(); wiggle(id); say('notYet'); return; }
        act(async () => {
          FX.yes(); step();
          const dx = slotX(n) - cardX(cards.indexOf(s));
          n++;
          anim(inner(id), [{ transform: 'none' }, { transform: `translate(${dx}px,-240px)` }], 700);
          await say(`did_${s}`);
          if (n < 4) return void await ask(`order${n + 1}`);
          await say('mama4', 'mama5');
          stage.classList.add('fade'); await wait(380);
          draw(flight()); part = 'fly'; stage.classList.remove('fade'); Sound.party(true);
          me.finished++; finished(10);
          for (const [x, y] of [[300, 300], [1080, 230], [1300, 560]]) { boom(x, y); await wait(280); }
          await say('fly1');
          await ask('fly2', 'fly3');
          pointAt($('#book'));
        });
      },
    };
  };

  // ---------- buttons ----------
  $('#book').addEventListener('click', () => { Sound.wake(); FX.tap(); go('menu'); });
  $('#again').addEventListener('click', () => { Sound.wake(); if (!busy && lastSaid.length) say(...lastSaid); });
  $('#music').addEventListener('click', e => { Sound.wake(); const b = e.currentTarget, on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); Sound.setMusic(on); });
  document.addEventListener('contextmenu', e => e.preventDefault());

  load().then(() => go('title'));
})();
