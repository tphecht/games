// A line of advice for people who are new to the game. It looks at what you have and says what to watch for next.
import { UNITS, FACTIONS } from './units.js';
import { PARTS, PAINTS } from './parts.js';
import { BENCH, bonds, capOf, fits, isRanged, onBench, onField, paintCount, spare, wouldMerge } from './army.js';
import { store } from './net.js';

// On until the first finished game; the menu can switch it either way
export const tipsOn = () => (store.get('kitbash:tips') ?? 'on') === 'on';
export const turnTips = on => store.set('kitbash:tips', on ? 'on' : 'off');

export function draftTip(S) {
  const k = S.pick, n = {}; for (const id of new Set(S.army.map(m => m.id))) { const f = UNITS[id].faction; n[f] = (n[f] || 0) + 1; }
  const [f, most] = Object.entries(n).sort((a, b) => b[1] - a[1])[0] || [], here = S.pack.filter(p => p.id && p.id !== 'knife').map(p => p.id);
  const merge = here.find(id => wouldMerge(S.army, id)); if (merge) return `Another ${UNITS[merge].name} would complete a set and level it up.`;
  if (S.round === 1 && k === 1) return 'Each sprue has one rare, two uncommon and five common characters. Five of them will fight this round.';
  if (S.round === 4 && k === 1) return 'From now on every sprue holds a hero, with a spell that can turn a battle line around.';
  if (S.round === 1 && k === 2) return 'Two different characters of one faction already get a bonus. Copies don’t count for that, but three copies merge into a stronger one.';
  if (S.round === 1 && k === 3) return 'The round badge is a calling. Callings run across all factions, so a character from another faction can still help you.';
  if (S.again && S.round === 1) return 'You saw this sprue before. The gaps show what the others wanted, so you can guess their factions.';
  const far = S.army.filter(m => isRanged(m.id)).length; if (S.army.length > 3 && far > S.army.length * .6) return 'Most of your army shoots. Someone has to stand in front and take the hits.';
  if (most === 3 || most === 5) return `One more different ${FACTIONS[f].name} character reaches ${most + 1} and a better bonus.`;
  if (S.round > 1 && k === 1) return 'Tap a name at the top to see what someone brought to the last battle.';
  return '';
}

export function benchTip(S, army) {
  const n = spare(S.gear, army), loose = Object.keys(n).filter(id => n[id] > 0), on = onField(army), cap = capOf(S.round), idle = onBench(army);
  if (idle.length > BENCH) return `The bench holds ${BENCH}. Sell the ones you won’t need: tap one, then Sell.`;
  if (on.length < cap && idle.length) return `${cap} can fight this round. Move ${cap - on.length} more from the bench to the battlefield.`;
  const use = loose.find(id => on.some(m => !m[PARTS[id].kind] && fits(m, id))); if (use) return `${PARTS[use].name} is still lying around. Tap it, then a miniature with an empty slot.`;
  if (S.round === 1 && !S.gear.length) return 'Buy a part or two. Paint makes one miniature stronger, and more of the same paint adds a bonus.';
  if (on.some(m => isRanged(m.id) && m.cell < 6) && on.some(m => m.cell > 5)) return 'Archers and casters are safer in the back row, away from the enemy.';
  const b = bonds(on), low = on.find(m => on.some(o => o !== m && o.id === m.id)), other = low && idle.find(m => b.factions[UNITS[m.id].faction] && !on.some(o => o.id === m.id));
  if (other) return `Two ${UNITS[low.id].name}s count once for ${FACTIONS[UNITS[low.id].faction].name}. ${UNITS[other.id].name} on the bench would add to ${FACTIONS[UNITS[other.id].faction].name}.`;
  const p = Object.keys(PAINTS).find(p => paintCount(on, p) === 1 && S.shop.includes(p)); if (p) return `A second ${PAINTS[p].short} miniature would switch on the bonus for two.`;
  if (S.gold >= 5) return `You have ${S.gold} gold. Every 5 you keep earn 1 more next round, up to 3.`;
  return S.seats.filter(s => s.bot === null).length > 1 ? 'Looking good. Press “Ready for battle” when you are done.' : 'Looking good. Try a practice fight, or press “Ready for battle”.';
}

