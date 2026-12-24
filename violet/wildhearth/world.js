// Everything one sees of the house: camera, daylight, weather, housemates, creatures, sparks and hearts.
// It only looks at the rules in sim.js and never changes them.
import * as T from './lib/three.js';
import { rng, clamp, smooth, mix, col, mixN } from './geo.js';
import { LOT } from './sim.js';
import { FOODS, BY } from './catalog.js';
import { BEASTS } from './beasts-data.js';
import { Beast } from './beasts.js';
import { Person } from './people.js';
import { WEARS } from './sim.js';
import { thingGeo, thingMat, partsOf, cropGeo, mealGeo, eggGeo, propGeo, swingGeo, flameGeo, coverGeo, wearGeo, glowMat } from './things.js';
import { clearView, buildGround, buildGrass, sowGrass, buildFloors, buildWalls, doorLeaf, wind, snow, glass, ground, floorMat, wallMat } from './house.js';
import { Lens } from './lens.js';
import { ICONS } from './icons.js';

const PI = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z);
const turnTo = (a, b, f) => { let d = b - a; d -= Math.round(d / (PI * 2)) * PI * 2; return a + d * f; };

// Hours of the day: sky, fog, light from above, from below, the sun or moon, how strong
const HOURS = [
  [0, '#0d1430', '#6e7fc0', '#2c3350', 1.15, '#93a8ff', .85], [4.6, '#141c3c', '#7484c4', '#2e3452', 1.15, '#93a8ff', .8], [6, '#d99a7a', '#d6b8c8', '#59503f', 1.35, '#ffb37a', 1.5], [8, '#a9cfe2', '#d4e6ff', '#6d6a48', 1.55, '#ffe2b0', 2.7],
  [12, '#9bcdea', '#dbecff', '#75724e', 1.65, '#fff3da', 3.1], [17, '#a9c9da', '#dfe2f0', '#75694a', 1.55, '#ffdba0', 2.8], [19.2, '#e0a27a', '#e0bcb8', '#74604e', 1.6, '#ff9d5c', 2.0], [20.6, '#4a4570', '#8f8cc8', '#45415a', 1.3, '#b09ae0', .8], [22, '#0d1430', '#6e7fc0', '#2c3350', 1.15, '#93a8ff', .85], [24, '#0d1430', '#6e7fc0', '#2c3350', 1.15, '#93a8ff', .85],
];

// ---------- Small pictures that fly about ----------
const art = (draw, size = 64) => { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); g.translate(size / 2, size / 2); g.scale(size / 64, size / 64); draw(g); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
const soft = (r0 = 0) => g => { const q = g.createRadialGradient(0, 0, r0, 0, 0, 31); q.addColorStop(0, '#fff'); q.addColorStop(.4, '#ffffff90'); q.addColorStop(1, '#fff0'); g.fillStyle = q; g.fillRect(-32, -32, 64, 64); };
const spike = (n, r1, r2) => g => { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * PI / n, r = i % 2 ? r2 : r1; g.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } g.fill(); };
const fromIcon = name => g => { const p = new Path2D(ICONS[name] || ICONS.star); g.scale(56 / 512, 56 / 512); g.translate(-256, -256); g.lineJoin = 'round'; g.lineWidth = 34; g.strokeStyle = '#1a1412'; g.stroke(p); g.fillStyle = '#fff'; g.fill(p); };
const PICS = {
  soft: soft(), spark: spike(4, 30, 6), star: spike(5, 28, 12), ring: g => { g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 25, 0, 7); g.stroke(); g.beginPath(); g.arc(-8, -9, 5, 0, 7); g.fillStyle = '#fff'; g.fill(); },
  dot: g => { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 26, 0, 7); g.fill(); },
  heart: g => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, 25); g.bezierCurveTo(-46, -8, -18, -38, 0, -13); g.bezierCurveTo(18, -38, 46, -8, 0, 25); g.fill(); }, z: g => { g.fillStyle = '#fff'; g.strokeStyle = '#1b2440'; g.lineWidth = 6; g.font = '700 54px Almendra, Georgia, serif'; g.textAlign = 'center'; g.strokeText('z', 0, 14); g.fillText('z', 0, 14); },
  note: g => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-8, 18, 11, 8, -.4, 0, 7); g.fill(); g.fillRect(0, -26, 4, 44); g.beginPath(); g.moveTo(4, -26); g.quadraticCurveTo(24, -14, 14, 6); g.quadraticCurveTo(16, -8, 4, -10); g.fill(); },
  coin: g => { g.fillStyle = '#7a4d10'; g.beginPath(); g.arc(0, 0, 25, 0, 7); g.fill(); g.fillStyle = '#f2c14a'; g.beginPath(); g.arc(0, 0, 21, 0, 7); g.fill(); g.fillStyle = '#ffe79a'; g.beginPath(); g.arc(-4, -4, 12, 0, 7); g.fill(); g.fillStyle = '#d99c2c'; spike(4, 11, 4)(g); g.fillStyle = '#d99c2c'; g.fill(); },
  drop: g => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -26); g.quadraticCurveTo(24, 6, 0, 22); g.quadraticCurveTo(-24, 6, 0, -26); g.fill(); }, leaf: g => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -26); g.quadraticCurveTo(22, 0, 0, 26); g.quadraticCurveTo(-22, 0, 0, -26); g.fill(); },
  feather: g => { g.rotate(.5); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -30); g.quadraticCurveTo(16, -6, 2, 18); g.lineTo(0, 30); g.lineTo(-2, 18); g.quadraticCurveTo(-14, -6, 0, -30); g.fill(); }, wings: g => { for (const s of [1, -1]) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(s * 13, -8, 13, 17, s * .6, 0, 7); g.ellipse(s * 9, 13, 8, 11, s * -.4, 0, 7); g.fill(); } g.fillStyle = '#2a1f17'; g.fillRect(-2, -16, 4, 34); },
  kite: g => { g.fillStyle = '#b8432a'; g.beginPath(); g.moveTo(0, -30); g.lineTo(20, -4); g.lineTo(0, 30); g.lineTo(-20, -4); g.fill(); g.fillStyle = '#f0c040'; g.beginPath(); g.moveTo(0, -30); g.lineTo(20, -4); g.lineTo(0, 30); g.fill(); }, ball: g => { g.fillStyle = '#b8432a'; g.beginPath(); g.arc(0, 0, 24, 0, 7); g.fill(); g.fillStyle = '#f4ecd8'; g.fillRect(-23, -6, 46, 12); }, arrow: g => { g.fillStyle = '#6b4730'; g.fillRect(-28, -2, 50, 4); g.fillStyle = '#ddd'; g.beginPath(); g.moveTo(30, 0); g.lineTo(18, -7); g.lineTo(18, 7); g.fill(); g.fillStyle = '#b8432a'; g.fillRect(-30, -6, 10, 12); },
};
// kind: [picture, colors, how many, big how many, size, seconds, how it moves]
const FX = {
  hearts: ['heart', ['#e8506a', '#f08aa0', '#d03a52'], 2, 7, .2, 1.7, 'rise'], sparkle: ['spark', ['#ffe08a', '#fff6d0', '#ffd05a'], 5, 16, .2, 1.3, 'burst'], zzz: ['z', ['#dfe6ff'], 1, 1, .24, 2.6, 'drift'], steam: ['soft', ['#ffffff'], 1, 3, .34, 1.8, 'smoke'], smoke: ['soft', ['#55505a', '#77727a'], 4, 9, .5, 2, 'smoke'],
  bubbles: ['ring', ['#dff4ff', '#c8e8ff'], 3, 8, .13, 1.9, 'rise'], splash: ['drop', ['#9fd8ee', '#d4f0fa'], 8, 16, .11, .8, 'toss'], feather: ['feather', ['#f4ecdc'], 3, 8, .2, 1.6, 'fall'], notes: ['note', ['#ffe3a0', '#c8e0ff', '#f0b8d0', '#c8f0c0'], 1, 5, .24, 2, 'drift'], magic: ['spark', ['#b08aff', '#7de0ff', '#8affb0', '#ffd0ff'], 5, 18, .2, 1.4, 'burst'], puff: ['soft', ['#cbb894'], 4, 8, .3, .8, 'burst'],
  balls: ['dot', ['#b8432a', '#e8b840', '#3b6fa8', '#5f8a4a', '#8a4a9a'], 5, 12, .17, .9, 'toss'], sand: ['soft', ['#d8b27a', '#b8905a'], 5, 10, .22, .8, 'toss'],
  spark: ['spark', ['#ffd070', '#ff9a4a'], 3, 9, .12, .6, 'toss'], story: ['star', ['#ffe08a', '#b8d0ff', '#f0b8d0'], 2, 6, .17, 2, 'drift'], stars: ['spark', ['#fff6d0', '#b8d0ff'], 3, 12, .16, 2.2, 'drift'], dirt: ['soft', ['#6b4a32'], 4, 8, .2, .7, 'toss'], leaf: ['leaf', ['#8ab45a', '#5f8a42', '#c9b85a'], 5, 14, .16, 1.8, 'fall'], coins: ['coin', ['#ffffff'], 7, 14, .2, 1.3, 'toss'], hatch: ['spark', ['#fff6d0', '#ffd05a', '#ffb0c8', '#a8d8ff'], 34, 34, .28, 2, 'burst'], butterfly: ['wings', ['#f0a040', '#8fb8ff', '#f0d060'], 1, 2, .2, 5, 'flutter'],
};

