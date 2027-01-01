// How a snake shines. Every scale on the body is worked out for the point that is being drawn: it lies over the one behind it, has one color,
// a small keel if the species has one, and a soft shadow underneath. So it stays sharp, however close you hold the snake.
import * as T from '../wildhearth/lib/three.js';
// rows of scales around the back, strength of the keel, how smooth, how much rainbow
export const SKIN = { corn: [37, .25, .42, .05], ball: [57, 0, .38, .09], hognose: [31, 1, .64, .02], king: [33, 0, .30, .12], rainbow: [55, 0, .27, .62], garter: [29, 1, .56, .03], tree: [63, 0, .42, .06], boa: [71, 0, .40, .18], star: [33, .2, .28, .55] };
export const LONG = 1.22; // a scale is longer than wide
const HEAD_VARY = 'attribute vec2 along; varying vec2 vAl;\n';
const COMMON = `varying vec2 vAl; uniform vec4 uSk; uniform float uBlue; vec2 scTap; vec2 scSlope; float scAo = 1., scFade = 0., scRand = 0., scBelly = 0.;
float scHash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void scaleAt(vec2 uv) {
  float a = (uv.y - .5) * 2., ad = abs(a), D = uSk.x; vec2 p = vec2(vAl.x, a / .80 * D * .5), fw = fwidth(p); scFade = 1. - smoothstep(.45, 1.5, max(fw.x, fw.y)); scTap = uv; scSlope = vec2(0.);
  if (ad < .80) { float over = 9.; bool got = false; float cx = floor(p.x) - 1.;
    for (int i = 0; i < 3; i++) { if (got) break; float par = mod(cx, 2.); float cy = floor((p.y - par) * .5 + .5) * 2. + par; vec2 l = vec2(p.x - cx, p.y - cy); float tip = l.x / 1.36, e = tip * tip + l.y * l.y / 1.10;
      if (e < 1. || i == 2) { got = true; scTap = vec2(uv.x - (l.x - .35) * vAl.y, .5 + cy / D * .80); float rim = smoothstep(.70, 1., e), side = l.y / 1.05; scSlope = vec2(.30 - rim * tip * 2.1, -side * .75 - rim * side * 1.6) ; float k = l.y / .16; scSlope.y += uSk.y * k * exp(-k * k) * 2.2 * (1. - rim); scAo = smoothstep(.98, 1.75, over) * (1. - rim * .22); scRand = scHash(vec2(cx, cy)); }
      else over = min(over, e); cx += 1.; }
  } else { float q = p.x * .5, c = floor(q) + .5, f = q - c + .5; scTap = vec2(uv.x - (f - .5) * 2. * vAl.y, uv.y); scSlope = vec2(.16 - smoothstep(.86, .97, f) * 2.2, 0.); scAo = smoothstep(0., .12, f); scRand = .5; scBelly = 1.; float edge = smoothstep(.80, .825, ad); scAo *= .6 + .4 * edge; }
}
vec3 scBend(vec3 n, vec3 pos, vec2 uv) { vec2 st = vec2(vAl.x, (uv.y - .5) * 2. / .80 * uSk.x * .5); vec3 q0 = dFdx(pos), q1 = dFdy(pos); vec2 s0 = dFdx(st), s1 = dFdy(st); float det = s0.x * s1.y - s1.x * s0.y; if (abs(det) < 1e-9) return n; vec3 t = normalize((q0 * s1.y - q1 * s0.y) * sign(det) + 1e-7), b = normalize((q1 * s0.x - q0 * s1.x) * sign(det) + 1e-7); return normalize(n - (t * scSlope.x + b * scSlope.y) * .30 * scFade); }
`;
const FILM = `float nv = clamp(dot(normal, normalize(vViewPosition)), 0., 1.); vec3 film = .5 + .5 * cos(6.28318 * (nv * 1.55 + scRand * .10 + vec3(0., .33, .67))); vec3 sheen = reflectedLight.directSpecular + reflectedLight.indirectSpecular; float amt = uSk.w; outgoingLight += sheen * (film * 2.1 - .5) * amt; outgoingLight += film * (reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) * amt * .10 * pow(1. - nv, 1.1); outgoingLight = max(outgoingLight, vec3(0.));
`;
export function bodyMaterial(sp, map) {
  const k = SKIN[sp], m = new T.MeshStandardMaterial({ map, roughness: k[2], metalness: 0, envMapIntensity: 1 }); m.userData.u = { uSk: { value: new T.Vector4(...k) }, uBlue: { value: 0 } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, m.userData.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD_VARY).replace('#include <uv_vertex>', '#include <uv_vertex>\nvAl = along;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + COMMON)
      .replace('#include <map_fragment>', `scaleAt(vMapUv); vec2 gx = dFdx(vMapUv), gy = dFdy(vMapUv); vec4 own = textureGrad(map, scTap, gx, gy), flat_ = textureGrad(map, vMapUv, gx, gy); vec3 skin = mix(flat_.rgb, mix(own.rgb, flat_.rgb, .18), scFade); skin *= 1. + (scRand - .5) * .20 * scFade; skin *= mix(1., mix(.44, 1., scAo), scFade) * mix(.90, 1., scFade); diffuseColor.rgb *= skin;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(roughness * 1.25, roughness * (.92 + scRand * .18), scFade); roughnessFactor = mix(1., roughnessFactor, mix(1., .35 + .65 * scAo, scFade)); roughnessFactor = mix(roughnessFactor, .8, uBlue * .6);')
      .replace('#include <normal_fragment_maps>', 'normal = scBend(normal, -vViewPosition, vMapUv);')
      .replace('#include <emissivemap_fragment>', '#ifdef USE_EMISSIVEMAP\ntotalEmissiveRadiance *= textureGrad(emissiveMap, mix(vMapUv, scTap, scFade), gx, gy).rgb * mix(1., .35 + .65 * scAo, scFade);\n#endif')
      .replace('#include <opaque_fragment>', FILM + '#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'scales'; return m;
}
export function headMaterial(sp, map, bumps) {
  const k = SKIN[sp], m = new T.MeshStandardMaterial({ map, normalMap: bumps, roughness: k[2] * .95, metalness: 0 }); m.normalScale = new T.Vector2(.8, .8); m.userData.u = { uSk: { value: new T.Vector4(...k) } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, m.userData.u); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uSk; float scRand = 0.;').replace('#include <opaque_fragment>', FILM + '#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'snakehead'; return m;
}

// ---------- What shines back: a small picture of the room all around ----------
// Painted by the graphics card with real strength of light, so lamps and windows give bright, sharp spots on scales, eyes, glass and water
const SKY = `varying vec2 v; uniform int kind; float box(float x, float a, float b, float s) { return smoothstep(a - s, a + s, x) * (1. - smoothstep(b - s, b + s, x)); }
void main() { float az = (v.x - .5) * 6.28318, el = (v.y - .5) * 3.14159; vec3 d = vec3(cos(el) * cos(az), sin(el), cos(el) * sin(az)); vec3 c;
  if (kind == 0) { c = mix(vec3(.13, .10, .075), vec3(.20, .19, .18), smoothstep(-.3, .05, d.y)); c = mix(c, vec3(.10, .065, .04), smoothstep(.35, .5, d.y)); if (d.y > .2) { vec2 p = d.xz / d.y; float w = max(box(abs(p.x), .55, .95, .05) * box(abs(p.y), .25, 1.0, .05), 0.); c += vec3(8., 9., 10.) * w; } float win = box(fract(az * 1.2732), .25, .6, .03) * box(d.y, .10, .38, .03); c += vec3(2.6, 3.0, 3.3) * win; }
  else if (kind == 1) { c = mix(vec3(.10, .09, .07), vec3(.42, .55, .46), smoothstep(-.1, .1, d.y)); c += vec3(3.2, 3.9, 3.7) * smoothstep(.25, .9, d.y) * (.55 + .45 * step(.12, fract(az * 2.8))); }
  else if (kind == 2) { c = mix(vec3(.03, .05, .09), vec3(.10, .10, .30), smoothstep(-.1, .5, d.y)); c += vec3(9., 10., 14.) * smoothstep(.975, .985, dot(d, normalize(vec3(-.5, .62, -.35)))); c += vec3(.10, .5, .5) * box(d.y, -.2, .1, .1) * step(.8, fract(az * 3.1)); }
  else { c = mix(vec3(.11, .08, .05), vec3(.26, .25, .23), smoothstep(-.25, .2, d.y)); float a = max(d.y, .001); vec2 p = d.xz / a; c += vec3(16., 15., 13.) * step(.05, d.y) * max(box(abs(p.x), -.1, 1.5, .1) * box(abs(p.y), -.1, .16, .04), box(abs(p.y), -.1, 1.5, .1) * box(abs(p.x), -.1, .16, .04)); c += vec3(1.6, 1.7, 1.8) * box(d.y, .08, .5, .06) * (.3 + .7 * box(fract(az * .6366), .2, .55, .05)); }
  gl_FragColor = vec4(c, 1.); }`;
export function surround(r, kind) {
  const t = new T.WebGLRenderTarget(512, 256, { type: T.HalfFloatType, depthBuffer: false }), m = new T.ShaderMaterial({ uniforms: { kind: { value: kind } }, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: SKY, depthTest: false, depthWrite: false, toneMapped: false }), s = new T.Scene(), q = new T.Mesh(new T.PlaneGeometry(2, 2), m); q.frustumCulled = false; s.add(q); const was = r.getRenderTarget(); r.setRenderTarget(t); r.render(s, new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)); r.setRenderTarget(was); t.texture.mapping = 303; m.dispose(); q.geometry.dispose(); return t.texture;
}
