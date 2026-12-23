// Everything that can be picked up. Each thing is drawn standing on 0,0. `v` is a short text that picks its look.
//   n      how many looks it comes in (for surprises)
//   food   how many bites it lasts        juice  the color it makes in the pot or blender (see JUICE)
//   wear   hat, face, neck or back        fit    [x, y] nudge when worn
//   top    [half width, y] a flat top that carries other things
//   grip   [x, y] where a hand holds it   use    what a tap does (see actions.js)
//   bouncy, floaty, big, keep (never tidied away), says (sound)
import { E, O, R, P, L, G, star, heart, flower, starPath, tint, many } from './gfx.js';
import { OUTFITS, CLOTHES } from './people.js';

export const COLORS = ['#ff6fae', '#9b6bf0', '#4fb3f0', '#ffc93c', '#5fcf80', '#ff8b3d', '#f25a6a', '#ffffff'];
export const JUICE = ['#ff5b6b', '#ffa02e', '#ffd93d', '#7ed957', '#7a5be0', '#ff8fc4', '#8a5a3b', '#fff3dc', '#5fc8ff', 'url(#rainbow)'];
export const SCOOPS = ['#ff9ecb', '#fff1cf', '#8a5a3b', '#a8ecd0', '#8fd0ff', '#c9a6ff'];
export const POTIONS = [
  { c: '#ff7f50', does: 'big' }, { c: '#5fc8ff', does: 'small' }, { c: 'url(#rainbow)', does: 'rainbow' }, { c: '#c9a6ff', does: 'float' },
  { c: '#7ed957', does: 'frog' }, { c: '#ffd93d', does: 'glow' }, { c: '#ff8fc4', does: 'hearts' }, { c: '#fff8ff', does: 'plain' }];
const col = v => COLORS[parseInt(v, 36) % 8 || 0], D = '#4b2a5b', W = '#fff';
const shine = (x, y, w = 5, h = 10) => E(x, y, w, h, W, `opacity=".55" transform="rotate(20 ${x} ${y})"`);
const glass = (h, w, fill) => P(`M${-w}${-h}H${w}L${w * .78} 0H${-w * .78}Z`, 'url(#glass)') + P(`M${-w * .9}${-h * .78}H${w * .9}L${w * .72}-4H${-w * .72}Z`, fill) + shine(-w * .5, -h * .45, 3, h * .2);

