import { DurableObject } from 'cloudflare:workers';

// Saved drawings. Each section + secret word gets its own album. A drawing is kept as
// "meta:<id>" { id, savedAt, made, page, thumb } plus "image:<id>", so the album can be listed
// without reading every picture. A deleted drawing leaves { id, savedAt, gone } behind, so
// that other devices delete it too.
const MAX_DRAWINGS = 100;
const MAX_GONE = 300;
const MAX_IMAGE = 700000; // Durable Objects hold at most 2 MB per value
const MAX_THUMB = 40000;
export const MAX_DRAWING_BYTES = MAX_IMAGE + MAX_THUMB + 1000;

export class Drawings extends DurableObject {
  async list() {
    return [...(await this.ctx.storage.list({ prefix: 'meta:' })).values()];
  }

  async read(id) {
    const all = await this.ctx.storage.get([`meta:${id}`, `image:${id}`]);
    return { entry: all.get(`meta:${id}`) ?? null, image: all.get(`image:${id}`) ?? null };
  }

  // Keeps the newest version, and returns whichever that is. Returns null if the album is full.
  async write(entry, image) {
    const all = await this.list();
    const current = all.find(d => d.id === entry.id);
    if (current && current.savedAt > entry.savedAt) return current;

    if (entry.gone) {
      const old = all.filter(d => d.gone && d.id !== entry.id).sort((a, b) => b.savedAt - a.savedAt).slice(MAX_GONE - 1);
      if (old.length) await this.ctx.storage.delete(old.slice(0, 128).map(d => `meta:${d.id}`));
      await this.ctx.storage.put(`meta:${entry.id}`, entry);
      await this.ctx.storage.delete(`image:${entry.id}`);
      return entry;
    }
    if ((!current || current.gone) && all.filter(d => !d.gone).length >= MAX_DRAWINGS) return null;
    await this.ctx.storage.put({ [`meta:${entry.id}`]: entry, [`image:${entry.id}`]: image });
    return entry;
  }
}

const isPicture = (value, max) =>
  typeof value === 'string' && value.length <= max && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(value);

// POST /api/drawings { section, word }                                          -> { drawings }
// POST /api/drawings { section, word, id }                                      -> { entry, image }
// POST /api/drawings { section, word, id, savedAt, made, page, thumb, image }   -> { entry }
// POST /api/drawings { section, word, id, savedAt, gone: true }                 -> { entry }
export async function drawings(body, store, reply) {
  const { id, savedAt, made, page, thumb, image, gone } = body;
  if (id === undefined) return reply({ drawings: await store.list() });
  if (typeof id !== 'string' || !/^[a-z0-9]{1,40}$/.test(id)) return reply({ error: 'bad id' }, 400);
  if (savedAt === undefined) return reply(await store.read(id));

  if (!Number.isFinite(savedAt)) return reply({ error: 'bad save' }, 400);
  // A device with a fast clock must not block saves from the others.
  const entry = { id, savedAt: Math.min(savedAt, Date.now() + 60000) };
  if (gone === true) {
    entry.gone = true;
  } else {
    if (!Number.isFinite(made) || typeof page !== 'string' || !/^[a-z]{1,20}$/.test(page)
        || !isPicture(thumb, MAX_THUMB) || !isPicture(image, MAX_IMAGE)) {
      return reply({ error: 'bad save' }, 400);
    }
    Object.assign(entry, { made, page, thumb });
  }
  const kept = await store.write(entry, image);
  return kept ? reply({ entry: kept }) : reply({ error: 'album full' }, 409);
}
