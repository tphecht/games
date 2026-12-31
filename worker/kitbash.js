import { DurableObject } from 'cloudflare:workers';
import { STARTER, checkBand } from '../tyler/kitbash/build.js';
import { fight, random } from '../tyler/kitbash/fight.js';
import { drawFields } from '../tyler/kitbash/fields.js';
import { BOTS, PICKS, ROUNDS, sprue, wayOf, pointsFor, botPick, botBand, relaxed, schedule } from '../tyler/kitbash/draft.js';

// Live tables for tyler/kitbash/. Each table code gets its own small store, which deals the sprues, keeps every pick
// hidden, and decides the fights. Browsers talk to it over a WebSocket and are only ever told what their player may see.
//
//   POST /api/kitbash/new           -> { code }
//   GET  /api/kitbash/table/CODE    -> WebSocket. First message: { do: 'hello', token, name }

const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ';
const MAX_SEATS = 6, MIN_SEATS = 4, MAX_MESSAGE = 6000;
const AWAY = 60e3, OLD = 3 * 24 * 3600e3;
const TIMES = { off: null, on: { draft: 60e3, build: 210e3, battle: 180e3 } };
const seed = () => crypto.getRandomValues(new Uint32Array(1))[0];
const cleanName = n => String(n ?? '').replace(/[^\p{L}\p{N} .'_-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16);

export class Kitbash extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    ctx.blockConcurrencyWhile(async () => { this.t = await ctx.storage.get('table') || null; });
  }

  async open(code) {
    if (this.t) return false;
    this.t = { code, phase: 'lobby', round: 0, pick: 0, timed: false, sharp: false, size: MIN_SEATS, seats: [], packs: [], fights: [], game: 1, until: null };
    await this.save();
    return true;
  }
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
    if (t.until && now >= t.until - 100) this.timeUp();
    this.carryOn();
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
        s = { token: m.token, name, score: 0, bits: [], band: [] };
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
      case 'start': if (!host || t.phase !== 'lobby') return 'not now'; this.start(); return;
      case 'pick': {
        if (t.phase !== 'draft' || s.picked !== null) return 'not now';
        if (m.at !== undefined && m.at !== t.round * 10 + t.pick) return 'not now'; // meant for a sprue that has moved on
        const p = this.packAt(i);
        if (!Number.isInteger(m.slot) || !(m.slot in p.parts) || p.gone[m.slot]) return 'not there';
        const two = m.second ?? null;
        if (two !== null && (!Number.isInteger(two) || two === m.slot || !(two in p.parts) || p.gone[two] || !s.knives || p.parts[two] === 'knife' || p.parts[m.slot] === 'knife')) return 'not there';
        s.picked = m.slot; s.second = two; this.carryOn(); return;
      }
      case 'band': case 'ready': {
        if (t.phase !== 'build') return 'not now';
        const band = checkBand([...STARTER, ...s.bits], m.band);
        if (!band) return 'bad warband';
        if (m.do === 'ready' && !band.length) return 'empty';
        s.band = band; s.ready = m.do === 'ready'; this.carryOn(); return;
      }
      case 'watched': if (t.phase !== 'battle') return 'not now'; s.ready = true; this.carryOn(); return;
      case 'cover': { // the host lets the computer play for someone who has wandered off
        const o = t.seats[m.seat];
        if (!host || !o?.token || m.seat === i || t.phase === 'lobby' || t.phase === 'done') return 'not now';
        o.auto = true; this.carryOn(); return;
      }
      case 'back': s.auto = false; return;
      case 'again': {
        if (!host || t.phase !== 'done') return 'not now';
        t.seats = t.seats.filter(x => x.token && !x.gone).map(x => ({ token: x.token, name: x.name, score: 0, bits: [], band: [] }));
        t.phase = 'lobby'; t.round = 0; t.packs = []; t.fights = []; t.until = null; t.game++;
        return;
      }
      default: return 'what?';
    }
  }

  // The game
  bot(s) { return s.token || this.t.sharp ? BOTS[s.bot] : relaxed(BOTS[s.bot]); }
  field() { return this.t.fields?.[this.t.round - 1] || 'plain'; }
  start() {
    const t = this.t, r = random(seed()), want = Math.max(t.size, t.seats.length), crew = [...BOTS.keys()].sort(() => r() - .5);
    while (t.seats.length < want) { const bot = crew.pop(); t.seats.push({ token: null, bot, name: BOTS[bot].name, score: 0, bits: [], band: [] }); }
    for (let i = t.seats.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [t.seats[i], t.seats[j]] = [t.seats[j], t.seats[i]]; }
    for (const s of t.seats) Object.assign(s, { score: 0, bits: [], band: [], record: [], log: [], knives: 1, gone: s.gone ?? null, auto: false });
    t.fields = drawFields(r);
    this.openRound(1);
  }
  openRound(n) {
    const t = this.t, r = random(seed());
    t.round = n; t.pick = 1; t.phase = 'draft'; t.fights = [];
    t.packs = t.seats.map((_, i) => ({ at: i, parts: sprue(r, n, t.seats.length), gone: [], seen: {}, swap: {} }));
    for (const p of t.packs) p.gone = p.parts.map(() => 0);
    this.newPick();
  }
  packAt(i) { return this.t.packs.find(p => p.at === i); }
  clock(phase) { this.t.until = this.t.timed ? Date.now() + TIMES.on[phase] : null; }
  newPick() { for (const s of this.t.seats) s.picked = s.second = null; this.clock('draft'); }
  human(s) { return s.token && !s.auto; }

  timeUp() {
    const t = this.t;
    t.until = null;
    if (t.phase === 'draft') for (const [i, s] of t.seats.entries()) { if (this.human(s) && s.picked === null) s.picked = this.choose(i); }
    else if (t.phase === 'build') for (const s of t.seats) { if (this.human(s) && !s.ready) { if (!s.band.length) s.band = this.makeBand(s); s.ready = true; } }
    else if (t.phase === 'battle') for (const s of t.seats) s.ready = true;
  }
  choose(i) {
    const s = this.t.seats[i], p = this.packAt(i), open = p.parts.map((id, k) => p.gone[k] ? null : id).filter(Boolean);
    // For a person who is away, the knife stays in its drawer
    const [one, two] = botPick(s.bits, open, this.bot(s), random(seed()), PICKS - this.t.pick, s.token ? 0 : s.knives, this.field());
    s.second = two ? p.parts.lastIndexOf(two) : null;
    return p.parts.findIndex((id, k) => id === one && !p.gone[k]);
  }
  makeBand(s) { return botBand(s.bits, this.bot(s), random(seed()), this.field()); }

  // Moves on as soon as nobody is left to wait for
  carryOn() {
    const t = this.t;
    if (t.phase === 'draft') {
      if (t.seats.some(s => this.human(s) && s.picked === null)) return;
      t.seats.forEach((s, i) => { if (s.picked === null) s.picked = this.choose(i); });
      t.seats.forEach((s, i) => {
        const p = this.packAt(i);
        p.seen[i] = [...new Set([...(p.seen[i] || []), ...p.parts.keys().filter(k => !p.gone[k])])];
        // For looking back at the draft: what was on the sprue and what was taken (by place in that list)
        const open = [...p.parts.keys()].filter(k => !p.gone[k]);
        (s.log ||= []).push([open.map(k => p.parts[k]), [s.picked, s.second].filter(k => k !== null).map(k => open.indexOf(k))]);
        p.gone[s.picked] = 1;
        if (p.parts[s.picked] === 'knife') s.knives++; else s.bits.push(p.parts[s.picked]);
        // Two parts for one knife, which is left on the sprue in place of the second
        if (s.second !== null) { s.knives--; s.bits.push(p.parts[s.second]); p.swap[s.second] = p.parts[s.second]; p.parts[s.second] = 'knife'; }
      });
      const n = t.seats.length, way = wayOf(t.round);
      for (const p of t.packs) p.at = (p.at + way + n) % n;
      if (t.pick < PICKS) { t.pick++; this.newPick(); return this.carryOn(); }
      t.phase = 'build'; t.packs = [];
      for (const s of t.seats) { s.ready = false; s.picked = null; }
      this.clock('build');
    }
    if (t.phase === 'build') {
      if (t.seats.some(s => this.human(s) && !s.ready)) return;
      for (const s of t.seats) if (!this.human(s)) { if (!s.token || !s.band.length || !s.ready) s.band = this.makeBand(s); }
      t.fights = schedule(t.seats.length).map(pairs => pairs.map(([a, b]) => {
        const dice = seed(), f = fight(t.seats[a].band, t.seats[b].band, dice, false, this.field()), pts = pointsFor(t.round);
        const give = (s, won) => { s.score += won * pts; s.record.push(won); };
        give(t.seats[a], f.winner < 0 ? .5 : +(f.winner === 0)); give(t.seats[b], f.winner < 0 ? .5 : +(f.winner === 1));
        return { a, b, seed: dice, winner: f.winner };
      }));
      for (const s of t.seats) { s.shown = s.band; s.ready = false; }
      t.phase = 'battle'; this.clock('battle');
    }
    if (t.phase === 'battle') {
      if (t.seats.some(s => this.human(s) && !s.ready) || !t.seats.some(s => this.human(s))) return;
      if (t.round < ROUNDS) return this.openRound(t.round + 1);
      t.phase = 'done'; t.until = null;
    }
  }

  view(me) {
    const t = this.t, s = t.seats[me], battle = t.phase === 'battle' || t.phase === 'done';
    const out = {
      code: t.code, phase: t.phase, round: t.round, pick: t.pick, timed: t.timed, sharp: !!t.sharp, size: t.size, me, game: t.game, fields: t.phase === 'lobby' ? [] : t.fields || ['plain', 'plain', 'plain'],
      left: t.until ? Math.max(0, t.until - Date.now()) : null, host: this.host(),
      seats: t.seats.map(x => ({
        name: x.name, bot: x.token ? null : BOTS[x.bot]?.likes ?? '', score: x.score, record: x.record || [], away: !!x.gone, auto: !!(x.token && x.auto),
        knives: x.knives ?? 0, busy: t.phase === 'draft' ? x.picked === null && !!x.token : t.phase === 'build' || t.phase === 'battle' ? !x.ready && !!x.token : false,
        band: x.shown || [],
      })),
      bits: s.bits, band: s.band, ready: !!s.ready, picked: s.picked ?? null, second: s.second ?? null, knives: s.knives ?? 0,
      fights: battle ? t.fights : [],
    };
    if (t.phase === 'done') out.logs = t.seats.map(x => x.log || []);
    if (t.phase === 'draft') {
      const p = this.packAt(me), seen = p.seen[me] || [];
      // A clipped part shows as a gap. You are told what was there only if you saw this sprue before.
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
