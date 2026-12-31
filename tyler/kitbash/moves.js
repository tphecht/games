// How a miniature moves when it strikes. The miniature stays on its base: arms, wings and biting heads turn at their
// joints, the body twists a little, and arena.js makes the whole thing hop.
const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);

// How far along a blow is: 0 at rest, down to -1 when wound up, 1 at the moment it lands
export function swing(blows, i, t) {
  const b = blows[i]; if (!b) return 0;
  const gap = i ? b.t - blows[i - 1].t : 9, back = Math.min(3.6, gap * .55), snap = Math.min(.9, back * .35);
  if (t < b.t - back) return 0;
  if (t < b.t - snap) return -ease((t - b.t + back) / (back - snap));
  if (t < b.t) return -1 + 2 * ((t - b.t + snap) / snap) ** 1.5;
  return 1 - ease((t - b.t) / 1.6);
}

// Turns the joints. Returns what the body does along with them.
//   up on a piece: how far its weapon is raised already, so it needs less of a backswing and more of a blow.
//   tip: how far its point leans forward already.
//   active: the pieces that attack. Two of them take turns.
export function pose(arms, active, s, count, t, flap) {
  const out = { pitch: 0, twist: 0, crouch: 0, kick: .1, hop: 1 }, w0 = Math.max(0, -s), h0 = Math.max(0, s), turn = active.length > 1 ? active[count % 2] : active[0];
  for (const a of arms) {
    const r = a.mesh.rotation, p = a.mesh.position, k = a.k || -1, u = a.up || 0, level = 1 - Math.min(1, Math.max(0, a.tip || 0) / 1.4), w = w0 * (1 - u * .7), h = h0 * (1 + u * .35); let x = Math.sin(t * .35) * .035, y = 0, z = 0, dy = 0, dz = 0;
    if (a.move === 'wing') { const f = Math.sin(t * (flap > .5 ? 2.4 : .5)) * flap; r.set(0, k * (.1 + f * .5), k * (.05 + f * .55 + w * .3 - h * .3)); continue; }
    if (a !== turn) { // the other arm swings against it
      if (a.move === 'guard') { x = -w * .25 + h * .1; dz = w * .1; } else x += w * .45 - h * .5;
    } else switch (a.move) {
      case 'chop': x = w * -1.25 + h * 1.3; z = k * (w * .25 - h * .35); out.twist = k * (w * .38 - h * .4); out.pitch = h * .16 - w * .1; break;
      case 'whip': x = w * -1.7 + h * 1.35; out.twist = k * (w * .45 - h * .45); out.pitch = h * .16 - w * .12; break;
      case 'throw': x = w * -1.5 + h * 1.25; out.twist = k * (w * .5 - h * .45); out.pitch = h * .14 - w * .12; out.kick = -.12; break;
      case 'stab': x = a.tip > 2 ? w0 * -.4 + h * 1.1 : (w * .75 + h * 1.25) * (.12 + .88 * level); dz = h * .34 - w * .2; y = -k * h * .15; out.twist = k * (w * .4 - h * .5); out.pitch = h * .14; break;
      case 'thrust': x = (w * .85 + h * 1.12) * level; y = (w + h) * .5; dz = h * .42 - w * .26; out.twist = h * .25 - w * .3; out.pitch = h * .14; out.hop = .7; break;
      case 'sweep': x = w * .1 + h * .95; y = w * -.95 + h * 1.2; dy = h * -.05; out.twist = w * -.45 + h * .5; out.pitch = h * .1; break;
      case 'smash': x = w * -1.35 + h * 1.45; out.pitch = h * .24 - w * .16; out.crouch = w * -.02; out.twist = w * -.15 + h * .15; out.hop = 1.5; break;
      case 'punch': x = w * .4 - h * 1.05; dz = h * .5 - w * .22; out.twist = k * (w * .5 - h * .6); out.pitch = h * .12; break;
      case 'claw': x = w * -1.2 + h * .75; z = k * (w * .5 - h * .6); out.twist = k * (w * .45 - h * .5); out.pitch = h * .2 - w * .12; break;
      case 'bow': x = w * -.1; dz = h * -.06; out.twist = w * .16 - h * .05; out.pitch = w * -.12; out.kick = .07; break;
      case 'gun': x = h * -.42 + w * .06; dz = h * -.17; out.pitch = h * -.14 + w * .05; out.kick = a.id === 'cannon' ? .3 : .14; break;
      case 'cast': x = w * -.45 + h * .8; dy = w * .2; dz = h * .12; out.pitch = h * .13 - w * .13; out.kick = -.06; break;
      case 'bite': x = w * -.6 + h * .5; dy = w * .08 - h * .1; dz = h * .28 - w * .12; out.pitch = h * .14 - w * .12; break;
      case 'breath': x = w * -.55 + h * .3; dz = h * .14 - w * .1; out.pitch = h * .08 - w * .1; out.kick = .05; break;
      case 'guard': x = w * -.2; dz = h * .25 - w * .08; out.twist = k * (w * .3 - h * .4); break;
    }
    r.set(x, y, z, 'YXZ'); p.set(a.at[0], a.at[1] + dy, a.at[2] + dz);
  }
  return out;
}
