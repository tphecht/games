// Buying, moving and selling things, and changing the house itself.
import { el, pic, btn, toast, icon, $ } from './ui.js';
import * as Sound from './sound.js';
import { CATS, THINGS, BY, FLOORS, WALLS } from './catalog.js';
import { LOT, LANDS } from './sim.js';
import { KITS, TILE, kitPrice } from './rooms.js';
import { REALMS } from './realms.js';
import { TIPS } from './tales.js';
import { surfaceArt } from './house.js';

let G, tool = 'buy', cat = 0, hold = null, chosen = null, rect = null, room = -1, skin = 0, oldWalls = 'cut'; const pics = new Map();
const TINT = { bed: 1, grandbed: 1, hammock: 1, armchair: 1, sofa: 1, bowl: 1, basket: 1, rug: 1, hide: 1, banner: 1 }, TINTS = ['#7a4a58', '#7a3b32', '#a8642c', '#c79a3c', '#5b7a42', '#2f6a5e', '#3b5f86', '#4c4480', '#7c4a78', '#4a4f58'];
const thingPic = id => { if (!pics.has(id)) pics.set(id, G.W.picture({ thing: id }, 132, '#d8c69e')); return pics.get(id); };
const back = it => Math.round((it.k.price || 0) * .75);
export const Build = {
  on: false, setup(g) { G = g; },
  open(it) { if (Build.on) return; G.menuOff(); Build.on = true; tool = 'buy'; hold = chosen = null; room = -1; $('build').hidden = false; $('hud').hidden = true; G.W.grid.visible = true; oldWalls = G.W.mode; G.W.follow = null; if (it) choose(it); draw(); if (!G.S.flags.built) { G.S.flags.built = 1; toast(TIPS.build, 'hammer'); } },
  close() { if (!Build.on) return; drop(); $('toasts').replaceChildren(); Build.on = false; $('build').hidden = true; $('hud').hidden = false; G.W.grid.visible = false; G.W.setWalls(oldWalls); G.W.unghost(); G.W.sync(); G.strip(); G.coins(); G.save(); },
  escape() { if (hold || chosen || room >= 0) { drop(); chosen = null; room = -1; G.W.plate.visible = false; draw(); } else Build.close(); },
  turn() { if (hold?.kit) return; if (hold) { hold.r = (hold.r + 1) % 4; ghost(); } else if (chosen) turnIt(); },
  painting(i) { Build.open(); const art = G.S.art[i]; take('painting', { extra: { art }, art: i, price: 0 }); },
  // Fingers. down says whether this drag belongs to building; if not, the camera moves
  down(x, y, kind) { const p = G.W.floorAt(x, y); if (!p) return false; if (tool === 'room') { rect = { x0: tile(p[0], LOT.x0, LOT.x1), z0: tile(p[1], LOT.z0, LOT.z1), grow: G.S.roomAt(...p) }; rect.x1 = rect.x0; rect.z1 = rect.z0; area(); return true; } if (hold && (kind === 'mouse' || near(p))) { aim(p); return true; } return false; },
  hover(x, y) { const p = G.W.floorAt(x, y); if (p && hold) aim(p); }, drag(x, y) { const p = G.W.floorAt(x, y); if (!p) return; if (rect) { rect.x1 = tile(p[0], LOT.x0, LOT.x1); rect.z1 = tile(p[1], LOT.z0, LOT.z1); area(); } else if (hold) aim(p); },
  up(x, y, still) { if (rect) { makeRoom(); rect = null; return; } if (hold && still && hold.mouse) put(); }, cancel() { rect = null; G.W.plate.visible = false; },
  tap(x, y, kind) {
    const S = G.S, p = G.W.floorAt(x, y); if (!p) return; if (hold) { hold.mouse = kind === 'mouse'; aim(p); if (hold.mouse) put(); return; }
    if (tool === 'buy') { const h = G.W.pick(x, y, { actors: false }); if (h?.it && !h.it.k.mess) choose(h.it); else { chosen = null; G.W.plate.visible = false; draw(); } } else if (tool === 'door') door(p); else if (tool === 'floor' || tool === 'wall') { const r = S.roomAt(...p); if (r < 0) return toast('Tap inside a room.', 'house'); const q = S.rooms[r], cost = tool === 'floor' ? q.w * q.d : (q.w + q.d) * 2, key = tool === 'floor' ? 'f' : 'l'; if (q[key] === skin) return; if (!S.pay(cost)) return poor(); q[key] = skin; done(); } else if (tool === 'gone') { room = S.roomAt(...p); if (room >= 0) { const q = S.rooms[room]; G.W.area(q.x, q.z, q.w, q.d, false); } else G.W.plate.visible = false; draw(); }
  },
};
const tile = (v, min, max) => Math.max(min, Math.min(max - 1, Math.floor(v))), poor = () => { Sound.play('no'); toast('Not enough coins. Finish goals, sell the harvest, or turn on endless coins in the menu.', 'coin'); };
const near = p => { const [w, d] = size(hold.id, hold.r); return p[0] > hold.x - .8 && p[0] < hold.x + w + .8 && p[1] > hold.z - .8 && p[1] < hold.z + d + .8; };
const size = (id, r) => hold?.kit ? [hold.kit.w, hold.kit.d] : r % 2 ? [BY[id].d, BY[id].w] : [BY[id].w, BY[id].d];
function done() { Sound.play('build'); G.S.rebuild(); G.W.sync(); draw(); }
function takeKit(k) { if (!G.S.endless && G.S.coins < kitPrice(k)) return poor(); window.Reader?.say(`${k.name}. ${k.about}`); drop(); chosen = null; const v = G.W.want; hold = { kit: k, r: 0, x: Math.floor(v.x), z: Math.floor(v.z), price: kitPrice(k) }; nearest(v); v.x = hold.x + k.w / 2; v.z = hold.z + k.d / 2; v.dist = Math.max(v.dist, 15); ghost(); draw(); }
function drop() { if (hold?.from) G.W.hide(hold.from, false); hold = null; G.W.unghost(); G.W.plate.visible = false; }
function choose(it) { drop(); chosen = it; const [w, d] = G.S.size(it); G.W.area(it.x, it.z, w, d); draw(); }
function take(id, o = {}) { drop(); chosen = null; const v = G.W.want; hold = { id, r: o.r ?? 0, x: Math.floor(v.x), z: Math.floor(v.z), price: o.price ?? BY[id].price, ...o }; if (o.from) { hold.x = o.from.x; hold.z = o.from.z; G.W.hide(o.from, true); } else { nearest(v); const [w, d] = size(id, hold.r); v.x = hold.x + w / 2; v.z = hold.z + d / 2; } ghost(); draw(); }
// Start at the closest free place to the middle of the screen
const why = (x, z, r) => hold.kit ? G.S.kitWhy(hold.kit, x, z) : G.S.blocked(BY[hold.id], x, z, r, hold.from);
function nearest(v) {
  let best = 1e9; for (let r = 0; r < 4; r++) for (let z = LOT.z0; z < LOT.z1; z++) for (let x = LOT.x0; x < LOT.x1; x++) { const [w, d] = size(hold.id, r), far = Math.hypot(x + w / 2 - v.x, z + d / 2 - v.z) + r * .4; if (far < best && far < (hold.kit ? 40 : 14) && !why(x, z, r)) { best = far; hold.x = x; hold.z = z; hold.r = r; } }
}
function aim(p) { const [w, d] = size(hold.id, hold.r); hold.x = Math.max(LOT.x0, Math.min(LOT.x1 - w, Math.floor(p[0] - (w - 1) / 2))); hold.z = Math.max(LOT.z0, Math.min(LOT.z1 - d, Math.floor(p[1] - (d - 1) / 2))); ghost(); }
function ghost() { hold.why = why(hold.x, hold.z, hold.r); if (hold.kit) G.W.ghostKit(hold.kit, hold.x, hold.z, !hold.why); else G.W.ghostOf(hold.id, hold.x, hold.z, hold.r, !hold.why, hold.from ? { tint: hold.from.tint, art: hold.from.art } : hold.extra); const b = document.querySelector('#build .put'); if (b) b.classList.toggle('no', !!hold.why); }
function free(it) { for (const a of G.S.all) if (a.task?.target === it || a.task?.seat === it) G.S.stop(a); }
function settle() { const S = G.S; S.rebuild(); for (const a of S.all) if (!a.on && !S.walkable(Math.floor(a.x), Math.floor(a.z))) { if (a.task && !a.away) S.stop(a); [a.x, a.z] = S.freeSpot(a.x, a.z, 0); } }
function put() {
  const S = G.S, h = hold; if (h.why) { Sound.play('no'); return toast(h.why, 'blocked'); } if (h.from) { free(h.from); h.from.x = h.x; h.from.z = h.z; h.from.r = h.r; const it = h.from; drop(); settle(); done(); return choose(it); }
  if (!S.pay(h.price)) return poor(); if (h.kit) { S.placeKit(h.kit, h.x, h.z); drop(); settle(); done(); G.S.fx('sparkle', { x: h.x + h.kit.w / 2, z: h.z + h.kit.d / 2, y: 1, dir: 0 }, { big: 1 }); return toast(`The ${h.kit.name.toLowerCase()} is ready.`, h.kit.icon); } const it = S.place(h.id, h.x, h.z, h.r, h.extra); if (h.art !== undefined) S.art.splice(h.art, 1); S.count('bought'); const again = h.price && h.price <= 60; settle(); done(); if (again) { hold.x = h.x; hold.z = h.z; ghost(); } else { drop(); choose(it); }
}
function turnIt() { const S = G.S, it = chosen; for (let i = 1; i < 4; i++) { const r = (it.r + i) % 4; if (!S.blocked(it.k, it.x, it.z, r, it)) { free(it); it.r = r; settle(); done(); return choose(it); } } Sound.play('no'); toast('There is no room to turn it. Move it first.', 'blocked'); }
function sell() { const S = G.S, it = chosen; if (it.egg) return toast('There is an egg in it!', 'egg'); free(it); S.remove(it); S.earn(back(it)); if (it.k.id === 'painting') { S.art = [...(S.art || []), it.art].slice(-12); toast('The painting is with your treasures again.', 'palette'); } chosen = null; G.W.plate.visible = false; settle(); done(); Sound.play('coins'); }

