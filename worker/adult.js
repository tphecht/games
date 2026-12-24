import { DurableObject } from 'cloudflare:workers';

// The lock on /adult. The files under adult/files/ are encrypted, and this store holds the key
// and the password that releases it, so neither is ever in this public repository.
// It also keeps that page's three save files.
//
//   { op: 'open', password }               -> { key, saves }
//   { op: 'save', key, slot, data }        -> {}      data: null empties the slot
//   { op: 'setup', key, password }         -> {}      sets or changes the password
//
// Only the real key passes KEY_HASH, so nobody else can run setup.
const KEY_HASH = 'd8f2e7ccd4f357e0fe8890d1ae5f3dc152a453f10cb2894705209278684308c1';
const SLOTS = ['1', '2', '3', 'shared'];
const MAX_WRONG = 10;                 // wrong guesses for one visitor
const MAX_WRONG_ALL = 300;            // and for everybody together
const WAIT = 15 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;

const hash = async (text) =>
  [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))]
    .map((b) => b.toString(16).padStart(2, '0')).join('');

export class Adult extends DurableObject {
  // Counts a guess before checking it, so that guesses sent together all count.
  // tries is { visitor: { count, until } }, kept in storage because this object can be unloaded.
  async open(who, password) {
    const now = Date.now();
    const tries = Object.fromEntries(Object.entries(await this.ctx.storage.get('tries') ?? {}).filter(([, t]) => t.until > now));
    const mine = tries[who] ??= { count: 0, until: now + WAIT };
    const all = tries.everybody ??= { count: 0, until: now + DAY };
    if (mine.count >= MAX_WRONG || all.count >= MAX_WRONG_ALL) return { wait: true };
    mine.count++;
    all.count++;
    await this.ctx.storage.put('tries', tries);

    const lock = await this.ctx.storage.get('lock');
    if (!lock || lock.password !== await hash(lock.key + password)) return {};
    delete tries[who];
    all.count--;
    await this.ctx.storage.put('tries', tries);
    const saves = await this.ctx.storage.list({ prefix: 'save:' });
    return { key: lock.key, saves: Object.fromEntries([...saves].map(([k, v]) => [k.slice(5), v])) };
  }

  async setup(key, password) {
    await this.ctx.storage.put('lock', { key, password: await hash(key + password) });
  }

  async save(slot, data) {
    if (data) await this.ctx.storage.put(`save:${slot}`, data);
    else await this.ctx.storage.delete(`save:${slot}`);
  }
}

export async function adult(body, request, env, reply) {
  const { op, key, password, slot, data } = body ?? {};
  const store = env.ADULT.getByName('shelf');
  if (op === 'open' && typeof password === 'string') {
    const visitor = await hash(`visitor ${request.headers.get('CF-Connecting-IP')}`);
    const r = await store.open(visitor, password);
    return r.key ? reply(r) : reply({ error: r.wait ? 'wait' : 'wrong' }, r.wait ? 429 : 403);
  }
  if (typeof key !== 'string' || await hash(key) !== KEY_HASH) return reply({ error: 'locked' }, 403);
  if (op === 'setup' && typeof password === 'string' && password) {
    await store.setup(key, password);
    return reply({});
  }
  if (op === 'save' && SLOTS.includes(slot) && (data === null || (typeof data === 'object' && !Array.isArray(data)))) {
    await store.save(slot, data);
    return reply({});
  }
  return reply({ error: 'bad request' }, 400);
}
