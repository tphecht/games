// Battlefields. Each round is fought on one, the same for everybody, and all three are known from the start,
// so what a part is worth changes from game to game. fx says what a miniature gets there.
import { PARTS } from './parts.js';

const bodyOf = m => PARTS[m.body];
export const FIELDS = {
  plain: { name: 'Open Field', words: 'No surprises. The best warband wins.', fx: () => ({}) },
  fog: { name: 'Morning Fog', words: 'Bows, guns and staffs deal 30% less damage.', fx: () => ({ shot: -30 }) },
  bramble: { name: 'Bramble Field', words: 'Everyone deals 8 damage back to melee attackers.', fx: () => ({ thorns: 8 }) },
  spring: { name: 'Healing Springs', words: 'Miniatures with a base heal 6 health a second.', fx: m => m.base ? { regen: 6 } : {} },
  contest: { name: 'Painting Contest', words: 'Painted miniatures get +15% health and damage.', fx: m => m.paint ? { dmg: 15, hpPct: 15 } : {} },
  sprue: { name: 'Fresh off the Sprue', words: 'Unpainted miniatures get +30% health and damage.', fx: m => m.paint ? {} : { dmg: 30, hpPct: 30 } },
  grave: { name: 'Old Graveyard', words: 'Miniatures with a head part get back up once with 35% health.', fx: m => m.head ? { revive: 35 } : {} },
  skirmish: { name: 'Skirmish', words: 'Bodies that start under 160 health get +35% damage.', fx: m => bodyOf(m).hp < 160 ? { dmg: 35 } : {} },
  siege: { name: 'Siege', words: 'Miniatures holding a two-handed weapon get +20% damage.', fx: m => m.hands.some(h => PARTS[h].hands === 2) ? { dmg: 20 } : {} },
  show: { name: 'Best in Show', words: 'Miniatures with every slot filled get +25% health and damage.', fx: () => ({ full: 25 }) },
  duel: { name: 'Fencing School', words: 'Miniatures holding two or more weapons attack 25% faster.', fx: m => m.hands.length > 1 ? { haste: 25 } : {} },
};
// The first round is always plain, the other two are drawn
export function drawFields(r) {
  const deck = Object.keys(FIELDS).filter(f => f !== 'plain'), out = ['plain'];
  while (out.length < 3) out.push(deck.splice(r() * deck.length | 0, 1)[0]);
  return out;
}