// ---------- Rooms ----------
const span = () => ({ x: Math.min(rect.x0, rect.x1), z: Math.min(rect.z0, rect.z1), w: Math.abs(rect.x1 - rect.x0) + 1, d: Math.abs(rect.z1 - rect.z0) + 1 });
// Dragging out of a room makes that room bigger
function plan() { const S = G.S, q = S.rooms[rect.grow]; if (!q) { const r = span(); return { r, n: r.w * r.d, why: S.roomWhy(r) }; } const x = Math.min(q.x, rect.x1), z = Math.min(q.z, rect.z1), r = { x, z, w: Math.max(q.x + q.w, rect.x1 + 1) - x, d: Math.max(q.z + q.d, rect.z1 + 1) - z }; return { r, grow: rect.grow, n: r.w * r.d - q.w * q.d, why: S.roomWhy(r, rect.grow) }; }
function area() { const { r, n, why, grow } = plan(); G.W.area(r.x, r.z, r.w, r.d, !why); const t = document.querySelector('#build .tip'); if (t) t.textContent = why || (grow === undefined ? `${r.w} by ${r.d} squares, ${n * TILE} coins` : n ? `This room grows to ${r.w} by ${r.d} squares, ${n * TILE} coins` : 'Drag past the wall to make this room bigger.'); }
function makeRoom() {
  const S = G.S, { r, n, why, grow } = plan(); G.W.plate.visible = false; if (n < 1 || (grow === undefined && n < 2)) return; if (why) { Sound.play('no'); return toast(why, 'blocked'); } if (!S.pay(n * TILE)) return poor();
  if (grow === undefined) S.addRoom(r); else S.growRoom(grow, r); settle(); done(); toast(grow === undefined ? 'A new room, with a door. Tap a wall under Doors to change that.' : 'The room is bigger now.', 'door');
}
const blockedDoor = (o, x, z) => !G.S.doorOk(o, x, z);
function door(p) {
  const S = G.S, [x, z] = p, X = Math.floor(x), Z = Math.floor(z), c = [['h', X, Z, z - Z], ['h', X, Z + 1, Z + 1 - z], ['v', X, Z, x - X], ['v', X + 1, Z, X + 1 - x]].filter(([o, a, b]) => S.isWall(o, a, b)).sort((a, b) => a[3] - b[3])[0]; if (!c || c[3] > .75) return toast('Tap close to a wall.', 'wall'); const [o, a, b] = c, k = `${o},${a},${b}`, now = S.gaps[k], stuck = blockedDoor(o, a, b); let next = { undefined: 'd', d: 'a', a: 'w' }[now]; if (stuck && (next === 'd' || next === 'a')) { next = now === 'w' ? undefined : 'w'; toast('Furniture is in the way of a door, so this can only be a window.', 'window'); }
  if (next && !S.pay(next === 'a' ? 5 : 10)) return poor(); if (next) S.gaps[k] = next; else delete S.gaps[k]; settle(); done(); toast({ d: 'A door. Tap again for an open archway.', a: 'An archway. Tap again for a window.', w: 'A window. Tap again to close the wall.' }[next] || 'Just a wall again.', next === 'w' ? 'window' : next ? 'door' : 'wall');
}
function razed() { const S = G.S, q = S.rooms[room]; if (S.rooms.length < 2) return toast('The last room has to stay.', 'house'); S.rooms.splice(room, 1); S.earn(Math.round(q.w * q.d * TILE * .5)); room = -1; G.W.plate.visible = false; settle(); done(); }

