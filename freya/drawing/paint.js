// The paper: brushes, fill, stamps, undo and redo on one canvas. The coloring page's lines are a
// separate picture on top, so paint never covers them.
const Paint = (() => {
  const W = 1280, H = 960, UNDOS = 12;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  let walls = null; // 1 for each pixel that is a line on the coloring page
  let past = [], future = [];
  const strokes = new Map(); // one per finger, so a resting hand doesn't stop her drawing
  const paint = { tool: 'crayon', color: '#e8384f', size: 24, stamp: null, onchange() {} };

  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

  // ---------- Undo ----------
  const snapshot = () => ctx.getImageData(0, 0, W, H);
  function remember() {
    past.push(snapshot());
    if (past.length > UNDOS) past.shift();
    future = [];
  }
  function step(from, to) {
    if (!from.length || strokes.size) return false;
    to.push(snapshot());
    ctx.putImageData(from.pop(), 0, 0);
    paint.onchange();
    return true;
  }

  // ---------- Crayon: a wax texture with little gaps, fixed to the paper ----------
  const grains = {};
  function grain(color, gaps) {
    return grains[color + gaps] ??= (() => {
      const tile = document.createElement('canvas');
      tile.width = tile.height = 128;
      const t = tile.getContext('2d'), data = t.createImageData(128, 128), [r, g, b] = rgb(color);
      // Neighbors share some of the randomness, which makes specks rather than static
      const noise = Float32Array.from({ length: 128 * 128 }, Math.random);
      for (let i = 0; i < noise.length; i++) {
        const x = i % 128, y = i >> 7, at = (dx, dy) => noise[((y + dy) & 127) * 128 + ((x + dx) & 127)];
        const n = (at(0, 0) * 2 + at(1, 0) + at(0, 1) + at(1, 1)) / 5;
        data.data.set([r, g, b, n < gaps ? 0 : 255], i * 4);
      }
      t.putImageData(data, 0, 0);
      return ctx.createPattern(tile, 'repeat');
    })();
  }

  // ---------- Brushes ----------
  // Draws the curve from a to b, bending toward c.
  function curve(a, c, b, style, width) {
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(c.x, c.y, b.x + .01, b.y);
    ctx.stroke();
  }
  function sparkle(x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, q = i % 2 ? r * .32 : r;
      ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    ctx.fill();
  }
  const lighter = color => `rgb(${rgb(color).map(v => Math.round(v + (255 - v) * .55))})`;
  const brushes = {
    crayon(s, a, c, b) {
      curve(a, c, b, grain(s.color, .56), s.size * 1.15);
      curve(a, c, b, grain(s.color, .36), s.size * .8);
    },
    marker: (s, a, c, b) => curve(a, c, b, s.color, s.size),
    eraser: (s, a, c, b) => curve(a, c, b, '#ffffff', s.size * 1.6),
    rainbow(s, a, c, b) {
      // In short pieces, so the colors blend however fast she draws
      const long = Math.hypot(b.x - a.x, b.y - a.y), pieces = Math.ceil(long / 6) || 1;
      let from = a;
      for (let i = 1; i <= pieces; i++) {
        const t = i / pieces, u = 1 - t;
        const to = { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y };
        s.travelled += long / pieces;
        curve(from, middle(from, to), to, `hsl(${s.travelled * .5 % 360} 95% 62%)`, s.size * 1.2);
        from = to;
      }
    },
    sparkle(s, a, c, b) {
      const colors = [s.color, s.color, lighter(s.color), '#ffd52e'];
      s.travelled += Math.hypot(b.x - a.x, b.y - a.y);
      for (; s.travelled >= 0; s.travelled -= s.size * .3 + 4) {
        const t = Math.random(), x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t;
        const angle = Math.random() * 7, far = Math.sqrt(Math.random()) * s.size;
        ctx.fillStyle = colors[Math.random() * colors.length | 0];
        sparkle(x + Math.cos(angle) * far, y + Math.sin(angle) * far, 4 + Math.random() * s.size * .4);
      }
    }
  };

  // ---------- Fill ----------
  function fill(x, y) {
    x = Math.floor(x); y = Math.floor(y);
    if (walls?.[y * W + x]) { // she tapped a line: use the nearest open spot
      let best = 15 * 15;
      const [cx, cy] = [x, y];
      for (let j = Math.max(0, cy - 14); j < Math.min(H, cy + 15); j++) for (let i = Math.max(0, cx - 14); i < Math.min(W, cx + 15); i++) {
        const far = (i - cx) ** 2 + (j - cy) ** 2;
        if (!walls[j * W + i] && far < best) { best = far; x = i; y = j; }
      }
      if (best === 15 * 15) return false;
    }
    const before = snapshot(), out = new ImageData(new Uint8ClampedArray(before.data), W, H), px = out.data;
    const start = y * W + x, [r0, g0, b0] = px.subarray(start * 4), [r, g, b] = rgb(paint.color);
    if (r0 === r && g0 === g && b0 === b) return false;
    const same = i => Math.abs(px[i * 4] - r0) < 40 && Math.abs(px[i * 4 + 1] - g0) < 40 && Math.abs(px[i * 4 + 2] - b0) < 40;
    const done = new Uint8Array(W * H), todo = [start];
    const open = i => !done[i] && !walls?.[i] && same(i);
    let edge = [];
    done[start] = 1;
    while (todo.length) {
      const i = todo.pop(), cx = i % W;
      for (const n of [cx > 0 ? i - 1 : -1, cx < W - 1 ? i + 1 : -1, i - W, i + W]) {
        if (n < 0 || n >= done.length || done[n]) continue;
        if (open(n)) { done[n] = 1; todo.push(n); } else edge.push(n);
      }
    }
    // Spread a little past the edge, under the lines and into soft brush edges, so no white gap shows
    for (let round = 0; round < 3; round++) {
      const next = [];
      for (const i of edge) {
        if (done[i] || (round > 0 && !walls?.[i])) continue;
        done[i] = 1;
        const cx = i % W;
        next.push(cx > 0 ? i - 1 : i, cx < W - 1 ? i + 1 : i, i >= W ? i - W : i, i < done.length - W ? i + W : i);
      }
      edge = next;
    }
    for (let i = 0; i < done.length; i++) if (done[i]) { px[i * 4] = r; px[i * 4 + 1] = g; px[i * 4 + 2] = b; }
    remember();
    ctx.putImageData(out, 0, 0);
    return true;
  }

  function stamp(x, y) {
    const { image } = paint.stamp, tall = { 10: 130, 24: 220, 52: 360 }[paint.size];
    const k = tall / Math.max(image.width, image.height), w = image.width * k, h = image.height * k;
    remember();
    ctx.drawImage(image, x - w / 2, y - h / 2, w, h);
    return true;
  }

  // ---------- Fingers, pens and mice ----------
  const middle = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const place = event => {
    const box = canvas.getBoundingClientRect();
    return { x: (event.clientX - box.left) / box.width * W, y: (event.clientY - box.top) / box.height * H };
  };
  canvas.addEventListener('pointerdown', event => {
    if (event.button) return;
    event.preventDefault();
    const p = place(event);
    if (paint.tool === 'fill' || paint.tool === 'stamp') {
      if (!strokes.size && (paint.tool === 'fill' ? fill : stamp)(p.x, p.y)) { paint.onchange(); paint.ondab?.(); }
      return;
    }
    try { canvas.setPointerCapture(event.pointerId); } catch {}
    if (!strokes.size) remember();
    const s = { brush: brushes[paint.tool], color: paint.color, size: paint.size, travelled: 0, last: p, mid: p };
    strokes.set(event.pointerId, s);
    ctx.lineCap = ctx.lineJoin = 'round';
    s.brush(s, p, p, p);
  });
  canvas.addEventListener('pointermove', event => {
    const s = strokes.get(event.pointerId);
    if (!s) return;
    const events = event.getCoalescedEvents?.() ?? [];
    for (const e of events.length ? events : [event]) {
      const p = place(e);
      if (Math.hypot(p.x - s.last.x, p.y - s.last.y) < 2) continue;
      const mid = middle(s.last, p);
      s.brush(s, s.mid, s.last, mid);
      s.last = p; s.mid = mid;
    }
  });
  function finish(id) {
    const s = strokes.get(id);
    if (!s) return;
    if (s.last !== s.mid) s.brush(s, s.mid, s.last, s.last);
    strokes.delete(id);
    paint.onchange();
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(type, event => finish(event.pointerId));

  return Object.assign(paint, {
    W, H, canvas,
    // lines is the coloring page's picture, or null for plain paper. painted is an earlier drawing to go on with.
    open(lines, painted) {
      strokes.clear();
      past = []; future = [];
      walls = null;
      if (lines) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, W, H);
        ctx.drawImage(lines, 0, 0, W, H);
        const { data } = snapshot();
        walls = new Uint8Array(W * H);
        for (let i = 0; i < walls.length; i++) walls[i] = data[i * 4 + 1] < 150 ? 1 : 0;
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);
      if (painted) ctx.drawImage(painted, 0, 0, W, H);
    },
    close() { past = []; future = []; walls = null; },
    lift() { for (const id of [...strokes.keys()]) finish(id); },
    undo: () => step(past, future),
    redo: () => step(future, past),
    canUndo: () => past.length > 0,
    canRedo: () => future.length > 0
  });
})();
