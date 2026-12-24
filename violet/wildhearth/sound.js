// All sounds are made here, so there is nothing to load. at: how loud, from how far away it is.
let ctx = null, out = null, on = true, noiseBuf = null; const last = {};
export const isOn = () => on;
export function turn(v) { on = v; if (out) out.gain.setTargetAtTime(on ? .8 : 0, ctx.currentTime, .03); if (!on) quiet(); }
export function wake() { // browsers allow sound only after a tap
  if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ctx = new A(); out = ctx.createGain(); out.gain.value = on ? .8 : 0; const c = ctx.createDynamicsCompressor(); out.connect(c).connect(ctx.destination); noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
}
let V = 1;
// A note that slides from f to g
const tone = (f, g, at, len, type = 'sine', vol = .1, o = {}) => {
  const t = ctx.currentTime + at, s = ctx.createOscillator(), a = ctx.createGain(); s.type = type; s.frequency.setValueAtTime(f, t); if (o.mid) { s.frequency.linearRampToValueAtTime(o.mid, t + len * .4); } s.frequency.exponentialRampToValueAtTime(Math.max(20, g), t + len);
  a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(Math.max(.0002, vol * V), t + (o.in || .012)); if (o.hold) a.gain.setValueAtTime(Math.max(.0002, vol * V), t + len * o.hold); a.gain.exponentialRampToValueAtTime(.0001, t + len); let n = s;
  if (o.vib) { const l = ctx.createOscillator(), k = ctx.createGain(); l.frequency.value = o.vib[0]; k.gain.value = o.vib[1]; l.connect(k).connect(s.frequency); l.start(t); l.stop(t + len); }
  if (o.low) { const q = ctx.createBiquadFilter(); q.type = o.band ? 'bandpass' : 'lowpass'; q.Q.value = o.q || 1; q.frequency.setValueAtTime(o.low, t); if (o.low2) q.frequency.linearRampToValueAtTime(o.low2, t + len * .5); if (o.low3) q.frequency.linearRampToValueAtTime(o.low3, t + len); s.connect(q); n = q; }
  n.connect(a).connect(out); s.start(t); s.stop(t + len + .03);
};
const hiss = (at, len, f, g, vol = .1, o = {}) => {
  const t = ctx.currentTime + at, s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), a = ctx.createGain(); s.buffer = noiseBuf; s.loop = true; q.type = o.type || 'bandpass'; q.Q.value = o.q || 1; q.frequency.setValueAtTime(f, t); q.frequency.exponentialRampToValueAtTime(g, t + len);
  a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(Math.max(.0002, vol * V), t + (o.in || .01)); a.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(q).connect(a).connect(out); s.start(t, Math.random()); s.stop(t + len + .03);
};
const SCALE = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784], any = l => l[Math.random() * l.length | 0], R = (a, b) => a + Math.random() * (b - a);
const pluck = (f, at, len = .9, vol = .07) => { tone(f, f, at, len, 'triangle', vol); tone(f * 2, f * 2, at, len * .5, 'sine', vol * .4); };
let harpAt = 0;
const S = {
  tap: () => tone(620, 520, 0, .06, 'triangle', .06), pop: () => tone(420, 840, 0, .09, 'sine', .11), no: () => { tone(220, 200, 0, .12, 'triangle', .1); tone(180, 160, .11, .16, 'triangle', .09); }, good: () => [523, 659, 784].forEach((f, i) => pluck(f, i * .08, .5)), level: () => [392, 523, 659, 784, 1047].forEach((f, i) => pluck(f, i * .09, .8, .08)),
  shutter: () => { hiss(0, .04, 3200, 1800, .16); hiss(.09, .06, 2200, 1200, .12); },
  ring: () => { tone(988, 988, 0, .5, 'sine', .07); tone(1319, 1319, .06, .7, 'sine', .07); tone(1976, 1976, .12, .6, 'sine', .03); },
  coin: () => { tone(1320, 1320, 0, .07, 'square', .025); tone(1760, 1760, .06, .22, 'square', .025); }, coins: () => [0, .07, .16, .22, .33].forEach(t => tone(R(1300, 2100), 1500, t, .13, 'square', .018)), bell: () => { tone(880, 880, 0, 1.3, 'sine', .09); tone(2217, 2217, 0, .7, 'sine', .03); tone(1318, 1318, .02, .9, 'sine', .03); }, build: () => { hiss(0, .07, 900, 400, .2); tone(150, 90, 0, .12, 'triangle', .16); },
  thud: () => { tone(130, 60, 0, .16, 'sine', .2); hiss(0, .06, 500, 200, .1); }, hammer: () => [0, .2].forEach(t => { tone(900, 500, t, .06, 'square', .035); hiss(t, .05, 2200, 900, .1); }), clang: () => { tone(1100, 1050, 0, .22, 'square', .028); tone(1730, 1700, 0, .3, 'triangle', .04); }, crack: () => [0, .16, .24, .5, .56].forEach(t => hiss(t, .04, 3200, 1100, .24, { q: 2 })), chime: () => [784, 988, 1175].forEach((f, i) => tone(f, f, i * .13, 1.1, 'sine', .05)),
  sizzle: () => hiss(0, .9, 5200, 4200, .035, { q: .6, in: .1 }), munch: () => [0, .17, .34].forEach(t => hiss(t, .07, 1300, 600, .13, { q: 2 })), bubble: () => [0, .1, .24, .33].forEach(t => tone(R(240, 420), R(500, 900), t, .08, 'sine', .07)), pour: () => hiss(0, .8, 900, 1800, .07, { in: .1, q: 2 }), splash: () => { hiss(0, .4, 900, 2600, .13, { q: .7 }); tone(300, 700, .05, .1, 'sine', .05); tone(400, 900, .16, .1, 'sine', .04); },
  scratch: () => [0, .12, .24].forEach(t => hiss(t, .08, 2600, 3800, .09, { q: 2 })), sweep: () => [0, .34].forEach(t => hiss(t, .26, 2200, 3600, .05, { in: .1 })), pet: () => [0, .22].forEach(t => hiss(t, .18, 1500, 900, .035, { in: .07 })), throw: () => hiss(0, .22, 500, 1500, .1, { in: .06 }), whoosh: () => hiss(0, .5, 380, 1700, .17, { in: .12 }), breath: () => { hiss(0, 1.1, 300, 1300, .24, { in: .16, q: .6 }); tone(75, 60, 0, .9, 'sawtooth', .05, { low: 300 }); },
  magic: () => [659, 784, 988, 1318, 1568].forEach((f, i) => tone(f, f * 1.01, i * .07, .7, 'sine', .045)), wings: () => [0, .27, .54].forEach(t => hiss(t, .2, 260, 620, .2, { in: .07, q: .8 })), land: () => { tone(90, 50, 0, .2, 'sine', .2); hiss(0, .2, 400, 200, .1); }, thunder: () => { hiss(0, 2.6, 160, 60, .5, { q: .5, in: .06, type: 'lowpass' }); hiss(.4, 1.8, 120, 70, .3, { type: 'lowpass' }); },
  harp: () => { harpAt = (harpAt + 1 + (Math.random() * 3 | 0)) % 8; [0, 2, 4].forEach((k, i) => pluck(SCALE[(harpAt + k) % 9], i * .17, 1.2, .05)); }, drum: () => [0, .2, .4, .5].forEach((t, i) => { tone(i % 2 ? 180 : 120, 60, t, .16, 'sine', .17); }), dance: () => [0, .22, .44, .66].forEach((t, i) => { pluck(any(SCALE), t, .3, .045); if (i % 2 === 0) tone(110, 60, t, .12, 'sine', .1); }), whistle: () => { tone(1100, 1700, 0, .14, 'sine', .06); tone(1700, 1300, .16, .24, 'sine', .06); }, hum: () => [0, .4, .8].forEach(t => tone(any(SCALE.slice(0, 5)), 330, t, .4, 'triangle', .04, { in: .08, low: 700 })),
  // Voices of creatures
  meow: () => tone(560, 430, 0, .55, 'sawtooth', .075, { mid: R(780, 900), in: .06, low: 900, low2: 2300, low3: 800, q: 4 }), bark: () => [0, .19].forEach(t => { tone(330, 140, t, .12, 'sawtooth', .11, { low: 1300, q: 2 }); hiss(t, .07, 900, 400, .1); }), yip: () => [0, .14, .25].forEach(t => tone(700, 560, t, .1, 'sawtooth', .055, { mid: 1150, low: 2600 })), squeak: () => [0, .11].forEach(t => tone(1500, 1900, t, .08, 'sine', .05)), hoot: () => { tone(390, 350, 0, .22, 'sine', .11, { in: .05 }); tone(400, 330, .32, .5, 'sine', .11, { in: .07 }); },
  neigh: () => tone(950, 380, 0, .9, 'sawtooth', .06, { in: .05, vib: [13, 90], low: 1700, q: 2 }), screech: () => tone(1500, 850, 0, .6, 'sawtooth', .05, { mid: 1900, low: 3000, q: 3, vib: [28, 60] }), chirp: () => [0, .1, .22].forEach(t => tone(R(1500, 2100), R(2200, 2900), t, .08, 'sine', .045)), growl: () => tone(85, 65, 0, .6, 'sawtooth', .1, { low: 420, vib: [24, 16], in: .06 }), roar: () => { tone(150, 62, 0, 1.0, 'sawtooth', .17, { mid: 210, low: 480, low2: 1100, low3: 260, vib: [21, 22], in: .1 }); hiss(0, .9, 700, 250, .12, { in: .1 }); },
  peep: () => tone(1200, 900, 0, .16, 'triangle', .07, { mid: 1500 }),
  // Housemates talk without words
  talk: () => babble(R(240, 330)), talk2: () => babble(R(160, 220)), grumble: () => babble(R(110, 140), 4),
};
const babble = (f, n = 4 + Math.random() * 4 | 0) => { let t = 0; for (let i = 0; i < n; i++) { const l = R(.08, .17); tone(f * R(.85, 1.25), f * R(.85, 1.15), t, l, 'sawtooth', .042, { low: R(500, 1100), low2: R(700, 1900), q: 5, band: 1, in: .025 }); t += l * R(.9, 1.4); } };
const REST = { harp: .8, dance: .85, drum: .7, sizzle: .9, sweep: .7, hum: 1.2, talk: .9, talk2: .9, grumble: 1, pet: .5, munch: .6, bubble: .6, splash: .5, coins: .5, thud: .25, scratch: .4 };
export function play(name, vol = 1) { if (!ctx || !on || ctx.state !== 'running' || !S[name] || vol < .03 || document.hidden) return; const now = ctx.currentTime; if (now - (last[name] ?? -9) < (REST[name] ?? .07)) return; last[name] = now; V = vol; try { S[name](); } catch { /* one sound less */ } }

