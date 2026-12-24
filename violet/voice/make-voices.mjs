// Records the narrator for Violet's story games. Only needed when the words in a game change.
// In a scratch folder outside this repo, with ffmpeg installed:
//   npm i kokoro-js@1.2.1 kokoro-q8-shards@1.0.0 @pipedog/kokoro@0.12.0
//   node violet/voice/make-voices.mjs <scratch folder> <dragon-clan, ember-thief or wildhearth> [how many to run at once]
// It records what is missing, throws away what is no longer said, and lists every recording in the game's audio/clips.js.
// The words come from the games themselves, through lines.mjs. Delete an mp3 to have it made again.
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { linesOf, Reader } from './lines.mjs';
import { makeSpeaker, RATE } from './speech.mjs';

const [scratch, game, many = '4', part] = process.argv.slice(2);
const audio = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', game, 'audio'), index = path.join(audio, 'clips.js');
const UNIT = 100; // cuts are counted in steps of 100 samples
fs.mkdirSync(audio, { recursive: true });

const { lines, words, halves } = linesOf(game);
const jobs = [];
const used = new Set();
for (const text of lines) {
  const slots = Reader.forms(text);
  for (const f of slots) { used.add(f.slot); if (!Reader.FORMS[f.slot].includes(f.form)) throw new Error(`No way to say {${f.slot}} as ${f.form} in: ${text}`); }
  jobs.push({ id: Reader.key(text), text, slots });
}
for (const [slot, list] of Object.entries(words)) if (used.has(slot)) list.forEach((word, i) => jobs.push({ id: Reader.slotFile(slot, word), word, slot, halves: slot === 'c' && halves.c[i] }));

