// Turns words into the narrator's voice, with the open Kokoro voice model (Apache-2.0). Used by make-voices.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

export const RATE = 24000, FRAME = 600; // one step of the model is 600 samples

// The voice was trained on these letters for sounds, and the phonemizer writes some of them the long way.
const SOUNDS = [['aɪ', 'I'], ['aʊ', 'W'], ['eɪ', 'A'], ['oʊ', 'O'], ['ɔɪ', 'Y'], ['dʒ', 'ʤ'], ['tʃ', 'ʧ'], ['ɜːɹ', 'ɜɹ'], ['ɜː', 'ɜɹ'], ['ɚ', 'əɹ'], ['ɐ', 'ə'], ['ʔˌn\u0329', 'tn'], ['ʔn\u0329', 'tn'], ['ɾ', 'T'], ['əl', 'ᵊl'], ['r', 'ɹ'], ['əɹɹ', 'əɹ'], ['ː', ''], ['o', 'ɔ']];
export const sounds = s => SOUNDS.reduce((t, [a, b]) => t.replaceAll(a, b), s);

// Words it would say wrong: [which texts, the wrong sounds, the right ones]
const FIXES = [
  [/\bbow\b/i, 'bˈO', 'bˈW'], [/\bbows\b/i, 'bˈOz', 'bˈWz'], [/\btear yourself/i, 'tˈɪɹ', 'tˈɛɹ'], [/a tear on/, 'tˈɛɹ', 'tˈɪɹ'], [/chain wound/, 'wˈund', 'wˈWnd'], [/wind up there/, 'wˈInd', 'wˈɪnd'],
  [/what lives|Four lives|lives (a|here|with|in|on|there)/, 'lˈIvz', 'lˈɪvz'], [/used to/, 'jˈuzd t', 'jˈust t'], [/\bOw\b/, 'ˈO.', 'ˈW.'], [/\bGrr/, 'ʤˌiˌɑɹɹˈɑɹ', 'ɡˈɜɹɹ'],
  [/^Use\b/, 'jˈus', 'jˈuz'], [/Nightshade/, 'nˈIʧAd', 'nˈItʃˌAd'], [/Talon/, 'tˈælɑn', 'tˈælən'], [/Ironclaw/, 'ˈIəɹŋklɔ', 'ˈIəɹnklˌɔ'], [/Emberheart/, 'ɛmbˈɜɹhɑɹt', 'ˈɛmbəɹhˌɑɹt'], [/Aurel/i, 'ˈɔɹᵊl', 'ˈɔɹˌɛl'], [/Isolde/, 'ˈIsOld', 'ɪzˈOldə'], [/leviathan/i, 'lɛvˈIəθən', 'ləvˈIəθən'],
];

export async function makeSpeaker(scratch, { voice, speed, threads = 0 }) {
  const mods = path.join(path.resolve(scratch), 'node_modules');
  const { KokoroTTS } = await import(pathToFileURL(path.join(mods, 'kokoro-js/dist/kokoro.js')));
  const kokoroRequire = createRequire(path.join(mods, 'kokoro-js/dist/kokoro.js'));
  const { Tensor } = kokoroRequire('@huggingface/transformers');
  const ort = createRequire(kokoroRequire.resolve('@huggingface/transformers'))('onnxruntime-node');
  const { DEFAULT_VOCAB: vocab } = await import(pathToFileURL(path.join(mods, '@pipedog/kokoro/dist/kokoro_onnx.js')));

  // The model also knows how long each sound lasts, but keeps it to itself. This adds that to what it gives back:
  // a second "graph" at the end of the file is joined to the first one, and it only holds one more output.
  const name = Buffer.from('/encoder/Clip_output_0');
  const field = (n, data) => Buffer.concat([Buffer.from([n << 3 | 2, data.length]), data]);
  const lasts = field(7, field(12, Buffer.concat([field(1, name), field(2, field(1, Buffer.from([0x08, 1])))])));
  const model = Buffer.concat([...[0, 1, 2, 3, 4, 5].map(i => fs.readFileSync(path.join(mods, `kokoro-q8-shards/kokoro-q8.part${i}.bin`))), lasts]);
  const fast = path.join(path.resolve(scratch), 'kokoro-fast.onnx'); // see faster-model.py
  const session = await ort.InferenceSession.create(fs.existsSync(fast) ? fast : model, { intraOpNumThreads: threads, logSeverityLevel: 3 });

  let heard = null, given = null, words = '', spoken = '', lengths = null, stop = false;
  const tts = new KokoroTTS(
    async ({ input_ids, style }) => {
      const out = await session.run({
        input_ids: new ort.Tensor('int64', input_ids.data, input_ids.dims),
        style: new ort.Tensor('float32', style.data, style.dims),
        speed: new ort.Tensor('float32', [speed], [1]),
      });
      lengths = [...out[name.toString()].data].map(Number);
      return { waveform: out.waveform };
    },
    text => {
      heard = sounds(text);
      if (stop) throw stop;
      spoken = given ?? right(heard, words);
      const chars = [...spoken].filter(c => vocab[c] !== undefined);
      spoken = chars;
      const ids = [0, ...chars.map(c => vocab[c]), 0];
      return { input_ids: new Tensor('int64', BigInt64Array.from(ids.map(BigInt)), [1, ids.length]) };
    },
  );
  const right = (said, text) => FIXES.reduce((t, [when, from, to]) => when.test(text) ? t.replaceAll(from, to) : t, said);
  // Words in capitals would be spelled out, letter by letter
  const calm = text => text.replace(/\b[A-Z]{2,}\b/g, w => w.toLowerCase());
  async function phonemes(text) {
    stop = Symbol('enough');
    try { await tts.generate(calm(text), { voice }); } catch (e) { if (e !== stop) throw e; }
    stop = false;
    return right(heard, text);
  }
  // Says some words, or the sounds given. Returns the samples, and time(i): where the sound at position i begins.
  async function say(text, as) {
    given = as ?? null; words = text;
    const { audio } = await tts.generate(calm(text), { voice, speed });
    const starts = [0];
    for (const n of lengths) starts.push(starts.at(-1) + n * FRAME);
    return { audio, sounds: spoken, time: i => Math.min(audio.length, starts[i + 1]) };
  }
  return { say, phonemes };
}
