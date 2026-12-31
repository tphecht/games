// The gaming table: shows one fight, blow by blow, from the list that fight.js wrote.
import * as T from '../../violet/wildhearth/lib/three.js';
import { Shape, mix, rng, texture } from '../../violet/wildhearth/geo.js';
import { build, buildPart, bigOf } from './models.js';
import { lights } from './photo.js';
import { PARTS } from './parts.js';
import { fight, W, H } from './fight.js';
import { play } from './sound.js';

const SIDE = ['#ffc93c', '#ff6b57'];
const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
const SHOT = { longbow: 'arrow', crossbow: 'arrow', pistol: 'ball', cannon: 'shell', knives: 'knife', wand: 'spark', staff: 'zap' };

export class Arena {
  constructor(canvas, over) {
    this.canvas = canvas; this.over = over; this.g = over.getContext('2d');
    const gl = this.gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    gl.toneMapping = T.NeutralToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
    this.scene = new T.Scene(); this.scene.background = new T.Color('#241a13'); this.scene.fog = new T.Fog('#241a13', 24, 46);
    const sun = lights(this.scene, true); sun.position.set(-7, 13, 6); sun.shadow.mapSize.set(1536, 1536);
    Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 34 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
    this.camera = new T.PerspectiveCamera(32, 1, .5, 90);
    // Table distance between places. Seen from the side, ranks stand further apart so that nobody hides behind a neighbor.
    const wide = canvas.parentElement.clientWidth > canvas.parentElement.clientHeight * 1.05; this.gx = wide ? 1.85 : 1.36; this.gz = wide ? 1.46 : 1.36;
    this.figures = new T.Group(); this.scene.add(this.figures);
    this.desk();
    this.speed = 1; this.t = 0; this.units = []; this.fx = []; this.shake = 0; this.quality = Math.min(devicePixelRatio, 2);
    this.size(); this.watch = new ResizeObserver(() => this.size()); this.watch.observe(canvas.parentElement);
    this.last = performance.now(); this.slow = 0; this.alive = true;
    const loop = now => { if (!this.alive) return; requestAnimationFrame(loop); const dt = Math.min(.1, (now - this.last) / 1000); this.last = now; this.frame(dt); };
    requestAnimationFrame(loop);
  }
  px(x, y, flip) { const X = (x - (W - 1) / 2) * this.gx, Z = ((H - 1) / 2 - y) * this.gz; return flip ? [-X, -Z] : [X, Z]; }
  end() { this.alive = false; this.watch.disconnect(); this.gl.dispose(); this.gl.forceContextLoss?.(); }

