// Magic Crayons: Freya's drawing game. Welcome -> album -> pick a page -> draw -> back to the album.
// It works without reading: every button has a picture and says its name. Drawings save by themselves.

(() => {
  const screen = document.getElementById('screen');
  // importNode matters: a picture inside a template's own document can't be drawn onto the paper.
  const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return document.importNode(t.content.firstElementChild, true); };
  const loadImage = src => new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
  const pick = list => list[Math.floor(Math.random() * list.length)];

  // ---------- Voice ----------
  const synth = window.speechSynthesis;
  const LIKED = [/(ava|samantha|allison|susan|zoe|joelle).*(enhanced|premium)/i, /(aria|jenny|ana|michelle).*natural/i, /google us english/i, /^samantha/i, /^ava/i, /natural/i];
  let spoken, timer;
  function say(text) {
    clearTimeout(timer);
    if (!synth || !Sound.on) return;
    synth.cancel();
    const voices = synth.getVoices().filter(v => /^en/i.test(v.lang));
    spoken = new SpeechSynthesisUtterance(text); // kept, so Safari does not drop it half way
    const voice = LIKED.map(re => voices.find(v => re.test(v.name))).find(Boolean) || voices.find(v => /en[-_]US/i.test(v.lang)) || voices[0];
    if (voice) spoken.voice = voice;
    spoken.lang = 'en-US';
    spoken.rate = .88;
    spoken.pitch = 1.12;
    timer = setTimeout(() => synth.speak(spoken), 70);
  }

  // Swaps in a new screen. Whatever is still loading for the old one checks `on(view)` before it touches the page.
  function show(name, ...parts) {
    document.body.dataset.screen = name;
    screen.replaceChildren(...parts);
    scrollTo(0, 0);
    return parts[0];
  }
  const on = part => part.isConnected;

  const button = (cls, name, inner, press) => {
    const b = el(`<button type="button" class="${cls}" aria-label="${name}">${inner}</button>`);
    b.addEventListener('click', press);
    return b;
  };
  function bar(title, left) {
    const top = el(`<header class="bar"><h1>${title}</h1></header>`);
    top.prepend(left);
    const sound = button('tool', 'Sound', Sound.on ? ICONS.loud : ICONS.quiet, () => {
      Sound.on = !Sound.on;
      sound.innerHTML = Sound.on ? ICONS.loud : ICONS.quiet;
      if (Sound.on) Sound.play('good');
    });
    top.append(sound);
    return top;
  }

  // ---------- Album ----------
  async function album(fresh) {
    const drawings = await Drawings.list();
    const grid = el('<div class="grid"></div>');
    const note = el('<p class="note" role="status"></p>');
    const home = el(`<a class="tool" href="../" aria-label="Freya’s games">${ICONS.home}</a>`);
    show('album', bar('My Drawings', home), grid, note);

    const fill = list => {
      const plus = button('card new', 'New drawing', `<span>${ICONS.plus}</span>`, () => {
        if (list.length >= Drawings.MAX) return say('Your album is full! Tap a drawing you don’t need, and throw it away.');
        Sound.play('pop');
        choosePage();
      });
      grid.replaceChildren(plus, ...list.map((d, i) => {
        const card = button('card', `Drawing ${list.length - i}`, `<img src="${d.thumb}" alt="">`, () => { Sound.play('pop'); look(d); });
        if (d.id === fresh) card.classList.add('fresh');
        return card;
      }));
      // For grown-ups
      if (!GameProgress.getWord('freya') && list.length) note.innerHTML = 'To open these on another device too, set a secret word on <a href="../">Freya’s page</a>.';
    };
    fill(drawings);
    if (!fresh) say(drawings.length ? 'These are your drawings! Tap the plus to make a new one.' : 'Tap the plus to make a drawing!');

    const online = await Drawings.sync();
    if (!on(grid)) return;
    const now = await Drawings.list();
    if (on(grid) && now.map(d => d.id + d.savedAt).join() !== drawings.map(d => d.id + d.savedAt).join()) fill(now);
    if (!online) note.textContent = 'No internet right now. Drawings are safe on this device.';
  }

  // One drawing, big, to go on with or throw away
  async function look(d) {
    const back = button('tool', 'Back', ICONS.back, () => { Sound.play('pop'); album(); });
    const view = el(`<section class="look"><div class="stage"><div class="paper"><img src="${d.thumb}" alt="Your drawing"></div></div><div class="choices"></div></section>`);
    const choices = view.querySelector('.choices');
    const main = () => choices.replaceChildren(
      button('choice go', 'Draw some more', `${TOOLS.crayon.icon}<b>Draw</b>`, async () => {
        Sound.play('pop');
        const image = await Drawings.image(d.id);
        if (!on(view)) return;
        if (image) draw(d, image);
        else { say('I can’t get this drawing right now. Try again a little later!'); Sound.play('miss'); }
      }),
      button('choice', 'Throw away', `${ICONS.trash}<b>Trash</b>`, () => {
        Sound.play('pop');
        say('Throw this drawing away? Tap the trash to throw it away, or the heart to keep it.');
        choices.replaceChildren(
          button('choice go', 'Keep it', `${ICONS.keep}<b>Keep</b>`, () => { Sound.play('good'); say('Yay! We’ll keep it.'); main(); }),
          button('choice bin', 'Yes, throw it away', `${ICONS.trash}<b>Trash</b>`, async () => { Sound.play('munch'); await Drawings.remove(d.id); album(); })
        );
      })
    );
    main();
    show('look', bar('My Drawings', back), view);
    say('Do you want to draw some more?');
  }

  // ---------- Picking a page ----------
  function choosePage() {
    const back = button('tool', 'Back', ICONS.back, () => { Sound.play('pop'); album(); });
    const grid = el('<div class="grid pages"></div>');
    grid.append(...PAGES.map(page => button('card', page.name, page.id === 'blank' ? `<span>${TOOLS.crayon.icon}</span>` : `<img src="${pageUrl(page.id)}" alt="">`, () => {
      Sound.play('pop');
      draw({ id: Drawings.newId(), made: Date.now(), page: page.id });
    })));
    show('pages', bar('Pick a page', back), grid);
    say('Pick a page!');
  }

  // ---------- Saving ----------
  let open = null; // the drawing on the paper: { id, made, page, lines, changed }
  let saving = Promise.resolve(true), saveSoon, sendSoon;

  const toBlob = (canvas, type, quality) => new Promise(resolve => canvas.toBlob(resolve, type, quality));
  const toUrl = blob => new Promise(resolve => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(blob);
  });
  async function encode(drawing) {
    const small = document.createElement('canvas');
    small.width = 320; small.height = 240;
    const s = small.getContext('2d');
    s.imageSmoothingQuality = 'high';
    s.drawImage(Paint.canvas, 0, 0, 320, 240);
    if (drawing.lines) { s.globalCompositeOperation = 'multiply'; s.drawImage(drawing.lines, 0, 0, 320, 240); }
    const thumb = small.toDataURL('image/jpeg', .72);
    // PNG keeps it exact. A very busy drawing is too big for that, so it becomes a JPEG.
    let blob = await toBlob(Paint.canvas, 'image/png');
    for (const quality of [.92, .8, .6]) if (blob.size > 500000) blob = await toBlob(Paint.canvas, 'image/jpeg', quality);
    return { thumb, image: await toUrl(blob) };
  }
  function save() {
    clearTimeout(saveSoon);
    const drawing = open;
    if (!drawing?.changed) return saving;
    drawing.changed = false;
    const pictures = encode(drawing); // starts right now, before the paper is used for another drawing
    return saving = saving.then(async () => {
      const { id, made, page } = drawing;
      const saved = await Drawings.save({ id, made, page, ...await pictures });
      if (!saved) drawing.changed = true;
      return saved;
    });
  }
  const send = () => { clearTimeout(sendSoon); return save().then(() => Drawings.push()); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { Paint.lift(); if (open) send(); if (synth) synth.cancel(); } });
  addEventListener('pagehide', () => { if (open) send(); });

  // ---------- Drawing ----------
  let color = COLORS[10], size = SIZES[1], tool = 'crayon', stamp = STAMPS[0];
  const stampImages = {};

  async function draw(drawing, painted) {
    const page = PAGES.find(p => p.id === drawing.page) ?? PAGES[0];
    const [lines, picture] = await Promise.all([
      page.id === 'blank' ? null : loadImage(pageUrl(page.id)).catch(() => undefined),
      painted ? loadImage(painted) : null
    ]);
    if (lines === undefined) return say('I can’t get that page right now. Try plain paper!');

    const view = el(`<section class="easel">
      <div class="tools"></div><div class="stage"><div class="paper"><p class="idea" aria-live="polite"></p></div></div><div class="side"></div><div class="tray"></div>
    </section>`);
    const [tools, side, tray, paper, idea] = ['.tools', '.side', '.tray', '.paper', '.idea'].map(c => view.querySelector(c));
    paper.prepend(Paint.canvas);
    if (lines) { lines.className = 'lines'; lines.alt = ''; Paint.canvas.after(lines); }

    // Every pick is announced, and the tray shows stickers or colors depending on the tool.
    const press = (group, name, active) => { for (const b of group.querySelectorAll('[data-pick]')) if (b.dataset.group === name) b.setAttribute('aria-pressed', b.dataset.pick === active); };
    const choice = (cls, group, name, inner, act) => {
      const b = button(cls, name, inner, () => { act(); refresh(); Sound.play('key'); say(name); });
      b.dataset.group = group; b.dataset.pick = name;
      return b;
    };
    const colors = COLORS.map(c => {
      const b = choice('color', 'color', c[0], '', () => { color = c; if (tool === 'rainbow' || tool === 'eraser') tool = 'crayon'; });
      b.style.setProperty('--swatch', c[1]);
      return b;
    });
    const stickers = STAMPS.map(s => choice('sticker', 'stamp', s.name, `<img src="${s.url}" alt="">`, () => { stamp = s; }));
    tools.append(...Object.entries(TOOLS).map(([id, t]) => choice('tool', 'tool', t.name, t.icon, () => { tool = id; })));
    const undo = button('tool', 'Undo', ICONS.undo, () => { if (Paint.undo()) Sound.play('key'); });
    const redo = button('tool', 'Redo', ICONS.redo, () => { if (Paint.redo()) Sound.play('key'); });
    const done = button('tool done', 'All done', ICONS.done, finish);
    side.append(done, undo, redo, ...SIZES.map(s => choice('tool', 'size', s[0], icon(`<circle cx="30" cy="30" r="${{ 10: 6, 24: 13, 52: 22 }[s[1]]}" fill="#4b2f7f"/>`), () => { size = s; })));

    function refresh() {
      view.style.setProperty('--picked', color[1]);
      const list = tool === 'stamp' ? stickers : colors;
      if (tray.firstChild !== list[0]) tray.replaceChildren(...list);
      press(tools, 'tool', TOOLS[tool].name);
      press(side, 'size', size[0]);
      press(tray, 'color', color[0]);
      press(tray, 'stamp', stamp.name);
      const chosen = stamp;
      Object.assign(Paint, { tool, color: color[1], size: size[1] });
      if (stampImages[chosen.name]) Paint.stamp = { image: stampImages[chosen.name] };
      undo.disabled = !Paint.canUndo();
      redo.disabled = !Paint.canRedo();
    }

    open = { id: drawing.id, made: drawing.made, page: page.id, lines, changed: false };
    Paint.open(lines, picture);
    Paint.onchange = () => {
      open.changed = true;
      undo.disabled = !Paint.canUndo();
      redo.disabled = !Paint.canRedo();
      idea.classList.add('gone');
      clearTimeout(saveSoon); clearTimeout(sendSoon);
      saveSoon = setTimeout(save, 1200);
      sendSoon = setTimeout(send, 10000);
    };
    Paint.ondab = () => Sound.play('pop');
    refresh();
    show('draw', view);
    if (!painted) {
      idea.textContent = pick(page.say);
      say(idea.textContent);
      setTimeout(() => idea.classList.add('gone'), 7000);
    } else idea.classList.add('gone');

    async function finish() {
      done.disabled = true;
      Paint.lift();
      const { id } = open;
      const saved = await save();
      clearTimeout(sendSoon);
      if (!saved) {
        done.disabled = false;
        idea.textContent = 'This device is out of room, so the drawing isn’t saved. Ask a grown-up for help.';
        idea.classList.remove('gone');
        return say(idea.textContent);
      }
      open = null;
      Paint.close();
      const mine = await Drawings.list();
      if (mine.some(d => d.id === id)) {
        Sound.play('win');
        say(pick(['Beautiful! It’s in your album.', 'Wow, I love it! It’s in your album.', 'What a great drawing! It’s in your album.']));
        GameProgress.save('freya', 'drawing', { drawings: mine.length }); // so her secret word is known to have something saved
      }
      Drawings.push();
      album(id);
    }
  }

  // ---------- Welcome: its tap also lets the tablet start talking ----------
  const crayon = (x, y, turn, c, s = 1) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})"><path d="M-26-150L-10-196H10L26-150Z" fill="${c}"/><path d="M-10-196H10L16-178H-16Z" fill="#fff" opacity=".25"/><rect x="-32" y="-152" width="64" height="200" rx="8" fill="${c}"/><path d="M-32-126H32M-32 22H32" stroke="#2a1840" stroke-width="7" opacity=".35"/><rect x="-22" y="-104" width="10" height="104" rx="5" fill="#fff" opacity=".4"/></g>`;
  const welcome = button('welcome', 'Play Magic Crayons', `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${Art.defs}${Art.sky('title')}
    <g fill="none" stroke-width="34">${['#ff5b7f', '#ff9f3d', '#ffd52e', '#5fcf6a', '#5fb2ff', '#b48bff'].map((c, i) => `<circle cx="800" cy="800" r="${640 - i * 33}" stroke="${c}"/>`).join('')}</g>
    ${Art.cloud(330, 300, 1.1, .85)}${Art.cloud(1290, 270, 1, .85)}${Art.ground(700, '#8fdc86', '#5dbb6b')}
    ${Art.at(470, 850, .92, Art.unicorn(0, true))}${Art.at(1130, 850, .78, Art.giraffe())}
    ${crayon(655, 850, -14, '#ff4fa0', .8)}${crayon(940, 850, 12, '#2f9be0', .8)}
    <text x="800" y="200" text-anchor="middle" font-size="140" fill="#fff" stroke="#5a35b0" stroke-width="24" paint-order="stroke" stroke-linejoin="round">Magic Crayons</text>
    <g transform="translate(800 560)"><g class="go"><circle cy="8" r="112" fill="#c9307c"/><circle r="112" fill="#ff5b9d" stroke="#fff" stroke-width="12"/><path d="M-30-52Q-34-58-26-56L56-6Q62 0 56 6L-26 56Q-34 58-30 52Z" fill="#fff" stroke="#fff" stroke-width="12" stroke-linejoin="round"/></g></g></svg>`, () => {
    if (synth) synth.speak(new SpeechSynthesisUtterance(' ')); // lets iPads speak from here on
    Sound.play('good');
    album();
  });
  show('welcome', welcome);
  welcome.focus({ preventScroll: true });
  for (const s of STAMPS) loadImage(s.url).then(image => { stampImages[s.name] = image; if (s === stamp) Paint.stamp = { image }; }).catch(() => {});
  document.addEventListener('gesturestart', event => event.preventDefault()); // no pinch zoom while two hands draw
})();
