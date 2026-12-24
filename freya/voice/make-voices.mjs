// Records the spoken lines for Freya's games with the open Kokoro voice model (Apache-2.0).
// Only needed when lines change. In a scratch folder outside this repo, with ffmpeg installed:
//   npm i kokoro-js@1.2.1 kokoro-q8-shards@1.0.0 @pipedog/kokoro@0.12.0
//   node <this file> <scratch folder> [part/parts]     such as 1/3, to share the work between three runs
// It records only the lines that have no recording yet, so delete an mp3 to have it made again.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const freya = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const mods = path.join(path.resolve(process.argv[2]), 'node_modules');
const [part, parts] = (process.argv[3] || '1/1').split('/').map(Number);

// Who speaks with which Kokoro voice, and how fast
const VOICES = {
  narrator: ['af_heart', 0.9], luna: ['af_bella', 0.95], giraffe: ['bf_emma', 0.95], frog: ['am_puck', 0.95],
  owl: ['bm_george', 0.92], bunny: ['af_nicole', 1.1], turtle: ['am_michael', 0.75], pet: ['af_bella', 1],
  pip: ['af_sky', 1], mama: ['bf_isabella', 0.88], beaver: ['am_fenrir', 0.95]
};

// Every line as [file, who, text]
globalThis.window = globalThis;
const read = file => import(pathToFileURL(path.join(freya, file)));
await read('unicorn-adventure/lines.js');
await read('unicorn-adventure/art.js');
if (fs.existsSync(path.join(freya, 'world/lines.js'))) {
  await read('world/lines.js');
  fs.mkdirSync(path.join(freya, 'world/audio'), { recursive: true });
}
await read('house/lines.js');
fs.mkdirSync(path.join(freya, 'house/audio'), { recursive: true });
for (const f of ['pets.js', 'items.js', 'lines.js']) (0, eval)(fs.readFileSync(path.join(freya, 'pet-care', f), 'utf8').replace(/^const (Pets|ITEMS|PetLines) =/m, 'globalThis.$1 ='));
// The drawing game's lines.js also uses the name LINES, so it is read inside a function of its own
fs.mkdirSync(path.join(freya, 'drawing/audio'), { recursive: true });
const drawing = (0, eval)(`(() => { ${['things.js', 'lines.js'].map(f => fs.readFileSync(path.join(freya, 'drawing', f), 'utf8')).join('\n')}\nreturn DrawingLines; })()`);
const lines = [
  ...Object.entries(LINES).map(([id, [who, text]]) => [`unicorn-adventure/audio/${id}.mp3`, who, text]),
  ...PetLines.all().map(([who, text]) => [`pet-care/audio/${PetLines.file(text)}.mp3`, who, text]),
  ...Object.entries(window.WORLD_LINES || {}).map(([id, text]) => [`world/audio/${id}.mp3`, 'narrator', text]),
  ...Object.entries(window.HOUSE_LINES).map(([id, text]) => [`house/audio/${id}.mp3`, 'narrator', text]),
  ...drawing.all().map(text => [`drawing/audio/${drawing.file(text)}.mp3`, 'narrator', text])
];
const todo = lines.filter(([file]) => !fs.existsSync(path.join(freya, file))).filter((_, i) => i % parts === part - 1);
console.log(`${lines.length} lines, ${todo.length} to record here`);

const { KokoroTTS } = await import(pathToFileURL(path.join(mods, 'kokoro-js/dist/kokoro.js')));
const kokoroRequire = createRequire(path.join(mods, 'kokoro-js/dist/kokoro.js'));
const { Tensor } = kokoroRequire('@huggingface/transformers');
const ort = createRequire(kokoroRequire.resolve('@huggingface/transformers'))('onnxruntime-node');
const { DEFAULT_VOCAB: vocab } = await import(pathToFileURL(path.join(mods, '@pipedog/kokoro/dist/kokoro_onnx.js')));
const model = Buffer.concat([0, 1, 2, 3, 4, 5].map(i => fs.readFileSync(path.join(mods, `kokoro-q8-shards/kokoro-q8.part${i}.bin`))));
const session = await ort.InferenceSession.create(model, { intraOpNumThreads: parts > 1 ? 1 : 0 });

const tts = new KokoroTTS(
  async ({ input_ids, style, speed }) => {
    const out = await session.run({
      input_ids: new ort.Tensor('int64', input_ids.data, input_ids.dims),
      style: new ort.Tensor('float32', style.data, style.dims),
      speed: new ort.Tensor('float32', speed.data, speed.dims)
    });
    return { waveform: out[session.outputNames[0]] };
  },
  sounds => {
    const ids = [0, ...[...sounds].map(c => vocab[c]).filter(v => v !== undefined), 0];
    return { input_ids: new Tensor('int64', BigInt64Array.from(ids.map(BigInt)), [1, ids.length]) };
  }
);
for (const [file, who, text] of todo) {
  const [voice, speed] = VOICES[who];
  const { audio } = await tts.generate(text, { voice, speed });
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'f32le', '-ar', '24000', '-ac', '1', '-i', '-',
    '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,loudnorm=I=-17:TP=-1.5,apad=pad_dur=0.12',
    '-ar', '24000', '-b:a', '40k', path.join(freya, file)],
  { input: Buffer.from(audio.buffer, audio.byteOffset, audio.byteLength) });
}
console.log('finished');
