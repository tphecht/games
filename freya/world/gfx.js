// Drawing basics: short helpers that write SVG, and a cache that turns SVG into bitmaps the canvas can draw fast.

export const E = (x, y, rx, ry, f, o = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${o}/>`;
export const O = (x, y, r, f, o = '') => E(x, y, r, r, f, o);
export const R = (x, y, w, h, r, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${o}/>`;
export const P = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
export const L = (d, s, w = 4, o = '') => `<path d="${d}" stroke="${s}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
export const G = (t, inner, o = '') => `<g transform="${t}" ${o}>${inner}</g>`;
export const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

export const starPath = (r, k = .5, x = 0, y = 0) => many(10, i => {
  const a = Math.PI * i / 5 - Math.PI / 2, q = i % 2 ? r * k : r;
  return (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1);
}) + 'Z';
export const star = (x, y, r, f, o = '') => P(starPath(r, .52, x, y), f, `stroke-linejoin="round" ${o}`);
export const heart = (x, y, r, f, o = '') => G(`translate(${x} ${y}) scale(${r / 50})`, P('M0 44C-58 4-50-42-22-42C-8-42 0-30 0-22C0-30 8-42 22-42C50-42 58 4 0 44Z', f, o));
export const flower = (x, y, r, f, mid = '#ffd24a', n = 6) => G(`translate(${x} ${y})`, many(n, i => {
  const a = i / n * Math.PI * 2; return O((Math.cos(a) * r * .62).toFixed(1), (Math.sin(a) * r * .62).toFixed(1), r * .42, f);
}) + O(0, 0, r * .36, mid));
export const cloud = (x, y, s, f = '#fff', o = '') => G(`translate(${x} ${y}) scale(${s})`, P('M-70 30C-104 30-104-14-70-16C-68-48-26-56-10-34C6-66 58-58 58-22C100-28 108 30 70 30Z', f, o));

// Lighter (amount above 0) or darker (below 0)
export const tint = (hex, amount) => {
  if (hex[0] !== '#') return hex;
  if (hex.length === 4) hex = '#' + [...hex.slice(1)].map(d => d + d).join('');
  const to = amount > 0 ? 255 : 0, k = Math.abs(amount);
  return '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + to * k).toString(16).padStart(2, '0')).join('');
};
export const mix = (a, b, k = .5) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

const lin = (id, stops, dir = 'x2="0" y2="1"') => `<linearGradient id="${id}" x1="0" y1="0" ${dir}>${stops.map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const DEFS = {
  gold: lin('gold', ['#ffe680', '#ffb52e']),
  rainbow: lin('rainbow', ['#ff6b8f', '#ffab4a', '#ffe066', '#6fdc8c', '#5fb8ff', '#a77bff'], 'x2="1" y2="0"'),
  glass: lin('glass', ['#e8fbff', '#bfeaff']),
  day: lin('day', ['#6cc5f5', '#b9e9fb', '#fdf3d6']),
  dusk: lin('dusk', ['#8a7bf0', '#d9a6f5', '#ffd0e4']),
  sea: lin('sea', ['#5fd3e8', '#3aa6dc', '#2b6fc0', '#274f9c']),
  grass: lin('grass', ['#8edb74', '#5fbd62']),
  sand: lin('sand', ['#ffe9b8', '#f6cf8b']),
  wood: lin('wood', ['#d99a62', '#c07f49']),
  fire: lin('fire', ['#ffe066', '#ff7a2e']),
};
export const defs = svg => {
  const used = Object.keys(DEFS).filter(id => svg.includes(`url(#${id})`));
  return used.length ? `<defs>${used.map(id => DEFS[id]).join('')}</defs>` : '';
};

// ---------- bitmaps ----------
const cache = new Map();
let res = 1, waiting = 0, idle = [];
let ruler;
const measure = svg => {
  if (!ruler) {
    ruler = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    ruler.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden;visibility:hidden');
    document.body.append(ruler);
  }
  ruler.innerHTML = `<g>${svg}</g>`;
  const b = ruler.firstChild.getBBox();
  ruler.innerHTML = '';
  return { x: b.x - 7, y: b.y - 7, w: b.width + 14, h: b.height + 14 };
};
const paint = s => {
  s.res = res;
  waiting++;
  const w = Math.ceil(s.w * res), h = Math.ceil(s.h * res), img = new Image();
  const done = () => { if (--waiting === 0) idle.splice(0).forEach(f => f()); };
  img.onload = () => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(img, 0, 0, w, h);
    s.c = c;
    done();
  };
  img.onerror = () => { console.error('bad picture', s.key); done(); };
  img.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${s.x} ${s.y} ${s.w} ${s.h}" width="${w}" height="${h}">${defs(s.svg)}${s.svg}</svg>`);
};
// The picture called `key`, made by make() the first time. box is [x, y, w, h] if the size is already known.
export function sprite(key, make, box) {
  let s = cache.get(key);
  if (!s) {
    const svg = make();
    s = { key, svg, ...(box ? { x: box[0], y: box[1], w: box[2], h: box[3] } : measure(svg)) };
    cache.set(key, s);
  }
  if (s.res !== res) paint(s);
  return s;
}
export const stamp = (c, s) => { if (s.c) c.drawImage(s.c, s.x, s.y, s.w, s.h); };
export const setResolution = r => { res = r; };
export const resolution = () => res;
export const forget = test => { for (const k of cache.keys()) if (test(k)) cache.delete(k); };
// Resolves once every picture asked for so far is ready
export const ready = () => waiting ? new Promise(r => idle.push(r)) : Promise.resolve();

// The same picture with bites taken out of it
export function bitten(s, n) {
  if (!n || !s.c) return s;
  const key = `${s.key}~${n}`;
  let b = cache.get(key);
  if (b && b.from === s.c) return b;
  const c = document.createElement('canvas');
  c.width = s.c.width; c.height = s.c.height;
  const g = c.getContext('2d'), w = c.width, h = c.height, q = Math.min(w, h);
  g.drawImage(s.c, 0, 0);
  g.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r) => { g.beginPath(); g.arc(x * w, y * h, r * q, 0, 7); g.fill(); };
  hole(.9, .2, .2); hole(.72, .12, .16); hole(.95, .42, .16);
  if (n > 1) { hole(.5, .16, .2); hole(.7, .4, .24); hole(.92, .62, .2); hole(.3, .1, .16); }
  if (n > 2) { hole(.2, .3, .24); hole(.45, .45, .24); hole(.7, .7, .2); }
  b = { ...s, key, c, res, from: s.c };
  cache.set(key, b);
  return b;
}
// A still picture for a button, as an <img>-ready address
export const picture = (svg, box) => {
  const b = box ? { x: box[0], y: box[1], w: box[2], h: box[3] } : measure(svg);
  return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b.x} ${b.y} ${b.w} ${b.h}" width="${Math.ceil(b.w)}" height="${Math.ceil(b.h)}">${defs(svg)}${svg}</svg>`);
};
