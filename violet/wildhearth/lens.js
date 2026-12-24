// What happens between drawing and looking: light that glows, soft shade in corners, and the looks of the camera.
// The picture is drawn into memory first and goes through a few small steps on its way to the screen.
import * as T from './lib/three.js';

const VERT = 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const pass = (uniforms, frag, o = {}) => new T.ShaderMaterial({ uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, x]) => [k, { value: x }])), vertexShader: VERT, fragmentShader: 'varying vec2 v;\n' + frag, depthTest: false, depthWrite: false, toneMapped: false, ...o });
// Looks for photographs: tint of the light, tint of the dark, how much color, how much contrast, grain, dark edges
export const LOOKS = [
  { name: 'As it is', c: ['#ffffff', '#000000', 1, 1, 0, .16] }, { name: 'Golden evening', c: ['#ffe2ae', '#2a1008', 1.12, 1.05, 0, .3] }, { name: 'Moonlight', c: ['#bcd0ff', '#060a28', .75, 1.08, 0, .38] },
  { name: 'Old storybook', c: ['#ffe9c4', '#241405', .3, .96, .07, .42] }, { name: 'Dream', c: ['#ffe4f4', '#2a1a3a', 1.1, .88, 0, .2] }, { name: 'Wild and bright', c: ['#ffffff', '#000000', 1.4, 1.12, 0, .16] }, { name: 'Ink', c: ['#ffffff', '#000000', 0, 1.22, .05, .34] },
];

