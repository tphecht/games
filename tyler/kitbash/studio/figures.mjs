// All 56 characters: a skeleton in a pose of its own, a body with clothes, a head, and how the hands hold what they came with.
// hold: R and L are [x, y, z] from the shoulder, then how the thing leans: forward, sideways, turned. up: the arm is already
// raised, so it needs less of a backswing. two: the lower hand from between the shoulders, for things held with both hands.
import { kingdom } from './kingdom.mjs';
import { dwarves } from './dwarves.mjs';
import { elves } from './elves.mjs';
import { wild } from './wild.mjs';
import { drakes } from './drakes.mjs';
import { orcs } from './orcs.mjs';
import { undead } from './undead.mjs';
import { fiends } from './fiends.mjs';
import { heroes } from './heroes.mjs';
export const FIGS = { ...kingdom, ...dwarves, ...elves, ...wild, ...drakes, ...orcs, ...undead, ...fiends, ...heroes };
