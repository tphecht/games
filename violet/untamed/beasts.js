// The bodies of all animals: loads the models that studio/animals.py makes, grows fur on them, and moves them.
import * as T from './lib/three.js';
import { U, weave, swap } from './air.js';
import { COATS } from './coats.js';

const V = T.Vector3, Q = T.Quaternion, { sin, cos, PI, abs, min, max, hypot, atan2, acos, exp } = Math, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), mix = (a, b, t) => a + (b - a) * t, X = new V(1, 0, 0), Y = new V(0, 1, 0), Z = new V(0, 0, 1);

// ---------- Models ----------
const models = {};
export async function loadBeasts(names, step = () => {}) { await Promise.all(names.map(async n => { if (!models[n]) models[n] = read(await (await fetch(new URL(`models/${n}.bin`, import.meta.url))).arrayBuffer()); step(); })); }
function read(buf) {
  const len = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, len))), at = 4 + len;
  head.shapes = head.shapes.map(s => {
    const n = s.n, raw = new Uint16Array(buf, at + s.position, n * 4), pos = new Float32Array(n * 3), along = new Float32Array(n); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) pos[i * 3 + k] = head.lo[k] + raw[i * 4 + k] / 65535 * head.span; along[i] = raw[i * 4 + 3] / 65535 * 8 - 4; }
    const A = (T_, off, k, norm) => new T.BufferAttribute(new T_(buf, at + off, n * k), k, norm);
    return { index: new T.BufferAttribute(new Uint16Array(buf, at + s.index, s.tri * 3), 1), position: new T.BufferAttribute(pos, 3), along: new T.BufferAttribute(along, 1), nor: A(Int8Array, s.normal, 4, true), flow: A(Int8Array, s.flow, 4, true), skinIndex: A(Uint8Array, s.bones, 4, false), skinWeight: A(Uint8Array, s.pull, 4, true), masks: A(Uint8Array, s.masks, 4, true), part: A(Uint8Array, s.part, 4, false) };
  });
  head.id = Object.fromEntries(head.joints.map((j, i) => [j, i])); return head;
}
const shapeOf = (m, lod, shells) => { const g = new T.InstancedBufferGeometry(), s = m.shapes[lod]; g.setIndex(s.index); for (const k of ['position', 'along', 'flow', 'skinIndex', 'skinWeight', 'masks', 'part']) g.setAttribute(k, s[k]); g.setAttribute('normal', s.nor); g.instanceCount = shells; g.boundingSphere = new T.Sphere(new V(0, m.info.high * .7, -.2), m.info.high * 2.6); return g; };

