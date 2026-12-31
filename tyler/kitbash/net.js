// The line to the table. It reconnects by itself and always hands over the newest state.
const API = new URL('../../api/kitbash/', import.meta.url);
const store = { get(k) { try { return localStorage.getItem(k); } catch { return memory[k] ?? null; } }, set(k, v) { memory[k] = v; try { localStorage.setItem(k, v); } catch {} } };
const memory = {};
export { store };

// ?as=2 lets one browser sit at the table twice, for trying things out
const as = new URLSearchParams(location.search).get('as') || '';
function token() {
  let t = store.get('kitbash:me' + as);
  if (!t) store.set('kitbash:me' + as, t = [...crypto.getRandomValues(new Uint8Array(24))].map(n => (n % 36).toString(36)).join(''));
  return t;
}
export async function newTable() {
  const res = await fetch(new URL('new', API), { method: 'POST', signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error('no table');
  return (await res.json()).code;
}

export class Line {
  constructor(code, name, on) { Object.assign(this, { code, name, on, tries: 0, open: false, closed: false }); this.connect(); this.beat = setInterval(() => { if (this.open) try { this.ws.send('ping'); } catch {} }, 25000); }
  async connect() {
    if (this.closed) return;
    const url = new URL('table/' + this.code, API);
    try {
      const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
      if (res.status === 404) { this.close(); this.on.gone(); return; }
    } catch { return this.retry(); }
    if (this.closed) return;
    url.protocol = url.protocol.replace('http', 'ws');
    const ws = this.ws = new WebSocket(url);
    ws.onopen = () => { this.open = true; this.tries = 0; this.send({ do: 'hello', token: token(), name: this.name }); this.on.link(true); };
    ws.onmessage = e => { if (e.data === 'pong') return; const m = JSON.parse(e.data); if (m.no) this.on.no(m.no); else this.on.state(m); };
    ws.onclose = e => { if (ws !== this.ws) return; this.open = false; if (e.code === 4004) { this.close(); this.on.gone(); } else this.retry(); };
  }
  retry() { if (this.closed) return; this.on.link(false); clearTimeout(this.again); this.again = setTimeout(() => this.connect(), Math.min(8000, 400 * 2 ** this.tries++)); }
  send(m) { if (this.open && this.ws.readyState === 1) { this.ws.send(JSON.stringify(m)); return true; } return false; }
  close() { this.closed = true; clearInterval(this.beat); clearTimeout(this.again); try { this.ws?.close(); } catch {} }
}