export const THINGS = {
  // ---------- food ----------
  apple: { food: 2, juice: 0, a: () => P('M0-44C-34-58-38-2-10 0Q0-4 10 0C38-2 34-58 0-44Z', '#f2495c') + L('M0-44Q0-54 6-60', '#7a4a2b', 5) + P('M4-52Q14-68 28-58Q18-46 4-52Z', '#6bc95a') + shine(-15, -34) },
  goldapple: { food: 2, juice: 9, magic: 1, a: () => P('M0-44C-34-58-38-2-10 0Q0-4 10 0C38-2 34-58 0-44Z', 'url(#gold)') + L('M0-44Q0-54 6-60', '#7a4a2b', 5) + star(8, -24, 8, W) + shine(-15, -34) },
  strawberry: { food: 1, juice: 5, a: () => P('M0 0C-26-16-30-44 0-42C30-44 26-16 0 0Z', '#ff4f6d') + P('M-18-40L-6-46L0-54L6-46L18-40L6-36L0-30L-6-36Z', '#5fbf58') + many(5, i => E([-10, 8, -4, 12, 1][i], [-26, -28, -14, -18, -22][i], 1.8, 2.8, '#ffe39a')) },
  banana: { food: 2, juice: 2, a: () => P('M-34-34C-26-4 16 6 38-22L34-30C16-14-10-16-22-40L-30-42Z', '#ffd93d') + P('M-34-34L-30-42L-22-40L-26-32Z', '#8a6a2b') + L('M-24-26C-10-8 14-8 32-22', '#e8b820', 3) },
  carrot: { food: 2, juice: 1, a: () => P('M-10-46Q0-52 10-46Q10-20 0 0Q-10-20-10-46Z', '#ff8b3d') + L('M0-48L-10-66M0-48V-70M0-48L10-66', '#5fbf58', 6) + L('M-7-34H0M7-24H1', '#e0702a', 3) },
  blueberries: { food: 1, juice: 4, a: () => O(-12, -12, 12, '#5a6fd8') + O(12, -12, 12, '#4b5cc4') + O(0, -27, 12, '#6f84e8') + O(0, -30, 4, '#3a4a9f') + O(-13, -15, 4, '#3a4a9f') + O(12, -15, 4, '#33418f') },
  watermelon: { food: 3, juice: 0, a: () => P('M-38-30A38 38 0 0 0 38-30Z', '#4fae4a', 'transform="translate(0 -8)"') + P('M-31-38A31 31 0 0 0 31-38Z', '#ff5b6b') + many(4, i => E(-16 + i * 11, -28 + (i % 2) * 7, 2.4, 4, D)) },
  coconut: { food: 2, juice: 7, a: () => O(0, -22, 23, '#8a5a3b') + E(0, -30, 17, 9, '#fff8ee') + L('M-14-12q6 6 12 6', '#6b4229', 3) },
  leaf: { food: 1, juice: 3, a: () => P('M-26-4Q-20-44 28-46Q26-4-26-4Z', '#6bc95a') + L('M-26-4Q0-16 20-38', '#4a9f45', 4) },
  bread: { food: 3, juice: 7, a: () => P('M-36-2V-30C-46-52 46-52 36-30V-2Q0 2-36-2Z', '#d9914a') + P('M-30-6V-29C-38-46 38-46 30-29V-6Z', '#ffe3b0') },
  toast: { food: 2, juice: 7, a: () => P('M-28-2V-32C-38-52 38-52 28-32V-2Q0 2-28-2Z', '#a8642e') + P('M-23-6V-31C-30-46 30-46 23-31V-6Z', '#e8a85a') + P('M-14-14Q-20-34 0-34Q22-34 14-18Q8-8-14-14Z', '#ff5b6b') },
  cheese: { food: 2, juice: 2, a: () => P('M-34 0V-22L30-44Q38-28 34 0Z', '#ffd04a') + P('M-34-22L30-44Q34-36 35-24H-34Z', '#ffe489') + O(-14, -10, 5, '#eeb02a') + O(12, -14, 6, '#eeb02a') },
  pizza: { food: 3, juice: 0, a: () => P('M-32-46Q0-62 32-46L0 0Z', '#ffd366') + L('M-32-46Q0-62 32-46', '#d9914a', 11) + O(-8, -36, 7, '#f2495c') + O(11, -34, 6, '#f2495c') + O(1, -18, 5.5, '#f2495c') + O(2, -44, 3, '#5fbf58') },
  popcorn: { food: 3, juice: 7, a: () => [[-18, -52], [0, -58], [17, -52], [-9, -62], [9, -63]].map(([x, y]) => O(x, y, 10, '#fff3c4') + O(x + 3, y - 2, 4, '#ffe08a')).join('') + P('M-28-48H28L20 0H-20Z', W) + P('M-28-48H-16L-11 0H-20ZM-5-48H6L4 0H-4ZM17-48H28L20 0H12Z', '#f25a6a') },
  egg: { food: 1, juice: 7, a: () => P('M0-46C-24-46-28 0 0 0C28 0 24-46 0-46Z', '#fff3e4') + shine(-8, -28) },
  milk: { food: 2, juice: 7, use: 'eat', a: () => P('M-18 0V-44L-12-58H12L18-44V0Z', '#eaf6ff') + R(-18, -36, 36, 24, 0, '#5fb8ff') + R(-13, -68, 26, 12, 4, '#f25a6a') + E(0, -24, 9, 7, W) },
  cookie: { food: 2, juice: 6, a: () => O(0, -23, 23, '#d9a05a') + [[-9, -30], [8, -33], [0, -18], [12, -16], [-12, -13]].map(([x, y]) => O(x, y, 4, '#6b3f24')).join('') },
  heartcookie: { n: 7, food: 2, juice: 5, a: v => G('translate(0 -25)', heart(0, 0, 28, '#e0a560') + heart(0, -1, 21, col(v)) + many(5, i => R([-10, 2, 9, -4, 4][i], [-10, -13, -4, 1, 6][i], 5, 2.5, 1, W))) },
  donut: { n: 7, food: 2, juice: 5, a: v => O(0, -25, 26, '#d99a5a') + P('M0-49A24 24 0 1 1-.1-49M0-33A8 8 0 1 0 .1-33', col(v), 'fill-rule="evenodd"') + O(0, -25, 7, '#b87838') + many(8, i => { const a = i * .8; return R((Math.cos(a) * 16 - 3).toFixed(1), (-26 + Math.sin(a) * 16).toFixed(1), 6, 3, 1.5, i % 2 ? W : '#ffe066'); }) },
  cupcake: { n: 7, food: 2, juice: 5, a: v => P('M-22-26H22L15 0H-15Z', '#ffcf7a') + L('M-12-24L-8-3M0-24V-3M12-24L8-3', '#e8a94a', 3) + P('M-27-26C-34-44-14-46-14-46C-16-62 16-62 14-46C14-46 34-44 27-26Q0-20-27-26Z', col(v)) + O(0, -62, 7, '#f2495c') + O(-10, -38, 2.4, W) + O(8, -48, 2.4, W) + O(14, -34, 2.4, W) },
  lollipop: { n: 7, food: 2, juice: 5, grip: [0, -14], a: v => L('M0 0V-42', '#fff', 6) + O(0, -58, 24, col(v)) + L('M0-58q4-8 10-2q4 10-8 14q-16 0-14-16q4-18 22-12', tint(col(v), .6), 5) },
  marshmallow: { food: 1, juice: 7, n: 1, grip: [-26, -8], a: v => L('M-30-4L14-26', '#8a5a3b', 5) + G('translate(20 -29) rotate(-26)', R(-14, -11, 28, 22, 8, ['#fff8f0', '#f5cf95', '#6b4a35'][+v || 0]) + (v === '1' ? R(-12, 0, 24, 8, 4, '#d9964a') : '')) },
  popsicle: { n: 7, food: 2, juice: 8, grip: [0, -6], a: v => R(-4, -18, 8, 20, 3, '#e8c48a') + P('M-17-18V-54Q-17-72 0-72Q17-72 17-54V-18Z', col(v)) + R(-9, -58, 5, 32, 2.5, W, 'opacity=".5"') },
  cone: { food: 1, juice: 7, grip: [0, -20], a: v => { const s = [...(v || '')].filter(x => x !== 's'); return P('M-18-44H18L0 0Z', '#e8a85a') + L('M-12-42L6-14M2-43L-7-18M12-42L-6-14M-3-43L8-18', '#c9853a', 2.5)
    + s.map((k, i) => O(0, -56 - i * 25, 21, SCOOPS[k]) + P(`M-20 ${-50 - i * 25}q5 9 10 1q5 9 10 1q5 8 10-1q5 7 10-2Z`, SCOOPS[k]) + shine(-8, -62 - i * 25, 4, 7)).join('')
    + (v || '').replace(/[^s]/g, '').slice(0, 1).replace('s', many(8, i => R([-13, -4, 5, 12, -9, 1, 9, -2][i], -50 - (s.length - 1) * 25 - [12, 20, 14, 8, 3, 6, 22, 12][i], 6, 3, 1.5, COLORS[i % 6]))); } },
  cake: { food: 3, juice: 5, top: [34, -54], a: (v = '00') => { const c = col(v[0]), t = v[1] || '0'; return R(-46, -8, 92, 8, 4, '#e9dff5') + R(-38, -52, 76, 46, 8, '#f2c27a') + R(-38, -32, 76, 6, 0, tint(c, .3)) + P('M-40-46Q-40-60-28-60H28Q40-60 40-46V-38q-7 12-13 0q-7 9-13 0q-7 14-14 0q-7 9-13 0q-7 13-14 0q-6 8-13 0Z', c)
    + (t === '0' ? [-22, 0, 22].map(x => G(`translate(${x} -58) scale(.5)`, THINGS.strawberry.a())).join('') : t === '1' ? [-22, 0, 22].map((x, i) => R(x - 3, -80, 6, 22, 2, COLORS[i + 1]) + P(`M${x} -94q8 9 0 14q-8-5 0-14Z`, 'url(#fire)')).join('') : t === '2' ? star(0, -78, 20, '#ffd24a') : t === '3' ? flower(-16, -64, 12, '#ff9ecb') + flower(14, -66, 13, '#c9a6ff') : G('translate(0 -58) scale(.32)', P('M-34 0L-40-38L-19-20L0-48L19-20L40-38L34 0Q0 9-34 0Z', 'url(#gold)'))); } },
  pie: { n: 9, food: 3, a: v => P('M-38-22H38L28 0H-28Z', '#c9cfe0') + E(0, -24, 40, 13, '#d9914a') + E(0, -26, 32, 9, JUICE[+v || 0]) + L('M-26-30L18-18M-6-34L30-24M26-30L-18-18M6-34L-30-24', '#f2c27a', 5) },
  batter: { bake: 1, a: () => P('M-38-34H38Q34 0 0 0Q-34 0-38-34Z', '#8fd0ff') + E(0, -34, 38, 9, '#ffe9b0') + L('M14-36L34-66', '#c98a4a', 6) + L('M-28-20Q0-10 28-20', W, 4) },
  soup: { food: 3, use: 'eat', a: v => P('M-38-30H38Q36 0 0 0Q-36 0-38-30Z', '#ffb3d1') + E(0, -30, 38, 10, '#ff8fbd') + E(0, -30, 32, 7, JUICE[+v || 0]) + O(-10, -31, 4, W, 'opacity=".6"') + O(12, -29, 3, W, 'opacity=".6"') },
  smoothie: { food: 2, use: 'eat', a: v => glass(54, 20, JUICE[+v || 0]) + L('M4-40L14-76', '#ff5b9d', 5) + O(-14, -54, 9, '#ffa02e') },
  potion: { food: 1, use: 'eat', potion: 1, a: v => P('M-9-52V-38C-34-28-32 0 0 0C32 0 34-28 9-38V-52Z', 'url(#glass)') + P('M-22-24C-28-4-14-4 0-4C14-4 28-4 22-24Q0-30-22-24Z', POTIONS[+v || 0].c) + R(-9, -64, 18, 13, 4, '#b87838') + O(-6, -14, 3, W, 'opacity=".7"') + O(7, -19, 2.4, W, 'opacity=".7"') + star(0, -14, 6, W, 'opacity=".8"') },
  bone: { food: 2, juice: 7, a: () => G('rotate(-14)', R(-22, -18, 44, 11, 4, '#fff6e6') + [[-24, -19], [-24, -7], [24, -19], [24, -7]].map(([x, y]) => O(x, y, 8, '#fff6e6')).join('')) },
  fish: { food: 2, juice: 8, says: 'splash', a: v => { const c = col(v || '5'); return P('M22-22L42-42V-2Z', tint(c, -.15)) + P('M-40-22C-26-52 18-48 28-22C18 4-26 8-40-22Z', c) + L('M-10-38Q0-22-10-6', tint(c, -.2), 4) + O(-24, -27, 5, D) + O(-23, -29, 1.8, W); }, n: 6 },
  honey: { food: 2, juice: 2, a: () => P('M-24-44H24C34-30 34 0 20 0H-20C-34 0-34-30-24-44Z', '#ffb52e') + R(-26, -52, 52, 11, 5, W) + G('translate(0 -20) scale(.3)', heart(0, 0, 40, '#fff3c4')) },
  teacup: { n: 6, food: 2, use: 'eat', says: 'clink', a: v => L('M22-28Q42-28 34-14Q28-6 18-10', tint(col(v), -.12), 6) + P('M-24-36H24Q24 0 0 0Q-24 0-24-36Z', col(v)) + E(0, -36, 24, 6, '#b86f3c') + heart(0, -20, 8, W) },
  corn: { food: 2, juice: 2, a: () => P('M-13-14C-18-60 18-60 13-14Z', '#ffd93d') + many(9, i => O(-7 + (i % 3) * 7, -22 - Math.floor(i / 3) * 9, 2.6, '#f2b82a')) + P('M0 0C-24-6-24-28-18-34Q-12-16 0-12Q12-16 18-34C24-28 24-6 0 0Z', '#6bc95a') },
  pumpkin: { food: 3, juice: 1, top: [24, -52], big: 1, a: () => E(-22, -28, 24, 27, '#f5852e') + E(22, -28, 24, 27, '#f5852e') + E(0, -28, 24, 30, '#ff9f45') + L('M0-56Q2-68 12-70', '#5fa84a', 8) },

  // ---------- things to wear ----------
  crown: { n: 3, wear: 'hat', a: v => G('scale(1.05)', P('M-34 0L-40-38L-19-20L0-48L19-20L40-38L34 0Q0 9-34 0Z', 'url(#gold)', 'stroke="#d98a12" stroke-width="2.5" stroke-linejoin="round"') + O(0, -12, 6.5, ['#ff5b9d', '#7a5be0', '#5fcf80'][+v || 0]) + O(-19, -9, 4.5, '#62c9ff') + O(19, -9, 4.5, '#62c9ff') + O(0, -49, 5, '#fff2b0') + O(-40, -39, 4, '#fff2b0') + O(40, -39, 4, '#fff2b0')) },
  tiara: { n: 7, wear: 'hat', a: v => P('M-38 4Q-20-10 0-34Q20-10 38 4Q0-10-38 4Z', '#e6ecff', 'stroke="#b9c3e6" stroke-width="2.5"') + heart(0, -10, 9, col(v)) + O(-19, -5, 4, col(v)) + O(19, -5, 4, col(v)) },
  bow: { n: 7, wear: 'hat', a: v => P('M0-16C-12-40-44-40-42-16C-44 8-12 8 0-16Z', col(v)) + P('M0-16C12-40 44-40 42-16C44 8 12 8 0-16Z', col(v)) + O(0, -16, 10, tint(col(v), -.15)) + L('M-30-16H-16M30-16H16', tint(col(v), -.15), 3) },
  flowercrown: { wear: 'hat', a: () => L('M-46 2Q0-22 46 2', '#5fae52', 7) + many(5, i => flower([-42, -22, 0, 22, 42][i], [-2, -13, -17, -13, -2][i], 14, ['#ff8fc4', W, '#ffc93c', '#c9a6ff', '#ff8b7a'][i], i === 2 ? '#ff8b3d' : '#ffd24a')) },
  partyhat: { n: 7, wear: 'hat', a: v => P('M-30 0L0-76L30 0Q0 9-30 0Z', col(v)) + L('M-22-16Q0-8 24-18M-13-40Q0-34 14-42', W, 6) + O(0, -78, 11, '#ffe066') },
  witchhat: { n: 5, wear: 'hat', a: (v = '1') => E(0, -2, 62, 13, tint(col(v), -.35)) + P('M-36-4C-20-50-4-76 22-96C20-70 24-40 36-4Q0 6-36-4Z', tint(col(v), -.25)) + P('M-36-6Q0 6 36-6L32-22Q0-12-31-22Z', '#ffd24a') + star(4, -50, 11, '#ffe680') },
  chefhat: { wear: 'hat', a: () => O(-24, -46, 24, W) + O(24, -46, 24, W) + O(0, -58, 28, W) + R(-32, -36, 64, 38, 6, '#f3eefb') + L('M-14-28V-6M0-28V-6M14-28V-6', '#d9d0ec', 3) },
  piratehat: { wear: 'hat', a: () => P('M-62-4C-46-20-40-62 0-62C40-62 46-20 62-4Q0-22-62-4Z', '#3a3354') + L('M-60-5Q0-24 60-5', '#ffd24a', 5) + O(0, -38, 11, W) + O(-4, -39, 2.6, '#3a3354') + O(4, -39, 2.6, '#3a3354') + L('M-14-24L14-20M14-24L-14-20', W, 4) },
  strawhat: { n: 6, wear: 'hat', a: v => E(0, -2, 68, 14, '#f0cd7f') + P('M-34-4C-36-48 36-48 34-4Q0 6-34-4Z', '#f7dc9a') + P('M-35-8Q0 4 35-8V-20Q0-8-35-20Z', col(v)) },
  bunnyears: { n: 3, wear: 'hat', a: v => { const c = ['#fff', '#ffc2dc', '#c9a6ff'][+v || 0]; return P('M-30 0C-52-60-34-88-20-78C-6-66-12-30-12 0Z', c, 'stroke="#e3d6f0" stroke-width="2"') + P('M30 0C52-60 34-88 20-78C6-66 12-30 12 0Z', c, 'stroke="#e3d6f0" stroke-width="2"') + P('M-26-8C-40-54-30-72-22-68C-14-60-18-30-18-8ZM26-8C40-54 30-72 22-68C14-60 18-30 18-8Z', '#ff9fc2') + L('M-46 10Q0-18 46 10', '#ff8fc4', 6); } },
  unicornhorn: { wear: 'hat', a: () => P('M-15 0L0-70L15 0Q0 8-15 0Z', 'url(#gold)') + L('M-11-14L10-22M-8-32L7-39', '#fff3b8', 5) + P('M-34 4L-42-30L-20-10Z', '#fff') + P('M34 4L42-30L20-10Z', '#fff') + L('M-46 10Q0-10 46 10', '#c9a6ff', 6) },
  knighthelm: { wear: 'hat', fit: [0, 36], a: () => P('M-62-4C-70-86-40-104 0-104C40-104 70-86 62-4L42-10V-50H-42V-10Z', '#b9c5dd') + P('M-46-54Q0-68 46-54L44-68Q0-82-44-68Z', '#8f9bb8') + P('M0-102C-6-134 26-138 46-120C30-120 16-114 10-102Z', '#f25a6a') },
  headphones: { n: 7, wear: 'hat', fit: [0, 40], a: v => L('M-58-36C-62-104 62-104 58-36', '#4b4f8f', 9) + R(-72, -46, 22, 40, 10, col(v)) + R(50, -46, 22, 40, 10, col(v)) },
  bikehelmet: { n: 7, wear: 'hat', fit: [0, 8], a: v => P('M-56 0C-60-62 60-62 56 0Q0-14-56 0Z', col(v)) + L('M-24-6Q-26-36-14-46M0-10V-48M24-6Q26-36 14-46', W, 6) },
  glasses: { n: 7, wear: 'face', fit: [0, 15], a: v => L('M-37-15a15 15 0 1 0 30 0a15 15 0 1 0-30 0M7-15a15 15 0 1 0 30 0a15 15 0 1 0-30 0M-7-17Q0-21 7-17', col(v), 5) },
  sunnies: { n: 7, wear: 'face', fit: [0, 14], a: v => heart(-22, -14, 19, tint(col(v), -.1)) + heart(22, -14, 19, tint(col(v), -.1)) + L('M-8-18Q0-22 8-18', col(v), 5) + shine(-28, -18, 3, 5) + shine(16, -18, 3, 5) },
  moustache: { wear: 'face', fit: [0, 34], a: () => P('M0-14C-12-26-30-18-44-22C-36 0-12 4 0-8C12 4 36 0 44-22C30-18 12-26 0-14Z', '#4b2f24') },
  clownnose: { wear: 'face', fit: [0, 26], a: () => O(0, -12, 12, '#ff3f4f') + shine(-4, -16, 3, 4) },
  mask: { n: 7, wear: 'face', fit: [0, 20], a: v => P('M-48-34Q-24-40 0-28Q24-40 48-34Q46 0 20 0Q6-2 0-12Q-6-2-20 0Q-46 0-48-34ZM-32-20Q-22-30-11-19Q-22-10-32-20ZM32-20Q22-30 11-19Q22-10 32-20Z', col(v), 'fill-rule="evenodd"') + star(38, -36, 9, '#ffd24a') },
  necklace: { n: 7, wear: 'neck', fit: [0, 32], a: v => L('M-24-40Q-20-10 0-8Q20-10 24-40', '#ffd24a', 4) + heart(0, -6, 10, col(v)) },
  scarf: { n: 7, wear: 'neck', fit: [0, 36], a: v => P('M10-28L30 0L14 4L0-22Z', tint(col(v), -.12)) + P('M-32-42Q0-22 32-42Q38-24 24-20Q0-10-24-20Q-38-24-32-42Z', col(v)) + L('M-14-32V-18M4-29V-16', W, 4) },
  wings: { n: 7, wear: 'back', fit: [0, 40], a: v => { const c = col(v), w = s => P(`M0-40C${s * 40}-110 ${s * 104}-112 ${s * 100}-66C${s * 98}-40 ${s * 50}-30 0-36Z`, c, 'opacity=".88"') + P(`M0-38C${s * 46}-30 ${s * 78}-10 ${s * 58} 8C${s * 34} 20 ${s * 6}-8 0-30Z`, tint(c, .25), 'opacity=".9"') + O(s * 72, -72, 11, tint(c, .6)) + O(s * 44, -12, 7, tint(c, .6)); return w(-1) + w(1) + R(-5, -48, 10, 34, 5, '#ffe066'); } },
  cape: { n: 7, wear: 'back', fit: [0, 100], a: v => P('M-28-98C-50-70-64-30-60-6Q-30 6 0-4Q30 6 60-6C64-30 50-70 28-98Q0-88-28-98Z', col(v)) + star(0, -44, 18, '#ffe680') },
  backpack: { n: 7, wear: 'back', fit: [0, 48], a: v => R(-42, -62, 84, 62, 22, col(v)) + R(-28, -30, 56, 26, 10, tint(col(v), -.15)) + R(-10, -72, 20, 14, 7, tint(col(v), -.3)) + star(0, -46, 9, W) },
  outfit: { wear: 'body', a: (v = '00') => { const c = CLOTHES[+v[1]], o = OUTFITS[parseInt(v[0], 36)](c); return L('M0-104V-96M-26-84L0-97L26-84', '#b89a6a', 5) + L('M0-104q8-3 5-10q-6-6-10 1', '#b89a6a', 4) + G('translate(0 8) scale(.62)', (o.sleeve !== 'none' ? [-1, 1].map(s => R(s * 36 - 9, -141, 18, o.sleeve === 'long' ? 50 : 27, 9, o.arm || c, `transform="rotate(${-s * 16} ${s * 30} -140)"`)).join('') : '') + o.body); } },

  // ---------- toys and tools ----------
  ball: { n: 7, bouncy: .78, says: 'boing', a: v => O(0, -27, 27, W) + P('M0-54A27 27 0 0 1 24-14L0-27ZM-24-14A27 27 0 0 0 0 0L0-27ZM-24-40L0-27L-26-24A27 27 0 0 1-24-40Z', col(v)) + P('M24-14A27 27 0 0 1 0 0L0-27Z', '#ffe066') + O(0, -27, 6, W) },
  teddy: { n: 7, says: 'squeak', a: v => { const c = v ? tint(col(v), .3) : '#c98f5a', d = tint(c, -.15); return O(-15, -66, 9, d) + O(15, -66, 9, d) + E(0, -20, 21, 20, c) + E(0, -18, 12, 12, tint(c, .5)) + E(-20, -28, 8, 12, d) + E(20, -28, 8, 12, d) + E(-13, -4, 10, 7, d) + E(13, -4, 10, 7, d) + O(0, -52, 21, c) + E(0, -46, 9, 7, tint(c, .5)) + O(-8, -55, 3, D) + O(8, -55, 3, D) + O(0, -49, 3, D); } },
  plushie: { n: 7, says: 'squeak', a: v => P('M-30-30Q-46-34-42-10', 'none', `stroke="${col(v)}" stroke-width="8" stroke-linecap="round"`) + R(-24, -16, 11, 16, 5, '#efe4fb') + R(8, -16, 11, 16, 5, '#efe4fb') + E(-4, -26, 26, 16, W) + O(20, -46, 17, W) + E(31, -41, 9, 7, '#ffd3e2') + P('M14-60L20-82L26-61Z', 'url(#gold)') + P('M8-62Q-8-52 0-34Q8-30 10-42Q16-52 8-62Z', col(v)) + O(23, -49, 3, D) },
  balloon: { n: 7, floaty: 1, says: 'pop', use: 'pop', grip: [0, -2], a: v => L('M0 0Q-8-26 0-56', W, 2.5) + P('M0-60C-40-70-38-128 0-128C38-128 40-70 0-60Z', col(v)) + P('M-6-54L0-62L6-54Z', tint(col(v), -.15)) + shine(-14, -108, 6, 12) },
  wand: { n: 6, use: 'magic', grip: [-6, -10], a: v => G('rotate(24)', L('M0 0V-46', '#c9a6ff', 7) + star(0, -62, 24, '#ffd24a') + star(0, -62, 12, col(v))) },
  sword: { use: 'swish', grip: [0, -14], a: () => R(-7, -84, 14, 62, 7, '#8fd0ff') + R(-3, -80, 4, 52, 2, W, 'opacity=".6"') + R(-20, -28, 40, 9, 4, '#ffc93c') + R(-5, -20, 10, 20, 4, '#9b6bf0') },
  shield: { n: 6, grip: [0, -30], a: v => P('M-32-66Q0-78 32-66Q36-22 0 0Q-36-22-32-66Z', '#ffd24a') + P('M-25-60Q0-69 25-60Q28-24 0-8Q-28-24-25-60Z', col(v)) + star(0, -38, 15, W) },
  parasol: { n: 7, use: 'twirl', grip: [0, -14], a: v => L('M0 0V-84', '#b87838', 6) + L('M0-2q0 8 9 6', '#b87838', 6) + P('M-58-70C-54-136 54-136 58-70Q44-82 29-70Q14-82 0-70Q-14-82-29-70Q-44-82-58-70Z', col(v)) + P('M-29-70C-26-106-10-118 0-119C10-118 26-106 29-70Q14-82 0-70Q-14-82-29-70Z', tint(col(v), .4)) },
  book: { n: 7, use: 'read', open: v => P('M0-6Q-26-20-52-10V-56Q-26-66 0-52Q26-66 52-56V-10Q26-20 0-6Z', tint(col(v), -.15)) + P('M0-10Q-24-24-46-15V-58Q-22-68 0-54Q22-68 46-58V-15Q24-24 0-10Z', '#fffaf0') + L('M0-52V-12M-36-46q14-5 26 0M-36-34q14-5 26 0', '#cbb8dc', 3) + star(23, -40, 11, '#ffc93c'), a: v => R(-26, -62, 52, 62, 5, tint(col(v), -.15)) + R(-20, -62, 46, 58, 4, col(v)) + star(3, -34, 14, '#ffe680') },
  guitar: { n: 6, use: 'strum', grip: [0, -34], a: v => G('rotate(14)', R(-5, -112, 10, 66, 3, '#8a5a3b') + R(-9, -122, 18, 16, 4, '#6b4229') + P('M0-64C-24-66-20-44-22-40C-40-20-26 0 0 0C26 0 40-20 22-40C20-44 24-66 0-64Z', col(v)) + O(0, -34, 9, '#4b2f24') + L('M0-110V-14', '#fff3c4', 1.6)) },
  trumpet: { use: 'toot', grip: [6, -18], a: () => P('M-44-34C-30-30-24-24-20-22H36V-14H-20C-24-12-30-6-44-2Z', 'url(#gold)') + L('M-8-16Q-8 0 4 0H14Q26 0 26-16', '#f2a92a', 6) + L('M0-22V-32M9-22V-32M18-22V-32', '#e0911a', 5) },
  drum: { n: 6, use: 'bang', top: [30, -46], a: v => P('M-34-44V-8Q0 10 34-8V-44Z', col(v)) + L('M-34-40L-20-2M-6-34L-20-2M-6-34L8 2M20-36L8 2M20-36L34-8', W, 4) + E(0, -46, 35, 11, '#fff6e6') + L('M-34-44Q0-24 34-44', '#ffd24a', 5) },
  maraca: { n: 6, use: 'shake', grip: [0, -10], a: v => R(-4, -28, 8, 30, 4, '#b87838') + E(0, -44, 18, 22, col(v)) + L('M-16-46Q0-36 16-46', '#ffe066', 6) },
  duck: { says: 'quack', use: 'speak', a: () => P('M-34-24C-40 4 30 6 32-16C34-30 14-34 4-28C-10-22-24-20-34-24Z', '#ffd93d') + O(10, -44, 17, '#ffd93d') + P('M24-46L42-42L24-36Z', '#ff8b3d') + O(14, -48, 3, D) + L('M-16-14Q-4-6 6-16', '#f0b820', 4) },
  bucket: { n: 6, top: [22, -44], says: 'clink', grip: [0, -56], a: v => L('M-28-42C-26-76 26-76 28-42', '#fff', 5) + P('M-30-44H30L22 0H-22Z', col(v)) + E(0, -44, 30, 8, tint(col(v), -.25)) + star(0, -20, 11, W) },
  shovel: { n: 6, grip: [0, -62], use: 'swish', a: v => L('M0-70V-26', '#ffe066', 7) + L('M-9-70H9', '#ffe066', 8) + P('M-14-28H14Q16-6 0 0Q-16-6-14-28Z', col(v)) },
  wateringcan: { use: 'water', grip: [30, -34], a: () => L('M26-38Q56-40 42-12Q36-4 26-6', '#3a9fd8', 7) + L('M-24-14L-50-42', '#5fc0f0', 10) + P('M-60-36L-42-54L-38-46L-54-32Z', '#3a9fd8') + P('M-28-44H28L32 0H-32Z', '#5fc0f0') + flower(0, -21, 13, W) },
  seeds: { n: 6, use: 'shake', a: v => R(-22, -58, 44, 58, 4, '#fff6e0') + R(-22, -58, 44, 12, 4, tint(FLOWERS[+v || 0], -.1)) + flower(0, -24, 16, FLOWERS[+v || 0]) },
  flower: { n: 6, grip: [0, -8], a: v => L('M0 0V-42', '#5fae52', 6) + P('M0-10Q16-28 24-18Q16-4 0-10Z', '#6bc95a') + flower(0, -54, 25, FLOWERS[+v || 0]) },
  fishingrod: { use: 'swish', grip: [-34, -8], a: () => L('M-40-2L40-86', '#b87838', 6) + L('M40-86V-34', W, 2) + O(40, -30, 6, '#f25a6a') + O(-22, -22, 8, '#6b5b8f') },
  shell: { n: 6, says: 'sea', use: 'speak', a: v => { const c = tint(col(v), .3); return P('M-10 0H10L30-22C30-52-30-52-30-22Z', c) + L('M0-4V-42M-7-6L-18-36M7-6L18-36', tint(c, -.2), 3.5); } },
  starfish: { n: 6, a: v => P(starPath(30, .48, 0, -26), col(v || '5'), 'stroke-linejoin="round" stroke-width="8" stroke="' + col(v || '5') + '"') + O(-6, -28, 2.6, D) + O(6, -28, 2.6, D) + L('M-5-20q5 5 10 0', D, 2.4) + O(0, -44, 2, W) + O(18, -30, 2, W) + O(-18, -30, 2, W) },
  pearl: { says: 'ting', use: 'speak', a: () => O(0, -14, 14, '#f8efff') + O(-4, -18, 5, W) + L('M-8-5Q2 0 10-8', '#d9c9f0', 3) },
  gem: { n: 7, says: 'ting', use: 'speak', a: v => { const c = col(v); return P('M-24-26L-13-42H13L24-26L0 0Z', c) + P('M-24-26H24L0 0Z', tint(c, -.15)) + P('M-10-26L0-42L10-26L0 0Z', tint(c, .45)); } },
  coin: { says: 'ting', use: 'speak', a: () => O(0, -17, 17, '#f0a01e') + O(0, -18, 15, '#ffd24a') + star(0, -18, 9, '#fff3b8') },
  starling: { says: 'ting', use: 'glow', glow: '#ffe680', a: () => star(0, -26, 28, 'url(#gold)', 'stroke="#ffe99a" stroke-width="7"') + O(-7, -27, 3, D) + O(7, -27, 3, D) + L('M-5-19q5 5 10 0', D, 2.6) },
  lantern: { glow: '#ffd98a', use: 'glow', grip: [0, -60], a: () => L('M-16-46Q0-74 16-46', '#7a5be0', 5) + P('M-22-36L-14-48H14L22-36Z', '#7a5be0') + R(-19, -36, 38, 30, 6, '#fff0b0') + star(0, -21, 10, '#ffb52e') + R(-23, -8, 46, 9, 4, '#7a5be0') },
  snowglobe: { use: 'snow', a: () => R(-24, -14, 48, 14, 5, '#9b6bf0') + O(0, -36, 27, 'url(#glass)') + P('M-24-24A27 27 0 0 0 24-24Q0-32-24-24Z', W) + P('M-10-26V-42L-4-50L2-42V-26ZM4-26V-38L10-46L16-38V-26Z', '#ff9ecb') + O(-12, -50, 2.4, W) + O(10, -54, 2.4, W) },
  camera: { use: 'flash', a: () => R(-30, -42, 60, 42, 9, '#ff8fc4') + R(-12, -50, 24, 12, 4, '#e86aa8') + O(0, -21, 15, W) + O(0, -21, 10, '#4b4f8f') + O(-3, -24, 3, W) + O(21, -34, 4, '#ffe066') },
  phone: { n: 7, use: 'ring', a: v => R(-15, -52, 30, 52, 7, col(v)) + R(-11, -45, 22, 34, 3, '#e8fbff') + heart(0, -28, 8, '#ff5b9d') + O(0, -6, 2.6, W) },
  gift: { n: 6, use: 'unwrap', a: v => R(-32, -46, 64, 46, 6, col(v)) + R(-36, -58, 72, 17, 5, tint(col(v), .2)) + R(-6, -58, 12, 58, 0, '#fff6c9') + P('M0-58C-10-84-36-78-26-62ZM0-58C10-84 36-78 26-62Z', '#fff6c9') },
  capsule: { n: 6, use: 'unwrap', a: v => P('M-24-24A24 24 0 0 0 24-24Z', W) + P('M-24-24A24 24 0 0 1 24-24Z', col(v)) + R(-25, -27, 50, 5, 2.5, '#d9d0ec') + shine(-10, -36, 4, 6) },
  dragonegg: { use: 'hatch', a: () => P('M0-62C-32-62-38 0 0 0C38 0 32-62 0-62Z', '#c9f0dc') + [[-12, -40, 8], [10, -28, 9], [-8, -16, 6], [8, -50, 5]].map(([x, y, r]) => O(x, y, r, '#6fd3a8')).join('') + shine(-14, -48, 4, 7) },
  paintbrush: { n: 7, use: 'dye', grip: [0, -14], a: v => R(-4, -46, 8, 46, 4, '#d9a066') + R(-7, -54, 14, 12, 3, '#c9cfe0') + P('M-9-54C-12-70-4-76 2-84C6-74 12-68 9-54Z', col(v)) },
  bubblewand: { use: 'bubbles', grip: [0, -8], a: () => R(-4, -40, 8, 40, 4, '#ff8fc4') + L('M0-42a15 15 0 1 1 .1 0', '#ff8fc4', 7) + O(0, -57, 12, '#dff6ff', 'opacity=".7"') },
  pinwheel: { n: 6, use: 'spin', grip: [0, -8], stick: () => L('M0 0V-52', '#b87838', 5), blades: v => many(4, i => P('M0 0Q4-32 30-28Q26-4 0 0Z', i % 2 ? col(v) : '#ffe066', `transform="rotate(${i * 90})"`)) + O(0, 0, 5, W), a: v => L('M0 0V-52', '#b87838', 5) + many(4, i => P('M0 0Q4-32 30-28Q26-4 0 0Z', i % 2 ? col(v) : '#ffe066', `transform="translate(0 -56) rotate(${i * 90})"`)) + O(0, -56, 5, W) },
  pillow: { n: 7, says: 'puff', a: v => P('M-38-38Q0-48 38-38Q46-18 38 0Q0 6-38 0Q-46-18-38-38Z', tint(col(v), .35)) + heart(0, -20, 11, W) },
  soap: { use: 'bubbles', a: () => R(-23, -26, 46, 26, 11, '#ffb3d9') + O(12, -28, 8, '#eafaff') + O(22, -22, 5, '#eafaff') + O(2, -30, 5, '#eafaff') },
  toiletroll: { says: 'puff', a: () => R(-18, -36, 36, 36, 4, W) + E(0, -36, 18, 7, '#eee6f7') + E(0, -36, 6, 2.6, '#c9a878') + P('M18-30V0H28V-22Z', '#f6f0fc') },
  toothbrush: { use: 'scrub', grip: [0, -14], n: 6, a: v => R(-4, -62, 8, 62, 4, col(v)) + R(-13, -62, 10, 20, 3, W) },
  hairbrush: { n: 6, use: 'scrub', grip: [0, -10], a: v => R(-5, -34, 10, 34, 5, col(v)) + E(0, -48, 15, 21, col(v)) + E(0, -48, 9, 15, tint(col(v), .5)) },
  plate: { n: 7, top: [34, -9], flat: 1, says: 'clink', a: v => E(0, -5, 42, 8, tint(col(v), -.08)) + E(0, -8, 42, 7, tint(col(v), .45)) },
  tray: { top: [62, -13], flat: 1, says: 'clink', a: () => R(-70, -14, 140, 14, 7, '#c9853a') + R(-70, -18, 12, 16, 5, '#a8692a') + R(58, -18, 12, 16, 5, '#a8692a') },
  teapot: { says: 'pour', use: 'pour', a: () => L('M30-34Q54-46 48-18Q42-6 28-8', '#e85d8f', 7) + L('M-28-24Q-44-26-50-48', '#ff8fb5', 11) + P('M-32-24C-32-64 32-64 32-24C32 8-32 8-32-24Z', '#ff8fb5') + O(0, -58, 7, '#e85d8f') + flower(0, -24, 12, W) },
  chair: { n: 6, seat: [0, -52], big: 1, a: v => R(-34, -118, 68, 70, 14, tint(col(v), -.12)) + R(-24, -108, 48, 50, 10, tint(col(v), .2)) + L('M-28-44V-2M28-44V-2', tint(col(v), -.3), 9) + R(-40, -56, 80, 16, 8, col(v)) },
  stool: { n: 6, seat: [0, -44], big: 1, a: v => L('M-16-38L-24-2M16-38L24-2', '#b87838', 8) + E(0, -42, 34, 11, tint(col(v), -.12)) + E(0, -46, 34, 11, col(v)) },
  wagon: { n: 6, seat: [0, -46], top: [52, -44], roll: 1, big: 1, a: v => L('M62-30L98-62', '#4b4f8f', 6) + L('M88-66H108', '#4b4f8f', 7) + P('M-66-56H66L58-18H-58Z', col(v)) + R(-70, -60, 140, 10, 5, tint(col(v), .3)) + [-38, 38].map(x => O(x, -15, 16, '#4b4f8f') + O(x, -15, 7, '#ffe066')).join('') },
  skateboard: { n: 6, seat: [0, -26], stand: 1, roll: 1, a: v => L('M-54-30Q-46-20-38-20H38Q46-20 54-30', col(v), 9) + O(-28, -8, 8, W) + O(28, -8, 8, W) + O(-28, -8, 3, D) + O(28, -8, 3, D) },
  broom: { seat: [-8, -36], fly: 1, big: 1, a: () => L('M-34-26L88-40', '#b87838', 8) + P('M-32-36C-60-52-92-46-104-34C-96-18-96-14-104 0C-80 4-52-6-30-18Z', '#f0c060') + L('M-46-36L-94-30M-46-24L-94-12', '#d99a3a', 4) + R(-40, -38, 10, 22, 4, '#9b6bf0') },
  floatring: { n: 7, seat: [0, -14], buoy: 1, big: 1, a: v => E(0, -20, 58, 21, col(v)) + E(0, -24, 30, 9, tint(col(v), -.3)) + [[-46, -18], [46, -18], [-20, -5], [20, -5]].map(([x, y]) => O(x, y, 7, W)).join('') + O(50, -52, 15, W) + L('M50-38V-26', W, 11) + P('M44-64L50-84L56-64Z', 'url(#gold)') + O(54, -54, 2.6, D) },
};
export const FLOWERS = ['#ff6fae', '#9b6bf0', '#ffb52e', '#5fb8ff', '#ff7a5b', '#ffffff'];

// What can turn up in presents and prize capsules
export const PRIZES = ['crown', 'tiara', 'bow', 'flowercrown', 'witchhat', 'piratehat', 'bunnyears', 'unicornhorn', 'knighthelm', 'headphones', 'sunnies', 'mask', 'moustache', 'clownnose', 'wings', 'cape', 'necklace', 'ball', 'teddy', 'plushie', 'balloon', 'wand', 'guitar', 'trumpet', 'maraca', 'pinwheel', 'bubblewand', 'snowglobe', 'paintbrush', 'gem', 'dragonegg', 'skateboard', 'camera', 'parasol', 'lollipop', 'goldapple', 'backpack', 'broom'];
export const TOYS = ['ball', 'teddy', 'plushie', 'pinwheel', 'maraca', 'gem', 'duck', 'bow', 'sunnies', 'clownnose', 'moustache', 'lollipop', 'starfish', 'bubblewand', 'phone'];