// ---------- Fur ----------
let hairs = null;
function hairMap() { // one hair in each small cell, each with its own length
  if (hairs) return hairs; const n = 256, d = new Uint8Array(n * n * 4); let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let cy = 0; cy < n / 4; cy++) for (let cx = 0; cx < n / 4; cx++) { const x = cx * 4 + rnd() * 4, y = cy * 4 + rnd() * 4, h = .35 + .65 * rnd() ** .7, tint = rnd(); for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const px = Math.floor(x + i + n) % n, py = Math.floor(y + j + n) % n, k = (py * n + px) * 4, r = hypot(Math.floor(x + i) + .5 - x, Math.floor(y + j) + .5 - y), v = h * clamp(1.25 - r * .62) * 255; if (v > d[k]) { d[k] = v; d[k + 1] = tint * 255; } } }
  for (let i = 0; i < n * n; i++) d[i * 4 + 3] = 255; hairs = new T.DataTexture(d, n, n, T.RGBAFormat); hairs.wrapS = hairs.wrapT = T.RepeatWrapping; hairs.magFilter = T.LinearFilter; hairs.minFilter = T.LinearMipmapLinearFilter; hairs.generateMipmaps = true; hairs.anisotropy = 4; hairs.needsUpdate = true; return hairs;
}
const COLOR = `
float n1(vec2 p) { return texture2D(noiseT, p).r; }
vec3 coat(vec3 p, float s, vec4 k, float part, float h, float tint) {
  vec3 q = p / size; float side = abs(q.x), a = n1(q.zy * vec2(.9, 1.3) + 3.1), b = texture2D(noiseT, q.zy * 2.3 + q.x).g, fine = texture2D(noiseT, vec2(q.z * 1.7, q.y * 1.7 + q.x * 2.)).b;
  float dark = smoothstep(.18, .85, k.y + (a - .5) * .55 + (b - .5) * .35), light = smoothstep(.15, .8, k.x + (a - .5) * .25);
  vec3 c = mix(cB, cD, dark * (pat > 2.5 && pat < 3.5 ? .85 : pat > .5 ? .75 : .92)); c = mix(c, cB * 1.1, (1. - dark) * (b - .4) * .5); c = mix(c, cL, light); float ink = 0.;
  if (pat < .5) { c = mix(c, cM, (1. - light) * smoothstep(.45, .8, a) * .4 * amt); c = mix(c, cM, k.w * (1. - light) * .25 * amt); c *= .86 + .3 * tint; }
  else if (pat < 1.5) { float w = (b - .5) * .10 + (a - .5) * .08; if (k.z > .5) { float m = abs(sin((side + w * .12) * 88. )); ink = smoothstep(.55, .95, m) * step(.03, q.y - eye.y / size + .03) * .9; ink = max(ink, smoothstep(.6, .95, sin((q.y - eye.y / size) * 95. + side * 60.)) * smoothstep(.045, .075, side)); } else { float t = s + w; ink = smoothstep(.15, .7, sin(t * stripe) + (b - .5) * 1.1 - light * .9); ink = max(ink, smoothstep(.024, .012, side) * step(.5, k.y)); } c = mix(c, cM, ink * amt * (1. - light * .6)); c *= .88 + .26 * tint; }
  else if (pat < 2.5) { vec2 g = vec2(q.z, q.y + side * .95) * (k.z > .5 || k.w > .3 ? 22. : 9.5), id = floor(g); float d = 9., c2 = 0.; for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) { vec2 o = id + vec2(i, j); vec4 r = texture2D(noiseT, (o + .5) / 256. * 7.); vec2 e = g - o - .5 - (r.xw - .5) * .55; float l = length(e * vec2(1., .9)) + (b - .5) * .28; if (l < d) { d = l; c2 = atan(e.y, e.x) + r.w * 6.; } }
    float ring = smoothstep(.46, .38, d) * smoothstep(.17, .25, d) * smoothstep(-.75, -.45, sin(c2 * 2.)); float dot_ = smoothstep(.30, .22, d); ink = k.z > .5 || k.w > .3 || light > .6 ? dot_ * .85 : ring; c = mix(c, cD * .9, (1. - light) * smoothstep(.22, .12, d) * .45 * (k.z > .5 ? 0. : 1.)); c = mix(c, cM, ink * min(1., amt)); c *= .9 + .22 * tint; }
  else if (pat < 3.5) { vec2 g = vec2(p.z * 1.0 + p.x * .3, p.y + p.x * .8) * (k.z > .5 ? 46. : light > .5 ? 9. : 30.) ; if (light > .5 && k.z < .5) g = vec2(p.z * .2 + p.y, 0.) * 13.; g.x += .5 * mod(floor(g.y), 2.); vec2 e = fract(g) - vec2(.5, .15); float r = length(e * vec2(1., .85)), edge = smoothstep(.62, .42, r), id = texture2D(noiseT, (floor(g) + .5) / 256. * 5.).a; if (light > .5 && k.z < .5) { edge = smoothstep(0., .22, fract(g.x)) ; id = .5; } c = mix(c, cM, (id - .35) * .55 * (1. - light)); c = mix(c, cM, smoothstep(.55, .75, a) * .5 * (1. - light)); c *= mix(.42, 1.08, edge) * (.86 + .28 * id); }
  else { float t = smoothstep(.50, .56, n1(q.zy * .55 + q.x * .35 + 7.7) + (a - .5) * .2); c = mix(c, cM, t * amt); float t2 = smoothstep(.58, .63, n1(q.zy * .8 - q.x * .3 + 2.2)); c = mix(c, cL, t2 * amt * .8); c *= .9 + .22 * tint; }
  if (sock.x >= 0.) c = mix(c, sock, smoothstep(.3, .8, k.w));
  vec3 ey = vec3(abs(p.x), p.yz) - eye; float rim = smoothstep(eyeR * 1.45, eyeR * 1.1, length(ey * vec3(1., 1.15, .8))); c = mix(c, vec3(.025, .02, .018), rim * (pat > 2.5 && pat < 3.5 ? .55 : .92)); if (pat < 2.5 && pat > .5) c = mix(c, cL, smoothstep(eyeR * 3.2, eyeR * 2.1, length(ey + vec3(0., eyeR * .6, 0.))) * (1. - rim) * .45);
  return c;
}`;
const horns = new T.Color('#d8c9a8'), none = new T.Color(-1, 0, 0);
function furMaterial(m, coat, o) {
  const C = x => ({ value: new T.Color(x) }), e = m.eye, un = { cB: C(coat.b), cD: C(coat.d), cL: C(coat.l), cM: C(coat.m), cN: C(coat.n), cH: C(coat.horn || (coat.p === 3 ? '#cbb894' : m.info.hoof || '#b39a76')), cW: C(coat.w || coat.m), sock: { value: coat.sock ? new T.Color(coat.sock) : none }, pat: { value: coat.p }, amt: { value: coat.a }, stripe: { value: o.stripe || 46 }, eye: { value: new V(...e.slice(0, 3)) }, eyeR: { value: e[3] }, size: { value: m.info.high / .8 }, shells: { value: 1 }, hairT: { value: hairMap() }, bristle: { value: 1 }, fluff: { value: 1 }, wetness: { value: 0 }, ghost: { value: 0 } };
  const mat = weave(new T.MeshLambertMaterial({ side: coat.p === 3 ? T.DoubleSide : T.FrontSide }), 'fur', un, s => {
    swap(s, 'vertexShader', [['#include <common>', `#include <common>
      attribute float along; attribute vec4 flow, masks, part; uniform float shells, bristle, fluff, wetness, time; varying vec3 vP, vRN; varying vec4 vK; varying float vS, vH, vPart, vNear; varying vec3 vWN, vSoft; uniform vec3 eye; uniform float eyeR;`],
    ['#include <begin_vertex>', `vH = shells > 1.5 ? float(gl_InstanceID) / (shells - 1.) : 0.; vP = position; vRN = normal.xyz; vK = masks; vS = along; vPart = part.x; vSoft = part.yzw / 255.; vNear = smoothstep(1.2, 3.2, length(vec3(abs(position.x), position.yz) - eye) / eyeR);
      float fl = vNear * flow.w * .12 * bristle * fluff * (1. - wetness * .65); vec3 transformed = position + (normal * vH * (1. - wetness * .4) + flow.xyz * (vH * vH * .95 + wetness * vH) + vec3(0., -1., 0.) * vH * vH * .18) * fl;`],
    ['#include <skinnormal_vertex>', '#include <skinnormal_vertex>\n vWN = normalize((modelMatrix * vec4(objectNormal, 0.)).xyz);']]);
    swap(s, 'fragmentShader', [['#include <common>', `#include <common>
      uniform vec3 cB, cD, cL, cM, cN, cH, cW, sock, eye, sunCol; uniform float pat, amt, stripe, eyeR, size, shells, wetness, night, ghost, time; uniform sampler2D noiseT, hairT; varying vec3 vP, vRN, vWN; varying vec4 vK; varying float vS, vH, vPart, vNear; varying vec3 vSoft;
      #define AIR
      uniform vec3 fogA, fogB, sunDir; uniform float fogDen, fogLow, scentOn;` + COLOR],
    ['#include <color_fragment>', `
      vec3 w = abs(vRN), hp = vP / size; vec2 huv = w.x > w.y && w.x > w.z ? hp.zy : w.y > w.z ? hp.xz : hp.xy; vec4 hr = texture2D(hairT, huv * (vK.z > .4 ? 5.2 : 3.4)); float part = floor(vPart + .5);
      if (vH > .001) { if (part > .5 || max(vSoft.x, max(vSoft.y, vSoft.z)) > .5 || hr.r < vH * .92 + .04) discard; }
      vec3 c = coat(vP, vS, vK, part, vH, hr.g); c = mix(c, vec3(.15, .155, .175), .15 * (1. - smoothstep(0., .13, dot(c, vec3(.33))))); if (pat < 2.5 || pat > 3.5) c *= shells > 1.5 ? mix(.60, 1.38, vH) : .92 + .45 * hr.r; c *= 1. - wetness * .4;
      c = mix(c, mix(cL * .7, vec3(.45, .28, .24), .45) * (.55 + .5 * hr.r), smoothstep(.35, .75, vSoft.z)); c = mix(c, vec3(.05, .018, .018), smoothstep(.4, .6, vSoft.y)); c = mix(c, cN, smoothstep(.4, .6, vSoft.x));
      if (part > .5) { if (part < 1.5) c = cN; else if (part < 2.5) c = cH * (.7 + .5 * texture2D(noiseT, vP.xy * 3. + vP.z).g); else if (part < 3.5) c = vec3(.10, .03, .03); else if (part < 4.5) c = vec3(.86, .82, .7); else if (part < 5.5) { float vein = smoothstep(.75, 1., vS); c = mix(cW, cD, .15 + vein * .5) * (.75 + .5 * texture2D(noiseT, vP.xz * 1.1).g); } }
      diffuseColor.rgb = c;`],
    ['#include <opaque_fragment>', `
      { vec3 N = normalize(vWN) * (gl_FrontFacing ? 1. : -1.), E = normalize(-vFog); float rim = pow(1. - abs(dot(N, E)), 3.), back = max(0., dot(-E, sunDir)); outgoingLight += diffuseColor.rgb * sunCol * rim * (.15 + back * .7) * (.4 + .6 * vH) * (part < .5 && (pat < 2.5 || pat > 3.5) ? 1. : .5);
        if (part > 4.5 && part < 5.5) outgoingLight += cW * sunCol * max(0., dot(-N, sunDir)) * .35;
        if (pat > 2.5 && pat < 3.5 && part < .5) outgoingLight += sunCol * pow(max(0., dot(reflect(-sunDir, N), E)), 14.) * .12; if (part > .5 && part < 2.5 || vSoft.x > .5) outgoingLight += sunCol * pow(max(0., dot(reflect(-sunDir, N), E)), 20.) * .25; outgoingLight = mix(outgoingLight, vec3(.6, .8, 1.), ghost); }
      #include <opaque_fragment>`]]);
  });
  mat.un = un; return mat;
}
const eyeG = new T.SphereGeometry(1, 14, 10);
function eyeMaterial(coat, slit, o) {
  return weave(new T.MeshBasicMaterial({ color: coat.e }), 'eye' + slit, { slit: { value: slit }, lid: o.lid, cSkin: { value: new T.Color(coat.p === 3 ? coat.d : '#0d0a09') }, stern: { value: o.stern } }, s => {
    swap(s, 'vertexShader', [['#include <common>', '#include <common>\nvarying vec3 vE, vEN;'], ['#include <begin_vertex>', '#include <begin_vertex>\nvE = position; vEN = normalize((modelMatrix * vec4(position, 0.)).xyz);']]);
    swap(s, 'fragmentShader', [['#include <common>', '#include <common>\nvarying vec3 vE, vEN; uniform float slit, night, lid, stern; uniform vec3 cSkin; uniform vec3 sunCol;\n#define AIR\nuniform vec3 fogA, fogB, sunDir; uniform float fogDen, fogLow, scentOn;'], ['#include <color_fragment>', `vec2 e = vE.xy; float r = length(e), open = mix(1., 1.7, night); float pupil = slit > .5 ? smoothstep(.05, -.05, abs(e.x) - .17 * open * sqrt(max(0., 1. - e.y * e.y * 1.6))) : slit > .2 ? smoothstep(.06, -.06, r - .36 * open) : smoothstep(.05, -.05, max(abs(e.x) - .55, abs(e.y) - .25));
      vec3 c = diffuseColor.rgb * (.45 + .75 * smoothstep(.9, .2, r)); c = mix(c, vec3(.008), pupil); c = mix(c, vec3(.01), smoothstep(.84, .97, r)); vec3 E = normalize(-vFog); c *= .25 + .9 * max(max(sunCol.r, sunCol.g), .12); c += (.25 + sunCol) * smoothstep(.985, .997, dot(normalize(vEN + vec3(0., .1, 0.)), normalize(normalize(E) + vec3(.25, .75, .1)))) * .9; c += diffuseColor.rgb * night * .5 * pow(max(0., dot(vEN, E)), 2.) * (1. - smoothstep(.7, .85, r)); float ux = e.x / .92, open2 = max(0., 1. - ux * ux), topL = open2 * (.80 - stern * .22 + stern * .34 * e.x) * lid - (1. - lid) * .25, lowL = -open2 * .62; float shut = max(smoothstep(-.05, .05, e.y - topL), smoothstep(-.05, .05, lowL - e.y)); c = mix(c, cSkin * (.3 + sunCol * .7), shut); diffuseColor.rgb = c;`]]);
  });
}