export class Sparks {
  constructor(scene, share) { this.live = []; this.pool = []; this.scene = scene; this.tex = share?.tex || {}; this.max = 150; }
  pic(id) { return this.tex[id] ||= art(PICS[id] || fromIcon(id)); }
  one(id, color, x, y, z, size, life, move, o = {}) {
    if (this.live.length >= this.max) return; const s = this.pool.pop() || new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false, fog: false }));
    const m = s.material, t = this.pic(id); if (m.map !== t) { m.map = t; m.needsUpdate = true; } m.color.set(color); m.blending = o.add ? T.AdditiveBlending : T.NormalBlending; m.opacity = 0; m.rotation = 0; s.position.set(x, y, z); s.scale.setScalar(size);
    const p = { s, t: 0, life, move, size, x, y, z, vx: 0, vy: 0, vz: 0, ph: Math.random() * 7, ...o }; const a = Math.random() * 7, q = Math.random();
    if (move === 'burst') { p.vx = Math.sin(a) * (.3 + q); p.vz = Math.cos(a) * (.3 + q); p.vy = .5 + Math.random() * 1.6; } else if (move === 'toss') { p.vx = Math.sin(a) * q * .9; p.vz = Math.cos(a) * q * .9; p.vy = 1.4 + Math.random() * 1.6; }
    this.live.push(p); this.scene.add(s); return p;
  }
  add(kind, x, y, z, big, spread = .25) { const f = FX[kind]; if (!f) return; const n = big ? f[3] : f[2]; for (let i = 0; i < n; i++) this.one(f[0], f[1][i % f[1].length], x + (Math.random() - .5) * spread * 2, y + (Math.random() - .5) * spread, z + (Math.random() - .5) * spread * 2, f[4] * (.75 + Math.random() * .6) * (big ? 1.2 : 1), f[5] * (.8 + Math.random() * .4), f[6], { wait: i * (f[6] === 'rise' || f[6] === 'drift' ? .16 : .012), add: ['magic', 'spark', 'stars', 'hatch'].includes(kind) }); }
  update(dt) {
    for (let i = this.live.length - 1; i >= 0; i--) {
      const p = this.live[i], s = p.s; if (p.wait > 0) { p.wait -= dt; continue; } p.t += dt; const k = p.t / p.life;
      if (k >= 1) { this.scene.remove(s); this.live.splice(i, 1); this.pool.push(s); continue; }
      const T0 = p.t; let x = p.x, y = p.y, z = p.z, a = Math.min(1, k * 8, (1 - k) * 3), size = p.size;
      switch (p.move) {
        case 'rise': y += T0 * .55; x += Math.sin(T0 * 3 + p.ph) * .1; break; case 'drift': y += T0 * .42; x += Math.sin(T0 * 2 + p.ph) * .16 + T0 * .1; s.material.rotation = Math.sin(T0 * 2 + p.ph) * .25; break; case 'smoke': y += T0 * .6; x += Math.sin(T0 + p.ph) * .12; size *= .5 + k * 1.3; a *= .45; break;
        case 'burst': { const e = 1 - Math.exp(-T0 * 2.6); x += p.vx * e * .6; z += p.vz * e * .6; y += p.vy * e * .5 - T0 * T0 * .12; s.material.rotation = T0 * 2 + p.ph; size *= 1 - k * .5; break; } case 'toss': x += p.vx * T0; z += p.vz * T0; y += p.vy * T0 - 3.4 * T0 * T0; if (y < .03) y = .03; break; case 'fall': y += .3 - T0 * .35; x += Math.sin(T0 * 3 + p.ph) * .28; s.material.rotation = Math.sin(T0 * 3 + p.ph) * .9; break;
        case 'flutter': x += Math.sin(T0 * 1.1 + p.ph) * .8; z += Math.cos(T0 * .9 + p.ph) * .8; y += .3 + Math.sin(T0 * 2.4) * .22; s.scale.set(size * (.35 + .65 * Math.abs(Math.sin(T0 * 15))), size, 1); break; case 'up': y += T0 * .5; a = Math.min(1, k * 8, (1 - k) * 2.4); break;
        case 'throw': { const e = k; x = mixN(p.x, p.to[0], e); z = mixN(p.z, p.to[1], e); y = p.y * (1 - e) + .12 * e + Math.sin(e * PI) * (p.arc ?? 1); s.material.rotation = p.flat ? 0 : T0 * 9; a = 1; break; } case 'jet': { const e = smooth(k); x += p.dx * e * 1.7; z += p.dz * e * 1.7; y += e * .25 + Math.sin(p.ph) * e * .22; x += Math.cos(p.ph) * e * .2; size *= .5 + k * 1.5; break; } case 'kite': { x += Math.sin(T0 * .8) * .7; y += Math.min(1, T0) * 2.6 + Math.sin(T0 * 1.6) * .25; z += Math.cos(T0 * .6) * .5 - Math.min(1, T0) * 1.2; s.material.rotation = Math.sin(T0 * 1.6) * .3; a = 1; break; } case 'streak': x += p.vx * T0; y += p.vy * T0; z += p.vz * T0; break;
      }
      s.position.set(x, y, z); if (p.move !== 'flutter') s.scale.setScalar(size); s.material.opacity = a * (p.o ?? 1);
    }
  }
}

