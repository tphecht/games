// Little sound effects, plus reading words aloud with the device's own voice.

const Sound = (() => {
  let ctx = null;
  let on = true;
  let voices = [];
  let current = null; // keeps Safari from dropping the utterance half way
  const synth = window.speechSynthesis;

  function loadVoices() {
    voices = synth ? synth.getVoices().filter(v => /^en/i.test(v.lang)) : [];
  }
  if (synth) {
    loadVoices();
    if (synth.addEventListener) synth.addEventListener('voiceschanged', loadVoices);
  }

  function pickVoice() {
    const nice = /samantha|google us english|aria|jenny|ava|allison|zira/i;
    return voices.find(v => /en[-_]US/i.test(v.lang) && nice.test(v.name))
      || voices.find(v => /en[-_]US/i.test(v.lang)) || voices[0];
  }

  function tone(freq, start, length, type, volume) {
    const t = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + length + 0.02);
  }

  function whoosh() {
    const length = 0.45;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    src.buffer = buffer;
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(500, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(1800, ctx.currentTime + length);
    gain.gain.value = 0.22;
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start();
  }

  const effects = {
    key: () => tone(520, 0, 0.05, 'triangle', 0.05),
    miss: () => { tone(210, 0, 0.14, 'triangle', 0.1); tone(170, 0.09, 0.16, 'triangle', 0.09); },
    fire: whoosh,
    pop: () => tone(760, 0, 0.08, 'sine', 0.1),
    munch: () => [0, 0.13, 0.26].forEach(t => tone(150, t, 0.07, 'square', 0.05)),
    coin: () => { tone(988, 0, 0.08, 'triangle', 0.1); tone(1319, 0.08, 0.3, 'triangle', 0.1); },
    purr: () => { for (let i = 0; i < 9; i++) tone(62, i * 0.06, 0.05, 'sawtooth', 0.06); },
    note0: () => tone(392, 0, 0.5, 'sine', 0.14),
    note1: () => tone(494, 0, 0.5, 'sine', 0.14),
    note2: () => tone(587, 0, 0.5, 'sine', 0.14),
    note3: () => tone(784, 0, 0.5, 'sine', 0.14),
    good: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.08, 0.25, 'triangle', 0.11)),
    win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.32, 'triangle', 0.12))
  };

  return {
    get on() { return on; },
    set on(value) { on = value; if (!on && synth) synth.cancel(); },
    // false means the word has to be shown instead of spoken
    get canSpeak() { return on && voices.length > 0; },
    play(name) {
      if (!on) return;
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === 'suspended') ctx.resume();
        effects[name]();
      } catch (e) { /* no audio on this device */ }
    },
    say(text) {
      if (!on || !synth) return;
      synth.cancel();
      current = new SpeechSynthesisUtterance(text);
      const voice = pickVoice();
      if (voice) current.voice = voice;
      current.lang = 'en-US';
      current.rate = 0.85;
      setTimeout(() => synth.speak(current), 60); // Chrome can drop speech sent right after cancel
    },
    hush() { if (synth) synth.cancel(); }
  };
})();
