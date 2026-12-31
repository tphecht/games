// Battlefields. Each round is fought on one, the same for everybody, and all three are known from the start,
// so what a part is worth changes from game to game. fx says what a miniature gets there.
import { PARTS } from './parts.js';

const bodyOf = m => PARTS[m.body];
export const FIELDS = {
  plain: { name: 'Open Field', words: 'No surprises. The best warband wins.', fx: () => ({}) },
  fog: { name: 'Morning Fog', words: 'Bows, guns and staffs reach 2 places less, but never under 3.', fx: () => ({ reach: -2 }) },
  bramble: { name: 'Bramble Field', words: 'Everyone deals 5 damage back to melee attackers.', fx: () => ({ thorns: 5 }) },
  spring: { name: 'Healing Springs', words: 'Everyone heals 4 health a second.', fx: () => ({ regen: 4 }) },
  contest: { name: 'Painting Contest', words: 'Painted miniatures get +15% health and damage.', fx: m => m.paint ? { dmg: 15, hpPct: 15 } : {} },
  sprue: { name: 'Fresh off the Sprue', words: 'Unpainted miniatures get +35% health and damage.', fx: m => m.paint ? {} : { dmg: 35, hpPct: 35 } },
  grave: { name: 'Old Graveyard', words: 'Everyone gets +6% damage for every fallen miniature.', fx: () => ({ gore: 6 }) },
  skirmish: { name: 'Skirmish', words: 'Bodies that start under 160 health get +25% damage.', fx: m => bodyOf(m).hp < 160 ? { dmg: 25 } : {} },
  siege: { name: 'Siege', words: 'Miniatures holding a two-handed weapon get +20% damage.', fx: m => m.hands.some(h => PARTS[h].hands === 2) ? { dmg: 20 } : {} },
  show: { name: 'Best in Show', words: 'Miniatures with every slot filled get +25% health and damage.', fx: () => ({ full: 25 }) },
  stand: { name: 'Last Stand', words: 'Everyone gets +40% damage below half health.', fx: () => ({ rage: 40 }) },
};
// The first round is always plain, the other two are drawn
export function drawFields(r) {
  const deck = Object.keys(FIELDS).filter(f => f !== 'plain'), out = ['plain'];
  while (out.length < 3) out.push(deck.splice(r() * deck.length | 0, 1)[0]);
  return out;
}
