import { DurableObject } from 'cloudflare:workers';
import { Drawings, drawings, MAX_DRAWING_BYTES } from './drawings.js';
import { Adult, adult } from './adult.js';
import { Kitbash, kitbash } from './kitbash.js';
import { Bugs, bugs } from './bugs.js';

export { Drawings, Adult, Kitbash, Bugs };

// Saved games. Each section + secret word gets its own small store, holding
// { savedAt, data } for each game. A secret word is easy to guess, so nothing
// but game progress belongs here.
const SECTIONS = ['violet', 'freya', 'felix'];
const MAX_BYTES = 20000;
const MAX_GAMES = 50;

export class Progress extends DurableObject {
  async read() {
    return Object.fromEntries(await this.ctx.storage.list());
  }

  // Keeps the newest save, so a tablet that was offline can't undo later progress.
  async write(gameId, entry) {
    const all = await this.ctx.storage.list();
    const current = all.get(gameId);
    if (!current && all.size >= MAX_GAMES) return null;
    if (current && current.savedAt > entry.savedAt) return current;
    await this.ctx.storage.put(gameId, entry);
    return entry;
  }
}

const reply = (body, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export default {
  // POST /api/progress { section, word }                        -> { games }
  // POST /api/progress { section, word, gameId, savedAt, data } -> { entry }
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname.startsWith('/api/kitbash/')) return kitbash(request, env, pathname); // described in kitbash.js
    if (pathname === '/api/bugs' || pathname === '/api/bugs/mark') return bugs(request, env, pathname); // described in bugs.js
    const isDrawings = pathname === '/api/drawings'; // described in drawings.js
    const isAdult = pathname === '/api/adult'; // described in adult.js
    if (pathname !== '/api/progress' && !isDrawings && !isAdult) return reply({ error: 'not found' }, 404);
    if (request.method !== 'POST') return reply({ error: 'use POST' }, 405);
    const maxBytes = isDrawings ? MAX_DRAWING_BYTES : MAX_BYTES;
    if (Number(request.headers.get('Content-Length')) > maxBytes) return reply({ error: 'too big' }, 413);

    const text = await request.text();
    if (text.length > maxBytes) return reply({ error: 'too big' }, 413);
    let body;
    try { body = JSON.parse(text); } catch { return reply({ error: 'bad JSON' }, 400); }

    if (isAdult) return adult(body, request, env, reply);

    const { section, word, gameId, savedAt, data } = body ?? {};
    if (!SECTIONS.includes(section) || typeof word !== 'string' || !/^[a-z0-9]{3,20}$/.test(word)) {
      return reply({ error: 'bad section or word' }, 400);
    }
    if (isDrawings) return drawings(body, env.DRAWINGS.getByName(`${section}:${word}`), reply);
    const store = env.PROGRESS.getByName(`${section}:${word}`);
    if (gameId === undefined) return reply({ games: await store.read() });

    if (typeof gameId !== 'string' || !/^[a-z0-9-]{1,60}$/.test(gameId) || !Number.isFinite(savedAt)
        || !data || typeof data !== 'object' || Array.isArray(data)) {
      return reply({ error: 'bad save' }, 400);
    }
    // A device with a fast clock must not block saves from the others.
    const entry = await store.write(gameId, { savedAt: Math.min(savedAt, Date.now() + 60000), data });
    return entry ? reply({ entry }) : reply({ error: 'too many games' }, 409);
  },
};
