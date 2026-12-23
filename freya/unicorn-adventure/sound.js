/* Voice, sound effects and the music box tune. The voice is a recording of each line,
   or the device's own voice if a recording won't play. */
window.Sound = (() => {
  let ctx, music, musicOn = true, timer, step = 0, next = 0, fast = false;

  // ---------- voice ----------
  const synth = window.speechSynthesis;
  // [pitch, speed] gives each character their own sound
  const CAST = { narrator: [1.08, .88], luna: [1.45, .92], giraffe: [1.2, .86], frog: [.75, .95], owl: [.62, .82], bunny: [1.8, 1.05], turtle: [.55, .68], pip: [1.7, 1], mama: [.95, .82], beaver: [.8, .95] };
  const LIKED = [/(ava|samantha|allison|susan|zoe|joelle).*(enhanced|premium)/i, /(aria|jenny|ana|michelle).*natural/i, /google us english/i, /^samantha/i, /^ava/i, /natural/i, /zira/i];
  let voice, utter;
  const chooseVoice = () => {
    const all = (synth ? synth.getVoices() : []).filter(v => /^en([-_]|$)/i.test(v.lang));
    voice = null;
    for (const re of LIKED) if (!voice) voice = all.find(v => re.test(v.name));
    voice = voice || all.find(v => /en[-_]US/i.test(v.lang) && v.default) || all.find(v => /en[-_]US/i.test(v.lang)) || all[0] || null;
  };
  if (synth) { chooseVoice(); synth.addEventListener?.('voiceschanged', chooseVoice); }

  let finish = null;
  const hush = () => { Clips.stop(); if (synth) synth.cancel(); if (finish) finish(); };
  // Resolves when the line has been said, was interrupted, or has clearly had enough time.
  const speak = async (id, who, text) => {
    hush();
    duck(true);
    const how = await Clips.play([`audio/${id}.mp3`]);
    if (how === 'failed') return read(who, text);
    if (how === 'done') duck(false);
  };
  // Asks for every recording ahead of time, one by one, so lines start without a wait.
  let fetched = false;
  const fetchAll = async ids => {
    if (fetched) return;
    fetched = true;
    for (const id of ids) { try { await (await fetch(`audio/${id}.mp3`)).arrayBuffer(); } catch { return; } }
  };
  const read = (who, text) => new Promise(resolve => {
    hush();
    const words = text.split(' ').length;
    let done = false, poll, limit;
    const end = () => { if (done) return; done = true; clearTimeout(poll); clearTimeout(limit); if (finish === end) finish = null; duck(false); resolve(); };
    finish = end;
    duck(true);
    if (!synth || !voice) { limit = setTimeout(end, 700 + words * 330); return; }
    limit = setTimeout(end, 5000 + words * 750);
    // A short gap: some browsers drop a line spoken straight after cancel()
    poll = setTimeout(() => {
      utter = new SpeechSynthesisUtterance(text);
      utter.voice = voice; utter.lang = voice.lang;
      [utter.pitch, utter.rate] = CAST[who];
      utter.onend = end;
      utter.onerror = () => { clearTimeout(limit); limit = setTimeout(end, 700 + words * 330); };
      synth.speak(utter);
    }, 70);
  });

  // ---------- notes ----------
  const wake = () => {
    Clips.unlock();
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      music = ctx.createGain(); music.gain.value = .5; music.connect(ctx.destination);
      next = ctx.currentTime + .2;
      timer = setInterval(tune, 120);
    }
    if (ctx.state !== 'running') ctx.resume();
  };
  const duck = on => { if (ctx) music.gain.setTargetAtTime(on ? .16 : .5, ctx.currentTime, .15); };
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  const note = (n, t, len, vol, type = 'sine', to = ctx.destination, slide = 0) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(hz(n), t);
    if (slide) o.frequency.exponentialRampToValueAtTime(hz(n + slide), t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0004, t + len);
    o.connect(g).connect(to); o.start(t); o.stop(t + len + .02);
  };
  const MELODY = [76, 0, 79, 0, 84, 0, 83, 79, 81, 0, 0, 79, 76, 0, 0, 0, 77, 0, 81, 0, 84, 0, 81, 77, 79, 0, 0, 76, 74, 0, 0, 0,
    76, 0, 79, 0, 84, 0, 86, 88, 86, 0, 84, 0, 81, 0, 0, 0, 77, 0, 76, 0, 74, 0, 79, 0, 72, 0, 0, 0, 0, 0, 0, 0];
  const BASS = [48, 53, 53, 55, 48, 53, 55, 48];
  const tune = () => {
    if (document.hidden || ctx.state !== 'running') return;
    if (next < ctx.currentTime) next = ctx.currentTime + .05;
    while (next < ctx.currentTime + .4) {
      const i = step % MELODY.length;
      if (musicOn) {
        if (MELODY[i]) { note(MELODY[i], next, 1.1, .085, 'sine', music); note(MELODY[i] + 12, next, .5, .02, 'sine', music); }
        const b = BASS[i >> 3];
        if (i % 4 === 0) note(i % 8 ? b + 7 : b, next, .9, .09, 'triangle', music);
        if (fast && i % 2 === 0) note(b + 24 + (i % 8 ? 7 : 0), next, .15, .03, 'triangle', music);
      }
      step++; next += fast ? .17 : .27;
    }
  };
  const play = (list, type, vol = .12) => { if (ctx) list.forEach(([n, d, len = .25, slide = 0]) => note(n, ctx.currentTime + d, len, vol, type, ctx.destination, slide)); };
  const fx = {
    tap: () => play([[79, 0, .12]]),
    pick: () => play([[72, 0, .15], [79, .08, .25]], 'triangle'),
    yes: () => play([[72, 0], [76, .1], [79, .2], [84, .3, .5]], 'triangle', .14),
    no: () => play([[62, 0, .2], [59, .15, .3]], 'sine', .14),
    star: () => play([[84, 0], [88, .09], [91, .18], [96, .27, .7], [100, .4, .8]], 'sine', .11),
    boing: () => play([[60, 0, .3, 14]], 'sine', .14),
    splash: () => play([[84, 0, .25, -30], [76, .06, .3, -24], [90, .1, .2, -36]], 'sine', .1),
    open: () => play([[60, 0, .3], [64, .12, .3], [67, .24, .3], [72, .36, .6]], 'triangle', .14),
    knock: () => play([[55, 0, .14, -12], [67, 0, .07, -12]], 'triangle', .3),
    boom: () => play([[50, 0, .4, -14], [88, .12, .5], [93, .2, .5], [97, .26, .6]], 'sine', .08),
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) hush(); else if (ctx) ctx.resume();
  });
  addEventListener('pagehide', hush);
  return { speak, fetchAll, hush, wake, fx, setMusic: on => { musicOn = on; }, party: on => { fast = on; } };
})();
