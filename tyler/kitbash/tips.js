// A line of advice for people who are new to the game. It looks at what you have and says what to watch for next.
import { PARTS, PAINTS, PAINT_IDS } from './parts.js';
import { MAX_MINIS, leftover, handsOf, handsUsed } from './build.js';
import { store } from './net.js';

// On until the first finished game; the menu can switch it either way
export const tipsOn = () => (store.get('kitbash:tips') ?? 'on') === 'on';
export const turnTips = on => store.set('kitbash:tips', on ? 'on' : 'off');

export function draftTip(S) {
  const of = k => S.bits.filter(id => PARTS[id].kind === k), bodies = of('body'), arms = of('hand'), pots = of('paint');
  const need = arms.reduce((n, id) => n + PARTS[id].hands, 0), most = bodies.reduce((n, id) => n + PARTS[id].hands, 0) + 2 * Math.max(0, Math.min(3, MAX_MINIS - bodies.length));
  const count = PAINT_IDS.map(p => [p, pots.filter(x => x === p).length]).sort((a, b) => b[1] - a[1]), [color, n] = count[0], k = S.pick;
  if (S.round === 1 && k === 1) return 'You start with three Recruits and three clubs. Weapons, bodies and paint help most early on.';
  if (S.again && S.round === 1 && k === S.seats.length + 1) return 'You saw this sprue before. The gaps show what the others wanted, so you can guess what they are building.';
  if (need > most) return `Your weapons need ${need} hands and your best five bodies have ${most}. Look for bodies or other parts.`;
  if (!arms.length && k > 2) return 'You only have wooden clubs. Look for a weapon.';
  if (!bodies.length && k > 3) return 'You can field five miniatures and only have three Recruits. Look for bodies.';
  if (!pots.length && k > 3) return 'You have no paint yet. One pot covers two miniatures and makes both stronger.';
  if (n === 1 && pots.length === 1) return `You have one pot of ${PAINTS[color].name}. A second pot unlocks its strongest bonus, for four miniatures painted alike.`;
  if (n >= 1) return `Parts with a ${PAINTS[color].short} extra are worth more to you now. They light up on the sprue.`;
  return S.round === 1 ? 'Heads, backs and bases fill the empty slots of your miniatures. They can wait until the end of a sprue.' : '';
}

export function benchTip(band, bits) {
  const left = leftover(bits, band), has = k => Object.keys(left).some(id => left[id] > 0 && PARTS[id].kind === k);
  if (!band.length) return 'Tap “Build for me” for a good start, then change what you like. Or tap a body, then an empty spot above.';
  if (band.length < MAX_MINIS && has('body')) return `You have ${band.length} of five miniatures. Add another body.`;
  if (band.some(m => !m.hands.length) && has('hand')) return 'Somebody has empty hands. Give them a weapon.';
  if (has('paint') && band.some(m => !m.paint)) return 'You still have paint. Each pot covers two miniatures.';
  if (band.some(m => m.hands.some(h => PARTS[h].range > 2) && m.cell < 5) && band.some(m => m.cell >= 5)) return 'Bows, guns and staffs are safer in the back. Tap a miniature, then a place on the board.';
  if (band.some(m => handsUsed(m) < handsOf(m)) && has('hand')) return 'There is a free hand left, and a weapon in the box.';
  return 'Looking good. Try “Practice fight”, or press “Ready for battle”.';
}
