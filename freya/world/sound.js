// Every sound is made on the spot: effects, the friends' chatter, instruments, and a gentle tune for each place.
let ctx, out, musicOut, on = true, musicOn = true, tune = null, dancing = false, next = 0, beat = 0;

const hz = n => 440 * 2 ** ((n - 69) / 12);
const now = () => ctx.currentTime;
export function wake() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    out = ctx.createGain(); out.gain.value = on ? hush ? .3 : .9 : 0;
    const press = ctx.createDynamicsCompressor();
    out.connect(press).connect(ctx.destination);
    musicOut = ctx.createGain(); musicOut.gain.value = musicOn ? .5 : 0; musicOut.connect(out);
    setInterval(play, 110);
  }
  if (ctx.state !== 'running') ctx.resume();
}
function note(n, d = 0, len = .25, vol = .12, type = 'sine', slide = 0, to = out) {
  if (!ctx || ctx.state !== 'running') return;
  const t = now() + d, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(hz(n), t);
  if (slide) o.frequency.exponentialRampToValueAtTime(hz(n + slide), t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0004, t + len);
  o.connect(g).connect(to); o.start(t); o.stop(t + len + .03);
}
let hissing;
function hiss(d = 0, len = .3, vol = .2, from = 1200, to = 1200, q = 1, dest = out) {
  if (!ctx || ctx.state !== 'running') return;
  if (!hissing) { hissing = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const a = hissing.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  const t = now() + d, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = hissing; s.loop = true; f.type = 'bandpass'; f.Q.value = q;
  f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.03, len / 4)); g.gain.exponentialRampToValueAtTime(.0005, t + len);
  s.connect(f).connect(g).connect(dest); s.start(t, Math.random()); s.stop(t + len + .03);
}
const run = (list, type, vol, len = .22, gap = .08) => list.forEach((n, i) => note(n, i * gap, len, vol, type));
const r = (a, b) => a + Math.random() * (b - a);
const last = {};
const often = (name, gap) => { const t = performance.now(); if (t - (last[name] || 0) < gap) return true; last[name] = t; };

// A short burst of happy nonsense. pitch is a note number: high for babies, low for kings.
function talk(pitch = 67, len = 4) {
  if (!ctx || ctx.state !== 'running' || hush || often('talk', 180)) return;
  const VOWELS = [[800, 1200], [400, 2200], [500, 900], [350, 700], [600, 1800]];
  for (let i = 0; i < len; i++) {
    const t = now() + i * r(.12, .15), o = ctx.createOscillator(), g = ctx.createGain(), [a, b] = VOWELS[Math.floor(r(0, 5))], n = pitch + r(-2, 4) + (i === len - 1 ? 3 : 0), k = 2 ** ((pitch - 60) / 40);
    o.type = 'sawtooth'; o.frequency.setValueAtTime(hz(n), t); o.frequency.linearRampToValueAtTime(hz(n + r(-2, 3)), t + .12);
    for (const f of [a, b]) { const q = ctx.createBiquadFilter(); q.type = 'bandpass'; q.frequency.value = f * k; q.Q.value = 6; o.connect(q).connect(g); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.3, t + .025); g.gain.linearRampToValueAtTime(.22, t + .07); g.gain.linearRampToValueAtTime(0, t + .125);
    g.connect(out); o.start(t); o.stop(t + .15);
  }
}

