// Trees, bushes and stones. Close ones are full models, farther ones are simpler, and the far forest is made of pictures of the full ones.
import * as T from './lib/three.js';
import { TREES, ROCKS, PINE, SPRUCE, ASPEN, SNAG, BUSH, rolls } from './map.js';
import { U, weave, swap } from './air.js';
import { Clump } from './shapes.js';
const { sin, cos, PI, max, min, hypot } = Math, V = T.Vector3;
const UV = i => [(i % 4) / 4, 1 - Math.floor(i / 4) / 2 - .5]; // the corner of a picture on the sheet of leaves

// A branch that reaches out and bends down: two cards, one after the other
function bough(g, at, yaw, long, wide, lift, sag, cell, shade, tip) {
  const [u0, v0] = UV(cell), d = new V(sin(yaw), 0, cos(yaw)), s = new V(cos(yaw), 0, -sin(yaw)), ids = []; for (let k = 0; k <= 2; k++) { const t = k / 2, c = new V(...at).addScaledVector(d, long * t); c.y += lift * long * t - sag * long * t * t; const roof = .24 * wide; for (const e of [-1, 0, 1]) { const p = c.clone().addScaledVector(s, e * wide * .5); p.y -= Math.abs(e) * roof; const n = new V(d.x * .7 + s.x * e * .5, .75, d.z * .7 + s.z * e * .5).normalize(); ids.push(g.vert(p, n, [u0 + .003 + t * .244, v0 + .006 + (e + 1) / 2 * .488], [shade + (tip - shade) * t, t, 0], 0)); } }
  for (let k = 0; k < 2; k++) for (let e = 0; e < 2; e++) { const a = ids[k * 3 + e], b = ids[k * 3 + e + 1], c = ids[k * 3 + e + 4], f = ids[k * 3 + e + 3]; g.quad(a, b, c, f); }
}
function conifer(kind, lod) {
  const g = new Clump(), r = rolls(kind * 7 + 3), high = kind === PINE ? 14.5 : 16.5, from = kind === PINE ? 2.6 : 1.0, rows = lod ? 9 : 30, per = lod ? 4 : 4, w0 = kind === PINE ? 3.3 : 2.9; g.tube([[0, -.6, 0], [0, .4, 0], [.06, high * .5, 0], [0, high * .97, 0]], [.42, .30, .17, .02], { sides: lod ? 4 : 7, k: 1, around: 2, up: .35 });
  for (let i = 0; i < rows; i++) { const t = i / (rows - 1), y = from + (high - from) * (1 - (1 - t) ** 1.12), len = w0 * ((1 - t) ** .82 * .93 + .07) * (kind === PINE ? .72 + .28 * sin(i * 2.4) ** 2 : 1); for (let j = 0; j < per; j++) { const a = (j + i * .382 * per + r() * .6) / per * 2 * PI, l = len * (.72 + r() * .45); bough(g, [0, y + (r() - .5) * .7, 0], a, l, l * (lod ? 1.45 : .92) + .3, (kind === PINE ? .16 : .02) + (r() - .5) * .3 + t * .25, .38 - t * .2 + r() * .1, kind === PINE ? 0 : 1, .32 + t * .3, .85 + t * .25); } }
  for (let j = 0; j < 3; j++) bough(g, [0, high * .945, 0], j * 2.1, .85, .7, 1.1, .1, kind === PINE ? 0 : 1, .8, 1.1); return g.build();
}
function puff(g, c, s, cell, r, shade, mid) { // a ball of leaves from a few crossed cards
  const [u0, v0] = UV(cell); for (let k = 0; k < 3; k++) { const q = new T.Quaternion().setFromEuler(new T.Euler(r() * 3, r() * 6, r() * 3)), ids = []; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = new V(a * s, b * s, 0).applyQuaternion(q).add(c), n = p.clone().sub(mid).normalize(); n.y = n.y * .6 + .45; ids.push(g.vert(p, n.normalize(), [u0 + .004 + (a + 1) / 2 * .242, v0 + .008 + (b + 1) / 2 * .484], [shade * (.9 + b * .1), .6, 1], 0)); } g.quad(...ids); }
}
function aspen(lod) {
  const g = new Clump(), r = rolls(21), high = 11.5; g.tube([[0, -.5, 0], [.05, 3, .04], [-.08, 7, .1], [0, high, 0]], [.24, .17, .12, .02], { sides: lod ? 4 : 7, k: 2, around: 1, up: .22 }); const n = lod ? 9 : 26, mid = new V(0, 8, 0);
  for (let i = 0; i < n; i++) { const t = (i + .5) / n, y = 4.2 + t * 7.6, w = 2.1 * sin(PI * min(1, .16 + t * .86)) ** .7, a = i * 2.4, c = new V(sin(a) * w * (.35 + r() * .6), y, cos(a) * w * (.35 + r() * .6)); if (!lod && i % 2) g.tube([[0, y - 1.1, 0], [c.x * .6, y - .3, c.z * .6], c.toArray()], [.05, .03, .01], { sides: 4, k: 2 }); puff(g, c, lod ? 1.75 : 1.12, 2, r, .62 + t * .45, mid); } return g.build();
}
function snag(lod) { const g = new Clump(), r = rolls(5); g.tube([[0, -.5, 0], [.1, 3, 0], [-.1, 7, .1], [.1, 10.5, 0]], [.36, .24, .15, .03], { sides: lod ? 4 : 7, k: 3, around: 2, up: .3 }); for (let i = 0; i < (lod ? 6 : 15); i++) { const y = 2.5 + i / (lod ? 6 : 15) * 7, a = i * 2.2, l = (1.7 - y * .11) * (.5 + r()); g.tube([[0, y, 0], [sin(a) * l * .6, y + .1, cos(a) * l * .6], [sin(a) * l, y + .5 * (r() - .3), cos(a) * l]], [.06, .035, .008], { sides: 3, k: 3 }); } return g.build(); }
function bush(lod) { const g = new Clump(), r = rolls(9), n = lod ? 4 : 13, mid = new V(0, .2, 0); for (let i = 0; i < n; i++) { const a = i * 2.4, d = Math.sqrt(i / n) * .85, c = new V(sin(a) * d, .45 + (1 - d) * .65 * (.6 + r() * .6), cos(a) * d); puff(g, c, lod ? .85 : .52, 3, r, .55 + c.y * .4, mid); } return g.build(); }

