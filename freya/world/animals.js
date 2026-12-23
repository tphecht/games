// What the animals are made of. Small animals share one shape with different ears, noses and tails.
// The unicorn and giraffe grew out of the ones in Unicorn Adventure.
import { E, O, R, P, L, G, star, tint, many } from './gfx.js';

const D = '#2a1840';
const cheek = (x, y, r = 9) => E(x, y, r, r * .65, '#ff7fa8', 'opacity=".45"');
export const roundEye = (x, y, r, iris = '#4b2a3b') => E(x, y, r * .85, r, D) + E(x, y + r * .25, r * .58, r * .6, iris) + O(x + r * .28, y - r * .38, r * .34, '#fff') + O(x - r * .3, y + r * .4, r * .16, '#fff');
const shut = (x, y, r) => L(`M${x - r} ${y}q${r} ${r * .8} ${r * 2} 0`, D, r * .38);
const glad = (x, y, r) => L(`M${x - r} ${y + r * .3}q${r} ${-r * 1.2} ${r * 2} 0`, D, r * .38);

export const CRITTERS = {
  cat: { col: '#ffb86b', belly: '#fff0dc', iris: '#4f9a4a', cry: 'meow', head: c => P('M-46-122L-44-164L-14-142Z', c) + P('M46-122L44-164L14-142Z', c) + P('M-39-132L-38-152L-22-140Z', '#ffa9b8') + P('M39-132L38-152L22-140Z', '#ffa9b8') + E(0, -108, 49, 42, c) + L('M-10-148L-8-134M0-150V-133M10-148L8-134', tint(c, -.2), 5),
    nose: P('M-6-97H6L0-90Z', '#ff7fa8') + L('M-56-98L-38-95M-56-88L-38-89M56-98L38-95M56-88L38-89', '#fff', 2.4), tail: c => L('M30-20C76-10 78-60 58-74', c, 15) },
  puppy: { col: '#d9a066', belly: '#fff0dc', iris: '#5a3418', cry: 'woof', head: c => E(0, -108, 47, 42, c) + P('M-34-146C-74-156-80-104-62-84C-46-82-38-106-32-128Z', tint(c, -.3)) + P('M34-146C74-156 80-104 62-84C46-82 38-106 32-128Z', tint(c, -.3)) + P('M-10-149Q0-154 10-149L14-108Q0-92-14-108Z', '#fff0dc') + E(0, -90, 22, 16, '#fff0dc'),
    nose: E(0, -98, 9, 6.5, '#3a2430'), tail: c => L('M32-26C62-28 66-50 62-62', c, 14) },
  bunny: { col: '#f1e6ef', belly: '#fff', iris: '#8a5a7b', cry: 'squeak', head: c => P('M-30-134C-50-206-28-228-14-216C2-200-4-162-6-140Z', c) + P('M30-134C50-206 28-228 14-216C-2-200 4-162 6-140Z', c) + P('M-24-142C-36-190-26-208-18-204C-8-194-10-160-12-144Z', '#ffb3c8') + P('M24-142C36-190 26-208 18-204C8-194 10-160 12-144Z', '#ffb3c8') + E(0, -108, 46, 40, c),
    nose: P('M-6-98H6L0-91Z', '#ff7fa8') + R(-6, -84, 12, 9, 2, '#fff'), tail: () => O(40, -26, 15, '#fff') },
  bear: { col: '#a77048', belly: '#e9c79c', iris: '#4b2a1b', cry: 'grr', head: c => O(-36, -142, 17, c) + O(36, -142, 17, c) + O(-36, -141, 9, '#e9c79c') + O(36, -141, 9, '#e9c79c') + E(0, -108, 49, 42, c) + E(0, -92, 23, 17, '#e9c79c'),
    nose: E(0, -100, 9, 6.5, '#3a2430'), tail: c => O(40, -24, 11, c) },
  dragon: { col: '#6fd3a8', belly: '#fdf0b5', iris: '#8a4fc4', cry: 'roar', head: c => P('M-30-140L-42-176L-14-150Z', '#ffd98a') + P('M30-140L42-176L14-150Z', '#ffd98a') + P('M-44-118L-76-132L-66-100L-44-96Z', tint(c, -.18)) + P('M44-118L76-132L66-100L44-96Z', tint(c, -.18)) + E(0, -108, 48, 42, c) + E(0, -90, 31, 17, tint(c, .3)) + P('M-8-150L0-168L8-150Z', '#ff8fb5'),
    nose: O(-8, -98, 3, D) + O(8, -98, 3, D), tail: c => L('M30-16C70-4 86-34 84-58', c, 15) + P('M72-54L86-86L100-56Z', '#ff8fb5'), wings: c => P('M-30-72C-60-116-92-110-100-92C-88-88-88-76-90-66C-76-66-70-58-66-48C-54-52-40-54-30-52Z', '#ff8fb5') + P('M30-72C60-116 92-110 100-92C88-88 88-76 90-66C76-66 70-58 66-48C54-52 40-54 30-52Z', '#ff8fb5') },
  owl: { col: '#9b7bd0', belly: '#efe4fb', iris: '#d98a12', cry: 'hoot', big: 14, head: c => P('M-48-124L-54-162L-16-146Z', c) + P('M48-124L54-162L16-146Z', c) + E(0, -108, 49, 42, c) + O(-20, -108, 23, '#fff6df') + O(20, -108, 23, '#fff6df'),
    nose: P('M-8-98H8L0-82Z', '#f2a23a'), beak: 1, feet: '#f2a23a', tail: () => '' },
  penguin: { col: '#4b5a8f', belly: '#fff', iris: '#3a2430', cry: 'honk', head: c => E(0, -108, 47, 43, c) + P('M0-122C-14-146-42-134-40-104C-38-76-14-70 0-70C14-70 38-76 40-104C42-134 14-146 0-122Z', '#fff'),
    nose: P('M-10-98H10L0-86Z', '#ffa53d'), beak: 1, feet: '#ffa53d', tail: () => '' },
  frog: { col: '#6fce62', belly: '#dff7b8', iris: '#2c5f33', cry: 'ribbit', eyeY: -138, eyeX: 26, big: 13, head: c => O(-26, -138, 21, c) + O(26, -138, 21, c) + E(0, -106, 52, 36, c) + O(-26, -139, 16, '#fff') + O(26, -139, 16, '#fff'),
    nose: O(-5, -108, 2, '#27622f') + O(5, -108, 2, '#27622f'), tail: () => '' },
  ghost: { col: '#f4efff', belly: '#fff', iris: '#7a5be0', cry: 'boo', float: 1, head: c => P('M-48-104C-50-164 50-164 48-104V-24Q40-4 30-20Q20 0 10-18Q0 0-10-18Q-20 0-30-20Q-40-4-48-24Z', c), nose: '', tail: () => '' },
};
export const critter = {
  body: k => { const a = CRITTERS[k], c = a.col; return a.float ? '' : (a.wings ? a.wings(c) : '') + a.tail(c) + E(0, -42, 40, 41, c) + E(0, -36, 27, 31, a.belly); },
  foot: k => E(0, -5, 19, 10, CRITTERS[k].feet || tint(CRITTERS[k].col, -.12)),
  paw: k => R(-9, -5, 18, 34, 9, tint(CRITTERS[k].col, -.08)),
  head: k => CRITTERS[k].head(CRITTERS[k].col) + cheek(-32, -92) + cheek(32, -92) + CRITTERS[k].nose,
  eyes: (k, how) => { const a = CRITTERS[k], x = a.eyeX || 20, y = a.eyeY || -110, r = a.big || 11, f = how === 'shut' ? shut : how === 'glad' ? glad : (p, q, s) => roundEye(p, q, s, a.iris); return f(-x, y, r) + f(x, y, r); },
  mouth: (k, how) => {
    if (CRITTERS[k].beak) return how === 'open' ? P('M-7-88L0-76L7-88Z', '#c97a1a') : '';
    const y = k === 'frog' ? -92 : -86;
    return how === 'open' ? E(0, y + 3, 9, 9, '#8a2f4a') + E(0, y + 7, 5, 4, '#ff7f9f') : k === 'frog' ? L(`M-24 ${y - 4}Q0 ${y + 14} 24 ${y - 4}`, '#27622f', 4) : L(`M0 ${y - 4}q-5 8-12 3M0 ${y - 4}q5 8 12 3`, '#8a4a5f', 3.4);
  },
};

