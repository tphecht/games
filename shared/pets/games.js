// More things to do with a pet, so a visit isn't the same every time. They work like the ones
// in play.js: each takes (game, pet, level, done), calls done(stars), and can't be lost.
// A level says which one to run with { game: 'cups', ... }.

const PetGames = (() => {
  const { pick, find, replay } = Activities.tools;
  const toy = body => `<svg class="toy" viewBox="0 0 60 60" aria-hidden="true">${body}</svg>`;
  const shuffle = list => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const starsFor = share => share >= 0.99 ? 3 : share >= 0.5 ? 2 : 1;

  // ---------- Play ----------

  const LOG = toy('<circle cx="30" cy="30" r="27" fill="#8a5a34"/><circle cx="30" cy="30" r="20" fill="#d9ad74"/><g fill="none" stroke="#a87443" stroke-width="3"><circle cx="30" cy="30" r="13"/><path d="M30 24 a6 6 0 1 1 -6 6"/><path d="M30 10 V17 M47 38 L41 35"/></g>');

  // level: { logs, seconds (time a log takes to cross) }
  // Logs roll in from the right. A tap anywhere makes the pet jump.
  function leap(game, pet, level, done) {
    game.tell(game.line('leap', 'Tap to jump over the logs!'));
    game.board(`<div class="pips">${'<i></i>'.repeat(level.logs)}</div>`);
    const scene = game.scene();
    const spot = scene.querySelector('.pet-spot');
    scene.classList.add('leaping');
    scene.classList.toggle('turned', game.kind(pet).faces === 'left'); // looks toward the logs
    const AIR = 0.85; // seconds in the air
    let logs = [], sent = 0, met = 0, cleared = 0, jumpAt = -9, clock = 0, nextLog = 2, last = performance.now();

    function frame(now) {
      if (!scene.isConnected) return;
      const step = Math.min(now - last, 60) / 1000;
      last = now;
      clock += step;
      const W = scene.clientWidth, H = scene.clientHeight;
      const up = Math.max(0, 1 - (2 * (clock - jumpAt) / AIR - 1) ** 2); // 0 on the ground, 1 at the top
      spot.style.translate = `0 ${-up * H * 0.34}px`;
      if (sent < level.logs && clock >= nextLog) {
        const el = document.createElement('i');
        el.className = 'log';
        el.innerHTML = LOG;
        scene.append(el);
        logs.push({ el, x: 1.1, met: false });
        sent++;
        nextLog = clock + 1.5 + Math.random() * 1.1;
      }
      for (const log of logs) {
        log.x -= step * 1.25 / level.seconds;
        log.el.style.transform = `translateX(${log.x * W}px) rotate(${log.x * W * 1.6}deg)`;
        if (!log.met && log.x <= 0.28) {
          log.met = true;
          const over = up > 0.3;
          find('.pips').children[met++].className = over ? 'yes' : 'no';
          if (over) { cleared++; Sound.play('pop'); } else { Sound.play('miss'); game.act('wiggle'); log.el.classList.add('bumped'); }
          if (met === level.logs) game.later(() => { game.act('dance'); done(starsFor(cleared / level.logs)); }, 1000);
        }
        if (log.x < -0.2) log.el.remove();
      }
      logs = logs.filter(l => l.x >= -0.2);
      requestAnimationFrame(frame);
    }
    const jump = () => { if (clock - jumpAt > AIR) { jumpAt = clock; Sound.play('key'); } };
    game.onTap(jump);
    game.onKey(k => { if (k === ' ' || k === 'Enter' || k === 'ArrowUp') jump(); });
    requestAnimationFrame(frame);
  }

  const CUP = '<svg class="toy" viewBox="0 0 100 90" aria-hidden="true"><path d="M8 84 L22 14 Q24 5 34 5 H66 Q76 5 78 14 L92 84Z" fill="var(--cup)"/><path d="M12.4 62 H87.6 L90 74 H10Z" fill="var(--cup-band)"/></svg>';

  // level: { rounds: [swaps in each round], pace (milliseconds a swap takes) }
  // A treat goes under one of three cups. Follow it while they swap places.
  function cups(game, pet, level, done) {
    game.board(`<div class="cups" style="--pace:${level.pace}ms"><span class="prize">${game.kind(pet).food.art}</span>${[0, 1, 2].map(i => `<button type="button" class="cup" data-i="${i}" aria-label="Cup ${i + 1}">${CUP}</button>`).join('')}</div>`);
    const cup = [...document.querySelectorAll('.cup')], prize = find('.prize');
    let place = [0, 1, 2], hidden = 0, round = 0, found = 0, ready = false;
    const lay = () => {
      cup.forEach((c, i) => { c.style.left = `${place[i] * 100 / 3}%`; });
      prize.style.left = `${place[hidden] * 100 / 3}%`;
    };

    function start() {
      ready = false;
      hidden = Math.floor(Math.random() * 3);
      // The treat moves to its new cup out of sight, then that cup lifts to show it.
      prize.classList.add('still');
      lay();
      game.tell(game.line('cups', 'Watch the treat.'));
      game.later(() => { prize.classList.remove('still'); cup[hidden].classList.add('up'); }, 500);
      game.later(() => cup[hidden].classList.remove('up'), 2100);
      const swaps = level.rounds[round];
      for (let i = 0; i < swaps; i++) game.later(swap, 2700 + i * (level.pace + 130));
      game.later(() => { ready = true; game.tell(game.line('cupsAsk', 'Where is it?')); }, 2800 + swaps * (level.pace + 130));
    }
    function swap() {
      const [a, b] = shuffle([0, 1, 2]);
      [place[a], place[b]] = [place[b], place[a]];
      Sound.play('key');
      lay();
    }
    find('.cups').onclick = e => {
      const c = e.target.closest('.cup');
      if (!c || !ready) return;
      ready = false;
      const right = +c.dataset.i === hidden;
      c.classList.add('up');
      if (right) { found++; Sound.play('good'); game.act('jump'); game.tell(game.line('cupsYes', 'You found it!')); }
      else {
        Sound.play('miss');
        game.later(() => { cup[hidden].classList.add('up'); game.tell(game.line('cupsNo', 'Here it is!')); }, 600);
      }
      round++;
      game.later(() => cup.forEach(x => x.classList.remove('up')), 1900);
      game.later(() => round < level.rounds.length ? start() : done(starsFor(found / level.rounds.length)), 2400);
    };
    start();
  }

  // level: { pairs }
  // Turn over two cards at a time to find the ones that match.
  function pairs(game, pet, level, done) {
    game.tell(game.line('pairs', 'Turn over two cards. Find the ones that match.'));
    const faces = shuffle(game.pictures).slice(0, level.pairs);
    const deck = shuffle([...faces, ...faces]);
    game.board(`<div class="deck deck${deck.length}">${deck.map((art, i) => `<button type="button" class="flip" data-i="${i}" aria-label="Card ${i + 1}"><span>${art}</span></button>`).join('')}</div>`);
    let open = [], left = level.pairs, tries = 0;
    find('.deck').onclick = e => {
      const c = e.target.closest('.flip');
      if (!c || open.length === 2 || c.classList.contains('up')) return;
      c.classList.add('up');
      Sound.play('key');
      open.push(c);
      if (open.length < 2) return;
      tries++;
      const [a, b] = open;
      if (deck[a.dataset.i] === deck[b.dataset.i]) {
        open = [];
        left--;
        game.later(() => {
          Sound.play('good');
          a.classList.add('found');
          b.classList.add('found');
          game.act('jump');
          game.tell(game.line('pairsYes', 'A match!'));
        }, 350);
        if (!left) game.later(() => done(tries <= level.pairs * 2 ? 3 : tries <= level.pairs * 3 ? 2 : 1), 1900);
      } else game.later(() => { a.classList.remove('up'); b.classList.remove('up'); open = []; }, 1100);
    };
  }

  // ---------- Feed ----------

  // level: { lengths: [things in each recipe], foods (how many to choose from), hide (milliseconds before the recipe is covered, or 0) }
  // Put the food in the pot in the same order as the recipe.
  function recipe(game, pet, level, done) {
    const own = game.foods.find(f => f === game.kind(pet).food);
    const foods = shuffle([own, ...shuffle(game.foods.filter(f => f !== own)).slice(0, level.foods - 1)]);
    game.board(`<div class="recipe" id="recipe"></div><div class="tool-row">${foods.map((f, i) => `<button type="button" class="scoop" data-f="${i}" aria-label="${f.one}">${f.art}</button>`).join('')}</div>`);
    let round = 0, row = [], at = 0, misses = 0, covered = false, ready = false, covers = 0;
    const paint = () => {
      find('#recipe').innerHTML = row.map((f, i) => `<span class="${i < at ? 'ok' : i === at && ready ? 'at' : ''}">${covered && i >= at ? '<b>?</b>' : foods[f].art}</span>`).join('');
    };
    function show(ms) {
      covered = false;
      ready = !level.hide;
      paint();
      if (!level.hide) return;
      const mine = ++covers;
      game.later(() => { if (mine === covers) { covered = ready = true; paint(); } }, ms);
    }
    function next() {
      do row = Array.from({ length: level.lengths[round] }, () => Math.floor(Math.random() * foods.length));
      while (new Set(row).size < 2);
      at = 0;
      game.tell(level.hide ? game.line('recipeHide', 'Remember the recipe. Then make it in the same order.') : game.line('recipe', 'Make the recipe. Tap each food in order.'));
      show(level.hide);
    }
    find('.tool-row').onclick = e => {
      const b = e.target.closest('[data-f]');
      if (!b || !ready) return;
      if (+b.dataset.f !== row[at]) {
        misses++;
        Sound.play('miss');
        replay(find('#recipe'), 'shake');
        game.tell(game.line('recipeNo', 'Look at the recipe again.'));
        show(1800);
        return;
      }
      at++;
      Sound.play('pop');
      paint();
      if (at < row.length) return;
      ready = false;
      round++;
      Sound.play('munch');
      game.act('munch');
      game.tell(game.line('fed', ['Yum! Just right.', 'Perfect! Munch, munch.', 'Exactly right!']));
      game.later(() => round < level.lengths.length ? next() : done(misses === 0 ? 3 : misses <= 2 ? 2 : 1), 1700);
    };
    next();
  }

  // ---------- Wash ----------

  const TANGLES = [
    { name: 'leaves', art: toy('<path d="M10 50 C4 24 24 6 52 8 C54 36 36 56 10 50Z" fill="#6fae4f"/><path d="M6 55 Q24 36 42 18" fill="none"/>') },
    { name: 'flowers', art: toy('<g fill="#f08aa8"><circle cx="30" cy="14" r="11"/><circle cx="46" cy="26" r="11"/><circle cx="40" cy="45" r="11"/><circle cx="20" cy="45" r="11"/><circle cx="14" cy="26" r="11"/></g><circle cx="30" cy="31" r="9" fill="#ffd65c"/>') },
    { name: 'feathers', art: toy('<path d="M14 50 C2 26 26 4 52 6 C54 30 38 52 14 50Z" fill="#7fb4e0"/><path d="M6 56 C18 40 30 26 46 12 M22 38 L20 24 M22 38 L36 38 M31 28 L30 16 M31 28 L44 27" fill="none"/>') }
  ];

  // level: { things }
  // Drag what is stuck in the coat to the basket with the same picture. Tapping one and then a basket works too.
  function sort(game, pet, level, done) {
    game.tell(game.line('sort', 'Drag each one to the basket that matches.'));
    game.board(`<div class="baskets">${TANGLES.map((t, i) => `<button type="button" class="basket" data-i="${i}" aria-label="Basket for ${t.name}">${t.art}</button>`).join('')}</div>`);
    const scene = game.scene(), box = game.petBox();
    scene.classList.add('sorting');
    const places = shuffle(game.kind(pet).mud || Activities.tools.MUD).slice(0, level.things);
    const kinds = shuffle(places.map((_, i) => i % TANGLES.length));
    const things = places.map(([x, y], i) => {
      const el = document.createElement('i');
      el.className = 'tangle';
      el.style.cssText = `left:${x}%;top:${y}%;rotate:${Math.random() * 80 - 40}deg`;
      el.innerHTML = TANGLES[kinds[i]].art;
      box.append(el);
      return { el, kind: kinds[i] };
    });
    let held = null, from = null, left = things.length, misses = 0;

    const drop = () => { if (held) { held.el.classList.remove('held'); held.el.style.translate = ''; } held = null; };
    function put(basket) {
      if (!held || !basket) return;
      const thing = held;
      if (+basket.dataset.i !== thing.kind) {
        misses++;
        Sound.play('miss');
        replay(basket, 'shake');
        game.tell(game.line('sortNo', 'Find the same picture.'));
        drop();
        return;
      }
      held = null;
      things.splice(things.indexOf(thing), 1);
      thing.el.remove();
      Sound.play('pop');
      replay(basket, 'got');
      if (--left) return;
      Sound.play('good');
      game.act('jump');
      game.tell(game.line('sortDone', 'All tidy!'));
      game.later(() => done(misses === 0 ? 3 : misses <= 2 ? 2 : 1), 1500);
    }
    scene.addEventListener('pointerdown', e => {
      drop();
      let best = 60;
      for (const t of things) {
        const r = t.el.getBoundingClientRect(), d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2);
        if (d < best) { best = d; held = t; }
      }
      if (!held) return;
      held.el.classList.add('held');
      Sound.play('key');
      from = { x: e.clientX, y: e.clientY, far: false, big: box.getBoundingClientRect().width / box.offsetWidth };
      scene.setPointerCapture(e.pointerId);
    });
    scene.addEventListener('pointermove', e => {
      if (!held || !from) return;
      const x = e.clientX - from.x, y = e.clientY - from.y;
      if (Math.hypot(x, y) > 12) from.far = true;
      if (from.far) held.el.style.translate = `calc(-50% + ${x / from.big}px) calc(-50% + ${y / from.big}px)`;
    });
    const release = e => {
      if (!held || !from) return;
      const dragged = from.far;
      from = null;
      if (!dragged) return; // only tapped, so it waits for a tap on a basket
      const near = [...document.querySelectorAll('.basket')].find(b => {
        const r = b.getBoundingClientRect();
        return e.clientX > r.left - 20 && e.clientX < r.right + 20 && e.clientY > r.top - 30 && e.clientY < r.bottom + 30;
      });
      if (near) put(near); else drop();
    };
    scene.addEventListener('pointerup', release);
    scene.addEventListener('pointercancel', release);
    find('.baskets').onclick = e => put(e.target.closest('.basket'));
  }

  // ---------- Bedtime ----------

  // Each picture is a closed line of points, as percents of the sky
  const SHAPES = [
    [[22, 70], [14, 26], [35, 46], [50, 14], [65, 46], [86, 26], [78, 70]],                                         // crown
    [[50, 32], [63, 14], [80, 20], [82, 42], [50, 80], [18, 42], [20, 20], [37, 14]],                               // heart
    [[12, 24], [34, 42], [54, 22], [76, 30], [90, 48], [74, 68], [52, 74], [33, 60], [12, 76]],                     // fish
    [[24, 12], [40, 28], [60, 28], [76, 12], [82, 42], [70, 68], [50, 80], [30, 68], [18, 42]],                     // cat
    [[50, 10], [60, 36], [86, 38], [66, 55], [74, 82], [50, 66], [26, 82], [34, 55], [14, 38], [40, 36]]            // star
  ];

  // level: { rounds, by: [numbers to count by], countAloud }
  // Join the stars in order to draw a picture in the sky.
  function stars(game, pet, level, done) {
    const scene = game.scene();
    scene.classList.add('dusk');
    game.board('');
    const shapes = shuffle(SHAPES), bys = shuffle(level.by);
    let round = 0, misses = 0;

    function sky() {
      const points = shapes[round % shapes.length], by = bys[round % bys.length];
      let at = 0;
      const el = document.createElement('div');
      el.className = 'sky';
      el.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="${points.join(' ')}"/><polyline points=""/></svg>${points.map(([x, y], i) =>
        `<button type="button" class="dot" style="left:${x}%;top:${y}%" data-i="${i}">${(i + 1) * by}</button>`).join('')}`;
      scene.append(el);
      game.tell(by === 1 ? game.line('stars', 'Join the stars. Start at 1.') : game.line('starsBy', 'Count by BYs to join the stars. Start at BY.').replaceAll('BY', by));
      el.onclick = e => {
        const b = e.target.closest('.dot');
        if (!b || at === points.length || b.classList.contains('lit')) return;
        if (+b.dataset.i !== at) {
          misses++;
          Sound.play('miss');
          replay(b, 'nope');
          game.tell(by === 1 || !at ? game.line('starsNo', 'Find the next number.') : `What comes after ${at * by}?`);
          return;
        }
        b.classList.add('lit');
        at++;
        Sound.play(`note${at % 4}`);
        if (level.countAloud) game.speak(String(at));
        el.querySelector('polyline').setAttribute('points', points.slice(0, at).join(' '));
        if (at < points.length) return;
        el.classList.add('whole');
        round++;
        if (round < level.rounds) {
          game.tell(game.line('starsYes', 'Beautiful! One more.'));
          game.later(() => { el.remove(); sky(); }, 2000);
          return;
        }
        game.later(() => {
          game.tell(game.line('asleep', 'Shhh. NAME is asleep.'));
          game.petBox().classList.add('asleep');
          scene.classList.add('night');
        }, 900);
        game.later(() => done(misses === 0 ? 3 : misses <= 2 ? 2 : 1), 3600);
      };
    }
    sky();
  }

  return { leap, cups, pairs, recipe, sort, stars };
})();