const kitPic = k => { const id = 'kit-' + k.id; if (!pics.has(id)) pics.set(id, G.W.picture({ kit: k }, 240, '#b9c49a')); return pics.get(id); };
function buyLand(l) { const S = G.S; if (!S.buyLand(l.id)) return poor(); settle(); done(); Sound.play('good'); G.W.look(l.id === 'w' ? -4 : l.id === 'e' ? 31 : 12, l.id === 'n' ? -4 : 10, 20); toast(`${l.name} is yours now.`, l.icon); window.Reader?.say(`${l.name}. ${l.about}`); }

// ---------- The tray ----------
const TOOLS = [['buy', 'Things', 'chair'], ['kit', 'Ready rooms', 'home'], ['room', 'New room', 'expand'], ['land', 'More land', 'land'], ['door', 'Doors', 'door'], ['floor', 'Floors', 'floor'], ['wall', 'Walls', 'paint'], ['gone', 'Remove room', 'hammer']];
function setTool(t) { drop(); chosen = null; room = -1; skin = 0; tool = t; G.W.plate.visible = false; G.W.setWalls(t === 'buy' || t === 'floor' || t === 'wall' ? 'cut' : 'down'); draw(); }
function draw() {
  const S = G.S, b = $('build'), old = b.querySelector('.tray')?.scrollLeft || 0, sameCat = b.dataset.c === tool + cat; b.dataset.c = tool + cat; let mid;
  if (hold) mid = el('div.acts3', el('b', hold.kit ? hold.kit.name : BY[hold.id].name), btn('ok', hold.price ? `Put it here for ${hold.price}` : 'Put it here', put, { cls: 'put' }), !hold.kit && btn('turn', 'Turn', () => Build.turn()), btn('x', hold.from ? 'Leave it' : 'Cancel', () => { drop(); draw(); }));
  else if (chosen) { const it = chosen; mid = el('div.acts3', el('b', it.k.name), btn('move', 'Move', () => take(it.k.id, { from: it, r: it.r, price: 0 })), btn('turn', 'Turn', turnIt), TINT[it.k.id] && el('div.dots', TINTS.map(c => el('button.dot', { style: `background:${c}`, 'aria-label': 'Color', 'aria-pressed': String(it.tint === c), onclick: () => { it.tint = c; done(); } }))), it.k.fixed ? null : btn('sell', it.k.price ? `Sell for ${back(it)}` : 'Take down', sell), btn('x', 'Done', () => { chosen = null; G.W.plate.visible = false; draw(); })); }
  else if (room >= 0) mid = el('div.acts3', el('b', `This room, ${S.rooms[room].w} by ${S.rooms[room].d}`), btn('hammer', 'Remove it', razed), btn('x', 'Keep it', () => { room = -1; G.W.plate.visible = false; draw(); }));
  const tray = tool === 'buy' ? [el('div.cats', CATS.map((c, i) => el('button', { 'aria-pressed': String(i === cat), onclick: () => { cat = i; draw(); } }, pic(c.icon), el('span', c.name)))), el('div.tray', THINGS.filter(t => t.cat === CATS[cat].id && !t.hidden && !t.fixed).map(t => t.gift && !S.flags.hearts?.[t.gift] ? el('button.ware.shut', { onclick: () => toast(`Reach the end of the path in ${REALMS.find(q => q.id === t.gift).name.replace(/^The /, 'the ')} first.`, 'compass') }, thingPic(t.id), el('b', t.name), el('small', pic('lock'))) : el('button.ware' + (!S.endless && S.coins < t.price ? '.dear' : ''), { onclick: () => S.endless || S.coins >= t.price ? take(t.id) : poor(), 'aria-pressed': String(hold?.id === t.id) }, thingPic(t.id), el('b', t.name), el('small', pic('coin'), String(t.price)))))]
    : tool === 'kit' ? el('div.tray', KITS.map(k => el('button.ware.wide' + (!S.endless && S.coins < kitPrice(k) ? '.dear' : ''), { onclick: () => takeKit(k) }, kitPic(k), el('b', k.name), el('span', k.about), el('small', pic('coin'), String(kitPrice(k))))))
    : tool === 'land' ? el('div.tray', LANDS.map(l => { const mine = S.land.includes(l.id); return el('button.ware.wide' + (mine ? '.mine' : !S.endless && S.coins < l.price ? '.dear' : ''), { onclick: () => mine ? 0 : buyLand(l) }, el('div.scape.' + l.id, pic(l.icon)), el('b', l.name), el('span', l.about), el('small', pic(mine ? 'ok' : 'coin'), mine ? 'Yours' : String(l.price))); }))
    : tool === 'floor' || tool === 'wall' ? el('div.tray', (tool === 'floor' ? FLOORS : WALLS).map((f, i) => { const c = document.createElement('canvas'); c.width = c.height = 132; c.getContext('2d').drawImage(surfaceArt(tool === 'floor' ? 'f' : 'w', i), 0, 0, 132, 132); return el('button.ware', { onclick: () => { skin = i; draw(); }, 'aria-pressed': String(skin === i) }, c, el('b', f.name)); })) : null;
  const tip = { room: `Drag over free ground to add a room, or drag from inside a room past its wall to make it bigger. Each square costs ${TILE} coins.`, kit: 'Rooms with everything in them. Choose one, then tap where it should stand.', land: 'Buy the land beyond the fence.', door: 'Tap a wall: door, archway, window, or closed.', floor: 'Choose one, then tap a room.', wall: 'Choose one, then tap a room.', gone: 'Tap the room that has to go. What is in it stays.', buy: '' }[tool];
  b.replaceChildren(...[el('div.top', el('div.tools', TOOLS.map(([t, n, i]) => el('button.tool.wide', { 'aria-pressed': String(t === tool), onclick: () => setTool(t) }, pic(i), el('span', n)))), el('span.gap'), el('button.tool', { onclick: () => G.W.turn(Math.PI / 4), 'aria-label': 'Turn the camera', html: icon('turn') }), el('div.chip.coins', pic('coin'), el('b', S.endless ? '∞' : String(Math.floor(S.coins)))), el('button.go.finish', { onclick: Build.close }, 'Done')), mid, el('div.bottom' + (hold || chosen ? '.slim' : ''), tip && el('p.tip', tip), hold || chosen ? null : tray)].filter(Boolean)); const t = b.querySelector('.tray'); if (t && sameCat) t.scrollLeft = old; if (hold) ghost();
}