// ---------- Ways of holding the body ----------
// y: height of the hips and the chest (1 is standing), p: pitch of the body, n and h: neck and head up(-) or down(+), j: mouth, e: ears back, t: tail up(-) or down(+), w: tail to and fro, f and b: where the front and back feet go (forward, and to the side), c: curl of the body to the side, r: roll
const P = (o = {}) => ({ y: 1, p: 0, n: 0, h: 0, j: 0, e: 0, t: 0, w: .25, fz: 0, fx: 0, bz: 0, bx: 0, c: 0, r: 0, tc: 0, br: 1, eye: 1, ...o });
export const POSES = {
  stand: P({ n: .30, h: -.20 }), look: P({ n: -.12, h: .04, e: -.1 }), sneak: P({ y: .68, n: .42, h: -.28, e: .25, t: .15, w: .05 }), sit: P({ y: .80, p: -.62, n: .26, h: .34, bz: .20, bx: .02, fz: -.10, t: .75, w: .5, tc: .4 }), lie: P({ y: .30, n: -.12, h: .10, fz: .24, bz: .16, bx: .05, t: .55, tc: .9, w: .15 }), sleep: P({ y: .27, n: .62, h: .25, fz: .16, bz: .22, bx: .05, t: .6, tc: 1.6, c: .55, eye: 0, w: 0, br: .7 }),
  bow: P({ y: .82, p: .42, n: -.42, h: -.12, fz: .30, t: -.75, w: 1.6, j: .16 }), howl: P({ n: -.55, h: -.62, j: .34, e: .5, t: .1, w: 0 }), eat: P({ y: .92, p: .10, n: .92, h: .42, w: .2 }), drink: P({ y: .88, p: .14, n: 1.0, h: .28 }), growl: P({ y: .92, n: .34, h: -.12, j: .20, e: .9, t: -.18, w: 0, br: 2 }), bite: P({ y: .94, n: .18, h: -.1, j: .55, e: .8, t: -.1 }), hold: P({ y: .86, p: -.05, n: -.02, h: .1, j: .22, e: .8, t: -.2, w: .8 }),
  nuzzle: P({ n: .30, h: .1, c: .1, t: -.2, w: 1.2, e: .3 }), happy: P({ n: -.1, t: -.55, w: 2.2, j: .15 }), dig: P({ y: .82, p: .30, n: .55, h: .1 }), scared: P({ y: .72, n: .3, h: -.1, e: 1, t: 1.0, w: 0 }), mark: P({ y: .93, p: -.1, n: .25, h: .15, t: -.6 }), dead: P({ y: .27, r: 1.52, n: .15, h: 0, fz: .10, bz: -.02, eye: 0, w: 0, br: 0, e: .3, t: .3 }), swim: P({ y: .98, p: -.12, n: -.15, h: .1, t: -.3 }), rest: P({ y: .30, r: .08, n: -.05, h: .12, fz: .24, bz: .20, bx: .06, t: .55, tc: .7, w: .2, c: .15 }), carry: P({ n: -.12, h: .05, j: .16 }), groom: P({ y: .80, p: -.62, n: .85, h: .5, c: .5, bz: .20, fz: -.10, t: .75, tc: .4 }),
};
const KEYS = Object.keys(POSES.stand);
// How the feet follow each other. off: when each foot leaves the ground (back left, front left, back right, front right), on: how long it stays down
const GAITS = { walk: { off: [0, .25, .5, .75], on: .64, lift: .16 }, trot: { off: [0, .5, .5, 0], on: .48, lift: .22 }, run: { off: [0, .52, .10, .64], on: .30, lift: .30 }, hop: { off: [0, .5, .03, .56], on: .32, lift: .22 } };
const LEGS = [['leg', 'L', 1], ['arm', 'L', 1], ['leg', 'R', -1], ['arm', 'R', -1]];
const a1 = new V(), a2 = new V(), a3 = new V(), a4 = new V(), q1 = new Q(), q2 = new Q(), q3 = new Q(), q4 = new Q(), m1 = new T.Matrix4(), eu = new T.Euler();