let LEAF, CUT, BARK;
export const LEAFGLSL = `uniform float autumn, snow, spring;`;
export function leafMaterial(far, plain) {
  const m = new T.MeshLambertMaterial({ map: far ? far : LEAF, side: T.DoubleSide, alphaTest: far ? .42 : .38 }); if (!far) m.alphaMap = CUT;
  return weave(m, 'leaf' + (far ? 'F' : '') + (plain ? 'P' : ''), { barkT: { value: BARK }, reach: m.userData.reach = { value: new T.Vector2(0, 1e5) } }, s => {
    swap(s, 'vertexShader', [['#include <common>', `#include <common>\nattribute vec3 color; attribute float part; varying vec3 vC; varying float vPart, vTint, vUp, vKind; varying vec3 vW; uniform float time; uniform vec2 wind, reach; varying float vFar;
      ${far ? 'attribute vec4 spot, more; uniform vec3 you;' : 'attribute float tint;'}`],
    ['#include <beginnormal_vertex>', far ? `vec3 toCam = cameraPosition - spot.xyz; vec2 dir = normalize(toCam.xz); vec3 objectNormal = normalize(vec3(dir.x * .5 + dir.y * position.x * 1.1, .55, dir.y * .5 - dir.x * position.x * 1.1));` : '#include <beginnormal_vertex>'],
    ['#include <begin_vertex>', far ? `vec3 transformed = vec3(dir.y * position.x * 9., position.y * 18., -dir.x * position.x * 9.) * spot.w; vKind = more.x; vTint = more.y; vC = vec3(1.); vPart = 0.; vUp = position.y; float df = length(toCam.xz); vFar = 1. - smoothstep(reach.x, reach.y, df); if (df < reach.x * .96) transformed *= 0.; transformed += spot.xyz;`
      : `vec3 transformed = position; vC = color; vPart = part; vTint = tint; vUp = position.y / 16.; vec4 o = instanceMatrix * vec4(0., 0., 0., 1.); vKind = -1.; float sway = sin(time * (1.1 + tint) + o.x * .13 + o.z * .11) * .5 + sin(time * 2.7 + o.x + position.y) * .16; transformed.xz += wind * sway * position.y * position.y * .0016; if (part < .5) transformed += normal * sin(time * 3.1 + position.x * 2. + position.y * 3. + o.z) * .035 * length(wind) * color.g; float df = distance(cameraPosition.xz, o.xz); vFar = smoothstep(reach.x, reach.y, df);`],
    ['#include <uv_vertex>', far ? '#include <uv_vertex>\nvMapUv = vec2((more.x + uv.x) / 5., uv.y);' : '#include <uv_vertex>'],
    ['#include <project_vertex>', '#include <project_vertex>\nvec4 wp = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nwp = instanceMatrix * wp;\n#endif\nvW = (modelMatrix * wp).xyz;']]);
    swap(s, 'fragmentShader', [['#include <common>', `#include <common>\nvarying vec3 vC, vW; varying float vPart, vTint, vUp, vFar, vKind; uniform sampler2D barkT, noiseT; uniform vec3 sunCol; uniform float autumn, snow, spring, night;\n#define AIR\nuniform vec3 fogA, fogB, sunDir; uniform float fogDen, fogLow, scentOn;`],
    ['#include <map_fragment>', `vec4 tx; float isLeaf = step(vPart, .5); if (vPart > .5) { tx = texture2D(barkT, vec2(fract(vMapUv.x) * .49 + (vPart > 1.5 && vPart < 2.5 ? .505 : .005), vMapUv.y)); if (vPart > 2.5) tx.rgb = vec3(dot(tx.rgb, vec3(.6))) + .16; tx.a = 1.; } else { tx = texture2D(map, vMapUv); diffuseColor.a *= tx.a; }
      if (vFar > .02 && fract(52.98 * fract(dot(floor(gl_FragCoord.xy), vec2(.0671, .00584)))) < vFar) discard;
      float gold = 0.; vec3 leaf = tx.rgb; ${far ? 'bool asp = vKind > 1.5 && vKind < 2.5;' : 'bool asp = vPart < .5 && vC.b > .5 && vMapUv.x > .5 && vMapUv.x < .75;'}
      ${plain ? '' : `if (asp) { float g = dot(leaf, vec3(.35, .5, .15)); vec3 au = mix(vec3(1.55, .95, .13), vec3(1.5, .5, .10), smoothstep(.55, .95, vTint)) * g * 1.5; float isL = ${far ? 'step(leaf.b * 1.25, leaf.g)' : '1.'}; leaf = mix(leaf, au, smoothstep(vTint * .5, vTint * .5 + .4, autumn) * isL); leaf = mix(leaf, leaf * vec3(1.15, 1.2, .8), spring); if (snow > .35 && isL > .5 && fract(vTint * 7. + texture2D(noiseT, vW.xy * .9 + vW.z).a * 3.) < (snow - .3) * 1.4) discard; } else leaf *= vec3(.82 + vTint * .35, .85 + fract(vTint * 5.) * .28, .85);`}
      diffuseColor.rgb = leaf * ${far ? '1.' : 'mix(1., vC.r, isLeaf)'};`],
    ['#include <alphamap_fragment>', far ? '' : 'if (vPart < .5) diffuseColor.a *= texture2D(alphaMap, vAlphaMapUv).g;'],
    ['#include <lights_fragment_begin>', `${plain ? '' : `{ float c = smoothstep(.05, .75, normal.y * .0 + ${far ? '.55 + (texture2D(noiseT, vW.xz * .11 + vW.y * .13).g - .5) * 1.6' : '(vPart < .5 ? vC.g * .9 + .1 : .15) + (texture2D(noiseT, vW.xz * .23 + vW.y * .07).g - .5) * 1.3'} ); float hi = smoothstep(95., 125., vW.y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.82, .87, .93), c * clamp(max(snow * 1.1, hi), 0., 1.) * ${far ? '.8' : '.92'}); }`}\n#include <lights_fragment_begin>`],
    ['#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); float faceDirection = 1.; vec3 nonPerturbedNormal = normal;'],
    ['#include <opaque_fragment>', plain ? 'outgoingLight = diffuseColor.rgb;\n#include <opaque_fragment>' : `{ vec3 E = normalize(-vFog); float back = pow(max(0., dot(-E, sunDir)), 3.); outgoingLight += diffuseColor.rgb * sunCol * back * ${far ? '.35' : '.55 * isLeaf'}; }\n#include <opaque_fragment>`]]);
  });
}