// ---------- unicorns, facing right ----------
export const UNICORNS = [
  { coat: '#ffffff', shade: '#e3d6f5', mane: '#ff7fb6', hoof: '#c98bff', eye: '#7a4fc4' },
  { coat: '#e9dcff', shade: '#c9b3f0', mane: '#5fb8ff', hoof: '#8f6be8', eye: '#4a5bc4' },
  { coat: '#ffe3f0', shade: '#f7b9d6', mane: '#ffc93c', hoof: '#ff9f5b', eye: '#c43f86' },
];
export const unicorn = {
  tail: m => P('M-92-152C-150-176-176-120-160-70C-154-46-172-34-184-32C-150-18-122-40-122-76C-122-104-108-116-88-122Z', m) + P('M-94-144C-138-154-152-112-142-74C-138-52-146-40-152-34C-130-36-122-56-122-80C-122-104-108-116-88-122Z', tint(m, .35)),
  leg: (n, back) => { const c = UNICORNS[n]; return P('M-19-6L-16 90H16L19-6Z', back ? c.shade : c.coat) + P('M-17 80H17L20 104H-20Z', c.hoof); },
  body: n => E(0, -132, 108, 68, UNICORNS[n].coat) + P('M-106-120C-90-66 80-62 107-124C100-46-92-44-106-120Z', UNICORNS[n].shade),
  head: n => { const c = UNICORNS[n]; return P('M30-150C36-210 54-250 84-276L150-222C118-196 112-160 100-112Z', c.coat)
    + G('translate(126 -330) rotate(20)', P('M-15 14Q0 22 15 14L2-84Q0-90-2-84Z', 'url(#gold)', 'stroke="#e79a1a" stroke-width="2.5"') + L('M-12-6L10-16M-9-30L8-40M-6-54L5-62', '#fff3b8', 4.5))
    + P('M66-316L62-362L94-332Z', c.coat) + P('M71-324L69-348L86-332Z', '#ff9fc2') + E(112, -272, 64, 57, c.coat) + E(152, -250, 37, 31, c.shade) + E(153, -254, 34, 27, '#ffd3e2')
    + E(168, -262, 3.5, 5, '#b8557f') + cheek(100, -252, 13); },
  eye: (n, how) => how === 'shut' ? shut(114, -276, 13) : how === 'glad' ? glad(114, -278, 13) : roundEye(114, -280, 15, UNICORNS[n].eye) + L('M123-291l8-5M127-284l8-2', D, 3),
  mouth: how => how === 'open' ? E(158, -236, 10, 10, '#a83f66') : L('M142-240Q156-230 170-240', '#b8557f', 4),
  mane: m => P('M96-338C60-346 34-320 38-292C14-284 6-256 20-236C0-222 0-192 18-180C6-160 18-136 42-134C62-150 58-172 56-184C74-196 74-216 68-230C86-240 88-262 82-276C96-292 104-316 96-338Z', m)
    + P('M88-326C64-326 50-308 54-286C34-276 30-256 38-240C22-226 24-202 34-190C28-172 32-152 42-144C52-158 50-176 48-188C64-198 66-216 60-230C76-242 78-262 72-276C86-290 92-310 88-326Z', tint(m, .35))
    + P('M96-336C124-344 142-324 136-302C122-306 108-302 98-292C92-306 90-322 96-336Z', tint(m, .6)),
};