// What is always there: wind and birds by day, crickets by night, rain, and the fire
const beds = {};
function bed(name, vol) {
  if (!ctx) return; let b = beds[name]; if (!b) { if (vol <= 0) return; const s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf; s.loop = true; q.type = name === 'wind' ? 'lowpass' : 'bandpass'; q.frequency.value = { wind: 320, rain: 2600, fire: 900 }[name]; q.Q.value = { wind: .4, rain: .3, fire: .5 }[name]; g.gain.value = 0; s.connect(q).connect(g).connect(out); s.start(); b = beds[name] = g; } b.gain.setTargetAtTime(vol, ctx.currentTime, .8);
}
let birdAt = 2;
export function around(dt, { night, weather, fire, outside }) {
  if (!ctx || !on) return; bed('wind', .012 + (weather === 'storm' ? .05 : 0)); bed('rain', weather === 'rain' ? .05 : weather === 'storm' ? .085 : 0); bed('fire', fire * .03); if (fire > .1 && Math.random() < dt * 4 * fire) { V = fire; hiss(0, .025, R(1500, 4000), 1200, .09, { q: 3 }); }
  birdAt -= dt; if (birdAt < 0 && weather !== 'storm') { V = outside; if (night > .6) { birdAt = R(1.2, 3); const f = R(3900, 4400); for (let i = 0; i < 4; i++) tone(f, f, i * .06, .035, 'sine', .012); } else if (night < .2 && weather !== 'rain') { birdAt = R(3, 9); const f = R(2200, 3400), n = 2 + Math.random() * 4 | 0; for (let i = 0; i < n; i++) tone(f * R(.9, 1.1), f * R(.9, 1.3), i * .13, .09, 'sine', .016); } else birdAt = 2; }
}
export function quiet() { for (const k in beds) beds[k].gain.setTargetAtTime(0, ctx.currentTime, .1); }
