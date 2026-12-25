// Draws the island from map.js: ground, water, volcano, trees, ferns and grass.
import { Mesh, InstancedMesh, MeshStandardMaterial, ShaderMaterial, PlaneGeometry, CanvasTexture, RepeatWrapping, SRGBColorSpace, Color, Object3D, Vector3, Vector4, Float32BufferAttribute, IcosahedronGeometry, Quaternion } from '../../violet/wildhearth/lib/three.js';
import { Shape, blend, rgb } from './shape.js';
import { height, shore, biome, smooth, random, VOLCANO } from './map.js';

const SOIL = { meadow: '#8cc04a', jungle: '#5fa63c', swamp: '#6d8a45', desert: '#e0ad62', ash: '#6d625f', sand: '#f0d796', mud: '#6b6a45', rock: '#574b4a', lava: '#ff5a14' };
export const focus = new Vector4(0, 0, 1, 0); // where the player is on the screen, so trees in front turn see-through
export const clock = { value: 0 };

function groundColor(x, z, h) {
  let c = rgb(SOIL.meadow).map(() => 0);
  // Soften the borders by looking around a little.
  for (const [a, b] of [[0, 0], [3, 1], [-2, 3], [-1, -3], [2, -2]]) { const s = rgb(SOIL[biome(x + a, z + b)]); c = c.map((v, i) => v + s[i] / 5); }
  const wet = Math.hypot(x + 66, z - 34) < 38;
  c = blend(c, wet ? SOIL.mud : SOIL.sand, 1 - smooth(.35, .8, h));
  if (h < -.1) c = blend(c, '#3f8d8a', smooth(.1, 2.4, -h));
  const v = Math.hypot(x - VOLCANO.x, z - VOLCANO.z);
  if (v < VOLCANO.r) { c = blend(c, SOIL.rock, smooth(2, 8, h)); if (v < 6) c = blend(SOIL.lava, c, smooth(3.4, 5.4, v)); const a = Math.atan2(z - VOLCANO.z, x - VOLCANO.x) + Math.sin(v * .7) * .12; for (const s of [-.9, 1.5, 3.4]) { const d = Math.abs(Math.atan2(Math.sin(a - s), Math.cos(a - s))) * v; c = blend(SOIL.lava, c, Math.max(smooth(.5, 1.1, d), smooth(15, 20, v))); } }
  const n = Math.sin(x * .9 + Math.sin(z * .7)) * Math.sin(z * 1.1 + 2) * .06; return c.map(q => q * (1 + n));
}

function speckles() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), rnd = random(3); g.fillStyle = '#ececec'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) { const l = 205 + rnd() * 50; g.fillStyle = `rgba(${l},${l},${l},.55)`; const x = rnd() * 256, y = rnd() * 256, r = 1 + rnd() * 5; for (const a of [0, 256, -256]) for (const b of [0, 256, -256]) { g.beginPath(); g.ellipse(x + a, y + b, r, r * .5, rnd() * 3, 0, 7); g.fill(); } }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(38, 38); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}

// Scenery sways, and anything between the camera and the player fades out.
function scenery(sway, fade = true) {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: .9 });
  m.onBeforeCompile = s => {
    s.uniforms.uFocus = { value: focus }; s.uniforms.uTime = clock;
    s.vertexShader = 'uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        float bendy = ${sway.toFixed(3)} * max(0., position.y) * position.y; float when = uTime * 1.6 + instanceMatrix[3].x * .4 + instanceMatrix[3].z * .3;
        transformed.x += sin(when) * bendy; transformed.z += cos(when * .8) * bendy;
      #endif`);
    if (fade) s.fragmentShader = 'uniform vec4 uFocus;\n' + s.fragmentShader.replace('void main() {', `void main() {
      float depth = 1. / gl_FragCoord.w;
      if (depth < uFocus.w) { float far = distance(gl_FragCoord.xy, uFocus.xy) / uFocus.z; vec2 q = mod(floor(gl_FragCoord.xy), 4.); float grain = fract(q.x * .5 + q.y * .75 + mod(q.x * q.y, 4.) * .3125) * .9 + .05; if (smoothstep(.45, 1.1, far) < grain) discard; }`);
  };
  return m;
}

