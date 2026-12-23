// The five things to do with a pet. Each one takes (game, pet, level, done) and
// calls done(stars) with 1 to 3 stars. There is no way to lose.
//
// "game" comes from pets.js: game.board(html) draws the activity, game.tell(text)
// shows a line (and reads it aloud when the game asks for that), and
// game.later(fn, ms) is a timer that stops if she leaves.

const Activities = (() => {
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const find = sel => document.querySelector(sel);

  const MUD = [[36, 30], [58, 24], [50, 54], [38, 74], [60, 72], [48, 40], [66, 50], [30, 52]]; // percents of the pet

  function replay(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  // level: { rounds: [{ scoops: [2, 5, 10], pieces: [3, 4] }], showTotal, showWant, countAloud }
  // showWant draws the number wanted as food to match. countAloud says the total as it changes.
  // Fill the bowl with exactly the right number. pieces is how many scoops the answer needs.
  function feed(game, pet, level, done) {
    const food = game.kind(pet).food;
    let round = 0, misses = 0, bowl = [], want = 0, scoops = [], busy = false;

    function next() {
      const r = level.rounds[round];
      const last = want;
      scoops = r.scoops;
      do {
        const n = r.pieces[0] + Math.floor(Math.random() * (r.pieces[1] - r.pieces[0] + 1));
        want = Array.from({ length: n }, () => pick(scoops)).reduce((a, b) => a + b, 0);
      } while (want === last || scoops.length > 1 && scoops.includes(want));
      bowl = [];
      busy = false;
      game.tell(`${game.name(pet)} wants ${want} ${want === 1 ? food.one : food.many}.`);
      paint();
    }

    function paint() {
      const total = bowl.reduce((a, b) => a + b, 0);
      find('#tools').innerHTML = `
        ${level.showWant ? `<div class="wanted" role="img" aria-label="${want}"><b>${want}</b>${`<i>${food.art}</i>`.repeat(want)}</div>` : ''}
        <div class="bowl" id="bowl">
          <div class="bowl-food">${bowl.map((n, i) => `<button type="button" class="scoop in" data-out="${i}" aria-label="Take out ${n}">${food.art}${scoops.length > 1 ? `<b>${n}</b>` : ''}</button>`).join('')}</div>
        </div>
        <p class="sum">${level.showTotal ? total : bowl.length ? bowl.join(' + ') : 'The bowl is empty'}</p>
        <div class="tool-row">
          ${scoops.map(n => `<button type="button" class="scoop" data-in="${n}" aria-label="Add ${n}">${food.art}<b>+${n}</b></button>`).join('')}
          <button type="button" class="btn go" id="serve" ${bowl.length ? '' : 'disabled'}>${game.label('yes', 'Serve')}</button>
        </div>`;
    }

    const count = () => { if (level.countAloud) game.speak(String(bowl.reduce((a, b) => a + b, 0))); };
    game.board('<div id="tools" class="tools-box"></div>');
    find('#tools').onclick = e => {
      if (busy) return;
      const add = e.target.closest('[data-in]'), out = e.target.closest('[data-out]');
      if (add && bowl.length < 12) { bowl.push(+add.dataset.in); Sound.play('pop'); paint(); count(); }
      else if (out) { bowl.splice(+out.dataset.out, 1); Sound.play('key'); paint(); count(); }
      else if (e.target.closest('#serve')) serve();
    };

    function serve() {
      const total = bowl.reduce((a, b) => a + b, 0);
      if (total !== want) {
        misses++;
        Sound.play('miss');
        replay(find('#bowl'), 'shake');
        game.tell(`That makes ${total}. ${game.name(pet)} wants ${want}. ${total > want ? 'Tap the bowl to take some out.' : 'Add a little more.'}`);
        return;
      }
      busy = true;
      round++;
      Sound.play('munch');
      game.act('munch');
      game.tell(game.line('fed', ['Yum! Just right.', 'Perfect! Munch, munch.', 'Exactly right!']));
      find('.bowl-food').classList.add('eaten');
      game.later(() => round < level.rounds.length ? next() : done(misses === 0 ? 3 : misses <= 2 ? 2 : 1), 1700);
    }
    next();
  }

  const SCRUB = 200; // how many pixels of rubbing clean one spot
  // level: { spots, bubbles, speed (seconds a bubble stays) }
  function wash(game, pet, level, done) {
    game.tell(game.line('muddy', 'NAME is muddy! Rub every spot clean.'));
    const box = game.petBox();
    const scene = game.scene();
    const spots = [];
    const PLACES = game.kind(pet).mud || MUD;
    for (const [x, y] of PLACES.slice(0, level.spots)) {
      const el = document.createElement('i');
      el.className = 'mud';
      el.style.cssText = `left:${x}%;top:${y}%`;
      box.append(el);
      spots.push({ el, dirt: 1 });
    }
    const sponge = document.createElement('i');
    sponge.className = 'sponge';
    scene.append(sponge);

    let last = null;
    // Tapping a spot a few times works as well as rubbing it.
    function tap(e) { last = { x: e.clientX - 40, y: e.clientY }; rub(e); }
    function rub(e) {
      const s = scene.getBoundingClientRect();
      sponge.style.transform = `translate(${e.clientX - s.left}px, ${e.clientY - s.top}px)`;
      const moved = last ? Math.min(40, Math.hypot(e.clientX - last.x, e.clientY - last.y)) : 0;
      last = { x: e.clientX, y: e.clientY };
      for (const spot of spots) {
        if (spot.dirt <= 0) continue;
        const r = spot.el.getBoundingClientRect();
        const reach = Math.max(r.width, 44) * 0.8;
        if (Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) > reach) continue;
        spot.dirt -= moved / SCRUB;
        spot.el.style.opacity = Math.max(0, spot.dirt);
        if (spot.dirt <= 0) { spot.el.remove(); Sound.play('pop'); }
      }
      if (spots.every(s => s.dirt <= 0)) {
        scene.removeEventListener('pointermove', rub);
        scene.removeEventListener('pointerdown', tap);
        scene.classList.remove('washing');
        sponge.remove();
        game.later(rinse, 400);
      }
    }
    scene.classList.add('washing');
    scene.addEventListener('pointermove', rub);
    scene.addEventListener('pointerdown', tap);

    function rinse() {
      let popped = 0, gone = 0;
      game.tell(game.line('rinse', 'All clean! Now pop the bubbles before they float away.'));
      for (let i = 0; i < level.bubbles; i++) {
        game.later(() => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'bubble';
          b.setAttribute('aria-label', 'Bubble');
          b.style.cssText = `left:calc((100% - var(--size)) * ${Math.random()});--size:${106 + Math.random() * 44}px;animation-duration:${level.speed}s`;
          let over = false;
          const end = hit => {
            if (over) return;
            over = true;
            gone++;
            if (hit) { popped++; Sound.play('pop'); b.classList.add('popped'); setTimeout(() => b.remove(), 160); } else b.remove();
            const share = popped / level.bubbles;
            if (gone === level.bubbles) game.later(() => done(share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1), 600);
          };
          b.addEventListener('pointerdown', () => end(true));
          b.addEventListener('click', () => end(true));
          game.later(() => end(false), level.speed * 1000);
          scene.append(b);
        }, 500 + i * 550);
      }
    }
  }

  // level: { throws, seconds (time in the air), window (0 to 1, how generous the catch is) }
  // Tapping anywhere catches. The ring moves to a new place for every throw.
  function play(game, pet, level, done) {
    let round = 0, caught = 0, flying = false, t = 0, frame = 0, last = 0;
    game.board('<button type="button" class="btn big" id="catch">' + game.line('catchButton', 'Catch!') + '</button>');
    game.tell(game.line('catch', 'Tap when the ball is inside the ring.'));
    const scene = game.scene();
    const ball = document.createElement('div');
    ball.className = 'ball';
    const ring = document.createElement('div');
    ring.className = 'ring';
    ring.style.setProperty('--size', `${64 + level.window * 220}px`); // an easier catch gets a bigger ring
    scene.append(ring, ball);
    const GOAL = 0.8; // how far through its flight the ball meets the ring
    const half = level.window / 2;
    let goal = { x: 54, y: 34 }, from = 104;

    function moveRing() {
      const old = goal;
      do goal = { x: 22 + Math.random() * 56, y: 26 + Math.random() * 40 };
      while (Math.hypot(goal.x - old.x, goal.y - old.y) < 22);
      from = goal.x > 50 ? -4 : 104; // thrown from the far side, so there is always time to watch it
      ring.style.left = `${goal.x}%`;
      ring.style.top = `${goal.y}%`;
    }
    // Up and over from one side, down through the ring, and on to the floor
    function at(p) {
      const u = p / GOAL - 1;
      const q = 1 + u * (0.35 + 0.65 * Math.min(1, Math.abs(u) / 0.4)); // hangs in the air near the ring
      return { x: from + (goal.x - from) * q, y: 60 + (goal.y - 60) * Math.min(1, q) - Math.sin(q * Math.PI) * Math.min(26, goal.y - 12) };
    }

    function launch() {
      t = 0;
      flying = true;
      last = performance.now();
      ball.hidden = false;
      frame = requestAnimationFrame(fly);
    }
    function fly(now) {
      if (!ball.isConnected) return;
      t += Math.min(now - last, 60) / 1000 / level.seconds;
      last = now;
      const p = at(t);
      ball.style.left = `${p.x}%`;
      ball.style.top = `${p.y}%`;
      ring.classList.toggle('now', Math.abs(t - GOAL) <= half);
      if (t > 1.15) { settle(false); return; }
      if (flying) frame = requestAnimationFrame(fly);
    }
    function settle(hit) {
      flying = false;
      cancelAnimationFrame(frame);
      round++;
      ring.classList.remove('now');
      ball.hidden = true;
      if (hit) { caught++; Sound.play('good'); game.act('jump'); } else Sound.play('miss');
      game.tell(`${hit ? game.line('caught', ['Great catch!', 'Got it!', 'Wow, what a catch!']) : game.line('missed', ['So close! It bounced away.', 'Oops, it rolled under the bed.'])} ${caught} of ${level.throws}`);
      if (round < level.throws) game.later(moveRing, 600);
      game.later(() => {
        if (round < level.throws) launch();
        else done(caught === level.throws ? 3 : caught >= level.throws / 2 ? 2 : 1);
      }, 1600);
    }
    // Taps just after a throw are left alone, so an eager one does not waste it.
    const grab = () => { if (flying && t > 0.4) settle(Math.abs(t - GOAL) <= half); };
    game.onTap(grab);
    game.onKey(k => { if (k === ' ' || k === 'Enter') grab(); });
    moveRing();
    game.later(launch, 1800);
  }

  // level: { from, to } - how many notes the song starts and ends with
  function bed(game, pet, level, done) {
    let length = level.from, song = [], step = 0, misses = 0, listening = true;
    game.board(`<div class="pads">${[0, 1, 2, 3].map(i => `<button type="button" class="pad pad${i}" data-i="${i}" aria-label="Note ${i + 1}"><svg viewBox="0 0 60 60" aria-hidden="true">${[
      '<path d="M40 8 A24 24 0 1 0 52 40 A20 20 0 0 1 40 8Z"/>',
      '<path d="M30 5 L37 22 L55 23 L41 35 L46 53 L30 43 L14 53 L19 35 L5 23 L23 22Z"/>',
      '<path d="M16 46 C2 46 2 28 15 28 C16 12 38 10 42 24 C58 22 60 46 45 46Z"/>',
      '<path d="M30 52 C4 34 8 10 22 12 C28 13 30 20 30 20 C30 20 32 13 38 12 C52 10 56 34 30 52Z"/>'][i]}</svg></button>`).join('')}</div>`);
    game.scene().classList.add('dusk');
    const pads = [...document.querySelectorAll('.pad')];
    const ring = i => { Sound.play(`note${i}`); replay(pads[i], 'lit'); };

    function sing() {
      listening = true;
      step = 0;
      while (song.length < length) {
        const n = Math.floor(Math.random() * 4);
        if (n !== song.at(-1)) song.push(n);
      }
      song.forEach((n, i) => game.later(() => ring(n), 900 + i * 650));
      game.later(() => { listening = false; game.tell('Your turn. Play it back.'); }, 1000 + song.length * 650);
    }
    find('.pads').addEventListener('click', e => {
      const b = e.target.closest('.pad');
      if (!b || listening) return;
      const i = +b.dataset.i;
      ring(i);
      if (i !== song[step]) {
        misses++;
        listening = true;
        game.tell('Not quite. Listen one more time.');
        game.later(sing, 900);
        return;
      }
      step++;
      if (step < song.length) return;
      listening = true;
      length++;
      if (length <= level.to) {
        game.tell(game.line('sleepy', 'Lovely! NAME is getting sleepy.'));
        game.later(sing, 1000);
        return;
      }
      game.tell(game.line('asleep', 'Shhh. NAME is asleep.'));
      game.petBox().classList.add('asleep');
      game.scene().classList.add('night');
      game.later(() => done(misses === 0 ? 3 : misses <= 2 ? 2 : 1), 2600);
    });
    game.tell(game.line('lullaby', 'Listen to the lullaby, then play it back.'));
    game.later(sing, 900);
  }

  const TRICKS = {
    spin: { name: 'Spin', say: ['spin', 'spin around', 'Spin around, NAME!'] },
    jump: { name: 'Jump', say: ['jump', 'jump up high', 'Jump up high, NAME!'] },
    roll: { name: 'Roll over', say: ['roll', 'roll over', 'NAME, roll over!'] },
    wiggle: { name: 'Wiggle', say: ['wiggle', 'wiggle your tail', 'NAME, wiggle your tail!'] },
    bow: { name: 'Take a bow', say: ['bow', 'take a bow', 'Take a bow, NAME.'] },
    flip: { name: 'Backflip', say: ['flip', 'do a backflip', 'NAME, can you do a backflip?'] },
    dance: { name: 'Dance', say: ['dance', 'dance with me', 'NAME, will you dance with me?'] }
  };

  // level: { mode: 'type' } types the command (needs keyboard.js on the page)
  //        { mode: 'arrows', lengths: [2, 3, 4], hide } copies a row of arrows. With hide, they are
  //        covered after that many milliseconds an arrow, to be copied from memory.
  function tricks(game, pet, level, done) {
    const fresh = Object.keys(TRICKS).filter(t => !pet.tricks.includes(t));
    const id = fresh[0] || pick(Object.keys(TRICKS));
    const trick = TRICKS[id];
    let round = 0, slips = 0;
    const rounds = level.mode === 'type' ? trick.say.length : level.lengths.length;

    function good() {
      round++;
      Sound.play('good');
      game.act(id);
      game.tell(round < rounds ? pick(['Good! Now the next one.', 'It is working!', 'Nice!']) : `${game.name(pet)} can ${trick.name.toLowerCase()}!`);
      game.later(() => {
        if (round < rounds) { next(); return; }
        if (!pet.tricks.includes(id)) pet.tricks.push(id);
        done(slips <= 1 ? 3 : slips <= 5 ? 2 : 1);
      }, 1700);
    }

    let next;
    if (level.mode === 'type') {
      game.board('<p class="command" id="command"></p>');
      next = () => {
        const text = trick.say[round].replace('NAME', game.name(pet));
        let at = 0, busy = false;
        const paint = () => {
          let i = 0;
          find('#command').innerHTML = text.split(/(?<= )/).map(word => `<span class="w">${[...word].map(ch => {
            const cls = i < at ? 'ok' : i === at ? 'at' : '';
            i++;
            return `<span class="${cls}">${ch === ' ' ? '&nbsp;' : ch}</span>`;
          }).join('')}</span>`).join('');
          Keyboard.guide(text[at] || null);
        };
        Keyboard.show(k => {
          if (busy || k.length !== 1) return;
          const want = text[at];
          const capital = want !== want.toLowerCase();
          if (k !== want && (capital || k.toLowerCase() !== want)) {
            slips++;
            Sound.play('miss');
            replay(find('#command .at'), 'nope');
            if (capital && k === want.toLowerCase()) game.tell('Right letter! It needs a capital, so use Shift.');
            return;
          }
          Sound.play('key');
          at++;
          paint();
          if (at === text.length) { busy = true; good(); }
        }, { sentences: true });
        paint();
      };
      game.tell(`Teach ${game.name(pet)} to ${trick.name.toLowerCase()}. Type the command.`);
    } else {
      const ARROWS = [['Left', 180], ['Up', 270], ['Down', 90], ['Right', 0]];
      const arrow = d => `<svg viewBox="0 0 60 60" aria-hidden="true"><path transform="rotate(${ARROWS[d][1]} 30 30)" d="M8 22 H30 V8 L54 30 L30 52 V38 H8Z"/></svg>`;
      game.board(`<div class="signals" id="signals"></div><div class="tool-row">${ARROWS.map((a, i) => `<button type="button" class="arrow a${i}" data-d="${i}" aria-label="${a[0]}">${arrow(i)}</button>`).join('')}</div>`);
      let row = [], at = 0, busy = true, covered = false, covers = 0;
      const paint = () => { find('#signals').innerHTML = row.map((d, i) => `<span class="signal ${covered && i >= at ? 'covered' : `a${d}`} ${i < at ? 'ok' : i === at && !busy ? 'at' : ''}">${covered && i >= at ? '?' : arrow(d)}</span>`).join(''); };
      const show = () => {
        covered = false;
        busy = !!level.hide;
        paint();
        if (!level.hide) return;
        const mine = ++covers;
        game.later(() => { if (mine === covers) { covered = true; busy = false; paint(); } }, level.hide * row.length);
      };
      next = () => {
        row = Array.from({ length: level.lengths[round] }, () => Math.floor(Math.random() * 4));
        at = 0;
        show();
      };
      const press = d => {
        if (busy) return;
        if (d !== row[at]) { slips++; Sound.play('miss'); replay(find('#signals .at'), 'nope'); if (level.hide) game.later(show, 350); return; }
        Sound.play('key');
        at++;
        paint();
        if (at === row.length) { busy = true; good(); }
      };
      find('.tool-row').onclick = e => { const b = e.target.closest('.arrow'); if (b) press(+b.dataset.d); };
      game.onKey(k => { const d = ARROWS.findIndex(a => `Arrow${a[0]}` === k); if (d >= 0) press(d); });
      game.tell(`Teach ${game.name(pet)} to ${trick.name.toLowerCase()}. ${level.hide ? 'Remember the arrows, then copy them.' : 'Copy the arrows.'}`);
    }
    next();
  }

  return { feed, wash, play, bed, tricks, TRICKS, tools: { pick, find, replay, MUD } };
})();
