// Pictures of parts and miniatures, taken once and kept. One small hidden canvas takes them all.
import * as T from '../../violet/wildhearth/lib/three.js';
import { build, buildPart } from './models.js';
import { PARTS } from './parts.js';

let gl, scene, camera, mesh, key;
const album = new Map();
export const plastic = new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .02 });

export function lights(scene, shadow) {
  scene.add(new T.HemisphereLight('#eaf3ff', '#5c5a52', 1.5));
  const sun = new T.DirectionalLight('#fff1da', 2.6); sun.position.set(-3, 6, 5); scene.add(sun);
  const rim = new T.DirectionalLight('#9cc4ff', 1.3); rim.position.set(4, 3, -5); scene.add(rim);
  if (shadow) sun.castShadow = true;
  return sun;
}
function setup() {
  const c = document.createElement('canvas');
  gl = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: true, preserveDrawingBuffer: true });
  gl.toneMapping = T.NeutralToneMapping; gl.toneMappingExposure = 1.05;
  scene = new T.Scene(); key = lights(scene);
  camera = new T.PerspectiveCamera(22, 1, .1, 60);
  mesh = new T.Mesh(new T.BufferGeometry(), plastic); scene.add(mesh);
}
// Fits the camera to the thing in front of it
export function shoot(geometry, w, h, turn, tip) {
  if (!gl) setup();
  mesh.geometry.dispose(); mesh.geometry = geometry; mesh.rotation.set(0, 0, 0);
  gl.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  const dir = new T.Vector3(Math.sin(turn) * Math.cos(tip), Math.sin(tip), Math.cos(turn) * Math.cos(tip));
  const right = new T.Vector3(dir.z, 0, -dir.x).normalize(), up = new T.Vector3().crossVectors(dir, right);
  const p = geometry.attributes.position, v = new T.Vector3(); let [x0, x1, y0, y1, z1] = [1e9, -1e9, 1e9, -1e9, -1e9];
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const x = v.dot(right), y = v.dot(up); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); z1 = Math.max(z1, v.dot(dir)); }
  const tan = Math.tan(camera.fov * Math.PI / 360), far = Math.max((y1 - y0) / 2 / tan, (x1 - x0) / 2 / tan / camera.aspect) * 1.03;
  const mid = right.clone().multiplyScalar((x0 + x1) / 2).addScaledVector(up, (y0 + y1) / 2);
  key.position.copy(dir).multiplyScalar(5).addScaledVector(right, -3.4).add(new T.Vector3(0, 5, 0));
  camera.position.copy(mid).addScaledVector(dir, far + z1); camera.lookAt(mid);
  gl.render(scene, camera);
  return gl.domElement.toDataURL('image/webp', .9);
}
// The same camera, moved around by hand and drawn onto a canvas on the page
export function stage(m, canvas) {
  if (!gl) setup();
  const g = canvas.getContext('2d'), own = new T.Mesh(build(m), plastic); own.geometry.computeBoundingBox();
  const b = own.geometry.boundingBox, mid = new T.Vector3(0, (b.min.y + b.max.y) / 2, 0), tall = b.max.y - b.min.y, wide = 2 * Math.max(-b.min.x, b.max.x, -b.min.z, b.max.z);
  own.visible = false; scene.add(own);
  return {
    draw({ turn, tip, zoom }) {
      const d = Math.min(devicePixelRatio, 2), w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d); if (!w || !h) return;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      if (gl.domElement.width !== w || gl.domElement.height !== h) gl.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      const tan = Math.tan(camera.fov * Math.PI / 360), far = Math.max(tall * .62 / tan, wide * .5 / tan / camera.aspect) / zoom + wide * .3;
      const dir = new T.Vector3(Math.sin(turn) * Math.cos(tip), Math.sin(tip), Math.cos(turn) * Math.cos(tip));
      key.position.copy(dir).multiplyScalar(5).add(new T.Vector3(-dir.z * 3.4, 5, dir.x * 3.4));
      camera.position.copy(mid).addScaledVector(dir, far); camera.lookAt(mid.x, mid.y, mid.z); camera.setViewOffset(w, h, 0, h * .06, w, h);
      mesh.visible = false; own.visible = true; gl.render(scene, camera); own.visible = false; mesh.visible = true; camera.clearViewOffset();
      g.clearRect(0, 0, w, h); g.drawImage(gl.domElement, 0, 0);
    },
    end() { scene.remove(own); own.geometry.dispose(); },
  };
}
const VIEW = { weapon: [1.15, .12], head: [.5, .12], back: [Math.PI - .55, .15], base: [.4, .5], paint: [.35, .35], tool: [.25, .1] };
const TURN = { shield: .35, buckler: .5, knives: .3, crossbow: .75, cannon: .9, pistol: 1.25, longbow: 1.45, wings: Math.PI - .15, banner: .3, servo: .5, wand: .5, staff: .5, mace: .7 };
export function partPic(id) {
  if (!album.has(id)) { const [turn, tip] = VIEW[PARTS[id].kind]; album.set(id, shoot(buildPart(id), 300, 300, TURN[id] ?? turn, id === 'crossbow' ? .6 : tip)); }
  return album.get(id);
}
export const lookOf = m => [m.id, m.lv, m.weapon, m.head, m.back, m.base, m.paint].join('|');
export function miniPic(m, turn = .42) {
  const k = lookOf(m) + turn;
  if (!album.has(k)) album.set(k, shoot(build(m), 380, 420, turn, .2));
  return album.get(k);
}
// A character as it comes, for cards
export const unitPic = (id, lv = 1) => miniPic({ id, lv }, .42);
