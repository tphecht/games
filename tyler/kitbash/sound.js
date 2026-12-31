// Workshop noises, made on the spot
import { store } from './net.js';
let ctx, out, noise, on = store.get('kitbash:quiet') !== '1';
export const isOn = () => on;
export function turn(v) { on = v; store.set('kitbash:quiet', v ? '0' : '1'); }
function wake() {
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)(); const c = ctx.createDynamicsCompressor(); out = ctx.createGain(); out.gain.value = .55; out.connect(c).connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== 'running') ctx.resume();
  } catch { ctx = null; }
}
addEventListener('pointerdown', wake, true); addEventListener('keydown', wake, true);
function tone(type, a, b, len, vol, at = 0) { const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, b), t + len); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .02); }
function hiss(kind, a, b, len, vol, at = 0, q = 1) { const t = ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; f.type = kind; f.Q.value = q; f.frequency.setValueAtTime(a, t); f.frequency.exponentialRampToValueAtTime(b, t + len); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.01, len / 4)); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(f).connect(g).connect(out); s.start(t, Math.random() * .5); s.stop(t + len + .02); }
const SOUNDS = {
  tap: () => tone('triangle', 640, 520, .04, .12),
  clip: () => { hiss('highpass', 3200, 1800, .03, .6); tone('square', 1500, 420, .035, .2); tone('triangle', 300, 170, .07, .3, .03); },
  snap: () => { hiss('bandpass', 2400, 1300, .025, .5); tone('triangle', 420, 260, .05, .3, .012); },
  brush: () => { hiss('bandpass', 1800, 2900, .16, .22, 0, .7); hiss('bandpass', 2600, 1500, .16, .18, .14, .7); },
  pass: () => hiss('bandpass', 700, 1900, .22, .22, 0, .8),
  merge: () => [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f * 1.01, .22, .2, i * .07)),
  coins: () => { tone('square', 1320, 1300, .05, .05); tone('triangle', 1760, 1740, .14, .14, .05); },
  roll: () => { for (let i = 0; i < 4; i++) hiss('bandpass', 1500 + i * 300, 900, .035, .35, i * .055, 2); },
  ready: () => { tone('triangle', 392, 392, .12, .25); tone('triangle', 587, 587, .2, .25, .09); },
  hit: () => { hiss('bandpass', 1500, 500, .06, .3); tone('triangle', 210, 90, .07, .25); },
  clang: () => { tone('triangle', 1750, 1650, .16, .09); hiss('highpass', 4200, 2600, .04, .16); },
  shot: () => { hiss('lowpass', 2600, 300, .14, .42); tone('sine', 160, 50, .12, .35); },
  bow: () => { tone('triangle', 330, 160, .09, .18); hiss('bandpass', 1500, 3400, .13, .12); },
  zap: () => { tone('sawtooth', 1500, 240, .13, .09); hiss('highpass', 3000, 6500, .12, .15); },
  fire: () => { hiss('lowpass', 900, 2600, .16, .3); hiss('bandpass', 1400, 300, .3, .25, .1, .6); },
  boom: () => { hiss('lowpass', 1300, 90, .5, .7); tone('sine', 110, 32, .45, .6); },
  fall: () => { tone('triangle', 260, 90, .1, .3); tone('triangle', 190, 80, .09, .22, .13); hiss('lowpass', 900, 300, .08, .25, .02); },
  mend: () => { tone('sine', 740, 990, .16, .1); tone('sine', 1110, 1320, .16, .07, .08); },
  rise: () => [220, 330, 440].forEach((f, i) => tone('triangle', f, f * 1.05, .16, .16, i * .07)),
  win: () => [392, 494, 587, 784].forEach((f, i) => { tone('triangle', f, f, .26, .22, i * .1); tone('square', f / 2, f / 2, .2, .05, i * .1); }),
  lose: () => [330, 294, 247].forEach((f, i) => tone('triangle', f, f * .98, .26, .18, i * .14)),
};
const last = {};
export function play(name) { if (!on || !ctx || ctx.state !== 'running') return; const now = performance.now(); if (now - (last[name] || 0) < 45) return; last[name] = now; try { SOUNDS[name]?.(); } catch {} }
