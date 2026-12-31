// Battlefields. Rounds three and five are fought on one with its own rule, the same for everybody. All are known from
// the start, so what a part or a character is worth changes from game to game. fx says what a miniature gets there.
import { UNITS } from './units.js';

const melee = m => UNITS[m.id].range <= 2, bare = m => !m.weapon && !m.head && !m.back && !m.base && !m.paint;
const slots = m => ['weapon', 'head', 'back', 'base', 'paint'].filter(k => m[k]).length;
export const FIELDS = {
  plain: { name: 'Open Field', words: 'No surprises. The best army wins.', fx: () => ({}) },
  fog: { name: 'Morning Fog', words: 'Everyone who fights from a distance deals 30% less damage.', fx: () => ({ shot: -30 }) },
  bramble: { name: 'Bramble Field', words: 'Everyone deals 8 damage back to melee attackers.', fx: () => ({ thorns: 8 }) },
  spring: { name: 'Healing Springs', words: 'Miniatures with a base part heal 8 health a second.', fx: m => m.base ? { regen: 8 } : {} },
  contest: { name: 'Painting Contest', words: 'Painted miniatures get +20% health and damage.', fx: m => m.paint ? { dmg: 20, hpPct: 20 } : {} },
  sprue: { name: 'Fresh off the Sprue', words: 'Miniatures without any parts or paint get +40% health and damage.', fx: m => bare(m) ? { dmg: 40, hpPct: 40 } : {} },
  grave: { name: 'Old Graveyard', words: 'Miniatures with a head part get back up once with 30% health.', fx: m => m.head ? { revive: 30 } : {} },
  skirmish: { name: 'Skirmish', words: 'Common characters get +25% health and damage.', fx: m => UNITS[m.id].rarity === 1 ? { dmg: 25, hpPct: 25 } : {} },
  siege: { name: 'Siege', words: 'Miniatures with a weapon part get +30% damage.', fx: m => m.weapon ? { dmg: 30 } : {} },
  show: { name: 'Best in Show', words: 'Miniatures with three or more parts, paint included, get +35% health and damage.', fx: m => slots(m) > 2 ? { hpPct: 35, dmg: 35 } : {} },
  duel: { name: 'Fencing School', words: 'Everyone who fights hand to hand attacks 25% faster.', fx: m => melee(m) ? { haste: 25 } : {} },
};
export function drawFields(r) {
  const deck = Object.keys(FIELDS).filter(f => f !== 'plain'), draw = () => deck.splice(r() * deck.length | 0, 1)[0];
  return ['plain', 'plain', draw(), 'plain', draw()];
}
