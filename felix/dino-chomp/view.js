// Everything seen in the game: camera, light, dinosaurs, treats, dust and size tags.
import { Scene, PerspectiveCamera, WebGLRenderer, NeutralToneMapping, PCFShadowMap, HemisphereLight, DirectionalLight, Color, Fog, InstancedMesh, Mesh, MeshStandardMaterial, MeshBasicMaterial, IcosahedronGeometry, SphereGeometry, RingGeometry, Object3D, Vector3, AdditiveBlending, DynamicDrawUsage, DoubleSide } from '../../violet/wildhearth/lib/three.js';
import { Scenery, focus, clock } from './island.js';
import { Body } from './dinos.js';
import { Shape, blend } from './shape.js';
import { height, clamp, mix, WATER, VOLCANO } from './map.js';
import { canEat } from './play.js';

const TILT = 51 * Math.PI / 180, SKY = '#bfe6ee';
export const GOOD = '#4be04f', BAD = '#ff3b30', EVEN = '#ffd23e';
const v = new Vector3(), tint = new Color();

function drumstick(cooked) { const S = new Shape(), a = cooked ? '#a34a1c' : '#d9574a', b = cooked ? '#e08a3a' : '#f28a78'; S.ball(0, .42, .12, .4, .36, .5, (x, y) => blend(a, b, y * .5 + .5), 0, [0, 0, 0], 8); S.tube([[0, .4, -.2, .12, .12], [0, .42, -.72, .09, .09]], { steps: 2, sides: 7, color: () => '#fbf1da' }); for (const s of [1, -1]) S.ball(s * .1, .42, -.78, .13, .12, .12, '#fbf1da', 0, [0, 0, 0], 6); return S.done(); }
function egg(color, spots) { const S = new Shape(); S.ball(0, .62, 0, .46, .62, .46, (x, y, z) => Math.sin(x * 7 + 1) * Math.sin(y * 6) * Math.sin(z * 7 + 2) > .22 ? spots : blend(color, '#ffffff', Math.max(0, y) * .3), 0, [0, 0, 0], 16); return S.done(); }
function crown() { const S = new Shape(), rim = []; S.tube([[0, 0, 0, .42, .42], [0, .22, 0, .44, .44]], { steps: 2, sides: 20, color: () => '#ffc21f' }); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, x = Math.sin(a) * .4, z = Math.cos(a) * .4; S.cone([x, .18, z], [x * 1.2, .62, z * 1.2], .16, '#ffc21f', 0, 6, '#fff09a'); S.ball(x * 1.2, .64, z * 1.2, .06, .06, .06, ['#ff4a5a', '#4ac0ff', '#7af05a'][i % 3], 0, [0, 0, 0], 5); } return S.done(); }

class Many {
  constructor(scene, shape, material, max, shadow) { this.m = new InstancedMesh(shape, material, max); this.m.instanceMatrix.setUsage(DynamicDrawUsage); this.m.frustumCulled = false; this.m.castShadow = !!shadow; this.max = max; this.o = new Object3D(); this.n = 0; scene.add(this.m); this.m.setColorAt(0, tint.set('#fff')); this.m.count = 0; }
  start() { this.n = 0; }
  put(x, y, z, sx, sy, sz, ry = 0, color, rx = 0) { if (this.n >= this.max) return; const o = this.o; o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(rx, ry, 0); o.updateMatrix(); this.m.setMatrixAt(this.n, o.matrix); this.m.setColorAt(this.n++, color ? tint.set(color) : tint.set('#fff')); }
  end() { this.m.count = this.n; this.m.instanceMatrix.needsUpdate = true; this.m.instanceColor.needsUpdate = true; }
}