export class Lens {
  constructor(r) {
    this.r = r; this.w = this.h = 0; this.look = 0; this.blur = 0; this.focus = 12; this.reach = .5; this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.scene = new T.Scene(); this.quad = new T.Mesh(new T.PlaneGeometry(2, 2), null); this.quad.frustumCulled = false; this.scene.add(this.quad);
    this.bright = pass({ t: null, px: new T.Vector2() }, 'uniform sampler2D t; uniform vec2 px; vec3 ok(vec3 q) { float s = q.r + q.g + q.b; return s >= 0. && s < 1e4 ? min(q, vec3(6.)) : vec3(0.); } void main() { vec3 c = vec3(0.); for (int x = -1; x < 2; x += 2) for (int y = -1; y < 2; y += 2) { vec3 q = ok(texture2D(t, v + vec2(x, y) * px).rgb); c += q / (1. + max(q.r, max(q.g, q.b)) * .4); } c *= .25; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(.62, 1.15, l), 1.); }');
    this.down = pass({ t: null, px: new T.Vector2() }, 'uniform sampler2D t; uniform vec2 px; void main() { vec3 c = texture2D(t, v).rgb * 4.; for (int x = -1; x < 2; x += 2) for (int y = -1; y < 2; y += 2) c += texture2D(t, v + vec2(x, y) * px).rgb; gl_FragColor = vec4(c / 8., 1.); }');
    this.up = pass({ t: null, px: new T.Vector2() }, 'uniform sampler2D t; uniform vec2 px; void main() { vec3 c = vec3(0.); c += texture2D(t, v + vec2(-2., 0.) * px).rgb + texture2D(t, v + vec2(2., 0.) * px).rgb + texture2D(t, v + vec2(0., 2.) * px).rgb + texture2D(t, v + vec2(0., -2.) * px).rgb; c += 2. * (texture2D(t, v + vec2(-1., 1.) * px).rgb + texture2D(t, v + vec2(1., 1.) * px).rgb + texture2D(t, v + vec2(1., -1.) * px).rgb + texture2D(t, v + vec2(-1., -1.) * px).rgb); gl_FragColor = vec4(c / 12., 1.); }', { blending: T.AdditiveBlending, transparent: true });
    // Shade where things stand close together: looks at the depth around every point
    this.shade = pass({ d: null, inv: new T.Matrix4(), px: new T.Vector2(), reach: .5, size: 1, far: 100 }, `uniform sampler2D d; uniform mat4 inv; uniform vec2 px; uniform float reach, size, far;
      vec3 at(vec2 p) { vec4 q = inv * vec4(p * 2. - 1., texture2D(d, p).r * 2. - 1., 1.); return q.xyz / q.w; }
      void main() { vec3 p = at(v); if (-p.z > far) { gl_FragColor = vec4(1.); return; } vec3 dx1 = at(v + vec2(px.x, 0.)) - p, dx2 = p - at(v - vec2(px.x, 0.)), dy1 = at(v + vec2(0., px.y)) - p, dy2 = p - at(v - vec2(0., px.y)); vec3 n = normalize(cross(abs(dx1.z) < abs(dx2.z) ? dx1 : dx2, abs(dy1.z) < abs(dy2.z) ? dy1 : dy2));
        float turn = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))) * 6.283, a = 0., R = min(size * reach / -p.z, .12);
        for (int i = 0; i < 12; i++) { float k = (float(i) + .5) / 12., r = turn + float(i) * 2.4; vec2 o = vec2(cos(r), sin(r) * px.y / px.x) * R * k; vec3 q = at(v + o) - p; float l = length(q); a += max(0., dot(n, q) / (l + .0001) - .12) * smoothstep(reach * 1.6, reach * .3, l); }
        gl_FragColor = vec4(vec3(clamp(1.06 - a / 12. * 2.3, 0., 1.)), 1.); }`);
    this.soften = pass({ t: null, px: new T.Vector2() }, 'uniform sampler2D t; uniform vec2 px; void main() { float c = 0.; for (int x = -2; x < 2; x++) for (int y = -2; y < 2; y++) c += texture2D(t, v + (vec2(x, y) + .5) * px).r; gl_FragColor = vec4(vec3(c / 16.), 1.); }');
    this.last = pass({ t: null, glow: null, ao: null, d: null, inv: new T.Matrix4(), px: new T.Vector2(), strong: .5, dim: 1, blur: 0, focus: 10, lit: new T.Color('#fff'), low: new T.Color('#000'), sat: 1, con: 1, grain: 0, edge: .16, seed: 0 }, `uniform sampler2D t, glow, ao, d; uniform mat4 inv; uniform vec2 px; uniform float strong, dim, blur, focus, sat, con, grain, edge, seed; uniform vec3 lit, low;
      float dist(vec2 p) { vec4 q = inv * vec4(p * 2. - 1., texture2D(d, p).r * 2. - 1., 1.); return -q.z / q.w; }
      void main() { vec3 c = texture2D(t, v).rgb; float o = mix(1., texture2D(ao, v).r, dim);
        if (blur > 0.) { float z = dist(v), k = clamp(abs(z - focus) / (focus * .55 + 1.) - .12, 0., 1.) * blur; vec3 s = c; float w = 1.; for (int i = 0; i < 28; i++) { float a = float(i) * 2.4, r = sqrt((float(i) + .5) / 28.); vec2 q = v + vec2(cos(a), sin(a)) * r * px * 15. * k; float zq = dist(q), kq = clamp(abs(zq - focus) / (focus * .55 + 1.) - .12, 0., 1.) * blur, g = zq > z + .4 ? 1. : clamp(kq * 1.5, 0., 1.) + .02; s += min(texture2D(t, q).rgb, vec3(4.)) * g; w += g; } c = s / w; o = mix(o, 1., k); }
        c = c * mix(vec3(.30, .26, .34) * (1. - o) + o, vec3(1.), clamp(max(c.r, max(c.g, c.b)) - 1., 0., 1.)) + texture2D(glow, v).rgb * strong;
        gl_FragColor = vec4(c * 1.1, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        vec3 q = gl_FragColor.rgb; float l = dot(q, vec3(.3, .59, .11)); q = mix(vec3(l), q, sat); q = (q - .5) * con + .5; q = mix(low, vec3(1.), q) * lit; vec2 e = (v - .5) * vec2(1.05, 1.); q *= 1. - edge * smoothstep(.12, .56, dot(e, e) * 1.6); if (grain > 0.) q += (fract(sin(dot(gl_FragCoord.xy + seed, vec2(12.9898, 78.233))) * 43758.5453) - .5) * grain; gl_FragColor.rgb = q; }`, { toneMapped: true });
  }
  size(w, h) {
    if (w === this.w && h === this.h) return; this.w = w; this.h = h; for (const t of [this.full, this.half, this.half2, ...(this.steps || [])]) t?.dispose(); this.full?.depthTexture?.dispose(); const hdr = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false };
    this.full = new T.WebGLRenderTarget(w, h, { ...hdr, depthBuffer: true, samples: 4 }); const d = this.full.depthTexture = new T.DepthTexture(w, h); d.type = T.UnsignedIntType; this.half = new T.WebGLRenderTarget(Math.ceil(w / 2), Math.ceil(h / 2), { depthBuffer: false }); this.half2 = this.half.clone(); this.steps = []; for (let i = 1, a = w / 2, b = h / 2; i < 7 && Math.min(a, b) > 8; i++, a /= 2, b /= 2) this.steps.push(new T.WebGLRenderTarget(Math.ceil(a), Math.ceil(b), hdr));
  }
  go(mat, to, set) { for (const k in set) { const u = mat.uniforms[k]; if (u.value?.isVector2) u.value.set(...set[k]); else if (u.value?.isMatrix4) u.value.copy(set[k]); else u.value = set[k]; } this.quad.material = mat; this.r.setRenderTarget(to); this.r.render(this.scene, this.cam); }
  // shade: also the soft shade in corners. It costs the most.
  draw(scene, cam, shade = true) {
    const r = this.r, s = r.getDrawingBufferSize(new T.Vector2()); this.size(s.x, s.y); r.setRenderTarget(this.full); r.clear(); r.render(scene, cam); const depth = this.full.depthTexture, auto = r.autoClear, inv = cam.projectionMatrixInverse; r.autoClear = false;
    if (shade) { this.go(this.shade, this.half, { d: depth, inv, px: [2 / this.w, 2 / this.h], reach: this.reach, size: 1 / Math.tan(cam.fov * Math.PI / 360) * .5 / cam.aspect, far: this.reach * 190 }); this.go(this.soften, this.half2, { t: this.half.texture, px: [2 / this.w, 2 / this.h] }); }
    this.go(this.bright, this.steps[0], { t: this.full.texture, px: [1 / this.w, 1 / this.h] }); for (let i = 1; i < this.steps.length; i++) { const f = this.steps[i - 1]; this.go(this.down, this.steps[i], { t: f.texture, px: [1 / f.width, 1 / f.height] }); } for (let i = this.steps.length - 1; i > 0; i--) { const f = this.steps[i]; this.go(this.up, this.steps[i - 1], { t: f.texture, px: [.5 / f.width, .5 / f.height] }); }
    const c = LOOKS[this.look].c; this.last.uniforms.lit.value.set(c[0]).convertLinearToSRGB(); this.last.uniforms.low.value.set(c[1]).convertLinearToSRGB(); this.go(this.last, null, { t: this.full.texture, glow: this.steps[0].texture, ao: this.half2.texture, d: depth, inv, px: [1 / this.w * this.h / 800, 1 / 800], strong: this.look === 4 ? .75 : .34, dim: shade ? .9 : 0, blur: this.blur, focus: this.focus, sat: c[2], con: c[3], grain: c[4], edge: c[5], seed: performance.now() % 1000 }); r.autoClear = auto;
  }
}