export class World {
  constructor(canvas) {
    this.canvas = canvas; this.S = null;
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
    const s = this.scene = new T.Scene(); s.background = new T.Color('#9bcdea'); s.fog = new T.Fog('#9bcdea', 38, 82);
    this.cam = new T.PerspectiveCamera(34, 1, .3, 160);
    this.view = { x: 12, z: 9.5, yaw: .55, dist: 21, y: 0 }; this.want = { ...this.view }; this.tilt = 0; this.mode = 'cut'; this.quad = '';
    this.hemi = new T.HemisphereLight('#dbecff', '#75724e', 1.6); s.add(this.hemi);
    const sun = this.sun = new T.DirectionalLight('#fff3da', 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 5, far: 75 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .035; sun.target.position.set(13, 0, 10); s.add(sun, sun.target);
    this.lamps = Array.from({ length: 5 }, () => { const p = new T.PointLight('#ffc070', 0, 6, 1.4); p.userData = { on: 0 }; s.add(p); return p; });
    this.outdoors = new T.Group(); s.add(this.outdoors); this.grass = buildGrass(2400); s.add(this.grass);
    this.house = new T.Group(); s.add(this.house); this.walls = {}; this.doors = [];
    this.things = new Map(); this.actors = new Map(); this.fxs = new Sparks(s); this.t = 0; this.jobs = []; this.quality = 3; this.slow = 0; this.count = 0; this.lampAt = 0;
    // What is chosen: a turning star of light above, a ring below
    this.gem = new T.Mesh(new T.OctahedronGeometry(.1, 0).scale(.75, 1.45, .75), new T.MeshBasicMaterial({ color: '#ffd060', fog: false })); this.gem.visible = false; s.add(this.gem);
    this.ring = new T.Mesh(new T.RingGeometry(.36, .43, 32).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: .8, depthWrite: false })); this.ring.visible = false; s.add(this.ring);
    // Building
    const grid = this.grid = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: '#fff4d0', transparent: true, opacity: .22 })); grid.visible = false; s.add(grid);
    this.plate = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-PI / 2).translate(.5, 0, .5), new T.MeshBasicMaterial({ color: '#7de08a', transparent: true, opacity: .42, depthWrite: false })); this.plate.position.y = .045; this.plate.visible = false; s.add(this.plate);
    this.arrow = new T.Mesh(new T.ConeGeometry(.16, .3, 4).rotateX(PI / 2), new T.MeshBasicMaterial({ color: '#fff0b0' })); this.arrow.visible = false; s.add(this.arrow);
    // Rain, snow, fireflies and stars
    this.drops = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: '#bcd6ea', transparent: true, opacity: .45 })); this.drops.frustumCulled = false; this.drops.visible = false; s.add(this.drops);
    this.flakes = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ color: '#ffffff', size: .14, map: this.fxs.pic('soft'), transparent: true, depthWrite: false })); this.flakes.frustumCulled = false; this.flakes.visible = false; s.add(this.flakes);
    this.flies = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ color: '#e8ff8a', size: .16, map: this.fxs.pic('soft'), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); this.flies.frustumCulled = false; s.add(this.flies); const r0 = rng(4);
    const sp = []; for (let i = 0; i < 500; i++) { const a = r0() * 7, h = .06 + r0() * .9, q = Math.sqrt(1 - h * h) * 130; sp.push(13 + Math.sin(a) * q, h * 130, 10 + Math.cos(a) * q); } this.stars = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ color: '#fff', size: 1.6, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false })); this.stars.geometry.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); s.add(this.stars);
    this.resize(); canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  }
  resize() { const w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight, dpr = Math.min(devicePixelRatio || 1, 2); this.w = w; this.h = h; this.r.setPixelRatio(Math.min(dpr, [.8, 1, 1.35, 2][this.quality])); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w < h ? 46 : 34; this.cam.updateProjectionMatrix(); }
  setQuality(q) { if (q === this.quality) return; this.quality = q; this.resize(); const m = q > 1 ? 2048 : 1024; if (this.sun.shadow.mapSize.x !== m) { this.sun.shadow.mapSize.set(m, m); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; } this.grass.count = [300, 700, 1100, 1500][q]; }

  // ---------- Showing a household ----------
  show(S) {
    for (const [, a] of this.actors) this.drop(a); this.actors.clear(); for (const [, t] of this.things) this.scene.remove(t.g); this.things.clear(); this.S = S; this.plan = -1; this.sync(); this.want.x = this.view.x = 11.5; this.want.z = this.view.z = 9.5;
  }
  // Call after rooms or things changed
  // The ground, the wood and the fence, when the garden has a new size
  lay() {
    const { x0, z0, x1, z1, w, d } = LOT, key = [x0, z0, x1, z1].join(); if (key === this.laid) return; this.laid = key; this.plan = '';
    this.outdoors.traverse(m => m.geometry?.dispose()); this.outdoors.clear(); buildGround(this.outdoors);
    const gp = []; for (let x = x0; x <= x1; x++) gp.push(x, .03, z0, x, .03, z1); for (let z = z0; z <= z1; z++) gp.push(x0, .03, z, x1, .03, z); this.grid.geometry.setAttribute('position', new T.Float32BufferAttribute(gp, 3));
    const r = rng(4), fp = []; for (let i = 0; i < 40; i++) fp.push(x0 + r() * w, .4 + r(), z0 + r() * d); this.flyAt = fp; this.flies.geometry.setAttribute('position', new T.Float32BufferAttribute(fp.slice(), 3));
  }
  sync() {
    const S = this.S; if (!S) return; this.lay(); const seen = new Set();
    for (const it of S.items) { seen.add(it.id); let t = this.things.get(it.id); const key = this.thingKey(it); if (!t || t.key !== key) { if (t) this.scene.remove(t.g); t = this.makeThing(it, key); this.things.set(it.id, t); this.scene.add(t.g); } }
    for (const [id, t] of this.things) if (!seen.has(id)) { this.scene.remove(t.g); this.things.delete(id); }
    const plan = JSON.stringify([S.rooms, S.gaps]); if (plan !== this.plan) { this.plan = plan; this.replan(); } sowGrass(this.grass, S); this.lampAt = 0;
  }
  thingKey(it) { const c = it.crop; return [it.x, it.z, it.r, it.k.id, it.mess, it.full, it.egg && it.egg.k + it.egg.c, c && c.f + (c.g >= 100 ? 3 : c.g > 66 ? 2 : c.g > 25 ? 1 : 0), it.meal && `${it.meal.r}${it.meal.n}${it.meal.q}`, (it.pickedOn || 0) >= this.S.day, it.art, it.tint].join(); }
  makeThing(it, key) {
    const g = new T.Group(), k = it.k, off = [[0, 0], [0, k.w], [k.w, k.d], [k.d, 0]][it.r]; if (k.id === 'appletree') it.pickedToday = (it.pickedOn || 0) >= this.S.day;
    const m = new T.Mesh(thingGeo(it), thingMat); m.castShadow = !k.flat && !k.mess; m.receiveShadow = true; g.add(m); g.position.set(it.x + off[0], (k.flat || k.mess) && this.S.roomAt(it.x, it.z) >= 0 ? .004 : 0, it.z + off[1]); g.rotation.y = it.r * PI / 2; const t = { g, m, key, it };
    const part = (geo, x, y, z, s = 1) => { const q = new T.Mesh(geo, thingMat); q.position.set(x, y, z); q.scale.setScalar(s); q.castShadow = true; q.receiveShadow = true; g.add(q); return q; };
    if (it.crop) part(cropGeo(it.crop.f, it.crop.g), 0, 0, 0); if (it.meal) { const [x, z] = k.surf[0]; part(mealGeo(it.meal), x, k.sy + .01, z, .9); } if (it.egg) t.egg = part(eggGeo(BEASTS[it.egg.k].coats[it.egg.c], BEASTS[it.egg.k].dragon), .5, .1, .5, 1.05);
    t.parts = partsOf(k.id).map(p => { const m = part(p.geo, ...p.at); p.move(m, it, 0, 0); return { m, move: p.move }; });
    if (k.id === 'swing') t.swing = part(swingGeo(), 1, 2.2, .5);
    if (k.fire || k.id === 'stove' || k.id === 'cauldron') { const f = t.flame = new T.Mesh(flameGeo(), glowMat), [x, y, z, s] = { campfire: [.5, .1, .5, 1.25], fireplace: [1, .3, .32, 1.1], stove: [.5, .14, .9, .62], cauldron: [.5, .02, .5, .8] }[k.id]; f.position.set(x, y, z); f.scale.setScalar(s); f.userData.s = s; f.visible = false; g.add(f); }
    return t;
  }
  replan() { const old = this.walls; for (const k in old) old[k].traverse(m => m.geometry?.dispose()); this.house.clear(); this.walls = {}; this.quad = ''; this.doors = []; if (this.floors) this.floors.traverse(m => m.geometry?.dispose()); this.floors = buildFloors(this.S); this.house.add(this.floors); this.face(); this.rainAway(); }
  // Show the walls that suit where the camera is
  face() {
    const y = this.view.yaw, near = (v, old) => Math.abs(v) < .1 && old ? old : v > 0 ? 1 : -1, sx = near(Math.sin(y), this.sx), sz = near(Math.cos(y), this.sz), q = this.mode === 'cut' ? `${sx},${sz}` : this.mode; if (q === this.quad) return; this.sx = sx; this.sz = sz; this.quad = q;
    if (!this.walls[q]) { this.walls[q] = buildWalls(this.S, sx, sz, this.mode); this.house.add(this.walls[q]); } for (const k in this.walls) this.walls[k].visible = k === q;
    for (const d of this.doors) this.house.remove(d.g); this.doors = this.walls[q].userData.doors.filter(d => !d.low).map(d => { const g = doorLeaf(); g.position.set(d.x + (d.o === 'h' ? .08 : 0), .01, d.z + (d.o === 'h' ? 0 : .92)); g.rotation.y = d.o === 'h' ? 0 : PI / 2; this.house.add(g); return { ...d, g, open: 0, base: g.rotation.y }; });
  }
  setWalls(mode) { this.mode = mode; this.quad = ''; this.face(); }
  rainAway() { // Rain and snow stay out of the rooms, although the roof is not drawn
    const r = rng(9), a = [], b = []; for (let i = 0; a.length < 420 * 2 && i < 3000; i++) { const x = LOT.x0 - 6 + r() * (LOT.w + 12), z = LOT.z0 - 6 + r() * (LOT.d + 12); if (this.S.roomAt(x, z) < 0) a.push(x, z); } this.dropAt = a; const n = a.length / 2; this.dropH = Float32Array.from({ length: n }, () => r() * 7); this.drops.geometry.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(n * 6), 3)); this.flakes.geometry.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(n * 3), 3));
  }

  // ---------- Housemates and creatures ----------
  actor(a) {
    const key = a.type === 'p' ? JSON.stringify(a.look) : `${a.kind}-${a.coat}`; let v = this.actors.get(a.id); if (v && v.key === key) return v; if (v) this.drop(v);
    const body = a.type === 'p' ? new Person(a.look) : new Beast(a.kind, BEASTS[a.kind].coats[a.coat]); body.mesh.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; } });
    v = { id: a.id, key, a, body, x: a.x, y: a.y, z: a.z, dir: a.dir, t: Math.random() * 9, wear: 0, prop: null }; if (a.type === 'b') { body.grow(a.g); v.g = a.g; } this.scene.add(body.mesh); this.actors.set(a.id, v); return v;
  }
  drop(v) { this.scene.remove(v.body.mesh); if (v.cover) this.scene.remove(v.cover); v.body.dispose(); }
  holdOf(v, prop) { if (v.held) { v.held.parent?.remove(v.held); v.held = null; } v.prop = prop; if (!prop) return; try { const m = new T.Mesh(propGeo(prop), thingMat); m.castShadow = true; v.body.bone.handR.add(m); v.held = m; } catch { v.held = null; } }
  dress(v, i) {
    if (v.worn) v.worn.parent?.remove(v.worn); v.worn = null; v.wear = i; if (!i) return; const b = v.body, k = b.k, m = new T.Mesh(wearGeo(i, WEARS[i].c, i === 4 ? k.head[0] * .75 : i === 5 ? k.R : k.neck[2] * 1.12), thingMat); m.castShadow = true;
    if (i <= 3) { b.bone.neck1.add(m); m.position.set(0, k.neck[0] * .16 * Math.cos(k.neck[1]) * 1.4, k.neck[0] * .16); m.rotation.x = k.bird ? .1 : k.neck[1] * .45; } else if (i === 4) { b.bone.head.add(m); m.position.set(0, k.head[0] * .92, -k.head[0] * .05); m.rotation.x = -.1; } else { b.bone.body.add(m); m.position.set(0, k.R * .98, -k.L * .02); } v.worn = m;
  }
  live(dt, speed) {
    const S = this.S, seen = new Set(), all = S.all, f = 1 - Math.exp(-dt * (9 + speed * 3)), fd = 1 - Math.exp(-dt * (8 + speed * 2));
    // Creatures first, so that riders know where the back is
    for (const a of all.slice().sort((p, q) => (p.type === 'b' ? 0 : 1) - (q.type === 'b' ? 0 : 1))) {
      const v = this.actor(a); v.a = a; seen.add(a.id); const m = v.body.mesh, gone = a.away || a.hidden; m.visible = !gone; if (gone) { v.x = a.x; v.z = a.z; continue; }
      v.t += dt * (speed > 0 ? Math.min(2.2, .75 + speed * .25) : 0); let x = a.x, y = a.y || 0, z = a.z, dir = a.dir, pose = a.pose || 'idle', snap = false; const holder = a.held && this.actors.get(a.held);
      if (holder) { x = holder.x + Math.sin(holder.dir) * .27; z = holder.z + Math.cos(holder.dir) * .27; y = .84 - v.body.k.H * v.body.scale * .4; dir = holder.dir + PI / 2; }
      const far = Math.hypot(x - v.x, z - v.z); if (far > 4 && !(a.y > .5)) { v.x = x; v.z = z; v.y = y; v.dir = dir; snap = true; } const ox = v.x, oz = v.z, od = v.dir; v.x += (x - v.x) * f; v.y += (y - v.y) * f; v.z += (z - v.z) * f; v.dir = turnTo(v.dir, dir, fd); if (dt > .0001) { const g = Math.min(1, dt * 12); v.sp = snap ? 0 : (v.sp || 0) + (Math.hypot(v.x - ox, v.z - oz) / dt - (v.sp || 0)) * g; v.bank = (v.bank || 0) + (clamp(turnTo(0, v.dir - od, 1) / dt * .05, -.22, .22) - (v.bank || 0)) * g; }
      if (a.type === 'b') { if (v.g !== a.g && Math.abs(v.g - a.g) > .004) { v.g = a.g; v.body.grow(a.g); } if (v.wear !== (a.wear || 0)) this.dress(v, a.wear || 0); if (a.asleep) pose = 'sleep'; if (a.on?.it) { const it = S.item(a.on.it); if (it?.k.pose && pose !== 'sleep') pose = it.k.pose; } }
      const posed = this.posing?.get(a.id); if (posed && !a.on && !a.riding && !a.asleep) { pose = posed; y = 0; v.t += dt * .8; } const o = { ...(a.poseO || {}), snap, ...this.stride(v, a, pose, dt), ...this.mind(v, a, pose, dt, all) }; if (a.type === 'p') { o.awake = a.poseO?.awake ?? (pose.startsWith('lie') && !a.asleep ? 1 : a.asleep ? 0 : undefined); }
      let sx = 0, sy = 0; if (a.on && a.type === 'p') { const it = S.item(a.on.it), th = it && this.things.get(it.id); if (th?.swing) { const q = Math.sin(v.t * 2.1) * .5 * (speed > 0 ? 1 : 0); th.swing.rotation.x = -q; th.used = this.count; sx = Math.sin(q) * 1.7; sy = 1.7 * (1 - Math.cos(q)); } if (it?.k.pose && pose.startsWith('sit')) pose = it.k.pose; }
      if (posed) { const q = turnTo(0, Math.atan2(this.cam.position.x - v.x, this.cam.position.z - v.z) - v.dir, 1); if (Math.abs(q) < 2) { o.look = clamp(q, -1.1, 1.1); o.up = clamp((this.cam.position.y - 1.3) / 5, -.2, .4); } o.mood = 90; } v.body.update(posed ? dt : dt * Math.max(.3, speed > 0 ? Math.min(2.5, speed) : 0), v.t, pose, o);
      if (a.type === 'p') { const bed = a.asleep && a.on?.k === 'lie' && a.on.y > .4 && S.item(a.on.it); if (bed && ['bed', 'grandbed'].includes(bed.k.id)) { if (!v.cover) { v.cover = new T.Mesh(coverGeo(bed.k.id === 'bed' ? '#7a4a58' : '#3f5a80'), thingMat); v.cover.castShadow = true; this.scene.add(v.cover); } v.cover.position.set(v.x, a.y - .02, v.z); v.cover.rotation.y = v.dir; } else if (v.cover) { this.scene.remove(v.cover); v.cover = null; } }
      const lie = a.type === 'p' ? v.body.p.lie * .85 : 0; m.position.set(v.x + Math.sin(v.dir) * (lie + sx), v.y + sy, v.z + Math.cos(v.dir) * (lie + sx)); m.rotation.y = v.dir;
      if (a.riding) { const bv = this.actors.get(a.riding); if (bv && Math.hypot(bv.x - v.x, bv.z - v.z) < 1.4 || a.pose.startsWith('ride')) { const b = bv.body; b.mesh.updateMatrixWorld(true); const p = b.spot('back', V(0, 0, 0)); v.x = bv.x; v.z = bv.z; v.y = bv.y; v.dir = bv.dir; m.position.set(p.x, p.y - v.body.bone.hips.position.y + .07, p.z); m.rotation.y = bv.dir; } }
      if (a.type === 'p' && v.prop !== (a.prop || null)) this.holdOf(v, a.prop || null);
    }
    for (const [id, v] of this.actors) if (!seen.has(id)) { this.drop(v); this.actors.delete(id); }
    if (speed > 0) for (const [, t] of this.things) for (const p of t.parts) p.move(p.m, t.it, dt, this.t);
    for (const [, t] of this.things) if (t.swing && t.used !== this.count) t.swing.rotation.x *= .96;
  }
  // Feet keep pace with the ground: how far along a step is depends on the way covered, not on the clock
  stride(v, a, pose, dt) {
    const base = pose.split('+')[0], run = base === 'run'; if (!run && !['walk', 'sneak', 'crawl', 'climb'].includes(base)) { v.bank = 0; return {}; } let far, reach = 1, most;
    if (a.type === 'p') { far = run ? 2.9 : base === 'sneak' ? 1.1 : 1.63; most = run ? 2.7 : 1.9; } else { far = v.body.k.H * v.body.scale * (run ? 1.6 : base === 'walk' ? .87 : .66); reach = clamp(v.sp / (far * 2), 1, run ? 1.25 : 1.75); most = 4.4; far *= reach; }
    v.ph = (v.ph || 0) + dt * Math.min(most, Math.max(.25, v.sp / far)); return { ph: v.ph, reach, bank: v.bank };
  }
  // What they look at, and how they feel: it shows in the way they stand and walk
  mind(v, a, pose, dt, all) {
    v.gazeAt = (v.gazeAt || 0) - dt; if (v.gazeAt < 0) { v.gazeAt = 2 + Math.random() * 4; v.mood = this.S.mood(a); const near = all.filter(b => b !== a && !b.away && !b.hidden && Math.hypot(b.x - a.x, b.z - a.z) < 4.5); v.gaze = near.length && Math.random() < .62 ? near[Math.floor(Math.random() * near.length)].id : 0; }
    const o = { mood: v.mood }, w = v.gaze && this.actors.get(v.gaze); if (w && !a.asleep) { const q = turnTo(0, Math.atan2(w.x - v.x, w.z - v.z) - v.dir, 1); if (Math.abs(q) < 1.75) { o.look = clamp(q, -1.15, 1.15); o.up = clamp(((w.a.type === 'p' ? 1.55 : w.body.k.H * w.body.scale * 1.4) - (a.type === 'p' ? 1.55 : v.body.k.H * v.body.scale * 1.4)) / Math.max(.8, Math.hypot(w.x - v.x, w.z - v.z)), -.5, .5); } } return o;
  }
  // Where someone's head is, for bubbles and names
  headOf(a, out = V(0, 0, 0)) { const v = this.actors.get(a.id); if (!v || !v.body.mesh.visible) return null; return v.body.spot('head', out); }
  // From the world to the screen
  onScreen(p) { const q = p.clone().project(this.cam); return q.z > 1 ? null : [(q.x + 1) / 2 * this.w, (1 - q.y) / 2 * this.h]; }

  // ---------- Things that happen ----------
  fx(kind, at, o = {}) {
    if (!at || document.hidden) return; let x, y, z, dir = 0, v = at.id !== undefined && at.type && this.actors.get(at.id);
    if (v) { if (!v.body.mesh.visible) return; const p = v.body.spot('head', V(0, 0, 0)); x = p.x; y = p.y; z = p.z; dir = v.dir; } else if (at.k) { [x, z] = this.S.middle(at); y = 1.1; } else { x = at.x; z = at.z; y = at.y ?? .5; }
    const F = this.fxs;
    switch (kind) {
      case 'coin': F.one('coin', '#fff', x, y + .15, z, .3, 1.4, 'up'); break; case 'gain': F.one(o.icon in PICS ? 'star' : o.icon, '#fff3d0', x, y + .2, z, .42, 1.7, 'up'); break;
      case 'fire': case 'breath': { const c = { fire: ['#ffb040', '#ff7020', '#ffe080'], ice: ['#cfeaff', '#9fd0f0', '#ffffff'], frost: ['#cfeaff', '#9fd0f0', '#ffffff'], leaf: ['#9ad06a', '#d0f0a0', '#6aa04a'], storm: ['#ffe88a', '#b8d0ff', '#ffffff'], water: ['#7fc8e8', '#cfeeff', '#4a9ac0'], tide: ['#7fc8e8', '#cfeeff', '#4a9ac0'], dream: ['#b08aff', '#8f9cff', '#f0d0ff'], night: ['#b08aff', '#8f9cff', '#f0d0ff'] }[o.c || 'fire'] || ['#ffb040', '#ff7020', '#ffe080']; const p = v ? v.body.spot('mouth', V(0, 0, 0)) : V(x, y, z); for (let i = 0; i < 22; i++) F.one('soft', c[i % 3], p.x, p.y, p.z, .24, .75, 'jet', { wait: i * .03, dx: Math.sin(dir), dz: Math.cos(dir), add: 1, ph: Math.random() * 7 }); break; }
      case 'ball': case 'arrow': { const to = o.to ? (Array.isArray(o.to) ? o.to : [o.to.x, o.to.z]) : [x + Math.sin(dir) * 3.8, z + Math.cos(dir) * 3.8]; F.one(kind, '#fff', x, kind === 'ball' ? .9 : 1.25, z, kind === 'ball' ? .17 : .5, kind === 'ball' ? .9 : .32, 'throw', { to, arc: kind === 'ball' ? 1 : .1, flat: kind === 'arrow' }); break; }
      case 'kite': F.one('kite', '#fff', x, y, z, .7, 7, 'kite'); break; case 'portal': { const it = at.k ? at : null, [px, pz] = it ? this.S.toWorld(it, 1, .6) : [x, z]; for (let i = 0; i < 34; i++) F.one('spark', ['#8fb0ff', '#c8d8ff', '#b08aff'][i % 3], px, .4 + Math.random() * 1.6, pz, .24, 1.6, 'burst', { add: 1, wait: i * .02 }); break; }
      case 'starfall': for (let i = 0; i < 40; i++) F.one('spark', ['#fff6d0', '#b8d0ff', '#e0c8ff'][i % 3], x + (Math.random() - .5) * 12, 5 + Math.random() * 2, z + (Math.random() - .5) * 12, .3, 2.4, 'streak', { vx: .5, vy: -2.4, vz: .2, wait: Math.random() * 2.6, add: 1 }); break;
      case 'leaf': F.add('leaf', x, y + .3, z, o.big, .5); break; case 'splash': F.add('splash', x, .4, z, o.big, .3); break; case 'dirt': case 'puff': F.add(kind, x + Math.sin(dir) * .3, .15, z + Math.cos(dir) * .3, o.big); break; case 'steam': case 'spark': F.add(kind, x + Math.sin(dir) * .6, y - .1, z + Math.cos(dir) * .6, o.big, .12); break; case 'bubbles': F.add(kind, x, y - .15, z, o.big, .35); break;
      case 'hatch': F.add('hatch', x, .4, z, 1, .2); F.add('sparkle', x, .5, z, 1); break; default: F.add(kind, x, y + .12, z, o.big);
    }
  }
  flash() { this.bolt = 1; }

  // ---------- Light ----------
  daylight(dt) {
    const S = this.S, h = S.hour, i = HOURS.findIndex(q => q[0] > h), a = HOURS[i - 1], b = HOURS[i], t = (h - a[0]) / (b[0] - a[0]), wet = { clear: 0, cloud: .45, rain: .7, storm: .95, snow: .5 }[S.weather] || 0; this.gloom = mixN(this.gloom ?? wet, wet, 1 - Math.exp(-dt * .8)); const g = this.gloom, night = this.night = clamp(h < 12 ? (6.6 - h) / 1.4 : (h - 18.8) / 1.6);
    const sky = mix(mix(a[1], b[1], t), mix('#8d99a3', '#161d30', night), g * .8); this.scene.background.copy(sky); this.scene.fog.color.copy(sky); this.hemi.color.copy(mix(a[2], b[2], t)); this.hemi.groundColor.copy(mix(a[3], b[3], t)); this.hemi.intensity = mixN(a[4], b[4], t) * (1 - g * .12);
    this.sun.color.copy(mix(a[5], b[5], t)); this.sun.intensity = mixN(a[6], b[6], t) * (1 - g * .72); const day = h > 5.6 && h < 20.4, p = day ? (h - 5.6) / 14.8 : ((h + (h < 12 ? 24 : 0)) - 20.4) / 9.2, q = (p - .5) * 2, hi = Math.sqrt(1 - q * q * .82); this.sun.position.set(13 + q * -30, 6 + hi * 34, 10 + 16); if (h > 5.2 && h < 6 || h > 20 && h < 20.8) this.sun.intensity *= clamp(Math.abs(h - (h < 12 ? 5.6 : 20.4)) / .4);
    if (this.bolt > 0) { this.bolt -= dt * 2.4; const f = Math.max(0, Math.sin(this.bolt * 9)) * this.bolt; this.hemi.intensity += f * 5; } if (S.weather === 'storm' && Math.random() < dt * .07) { this.flash(); this.onThunder?.(); }
    this.stars.visible = night > .1; this.stars.material.opacity = night * (1 - g); glass.color.copy(mix('#a8cfe0', '#ffca7a', night)); glass.opacity = .35 + night * .35; snow.value = mixN(snow.value, S.weather === 'snow' ? 1 : 0, 1 - Math.exp(-dt * .25));
    this.flies.visible = night > .3 && g < .3; if (this.flies.visible) { const at = this.flies.geometry.attributes.position; for (let j = 0; j < 34; j++) at.setXYZ(j, this.flyAt[j * 3] + Math.sin(this.t * .4 + j) * 1.2, this.flyAt[j * 3 + 1] + Math.sin(this.t * .9 + j * 2) * .3, this.flyAt[j * 3 + 2] + Math.cos(this.t * .33 + j * 1.7) * 1.2); at.needsUpdate = true; this.flies.material.opacity = (night - .3) * (.75 + Math.sin(this.t * 2) * .25); }
    const rain = S.weather === 'rain' || S.weather === 'storm', sn = S.weather === 'snow'; this.drops.visible = rain; this.flakes.visible = sn;
    if ((rain || sn) && this.dropAt) { const at = (rain ? this.drops : this.flakes).geometry.attributes.position, H = this.dropH, A = this.dropAt; for (let j = 0; j < H.length; j++) { H[j] -= dt * (rain ? 11 : 1.1); if (H[j] < 0) H[j] += 7; const x = A[j * 2], z = A[j * 2 + 1], y = H[j]; if (rain) { at.setXYZ(j * 2, x, y, z); at.setXYZ(j * 2 + 1, x + .03, y + .34, z); } else at.setXYZ(j, x + Math.sin(y * 2 + j) * .25, y, z + Math.cos(y * 1.7 + j) * .25); } at.needsUpdate = true; }
  }
  lamplight(dt) {
    this.lampAt -= dt; const n = [2, 3, 4, 5][this.quality];
    if (this.lampAt <= 0) { this.lampAt = .5; const list = []; for (const it of this.S.items) { const L = it.k.light; if (!L) continue; const needs = it.k.fire || ['stove', 'cauldron'].includes(it.k.id), pow = needs ? it.lit ? 1.5 : 0 : (it.k.cat === 'light' ? this.night : .35 + this.night * .4); if (pow < .04) continue; const [x, z] = this.S.middle(it), d = Math.hypot(x - this.view.x, z - this.view.z); list.push({ it, x, z, y: needs ? .8 : L[1] > 1 ? L[1] : .9, c: L[0], r: L[2] * 2, p: pow * L[2] * .95 * (.35 + this.night * .65), s: pow * L[2] / (4 + d), fire: needs }); }
      list.sort((a, b) => b.s - a.s); const top = list.slice(0, n), free = []; for (const l of this.lamps) { const k = top.findIndex(t => t.it === l.userData.it); if (k >= 0) { Object.assign(l.userData, top[k]); top.splice(k, 1); } else free.push(l); } for (const l of free) { const t = top.shift(); if (t && l.intensity < .05) { Object.assign(l.userData, t); l.position.set(t.x, t.y, t.z); l.color.set(t.c); l.distance = t.r; } else if (t) l.userData = { it: null, p: 0 }, this.lampAt = .1; else l.userData = { it: null, p: 0 }; } }
    for (const l of this.lamps) { const u = l.userData, p = (u.p || 0) * (u.fire ? .9 + Math.sin(this.t * 11 + l.id) * .07 + Math.sin(this.t * 17) * .05 : 1); l.intensity += (p - l.intensity) * (1 - Math.exp(-dt * 6)); }
    for (const [, t] of this.things) { if (t.flame) { t.flame.visible = !!t.it.lit; if (t.it.lit) { const s = t.flame.userData.s; t.flame.scale.set(s * (1 + Math.sin(this.t * 9) * .08), s * (1 + Math.sin(this.t * 13 + 1) * .14), s); t.flame.rotation.y = this.t * 1.3; } } if (t.egg) { const p = t.it.egg?.p || 0, w = p > 60 ? Math.max(0, Math.sin(this.t * 1.1)) ** 8 * (p - 50) / 50 : 0; t.egg.rotation.z = Math.sin(this.t * 26) * w * .16; } }
  }

  // ---------- Every frame ----------
  update(dt, speed = 1, draw = true) {
    if (!this.S) return; this.t += dt; wind.value = this.t; this.count++;
    const v = this.view, w = this.want, f = 1 - Math.exp(-dt * 9); if (this.follow) { const a = this.actors.get(this.follow); if (a && a.body.mesh.visible) { w.x = a.x; w.z = a.z; w.y = clamp(a.body.mesh.position.y - 1, 0, 8); } } else w.y = 0;
    w.x = clamp(w.x, LOT.x0 - 1, LOT.x1 + 1); w.z = clamp(w.z, LOT.z0 - 1, LOT.z1 + 1); w.dist = clamp(w.dist, this.shooting ? 1.9 : 4.2, 36); for (const k of ['x', 'z', 'dist', 'y']) v[k] += (w[k] - v[k]) * f; v.yaw += (w.yaw - v.yaw) * f;
    const p = clamp(mixN(.5, .98, smooth(clamp((v.dist - 4) / 22))) + this.tilt, this.shooting ? .02 : .2, 1.4), c = this.cam; c.position.set(v.x + Math.sin(v.yaw) * Math.cos(p) * v.dist, v.y + .7 + Math.sin(p) * v.dist, v.z + Math.cos(v.yaw) * Math.cos(p) * v.dist); const gy = ground(c.position.x, c.position.z) + (this.shooting ? .3 : 1); if (c.position.y < gy) c.position.y = gy; c.lookAt(v.x, v.y + .7, v.z); c.updateMatrixWorld(); if (this.count % 6 === 0) clearView(c.position, v);
    this.face(); this.daylight(dt); this.live(dt, speed); this.lamplight(dt); this.fxs.update(dt * (speed > 0 ? Math.min(2, .6 + speed * .4) : 1)); this.swingDoors(dt);
    const s = this.chosen && this.actors.get(this.chosen); this.gem.visible = this.ring.visible = !this.shooting && !!s && s.body.mesh.visible; if (this.gem.visible) { s.body.mesh.updateMatrixWorld(true); const q = s.body.spot('head', V(0, 0, 0)); this.gem.position.set(q.x, q.y + .34 + Math.sin(this.t * 2.2) * .04, q.z); this.gem.rotation.y = this.t * 1.6; this.gem.material.color.copy(this.S.mood(s.a) > 60 ? mix('#ffd060', '#8ae06a', (this.S.mood(s.a) - 60) / 30) : mix('#e0402a', '#ffd060', this.S.mood(s.a) / 60)); this.ring.position.set(s.x, s.y + .03, s.z); const k = s.a.type === 'b' ? .5 + s.body.scale * s.body.k.L : 1; this.ring.scale.setScalar(k); }
    if (this.grid.visible && this.ghost?.g) this.ghost.g.position.y = .02 + Math.sin(this.t * 4) * .015;
    if (this.shooting && this.lens) this.lens.focus = this.cam.position.distanceTo(V(v.x, v.y + .8, v.z));
    if (draw) { this.portraits(); this.r.shadowMap.autoUpdate = this.quality > 1 || this.count % 2 === 0; this.paint(this.scene, c); }
  }
  paint(scene, cam, reach = .5) { if (this.quality < 2 && !this.shooting) return this.r.render(scene, cam); const l = this.lens ||= new Lens(this.r); l.reach = reach; l.draw(scene, cam, this.quality > 2 || this.shooting); this.r.setRenderTarget(null); }
  swingDoors(dt) { for (const d of this.doors) { const x = d.x + (d.o === 'h' ? .5 : 0), z = d.z + (d.o === 'h' ? 0 : .5); let near = false; for (const [, v] of this.actors) if (Math.hypot(v.x - x, v.z - z) < 1.05 && v.body.mesh.visible) { near = true; break; } d.open += ((near ? 1 : 0) - d.open) * (1 - Math.exp(-dt * 7)); d.g.rotation.y = d.base - d.open * 1.75; } }
  // Draws less sharply by itself when the tablet cannot keep up
  pace(ms) { if (ms > 250) return; this.slow = this.slow * .96 + ms * .04; this.paced = (this.paced || 0) + 1; if (this.paced > 90) { if (this.slow > 30 && this.quality > 0) { this.setQuality(this.quality - 1); this.paced = 0; this.dropped = true; } else if (this.slow < 17.5 && this.quality < 3 && !this.dropped) { this.setQuality(this.quality + 1); this.paced = 0; } } }

  // ---------- Camera ----------
  pan(dx, dy) { this.follow = null; const k = this.want.dist / this.h * 1.02, s = Math.sin(this.view.yaw), c = Math.cos(this.view.yaw); this.want.x -= (dx * c + dy * 1.35 * s) * k; this.want.z -= (-dx * s + dy * 1.35 * c) * k; }
  zoom(f) { this.want.dist *= f; } turn(a) { this.want.yaw += a; } look(x, z, dist) { this.follow = null; this.want.x = x; this.want.z = z; if (dist) this.want.dist = dist; }
  ray(px, py) { const r = this.caster ||= new T.Raycaster(); r.setFromCamera(new T.Vector2(px / this.w * 2 - 1, 1 - py / this.h * 2), this.cam); return r.ray; }
  floorAt(px, py) { const r = this.ray(px, py), t = -r.origin.y / r.direction.y; return t > 0 ? [r.origin.x + r.direction.x * t, r.origin.z + r.direction.z * t] : null; }
  // Who or what is under the finger: { a }, { it } or { x, z }
  pick(px, py, { actors = true, things = true } = {}) {
    let best = null, bd = 1e9;
    if (actors) for (const [, v] of this.actors) { if (!v.body.mesh.visible) continue; const top = this.onScreen(v.body.spot('head', V(0, 0, 0))), low = this.onScreen(V(v.body.mesh.position.x, v.body.mesh.position.y + .05, v.body.mesh.position.z)); if (!top || !low) continue; const mx = (top[0] + low[0]) / 2, my = (top[1] + low[1]) / 2, L = Math.hypot(top[0] - low[0], top[1] - low[1]), r = clamp(L * .42, 22, 110); if (L > 1.6 * this.h || Math.min(top[1], low[1]) > this.h + 40) continue; const t = clamp(((px - low[0]) * (top[0] - low[0]) + (py - low[1]) * (top[1] - low[1])) / (L * L || 1)), d = Math.hypot(px - low[0] - (top[0] - low[0]) * t, py - low[1] - (top[1] - low[1]) * t); const far = this.cam.position.distanceTo(v.body.mesh.position) * .5; if (d < r && d + far < bd) { bd = d + far; best = { a: v.a }; } }
    if (best) return best; const ray = this.ray(px, py);
    if (things) { let hit = null, hd = 1e9; const box = new T.Box3(), at = V(0, 0, 0); for (const [, t] of this.things) { const g = t.m.geometry; if (!g.boundingBox) g.computeBoundingBox(); t.m.updateWorldMatrix(true, false); box.copy(g.boundingBox); if (t.it.k.tall) { box.min.set(.2, 0, .2); box.max.set(.8, 2.2, .8); } if (t.it.k.mess) box.max.y = .2; box.applyMatrix4(t.m.matrixWorld); if (ray.intersectBox(box, at)) { const d = at.distanceTo(ray.origin) + (t.it.k.flat && t.it.k.id !== 'flowers' ? 2 : 0); if (d < hd) { hd = d; hit = t.it; } } } if (hit) return { it: hit }; }
    const p = this.floorAt(px, py); return p ? { x: p[0], z: p[1] } : null;
  }

  // ---------- Building ----------
  ghostOf(id, x, z, r, ok, extra) {
    const key = id + (extra?.art || '') + (extra?.tint || ''); if (this.ghost?.key !== key) { this.unghost(); const g = new T.Group(), m = new T.Mesh(thingGeo({ k: BY[id], x: 0, z: 0, ...extra }), new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .85, emissive: '#000' })); g.add(m); this.scene.add(g); this.ghost = { key, g, m }; }
    const k = BY[id], off = [[0, 0], [0, k.w], [k.w, k.d], [k.d, 0]][r], G = this.ghost; G.g.position.set(x + off[0], .02, z + off[1]); G.g.rotation.y = r * PI / 2; G.m.material.emissive.set(ok ? '#0c2a10' : '#5a0c08'); const [w, d] = r % 2 ? [k.d, k.w] : [k.w, k.d]; this.area(x, z, w, d, ok); this.arrow.visible = true; this.arrow.position.set(x + w / 2 + Math.sin(r * PI / 2) * (w / 2 + .3), .1, z + d / 2 + Math.cos(r * PI / 2) * (d / 2 + .3)); this.arrow.rotation.y = r * PI / 2;
  }
  kitOf(kit, mat) { const g = new T.Group(); for (const [id, x, z, r = 0] of kit.items) { const k = BY[id], [a, b] = [[0, 0], [0, k.w], [k.w, k.d], [k.d, 0]][r], m = new T.Mesh(thingGeo({ k, x: 1, z: 1 }), mat); m.position.set(x + a, .02, z + b); m.rotation.y = r * PI / 2; for (const p of partsOf(id)) { const q = new T.Mesh(p.geo, mat); q.position.set(...p.at); p.move(q, {}, 0, 0); m.add(q); } g.add(m); } return g; }
  ghostKit(kit, x, z, ok) {
    if (this.ghost?.key !== kit.id) { this.unghost(); const m = { material: new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .85, emissive: '#000' }) }, g = this.kitOf(kit, m.material); this.scene.add(g); this.ghost = { key: kit.id, g, m }; }
    this.ghost.g.position.set(x, .02, z); this.ghost.m.material.emissive.set(ok ? '#0c2a10' : '#5a0c08'); this.area(x, z, kit.w, kit.d, ok);
  }
  unghost() { if (this.ghost) { this.scene.remove(this.ghost.g); this.ghost = null; } this.arrow.visible = false; this.plate.visible = false; }
  area(x, z, w, d, ok = true) { const p = this.plate; p.visible = true; p.position.set(x, .045, z); p.scale.set(w, 1, d); p.material.color.set(ok ? '#7de08a' : '#ff6a50'); }
  hide(it, yes) { const t = this.things.get(it.id); if (t) t.g.visible = !yes; }

  // ---------- Small pictures for buttons ----------
  // Gives a canvas right away; it is filled in a moment later
  picture(what, size = 120, back = '#d9c6a0') { const c = document.createElement('canvas'); c.width = c.height = size; this.jobs.push({ c, what, size, back }); return c; }
  portraits(n = 3) {
    if (!this.jobs.length) return; const r = this.r; let st = this.studio;
    if (!st) { st = this.studio = { s: new T.Scene(), cam: new T.PerspectiveCamera(26, 1, .05, 40) }; st.s.add(new T.HemisphereLight('#e4ecff', '#6a5a44', 2)); const d = new T.DirectionalLight('#ffe9c8', 2.8); d.position.set(3, 5, 4); st.s.add(d); }
    const old = r.getPixelRatio(), sh = r.shadowMap.enabled; r.shadowMap.enabled = false;
    while (n-- > 0 && this.jobs.length) {
      const j = this.jobs.shift(), w = j.what; let m, body, box = new T.Box3(), dir = V(.62, .62, 1), pad = 1; st.s.background = new T.Color(j.back);
      if (w.thing) { m = new T.Mesh(thingGeo({ k: BY[w.thing], x: 1, z: 1, ...w.extra }), thingMat); box.setFromObject(m); if (w.thing === 'swing') { const q = new T.Mesh(swingGeo(), thingMat); q.position.set(1, 2.2, .5); m.add(q); } for (const p of partsOf(w.thing)) { const q = new T.Mesh(p.geo, thingMat); q.position.set(...p.at); p.move(q, {}, 0, 0); m.add(q); } box.setFromObject(m); }
      else if (w.kit) { m = this.kitOf(w.kit, thingMat); const k = w.kit, S = { rooms: [{ x: 0, z: 0, w: k.w, d: k.d, f: k.f, l: k.l }], gaps: {}, roomAt: (x, z) => x >= 0 && z >= 0 && x < k.w && z < k.d ? 0 : -1 }; S.isWall = (o, x, z) => S.roomAt(x, z) !== (o === 'h' ? S.roomAt(x, z - 1) : S.roomAt(x - 1, z)); m.add(buildFloors(S), buildWalls(S, 1, 1, 'cut')); box.set(V(0, 0, 0), V(k.w, 1.6, k.d)); dir = V(.55, .85, 1); pad = .8; }
      else if (w.egg) { m = new T.Mesh(eggGeo(BEASTS[w.egg].coats[w.coat || 0], BEASTS[w.egg].dragon), thingMat); box.setFromObject(m); }
      else if (w.look) { body = new Person(w.look); body.blinkAt = 9; m = body.mesh; for (const i of [0, 1]) body.update(1, w.t ?? .4, w.pose || 'idle', { snap: 1, ...w.o }); if (w.whole) box.set(V(-.42, .0, -.2), V(.42, 1.78, .2)); else box.set(V(-.2, 1.24, -.2), V(.2, 1.76, .2)); dir = V(.4, .14, 1); pad = .82; }
      else { body = new Beast(w.kind, BEASTS[w.kind].coats[w.coat || 0]); body.blinkAt = 9; m = body.mesh; body.grow(w.g ?? 1); for (const i of [0, 1]) body.update(1, w.t ?? 1.3, w.pose || 'idle', { snap: 1, ...w.o }); m.updateMatrixWorld(true); if (w.whole) { const h = body.spot('head', V(0, 0, 0)), k = body.k, s = body.scale; box.set(V(-.2 * s, 0, -(k.L * .5 + k.tail[0] * .35) * s), V(.2 * s, h.y + .03 * s, h.z + .1 * s)); dir = V(1, .3, .62); pad = .92; } else { const h = body.spot('head', V(0, 0, 0)), q = body.k.head[0] * body.scale * body.headBig * 2.1; box.set(V(-q, h.y - q * 1.55, h.z - q), V(q, h.y + q * .45, h.z + q)); dir = V(.75, .22, 1); pad = .72; } }
      m.updateMatrixWorld(true); st.s.add(m); const ct = box.getCenter(V(0, 0, 0)), R = box.getSize(V(0, 0, 0)).length() / 2 * pad; dir.normalize(); st.cam.position.copy(ct).addScaledVector(dir, R / Math.sin(13 * PI / 180) * 1.02); st.cam.lookAt(ct); st.cam.updateMatrixWorld();
      const s = Math.min(j.size, Math.floor(this.canvas.width), Math.floor(this.canvas.height)); r.setPixelRatio(1); r.setSize(this.canvas.width, this.canvas.height, false); r.setViewport(0, 0, s, s); r.setScissor(0, 0, s, s); r.setScissorTest(true); r.render(st.s, st.cam); j.c.getContext('2d').drawImage(this.canvas, 0, this.canvas.height - s, s, s, 0, 0, j.size, j.size); st.s.remove(m); body?.dispose(); j.done?.();
    }
    r.setScissorTest(false); r.setPixelRatio(old); r.setSize(this.w, this.h, false); r.shadowMap.enabled = sh;
  }
}
export { floorMat, wallMat };