// ---------- giraffes, facing right. The neck is a separate piece so it can stretch. ----------
export const GIRAFFES = [{ col: '#ffcb66', dk: '#eda94a', spot: '#c9793a' }, { col: '#ffc2dc', dk: '#f29cc2', spot: '#d9609c' }];
const spot = (x, y, r, t, c) => P('M-18-8L-4-20L16-14L20 6L4 19L-15 14Z', c, `transform="translate(${x} ${y}) rotate(${t}) scale(${r / 20})" stroke="${c}" stroke-width="5" stroke-linejoin="round"`);
export const giraffe = {
  leg: (n, back) => { const c = GIRAFFES[n]; return P('M-15-14L-12 160H12L15-14Z', back ? c.dk : c.col) + P('M-13 156H13L16 176H-16Z', '#7a4a2b') + (back ? '' : spot(-1, 46, 9, 20, c.spot)); },
  tail: n => L('M-88-236Q-120-206-108-160', GIRAFFES[n].dk, 8) + O(-107, -152, 12, '#7a4a2b'),
  body: n => { const c = GIRAFFES[n]; return P('M-98-232C-92-282 60-292 92-262C112-240 104-170 60-162C10-150-60-150-84-172C-98-186-102-208-98-232Z', c.col) + P('M-96-200C-60-168 50-170 101-216C100-176 84-166 60-162C10-150-60-150-84-172C-92-180-95-190-96-200Z', c.dk)
    + spot(-58, -232, 20, 0, c.spot) + spot(-14, -248, 17, 40, c.spot) + spot(-26, -204, 15, 80, c.spot) + spot(28, -218, 18, 10, c.spot) + spot(-70, -194, 11, 20, c.spot); },
  // A piece of neck 100 tall, from (0,0) up
  neck: n => { const c = GIRAFFES[n]; return P('M-32 6L-26-106H26L32 6Z', c.col) + P('M8 6L8-106H26L32 6Z', c.dk) + P('M-38 6L-32-106H-20L-24 6Z', '#a85c2c') + spot(-4, -22, 13, 20, c.spot) + spot(4, -54, 12, 70, c.spot) + spot(-6, -84, 11, 10, c.spot); },
  head: n => { const c = GIRAFFES[n]; return L('M76-520V-552M104-522V-554', c.dk, 10) + O(76, -556, 11, '#7a4a2b') + O(104, -558, 11, '#7a4a2b') + P('M62-496Q22-520 18-494Q30-474 62-478Z', c.col) + P('M56-494Q34-506 30-494Q38-482 56-484Z', '#ffa9b8')
    + P('M52-490C52-530 122-540 134-500C150-492 178-486 178-458C178-428 130-424 104-434C72-434 52-456 52-490Z', c.col) + P('M134-476C156-484 178-478 178-458C178-428 130-424 108-434C112-456 120-470 134-476Z', '#fff0cc') + E(164, -468, 3.5, 5, '#8a5433') + cheek(92, -464, 12); },
  eye: how => how === 'shut' ? shut(104, -488, 12) : how === 'glad' ? glad(104, -490, 12) : roundEye(104, -490, 13, '#6b3f1f') + L('M112-500l8-5M115-494l8-2', D, 3),
  mouth: how => how === 'open' ? E(152, -442, 9, 8, '#8a3f4a') : L('M130-446Q148-436 164-447', '#8a5433', 4),
};