// ---------- What things are made of ----------
const leafy = (S, x, y, z, r, dark, light, flat = .72) => S.ball(x, y, z, r, r * flat, r, (a, b) => blend(dark, light, b * .5 + .5), 0, [0, x * 3, 0], 6);
function frond(S, from, turn, len, droop, dark, light, wide = .3, lift = .5) {
  const pts = []; for (let i = 0; i <= 4; i++) { const f = i / 4, d = len * f; pts.push([from[0] + Math.sin(turn) * d, from[1] + lift * len * Math.sin(f * 1.7) * .8 - droop * f * f, from[2] + Math.cos(turn) * d, Math.max(.01, wide * Math.sin(Math.min(1, f * 1.15 + .16) * Math.PI) * len * .4), .012]); }
  S.tube(pts, { steps: 1, sides: 4, color: (t, up, side) => blend(dark, light, t / 4 * .6 + (Math.abs(side) > .5 ? .35 : 0)) });
}
const MAKE = {
  palm(S) { S.tube([[0, -.3, 0, .3, .3], [.08, 1.4, 0, .2, .2], [.3, 3, 0, .17, .17], [.62, 4.7, .1, .15, .15]], { steps: 4, sides: 6, color: t => blend('#8a6238', '#c39a62', Math.floor(t * 4) % 2 * .55) }); for (let i = 0; i < 9; i++) frond(S, [.62, 4.7, .1], i * .7 + .2, 2.1 + (i % 3) * .25, 1.7 + (i % 2) * .5, '#2f8a3c', '#9bd24a', .34); for (const a of [0, 2, 4]) S.ball(.62 + Math.sin(a) * .22, 4.55, .1 + Math.cos(a) * .22, .16, .17, .16, '#7a4a24', 0, [0, 0, 0], 6); },
  pine(S) { S.tube([[0, -.3, 0, .32, .32], [0, 2, 0, .22, .22], [0, 5, 0, .08, .08]], { steps: 2, sides: 7, color: () => '#6e4a30' }); for (let i = 0; i < 5; i++) { const y = 1.3 + i * .95, r = 1.75 - i * .3; S.cone([0, y, 0], [0, y + 1.9, 0], r, blend('#1f6245', '#2f8a55', i / 5), 0, 9, '#7cc46a'); } },
  jungle(S) { S.tube([[0, -.3, 0, .62, .62], [.05, .7, 0, .38, .38], [.1, 2.4, .05, .3, .3], [0, 4, 0, .2, .2]], { steps: 3, sides: 8, color: () => '#7a5637' }); for (const [x, y, z, r] of [[0, 4.5, 0, 1.7], [1.25, 3.8, .5, 1.15], [-1.2, 3.9, .4, 1.2], [.2, 3.8, -1.3, 1.15], [.1, 5.5, .1, 1.05], [-.1, 3.6, 1.3, 1]]) leafy(S, x, y, z, r, '#1f7a3a', '#82cf4c'); S.tube([[.9, 3.6, .9, .04, .04], [.95, 2.6, .95, .03, .03], [.9, 1.9, .9, .05, .05]], { steps: 2, sides: 4, color: () => '#3c8a3a' }); },
  dead(S) { S.tube([[0, -.3, 0, .34, .34], [.1, 1.3, 0, .22, .22], [-.1, 2.7, .1, .13, .13], [.2, 3.9, .1, .03, .03]], { steps: 3, sides: 7, color: t => blend('#4d4038', '#8d7c6c', t / 3) }); for (const [y, a, l] of [[1.5, .4, 1.3], [2.1, 2.6, 1.2], [2.6, 4.6, .9]]) S.tube([[0, y, 0, .11, .11], [Math.sin(a) * l * .6, y + .3 * l, Math.cos(a) * l * .6, .07, .07], [Math.sin(a) * l, y + .9 * l, Math.cos(a) * l, .015, .015]], { steps: 2, sides: 5, color: () => '#7d6d5e' }); },
  cactus(S) { const c = (t, u, s) => blend('#2f7d46', '#7cc25a', Math.abs(Math.sin(Math.atan2(u, s) * 4))); S.tube([[0, -.2, 0, .34, .34], [0, 1.2, 0, .38, .38], [0, 2.4, 0, .33, .33], [0, 2.75, 0, .1, .1]], { steps: 3, sides: 16, color: c }); for (const [s, y] of [[1, .9], [-1, 1.3]]) S.tube([[s * .25, y, 0, .2, .2], [s * .8, y + .05, 0, .21, .21], [s * .92, y + .6, 0, .2, .2], [s * .92, y + 1.05, 0, .06, .06]], { steps: 3, sides: 12, color: c }); S.ball(0, 2.8, 0, .17, .12, .17, '#ff6fa3', 0, [0, 0, 0], 5); },
};
function stone(seed, sx, sy, sz, color, detail = 2, bands) {
  const g = new IcosahedronGeometry(1, detail), p = g.attributes.position, c = [], v = new Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + .16 * Math.sin(v.x * 4 + seed) * Math.sin(v.y * 5 + seed * 2) + .1 * Math.sin(v.z * 7 + seed); if (bands) { const r = Math.min(1, Math.hypot(v.x, v.z) * 1.7) / (Math.hypot(v.x, v.z) || 1); v.x *= r; v.z *= r; } p.setXYZ(i, v.x * k * sx, v.y * (bands ? 1 : k) * sy, v.z * k * sz); }
  for (let i = 0; i < p.count; i += 3) { const y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3 / sy, q = bands ? blend(bands[Math.abs(Math.floor(y * 5 + 9)) % bands.length], color, .25) : blend(color, '#ffffff', Math.max(0, y) * .18); for (let k = 0; k < 3; k++) c.push(...q); }
  g.setAttribute('color', new Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
}
function tuft() { const S = new Shape(); for (let i = 0; i < 6; i++) { const a = i * 1.05, r = .05 + (i % 2) * .05, h = .3 + (i % 3) * .1; S.cone([Math.sin(a) * r, 0, Math.cos(a) * r], [Math.sin(a) * (r + .14), h, Math.cos(a) * (r + .14)], .035, '#9a9a9a', 0, 3, '#ffffff'); } return S.done(); }
function bloom() { const S = new Shape(); S.cone([0, 0, 0], [0, .3, 0], .02, '#4f9a3a', 0, 3); for (let i = 0; i < 5; i++) S.ball(Math.sin(i * 1.257) * .08, .31, Math.cos(i * 1.257) * .08, .06, .025, .06, '#ffffff', 0, [0, 0, 0], 4); S.ball(0, .33, 0, .045, .03, .045, '#ffc93c', 0, [0, 0, 0], 4); return S.done(); }
function fern() { const S = new Shape(); for (let i = 0; i < 13; i++) { const a = i * 2.4, r = Math.sqrt(i / 13) * .62; frond(S, [Math.sin(a) * r, 0, Math.cos(a) * r], a + .4, .62, .16, '#1f6e3a', '#74c84a', .5, 1.15); } for (let i = 0; i < 7; i++) { const a = i * .9; frond(S, [0, .1, 0], a, .85, .1, '#2a7d3e', '#8fd854', .42, 1.2); } return S.done(); }