export class View {
  constructor(canvas, overlay, map) {
    this.canvas = canvas; this.over = overlay; this.pen = overlay.getContext('2d');
    const r = this.r = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.toneMapping = NeutralToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap;
    const s = this.s = new Scene(); s.background = new Color(SKY); s.fog = new Fog(SKY, 100, 300);
    this.cam = new PerspectiveCamera(30, 1, 1, 700);
    s.add(new HemisphereLight('#e6f4ff', '#7d8450', 1.75)); const sun = this.sun = new DirectionalLight('#fff0cf', 2.9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; s.add(sun, sun.target);
    this.land = new Scenery(s, map);
    const mat = new MeshStandardMaterial({ vertexColors: true, roughness: .6 });
    this.raw = new Many(s, drumstick(false), mat, 90, true); this.cooked = new Many(s, drumstick(true), mat, 60, true);
    const shiny = new MeshStandardMaterial({ vertexColors: true, roughness: .3, emissive: '#ffffff', emissiveIntensity: .08 });
    this.eggs = { gold: new Many(s, egg('#ffc21f', '#fff3a8'), shiny, 12, true), chili: new Many(s, egg('#f0402a', '#ffd23e'), shiny, 12, true), shield: new Many(s, egg('#3a9bf0', '#d8f4ff'), shiny, 12, true) };
    this.bits = new Many(s, new IcosahedronGeometry(1, 0), new MeshStandardMaterial({ roughness: .9 }), 260);
    this.glow = new Many(s, new IcosahedronGeometry(1, 1), new MeshBasicMaterial({ transparent: true, opacity: .6, blending: AdditiveBlending, depthWrite: false }), 260);
    this.goo = new Many(s, new SphereGeometry(1, 10, 8), new MeshStandardMaterial({ color: '#b6ff2e', roughness: .15 }), 12, true);
    const ring = new RingGeometry(.86, 1, 48); ring.rotateX(-Math.PI / 2); this.rings = new Many(s, ring, new MeshBasicMaterial({ transparent: true, opacity: .75, depthWrite: false, side: DoubleSide }), 60);
    const wave = new RingGeometry(.8, 1, 60); wave.rotateX(-Math.PI / 2); this.waves = new Many(s, wave, new MeshBasicMaterial({ transparent: true, opacity: .55, depthWrite: false, side: DoubleSide }), 20);
    this.bubble = new Mesh(new SphereGeometry(1, 24, 16), new MeshStandardMaterial({ color: '#6fd0ff', transparent: true, opacity: .26, roughness: .05, emissive: '#2a8fff', emissiveIntensity: .5, depthWrite: false })); this.bubble.visible = false; s.add(this.bubble);
    this.crown = new Mesh(crown(), new MeshStandardMaterial({ vertexColors: true, roughness: .25, metalness: .3, emissive: '#ffb400', emissiveIntensity: .25 })); this.crown.castShadow = true; this.crown.visible = false; s.add(this.crown);
    this.bodies = new Map(); this.motes = []; this.pops = []; this.shocks = []; this.meals = [];
    this.at = new Vector3(); this.zoom = 20; this.jolt = 0; this.time = 0; this.quality = 1; this.slow = 0;
    this.resize(); addEventListener('resize', () => this.resize());
  }
  resize() {
    const w = this.w = innerWidth, h = this.h = innerHeight, d = this.ratio = Math.min(devicePixelRatio || 1, 2) * this.quality;
    this.r.setPixelRatio(d); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    const e = this.sharp = Math.min(devicePixelRatio || 1, 2); this.over.width = w * e; this.over.height = h * e;
  }
  // Older tablets get a slightly softer picture instead of a jerky one.
  watch(ms) { this.slow = mix(this.slow || 16, ms, .02); if (this.slow > 27 && this.quality > .5 && this.time > 3) { this.quality -= .15; this.slow = 16; if (this.quality < .6) this.sun.shadow.mapSize.set(1024, 1024), this.sun.shadow.map?.dispose(), this.sun.shadow.map = null; this.resize(); } }

  clear() { for (const b of this.bodies.values()) b.drop(); this.bodies.clear(); this.motes.length = this.pops.length = this.shocks.length = this.meals.length = 0; this.land.reset(); this.bubble.visible = this.crown.visible = false; }

  // ---------- Dust, sparks and floating words ----------
  mote(x, y, z, o) { if (this.motes.length < 420) this.motes.push({ x, y, z, vx: 0, vy: 0, vz: 0, s: .2, life: .7, age: 0, fall: 0, color: '#fff', ...o }); }
  burst(at, size, colors, n = 12, glow = false) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, p = (1 + Math.random() * 2) * Math.sqrt(size) * 1.8; this.mote(at.x, height(at.x, at.z) + size * .7, at.z, { vx: Math.sin(a) * p, vz: Math.cos(a) * p, vy: (1 + Math.random() * 2) * Math.sqrt(size) * 2, fall: 9 * Math.sqrt(size), s: size * (.07 + Math.random() * .1), life: .5 + Math.random() * .4, color: colors[i % colors.length], glow }); } }
  dust(at, size, n = 3) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3; this.mote(at.x + Math.sin(a) * size * .4, height(at.x, at.z) + size * .1, at.z + Math.cos(a) * size * .4, { vx: Math.sin(a) * size, vz: Math.cos(a) * size, vy: size * .5, s: size * (.1 + Math.random() * .1), life: .6, color: '#d9c79c' }); } }
  shock(at, size, color, time = .7) { this.shocks.push({ x: at.x, z: at.z, size, color, time, age: 0 }); }
  word(at, text, color, big = 1, lift = 1) { this.pops.push({ x: at.x, y: height(at.x, at.z) + (at.scale || 1) * 1.6 * lift, z: at.z, text, color, big, age: 0 }); }
  shake(n) { this.jolt = Math.min(1.2, Math.max(this.jolt, n)); }
  // The dinner is pulled into the mouth and shrinks.
  swallow(who, by) { const b = this.bodies.get(who.id); if (b) { this.bodies.delete(who.id); this.meals.push({ b, who, by, age: 0, from: b.mesh.position.clone(), s: who.scale }); } }

  body(d) { let b = this.bodies.get(d.id); if (!b) { b = new Body(d.kind, d.color); b.size = d.scale * .2; this.s.add(b.mesh); this.bodies.set(d.id, b); } return b; }

  draw(game, dt, { menu = false } = {}) {
    this.time += dt; clock.value = this.time; const p = game.player, T = this.time, k = 1 - Math.exp(-dt * 5);
    // Camera: always looks from the same side, and backs away as you grow.
    const lookAt = game.over && p.dead ? p.dead : p, tall = this.w < this.h, want = menu ? (tall ? 9 / Math.min(1, this.w / this.h * 1.12) : 9) : (12 + Math.pow(p.scale, .86) * 15.5) * (this.w < this.h ? 1.25 : 1) * (game.over ? .8 : 1);
    if (this.cut) { this.zoom = want; this.at.set(lookAt.x, 0, lookAt.z); }
    this.zoom += (want - this.zoom) * (1 - Math.exp(-dt * 1.8));
    const lead = menu || game.over ? 0 : p.speed * .16; this.at.x += (lookAt.x + Math.sin(p.dir) * lead - this.at.x) * k; this.at.z += (lookAt.z + Math.cos(p.dir) * lead - this.at.z) * k; const gy = Math.max(0, height(this.at.x, this.at.z)) + lookAt.scale * .5; this.at.y += (gy - this.at.y) * (this.cut ? 1 : k); this.cut = false;
    this.jolt *= Math.exp(-dt * 5); const j = this.jolt * this.zoom * .02, tilt = menu ? .3 : TILT, side = menu ? (this.w > this.h ? .32 : 0) : 0;
    this.cam.position.set(this.at.x + Math.sin(T * 71) * j, this.at.y + Math.sin(tilt) * this.zoom + Math.sin(T * 83) * j, this.at.z + Math.cos(tilt) * this.zoom);
    this.cam.lookAt(this.at.x + Math.sin(T * 71) * j, this.at.y + (menu ? .1 : 0), this.at.z);
    this.cam.setViewOffset(this.w, this.h, side * this.w * .55, menu && tall ? this.h * .22 : 0, this.w, this.h); this.cam.near = this.zoom * .1; this.cam.far = this.zoom * 3 + 320; this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld();
    this.s.fog.near = this.zoom * 1.5 + 20; this.s.fog.far = this.zoom * 3 + 190; this.land.sea.material.uniforms.uRange.value = this.s.fog.far * .8;
    const sz = this.zoom * .62 + 4; this.sun.target.position.copy(this.at); this.sun.position.set(this.at.x - sz * .55, this.at.y + sz * 1.6, this.at.z + sz * .35); const c = this.sun.shadow.camera; if (Math.abs(c.right - sz) > sz * .04) { c.left = c.bottom = -sz; c.right = c.top = sz; c.near = .5; c.far = sz * 4; c.updateProjectionMatrix(); this.sun.shadow.normalBias = .02 + sz * .0016; }

    // Dinosaurs
    const seen = new Set(); this.rings.start();
    const wide = this.zoom * .3 * Math.max(1, this.w / this.h) + (menu ? 20 : 0);
    for (const d of game.dinos) {
      const dx = Math.abs(d.x - this.at.x), dz = d.z - this.at.z, room = d.scale * 2.6 + 2;
      if (dx > wide + room || dz < -this.zoom * .52 - room || dz > this.zoom * .36 + room) { const b = this.bodies.get(d.id); if (b) b.mesh.visible = false; seen.add(d.id); continue; }
      const b = this.body(d); seen.add(d.id); b.mesh.visible = true; b.size += (d.scale - b.size) * (1 - Math.exp(-dt * 6)); this.set(b, d, dt);
      if (menu) continue;
      const col = d.player ? '#ffffff' : canEat(p, d) ? GOOD : canEat(d, p) ? BAD : EVEN, pulse = col === BAD && d.mind.foe === p && d.mind.todo === 'hunt' ? 1 + Math.sin(T * 14) * .08 : 1;
      this.rings.put(d.x, Math.max(WATER, height(d.x, d.z)) + .08 * d.scale + .02, d.z, d.scale * 1.02 * pulse, 1, d.scale * 1.02 * pulse, 0, col);
    }
    for (const [id, b] of this.bodies) if (!seen.has(id)) { b.drop(); this.bodies.delete(id); }
    this.meals = this.meals.filter(m => { m.age += dt / .2; if (m.age >= 1) { m.b.drop(); return false; } const by = this.bodies.get(m.by.id); if (by) by.mouth(v); else v.copy(m.from); m.b.mesh.position.lerpVectors(m.from, v, m.age); m.b.mesh.scale.setScalar(m.s * (1 - m.age * .8)); m.b.mesh.rotation.z += dt * 9; m.b.mesh.updateMatrixWorld(true); return true; });
    this.rings.end();

    // Things to pick up
    this.raw.start(); this.cooked.start(); for (const f of game.meat) { const a = clamp((game.time - f.born) / .35, 0, 1), x = mix(f.fromX, f.x, a), z = mix(f.fromZ, f.z, a), y = Math.max(WATER, height(x, z)) + Math.sin(a * Math.PI) * f.s * 2 + (a === 1 ? Math.abs(Math.sin(T * 3 + f.turn)) * f.s * .15 : 0), s = f.s * 1.25 * Math.min(1, (f.until - game.time) * 2); (f.cooked ? this.cooked : this.raw).put(x, y, z, s, s, s, f.turn + T * .8); } this.raw.end(); this.cooked.end();
    for (const e of Object.values(this.eggs)) e.start(); if (!menu) for (const t of game.treats) { const s = .75 + p.scale * .32; this.eggs[t.kind].put(t.x, Math.max(0, height(t.x, t.z)) + .1 + Math.abs(Math.sin(T * 2.4 + t.x)) * .25 * s, t.z, s, s, s, T * 1.2); if (Math.random() < dt * 3) this.mote(t.x + (Math.random() - .5) * s, height(t.x, t.z) + s * Math.random() * 1.4, t.z + s * .4, { vy: .6, s: .06 * s, life: .6, color: '#fff6b0', glow: true }); } for (const e of Object.values(this.eggs)) e.end();
    this.goo.start(); for (const g of game.goo) this.goo.put(g.x, height(g.x, g.z) + g.s * 2.4 * Math.min(1, g.life * 2 + .3), g.z, g.s, g.s * .8, g.s * 1.3, g.dir); this.goo.end();

    this.special(game, dt, menu);
    this.waves.start(); this.shocks = this.shocks.filter(q => (q.age += dt / q.time) < 1); for (const q of this.shocks) { const s = q.size * (1 - Math.pow(1 - q.age, 2)); this.waves.put(q.x, Math.max(0, height(q.x, q.z)) + .25 + q.size * .03, q.z, s, 1, s, 0, q.color); } this.waves.end();
    if (Math.random() < dt * 5) this.mote(VOLCANO.x + (Math.random() - .5) * 4, 20, VOLCANO.z + (Math.random() - .5) * 4, { vy: 3, vx: 1.2, s: 1 + Math.random() * 1.6, life: 5, color: '#8d8580', grow: 1 });
    this.bits.start(); this.glow.start(); this.motes = this.motes.filter(m => (m.age += dt) < m.life); for (const m of this.motes) { m.vy -= m.fall * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.z += m.vz * dt; const f = m.age / m.life, s = m.s * (m.grow ? .5 + f * 2 : 1) * Math.min(1, (1 - f) * 2.2); (m.glow ? this.glow : this.bits).put(m.x, Math.max(m.y, height(m.x, m.z) + s * .3), m.z, s, s, s, m.age * 4, m.color, m.age * 3); } this.bits.end(); this.glow.end();
    this.land.update(dt); this.land.look(this.at.x, this.at.z, this.zoom, this.w / this.h, menu);

    v.set(lookAt.x, height(lookAt.x, lookAt.z) + lookAt.scale * .7, lookAt.z); const far = v.distanceTo(this.cam.position); v.project(this.cam); const e = this.ratio, size = lookAt.scale * 1.9 / (Math.tan(this.cam.fov * Math.PI / 360) * far) * this.h / 2; focus.set((v.x + 1) / 2 * this.w * e, (v.y + 1) / 2 * this.h * e, size * e, menu ? 0 : far - lookAt.scale * .9);
    this.r.render(this.s, this.cam);
    this.tags(game, dt, menu);
  }

  set(b, d, dt) {
    const h = height(d.x, d.z), m = b.mesh, sink = Math.max(h, WATER - b.high * d.scale * .62), hop = d.leap ? Math.sin((1 - d.leap / .5) * Math.PI) * d.scale * 1.3 : 0;
    m.position.set(d.x, sink + hop, d.z); m.rotation.y = d.dir; m.scale.setScalar(b.size * (1 + Math.max(0, (d.pulse || 0)) * .16)); d.pulse = Math.max(0, (d.pulse || 0) - dt * 4);
    b.pose({ walk: d.step, speed: d.speed / d.pace, turn: d.turning || 0, open: d.player && d.bite ? 0 : d.bite > .85 ? 0 : d.gape || 0, act: d.act || 0, kind: d.player ? d.kind : '', stun: d.stun > 0, leap: d.leap > 0, time: this.time }, dt);
    if (d.speed > d.pace * .9 && Math.random() < dt * 9) d.wet ? this.mote(d.x, WATER + .1, d.z, { vx: (Math.random() - .5) * 3, vz: (Math.random() - .5) * 3, vy: 2 + d.scale, fall: 8, s: d.scale * .12, life: .5, color: '#e4fbff' }) : this.dust(d, d.scale, 1);
    if (d.slow && Math.random() < dt * 8) this.mote(d.x + (Math.random() - .5) * d.scale, sink + d.scale * Math.random(), d.z + d.scale * .3, { vy: -.5, s: d.scale * .12, life: .6, color: '#b6ff2e' });
  }

  special(game, dt, menu) {
    const p = game.player, b = this.bodies.get(p.id), y = height(p.x, p.z), on = !menu && !game.over && (p.shield || p.armor || p.safe);
    this.bubble.visible = !!on; if (on) { this.bubble.position.set(p.x, Math.max(0, y) + p.scale * .8, p.z); this.bubble.scale.setScalar(p.scale * (1.7 + Math.sin(this.time * 4) * .04)); const m = this.bubble.material; m.color.set(p.armor ? '#ffb43a' : '#6fd0ff'); m.emissive.set(p.armor ? '#ff7a00' : '#2a8fff'); m.opacity = p.safe && !p.shield && !p.armor ? .1 + .1 * Math.abs(Math.sin(this.time * 6)) : .26; }
    if (b && p.act && p.kind === 'magma') { b.mouth(v); for (let i = 0; i < 5; i++) { const a = p.dir + (Math.random() - .5) * .7, q = (8 + p.scale * 5) * (.6 + Math.random() * .5); this.mote(v.x, v.y, v.z, { vx: Math.sin(a) * q, vz: Math.cos(a) * q, vy: -v.y * .6 + y * .6, s: p.scale * (.1 + Math.random() * .16), grow: 1, life: .5, color: ['#ffdf5a', '#ff8a1f', '#ff4a12'][i % 3], glow: true }); } }
    if (b && p.act && p.kind === 'spino') { b.mouth(v); for (let i = 0; i < 3; i++) { const a = p.dir + (Math.random() - .5) * 1.4, q = (4 + p.scale * 3.6) * (.5 + Math.random() * .5); this.mote(v.x + Math.sin(a) * q, y + p.scale * Math.random(), v.z + Math.cos(a) * q, { vx: -Math.sin(a) * q * 2, vz: -Math.cos(a) * q * 2, s: p.scale * .07, life: .45, color: '#dff6ff', glow: true }); } }
    if (p.chili && Math.random() < dt * 30) this.mote(p.x - Math.sin(p.dir) * p.scale, y + p.scale * .5, p.z - Math.cos(p.dir) * p.scale, { vy: 1.5, s: p.scale * .16, life: .5, color: Math.random() < .5 ? '#ff8a1f' : '#ffdf5a', glow: true });
    const king = game.king, kb = king && this.bodies.get(king.id); this.crown.visible = !menu && !!kb?.mesh.visible; if (this.crown.visible) { const H = kb.L.head; v.set(0, H.high * (kb.L.head.bump ? 1.5 : .95), H.len * .16).applyMatrix4(kb.b.head.matrixWorld); this.crown.position.copy(v); this.crown.rotation.y = king.dir + this.time; this.crown.scale.setScalar(king.scale * (.1 + H.wide * 1.05)); }
  }

  // ---------- Flat things on top: size tags, words, arrows ----------
  spot(x, y, z) { v.set(x, y, z).project(this.cam); return [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.h, v.z < 1]; }
  tags(game, dt, menu) {
    const g = this.pen, p = game.player, W = this.w, H = this.h; g.setTransform(this.sharp, 0, 0, this.sharp, 0, 0); g.clearRect(0, 0, W, H); if (menu) return;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const text = (t, x, y, size, color, edge = '#1d1712') => { g.font = `${size}px "Lilita One", sans-serif`; g.lineWidth = size * .26; g.strokeStyle = edge; g.strokeText(t, x, y); g.fillStyle = color; g.fillText(t, x, y); };
    for (const d of game.dinos) {
      const b = this.bodies.get(d.id); if (!b?.mesh.visible) continue; const top = Math.max(height(d.x, d.z), WATER - .5) + d.scale * (d.kind === 'brachio' ? 2.9 : d.kind === 'spino' ? 2.2 : 1.95), [x, y] = this.spot(d.x, top, d.z); if (x < -40 || x > W + 40 || y < -40 || y > H + 40) continue;
      if (d.stun > 0) for (let i = 0; i < 3; i++) { const a = this.time * 5 + i * 2.1; star(g, x + Math.cos(a) * 20, y + 20 + Math.sin(a) * 7, 7); }
      const good = canEat(p, d), bad = canEat(d, p), s = d.player ? 24 : bad ? 23 : 19, col = d.player ? '#fff' : good ? GOOD : bad ? BAD : EVEN;
      text(d.level, x, y, s, col); if (bad && d.mind.todo === 'hunt' && d.mind.foe === p) text('!', x, y - s * 1.15, s * 1.5 + Math.sin(this.time * 16) * 3, BAD, '#fff');
    }
    this.pops = this.pops.filter(q => (q.age += dt) < 1.1); for (const q of this.pops) { const [x, y] = this.spot(q.x, q.y, q.z); g.globalAlpha = Math.min(1, (1.1 - q.age) * 3); text(q.text, x, y - q.age * 46, (24 * q.big) * (q.age < .12 ? .5 + q.age * 6 : 1.2 - Math.min(.2, (q.age - .12))), q.color); } g.globalAlpha = 1;
    // Arrows point at hunters that are off the screen.
    if (!game.over) for (const d of game.dinos) if (!d.player && d.mind.todo === 'hunt' && d.mind.foe === p) { const [x, y] = this.spot(d.x, height(d.x, d.z) + d.scale, d.z); if (x > 20 && x < W - 20 && y > 20 && y < H - 20) continue; const a = Math.atan2(y - H / 2, x - W / 2), k = Math.min((W / 2 - 46) / Math.abs(Math.cos(a)), (H / 2 - 46) / Math.abs(Math.sin(a))), beat = 1 + Math.sin(this.time * 12) * .12; g.save(); g.translate(W / 2 + Math.cos(a) * k, H / 2 + Math.sin(a) * k); g.rotate(a); g.scale(beat, beat); g.beginPath(); g.moveTo(26, 0); g.lineTo(-14, -22); g.lineTo(-6, 0); g.lineTo(-14, 22); g.closePath(); g.lineWidth = 7; g.strokeStyle = '#1d1712'; g.stroke(); g.fillStyle = BAD; g.fill(); g.restore(); }
  }
}
function star(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.lineWidth = 3; g.strokeStyle = '#1d1712'; g.stroke(); g.fillStyle = '#ffd23e'; g.fill(); }
