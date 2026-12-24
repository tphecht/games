// All the noises, made on the spot: chomps, roars, stomps, and drums that speed up when you are chased.
let ctx, out, drums, on = true, noise;
export const isOn = () => on;
export function turn(v) { on = v; if (out) out.gain.value = on ? .9 : 0; }
export function wake() {
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)(); const squash = ctx.createDynamicsCompressor(); out = ctx.createGain(); out.gain.value = on ? .9 : 0; out.connect(squash).connect(ctx.destination); drums = ctx.createGain(); drums.gain.value = .5; drums.connect(out);
      noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== 'running') ctx.resume();
  } catch { ctx = null; }
}
export function sleep() { ctx?.suspend?.(); }

function tone(type, from, to, len, vol, wait = 0, to2 = out) { const t = ctx.currentTime + wait, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.02, len / 4)); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(to2); o.start(t); o.stop(t + len + .03); }
function hiss(kind, from, to, len, vol, wait = 0, q = 1, to2 = out) { const t = ctx.currentTime + wait, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; f.type = kind; f.Q.value = q; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.03, len / 5)); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(f).connect(g).connect(to2); s.start(t, Math.random()); s.stop(t + len + .03); }
// deep: 0 for a squeaky hatchling, 1 for a giant
function roar(deep, len, vol) {
  const t = ctx.currentTime, base = 260 - deep * 195, g = ctx.createGain(), f = ctx.createBiquadFilter(), wob = ctx.createOscillator(), amt = ctx.createGain(); f.type = 'lowpass'; f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(1900 - deep * 900, t + len * .3); f.frequency.linearRampToValueAtTime(280, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + len * .15); g.gain.setValueAtTime(vol, t + len * .55); g.gain.exponentialRampToValueAtTime(.0001, t + len); wob.frequency.value = 26 + (1 - deep) * 14; amt.gain.value = base * .3; wob.connect(amt); f.connect(g).connect(out);
  for (const k of [1, 1.51, .5]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(base * k * .7, t); o.frequency.linearRampToValueAtTime(base * k * 1.25, t + len * .25); o.frequency.linearRampToValueAtTime(base * k * .5, t + len); amt.connect(o.frequency); o.connect(f); o.start(t); o.stop(t + len); }
  wob.start(t); wob.stop(t + len); hiss('bandpass', 900 - deep * 400, 300, len, vol * .8, 0, .6);
}
const SOUNDS = {
  chomp: d => { hiss('lowpass', 2600, 300, .09, .5); tone('square', 190 - d * 90, 60, .1, .22); hiss('lowpass', 1800, 250, .1, .35, .1); },
  snack: () => { hiss('bandpass', 1800, 700, .06, .3); tone('triangle', 380, 520, .08, .12, .02); },
  grow: () => [0, .07, .14].forEach((w, i) => tone('triangle', 392 * Math.pow(1.26, i), 400 * Math.pow(1.26, i), .16, .13, w)),
  level: () => [523, 659, 784, 1047].forEach((f, i) => tone('square', f, f, .22, .08, i * .09)),
  treat: () => [784, 988, 1319].forEach((f, i) => tone('sine', f, f, .2, .16, i * .06)),
  king: () => [392, 392, 523, 659, 784].forEach((f, i) => { tone('sawtooth', f, f, .24, .09, i * .13); tone('triangle', f * 2, f * 2, .24, .08, i * .13); }),
  roar: d => roar(d, 1.1, .32), growl: d => roar(d, .5, .13),
  whoosh: () => hiss('bandpass', 500, 2400, .35, .4), charge: () => { hiss('lowpass', 300, 1400, .8, .4); for (let i = 0; i < 7; i++) tone('sine', 95, 45, .09, .4, i * .11); },
  goo: () => { tone('sine', 700, 130, .22, .25); hiss('bandpass', 1200, 400, .18, .3); }, splat: () => { hiss('lowpass', 1500, 200, .18, .45); tone('sine', 220, 70, .15, .25); },
  armor: () => { tone('triangle', 220, 660, .4, .2); tone('square', 110, 330, .4, .06); }, clang: () => { tone('triangle', 1250, 1180, .5, .2); tone('square', 830, 790, .3, .07); hiss('highpass', 4000, 2000, .08, .2); },
  quake: () => { tone('sine', 80, 26, .8, .8); hiss('lowpass', 420, 70, .9, .8); }, gulp: () => { hiss('bandpass', 2500, 300, 1.1, .4, 0, 2); tone('sine', 170, 420, .18, .25, 1.05); },
  fire: () => { hiss('bandpass', 500, 1500, 1.3, .55, 0, .5); hiss('lowpass', 300, 160, 1.3, .5); }, thud: d => tone('sine', 85, 34, .16, .12 + d * .3), crash: () => { hiss('lowpass', 1500, 150, .45, .5); for (let i = 0; i < 4; i++) hiss('highpass', 1600, 1200, .03, .25, i * .05); tone('sine', 90, 35, .3, .35, .22); },
  alarm: () => { tone('square', 330, 330, .1, .1); tone('square', 311, 311, .16, .1, .12); }, hide: () => hiss('highpass', 3000, 5000, .25, .12),
  lose: () => { [392, 370, 349, 262].forEach((f, i) => tone('triangle', f, f * .97, i === 3 ? .7 : .22, .18, .5 + i * .2)); }, burp: () => { const t = ctx.currentTime + .1, o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(); o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 620; for (let i = 0; i < 16; i++) o.frequency.setValueAtTime(75 + Math.random() * 40 + (i < 5 ? i * 6 : 0), t + i * .035); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.35, t + .05); g.gain.setValueAtTime(.3, t + .4); g.gain.exponentialRampToValueAtTime(.0001, t + .58); o.connect(f).connect(g).connect(out); o.start(t); o.stop(t + .6); },
  tap: () => tone('triangle', 520, 640, .07, .14), no: () => tone('square', 170, 130, .14, .1),
};
const last = {};
export function play(name, deep = 0, gap = .04) { if (!on || !ctx || ctx.state !== 'running') return; if (ctx.currentTime - (last[name] ?? -9) < gap) return; last[name] = ctx.currentTime; try { SOUNDS[name](Math.min(1, Math.max(0, deep))); } catch { /* a missed noise is fine */ } }