// Many copies of one shape. Only the ones near the camera are sent to the screen, which keeps tablets quick.
class Crowd {
  constructor(shape, material, count) { const m = this.m = new InstancedMesh(shape, material, count); m.frustumCulled = false; this.all = new Float32Array(count * 16); this.tints = null; this.n = count; this.dirty = true; }
  put(i, matrix) { matrix.toArray(this.all, i * 16); this.dirty = true; }
  tint(i, color) { (this.tints ||= new Float32Array(this.n * 3)).set([color.r, color.g, color.b], i * 3); }
  show(x, z, wide, back, front) {
    const out = this.m.instanceMatrix.array, a = this.all; let n = 0;
    if (this.tints && !this.m.instanceColor) this.m.setColorAt(0, new Color());
    for (let i = 0; i < this.n; i++) {
      const o = i * 16, dx = a[o + 12] - x, dz = a[o + 14] - z; if (Math.abs(dx) > wide || dz < -back || dz > front) continue;
      for (let k = 0; k < 16; k++) out[n * 16 + k] = a[o + k];
      if (this.tints) for (let k = 0; k < 3; k++) this.m.instanceColor.array[n * 3 + k] = this.tints[i * 3 + k];
      n++;
    }
    this.m.count = n; this.m.visible = n > 0; this.m.instanceMatrix.needsUpdate = true; if (this.tints) this.m.instanceColor.needsUpdate = true; this.dirty = false;
  }
}

