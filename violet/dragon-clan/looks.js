// What every dragon in the clan looks like. A look is eight small numbers, so a hatchling can take some
// from each parent. The pictures in dragons/ have no color of their own; paintDragon() adds it.
(() => {
  const FOLDER = new URL('dragons/', document.currentScript.src).href;
  // back, side, belly
  const SKINS = [
    ['#4a120e', '#a8321c', '#e0a05a'], ['#0b3a42', '#1f7f82', '#a9dcc6'], ['#38465f', '#8494ad', '#e6e9ee'], ['#232e12', '#5f7430', '#c9b674'],
    ['#100d22', '#352b63', '#8a78bd'], ['#17181d', '#3d4048', '#878b92'], ['#a99f8c', '#e2dac6', '#fbf4e2'], ['#7a3a08', '#d98324', '#f8dc98'],
    ['#4a1030', '#a33a63', '#e9b4b0'], ['#142a5c', '#2f62b0', '#b4d4ee'], ['#3a2414', '#80532e', '#d8b483'], ['#5e4a0c', '#c0a02a', '#f3e6a4'],
    ['#0e3424', '#2f8a5c', '#c4e6b4'], ['#5a2a52', '#a878b4', '#ecd8ee'], ['#5b2015', '#c9694a', '#f6d0b0'], ['#6d8a9c', '#b9d6e2', '#f4fbfc'],
  ];
  const WINGS = ['#c23a1a', '#1c8a8c', '#a9b9d0', '#8a852e', '#4a3486', '#26262e', '#efe4c8', '#e8a030', '#8f2150', '#2a5ab8', '#6b4022', '#d9c24a', '#2c9a68', '#b48ad0', '#7fd0e8', '#701a20'];
  const HORNS = ['#e9dcbc', '#2a2220', '#8b7358', '#c9963a', '#b9c6d2', '#7a3a2c'];
  const EYES = ['#ffc23a', '#8dff8a', '#6fdcff', '#ff7a4a', '#e6b8ff', '#fff3a0', '#ff5a6a', '#d8ffe8'];
  const BUILDS = ['ram', 'sail', 'crest', 'antler', 'sweep'];
  const PATTERNS = ['plain', 'stripes', 'spots', 'patches', 'stars', 'masked'];
  // Breath runs in the family too.
  const BREATHS = ['fire', 'water', 'storm', 'thorn', 'shadow', 'frost'];
  const GENES = [BUILDS, SKINS, WINGS, HORNS, EYES, PATTERNS, SKINS, BREATHS];
  // Where each build comes from: likely skins, wings and breath.
  const KIN = {
    ram: [[0, 5, 7, 10, 14], [0, 7, 10, 15], 0], sail: [[1, 9, 12, 15], [1, 9, 12, 14], 1], crest: [[2, 6, 9, 15], [2, 6, 9, 14], 2],
    antler: [[3, 10, 11, 12], [3, 10, 11, 12], 3], sweep: [[4, 5, 8, 13], [4, 5, 8, 13], 4],
  };
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const roll = n => Math.floor(Math.random() * n);

  function random() {
    const b = roll(5), kin = KIN[BUILDS[b]], wild = Math.random() < .25;
    return [b, wild ? roll(16) : pick(kin[0]), wild ? roll(16) : pick(kin[1]), roll(6), roll(8), roll(6), Math.random() < .3 ? roll(16) : pick(kin[0]), Math.random() < .2 ? 5 : kin[2]];
  }
  const child = (a, b) => a.map((gene, i) => Math.random() < .08 ? roll(GENES[i].length) : Math.random() < .5 ? gene : b[i]);
  const valid = g => Array.isArray(g) && g.length === GENES.length && g.every((x, i) => Number.isInteger(x) && x >= 0 && x < GENES[i].length);

  const linear = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2);
  const rgb = hex => [1, 3, 5].map(i => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
  const screen = Uint8ClampedArray.from({ length: 4097 }, (_, i) => Math.round((i / 4096) ** (1 / 2.2) * 255));

  const sheets = {};
  const sheet = name => sheets[name] ??= new Promise((done, fail) => {
    const img = new Image();
    img.onload = () => done(img);
    img.onerror = () => { delete sheets[name]; fail(new Error(name)); };
    img.src = `${FOLDER}${name}.webp`;
  });

  // Colors one picture. The sheet's layout is described in studio/sprites.py.
  function color(img, g) {
    const w = img.width / 2, h = img.height / 2;
    const work = document.createElement('canvas');
    work.width = w; work.height = h * 4;
    const c = work.getContext('2d', { willReadFrequently: true });
    c.imageSmoothingQuality = 'high';
    const read = (sx, sy, sw, sh) => { c.clearRect(0, 0, w, h); c.drawImage(img, sx, sy, sw, sh, 0, 0, w, h); return c.getImageData(0, 0, w, h).data; };
    const light = read(0, 0, w, h), edge = read(w, 0, w, h);
    const map = i => read((i % 4) * w / 2, h + Math.floor(i / 4) * h / 2, w / 2, h / 2);
    const pattern = PATTERNS[g[5]];
    const belly = map(0), back = map(1), wing = map(2), horn = map(3), eye = map(4);
    const marks = pattern === 'plain' ? null : map({ stripes: 5, spots: 6, stars: 6, patches: 7, masked: 1 }[pattern]);
    const [B, S, U] = SKINS[g[1]].map(rgb), W = rgb(WINGS[g[2]]), H = rgb(HORNS[g[3]]), E = rgb(EYES[g[4]]);
    let M = rgb(SKINS[g[6]][g[6] === g[1] ? 2 : 1]);
    if (pattern === 'stars') M = E.map(x => x * .5 + .5);
    const base = [0, 0, 0];
    const out = c.createImageData(w, h), d = out.data;
    for (let i = 0; i < d.length; i += 4) {
      const a = edge[i];
      if (!a) continue;
      const u = belly[i] / 255, t = back[i] / 255, wg = wing[i] / 255, hn = horn[i] / 255, ey = eye[i] / 255;
      let m = 0, glow = 0;
      if (marks) {
        m = marks[i] / 255;
        if (pattern === 'spots') m = Math.min(1, Math.max(0, (m - .16) * 5));
        else if (pattern === 'stars') { m = Math.min(1, Math.max(0, (m - .5) * 5)); glow = m * .5; }
        else if (pattern === 'masked') m = Math.min(1, m * 1.6);
        m *= (1 - u) * .88;
      }
      for (let k = 0; k < 3; k++) {
        let v = S[k] + (B[k] - S[k]) * t;
        v += (U[k] - v) * u;
        v += (M[k] - v) * m;
        v += (W[k] - v) * wg;
        v += (H[k] - v) * hn;
        base[k] = v;
      }
      const grey = base[0] * .3 + base[1] * .59 + base[2] * .11;
      for (let k = 0; k < 3; k++) {
        let v = base[k] + (grey - base[k]) * .16; // a little muted, to sit well in the painted places
        const lit = linear[light[i + k]] * 1.75;
        v = v * lit + glow * M[k] + ey * E[k] * .8 * lit + Math.max(0, lit - .75) * .05;
        d[i + k] = screen[Math.min(4096, v * 4096) | 0];
      }
      d[i + 3] = a;
    }
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    canvas.getContext('2d').putImageData(out, 0, 0);
    return canvas;
  }

  // Keeps finished pictures, up to a limit so an old tablet does not run out of memory.
  const done = new Map();
  let queue = Promise.resolve();
  function paint(genes, pose, young) {
    const name = `${young ? 'young' : BUILDS[genes[0]]}_${young && !['sit', 'curl', 'face'].includes(pose) ? 'stand' : pose}`;
    const key = `${name}:${genes}`;
    if (done.has(key)) { const hit = done.get(key); done.delete(key); done.set(key, hit); return hit; }
    const job = sheet(name).then(img => (queue = queue.then(() => new Promise(next => setTimeout(() => next(color(img, genes)))))));
    done.set(key, job);
    job.catch(() => done.delete(key));
    if (done.size > 90) done.delete(done.keys().next().value);
    return job;
  }

  // <dragon-pic genes="0,1,2,..." pose="sit" [young]> draws itself as soon as it is on the page.
  class DragonPic extends HTMLElement {
    static observedAttributes = ['genes', 'pose', 'young'];
    connectedCallback() { this.draw(); }
    attributeChangedCallback() { if (this.isConnected) this.draw(); }
    async draw() {
      const ask = this.ask = {};
      try {
        const from = await paint(this.getAttribute('genes').split(',').map(Number), this.getAttribute('pose') || 'sit', this.hasAttribute('young'));
        if (this.ask !== ask) return;
        const own = this.querySelector('canvas') || this.appendChild(document.createElement('canvas'));
        own.width = from.width; own.height = from.height;
        own.style.width = `calc(var(--k, 1) * ${from.width}px)`; // every pose is painted at one scale
        own.getContext('2d').drawImage(from, 0, 0);
        this.classList.add('ready');
      } catch { /* the picture did not load; the name still shows */ }
    }
  }
  customElements.define('dragon-pic', DragonPic);

  window.Looks = { GENES, BUILDS, BREATHS, PATTERNS, random, child, valid, paint };
})();