  // A battle mat on a hobby desk
  desk() {
    const s = new Shape(), r = rng(21), mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .75 });
    const L = (W * this.gx) / 2 + .55, D = (H * this.gz) / 2 + .55;
    for (let i = -7; i < 8; i++) s.box(i * 4.2, -.75, 0, 4.14, .4, 60, mix('#7a4f30', '#5f3b23', r()), { b: .04, shade: 0 });
    s.box(0, -.35, 0, L * 2, .24, D * 2, '#2c2a28', { b: .06 });
    // Hobby clutter around the table
    const pot = (id, x, z, ry) => { const g = buildPart(id); g.scale(1.9, 1.9, 1.9); const m = new T.Mesh(g, mat); m.position.set(x, -.35, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; this.scene.add(m); };
    pot('ember', -L - 1.9, -3.4, .4); pot('cobalt', -L - 1.5, -5, 1); pot('moss', L + 1.8, 4.6, 2.6); pot('bone', L + 2.6, 3.1, -1.2); pot('ember', L + 2.1, -5.3, 0);
    const die = (x, z, ry, n) => s.at(x, -.35, z, s => { s.box(0, 0, 0, .62, .62, .62, '#e9e4d6', { b: .1, shade: .06 }); const dots = { 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]] }[n]; for (const [a, b] of dots) s.cyl(a * .17, .615, b * .17, .055, .012, '#a8322a', { n: 10, shade: 0 }); for (const [a, b] of dots.slice(0, 2)) s.at(a * .15, .31 + b * .15, .31, s => s.cyl(0, 0, 0, .055, .01, '#a8322a', { n: 10, shade: 0 }), { rx: Math.PI / 2 }); }, { ry });
    die(L + 1.2, -1.1, .5, 5); die(L + 2.2, -.4, 1.1, 3); die(-L - 1.4, 1.2, .2, 6); die(-L - 2.3, 1.8, .9, 5);
    s.at(-L - 2.2, -.35, 4.6, s => { s.cyl(0, 0, 0, .75, 1.5, '#dfe6e2', { n: 22, r2: .8, open: 1 }); s.cyl(0, .2, 0, .72, 1.05, '#6d5f6b', { n: 22, shade: 0 }); for (const [a, b, c] of [[.3, .15, '#c43b2b'], [-.35, .1, '#d8a23a'], [.05, -.4, '#33507c']]) s.at(a * .6, .4, b, s => { s.cyl(0, 0, 0, .055, 2.2, c); s.cyl(0, 2.2, 0, .065, .3, '#cfd5da'); s.lathe(0, 2.5, 0, [[.06, 0], [.085, .12], [0, .42]], '#5a3a22', { n: 8 }); }, { rz: -a * .7, rx: b * .5 }); });
    s.at(L + 2.7, -.35, .9, s => { s.box(0, 0, 0, 2.6, .34, 1.9, '#23435f', { b: .04 }); s.box(0, .34, .06, 2.4, .28, 1.75, '#8b2f2a', { b: .04 }); s.box(.05, .345, 0, 2.5, .2, 1.8, '#efe7d2', { b: .01, shade: 0 }); }, { ry: .22 });
    s.at(-L - 1.6, -.33, -.9, s => { s.cyl(0, 0, 0, .09, 1.4, '#ffc93c', { n: 8 }); s.cyl(0, 1.4, 0, .06, .25, '#b9c2c9', { n: 8 }); s.box(0, 1.62, 0, .13, .5, .02, '#d9e0e5', { b: .005 }); }, { rx: Math.PI / 2, ry: .7 });
    const desk = new T.Mesh(s.build(), mat); desk.receiveShadow = desk.castShadow = true; this.scene.add(desk);
    // The mat itself: painted ground, worn paths, a light grid
    const tex = texture(1024, (g, n) => {
      const q = rng(5); g.fillStyle = '#6f7d4a'; g.fillRect(0, 0, n, n);
      for (let i = 0; i < 900; i++) { const x = q() * n, y = q() * n, d = 20 + q() * 90; const f = g.createRadialGradient(x, y, 0, x, y, d), c = ['90,106,58', '132,128,82', '84,96,52', '120,104,70'][q() * 4 | 0]; f.addColorStop(0, `rgba(${c},.35)`); f.addColorStop(1, `rgba(${c},0)`); g.fillStyle = f; g.fillRect(x - d, y - d, d * 2, d * 2); }
      g.lineCap = 'round'; for (const [w, c] of [[120, 'rgba(142,120,86,.55)'], [80, 'rgba(164,140,102,.6)']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-40, n * .56); g.bezierCurveTo(n * .3, n * .4, n * .6, n * .64, n + 40, n * .47); g.stroke(); }
      for (let i = 0; i < 5200; i++) { g.fillStyle = `rgba(${q() < .5 ? '40,48,24' : '190,186,130'},${.1 + q() * .2})`; g.fillRect(q() * n, q() * n, 1 + q() * 3, 1 + q() * 3); }
      const bx = n * .55 / (L * 2), by = n * .55 / (D * 2), cw = (n - bx * 2) / W, ch = (n - by * 2) / H; g.lineWidth = 2; g.strokeStyle = 'rgba(255,250,220,.17)';
      for (let i = 0; i <= W; i++) { g.beginPath(); g.moveTo(bx + i * cw, by); g.lineTo(bx + i * cw, n - by); g.stroke(); } for (let i = 0; i <= H; i++) { g.beginPath(); g.moveTo(bx, by + i * ch); g.lineTo(n - bx, by + i * ch); g.stroke(); }
    }, false);
    const top = new T.Mesh(new T.PlaneGeometry(L * 2 - .12, D * 2 - .12), new T.MeshStandardMaterial({ map: tex, roughness: .95 })); top.rotation.x = -Math.PI / 2; top.position.y = -.105; top.receiveShadow = true; this.scene.add(top);
    // Low scenery along the edges
    const e = new Shape(), q = rng(77);
    for (let i = 0; i < 46; i++) { const a = q() < .5, x = a ? (q() < .5 ? -1 : 1) * (L - .22) : (q() * 2 - 1) * (L - .3), z = a ? (q() * 2 - 1) * (D - .3) : (q() < .5 ? -1 : 1) * (D - .22); if (q() < .5) e.ball(x, -.1, z, .12 + q() * .12, mix('#8d8a80', '#5f5d56', q()), { ry_: .1 + q() * .08, n: 7, k: 4 }); else for (let k = 0; k < 7; k++) e.at(x + (q() - .5) * .4, -.1, z + (q() - .5) * .4, s => s.cyl(0, 0, 0, .03, .16 + q() * .22, mix('#8aa04a', '#55702f', q()), { r2: .001, n: 4 }), { rx: (q() - .5) * .8, rz: (q() - .5) * .8 }); }
    const edge = new T.Mesh(e.build(), mat); edge.castShadow = true; this.scene.add(edge);
  }

  size() {
    const { clientWidth: w, clientHeight: h } = this.canvas.parentElement; if (!w || !h) return;
    this.w = w; this.h = h; this.gl.setPixelRatio(this.quality); this.gl.setSize(w, h, false); this.camera.aspect = w / h;
    const d = Math.min(devicePixelRatio, 2); this.over.width = w * d; this.over.height = h * d; this.g.setTransform(d, 0, 0, d, 0, 0);
    // Wide screens look across the table, tall ones along it
    this.wide = w / h > 1.05; this.turn = this.wide ? Math.PI / 2 : 0;
    const tip = this.wide ? .92 : .95, L = W * this.gx + .7, D = H * this.gz + .7, [bw, bd] = this.wide ? [D, L] : [L, D];
    const f = Math.tan(this.camera.fov * Math.PI / 360), pad = this.wide ? 1.05 : 1.02;
    const dist = Math.max(bw / 2 / f / this.camera.aspect * pad + bd / 2 * Math.cos(tip), (bd * Math.sin(tip) + 2.2) / 2 / f * 1.16);
    this.eye = new T.Vector3(Math.sin(this.turn) * Math.cos(tip), Math.sin(tip), Math.cos(this.turn) * Math.cos(tip)).multiplyScalar(dist);
    this.camera.updateProjectionMatrix();
  }

  // Sets the miniatures out. flip puts the second player on the near (or left) side.
  load(bandA, bandB, seed, flip, field, tell = () => {}) {
    for (const u of this.units) { this.figures.remove(u.obj); u.ring.geometry.dispose(); u.ring.material.dispose(); u.mesh.geometry.dispose(); u.mesh.material.dispose(); }
    for (const f of this.fx) this.scene.remove(f.obj);
    const f = fight(bandA, bandB, seed, true, field), bands = [bandA, bandB];
    this.fight = f; this.flip = flip; this.t = -14; this.at = 0; this.focus = null; this.fx = []; this.over_ = false; this.tell = tell; this.playing = true;
    this.units = f.units.map(u => {
      const m = bands[u.side][u.i], mesh = new T.Mesh(build(m), new T.MeshStandardMaterial({ vertexColors: true, roughness: m.paint ? .62 : .42 }));
      mesh.castShadow = mesh.receiveShadow = true;
      const obj = new T.Group(); obj.add(mesh); this.figures.add(obj);
      const col = u.cell % 5, row = u.cell / 5 | 0, x = u.side ? 4 - col : col, y = u.side ? 5 + row : 2 - row, [X, Z] = this.px(x, y, flip);
      const k = .86 / Math.sqrt(bigOf(m.body)) * (bigOf(m.body) > 1.25 ? 1.05 : 1); mesh.scale.setScalar(k);
      const s0 = u.fx.shield || 0; const mine = (u.side === 1) === flip;
      // A colored ring says whose it is
      const r = .63 * bigOf(m.body) * k, ring = new T.Mesh(new T.RingGeometry(r - .02, r + .075, 40), new T.MeshBasicMaterial({ color: SIDE[mine ? 0 : 1] })); ring.rotation.x = -Math.PI / 2; ring.position.y = -.085; obj.add(ring);
      const v = { n: u.n, side: u.side, mine, obj, mesh, ring, tall: ({ ogre: 1.75, colossus: 1.95, centaur: 1.75, automaton: 1.6 }[m.body] || 1.6) * k, x: X, z: Z, from: [X, Z], to: [X, Z], m0: 0, m1: 0, hop: 0, face: this.facing(mine), aim: this.facing(mine), hp: u.max, max: u.max, shield: s0, dead: false, fall: 0, flash: 0, lunge: null, stun: 0, burn: 0, poison: 0, drop: Math.random() * 4 };
      obj.position.set(X, 0, Z); obj.rotation.y = v.face; return v;
    });
  }
  facing(mine) { return mine ? Math.PI : 0; }
  skip() { while (!this.over_) this.step(1, true); }

  step(dt, silent) {
    this.t += dt;
    const log = this.fight.log;
    while (this.at < log.length && log[this.at][0] <= this.t) this.happen(log[this.at++], silent);
    if (!this.over_ && this.at >= log.length && this.t > this.fight.time + (silent ? 0 : 12)) { this.over_ = true; for (const u of this.units) if (!u.dead) { u.cheer = this.t; } this.tell('end', this.fight); }
  }
  happen([, what, a, b, c, d, e], silent) {
    const u = this.units[a], now = this.t;
    const snd = n => { if (!silent) play(n); };
    if (what === 'step') { const [X, Z] = this.px(b, c, this.flip); u.from = [u.x, u.z]; u.to = [X, Z]; u.m0 = now; u.m1 = now + d * .92; u.hop = .28; u.aim = Math.atan2(X - u.x, Z - u.z); }
    else if (what === 'leap') { const [X, Z] = this.px(b, c, this.flip); u.from = [u.x, u.z]; u.to = [X, Z]; u.m0 = now; u.m1 = now + 8; u.hop = 2.4; u.aim = u.face + Math.PI; snd('pass'); }
    else if (what === 'strike') {
      const v = this.units[b], arm = PARTS[c]; u.aim = Math.atan2(v.x - u.x, v.z - u.z);
      const shot = SHOT[c];
      if (shot) { u.lunge = { t: now, k: -.12, len: 3 }; if (!silent) this.shoot(u, v, shot); snd(c === 'pistol' ? 'shot' : c === 'cannon' ? 'boom' : c === 'staff' || c === 'wand' ? 'zap' : 'bow'); if (c === 'cannon') this.shake = Math.max(this.shake, .14); }
      else { u.lunge = { t: now, k: arm?.range > 1 ? .3 : .42, len: 4 }; snd(v.shield > 0 || this.fight.units[b].armor > 2 ? 'clang' : 'hit'); }
    }
    else if (what === 'hurt') { u.hp = c; u.shield = d; const hit = e === 'hit'; if (hit) { u.flash = 1; u.jolt = now; } if (e === 'poison') u.poison = now; if (e === 'burn') u.burn = now; if (!silent) this.words(u, `${b}`, e === 'poison' ? '#a6e35a' : e === 'burn' ? '#ff9a3c' : '#fff', hit ? Math.min(30, 15 + b * .35) : 14); }
    else if (what === 'heal') { u.hp = c; if (b >= 3 && !silent) this.words(u, `+${b}`, '#7dffa0', 15); }
    else if (what === 'dodge') { u.jolt = now; if (!silent) this.words(u, 'Dodge', '#bfe6ff', 13); }
    else if (what === 'stun') { u.stun = now + 10; if (!silent) this.words(u, 'Stunned', '#ffe27a', 16); }
    else if (what === 'ward') { u.shield = b; if (!silent) this.words(u, 'Shield back', '#8fc0ff', 16); }
    else if (what === 'stubborn') { if (!silent) this.words(u, 'Refuses to fall', '#b9ef8a', 17); }
    else if (what === 'rise') { u.hp = b; u.fall = 1; u.rise = now; snd('rise'); if (!silent) this.words(u, 'Gets back up', '#f3ead0', 17); }
    else if (what === 'fall') { u.dead = true; u.hp = 0; u.fell = now; u.fallTo = (a * 1.7) % 6; snd('fall'); }
    else if (what === 'boom') { snd('boom'); this.shake = Math.max(this.shake, .22); if (!silent) this.blast(u.x, u.z, 1.9, '#ffb04a'); }
    else if (what === 'splash') { const [X, Z] = this.px(a, b, this.flip); if (!silent) this.blast(X, Z, 1.5, '#ffd08a'); }
    else if (what === 'zap') { const v = this.units[b]; if (!silent) this.bolt(u, v); }
    else if (what === 'mend') { if (!silent && a !== b) this.beam(u, this.units[b]); snd('mend'); }
    else if (what === 'storm') { this.stormy = now; }
  }

  // Little effects. Each has a life and a function that shows how far along it is.
  add(obj, len, go) { this.scene.add(obj); this.fx.push({ obj, t0: this.t, len, go }); }
  glow(color, opacity = 1) { return new T.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }); }
  shoot(u, v, kind) {
    const a = new T.Vector3(u.x, 1, u.z), b = new T.Vector3(v.x, .85, v.z);
    if (kind === 'zap') return this.bolt(u, v);
    const s = new Shape();
    if (kind === 'arrow') { s.at(0, 0, 0, s => { s.cyl(0, -.35, 0, .022, .7, '#8a5a34', { n: 5 }); s.cyl(0, .35, 0, .05, .14, '#dfe6ea', { r2: .001, n: 5 }); s.box(0, -.4, 0, .1, .16, .01, '#fff', { b: .002 }); }, { rx: Math.PI / 2 }); }
    else if (kind === 'knife') s.at(0, 0, 0, s => s.slab([[-.05, -.15], [.05, -.15], [.04, .1], [0, .24], [-.04, .1]], .02, '#e6edf2'), { rx: Math.PI / 2 });
    else s.ball(0, 0, 0, kind === 'shell' ? .15 : kind === 'spark' ? .1 : .065, kind === 'spark' ? '#7dff9a' : kind === 'shell' ? '#26282c' : '#ffd98a', { n: 8, k: 6, flat: 1 });
    const m = new T.Mesh(s.build(), kind === 'spark' || kind === 'ball' ? new T.MeshBasicMaterial({ vertexColors: true }) : new T.MeshStandardMaterial({ vertexColors: true }));
    const far = a.distanceTo(b), arc = kind === 'arrow' ? far * .09 : kind === 'shell' ? far * .16 : .05;
    this.add(m, Math.max(1.2, far * .33), k => { m.position.lerpVectors(a, b, k); m.position.y += Math.sin(k * Math.PI) * arc; const dir = b.clone().sub(a).normalize(); dir.y += Math.cos(k * Math.PI) * arc / far * 3; m.lookAt(m.position.clone().add(dir)); if (kind === 'knife') m.rotateX(k * 14); });
    if (kind === 'ball' || kind === 'shell') { const f = new T.Mesh(new T.SphereGeometry(kind === 'shell' ? .32 : .17, 8, 6), this.glow('#ffd070')); f.position.copy(a).add(b.clone().sub(a).normalize().multiplyScalar(.7)); this.add(f, 1.6, k => { f.scale.setScalar(1 + k); f.material.opacity = 1 - k; }); }
  }
  bolt(u, v) {
    const pts = [], a = [u.x, 1.15, u.z], b = [v.x, .8, v.z]; let p = a;
    for (let i = 1; i <= 6; i++) { const t = i / 6, q = a.map((n, k) => n + (b[k] - n) * t + (i < 6 ? (Math.random() - .5) * .42 : 0)); pts.push(...p, ...q); p = q; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); const o = new T.Group();
    for (const [c, dy] of [['#eafcff', 0], ['#7fd8ff', .03], ['#7fd8ff', -.03]]) { const l = new T.LineSegments(g, new T.LineBasicMaterial({ color: c, transparent: true })); l.position.y = dy; o.add(l); }
    this.add(o, 2.4, k => { for (const l of o.children) l.material.opacity = 1 - k; });
  }
  beam(u, v) { const m = new T.Mesh(new T.SphereGeometry(.11, 8, 6), this.glow('#7dff9a')), a = new T.Vector3(u.x, 1.1, u.z), b = new T.Vector3(v.x, .9, v.z); this.add(m, 4, k => { m.position.lerpVectors(a, b, ease(k)); m.position.y += Math.sin(k * Math.PI) * .5; m.material.opacity = 1 - k * .6; }); }
  blast(x, z, r, c) { const m = new T.Mesh(new T.SphereGeometry(1, 16, 10), this.glow(c, .75)), ring = new T.Mesh(new T.RingGeometry(.8, 1, 32), this.glow(c)); ring.rotation.x = -Math.PI / 2; ring.position.y = .04 - .1; m.scale.y = .6; const o = new T.Group(); o.add(m, ring); o.position.set(x, .1, z); this.add(o, 4.5, k => { const e = 1 - (1 - k) ** 3; m.scale.set(r * e * .8, r * e * .5, r * e * .8); m.material.opacity = .7 * (1 - k); ring.scale.setScalar(r * e); ring.material.opacity = 1 - k; }); }
  words(u, text, color, size) {
    // Hits in quick succession add up to one number
    const p = (this.say ||= []).findLast(s => s.u === u && s.color === color && s.t < .22);
    if (p && /^\+?\d+$/.test(text) && /^\+?\d+$/.test(p.text)) { p.text = (text[0] === '+' ? '+' : '') + (parseInt(p.text) + parseInt(text)); p.size = Math.max(p.size, size); return; }
    this.say.push({ u, text, color, size, t: 0, dx: (Math.random() - .5) * 34 }); if (this.say.length > 60) this.say.shift();
  }

  frame(dt) {
    if (!this.fight) return;
    // Slow machines get fewer pixels
    if (dt > .045) this.slow++; else this.slow = Math.max(0, this.slow - .5);
    if (this.slow > 40 && this.quality > .7) { this.quality = Math.max(.7, this.quality * .75); this.slow = 0; this.size(); }
    if (this.playing && !this.over_) this.step(dt * 8.5 * this.speed); else if (this.over_) this.t += dt * 10;
    this.pose(dt); this.gl.render(this.scene, this.camera); this.paint(dt);
  }
  pose(dt) {
    const t = this.t;
    for (const u of this.units) {
      const o = u.obj;
      if (u.m1 > u.m0) { const k = ease((t - u.m0) / (u.m1 - u.m0)); u.x = u.from[0] + (u.to[0] - u.from[0]) * k; u.z = u.from[1] + (u.to[1] - u.from[1]) * k; o.position.y = Math.sin(Math.min(1, Math.max(0, k)) * Math.PI) * u.hop; } else o.position.y = 0;
      let turn = u.aim - u.face; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); u.face += turn * Math.min(1, dt * 12 * Math.max(1, this.speed));
      let x = u.x, z = u.z, tip = 0, lean = 0;
      if (t < 0) { const k = Math.max(0, Math.min(1, (t + 14 - u.drop) / 5)); o.position.y = (1 - k * k) * 5; o.visible = k > 0; } else o.visible = true;
      if (u.lunge) { const k = (t - u.lunge.t) / u.lunge.len; if (k >= 1) u.lunge = null; else { const s = Math.sin(Math.min(1, k) * Math.PI); x += Math.sin(u.face) * s * u.lunge.k; z += Math.cos(u.face) * s * u.lunge.k; tip = s * u.lunge.k * .75; } }
      if (u.jolt !== undefined && t - u.jolt < 3) lean = Math.sin((t - u.jolt) * 3.4) * .1 * (1 - (t - u.jolt) / 3);
      if (u.stun > t) lean += Math.sin(t * 1.6) * .09;
      if (u.cheer !== undefined && !u.dead) o.position.y = Math.abs(Math.sin((t - u.cheer) * .42 + u.n)) * .32;
      if (u.dead) { const k = Math.min(1, Math.max(0, (t - u.fell) / 4)); u.fall = k * k; } else if (u.rise !== undefined) u.fall = 1 - ease((t - u.rise - 2) / 7);
      o.position.x = x; o.position.z = z;
      o.rotation.set(0, u.face, 0, 'YXZ');
      u.mesh.rotation.set(tip + (u.fall ? u.fall * Math.PI / 2 * (u.n % 2 ? 1 : -1) : 0), 0, lean, 'YXZ'); u.mesh.position.y = u.fall * .42;
      u.flash = Math.max(0, u.flash - dt * 7);
      const e = u.mesh.material.emissive, hot = u.burn && t - u.burn < 6 ? .22 : 0, sick = u.poison && t - u.poison < 6 ? .14 : 0;
      e.setRGB(u.flash * .38 + hot, u.flash * .34 + hot * .35 + sick, u.flash * .3);
      u.ring.visible = o.position.y < .5 && !u.fall;
      // Fallen miniatures lie there a moment, then come off the table
      if (u.dead) { u.mesh.material.color.setScalar(1 - Math.min(1, u.fall) * .5); o.scale.setScalar(Math.max(.001, 1 - ease((t - u.fell - 14) / 7))); }
    }
    this.fx = this.fx.filter(f => { const k = (t - f.t0) / f.len; if (k >= 1) { this.scene.remove(f.obj); f.obj.traverse?.(m => { m.geometry?.dispose(); m.material?.dispose?.(); }); return false; } f.go(Math.max(0, k)); return true; });
    this.shake = Math.max(0, this.shake - dt * .6);
    const j = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : this.shake;
    // Drift closer to wherever the fighting is
    const on = this.units.filter(u => !u.dead); let [x0, x1, z0, z1] = [9, -9, 9, -9];
    for (const u of on) { x0 = Math.min(x0, u.x); x1 = Math.max(x1, u.x); z0 = Math.min(z0, u.z); z1 = Math.max(z1, u.z); }
    const L = W * this.gx + 1, D = H * this.gz + 1, want = !on.length ? 1 : Math.max(.52, Math.min(1, Math.max((x1 - x0 + 3.4) / L, (z1 - z0 + 3.4) / D))), ease1 = Math.min(1, dt * 2.6);
    const c = this.focus ||= { x: 0, z: 0, k: 1 }; c.k += (want - c.k) * ease1; const free = (1 - c.k) * 1.6;
    c.x += ((on.length ? Math.max(-L * free / 2, Math.min(L * free / 2, (x0 + x1) / 2)) : 0) - c.x) * ease1; c.z += ((on.length ? Math.max(-D * free / 2, Math.min(D * free / 2, (z0 + z1) / 2)) : 0) - c.z) * ease1;
    this.camera.position.copy(this.eye).multiplyScalar(c.k).add(new T.Vector3(c.x + (Math.random() - .5) * j, (Math.random() - .5) * j, c.z)); this.camera.lookAt(c.x, (this.wide ? .1 : -.4) + (1 - c.k), c.z);
  }
  spot(u, y) { const v = new T.Vector3(u.obj.position.x, y + u.obj.position.y, u.obj.position.z).project(this.camera); return [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.h]; }
  // Health bars and numbers
  paint(dt) {
    const g = this.g; g.clearRect(0, 0, this.w, this.h);
    const bw = Math.max(34, Math.min(64, this.w / 19));
    if (this.t > -4) for (const u of this.units) {
      if (u.dead) continue;
      u.show = u.show === undefined ? u.hp : u.show + (u.hp - u.show) * Math.min(1, dt * 7);
      const [x, y] = this.spot(u, u.tall + .18), all = Math.max(u.max, u.hp + u.shield), L = Math.round(x - bw / 2), T_ = Math.round(y - 5);
      g.fillStyle = 'rgba(12,14,16,.82)'; g.beginPath(); g.roundRect(L - 2, T_ - 2, bw + 4, 11, 3); g.fill();
      g.fillStyle = '#fff'; g.fillRect(L, T_, bw * Math.max(0, u.show) / all, 7);
      g.fillStyle = SIDE[u.mine ? 0 : 1]; g.fillRect(L, T_, bw * Math.max(0, u.hp) / all, 7);
      if (u.shield > 0) { g.fillStyle = '#9ecbff'; g.fillRect(L + bw * u.hp / all, T_, bw * u.shield / all, 7); }
    }
    this.say = (this.say || []).filter(s => (s.t += dt * Math.max(1, this.speed * .8)) < 1);
    g.textAlign = 'center'; g.lineJoin = 'round';
    for (const s of this.say) { const [x, y] = this.spot(s.u, s.u.tall), k = s.t; g.globalAlpha = k > .6 ? (1 - k) / .4 : 1; g.font = `800 ${Math.round(s.size * 1.1)}px "Barlow Condensed", sans-serif`; g.lineWidth = 4; g.strokeStyle = 'rgba(14,12,10,.85)'; const X = x + s.dx, Y = y - 12 - k * 34; g.strokeText(s.text, X, Y); g.fillStyle = s.color; g.fillText(s.text, X, Y); }
    g.globalAlpha = 1;
  }
}
