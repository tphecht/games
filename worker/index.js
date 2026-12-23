import { DurableObject } from 'cloudflare:workers';

// Saved games. Each section + secret word gets its own small store, holding
// { savedAt, data } for each game. A secret word is easy to guess, so nothing
// but game progress belongs here.
const SECTIONS = ['violet', 'freya'];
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
    if (new URL(request.url).pathname !== '/api/progress') return reply({ error: 'not found' }, 404);
    if (request.method !== 'POST') return reply({ error: 'use POST' }, 405);
    if (Number(request.headers.get('Content-Length')) > MAX_BYTES) return reply({ error: 'too big' }, 413);

    const text = await request.text();
    if (text.length > MAX_BYTES) return reply({ error: 'too big' }, 413);
    let body;
    try { body = JSON.parse(text); } catch { return reply({ error: 'bad JSON' }, 400); }

    const { section, word, gameId, savedAt, data } = body ?? {};
    if (!SECTIONS.includes(section) || typeof word !== 'string' || !/^[a-z0-9]{3,20}$/.test(word)) {
      return reply({ error: 'bad section or word' }, 400);
    }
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