jobs.sort((a, b) => !!a.text - !!b.text); // the short words first
const known = fs.existsSync(index) ? JSON.parse(fs.readFileSync(index, 'utf8').replace(/^[^{]*|;\s*$/g, '')) : {};
const todo = jobs.filter(j => !(j.id in known) || !fs.existsSync(path.join(audio, j.id + '.mp3')));

if (!part) {
  console.log(`${jobs.length} recordings, ${todo.length} to make`);
  const runs = Math.min(Number(many), Math.ceil(todo.length / 5));
  await Promise.all(Array.from({ length: runs }, (_, i) => new Promise((yes, no) => spawn(process.execPath, [fileURLToPath(import.meta.url), scratch, game, runs, String(i)], { stdio: 'inherit' })
    .on('exit', code => code ? no(new Error(`Part ${i} stopped`)) : yes()))));
  const made = Object.assign({}, known, ...Array.from({ length: runs }, (_, i) => JSON.parse(fs.readFileSync(path.join(scratch, `${game}-${i}.json`), 'utf8'))));
  const list = Object.fromEntries(jobs.map(j => [j.id, made[j.id]]));
  fs.writeFileSync(index, `// Made by violet/voice/make-voices.mjs. Every recording, and where to cut the ones that names are put into.\nwindow.VOICE = ${JSON.stringify(list)};\n`);
  for (const f of fs.readdirSync(audio)) if (f.endsWith('.mp3') && !(f.slice(0, -4) in list)) fs.unlinkSync(path.join(audio, f));
  process.exit();
}

// ---------- Recording ----------
const speaker = await makeSpeaker(scratch, { voice: 'af_heart', speed: .95, threads: 1 });
// Stand in for the changing words while a sentence is recorded. They begin with H, which is only breath: the
// mouth does not get ready for it, as it does for a T or a K, and that can be heard. They end with S, which has a hiss
// that is easy to find the end of. Those are the places to cut. The words themselves are recorded the other way round:
// after an S (or after a T, when they begin with a hiss themselves), and before an H.
const STANDIN = 'Hess';
const CARRIERS = {
  S: '{} hums a tune outside.', M: 'They miss {} horribly.', C: 'They miss {}, however late it is.', E: 'They all miss {}.', Q: 'Did they miss {}?',
  PS: '{} head is sore.', PM: 'They miss {} house again.', PE: 'They all miss {}.',
};
const OWN = { t: { M: 'It was Tess {} humming.', C: 'They saw Tess {}, however late it is.', E: 'They all miss Tess {}.', Q: 'Did they miss Tess {}?' }, c: { M: 'Is this {} Clan here?' }, '#': { S: '{} heavy rocks fell.', M: 'They miss {} heavy rocks.', C: 'They miss {}, however late it is.', E: 'They all miss {}.' } };

const bare = s => s.replace(/[ˈˌ]/g, '');
// Where a word is in the sounds, no matter how it is stressed. Returns [first, one past the last].
function where(sounds, word, from) {
  const at = sounds.map((c, i) => [c, i]).filter(([c]) => !'ˈˌ'.includes(c)), text = at.map(a => a[0]).join(''), want = bare(word);
  for (let i = text.indexOf(want); i >= 0; i = text.indexOf(want, i + 1)) {
    if (at[i][1] < from || /[^\s"“”'(—-]/.test(text[i - 1] ?? ' ')) continue;
    let first = at[i][1]; while (first && 'ˈˌ'.includes(sounds[first - 1])) first--;
    return [first, at[i + want.length - 1][1] + 1];
  }
  throw new Error(`Cannot hear "${word}" in ${sounds.join('')}`);
}
// The quietest moment between two samples
function quiet(a, from, to) {
  let best = Math.max(0, Math.min(a.length, from)), least = Infinity;
  for (let i = Math.max(120, from); i <= Math.min(a.length - 120, to); i += 24) {
    let sum = 0;
    for (let j = i - 120; j < i + 120; j++) sum += a[j] * a[j];
    if (sum < least * .98) { least = sum; best = i; }
  }
  return best;
}
const loud = a => { let first = a.findIndex(x => Math.abs(x) > .004), last = a.length - 1; while (last > first && Math.abs(a[last]) < .004) last--; return [Math.max(0, first - 240), Math.min(a.length, last + 1200)]; };
// The end of a piece, just before the breath at position i. The voice runs about a twentieth of a second ahead of the
// lengths that the model gives. After a sound that is sung, the breath begins where the hum of the voice falls away.
function until(r, from, i, pause, spare = 240) {
  const a = r.audio, at = r.time(i) - 1200;
  let end = at + spare;
  if (pause) end = quiet(a, at - 2400, at);
  else if (/[mnŋlɹjwæɑɒɔəɛɜɪiʊuʌᵊᵻAIOWY]/.test(r.sounds.slice(0, i).filter(c => /[^\sˈˌ"“”']/.test(c)).at(-1) || '')) {
    const hum = at => { let sum = 0, low = 0; for (let j = Math.max(0, at - 150); j < at + 150; j++) { low += ((a[j] || 0) - low) * .1; sum += low * low; } return Math.sqrt(sum); };
    let most = 0;
    for (let k = at - 3600; k < at; k += 60) most = Math.max(most, hum(k));
    end = at + 240;
    for (let k = at - 1440; k < at + 240; k += 24) if (hum(k) < most * .35) { end = k; break; }
  }
  const piece = a.slice(from, Math.max(from, end)), fade = Math.min(600, piece.length);
  for (let k = 0; k < fade; k++) piece[piece.length - 1 - k] *= k / fade;
  return piece;
}
// What comes after the hiss of an S or a Z that ends at position i: from the moment after its loudest
// that it drops to a quarter of that, and on until it is all gone.
function hissEnd(r, i) {
  const a = r.audio, y = r.time(i), hiss = at => { let sum = 0; for (let j = Math.max(2, at - 60); j < at + 60; j++) sum += ((a[j] || 0) - 2 * (a[j - 1] || 0) + (a[j - 2] || 0)) ** 2; return Math.sqrt(sum); };
  let most = 0, peak = 0, start = Math.max(0, y - 1200), gone = 0;
  for (let at = y - 4300; at < y - 900; at += 60) if (hiss(at) > most) { most = hiss(at); peak = at; }
  for (let at = peak; at < y + 480; at += 24) if (hiss(at) < most / 4) { start = at; break; }
  for (let at = start, least = Infinity; at <= start + 600; at += 24) if (hiss(at) < least * .9) { least = hiss(at); gone = at; }
  return Math.max(0, gone);
}

// Writes some pieces after each other, a little apart, and returns their lengths and cuts.
function save(id, pieces, whole) {
  const apart = pieces.length > 1 ? 1500 : 0, cuts = [];
  let size = 0;
  pieces.forEach((p, i) => { if (i) { size += apart; cuts.push(size / UNIT); } size += Math.ceil(p.length / UNIT) * UNIT; cuts.push(size / UNIT); });
  const all = new Float32Array(size);
  let at = 0;
  for (const p of pieces) { all.set(p, at); at += Math.ceil(p.length / UNIT) * UNIT + apart; }
  for (let i = 0; i < all.length; i++) { const x = all[i] * 1.25; all[i] = Math.abs(x) < .7 ? x : Math.sign(x) * (.7 + .28 * Math.tanh((Math.abs(x) - .7) / .28)); }
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'f32le', '-ar', String(RATE), '-ac', '1', '-i', '-', '-b:a', '32k', path.join(audio, id + '.mp3')], { input: Buffer.from(all.buffer) });
  return whole ? 1 : [size / UNIT, ...cuts];
}
// "Ash's", with the right sound at the end
const owns = p => p + (/[szʃʒʧʤ]$/.test(p) ? 'ᵻz' : /[ptkfθ]$/.test(p) ? 's' : 'z');

const made = {};
const keep = () => fs.writeFileSync(path.join(scratch, `${game}-${part}.json`), JSON.stringify(made));
const record = async job => {
  if (job.text) {
    let text = job.text;
    text = text.replace(/\{[ntcr#]\}/g, STANDIN);
    const r = await speaker.say(text), [first, last] = loud(r.audio);
    if (!job.slots.length) return save(job.id, [r.audio.subarray(first, last)], true);
    const pieces = [];
    let from = first, seen = 0;
    for (const f of job.slots) {
      const word = bare(await speaker.phonemes(STANDIN));
      let [a, b] = where(r.sounds, word, seen);
      if (f.form[0] === 'P') while (/[ᵻsz]/.test(r.sounds[b] || '')) b++;
      const before = a === 0 ? new Float32Array(0) : until(r, from, a, false, -120);
      pieces.push(before);
      from = Math.max(from + before.length, hissEnd(r, b)); seen = b;
    }
    // Nothing but a full stop after the last name
    pieces.push(/[^\s.,!?"'“”…:;]/.test(r.sounds.slice(seen).join('')) ? r.audio.subarray(from, Math.max(from, last)) : new Float32Array(0));
    return save(job.id, pieces);
  }
  let said;
  if (job.halves) { const [a, b] = [await speaker.phonemes(job.halves[0]), await speaker.phonemes(job.halves[1])]; said = a + b.replace('ˈ', 'ˌ'); } else said = await speaker.phonemes(job.word);
  const pieces = [];
  for (const form of Reader.FORMS[job.slot]) {
    const own = (OWN[job.slot] || CARRIERS)[form], hisses = /^[ˈˌ]?[szʃʒ]/.test(said), line = hisses ? own.replace(/(miss|Tess|this) \{/, (all, w) => ({ miss: 'meet', Tess: 'Kit', this: 'that' })[w] + ' {') : own;
    const word = form[0] === 'P' ? owns(said) : said;
    const around = await speaker.phonemes(line.replace('{}', 'Zug')), as = around.replace(/z[ˈˌ]?[ʌ]ɡ/, word.replace(/\$/g, ''));
    if (as === around) throw new Error(`No place for a word in ${around}`);
    const r = await speaker.say(line.replace('{}', job.word), as), [first, last] = loud(r.audio), [a, b] = where(r.sounds, word, 0);
    const from = !a ? first : hisses ? quiet(r.audio, r.time(a) - 2640, r.time(a) - 720) : hissEnd(r, a);
    pieces.push(/[EQ]$/.test(form) ? r.audio.subarray(from, last) : until(r, from, b, form === 'C'));
  }
  return save(job.id, pieces);
};
const mine = todo.filter((_, i) => i % Number(many) === Number(part));
for (const [i, job] of mine.entries()) {
  made[job.id] = await record(job);
  if (i % 20 === 19) keep();
  if (i % 100 === 99) console.log(`Part ${part}: ${i + 1} of ${mine.length}`);
}
keep();