export const sound = {
  tap: () => note(79, 0, .1, .09), lift: () => note(67, 0, .13, .1, 'sine', 9), tick: () => note(60, 0, .07, .1, 'triangle', -5), land: () => { note(48, 0, .12, .16, 'sine', -7); hiss(0, .06, .05, 700, 400); },
  open: () => { note(55, 0, .14, .08, 'triangle', 6); hiss(0, .12, .06, 600, 1400); }, close: () => { note(58, 0, .1, .1, 'triangle', -8); hiss(.02, .06, .1, 500, 300); },
  boing: (v = .8) => note(50, 0, .34, .1 + v * .06, 'triangle', 16), pop: () => { note(76, 0, .07, .16, 'sine', 14); hiss(0, .05, .16, 2000, 900); },
  clink: () => { note(93, 0, .3, .05); note(98, .01, .25, .035); }, squeak: () => note(88, 0, .16, .06, 'triangle', 7), puff: () => hiss(0, .16, .1, 500, 300),
  munch: () => [0, .1, .2].forEach(d => { hiss(d, .06, .22, 900, 500, 2); note(50, d, .05, .06, 'square', -4); }), sip: () => [0, .13, .26].forEach(d => note(64, d, .1, .06, 'sine', 10)), yum: () => { note(67, 0, .16, .07, 'triangle', 3); note(72, .17, .3, .07, 'triangle', -2); },
  splash: () => { hiss(0, .4, .28, 1800, 500); [84, 79, 88].forEach((n, i) => note(n, i * .06, .16, .05, 'sine', -14)); }, drip: () => note(86, 0, .09, .07, 'sine', -12), pour: () => [0, .1, .2, .3, .4, .5].forEach(d => note(r(74, 86), d, .11, .045, 'sine', -8)), bubble: () => note(r(68, 84), 0, .1, .05, 'sine', 10),
  flush: () => { hiss(0, 1.5, .32, 1600, 240, 1.5); note(52, .5, 1, .06, 'sine', -14); }, steam: () => hiss(0, .7, .1, 3500, 5000),
  magic: () => { run([84, 88, 91, 96, 100], 'sine', .06, .4, .055); }, sparkle: () => run([96, 100, 103], 'sine', .04, .3, .06), ting: () => { note(96, 0, .5, .08); note(103, .05, .5, .05); }, ding: () => { note(88, 0, .9, .13); note(95, 0, .7, .05); }, tada: () => { run([72, 76, 79], 'triangle', .1, .18, .09); [84, 88, 91].forEach(n => note(n, .3, .7, .07, 'triangle')); },
  register: () => { hiss(0, .05, .2, 3000, 2000); note(95, .06, .5, .09); note(100, .12, .6, .07); }, crank: () => [0, .08, .16, .24].forEach(d => hiss(d, .03, .22, 1500, 900, 3)), whirr: () => note(45, 0, 1.3, .07, 'sawtooth', 12), whoosh: () => hiss(0, .5, .22, 400, 2200), boom: () => { hiss(0, .5, .5, 300, 80, .7); note(36, 0, .4, .3, 'sine', -12); },
  thunder: () => { hiss(0, 1.2, .5, 180, 60, .6); hiss(.2, 1, .3, 260, 70, .6); }, rain: () => hiss(0, 1.8, .08, 5000, 4500, .5), leaves: () => { hiss(0, .22, .14, 3200, 4500); hiss(.16, .25, .1, 4000, 3000); }, crackle: () => hiss(0, .03, .12, 2500, 1500, 3), fizz: () => hiss(0, .8, .07, 6000, 7000),
  flash: () => { hiss(0, .04, .3, 4000, 3000); note(100, .05, .3, .04, 'sine', 8); }, ring: () => [0, .1, .2, .4, .5, .6].forEach((d, i) => note(i % 2 ? 88 : 84, d, .1, .07, 'square')), sea: () => hiss(0, 1.8, .16, 500, 1100, .7), scrub: () => [0, .12, .24].forEach(d => hiss(d, .09, .12, 2600, 3400)), dig: () => { hiss(0, .15, .25, 900, 400); hiss(.14, .1, .15, 1300, 700); }, creak: () => note(43, 0, .4, .05, 'sawtooth', 5), snip: () => [0, .13].forEach(d => { hiss(d, .03, .2, 5000, 4000, 2); }),
  piano: n => note(n, 0, 1, .16, 'triangle'), xylo: n => { note(n, 0, .5, .14); note(n + 24, 0, .12, .04); }, drum: i => i ? hiss(0, .14, .3, 1900, 1200) : note(43, 0, .22, .34, 'sine', -12), shake: () => [0, .1, .2, .3].forEach(d => hiss(d, .05, .16, 6500, 6000, 1.5)),
  strum: () => { const c = [[60, 64, 67, 72], [57, 60, 64, 69], [65, 69, 72, 77], [55, 59, 62, 67]][Math.floor(r(0, 4))]; c.forEach((n, i) => note(n, i * .035, .9, .08, 'triangle')); }, toot: () => [[67, 0, .14], [67, .15, .14], [72, .3, .5]].forEach(([n, d, l]) => { note(n, d, l, .06, 'sawtooth'); note(n, d, l, .06, 'square'); }), horn: () => { note(60, 0, .5, .06, 'sawtooth'); note(64, 0, .5, .05, 'sawtooth'); },
  meow: () => { note(74, 0, .4, .09, 'triangle', -6); note(79, 0, .16, .05, 'sawtooth', 4); }, woof: () => [0, .2].forEach(d => { note(57, d, .11, .15, 'sawtooth', -9); hiss(d, .07, .1, 900, 500); }), neigh: () => { for (let i = 0; i < 7; i++) note(84 - i * 1.7 + (i % 2) * 2.5, i * .065, .09, .055, 'sawtooth'); }, hum: () => { note(52, 0, .45, .13, 'triangle', 3); note(55, .4, .4, .1, 'triangle', -3); }, grr: () => [0, .06, .12, .18, .24].forEach(d => note(42, d, .06, .13, 'sawtooth', 2)), roar: () => { note(55, 0, .4, .1, 'sawtooth', -9); hiss(0, .4, .15, 700, 300); }, hoot: () => { note(64, 0, .2, .13, 'sine', -1); note(62, .28, .45, .13, 'sine', -2); }, honk: () => [0, .16].forEach(d => note(60, d, .13, .08, 'square', 2)), ribbit: () => [0, .05, .1, .22, .27, .32].forEach((d, i) => note(i > 2 ? 57 : 50, d, .045, .12, 'square', 2)), quack: () => [0, .16].forEach(d => note(65, d, .12, .1, 'sawtooth', -5)), boo: () => note(62, 0, .8, .1, 'sine', 5), chirp: () => [0, .1, .2].forEach(d => note(96, d, .07, .06, 'sine', 5)), moo: () => note(45, 0, .8, .1, 'sawtooth', 2),
  talk,
};