export class Scenery {
  constructor(scene, map) {
    this.map = map; this.scene = scene;
    // Ground
    const N = 200, W = 290, g = new PlaneGeometry(W, W, N, N); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position, c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), h = height(x, z); p.setY(i, h); c.set(groundColor(x, z, h), i * 3); }
    g.setAttribute('color', new Float32BufferAttribute(c, 3)); g.computeVertexNormals();
    const soil = new MeshStandardMaterial({ vertexColors: true, roughness: 1, map: speckles() });
    soil.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vec3(1., .22, .03) * smoothstep(.42, .85, vColor.r - vColor.g * 1.7) * 1.1;'); };
    const ground = new Mesh(g, soil); ground.receiveShadow = true; scene.add(ground);

    // Water, with foam where it is shallow
    const w = new PlaneGeometry(620, 620, 180, 180); w.rotateX(-Math.PI / 2); const q = w.attributes.position, deep = new Float32Array(q.count);
    // Squeeze the points toward the middle, where the island is.
    for (let i = 0; i < q.count; i++) { const f = v => { const a = Math.abs(v) / 310; return Math.sign(v) * (a < .8 ? a / .8 * 140 : 140 + (a - .8) / .2 * 420); }, x = f(q.getX(i)), z = f(q.getZ(i)); q.setX(i, x); q.setZ(i, z); deep[i] = Math.abs(x) < 145 && Math.abs(z) < 145 ? -height(x, z) : 3.2; }
    w.setAttribute('deep', new Float32BufferAttribute(deep, 1));
    this.sea = new Mesh(w, new ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { uTime: clock, uFog: { value: new Color('#bfe6ee') }, uRange: { value: 200 } },
      vertexShader: 'attribute float deep; varying float d; varying vec3 at; varying float far; void main() { d = deep; at = position; vec4 v = modelViewMatrix * vec4(position, 1.); far = -v.z; gl_Position = projectionMatrix * v; }',
      fragmentShader: `uniform float uTime, uRange; uniform vec3 uFog; varying float d; varying vec3 at; varying float far;
        void main() {
          float w = sin(at.x * .9 + uTime * 1.1 + sin(at.z * .7 + uTime * .6) * 1.6) * sin(at.z * 1.1 - uTime * .8 + sin(at.x * .5) * 1.4);
          float edge = d + w * .07 + sin(uTime * 1.2 + at.x * .12 + at.z * .1) * .06;
          vec3 c = mix(vec3(.10, .52, .56), vec3(.015, .17, .34), smoothstep(.2, 3., d));
          c += smoothstep(.72, .95, w) * .1 * vec3(.7, 1., 1.);
          float foam = smoothstep(.2, .1, edge) + smoothstep(.05, .0, abs(edge - .42 - w * .05)) * .4;
          c = mix(c, vec3(.9, .98, .96), clamp(foam, 0., 1.));
          gl_FragColor = vec4(mix(c, uFog, smoothstep(uRange * .7, uRange * 1.3, far)), clamp(smoothstep(-.02, .06, edge) * (.55 + d * .28 + foam), 0., .96));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` }));
    this.sea.renderOrder = 1; scene.add(this.sea);

    // Trees and rocks
    this.crowds = []; const o = this.o = new Object3D(); o.rotation.order = 'YXZ';
    const solid = scenery(.0012), still = scenery(0), shapes = {};
    for (const k of Object.keys(MAKE)) { const S = new Shape(); MAKE[k](S); shapes[k] = S.done(); }
    shapes.rock = stone(1, 1.05, .85, .95, '#8d8a86', 1); shapes.mesa = stone(3, 3.6, 5, 3.3, '#c9713c', 3, ['#b8562e', '#e09a5a', '#cf7a40', '#a84a2a']);
    for (const [k, shape] of Object.entries(shapes)) {
      const list = map.things.filter(t => t.kind === k), c = new Crowd(shape, k === 'rock' || k === 'mesa' ? still : solid, list.length);
      c.m.castShadow = c.m.receiveShadow = true; list.forEach((t, i) => { t.at = i; t.crowd = c; t.tilt = 0; t.y = height(t.x, t.z); }); scene.add(c.m); this.crowds.push(c);
    }
    this.falling = new Set(); map.things.forEach(t => this.place(t));

    // Ferns to hide in
    const ferns = new Crowd(fern(), scenery(.05, false), map.bushes.length); ferns.m.castShadow = ferns.m.receiveShadow = true; this.crowds.push(ferns);
    map.bushes.forEach((b, i) => { o.position.set(b.x, height(b.x, b.z) - .05, b.z); o.rotation.set(0, b.turn, 0); o.scale.setScalar(b.r * 1.05); o.updateMatrix(); ferns.put(i, o.matrix); }); scene.add(ferns.m);

    // Grass, flowers and pebbles
    const rnd = random(21), tint = new Color(), scatter = (shape, count, mat, ok, color, size) => {
      const m = new Crowd(shape, mat, count); let n = 0;
      for (let i = 0; i < count * 12 && n < count; i++) { const x = (rnd() * 2 - 1) * 122, z = (rnd() * 2 - 1) * 122, h = height(x, z); if (h < .42 || shore(x, z) < 5 || map.onVolcano(x, z, 0) || !ok(biome(x, z), h, x, z)) continue; o.position.set(x, h - .02, z); o.rotation.set(0, rnd() * 6, 0); o.scale.setScalar(size * (.7 + rnd() * .8)); o.updateMatrix(); m.put(n, o.matrix); m.tint(n, tint.setRGB(...color(x, z, h, rnd))); n++; }
      m.n = n; m.m.receiveShadow = true; scene.add(m.m); m.tiny = true; this.crowds.push(m); return m;
    };
    const green = { meadow: 1, jungle: 1, swamp: .8, desert: .07, ash: .04 };
    scatter(tuft(), 7000, scenery(.25, false), (b, h) => h > .6 && rnd() < green[b], (x, z, h) => blend(groundColor(x, z, h), '#c8e86a', .22), 1);
    scatter(bloom(), 700, scenery(.1, false), (b, h, x, z) => b === 'meadow' && Math.sin(x * .3) * Math.sin(z * .27) > .1, () => rgb(['#ff7eb6', '#ffffff', '#ffd23e', '#b78bff', '#ff8a4a'][Math.floor(rnd() * 5)]), 1);
    scatter(stone(5, .16, .1, .13, '#d8d2c8', 0), 900, scenery(0, false), () => true, (x, z, h) => blend(groundColor(x, z, h), '#ffffff', .25), 1);
  }

  place(t) {
    const o = this.o, k = t.tilt; o.position.set(t.x, t.y - (t.kind === 'mesa' ? .4 : t.kind === 'rock' ? -.15 : 0) - Math.max(0, k - 1) * 3 * t.s, t.z); o.scale.setScalar(t.s * (t.grown ?? 1));
    // Tip away from whoever knocked it over.
    o.quaternion.setFromAxisAngle(AXIS.set(Math.cos(t.fall), 0, -Math.sin(t.fall)), Math.min(1, k) * 1.5); o.quaternion.multiply(TURN.setFromAxisAngle(UP, t.turn)); o.updateMatrix();
    t.crowd.put(t.at, o.matrix);
  }
  reset() { this.lx = 1e9; this.falling.clear(); for (const t of this.map.things) { t.tilt = 0; t.grown = 1; this.place(t); } }
  topple(t) { t.speed = .5; this.falling.add(t); }
  // x, z: the middle of the view. zoom: how far away the camera is. aspect: how wide the screen is.
  look(x, z, zoom, aspect, menu) {
    const far = Math.hypot(x - (this.lx ?? 1e9), z - (this.lz ?? 1e9)) > zoom * .05 || Math.abs(zoom - this.lzoom) > zoom * .04;
    if (far) { this.lx = x; this.lz = z; this.lzoom = zoom; }
    const wide = menu ? 90 : zoom * .3 * Math.max(1, aspect) + 9, back = menu ? 130 : zoom * .52 + 7, front = zoom * .36 + 11;
    for (const c of this.crowds) if (c.tiny && zoom > 120) c.m.visible = false; else if (far || c.dirty) c.show(x, z, wide, c.tiny && menu ? 45 : back, front);
  }
  update(dt) {
    for (const t of this.falling) {
      if (t.down) { t.speed += dt * (t.tilt < 1 ? 7 : .2); if (t.tilt >= 1 && t.speed > .5) t.speed = .25; t.tilt += t.speed * dt; if (t.tilt > 2.2) { t.tilt = 2.2; t.grown = 0; } }
      else { t.tilt = 0; t.grown = Math.min(1, Math.max(.05, t.grown ?? 0) + dt * .7); if (t.grown >= 1) this.falling.delete(t); }
      this.place(t);
    }
  }
}
const AXIS = new Vector3(), UP = new Vector3(0, 1, 0), TURN = new Quaternion();
