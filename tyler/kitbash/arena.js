// The gaming table: shows one fight, blow by blow, from the list that fight.js wrote.
import * as T from '../../violet/wildhearth/lib/three.js';
import { Shape, mix, rng } from '../../violet/wildhearth/geo.js';
import { buildPart, pieces, sizeOf, tallOf } from './models.js';
import { swing, pose as strikePose } from './moves.js';
import { lights } from './photo.js';
import { UNITS } from './units.js';
import { onField, newMini } from './army.js';
import { fight, W, H } from './fight.js';
import { LOOKS, ground, scenery } from './scenery.js';
import { play } from './sound.js';
import { spin, caption } from './closeup.js';

const SIDE = ['#ffc93c', '#ff6b57'];
const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
const SHOT = { longbow: 'arrow', crossbow: 'arrow', pistol: 'ball', rifle: 'ball', cannon: 'shell', knives: 'knife', throwaxe: 'axe', wand: 'spark', staff: 'zap', skullstaff: 'hex', fireball: 'fire' };
const FLY = 2.2; // how long a shot is in the air, in tenths. It leaves early, so that it arrives when the blow counts.

export class Arena {
  constructor(canvas, over) {
    this.canvas = canvas; this.over = over; this.g = over.getContext('2d');
    const gl = this.gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    gl.toneMapping = T.NeutralToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
    this.scene = new T.Scene(); this.scene.background = new T.Color('#241a13'); this.scene.fog = new T.Fog('#241a13', 24, 46);
    const sun = this.sun = lights(this.scene, true); sun.position.set(-7, 13, 6); sun.shadow.mapSize.set(1536, 1536);
    Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 34 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
    this.camera = new T.PerspectiveCamera(32, 1, .5, 90);
    // Table distance between places. Seen from the side, ranks stand further apart so that nobody hides behind a neighbor.
    const wide = canvas.parentElement.clientWidth > canvas.parentElement.clientHeight * 1.05; this.gx = wide ? 1.62 : 1.34; this.gz = wide ? 1.46 : 1.34;
    this.figures = new T.Group(); this.scene.add(this.figures);
    this.desk();
    this.speed = 1; this.t = 0; this.units = []; this.fx = []; this.shake = 0; this.quality = Math.min(devicePixelRatio, 2);
    this.size(); this.watch = new ResizeObserver(() => this.size()); this.watch.observe(canvas.parentElement);
    // A press on a miniature stops the fight and brings the camera to it
    this.view = { turn: 0, tip: .3, zoom: 1 }; this.near = 0; this.letgo = spin(over.parentElement, this.view, e => { const r = canvas.getBoundingClientRect(); this.pick(e.clientX - r.left, e.clientY - r.top); });
    this.last = performance.now(); this.slow = 0; this.alive = true;
    const loop = now => { if (!this.alive) return; requestAnimationFrame(loop); const dt = Math.min(.1, (now - this.last) / 1000); this.last = now; this.frame(dt); };
    requestAnimationFrame(loop);
  }
  px(x, y, flip) { const X = (x - (W - 1) / 2) * this.gx, Z = ((H - 1) / 2 - y) * this.gz; return flip ? [-X, -Z] : [X, Z]; }
  pick(x, y) {
    if (this.over_ || !this.fight || this.t < 0) return;
    if (this.look) return this.peek(null);
    let best = null, d = Math.max(44, this.w / 14);
    for (const u of this.units) { if (u.dead || u.unborn) continue; const [a, b] = this.spot(u, 0), [, c] = this.spot(u, u.tall), k = Math.hypot(x - a, y < c ? c - y : y > b ? y - b : 0); if (k < d) { d = k; best = u; } }
    if (best) this.peek(best);
  }
  peek(u) {
    const page = this.canvas.parentElement.parentElement; page.querySelector('.cap')?.remove(); this.look = u; page.classList.toggle('peek', !!u); if (!u) return;
    this.seen = u; Object.assign(this.view, { turn: u.face + .45, tip: .28, zoom: 1, held: false });
    const c = document.createElement('div'); c.className = 'cap'; c.innerHTML = `${caption(u.m)}<button class="go">Back to the fight</button>`; c.querySelector('button').onclick = () => this.peek(null); page.append(c); play('tap');
  }
  end() { this.letgo(); this.peek(null); this.alive = false; this.watch.disconnect(); this.gl.dispose(); this.gl.forceContextLoss?.(); }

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
  }
  // The mat itself, with the ground, light and scenery of the battlefield
  dress(field) {
    if (this.field === field) return;
    this.field = field; const L = (W * this.gx) / 2 + .55, D = (H * this.gz) / 2 + .55, k = LOOKS[field] || LOOKS.plain;
    for (const o of this.dressing || []) { this.scene.remove(o); o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); }
    const top = new T.Mesh(new T.PlaneGeometry(L * 2 - .12, D * 2 - .12), new T.MeshStandardMaterial({ map: ground(field, L, D), roughness: .95 })); top.rotation.x = -Math.PI / 2; top.position.y = -.105; top.receiveShadow = true;
    const edge = new T.Mesh(scenery(field, L, D), new T.MeshStandardMaterial({ vertexColors: true, roughness: .75 })); edge.castShadow = edge.receiveShadow = true;
    this.dressing = [top, edge]; this.scene.add(top, edge);
    const [color, bright] = k.sun || ['#fff1da', 2.6]; this.sun.color.set(color); this.sun.intensity = bright; this.scene.children.find(o => o.isHemisphereLight).intensity = k.sky || 1.5;
    this.haze();
  }
  haze() { const [c, near, far] = (LOOKS[this.field] || LOOKS.plain).fog || ['#241a13', 1.1, 2.4], d = this.eye?.length() || 20; this.scene.fog.color.set(c); this.scene.background.set(c); this.scene.fog.near = d * near; this.scene.fog.far = d * far; }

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
    this.camera.updateProjectionMatrix(); this.haze();
  }

  // Sets the miniatures out. flip puts the second player on the near (or left) side.
  load(armyA, armyB, seed, flip, field, tell = () => {}) {
    for (const u of this.units) { this.figures.remove(u.obj); u.obj.traverse(o => o.geometry?.dispose()); u.ring.material.dispose(); u.mat.dispose(); }
    for (const f of this.fx) this.scene.remove(f.obj);
    this.dress(field);
    const f = fight(armyA, armyB, seed, true, field), armies = [onField(armyA), onField(armyB)];
    this.peek(null); this.near = 0; this.seen = null; this.fight = f; this.flip = flip; this.t = -14; this.at = 0; this.focus = null; this.fx = []; this.over_ = false; this.tell = tell; this.playing = true;
    this.units = f.units.map(u => {
      const m = u.token ? newMini(u.id, -1, u.lv) : armies[u.side].find(m => m.u === u.u), size = sizeOf(m), k = .9 * Math.sqrt(size), mine = (u.side === 1) === flip;
      const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: m.paint ? .62 : .42 }), obj = new T.Group(), mini = new T.Group(), top = new T.Group(); obj.add(mini); mini.add(top); mini.scale.setScalar(k); this.figures.add(obj);
      const arms = [];
      for (const p of pieces(m)) {
        const mesh = new T.Mesh(p.geo, mat); mesh.castShadow = mesh.receiveShadow = true;
        if (p.move === 'base') { mini.add(mesh); continue; }
        mesh.position.set(...p.at); top.add(mesh); if (p.move !== 'body') arms.push({ ...p, mesh });
      }
      // A colored ring says whose it is
      const r = .63 * k, ring = new T.Mesh(new T.RingGeometry(r - .02, r + .075, 40), new T.MeshBasicMaterial({ color: SIDE[mine ? 0 : 1] })); ring.rotation.x = -Math.PI / 2; ring.position.y = -.085; obj.add(ring);
      const active = arms.filter(a => !['wing', 'idle', 'guard'].includes(a.move)), id = active[0]?.id, far = UNITS[u.id].range > 2;
      const v = { m, n: u.n, side: u.side, mine, obj, mini, top, mat, ring, arms, active, far, born: u.born, rim: .56 * k, tall: tallOf(m) * k,
        shot: far ? UNITS[u.id].faction === 'drakes' && !m.weapon ? 'fire' : SHOT[id] || 'spark' : u.id === 'dragon' ? 'breath' : null,
        m0: 0, m1: 0, hop: 0, steps: 0, face: this.facing(mine), aim: this.facing(mine), hp: u.max, max: u.max, shield: u.fx.shield || 0, dead: false, spell: u.spell, mana: u.fx.mana || 0, fall: 0, flash: 0, stun: 0, drop: Math.random() * 4, blows: [], b: 0, rx: 0, rz: 0, vx: 0, vz: 0 };
      const [X, Z] = this.px(u.x0, u.y0, flip); v.x = X; v.z = Z; v.from = v.to = [X, Z];
      obj.position.set(X, 0, Z); obj.rotation.y = v.face; return v;
    });
    // The whole fight is known, so everyone can wind up before a blow lands, and shots can leave early
    this.log = [];
    for (const e of f.log) { if (e[1] === 'strike') { const v = this.units[e[2]], lead = v.far ? Math.min(FLY, e[0] - (v.blows.at(-1)?.t ?? -9) - 1) : v.shot ? .8 : 0; v.blows.push({ t: e[0] - lead, hit: e[0], v: e[3], crit: e[4] }); if (v.shot) this.log.push([e[0] - lead, 'loose', e[2], e[3], lead]); } this.log.push(e); }
    this.log = this.log.map((e, i) => [e, i]).sort((a, b) => a[0][0] - b[0][0] || a[1] - b[1]).map(x => x[0]);
  }
  facing(mine) { return mine ? Math.PI : 0; }
  skip() { this.peek(null); while (!this.over_) this.step(1, true); }

  step(dt, silent) {
    this.t += dt;
    const log = this.log;
    while (this.at < log.length && log[this.at][0] <= this.t) this.happen(log[this.at++], silent);
    if (!this.over_ && this.at >= log.length && this.t > this.fight.time + (silent ? 0 : 12)) { this.over_ = true; for (const u of this.units) if (!u.dead) { u.cheer = this.t; } this.tell('end', this.fight); }
  }
  happen([, what, a, b, c, d, e], silent) {
    const u = this.units[a], now = this.t;
    const snd = n => { if (!silent) play(n); };
    if (what === 'step') { const [X, Z] = this.px(b, c, this.flip); u.from = [u.x, u.z]; u.to = [X, Z]; u.m0 = now; u.m1 = now + d * .92; u.hop = .34; u.steps++; u.aim = Math.atan2(X - u.x, Z - u.z); }
    else if (what === 'leap') { const [X, Z] = this.px(b, c, this.flip); u.from = [u.x, u.z]; u.to = [X, Z]; u.m0 = now; u.m1 = now + 8; u.hop = 2.4; u.aim = u.face + Math.PI; snd('pass'); }
    else if (what === 'strike') {
      const v = this.units[b]; u.aim = Math.atan2(v.x - u.x, v.z - u.z);
      if (!u.shot) { snd(v.shield > 0 || this.fight.units[b].armor > 2 ? 'clang' : 'hit'); if (!silent) this.slash(u, v, c); }
      v.by = u; if (c) { if (!silent) this.words(v, 'Critical!', '#ffd23c', 19); this.shake = Math.max(this.shake, .1); }
      if (!silent && u.shot !== 'zap') this.sparks(v, u.shot === 'fire' || u.shot === 'breath' ? '#ff9a3c' : u.shot === 'hex' ? '#a6ff5e' : c ? '#ffe27a' : '#fff4d8', c ? 9 : 5);
    }
    else if (what === 'loose') { const v = this.units[b]; u.aim = Math.atan2(v.x - u.x, v.z - u.z); if (!silent) this.shoot(u, v, u.shot, Math.max(.8, c)); snd({ ball: 'shot', shell: 'boom', zap: 'zap', spark: 'zap', hex: 'zap', fire: 'fire', breath: 'fire' }[u.shot] || 'bow'); if (u.shot === 'shell') this.shake = Math.max(this.shake, .12); }
    else if (what === 'hurt') { u.hp = c; u.shield = d; const hit = e === 'hit' || e === 'spell'; if (hit) { u.flash = 1; this.knock(u, u.by, Math.min(1.6, .5 + b / u.max * 5)); } if (e === 'poison') u.poison = now; if (e === 'burn') u.burn = now; if (!silent) this.words(u, `${b}`, e === 'poison' ? '#a6e35a' : e === 'burn' ? '#ff9a3c' : e === 'spell' ? '#8fe9ff' : '#fff', hit ? Math.min(30, 15 + b * .35) : 14); }
    else if (what === 'heal') { u.hp = c; if (b >= 3 && !silent) this.words(u, `+${b}`, '#7dffa0', 15); }
    else if (what === 'dodge') { u.sway = now; if (!silent) this.words(u, 'Dodge', '#bfe6ff', 13); }
    else if (what === 'stun') { u.stun = now + 10; if (!silent) this.words(u, 'Stunned', '#ffe27a', 16); }
    else if (what === 'ward') { u.shield = b; if (!silent) this.words(u, 'Shield back', '#8fc0ff', 16); }
    else if (what === 'stubborn') { if (!silent) this.words(u, 'Refuses to fall', '#b9ef8a', 17); }
    else if (what === 'rise') { u.hp = b; u.fall = 1; u.rise = now; snd('rise'); if (!silent) this.words(u, 'Gets back up', '#f3ead0', 17); }
    else if (what === 'raise') { snd('rise'); if (!silent) this.blast(u.x, u.z, .9, '#cfc7ea'); }
    else if (what === 'fall') { u.dead = true; u.hp = 0; u.fell = now; u.away = u.by && Math.cos(Math.atan2(u.x - u.by.x, u.z - u.by.z) - u.face) > 0 ? 1 : -1; snd('fall'); }
    else if (what === 'boom') { snd('boom'); this.shake = Math.max(this.shake, .22); if (!silent) this.blast(u.x, u.z, 1.9, '#ffb04a'); }
    else if (what === 'splash') { const [X, Z] = this.px(a, b, this.flip); if (!silent) this.blast(X, Z, 1.5, '#ffd08a'); }
    else if (what === 'zap') { const v = this.units[b]; if (!silent) this.bolt(u, v); }
    else if (what === 'shove' || what === 'hook' || what === 'swap' || what === 'rush') { // moved by somebody else: slides without turning around
      const [X, Z] = this.px(b, c, this.flip); if (what === 'hook' && u.by !== u && !silent) this.words(u, 'Dragged!', '#ffb0c0', 13);
      u.from = [u.x, u.z]; u.to = [X, Z]; u.m0 = now; u.m1 = now + (what === 'swap' ? 6 : 4); u.hop = what === 'swap' ? 1.3 : .22; if (what === 'rush') { u.m1 = now + 5; this.shake = Math.max(this.shake, .2); u.aim = Math.atan2(X - u.x, Z - u.z); } if (!silent) { snd('pass'); if (what === 'swap') this.blast(u.x, u.z, .8, '#c9a6ff'); }
    }
    else if (what === 'wave') { snd('boom'); this.shake = Math.max(this.shake, .16); if (!silent) this.wave(u); }
    else if (what === 'quake') { snd('boom'); this.shake = Math.max(this.shake, .42); if (!silent) { this.blast(u.x, u.z, 3.6, '#e8c48a'); this.sparks(u, '#8a6a4a', 14); } }
    else if (what === 'vortex') { snd('zap'); const [X, Z] = this.px(a, b, this.flip); if (!silent) this.hole(X, Z); }
    else if (what === 'mana') u.mana = b;
    else if (what === 'cast') { const v = this.units[b]; u.aim = Math.atan2(v.x - u.x, v.z - u.z); u.casting = now; snd('zap'); if (!silent) { this.words(u, u.spell.name, '#8fe9ff', 19); this.blast(u.x, u.z, 1, '#6fd3e8'); } }
    else if (what === 'rune') { u.shield = b; if (!silent) this.blast(u.x, u.z, .8, '#9ecbff'); }
    else if (what === 'call') { if (!silent) { this.blast(u.x, u.z, .8, '#ffd23c'); this.words(u, 'Faster!', '#ffe27a', 13); } }
    else if (what === 'drain') { if (!silent) this.beam(u, this.units[b], '#ff5a7a'); }
    else if (what === 'mend') { if (!silent && a !== b) this.beam(u, this.units[b]); snd('mend'); }
    else if (what === 'storm') { this.stormy = now; }
  }

  // Little effects. Each has a life and a function that shows how far along it is.
  add(obj, len, go) { this.scene.add(obj); this.fx.push({ obj, t0: this.t, len, go }); }
  glow(color, opacity = 1) { return new T.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }); }
  // A miniature that is hit rocks on the edge of its base
  knock(u, by, k) { const a = by && by !== u ? Math.atan2(u.x - by.x, u.z - by.z) - u.face : Math.PI; u.vx += Math.cos(a) * 2.6 * k; u.vz -= Math.sin(a) * 2.6 * k; }
  sparks(v, color, n) {
    const o = new T.Group(), g = new T.OctahedronGeometry(.07, 0), m = this.glow(color), dir = [];
    for (let i = 0; i < n; i++) { const a = Math.random() * 7, p = new T.Mesh(g, m); o.add(p); dir.push([Math.sin(a) * (.5 + Math.random() * .6), .3 + Math.random() * .9, Math.cos(a) * (.5 + Math.random() * .6)]); }
    o.position.set(v.x, v.tall * .5, v.z);
    this.add(o, 3.2, k => { const e = 1 - (1 - k) ** 2; o.children.forEach((p, i) => { p.position.set(dir[i][0] * e, dir[i][1] * e - k * k * .8, dir[i][2] * e); p.scale.setScalar(1.2 - k); p.rotation.x = k * 5; }); m.opacity = 1 - k * k; });
  }
  // The path of a blade through the air
  slash(u, v, crit) {
    const move = u.active[0]?.move; if (!move || ['bite', 'guard', 'thrust', 'stab', 'punch'].includes(move)) return;
    const flat = move === 'sweep', r = .95 * Math.min(1.5, u.rim / .5), m = new T.Mesh(new T.RingGeometry(r * .62, r, 18, 1, -.75, 1.9), this.glow(crit ? '#ffd23c' : '#fff', .75)); m.material.side = T.DoubleSide; m.material.depthTest = false; m.renderOrder = 5;
    const o = new T.Group(); o.add(m); o.position.set(u.x + Math.sin(u.aim) * .35, u.tall * (flat ? .45 : .5), u.z + Math.cos(u.aim) * .35); o.rotation.y = Math.atan2(v.x - u.x, v.z - u.z);
    if (flat) { m.rotation.set(-Math.PI / 2, 0, -Math.PI / 2 - .55); } else m.rotation.set(0, -Math.PI / 2, 0);
    this.add(o, 1.8, k => { m.material.opacity = .7 * (1 - k); m.scale.setScalar(1 + k * .12); });
  }
  shoot(u, v, kind, len) {
    const a = new T.Vector3(u.x + Math.sin(u.aim) * .5, u.tall * .62, u.z + Math.cos(u.aim) * .5), b = new T.Vector3(v.x, v.tall * .5, v.z);
    if (kind === 'zap') return this.bolt(u, v);
    if (kind === 'breath') return this.breath(u, v);
    const s = new Shape();
    if (kind === 'arrow') { s.at(0, 0, 0, s => { s.cyl(0, -.35, 0, .022, .7, '#8a5a34', { n: 5 }); s.cyl(0, .35, 0, .05, .14, '#dfe6ea', { r2: .001, n: 5 }); s.box(0, -.4, 0, .1, .16, .01, '#fff', { b: .002 }); }, { rx: Math.PI / 2 }); }
    else if (kind === 'knife') s.at(0, 0, 0, s => s.slab([[-.05, -.15], [.05, -.15], [.04, .1], [0, .24], [-.04, .1]], .02, '#e6edf2'), { rx: Math.PI / 2 });
    else if (kind === 'axe') s.at(0, 0, 0, s => { s.cyl(0, -.22, 0, .028, .46, '#8a5a34', { n: 6 }); s.slab([[0, .06], [.2, .0], [.22, .2], [.18, .3], [0, .2]], .04, '#dfe6ea'); }, { ry: Math.PI / 2 });
    else if (kind === 'fire') { s.ball(0, 0, 0, .16, '#ffd24a', { n: 8, k: 6, flat: 1 }); s.at(0, 0, -.05, s => s.cyl(0, 0, 0, .14, .5, '#ff6a1f', { r2: .01, n: 8, shade: 0 }), { rx: -Math.PI / 2 }); }
    else if (kind === 'hex') { s.ball(0, 0, 0, .11, '#d8ffb0', { n: 8, k: 6, flat: 1 }); s.at(0, 0, 0, s => s.cyl(0, 0, 0, .09, .42, '#7be03a', { r2: .01, n: 7, shade: 0 }), { rx: -Math.PI / 2 }); }
    else s.ball(0, 0, 0, kind === 'shell' ? .15 : kind === 'spark' ? .1 : .065, kind === 'spark' ? '#7dff9a' : kind === 'shell' ? '#26282c' : '#ffd98a', { n: 8, k: 6, flat: 1 });
    const m = new T.Mesh(s.build(), ['spark', 'ball', 'fire', 'hex'].includes(kind) ? new T.MeshBasicMaterial({ vertexColors: true }) : new T.MeshStandardMaterial({ vertexColors: true }));
    const far = a.distanceTo(b), arc = kind === 'arrow' ? far * .09 : kind === 'shell' ? far * .16 : .05;
    this.add(m, len, k => { m.position.lerpVectors(a, b, k); m.position.y += Math.sin(k * Math.PI) * arc; const dir = b.clone().sub(a).normalize(); dir.y += Math.cos(k * Math.PI) * arc / far * 3; m.lookAt(m.position.clone().add(dir)); if (kind === 'knife' || kind === 'axe') m.rotateX(k * 14); });
    if (kind === 'ball' || kind === 'shell') { const f = new T.Mesh(new T.SphereGeometry(kind === 'shell' ? .32 : .17, 8, 6), this.glow('#ffd070')); f.position.copy(a).add(b.clone().sub(a).normalize().multiplyScalar(.7)); this.add(f, 1.6, k => { f.scale.setScalar(1 + k); f.material.opacity = 1 - k; }); }
  }
  // A cone of fire
  breath(u, v) {
    const o = new T.Group(), g = new T.SphereGeometry(.2, 8, 6), a = new T.Vector3(u.x + Math.sin(u.aim) * .7, u.tall * .78, u.z + Math.cos(u.aim) * .7), b = new T.Vector3(v.x, .45, v.z), bits = [];
    for (let i = 0; i < 12; i++) { const p = new T.Mesh(g, this.glow(['#ffe27a', '#ff9a2e', '#ff5a1f'][i % 3], .9)); p.visible = false; o.add(p); bits.push([i / 12 * .55, (Math.random() - .5) * .9, (Math.random() - .5) * .5, (Math.random() - .5) * .9]); }
    this.add(o, 4, k => o.children.forEach((p, i) => { const [w, x, y, z] = bits[i], q = Math.min(1, Math.max(0, (k - w) / .45)); p.visible = q > 0 && q < 1; p.position.lerpVectors(a, b, q); p.position.x += x * q; p.position.y += y * q; p.position.z += z * q; p.scale.setScalar(.5 + q * 1.7); p.material.opacity = .9 * (1 - q * q); }));
  }
  bolt(u, v) {
    const pts = [], a = [u.x + Math.sin(u.aim) * .5, u.tall * .8, u.z + Math.cos(u.aim) * .5], b = [v.x, v.tall * .5, v.z]; let p = a;
    for (let i = 1; i <= 6; i++) { const t = i / 6, q = a.map((n, k) => n + (b[k] - n) * t + (i < 6 ? (Math.random() - .5) * .42 : 0)); pts.push(...p, ...q); p = q; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); const o = new T.Group();
    for (const [c, dy] of [['#eafcff', 0], ['#7fd8ff', .03], ['#7fd8ff', -.03]]) { const l = new T.LineSegments(g, new T.LineBasicMaterial({ color: c, transparent: true })); l.position.y = dy; o.add(l); }
    this.add(o, 2.4, k => { for (const l of o.children) l.material.opacity = 1 - k; });
  }
  beam(u, v, color = '#7dff9a') { const m = new T.Mesh(new T.SphereGeometry(.11, 8, 6), this.glow(color)), a = new T.Vector3(u.x, 1.1, u.z), b = new T.Vector3(v.x, .9, v.z); this.add(m, 4, k => { m.position.lerpVectors(a, b, ease(k)); m.position.y += Math.sin(k * Math.PI) * .5; m.material.opacity = 1 - k * .6; }); }
  // Water rolling over the whole table, away from whoever called it
  wave(u) {
    const L = W * this.gx + .6, D = H * this.gz, dir = u.mine ? -1 : 1, o = new T.Group(); for (const [r, y, z, c, k] of [[.85, -.35, 0, '#3f9fe0', .55], [.6, .1, .3, '#8fe0ff', .5], [.2, .62, .55, '#f2fdff', .9]]) { const m = new T.Mesh(new T.CylinderGeometry(r, r, L, 18, 1), this.glow(c, k)); m.rotation.z = Math.PI / 2; m.position.set(0, y, z * dir); o.add(m); m.userData.k = k; }
    this.add(o, 9, k => { o.position.z = u.z + (D * .95) * dir * ease(k); o.position.y = Math.sin(Math.min(1, k * 1.6) * Math.PI / 2) * .5 - (k > .75 ? (k - .75) * 4 : 0); for (const m of o.children) m.material.opacity = m.userData.k * (k < .8 ? 1 : (1 - k) * 5); });
  }
  // A black star that pulls everything in
  hole(x, z) {
    const o = new T.Group(), ball = new T.Mesh(new T.SphereGeometry(.42, 20, 14), new T.MeshBasicMaterial({ color: '#0b0412' })); o.add(ball); for (let i = 0; i < 3; i++) { const m = new T.Mesh(new T.RingGeometry(.93, 1, 40), this.glow(['#d9a6ff', '#9a5cf0', '#5fe0ff'][i])); m.material.side = T.DoubleSide; m.rotation.x = -Math.PI / 2 + (i - 1) * .3; o.add(m); }
    o.position.set(x, 1.5, z); this.add(o, 9, k => { ball.scale.setScalar(Math.sin(Math.min(1, k * 1.15) * Math.PI) * 1.2 + .01); o.children.slice(1).forEach((m, i) => { const q = (k * 2.4 + i / 3) % 1; m.scale.setScalar(.4 + (1 - q) * 2.6); m.material.opacity = q * (k > .8 ? (1 - k) * 5 : 1); }); });
  }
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
    if (this.look) { if (!this.view.held) this.view.turn += dt * .35; } else if (this.playing && !this.over_) this.step(dt * 8.5 * this.speed); else if (this.over_) this.t += dt * 10;
    this.pose(dt); this.gl.render(this.scene, this.camera); this.paint(dt);
  }
  pose(dt) {
    const t = this.t, quick = Math.max(1, this.speed), sd = Math.min(.05, dt * Math.min(2.5, quick));
    for (const u of this.units) {
      const o = u.obj, mini = u.mini, born = u.born > 0;
      if (born && t < u.born - 8) { o.visible = false; u.unborn = true; continue; } u.unborn = false;
      let x = u.x, y = 0, z = u.z, tip = 0, lean = 0, flap = .12;
      // Walking: a hop for every step, waddling from side to side on the base
      if (u.m1 > u.m0) {
        const k = (t - u.m0) / (u.m1 - u.m0), e = ease(k); u.x = x = u.from[0] + (u.to[0] - u.from[0]) * e; u.z = z = u.from[1] + (u.to[1] - u.from[1]) * e;
        if (k < 1) { const h = Math.sin(Math.max(0, k) * Math.PI); y = h * u.hop; lean = h * (u.steps % 2 ? .13 : -.13); tip = Math.cos(k * Math.PI) * .1 + (u.hop > 1 ? k * Math.PI * 2 : 0); flap = .75; }
        else if (!u.landed || u.landed !== u.m1) { u.landed = u.m1; u.vx += u.hop > 1 ? 2.2 : .5; }
      }
      let turn = u.aim - u.face; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); u.face += turn * Math.min(1, dt * 12 * quick);
      // The blow: s goes from 0 to -1 while winding up, snaps to 1 as it lands and comes back
      while (u.b < u.blows.length && t > u.blows[u.b].t + 1.6) u.b++;
      const s = u.dead ? 0 : swing(u.blows, u.b, t), blow = Math.max(0, s), wind = Math.max(0, -s), now = u.blows[u.b];
      if (now && s) { const v = this.units[now.v]; if (t > now.t - 3) u.aim = Math.atan2(v.x - u.x, v.z - u.z); }
      const body = strikePose(u.arms, u.active, s, u.b, t + u.n * 3, flap);
      u.top.rotation.set(body.pitch, body.twist, 0); u.top.position.y = body.crouch;
      if (s && !u.far && u.shot !== 'breath') { // leaps at its target and bounces back
        const reach = u.hits2 ? .3 : .46, go = blow * reach - wind * .16; x += Math.sin(u.face) * go; z += Math.cos(u.face) * go; tip += blow * .26 - wind * .16;
        if (now) { const k = (t - now.t + 1) / 2.6; if (k > 0 && k < 1) y += Math.sin(k * Math.PI) * .26 * body.hop; }
      } else if (s) { const kick = blow * body.kick; x -= Math.sin(u.face) * kick; z -= Math.cos(u.face) * kick; tip -= blow * body.kick * 1.1; }
      // Rocking, like a real miniature that was flicked
      if (!u.dead) { u.vx += (-u.rx * 260 - u.vx * 9) * sd; u.vz += (-u.rz * 260 - u.vz * 9) * sd; u.rx = Math.max(-.5, Math.min(.5, u.rx + u.vx * sd)); u.rz = Math.max(-.5, Math.min(.5, u.rz + u.vz * sd)); }
      tip += u.rx; lean += u.rz;
      if (u.sway !== undefined && t - u.sway < 4) { const k = Math.sin((t - u.sway) / 4 * Math.PI) * .34; x += Math.cos(u.face) * k; z -= Math.sin(u.face) * k; lean -= k * .7; }
      if (u.stun > t) lean += Math.sin(t * 1.6) * .1;
      if (t < 0 && !born) { const k = Math.max(0, Math.min(1, (t + 14 - u.drop) / 5)); y = (1 - k * k) * 5; o.visible = k > 0; if (k >= 1 && !u.down) { u.down = true; u.vx += 1.4; u.vz += (u.n % 2 ? 1 : -1) * .8; } } else o.visible = true;
      if (born && t < u.born) { const k = ease((t - u.born + 8) / 8); y = (k - 1) * 1.5; lean += Math.sin(t * 4) * .06; }
      if (u.cheer !== undefined && !u.dead) { const k = (t - u.cheer) * .42 + u.n; y = Math.abs(Math.sin(k)) * .34; lean += Math.sin(k) * .12; for (const a of u.active) a.mesh.rotation.x = -.5 - Math.abs(Math.sin(k)) * .5; }
      if (u.dead) { const k = Math.min(1, Math.max(0, (t - u.fell) / 4)); u.fall = k < .75 ? (k / .75) ** 2 : 1 - Math.sin((k - .75) * 4 * Math.PI) * .07; } else if (u.rise !== undefined) u.fall = 1 - ease((t - u.rise - 2) / 7);
      const over = u.fall * Math.PI / 2 * (u.away || 1); tip = u.fall ? over + tip * (1 - u.fall) : tip; if (u.fall) lean *= 1 - u.fall;
      // It turns over the edge of its base, not over its middle
      const edge = u.fall ? 0 : (Math.abs(Math.sin(Math.min(1, Math.abs(tip)) * Math.sign(tip))) * (Math.abs(tip) < 1.2 ? 1 : 0) + Math.abs(Math.sin(lean))) * u.rim * .8;
      o.position.set(x, y + edge, z); o.rotation.set(0, u.face, 0, 'YXZ');
      mini.rotation.set(tip, 0, lean, 'YXZ'); mini.position.y = u.fall * .42;
      u.flash = Math.max(0, u.flash - dt * 7);
      const e = u.mat.emissive, hot = u.burn && t - u.burn < 6 ? .22 : 0, sick = u.poison && t - u.poison < 6 ? .14 : 0;
      e.setRGB(u.flash * .38 + hot, u.flash * .34 + hot * .35 + sick, u.flash * .3);
      u.ring.visible = o.position.y < .5 && !u.fall && y >= 0;
      // Fallen miniatures lie there a moment, then come off the table
      if (u.dead) { u.mat.color.setScalar(1 - Math.min(1, u.fall) * .5); o.scale.setScalar(Math.max(.001, 1 - ease((t - u.fell - 14) / 7))); }
    }
    this.fx = this.fx.filter(f => { const k = (t - f.t0) / f.len; if (k >= 1) { this.scene.remove(f.obj); f.obj.traverse?.(m => { m.geometry?.dispose(); m.material?.dispose?.(); }); return false; } f.go(Math.max(0, k)); return true; });
    this.shake = Math.max(0, this.shake - dt * .6);
    const j = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : this.shake;
    // Drift closer to wherever the fighting is
    const on = this.units.filter(u => !u.dead && !u.unborn); let [x0, x1, z0, z1] = [9, -9, 9, -9];
    for (const u of on) { x0 = Math.min(x0, u.x); x1 = Math.max(x1, u.x); z0 = Math.min(z0, u.z); z1 = Math.max(z1, u.z); }
    const L = W * this.gx + 1, D = H * this.gz + 1, want = !on.length ? 1 : Math.max(.52, Math.min(1, Math.max((x1 - x0 + 3.4) / L, (z1 - z0 + 3.4) / D))), ease1 = Math.min(1, dt * 2.6);
    const c = this.focus ||= { x: 0, z: 0, k: 1 }; c.k += (want - c.k) * ease1; const free = (1 - c.k) * 1.6;
    c.x += ((on.length ? Math.max(-L * free / 2, Math.min(L * free / 2, (x0 + x1) / 2)) : 0) - c.x) * ease1; c.z += ((on.length ? Math.max(-D * free / 2, Math.min(D * free / 2, (z0 + z1) / 2)) : 0) - c.z) * ease1;
    this.camera.position.copy(this.eye).multiplyScalar(c.k).add(new T.Vector3(c.x + (Math.random() - .5) * j, (Math.random() - .5) * j, c.z)); const aim = new T.Vector3(c.x, (this.wide ? .1 : -.4) + (1 - c.k), c.z);
    this.near += ((this.look ? 1 : 0) - this.near) * Math.min(1, dt * 7); if (!this.look && this.near < .01) this.near = 0;
    if (this.near) {
      const u = this.seen, v = this.view, f = Math.tan(this.camera.fov * Math.PI / 360), at = new T.Vector3(u.obj.position.x, u.obj.position.y + u.tall * .36, u.obj.position.z), d = Math.max(u.tall * .92 / f, u.rim * 1.95 / f / this.camera.aspect) / v.zoom + u.rim;
      const eye = new T.Vector3(Math.sin(v.turn) * Math.cos(v.tip), Math.sin(v.tip), Math.cos(v.turn) * Math.cos(v.tip)); if (eye.y * d + at.y < .3) eye.y = (.3 - at.y) / d;
      // Nobody stands in the way
      if (this.look) for (const w of this.units) if (w !== u && !w.dead) { const x = w.obj.position.x - at.x, z = w.obj.position.z - at.z, l = Math.hypot(eye.x, eye.z) || 1, side = Math.abs(x * eye.z - z * eye.x) / l; if (side < u.rim + w.rim + .15) w.obj.visible = false; }
      const k = ease(this.near); this.camera.position.lerp(eye.multiplyScalar(d).add(at), k); aim.lerp(at, k);
    }
    this.camera.lookAt(aim);
  }
  spot(u, y) { const v = new T.Vector3(u.obj.position.x, y + u.obj.position.y, u.obj.position.z).project(this.camera); return [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.h]; }
  // Health bars and numbers
  paint(dt) {
    const g = this.g; g.clearRect(0, 0, this.w, this.h); if (this.near > .15) return;
    const bw = Math.max(34, Math.min(64, this.w / 19));
    if (this.t > -4) for (const u of this.units) {
      if (u.dead || u.unborn) continue;
      u.show = u.show === undefined ? u.hp : u.show + (u.hp - u.show) * Math.min(1, dt * 7);
      const [x, y] = this.spot(u, u.tall + .18), all = Math.max(u.max, u.hp + u.shield), L = Math.round(x - bw / 2), T_ = Math.round(y - 5);
      g.fillStyle = 'rgba(12,14,16,.82)'; g.beginPath(); g.roundRect(L - 2, T_ - 2, bw + 4, 11, 3); g.fill();
      g.fillStyle = '#fff'; g.fillRect(L, T_, bw * Math.max(0, u.show) / all, 7);
      g.fillStyle = SIDE[u.mine ? 0 : 1]; g.fillRect(L, T_, bw * Math.max(0, u.hp) / all, 7);
      if (u.spell) { g.fillStyle = 'rgba(12,14,16,.82)'; g.fillRect(L - 2, T_ + 8, bw + 4, 5); g.fillStyle = '#4fd0ee'; g.fillRect(L, T_ + 8, bw * Math.min(1, u.mana / u.spell.cost), 3); }
      if (u.shield > 0) { g.fillStyle = '#9ecbff'; g.fillRect(L + bw * u.hp / all, T_, bw * u.shield / all, 7); }
    }
    this.say = (this.say || []).filter(s => (s.t += dt * Math.max(1, this.speed * .8)) < 1);
    g.textAlign = 'center'; g.lineJoin = 'round';
    for (const s of this.say) { const [x, y] = this.spot(s.u, s.u.tall), k = s.t; g.globalAlpha = k > .6 ? (1 - k) / .4 : 1; g.font = `800 ${Math.round(s.size * 1.1)}px "Barlow Condensed", sans-serif`; g.lineWidth = 4; g.strokeStyle = 'rgba(14,12,10,.85)'; const X = x + s.dx, Y = y - 12 - k * 34; g.strokeText(s.text, X, Y); g.fillStyle = s.color; g.fillText(s.text, X, Y); }
    g.globalAlpha = 1;
  }
}
