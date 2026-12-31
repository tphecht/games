import { DurableObject } from 'cloudflare:workers';
import { Table, VERSION } from '../tyler/kitbash/table.js';
import { BOTS } from '../tyler/kitbash/draft.js';

// Live tables for tyler/kitbash/. Each table code gets its own small store, which runs the game (the rules
// are in tyler/kitbash/table.js), keeps every pick and shop hidden, and decides the fights. Browsers talk to it over a WebSocket and are only ever told what their player may see.
//
//   POST /api/kitbash/new           -> { code }
//   GET  /api/kitbash/table/CODE    -> WebSocket. First message: { do: 'hello', token, name }

const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ';
const MAX_SEATS = 6, MIN_SEATS = 4, MAX_MESSAGE = 6000;
const AWAY = 60e3, OLD = 3 * 24 * 3600e3;
const TIMES = { off: null, on: { draft: 60e3, build: 210e3, battle: 200e3, done: 0 } };
const seed = () => crypto.getRandomValues(new Uint32Array(1))[0];
const cleanName = n => String(n ?? '').replace(/[^\p{L}\p{N} .'_-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16);

export class Kitbash extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    ctx.blockConcurrencyWhile(async () => { this.t = await ctx.storage.get('table') || null; if (this.t && this.t.v !== VERSION) this.t = null; });
  }

  async open(code) {
    if (this.t) return false;
    this.t = { v: VERSION, code, phase: 'lobby', round: 0, pick: 0, timed: false, sharp: false, size: MIN_SEATS, seats: [], packs: [], fights: [], factions: [], fields: [], game: 1, until: null };
    await this.save();
    return true;
  }
  // The rules at work on this table
  get play() { return new Table(this.t, seed, phase => { this.t.until = this.t.timed && TIMES.on[phase] ? Date.now() + TIMES.on[phase] : null; }); }
  async save() {
    this.t.touched = Date.now();
    await this.ctx.storage.put('table', this.t);
    const gone = this.t.phase === 'lobby' || this.t.phase === 'done' || !this.waited() ? [] : this.t.seats.filter(s => s.token && s.gone && !s.auto).map(s => s.gone + AWAY);
    await this.ctx.storage.setAlarm(Math.max(Date.now() + 50, Math.min(this.t.until ?? Infinity, ...gone, Date.now() + OLD)));
  }
  async alarm() {
    const t = this.t, now = Date.now();
    if (!t) return;
    if (now - t.touched >= OLD - 5000 && !this.ctx.getWebSockets().length) { await this.ctx.storage.deleteAll(); this.t = null; return; }
    if (this.waited()) for (const s of t.seats) if (s.token && s.gone && now - s.gone >= AWAY - 100) s.auto = true;
    if (t.until && now >= t.until - 100) { t.until = null; this.play.timeUp(); }
    this.play.carryOn();
    await this.finish();
  }
  // The computer only plays for someone away while another person is here waiting. With nobody here the game just stops.
  waited() { return this.t.seats.some(s => s.token && !s.gone); }
  async finish() { await this.save(); this.tell(); }

  // Connections
  async fetch(request) {
    if (!this.t) return new Response('No such table', { status: 404 });
    if (request.headers.get('Upgrade') !== 'websocket') return new Response('ok');
    if (this.ctx.getWebSockets().length > 24) return new Response('Too many', { status: 429 });
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ token: null });
    return new Response(null, { status: 101, webSocket: client });
  }
  // Whoever opened the table, or the first person still here if they left
  host() { const s = this.t.seats, i = s.findIndex(x => x.token && x.token === this.t.owner && !x.gone); return i >= 0 ? i : s.findIndex(x => x.token && !x.gone); }
  seatOf(ws) { const k = ws.deserializeAttachment()?.token; return k ? this.t.seats.findIndex(s => s.token === k) : -1; }
  async webSocketMessage(ws, raw) {
    if (!this.t) { ws.close(4004, 'gone'); return; }
    if (typeof raw !== 'string' || raw.length > MAX_MESSAGE) return;
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;
    const problem = m.do === 'hello' ? this.hello(ws, m) : this.act(this.seatOf(ws), m);
    if (problem) { this.send(ws, { no: problem }); this.show(ws); return; }
    await this.finish();
  }
  async webSocketClose(ws) { await this.left(ws); }
  async webSocketError(ws) { await this.left(ws); }
  async left(ws) {
    if (!this.t) return;
    const i = this.seatOf(ws), s = this.t.seats[i];
    if (!s || this.ctx.getWebSockets().some(w => w !== ws && w.readyState === 1 && this.seatOf(w) === i)) return;
    if (this.t.phase === 'lobby') { this.t.seats.splice(i, 1); } else s.gone = Date.now();
    await this.finish();
  }
  send(ws, m) { try { ws.send(JSON.stringify(m)); } catch {} }
  show(ws) { const i = this.seatOf(ws); if (i >= 0) this.send(ws, this.view(i)); }
  tell() { for (const ws of this.ctx.getWebSockets()) if (ws.readyState === 1) this.show(ws); }

  hello(ws, m) {
    const t = this.t;
    if (typeof m.token !== 'string' || !/^[a-z0-9]{16,40}$/.test(m.token)) return 'bad token';
    t.owner ||= m.token;
    const name = cleanName(m.name) || 'Hobbyist';
    let s = t.seats.find(s => s.token === m.token);
    if (!s) {
      if (t.phase === 'lobby') {
        if (t.seats.length >= MAX_SEATS) return 'full';
        s = { token: m.token, name, score: 0 };
        t.seats.push(s);
      } else { // a friend who comes late takes over from a computer drafter
        s = t.seats.find(s => !s.token);
        if (!s) return 'full';
        s.token = m.token; s.name = name; s.ready = false; s.took = true;
      }
    } else if (t.phase === 'lobby') s.name = name;
    s.gone = null; s.auto = false;
    ws.serializeAttachment({ token: m.token });
  }

  // What players do. Returns a reason when it isn't allowed.
  act(i, m) {
    const t = this.t, s = t.seats[i];
    if (!s) return 'say hello first';
    const host = i === this.host();
    if (s.auto) s.auto = false;
    switch (m.do) {
      case 'options':
        if (!host || t.phase !== 'lobby') return 'not now';
        if (typeof m.timed === 'boolean') t.timed = m.timed;
        if ([4, 5, 6].includes(m.size)) t.size = m.size;
        if (typeof m.sharp === 'boolean') t.sharp = m.sharp;
        return;
      case 'start': if (!host || t.phase !== 'lobby') return 'not now'; this.play.start(); return;
      case 'pick': return this.then(this.play.pick(i, m.slot, m.second ?? null, m.at));
      case 'army': return this.play.arrange(i, m.army);
      // The shop. An arrangement can come along, so that parts on miniatures are never out of step.
      case 'buy': case 'reroll': case 'freeze': case 'sell': case 'scrap': {
        const P = this.play;
        if (m.army && t.phase === 'build' && !s.ready) { const why = P.arrange(i, m.army); if (why) return why; }
        return m.do === 'buy' ? P.buy(i, m.slot) : m.do === 'reroll' ? P.reroll(i) : m.do === 'freeze' ? P.freeze(i) : m.do === 'sell' ? P.sell(i, m.u) : P.scrap(i, m.part);
      }
      case 'ready': return this.then(this.play.ready(i, m.army));
      case 'wait': if (t.phase !== 'build') return 'not now'; s.ready = false; return;
      case 'watched': if (t.phase !== 'battle') return 'not now'; s.ready = true; this.play.carryOn(); return;
      case 'cover': { // the host lets the computer play for someone who has wandered off
        const o = t.seats[m.seat];
        if (!host || !o?.token || m.seat === i || t.phase === 'lobby' || t.phase === 'done') return 'not now';
        o.auto = true; this.play.carryOn(); return;
      }
      case 'back': s.auto = false; return;
      case 'again': {
        if (!host || t.phase !== 'done') return 'not now';
        t.seats = t.seats.filter(x => x.token && !x.gone).map(x => ({ token: x.token, name: x.name, score: 0 }));
        t.phase = 'lobby'; t.round = 0; t.packs = []; t.fights = []; t.until = null; t.game++;
        return;
      }
      default: return 'what?';
    }
  }

  then(why) { if (why) return why; this.play.carryOn(); }

  // What one player may see
  view(me) {
    const t = this.t, s = t.seats[me], battle = t.phase === 'battle' || t.phase === 'done', live = t.phase !== 'lobby';
    const out = {
      code: t.code, phase: t.phase, round: t.round, pick: t.pick, timed: t.timed, sharp: !!t.sharp, size: t.size, me, game: t.game,
      fields: live ? t.fields : [], factions: live ? t.factions : [], left: t.until ? Math.max(0, t.until - Date.now()) : null, host: this.host(),
      seats: t.seats.map(x => ({
        name: x.name, bot: x.token ? null : BOTS[x.bot]?.likes ?? '', score: x.score, record: x.record || [], away: !!x.gone, auto: !!(x.token && x.auto),
        knives: x.knives ?? 0, busy: t.phase === 'draft' ? x.picked === null && !!x.token : t.phase === 'build' || t.phase === 'battle' ? !x.ready && !!x.token : false,
        army: x.shown || [],
      })),
      fights: battle ? t.fights : [],
    };
    if (live) Object.assign(out, { army: s.army, gear: s.gear, gold: s.gold, knives: s.knives, ready: !!s.ready, picked: s.picked ?? null, second: s.second ?? null, news: s.news || [] });
    if (t.phase === 'build') Object.assign(out, { shop: s.shop, frozen: s.frozen, free: Math.max(0, s.free - (s.used || 0)), pay: s.pay });
    if (t.phase === 'done') out.logs = t.seats.map(x => x.log || []);
    if (t.phase === 'draft') {
      const p = this.play.packAt(me), seen = p.seen[me] || [];
      // A clipped miniature shows as a gap. You are told what was there only if you saw this sprue before.
      out.pack = p.parts.map((id, k) => p.gone[k] ? { gone: seen.includes(k) ? id : true } : p.swap[k] && seen.includes(k) ? { id, was: p.swap[k] } : { id });
      out.again = seen.length > 0;
    }
    return out;
  }
}
export async function kitbash(request, env, pathname) {
  if (pathname === '/api/kitbash/new' && request.method === 'POST') {
    for (let k = 0; k < 6; k++) {
      const code = [...crypto.getRandomValues(new Uint8Array(4))].map(n => LETTERS[n % LETTERS.length]).join('');
      if (await env.KITBASH.getByName(code).open(code)) return Response.json({ code });
    }
    return Response.json({ error: 'busy' }, { status: 503 });
  }
  const code = pathname.match(/^\/api\/kitbash\/table\/([A-Z]{4})$/)?.[1];
  if (!code || request.method !== 'GET') return Response.json({ error: 'not found' }, { status: 404 });
  return env.KITBASH.getByName(code).fetch(request);
}
