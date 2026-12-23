// Pet Palace: Freya's pet care game. The game itself is in shared/pets/; this sets it up for a
// child who can't read yet, with every line spoken and a picture on every button.

(() => {
  document.body.insertAdjacentHTML('afterbegin', `<svg id="gradients" aria-hidden="true">${Art.defs}</svg>`);

  // ---------- Voice ----------
  // Recorded lines, or the device's own voice for anything without a recording.
  async function say(text) {
    clearTimeout(timer);
    if (synth) synth.cancel();
    Clips.stop();
    if (!Sound.on) return;
    const files = PetLines.find(text);
    if (!files || await Clips.play(files.map(f => `audio/${f}.mp3`)) === 'failed') read(text);
  }
  const hush = Sound.hush;
  Sound.hush = () => { hush(); clearTimeout(timer); Clips.stop(); };
  addEventListener('pagehide', Sound.hush);
  document.addEventListener('visibilitychange', () => { if (document.hidden) Sound.hush(); });
  document.addEventListener('click', e => { if (e.target.closest?.('#sound') && !Sound.on) Sound.hush(); });

  const synth = window.speechSynthesis;
  const LIKED = [/(ava|samantha|allison|susan|zoe|joelle).*(enhanced|premium)/i, /(aria|jenny|ana|michelle).*natural/i, /google us english/i, /^samantha/i, /^ava/i, /natural/i];
  let line, timer;
  function read(text) {
    clearTimeout(timer);
    if (!synth || !Sound.on) return;
    synth.cancel();
    const voices = synth.getVoices().filter(v => /^en/i.test(v.lang));
    line = new SpeechSynthesisUtterance(text); // kept, so Safari does not drop it half way
    const voice = LIKED.map(re => voices.find(v => re.test(v.name))).find(Boolean) || voices.find(v => /en[-_]US/i.test(v.lang)) || voices[0];
    if (voice) line.voice = voice;
    line.lang = 'en-US';
    line.rate = .88;
    line.pitch = 1.12;
    timer = setTimeout(() => synth.speak(line), 70);
  }

  // ---------- Welcome ----------
  const show = (i, look, x, y, s) => { const k = Pets[i], [w, h] = k.box; return `<svg x="${x}" y="${y - h * s}" width="${w * s}" height="${h * s}"${k.art(look, 1).slice(4)}`; };
  const welcome = document.createElement('button');
  welcome.type = 'button';
  welcome.id = 'welcome';
  welcome.setAttribute('aria-label', 'Play Pet Palace');
  welcome.innerHTML = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${Art.sky('title')}${Art.cloud(250, 260, 1.2, .8)}${Art.cloud(1350, 230, 1.1, .8)}
    <g transform="translate(800 700)">${Art.castle()}</g>${Art.ground(690, '#8fdc86', '#5dbb6b')}
    ${show(1, 'pink', 1180, 850, .95)}${show(0, 'rainbow', 90, 850, 1)}${show(5, 'berry', 1000, 880, .75)}${show(2, 'cream', 480, 880, .9)}
    <text x="800" y="190" text-anchor="middle" font-size="150" fill="#fff" stroke="#5a35b0" stroke-width="24" paint-order="stroke" stroke-linejoin="round">Pet Palace</text>
    <g transform="translate(800 590)"><g class="go"><circle cy="8" r="112" fill="#c9307c"/><circle r="112" fill="#ff5b9d" stroke="#fff" stroke-width="12"/><path d="M-30-52Q-34-58-26-56L56-6Q62 0 56 6L-26 56Q-34 58-30 52Z" fill="#fff" stroke="#fff" stroke-width="12" stroke-linejoin="round"/></g></g></svg>`;
  document.body.append(welcome);
  welcome.focus({ preventScroll: true });
  welcome.addEventListener('click', () => {
    Clips.unlock();
    if (synth) synth.speak(new SpeechSynthesisUtterance(' ')); // lets iPads speak from here on
    Sound.play('good');
    welcome.remove();
    PetGame.start({
      section: 'freya',
      gameId: 'pet-care',
      names: [PetLines.NAMES],
      kinds: Pets,
      items: ITEMS,
      say,
      icons: true,
      countCoins: true,
      levels: {
        // Lists hold different versions, and each visit gets the next one.
        feed: [{ rounds: [{ scoops: [1], pieces: [2, 4] }, { scoops: [1], pieces: [4, 7] }], showTotal: true, showWant: true, countAloud: true }, { game: 'recipe', lengths: [2, 3, 4], foods: 3 }],
        wash: [{ spots: 5, bubbles: 10, speed: 8.5 }, { game: 'sort', things: 5 }],
        play: [{ throws: 4, seconds: 2.6, window: .38 }, { game: 'leap', logs: 6, seconds: 3.4 }, { game: 'cups', rounds: [1, 2, 3], pace: 850 }, { game: 'pairs', pairs: 3 }],
        bed: [{ from: 2, to: 3 }, { game: 'stars', rounds: 1, by: [1], countAloud: true }],
        tricks: { mode: 'arrows', lengths: [2, 3, 3] }
      }
    });
  }, { once: true });
})();
