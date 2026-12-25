// node adult/tools/build.mjs <private folder>
// Encrypts the private folder (book/*.txt, pics/*.webp, key.txt) into adult/files/.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { parse } from './book.mjs';
import { check } from './check.mjs';

const from = process.argv[2];
const out = path.join(import.meta.dirname, '../files');
const key = Buffer.from(fs.readFileSync(path.join(from, 'key.txt'), 'utf8').trim(), 'base64url');
const mac = (...parts) => parts.reduce((h, p) => h.update(p), crypto.createHmac('sha256', key)).digest();

// The nonce comes from the content, so an unchanged file stays unchanged in git.
function seal(name, data) {
  const iv = mac(name, '\0', data).subarray(0, 12);
  const c = crypto.createCipheriv('aes-256-gcm', key, iv);
  return Buffer.concat([iv, c.update(data), c.final(), c.getAuthTag()]);
}

// Curly quotes. A quote opens when a space, or nothing, stands before it.
const curl = (s) => s.replace(/["']/g, (q, i) => {
  const before = s.slice(0, i).replace(/\*/g, '').slice(-1);
  const opens = !before || /[\s(“"]/.test(before);
  if (q === '"') return opens ? '“' : '”';
  return opens && /[A-Z]/.test(s[i + 1]) ? '‘' : '’';
}).replace(/\.\.\./g, '…');

const pages = parse(path.join(from, 'book'));
const { problems, endings } = check(pages);
const pics = {};
fs.mkdirSync(out, { recursive: true });
const keep = new Set(['story.bin']);
for (const f of fs.readdirSync(path.join(from, 'pics')).filter((f) => f.endsWith('.webp'))) {
  const name = f.slice(0, -5);
  pics[name] = `${mac(name).toString('hex').slice(0, 10)}.bin`;
  keep.add(pics[name]);
  fs.writeFileSync(path.join(out, pics[name]), seal(name, fs.readFileSync(path.join(from, 'pics', f))));
}
for (const id in pages) if (pages[id].pic && !pics[pages[id].pic]) problems.push(`${id}: no picture ${pages[id].pic}`);
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }

const curled = JSON.parse(JSON.stringify(pages), (k, v) =>
  (typeof v === 'string' && !['to', 'if', 'pic', 'flow'].includes(k) ? curl(v) : v));
const story = JSON.stringify({ pages: curled, pics, endings: endings.map(curl).sort() });
fs.writeFileSync(path.join(out, 'story.bin'), seal('story', zlib.gzipSync(story, { level: 9 })));
for (const f of fs.readdirSync(out)) if (!keep.has(f)) fs.rmSync(path.join(out, f));
console.log(`${Object.keys(pages).length} pages, ${endings.length} endings, ${Object.keys(pics).length} pictures`);