// Jungle drums. fear goes from 0 to 1.
const BEAT = 'L..hL.h.L..hLhh.', FAST = 'L.hhL.hhLLhhL.hh', TUNE = [0, 3, 5, 7, 5, 3, 0, -2]; let nextAt = 0, n = 0, fear = 0;
export function music(playing, danger) {
  if (!ctx || !on || ctx.state !== 'running' || !playing) { nextAt = 0; return; } fear += (danger - fear) * .03; if (!nextAt || nextAt < ctx.currentTime) nextAt = ctx.currentTime + .05;
  while (nextAt < ctx.currentTime + .12) {
    const w = nextAt - ctx.currentTime, k = (fear > .5 ? FAST : BEAT)[n % 16];
    if (k === 'L') tone('sine', 120, 48, .24, .55, w, drums); if (k === 'h') { tone('sine', 260, 170, .1, .2, w, drums); hiss('bandpass', 900, 600, .05, .1, w, 1, drums); }
    if (n % 2 === 0) hiss('highpass', 6000, 5000, .03, .05, w, 1, drums);
    if (fear < .5 && n % 128 > 63 && n % 8 === 0) tone('triangle', 196 * Math.pow(2, TUNE[n / 8 % 8] / 12), 196 * Math.pow(2, TUNE[n / 8 % 8] / 12), .5, .1, w, drums);
    if (fear > .5 && n % 8 === 0) tone('sawtooth', n % 16 ? 69 : 65, n % 16 ? 69 : 65, .4, .09, w, drums);
    n++; nextAt += .155 - fear * .035;
  }
}
