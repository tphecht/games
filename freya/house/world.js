// The picture of the house: Violet's world, painted in Freya's colors.
import { candy, T } from './looks.js';
import { World } from '../../violet/wildhearth/world.js';
import { LOT } from '../../violet/wildhearth/sim.js';

const GREEN = ['appletree', 'pine', 'birch', 'flowers', 'hedge', 'planter', 'fern'];
export class Dollhouse extends World {
  constructor(canvas) { super(canvas); this.r.toneMappingExposure = 1.08; this.setQuality(2); this.want.yaw = this.view.yaw = .32; this.tilt = -.1; }
  lay() { const was = this.laid; super.lay(); if (this.laid !== was) { this.outdoors.traverse(m => { if (m.isInstancedMesh) candy(m.geometry, 'tree'); else if (m.isMesh) candy(m.geometry, m.material.map ? 'ground' : 'trim'); }); candy(this.grass.geometry, 'tree'); } }
  paintAll(g, kind) { g.traverse(m => { if (m.isMesh) candy(m.geometry, kind); }); }
  makeThing(it, key) { const t = super.makeThing(it, key); this.paintAll(t.g, GREEN.includes(it.k.id) ? 'tree' : 'thing'); if (it.gift) t.fresh = 1; return t; }
  replan() { this.quad = ''; super.replan(); }
  face() { const q = this.quad; super.face(); if (q !== this.quad) this.house.traverse(m => { if (m.isMesh && !m.material.map && !m.material.transparent) candy(m.geometry, 'trim'); }); }
  live(dt, speed) {
    super.live(dt, speed);
    for (const a of this.S.people) { // children are shorter than the people these poses were made for
      const v = this.actors.get(a.id); if (!v) continue; const m = v.body.mesh, s = m.scale.y;
      if (a.riding) m.position.y += (1 - s) * v.body.bone.hips.position.y; else if (a.asleep) { m.position.x -= Math.sin(v.dir) * .12; m.position.z -= Math.cos(v.dir) * .12; }
      if (a.on?.k === 'sit' && !a.riding) m.position.y += .07;
    }
    for (const a of this.S.pets) if (a.held) { const v = this.actors.get(a.id); if (v) v.body.mesh.position.y -= .14; }
  }
  // What is under the finger, leaving out the one who is being carried
  under(x, y, not) { const v = not && this.actors.get(not.id), was = v?.body.mesh.visible; if (v) v.body.mesh.visible = false; const hit = this.pick(x, y); if (v) v.body.mesh.visible = was; return hit; }
  picture(what, size, back) { if (what.look) what = { ...what, o: { ...what.o, portrait: what.whole ? 'whole' : 'face' } }; return super.picture(what, size, back); }
  portraits(n) { if (!this.jobs.length) return; const w = this.jobs[0].what; if (w.thing) this.dye(w.thing); super.portraits(w.thing ? 1 : n); }
  dye() {}
}
export { T, LOT };
