import { DurableObject } from 'cloudflare:workers';

// Bug reports that players send from the menu of a game. Anyone can put one in; only whoever holds the key can read them.
// The key itself is not in this repository, only its SHA-256.
//
//   POST /api/bugs       { game, text, about }                      -> { ok }
//   GET  /api/bugs       Authorization: Bearer KEY                  -> { reports }
//   POST /api/bugs/mark  Authorization: Bearer KEY  { id, state }   -> { ok }    state: 'taken', or 'done', which deletes it

const KEY_HASH = '1eb1a14fd72b8f2848fe6da249e3c2b0c166a3209776e071fafa9a3ea604552b';
const GAMES = ['kitbash'];
const MAX_BYTES = 24000, MAX_TEXT = 1500, MAX_ABOUT = 20000, MAX_KEPT = 150, PER_DAY = 40, PER_PERSON = 5, HOUR = 3600e3;
const reply = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export class Bugs extends DurableObject {
  recent = new Map(); // who sent when, only in memory, to slow down floods

  async add(who, report) {
    const now = Date.now(), mine = (this.recent.get(who) || []).filter(t => now - t < HOUR);
    if (mine.length >= PER_PERSON) return 'slow down';
    const all = [...(await this.ctx.storage.list({ prefix: 'r' })).values()];
    if (all.length >= MAX_KEPT || all.filter(r => now - r.at < 24 * HOUR).length >= PER_DAY) return 'full';
    if (this.recent.size > 500) this.recent.clear();
    this.recent.set(who, [...mine, now]);
    const id = 'r' + now.toString(36) + crypto.randomUUID().slice(0, 4);
    await this.ctx.storage.put(id, { id, at: now, state: 'new', ...report });
    return null;
  }
  async read() { return [...(await this.ctx.storage.list({ prefix: 'r' })).values()]; }
  async mark(id, state) {
    const r = await this.ctx.storage.get(id);
    if (!r) return false;
    if (state === 'done') await this.ctx.storage.delete(id); else await this.ctx.storage.put(id, { ...r, state });
    return true;
  }
}

async function holdsKey(request) {
  const key = request.headers.get('Authorization')?.match(/^Bearer ([0-9a-f]{64})$/)?.[1];
  if (!key) return false;
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
  return [...new Uint8Array(hash)].map(n => n.toString(16).padStart(2, '0')).join('') === KEY_HASH;
}

export async function bugs(request, env, pathname) {
  const box = env.BUGS.getByName('box');
  if (pathname === '/api/bugs' && request.method === 'GET') return await holdsKey(request) ? reply({ reports: await box.read() }) : reply({ error: 'no' }, 403);
  if (request.method !== 'POST' || !['/api/bugs', '/api/bugs/mark'].includes(pathname)) return reply({ error: 'not found' }, 404);
  if (Number(request.headers.get('Content-Length')) > MAX_BYTES) return reply({ error: 'too big' }, 413);
  const raw = await request.text();
  if (raw.length > MAX_BYTES) return reply({ error: 'too big' }, 413);
  let body; try { body = JSON.parse(raw); } catch { return reply({ error: 'bad JSON' }, 400); }
  if (pathname === '/api/bugs/mark') {
    if (!await holdsKey(request)) return reply({ error: 'no' }, 403);
    if (typeof body?.id !== 'string' || !['taken', 'done'].includes(body.state)) return reply({ error: 'bad mark' }, 400);
    return await box.mark(body.id, body.state) ? reply({ ok: true }) : reply({ error: 'not found' }, 404);
  }
  const { game, text, about } = body ?? {};
  if (!GAMES.includes(game) || typeof text !== 'string' || text.trim().length < 5) return reply({ error: 'bad report' }, 400);
  const extra = typeof about === 'string' ? about.slice(0, MAX_ABOUT) : '';
  const why = await box.add(request.headers.get('CF-Connecting-IP') || '?', { game, text: text.trim().slice(0, MAX_TEXT), about: extra });
  return why ? reply({ error: why }, 429) : reply({ ok: true });
}