export class Forest {
  constructor(scene, tex) {
    LEAF = tex.leaf; CUT = tex.cut; BARK = tex.bark; this.scene = scene; this.shape = [[conifer(PINE, 0), conifer(SPRUCE, 0), aspen(0), snag(0), bush(0)], [conifer(PINE, 1), conifer(SPRUCE, 1), aspen(1), snag(1), bush(1)]]; this.near = 48; this.mid = 135; this.at = new V(1e9, 0, 0);
    this.mats = [leafMaterial(), leafMaterial()]; this.sets = this.shape.map((l, lod) => l.map((g, kind) => { const cap = lod ? [500, 700, 400, 60, 420][kind] : [150, 200, 130, 40, 170][kind], m = new T.InstancedMesh(g, this.mats[lod], cap); g.setAttribute('tint', new T.InstancedBufferAttribute(new Float32Array(cap), 1)); m.frustumCulled = false; m.castShadow = !lod; m.receiveShadow = !lod; m.count = 0; m.cap = cap; if (!lod) m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, alphaMap: CUT, alphaTest: .4, side: T.DoubleSide }); scene.add(m); return m; }));
    this.cells = new Map(); TREES.forEach((t, i) => { const k = Math.floor(t[0] / 40) * 1000 + Math.floor(t[1] / 40); if (!this.cells.has(k)) this.cells.set(k, []); this.cells.get(k).push(i); });
  }
  // Takes a picture of every kind of tree for the far forest
  pictures(renderer) {
    const w = 256, h = 512, rt = new T.WebGLRenderTarget(w * 5, h, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, samples: 4 }), s = new T.Scene(), m = leafMaterial(null, true), cam = new T.OrthographicCamera(-22.5, 22.5, 18, 0, -30, 30); this.shape[0].forEach((g, i) => { const o = new T.InstancedMesh(g, m, 1); o.setMatrixAt(0, new T.Matrix4().setPosition((i - 2) * 9, 0, 0)); o.frustumCulled = false; s.add(o); });
    const old = renderer.getClearAlpha(), c = renderer.getClearColor(new T.Color()); renderer.setClearColor('#232b1c', 0); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(s, cam); renderer.setRenderTarget(null); renderer.setClearColor(c, old);
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); g.setAttribute('normal', new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); const l = TREES.filter(t => t[5] !== BUSH), a = new Float32Array(l.length * 4), b = new Float32Array(l.length * 4); l.forEach((t, i) => { a.set([t[0], t[2] - .3, t[1], t[3]], i * 4); b.set([t[5], t[6], 0, 0], i * 4); }); g.setAttribute('spot', new T.InstancedBufferAttribute(a, 4)); g.setAttribute('more', new T.InstancedBufferAttribute(b, 4)); g.instanceCount = l.length;
    this.farMat = leafMaterial(rt.texture); this.far = new T.Mesh(g, this.farMat); this.far.frustumCulled = false; this.scene.add(this.far); this.reach();
  }
  reach() { const e = this.mid; this.mats[0].userData.reach.value.set(this.near - 4, this.near + 3); this.mats[1].userData.reach.value.set(e - 14, e); if (this.farMat) this.farMat.userData.reach.value.set(e - 14, e); }
  // Chooses which trees are close. Only needed after you have moved a little
  update(cam, force) {
    if (!force && hypot(cam.x - this.at.x, cam.z - this.at.z) < 3.5) return; this.at.copy(cam); const n = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]], R = this.mid + 4, m = new T.Matrix4(), q = new T.Quaternion(), p = new V(), s = new V(), Y = new V(0, 1, 0), c0 = Math.floor((cam.x - R) / 40), c1 = Math.floor((cam.x + R) / 40), d0 = Math.floor((cam.z - R) / 40), d1 = Math.floor((cam.z + R) / 40);
    for (let i = c0; i <= c1; i++) for (let j = d0; j <= d1; j++) for (const id of this.cells.get(i * 1000 + j) || []) { const t = TREES[id], d = hypot(t[0] - cam.x, t[1] - cam.z), k = t[5]; if (d > (k === BUSH ? R * .7 : R)) continue; m.compose(p.set(t[0], t[2] - .15, t[1]), q.setFromAxisAngle(Y, t[4]), s.setScalar(t[3])); for (const lod of [0, 1]) { if (lod ? d < this.near - 4 : d > this.near + 6) continue; const set = this.sets[lod][k], at = n[lod][k]; if (at >= set.cap) continue; set.setMatrixAt(at, m); set.geometry.attributes.tint.array[at] = t[6]; n[lod][k]++; } }
    this.sets.forEach((l, lod) => l.forEach((set, k) => { set.count = n[lod][k]; set.instanceMatrix.needsUpdate = true; set.geometry.attributes.tint.needsUpdate = true; }));
  }
}