// ---------- the friends' band: one step of an instrument's part, in the key of the place. Says whether it played. ----------
function vowel(n, len) {
  if (!ctx || ctx.state !== 'running') return;
  const t = now(), o = ctx.createOscillator(), g = ctx.createGain(), [a, b] = [[800, 1200], [500, 900], [600, 1800]][Math.floor(r(0, 3))];
  o.type = 'sawtooth'; o.frequency.value = hz(n);
  for (const f of [a, b]) { const q = ctx.createBiquadFilter(); q.type = 'bandpass'; q.frequency.value = f * 1.2; q.Q.value = 6; o.connect(q).connect(g); }
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.2, t + .05); g.gain.linearRampToValueAtTime(0, t + len);
  g.connect(out); o.start(t); o.stop(t + len + .03);
}
const PARTS = {
  guitar: (k, c, i) => [0, 3, 4, 6].includes(i % 8) && (c.forEach((n, j) => note(k - 12 + n, j * .025, .7, .06, 'triangle')), true),
  trumpet: (k, c, i) => [0, 2, 3, 6].includes(i % 8) && (['sawtooth', 'square'].forEach(q => note(k + c[(i * 5 >> 1) % c.length], 0, i % 8 === 6 ? .4 : .2, .035, q)), true),
  drum: (k, c, i) => (sound.drum(i % 4 === 2 ? 1 : 0), i % 2 === 0),
  maraca: (k, c, i) => (hiss(0, .05, i % 2 ? .14 : .08, 6500, 6000, 1.5), i % 4 === 0),
  piano: (k, c, i) => (note(k + c[[0, 1, 2, 1][i % 4] % c.length], 0, .7, .1, 'triangle'), i % 4 === 0 && note(k - 12 + c[0], 0, 1, .1, 'triangle'), i % 2 === 0),
  xylophone: (k, c, i) => (sound.xylo(k + 12 + c[[0, 2, 1, 2, 0, 1, 2, 1][i % 8] % c.length]), i % 2 === 0),
  sing: (k, c, i) => i % 2 === 0 && !hush && (vowel(k + c[(i * 3 >> 1) % c.length], .42), true),
};
const played = {};
sound.band = (kind, i) => {
  if (!ctx || !tune) return false;
  if (i && played[kind] === i) return true; // two guitars play as one
  played[kind] = i;
  const T = TUNES[tune], k = 60 + T.key % 12 - (T.key % 12 > 7 ? 12 : 0);
  return !!PARTS[kind](k, T.chords[Math.floor(i / 8) % T.chords.length], i);
};

