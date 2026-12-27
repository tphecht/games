// What all things share: the light, the haze, the wind, the snow. Each value is one object, so changing it changes it everywhere.
import * as T from './lib/three.js';
const u = value => ({ value });
export const U = {
  time: u(0), sunDir: u(new T.Vector3(.4, .8, .3)), sunCol: u(new T.Color('#fff')), fogA: u(new T.Color('#b9cbd8')), fogB: u(new T.Color('#f2d9b0')), fogDen: u(.0011), fogLow: u(0), wind: u(new T.Vector2(1, .3)), snow: u(0), wet: u(0), autumn: u(0), spring: u(0), night: u(0), scent: u(0), noise: u(null), you: u(new T.Vector3()), cloud: u(.4),
};

// Soft noise that repeats: four kinds, one in each color
export function makeNoise(n = 256) {
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, d = new Uint8Array(n * n * 4);
  const layer = cells => { const g = Array.from({ length: cells * cells }, rnd); return (x, y) => { const u = x / n * cells, v = y / n * cells, i = u | 0, j = v | 0, a = u - i, b = v - j, A = a * a * (3 - 2 * a), B = b * b * (3 - 2 * b), at = (p, q) => g[(q % cells) * cells + p % cells]; return (at(i, j) * (1 - A) + at(i + 1, j) * A) * (1 - B) + (at(i, j + 1) * (1 - A) + at(i + 1, j + 1) * A) * B; }; };
  const sum = (...c) => { const l = c.map(layer); return (x, y) => l.reduce((a, f, i) => a + f(x, y) * .5 ** i, 0) / (2 - .5 ** (l.length - 1)); }, L = [sum(4, 8, 16, 32, 64), sum(16, 32, 64), sum(64, 128), null];
  for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++) { for (let k = 0; k < 3; k++) d[i++] = Math.max(0, Math.min(255, ((L[k](x, y) - .5) * 1.5 + .5) * 255)); d[i++] = rnd() * 255; }
  const t = new T.DataTexture(d, n, n, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return U.noise.value = t;
}

// Haze that takes the color of the sky behind it, warmer towards the sun, thicker in low places. In place of the plain fog of three.js.
T.ShaderChunk.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vFog;\n#endif';
T.ShaderChunk.fog_vertex = '#ifdef USE_FOG\nvFog = (vec4(mvPosition.xyz, 0.) * viewMatrix).xyz;\n#endif';
T.ShaderChunk.fog_pars_fragment = `#ifdef USE_FOG
uniform vec3 fogColor; varying vec3 vFog;
#ifndef AIR
#define AIR
uniform vec3 fogA, fogB, sunDir; uniform float fogDen, fogLow, scentOn;
#endif
vec3 haze(vec3 c, vec3 v) { float d = length(v), up = v.y / max(d, 1.), low = 1. + fogLow * exp(-max(0., cameraPosition.y + v.y * .6) * .06) * 5.; float f = 1. - exp(-pow(d * fogDen * low, 1.35)); float s = pow(max(0., dot(v / max(d, .01), sunDir)), 6.); c = mix(c, vec3(dot(c, vec3(.3, .6, .1))) * vec3(.72, .8, .95), scentOn * .82); return mix(c, mix(fogA, fogB, s) * mix(1., .75, scentOn), clamp(f, 0., 1.)); }
#endif`;
T.ShaderChunk.fog_fragment = '#ifdef USE_FOG\ngl_FragColor.rgb = haze(gl_FragColor.rgb, vFog);\n#endif';
export const FOG = new T.Color('#fff');
export const airUniforms = { fogA: U.fogA, fogB: U.fogB, sunDir: U.sunDir, fogDen: U.fogDen, fogLow: U.fogLow, scentOn: U.scent, time: U.time, wind: U.wind, snow: U.snow, wet: U.wet, autumn: U.autumn, spring: U.spring, night: U.night, noiseT: U.noise, sunCol: U.sunCol, you: U.you };
// Adds our own lines to a standard material. edit gets the shader and may add uniforms of its own.
export function weave(mat, key, uniforms, edit) {
  mat.onBeforeCompile = s => { Object.assign(s.uniforms, airUniforms, uniforms); edit(s); mat.userData.shader = s; }; mat.customProgramCacheKey = () => key; return mat;
}
export const swap = (s, stage, pairs) => { for (const [a, b] of pairs) { if (!s[stage].includes(a)) throw new Error('Not in shader: ' + a); s[stage] = s[stage].replace(a, b); } };