export class Beast {
  constructor(kind, coat, o = {}) {
    const m = this.m = models[kind]; if (!m) throw new Error('No model of ' + kind); this.kind = kind; this.coat = typeof coat === 'object' ? coat : COATS[o.coats || kind][coat || 0]; this.o = o; this.root = new T.Group(); this.tilt = new T.Group(); this.root.add(this.tilt);
    this.bones = m.joints.map((j, i) => { const b = new T.Bone(); b.name = j; const p = m.parent[i], a = m.pos[i], c = p < 0 ? [0, 0, 0] : m.pos[p]; b.position.set(a[0] - c[0], a[1] - c[1], a[2] - c[2]); b.rest = b.position.clone(); return b; }); m.parent.forEach((p, i) => { if (p >= 0) this.bones[p].add(this.bones[i]); }); this.b = Object.fromEntries(this.bones.map(b => [b.name, b])); this.J = Object.fromEntries(m.joints.map((j, i) => [j, new V(...m.pos[i])]));
    this.mat = furMaterial(m, this.coat, o); this.shape = [0, 1].map(l => shapeOf(m, l, 1)); this.mesh = new T.SkinnedMesh(this.shape[1], this.mat); this.mesh.add(this.b.root); this.tilt.add(this.mesh); this.mesh.updateMatrixWorld(true); this.mesh.bind(new T.Skeleton(this.bones), new T.Matrix4()); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = true; this.mesh.boundingSphere = this.shape[0].boundingSphere;
    this.mesh.onBeforeShadow = (r, ob, c, sc, g) => { g.was = g.instanceCount; g.instanceCount = 1; }; this.mesh.onAfterShadow = (r, ob, c, sc, g) => { g.instanceCount = g.was; };
    const e = m.eye, h = this.J.head; this.eyeMat = eyeMaterial(this.coat, ['wildcat', 'dragon', 'fox'].includes(kind) ? 1 : ['elk', 'cow', 'stag', 'doe', 'goat', 'bison'].includes(kind) ? 0 : .5, { lid: this.lid = { value: 1 }, stern: ['wolf', 'wildcat', 'greatcat', 'dragon', 'coyote', 'bear'].includes(kind) ? (kind === 'dragon' ? 1.3 : 1) : 0 }); this.eyes = [1, -1].map(s => { const k = new T.Mesh(eyeG, this.eyeMat); k.position.set(e[0] * s - h.x, e[1] - h.y, e[2] - h.z); k.scale.set(e[3] * s, e[3], e[3]); k.rotation.y = s * (['elk', 'cow', 'stag', 'doe', 'goat', 'bison', 'hare'].includes(kind) ? 1.25 : kind === 'wildcat' || kind === 'greatcat' ? .34 : .52); k.rotation.x = -.08; this.b.head.add(k); return k; });
    this.high = m.info.high; this.pose = { ...POSES.stand }; this.want = 'stand'; this.gait = 0; this.phase = Math.random(); this.t = Math.random() * 50; this.speed = 0; this.turn = 0; this.lookYaw = this.lookPitch = 0; this.blink = 3; this.fold = 1; this.air = 0; this.act = null; this.hipH = this.J.leg0L.y; this.feet = LEGS.map(([n, s]) => this.J[n + (n === 'arm' ? '4' : '3') + s].clone()); this.footY = [0, 0, 0, 0]; this.shells = -1; this.wing = 'wing0L' in this.b; this.young = 0; this.flap = 0; this.glide = 0; this.scale(1); this.detail(0, 1);
  }
  scale(s, young = 0) { this.size = s; this.young = young; this.tilt.scale.setScalar(s); const k = 1 + young * .42; this.b.head.scale.setScalar(k); this.b.neck.scale.setScalar(1 + young * .10); this.mat.un.fluff.value = 1 + young * .5; for (const n of ['arm3L', 'arm3R', 'leg2L', 'leg2R']) this.b[n].scale.setScalar(1 + young * .18); if (this.wing) for (const s2 of 'LR') this.b['wing0' + s2].scale.setScalar(1 - young * .35); return this; }
  // lod 0 is the fine shape; shells is how many layers of fur are drawn
  detail(lod, shells) { if (this.coat.p === 3) shells = 1; if (lod === this.lod && shells === this.shells) return; this.lod = lod; this.shells = shells; const g = this.shape[lod]; g.instanceCount = shells; this.mesh.geometry = g; this.mat.un.shells.value = shells; for (const e of this.eyes) e.visible = lod === 0 || shells > 1; }
  dispose() { this.shape.forEach(g => { g.attributes = {}; g.index = null; }); this.mat.dispose(); this.eyeMat.dispose(); this.mesh.skeleton.dispose(); this.root.removeFromParent(); }
  // A short movement on top of everything else: bite, pounce, shake, kick, flinch, call
  do(name, len = .5) { this.act = { name, t: 0, len }; }
  // s: { speed (m/s along the body), turn, pose, ground(x, z) for the height of the ground, y, air, look, lookUp }
  update(dt, s) {
    const J = this.J, B = this.b, sz = this.size; this.t += dt; const quick = 1 - exp(-dt * 9), slow = 1 - exp(-dt * 4); let pose = POSES[s.pose || 'stand'] || POSES.stand; for (const k of KEYS) this.pose[k] += (pose[k] - this.pose[k]) * (k === 'j' || k === 'h' ? quick : 1 - exp(-dt * (this.o.brisk || 6.5)));
    const p = { ...this.pose }; this.speed += ((s.speed || 0) - this.speed) * quick; this.turn += ((s.turn || 0) - this.turn) * slow; this.lookYaw += ((s.look || 0) - this.lookYaw) * slow; this.lookPitch += ((s.lookUp || 0) - this.lookPitch) * slow; const air = this.air += ((s.air || 0) - this.air) * (1 - exp(-dt * 8)); let act = this.act, A = 0, an = ''; if (act) { act.t += dt; if (act.t >= act.len) this.act = act = null; else { A = act.t / act.len; an = act.name; } }
    const bump = a => sin(PI * clamp(a)); let lunge = 0, wag = 0, shake = 0; if (an === 'bite') { p.j += .55 * bump(A * 1.6) - .1; p.n += .28 * bump(A); p.h += -.3 * bump(A); lunge = bump(A) * .14; } else if (an === 'shake') { shake = sin(A * 60) * bump(A) * .3; } else if (an === 'flinch') { p.p -= .16 * bump(A); p.n -= .3 * bump(A); shake = bump(A) * .15; } else if (an === 'kick') { p.p += .30 * bump(A); p.bz -= .55 * bump(A); } else if (an === 'call') { p.j += .3 * bump(A); p.n -= .15 * bump(A); } else if (an === 'nod') p.h += .3 * sin(A * PI * 4); else if (an === 'breath') { p.j += .75 * bump(A * 1.1); p.n += .1; p.h -= .12 * bump(A); } else if (an === 'scratch') { p.fz += .22 * sin(A * 40); p.y -= .08; p.n += .5; }
    // ---- steps ----
    const H = this.hipH * sz, v = this.speed, fr = abs(v) / Math.sqrt(9.8 * H), hop = this.o.hop, g0 = hop ? GAITS.hop : fr < .75 ? GAITS.walk : fr < 1.6 ? GAITS.trot : GAITS.run; this.go = this.go || { off: [...GAITS.walk.off], on: .64, lift: .16 }; for (let i = 0; i < 4; i++) { let d = g0.off[i] - this.go.off[i]; d -= Math.round(d); this.go.off[i] += d * slow; } this.go.on += (g0.on - this.go.on) * slow; this.go.lift += (g0.lift - this.go.lift) * slow;
    const freq = v === 0 ? 0 : (hop ? 1.5 + fr * .9 : .95 + fr * .72) / Math.sqrt(H / .6) * (abs(v) < .3 ? abs(v) / .3 : 1), run = clamp((fr - 1.5) / 1.2) || (hop ? clamp(fr / 1.2) : 0), moving = clamp(abs(v) / (.35 * Math.sqrt(H))); this.phase = (this.phase + dt * freq) % 1; const ph = this.phase * 2 * PI, stride = freq > .01 ? min(abs(v) * this.go.on / freq / sz, this.hipH * 1.15) : 0, swim = s.pose === 'swim';
    let bob = moving * (run > .3 ? sin(ph + 1.2) * .055 * run : sin(ph * 2) * .012) * this.hipH / .65, rock = run * moving * sin(ph + 2.6) * (hop ? .22 : .13), flex = run * moving * sin(ph + .4) * (this.o.supple || .22); if (this.o.stiff) { flex *= .35; } const breath = sin(this.t * (1.7 + 2.5 * run + (p.br > 1 ? 1.5 : 0))) * p.br;
    // ---- trunk ----
    const low = (1 - p.y) * this.hipH, fly = air * (this.wing ? 1 : 0), beat = sin(this.flap); if (this.wing) { const want = fly > .3 ? s.flap ?? 1 : 0; this.glide += ((want ? 0 : 1) - this.glide) * slow; this.flap += dt * mix(9, 6.2, clamp(sz - 1)) * (1 - this.glide * .85) * (s.beat || 1); bob += fly * -beat * .10 * (1 - this.glide); }
    B.root.position.copy(B.root.rest); const pv = this.hipH; // turn around the hips, and let sitting keep the chest up
    let py = p.p + rock * .6; B.root.position.y += -low + bob + (p.p < 0 ? 0 : p.p * .30 * this.high) + breath * .002 * this.high; if (p.p < -.3) B.root.position.y -= this.high * .30 * clamp((-p.p - .3) * 3.3); B.root.position.z += lunge * this.high; if (p.r > .5) B.root.position.y = mix(B.root.position.y, this.high * .20, clamp(p.r / 1.4));
    eu.set(py + flex * .5, p.c * .25 + shake * .2, p.r + shake + this.turn * -.05 * clamp(abs(v) / 4), 'YXZ'); B.root.quaternion.setFromEuler(eu); const bend = this.turn * .16; eu.set(-flex * .6, bend + p.c * .5, -shake * .4); B.spine.quaternion.setFromEuler(eu); eu.set(-flex * .6 + (p.p > 0 ? p.p * .1 : 0), bend + p.c * .5, -shake * .4); B.chest.quaternion.setFromEuler(eu); const br = 1 + breath * .012; B.spine.scale.set(br, br, 1); B.chest.scale.set(1 / br * (1 + breath * .008), 1 / br * (1 + breath * .008), 1);
    // ---- neck and head: they stay level while the body rocks ----
    const nod = moving * (run > .3 ? sin(ph + .6) * .10 : sin(ph * 2 + .5) * .035), long = this.o.neck || 1, ly = clamp(this.lookYaw, -1.5, 1.5), lp = clamp(this.lookPitch, -.7, .7), idle = (1 - moving) * p.eye * (this.o.still ? 0 : 1), ay = (sin(this.t * .31) + sin(this.t * .83 + 1) * .5) * .16 * idle; const fl = this.wing ? -fly * .38 : 0;
    eu.set(p.n * .55 * long - py * .5 + nod + lp * .3 + run * .10 * (hop ? 0 : 1) - fl, ly * .32 + bend + ay * .5 + p.c * .4, 0, 'YXZ'); B.neck.quaternion.setFromEuler(eu); eu.set(p.n * .45 * long - nod * .5 + lp * .3 + run * .08 - fl, ly * .32 + bend + ay * .5 + p.c * .4, shake * .5, 'YXZ'); B.neck2.quaternion.setFromEuler(eu); eu.set(p.h - py * .4 - nod * .5 + lp * .4 - run * .14 + (this.wing ? fly * -.66 : 0), ly * .36 + ay, shake * .8 + ay * .3, 'YXZ'); B.head.quaternion.setFromEuler(eu);
    const pant = run > .5 || p.br > 1.5 ? .05 + .04 * sin(this.t * 9) : 0; B.jaw.quaternion.setFromAxisAngle(X, max(0, p.j + (s.pose === 'eat' ? .16 + .16 * sin(this.t * 11) : pant))); if (s.pose === 'eat') B.head.rotation.x += .07 * sin(this.t * 5.5);
    this.earAt = (this.earAt || 0) - dt; if (this.earAt < 0) { this.earAt = 1 + Math.random() * 4; this.earTo = [Math.random() < .5 ? .35 : 0, Math.random() < .5 ? .35 : 0]; } ['L', 'R'].forEach((k, i) => { const e = B['ear' + k], f = i ? -1 : 1; e.twitch = mix(e.twitch || 0, this.earTo?.[i] || 0, quick); eu.set(-p.e * .55 - run * .3, f * (e.twitch * p.eye), -f * (p.e * .35)); e.quaternion.setFromEuler(eu); });
    // ---- tail ----
    let n = 0; while (B['tail' + n]) n++; const cat = this.o.tail === 'cat'; for (let i = 0; i < n; i++) { const k = i / max(1, n - 1), sway = sin(this.t * (cat ? 1.6 : 3.2 * (p.w > 1 ? 3 : 1)) - i * (cat ? .8 : .35)) * p.w * (cat ? .22 : .16) * (1 + k), up = i === 0 ? p.t : p.t * .12; eu.set(-up * (this.wing ? .25 : 1) * (i === 0 ? -1 : -1) + run * (this.wing ? 0 : .42 - k * .5) * (i < 2 ? 1 : .5) + flex * .4 + (this.wing ? fly * (i < 2 ? .06 : 0) : 0), sway - bend * .9 + p.tc * (this.wing ? .16 : .22) + shake * .5, 0); B['tail' + i].quaternion.setFromEuler(eu); }
    // ---- blinking ----
    this.blink -= dt; if (this.blink < -.12) this.blink = 1.5 + Math.random() * 5; const lid = min(p.eye, this.blink < 0 ? 0 : 1); this.lid.value += (lid - this.lid.value) * min(1, dt * 22);
    // ---- where the body is on the ground ----
    const R = this.root; if (s.tilt !== undefined) { this.tilt.rotation.x += (s.tilt - this.tilt.rotation.x) * quick; this.tilt.rotation.z += ((s.bank || 0) - this.tilt.rotation.z) * quick; }
    // ---- legs ----
    B.root.updateMatrix(); m1.copy(B.root.matrix); for (let i = 0; i < 4; i++) { if (i === 0 || i === 2) continue; }
    B.spine.updateMatrix(); B.chest.updateMatrix(); const mr = B.root.matrix, mc = this.mc = this.mc || new T.Matrix4(); mc.multiplyMatrices(mr, B.spine.matrix).multiply(B.chest.matrix);
    for (let i = 0; i < 4; i++) {
      const [n, sd, sx] = LEGS[i], front = n === 'arm', foot = this.feet[i], f = (this.phase + this.go.off[i]) % 1, on = this.go.on; let z = 0, y = 0, curl = 0; const back = v < 0 ? -1 : 1;
      if (f < on) z = mix(.5, -.5, f / on) * stride * back; else { const k = (f - on) / (1 - on), e = k * k * (3 - 2 * k); z = mix(-.5, .5, e) * stride * back; y = sin(PI * k) * this.go.lift * this.hipH * moving * (front ? 1 : .85); curl = sin(PI * min(1, k * 1.25)) * moving; } z += run * moving * (front ? .10 : -.02) * this.hipH;
      if (swim) { const k = this.t * 7 + this.go.off[i] * 6.28; z = sin(k) * .22 * this.hipH; y = (.32 + .16 * cos(k)) * this.hipH; curl = .6; }
      let tx = foot.x + sx * (front ? p.fx : p.bx) * this.high * 1.2, tz = foot.z + z + (front ? p.fz : p.bz) * this.high * 1.25, ty = foot.y + y; if (an === 'scratch' && !front) tz -= 0; if (an === 'kick' && !front) ty += .45 * bump(A) * this.high; if (an === 'pounce' && front) { ty += .35 * bump(A) * this.high; tz += .3 * bump(A) * this.high; }
      const jump = air * (1 - fly); if (jump > .01 && !swim) { ty += jump * (front ? .16 : .06) * this.high; tz += jump * (front ? .30 : -.42) * this.high; curl += jump * .5; } if (fly > .01) { ty = mix(ty, front ? this.high * .50 : this.high * .50, fly); tz = mix(tz, front ? foot.z - .05 * this.high : foot.z - .50 * this.high, fly); curl = mix(curl, 1.0, fly); }
      if (s.ground && air < .5 && p.r < .5) { a1.set(tx * sz, 0, tz * sz); const c = cos(R.rotation.y), d = sin(R.rotation.y), gx = R.position.x + a1.x * c + a1.z * d, gz = R.position.z - a1.x * d + a1.z * c; const flat = -(tan(this.tilt.rotation.x)) * a1.z, want = clamp((s.ground(gx, gz) - R.position.y - flat) / sz, -.3 * this.high, .3 * this.high); this.footY[i] += (want - this.footY[i]) * (1 - exp(-dt * 16)); ty += this.footY[i]; }
      if (p.r > .5) { const k = clamp((p.r - .5)); a1.set(foot.x, foot.y + .02 * this.high, foot.z + (front ? .25 : -.2) * this.high).sub(front ? J.chest : J.root); a1.y *= .82; this.leg(B, J, n, sd, sx, a1, front, .35); continue; }
      a1.set(tx, ty, tz).applyMatrix4(m1.copy(front ? mc : mr).invert()); const u = front ? J.chest : J.root; this.leg(B, J, n, sd, sx, a1, front, curl, py + (front ? 0 : 0));
    }
    if (this.wing) this.wings(B, J, fly, beat, dt, s);
    this.mat.un.bristle.value += ((s.pose === 'growl' ? 1.55 : 1) - this.mat.un.bristle.value) * slow; this.mat.un.wetness.value += ((s.wet || 0) - this.mat.un.wetness.value) * (s.wet ? quick : .2 * dt);
  }
  // Puts one foot at the spot t (seen from the bone that holds the leg) by bending the joints in between
  leg(B, J, n, sd, sx, t, front, curl, lean = 0) {
    const N = k => J[n + k + sd], b = k => B[n + k + sd], parent = front ? J.chest : J.root, o = front ? 1 : 0, A = N(o), K = N(o + 1), W = N(o + 2), F = N(o + 3); let phi0 = 0, sy, szz;
    const top = N(0); let hx = top.x - parent.x, hy = top.y - parent.y, hz = top.z - parent.z;
    // the shoulder blade glides with the foot
    if (front) { const reach = t.z - (F.z - parent.z); phi0 = clamp(-reach * .55 / this.high, -.5, .5); const dy = A.y - top.y, dz = A.z - top.z, c = cos(phi0), s = sin(phi0); hy += dy * c - dz * s; hz += dy * s + dz * c; }
    // sideways: turn the whole leg around the length of the body
    const down = hypot(t.y - hy, .0001), side = atan2((t.x - hx) - (F.x - A.x), max(.12 * this.high, hy - t.y));
    const roll = clamp(side, -.8, .8); b(0).rotation.set(0, 0, 0);
    // the last bone first: its lean follows the step
    const len3 = hypot(F.y - W.y, F.z - W.z), rest3 = atan2(F.y - W.y, F.z - W.z), L1 = hypot(K.y - A.y, K.z - A.z), L2 = hypot(W.y - K.y, W.z - K.z), r1 = atan2(K.y - A.y, K.z - A.z), r2 = atan2(W.y - K.y, W.z - K.z);
    const cr = cos(roll), ty = hy - (hy - t.y) / max(.6, cr), tz = t.z; let th3 = rest3 - curl * (front ? .9 : .75) - clamp((tz - (F.z - parent.z)) * .8 / this.high, -.5, .5) * (front ? -.4 : -.7) - lean * (front ? .5 : .8); const low = clamp(1 - (hy - ty) / ((A.y - F.y) * .98)); if (!front) th3 += -low * -.75 * 1; else th3 -= low * .5;
    let wy = ty - sin(th3) * len3, wz = tz - cos(th3) * len3, dy = wy - hy, dz = wz - hz, d = hypot(dy, dz), mx = (L1 + L2) * .995, mn = abs(L1 - L2) * 1.05 + .001; if (d > mx) { dy *= mx / d; dz *= mx / d; wy = hy + dy; wz = hz + dz; d = mx; th3 = atan2(ty - wy, tz - wz); } else if (d < mn) d = mn;
    const base = atan2(dy, dz), ca = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), al = acos(ca) * (front ? -1 : 1); const th1 = base + al, ky = hy + sin(th1) * L1, kz = hz + cos(th1) * L1, th2 = atan2(wy - ky, wz - kz); const f1 = r1 - th1, f2 = r2 - th2, f3 = rest3 - th3;
    if (front) { b(0).rotation.x = phi0; b(1).rotation.set(f1 - phi0, 0, roll); } else b(0).rotation.set(f1, 0, roll); b(o + 1).rotation.x = f2 - f1; b(o + 2).rotation.x = f3 - f2; b(o + 3).rotation.x = -f3 + curl * 1.0 - lean;
  }
  wings(B, J, fly, beat, dt, s) {
    this.fold += ((fly > .25 ? 0 : s.spread ? 1 - s.spread : 1) - this.fold) * (1 - exp(-dt * 5)); const F = this.fold * this.fold * (3 - 2 * this.fold), g = this.glide, up = mix(beat * .62 + .10, .16 + sin(this.t * 1.3) * .03, g), lag = mix(sin(this.flap - .9) * .5, .02, g), lag2 = mix(sin(this.flap - 1.5) * .42, -.04, g);
    for (const [k, sx] of [['L', 1], ['R', -1]]) {
      const dir = (n, a, b, open, x, y, z) => { a1.copy(J[b]).sub(J[a]).normalize(); a2.set(x * sx, y, z).normalize(); q1.setFromUnitVectors(a1, a2); q2.setFromAxisAngle(Z, open * sx); q2.slerp(q1, F); B[n].quaternion.copy(q4.copy(this.pq).invert().multiply(q2)); return q2.clone(); };
      this.pq = this.pq || new Q(); this.pq.identity(); const w0 = dir('wing0' + k, 'wing0' + k, 'wing1' + k, up, .20, .42, -.9); this.pq.copy(w0); const w1 = dir('wing1' + k, 'wing1' + k, 'wing2' + k, up + lag * .55, .12, .10, 1); this.pq.copy(w1); const w2 = dir('wing2' + k, 'wing2' + k, 'fing1' + k + '', up + lag * .55, .1, -.15, -1); this.pq.copy(w2);
      for (let i = 0; i < 4; i++) { q3.copy(dir(`fing${i}${k}`, `fing${i}${k}`, `fing${i}b${k}`, up + lag * .8 + lag2 * .3, .10 + (3 - i) * .012, -.10 - i * .10, -1)); this.pq.copy(q3); dir(`fing${i}b${k}`, `fing${i}${k}`, `fing${i}b${k}`, up + lag + lag2 * .9, .06, -.16 - i * .10, -1); this.pq.copy(w2); }
    }
  }
}
const tan = Math.tan;