// ---------- music: [scale notes], tempo, chords ----------
const TUNES = {
  castle: { key: 72, step: .24, chords: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], type: 'triangle', waltz: 1 },
  meadow: { key: 67, step: .21, chords: [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]], type: 'sine' },
  sweets: { key: 74, step: .17, chords: [[0, 4, 7], [2, 5, 9], [7, 11, 14], [0, 4, 7]], type: 'triangle' },
  salon: { key: 69, step: .2, chords: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], type: 'triangle' },
  lagoon: { key: 65, step: .29, chords: [[0, 4, 7, 11], [5, 9, 12, 16], [-3, 0, 4, 7], [5, 9, 12]], type: 'sine' },
  clouds: { key: 76, step: .27, chords: [[0, 4, 7, 14], [-3, 0, 4, 7], [5, 9, 12, 16], [2, 7, 11]], type: 'sine' },
};
let seed = 1, phrase = [];
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const compose = () => { phrase = Array.from({ length: 16 }, (_, i) => i % 4 === 0 || rnd() < .42 ? Math.floor(rnd() * 5) : -1); };
function play() {
  if (!tune || ctx.state !== 'running' || document.hidden || !musicOn && !dancing) return;
  const T = TUNES[tune], len = dancing ? .125 : T.step, bar = T.waltz && !dancing ? 12 : 16;
  if (next < now()) next = now() + .06;
  while (next < now() + .3) {
    const i = beat % bar, chord = T.chords[Math.floor(beat / bar) % T.chords.length], d = next - now(), v = dancing ? 1.7 : 1, m = musicOut;
    if (beat % (bar * 8) === 0 || !phrase.length) compose();
    if (phrase[i] >= 0) { const n = T.key + chord[phrase[i] % chord.length] + (phrase[i] > 3 ? 12 : 0); note(n, d, len * 4, .075 * v, T.type, 0, m); if (!dancing) note(n + 12, d, len * 2, .018, 'sine', 0, m); }
    if (i % (bar / 4) === 0) note(T.key - 24 + chord[i % (bar / 2) ? 2 : 0], d, len * 3.4, .11 * v, 'triangle', 0, m);
    if (dancing) { if (i % 4 === 0) note(38, d, .16, .5, 'sine', -12, m); if (i % 8 === 4) hiss(d, .11, .3, 1800, 1300, 1, m); if (i % 2) hiss(d, .03, .1, 7000, 7000, 1, m); if (i % 4 === 2) for (const c of chord) note(T.key - 12 + c, d, .09, .05, 'square', 0, m); }
    beat++; next += len;
  }
}
let jam = false; // the tune steps back while friends are playing
export const setBand = yes => { if (jam !== yes) { jam = yes; level(); } };
const level = () => { if (ctx) musicOut.gain.setTargetAtTime(dancing ? .55 : musicOn ? jam ? .1 : .5 : 0, now(), .1); };
export const setTune = name => { if (tune !== name) { tune = name; beat = 0; seed = 7 + name.length * 131; phrase = []; } };
export const setDancing = yes => { if (dancing !== yes) { dancing = yes; beat = 0; level(); } };
export const setMusic = yes => { musicOn = yes; level(); };
export const setSound = yes => { on = yes; if (ctx) out.gain.setTargetAtTime(yes ? .9 : 0, now(), .03); };
// While the narrator speaks everything else is soft, and the friends don't chatter
let hush = false;
export const quieter = yes => { hush = yes; if (ctx) out.gain.setTargetAtTime(on ? yes ? .3 : .9 : 0, now(), .12); };
document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
