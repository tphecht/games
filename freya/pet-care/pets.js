// Freya's six pets, built from the Unicorn Adventure drawings (Art). Each has three colors to pick from.

const Pets = (() => {
  const recolor = (svg, swaps) => svg.replace(/#[0-9a-f]{6}\b/g, c => swaps[c] || c);

  // Adds a sleepy closed lid for every eye. The game shows one or the other.
  const sleepy = svg => svg.replace(/<g class="eye"><ellipse cx="([-\d.]+)" cy="([-\d.]+)" rx="([-\d.]+)" ry="([-\d.]+)"/g, (all, x, y, rx, ry) =>
    `<path class="lids" visibility="hidden" d="M${x - rx * 1.1} ${y}q${rx * 1.1} ${ry * .9} ${rx * 2.2} 0" fill="none" stroke="#2a1840" stroke-width="${ry * .3}" stroke-linecap="round"/>${all.replace('class="eye"', 'class="eye c-eyes"')}`);

  // view is [left, top, width, height] of the drawing
  const frame = (view, body) => `<svg viewBox="${view.join(' ')}" aria-hidden="true">${sleepy(body)}</svg>`;
  // Marks each leg and its hoof, so the legs can step when the pet strolls. top is where a leg starts.
  const steps = (svg, top) => {
    let n = 0;
    return svg.replace(new RegExp(`<path d="M[-\\d.]+-${top}L[^>]*/><path d="M[^>]*/>`, 'g'), leg => `<g class="leg ${'abba'[n++]}">${leg}</g>`);
  };
  const spot = (view, x, y, width, turn) => [x - view[0], y - view[1], width, turn];

  const mud = (view, places) => places.map(([x, y]) => [(x - view[0]) / view[2] * 100, (y - view[1]) / view[3] * 100]);

  // A puppy, drawn to sit beside the bunny
  const puppy = () => `${Art.shadow(52)}<path d="M36-40Q66-52 62-82" fill="none" stroke="#c98a55" stroke-width="13" stroke-linecap="round"/>
    <ellipse cx="0" cy="-44" rx="44" ry="42" fill="#e0a56c"/><ellipse cx="0" cy="-36" rx="26" ry="29" fill="#fff3e2"/><ellipse cx="-24" cy="-8" rx="21" ry="11" fill="#fff3e2"/><ellipse cx="24" cy="-8" rx="21" ry="11" fill="#fff3e2"/>
    <ellipse cx="0" cy="-114" rx="51" ry="46" fill="#e0a56c"/><path d="M-8-159Q0-162 8-159C12-134 16-118 28-98Q0-76-28-98C-16-118-12-134-8-159Z" fill="#fff3e2"/>
    <path d="M-36-150C-66-158-78-118-66-84C-50-74-42-104-38-124Z" fill="#c98a55"/><path d="M36-150C66-158 78-118 66-84C50-74 42-104 38-124Z" fill="#c98a55"/>
    EYES<ellipse cx="0" cy="-100" rx="10" ry="7.5" fill="#4a2a2f"/><path d="M0-93V-87M-13-90Q-8-80 0-87Q8-80 13-90" stroke="#4a2a2f" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M-6-83Q0-66 6-83Z" fill="#ff7fa8"/>
    <ellipse cx="-33" cy="-94" rx="9" ry="6" fill="#ff7fa8" opacity=".5"/><ellipse cx="33" cy="-94" rx="9" ry="6" fill="#ff7fa8" opacity=".5"/>`
    // the same eyes as the bunny, so they look like they belong together
    .replace('EYES', Art.bunny().match(/<g class="eye">.*?<\/g>/gs).map((e, i) => `<g transform="translate(${i ? -5 : -15} ${-14})">${e}</g>`).join(''));

  const food = (one, many, body) => ({ one, many, art: `<svg viewBox="0 0 60 60" aria-hidden="true">${body}</svg>` });

  const U = [-195, -432, 400, 450], G = [-135, -575, 330, 592], B = [-78, -222, 156, 234], P = [-84, -172, 168, 184], O = [-98, -200, 196, 214], T = [-122, -196, 270, 208];
  const neckLength = grow => .42 + .58 * grow;

  return [
    {
      id: 'unicorn', gait: 'walk', blinks: false, name: 'Unicorn', box: U.slice(2), mud: mud(U, [[-60, -130], [12, -150], [62, -108], [-40, -50], [112, -235]]), looks: { rainbow: 'Rainbow', rose: 'Rose', sky: 'Sunny' },
      art: (look, grow) => frame(U, steps(Art.unicorn(['rainbow', 'rose', 'sky'].indexOf(look), true), 104)
        .replace('<path class="horn"', `<path transform="scale(${.55 + .45 * grow})" class="horn"`)
        .replace('<path d="M-12-6L10-16', `<path transform="scale(${.55 + .45 * grow})" d="M-12-6L10-16`)),
      wear: () => ({ head: spot(U, 66, -326, 92, -24), neck: spot(U, 88, -204, 104, -30) }),
      food: food('apple', 'apples', '<path d="M30 18C16 8 4 20 8 36C12 52 22 56 30 51C38 56 48 52 52 36C56 20 44 8 30 18Z" fill="#ff5b6e"/><path d="M15 26Q17 20 23 20" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M30 19Q29 10 34 5" stroke="#7a4a2b" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M33 12Q42 2 50 9Q43 18 33 12Z" fill="#62c95f"/>')
    },
    {
      id: 'giraffe', gait: 'walk', blinks: false, name: 'Giraffe', box: G.slice(2), mud: mud(G, [[-50, -225], [12, -200], [62, -215], [-68, -90], [48, -100]]), looks: { gold: 'Golden', pink: 'Pink', lilac: 'Lilac' },
      art: (look, grow) => {
        const s = neckLength(grow);  // the neck grows as she does
        const colors = {
          gold: {},
          pink: { '#ffcb66': '#ffb8d6', '#eda94a': '#f090ba', '#e0983f': '#e580ad', '#e9a94e': '#f090ba', '#c9793a': '#e0629a', '#a85c2c': '#b8437c', '#fff0cc': '#fff0f6', '#7a4a2b': '#8f3a68' },
          lilac: { '#ffcb66': '#d3c0ff', '#eda94a': '#b39af0', '#e0983f': '#a68ae8', '#e9a94e': '#b39af0', '#c9793a': '#8763d6', '#a85c2c': '#6443b0', '#fff0cc': '#f6f0ff', '#7a4a2b': '#553a94' }
        }[look];
        return frame(G, recolor(steps(Art.giraffe(), 190)
          .replace('<g class="neck">', `<g transform="translate(0 -232) scale(1 ${s}) translate(0 232)">`)
          .replace('<g class="ghead">', `<g transform="translate(0 ${(1 - s) * 220})">`), colors));
      },
      wear: grow => { const s = neckLength(grow); return { head: spot(G, 90, -524 + (1 - s) * 220, 74, -4), neck: spot(G, 74, -232 - 60 * s, 86, -8) }; },
      food: food('leaf', 'leaves', '<path d="M10 52C4 24 24 6 54 6C56 36 38 56 10 52Z" fill="#62c95f"/><path d="M8 54Q24 34 42 18M22 38V26M22 38H34M31 28V18M31 28H42" stroke="#3f9e4c" stroke-width="3.5" fill="none" stroke-linecap="round"/>')
    },
    {
      id: 'bunny', gait: 'hop', blinks: false, name: 'Bunny', box: B.slice(2), mud: mud(B, [[-20, -48], [22, -52], [2, -20], [-20, -118], [36, -76]]), looks: { cream: 'Cream', cocoa: 'Cocoa', pink: 'Pink' },
      art: look => frame(B, recolor(Art.bunny(), { cream: {}, cocoa: { '#e9ddd6': '#a9714c', '#f4ebe5': '#c08a62' }, pink: { '#e9ddd6': '#f7a8c8', '#f4ebe5': '#ffc4dc', '#ffb3c8': '#ff7fae' } }[look])),
      wear: () => ({ head: spot(B, 9, -130, 58, 0), neck: spot(B, 4, -46, 52, 0) }),
      food: food('carrot', 'carrots', '<path d="M34 16C44 16 50 26 42 34L8 56Q3 56 5 50L22 20Q27 15 34 16Z" fill="#ff9a3d"/><path d="M27 24l7 6M20 35l6 5" stroke="#e8741c" stroke-width="3.5" stroke-linecap="round"/><path d="M36 19Q30 6 38 3Q44 8 40 18Q48 4 55 8Q56 16 42 21Q54 18 57 25Q50 32 38 22Z" fill="#62c95f"/>')
    },
    {
      id: 'puppy', gait: 'waddle', blinks: false, name: 'Puppy', box: P.slice(2), mud: mud(P, [[-26, -56], [24, -40], [-50, -110], [32, -140], [2, -16]]), looks: { honey: 'Honey', cocoa: 'Cocoa', cloud: 'Cloud' },
      art: look => frame(P, recolor(puppy(), { honey: {}, cocoa: { '#e0a56c': '#8a5a3f', '#c98a55': '#6a4230' }, cloud: { '#e0a56c': '#c9c6de', '#c98a55': '#a29dc4', '#fff3e2': '#ffffff' } }[look])),
      wear: () => ({ head: spot(P, 0, -152, 64, 0), neck: spot(P, 0, -49, 60, 0) }),
      food: food('biscuit', 'biscuits', '<path d="M16 22A9 9 0 1 0 10 34A9 9 0 1 0 22 42L42 32A9 9 0 1 0 50 22A9 9 0 1 0 38 12L18 22Z" transform="translate(0 4)" fill="#e8b170"/><path d="M22 34L38 25" stroke="#c98a4a" stroke-width="4" stroke-linecap="round"/>')
    },
    {
      id: 'owl', gait: 'waddle', blinks: false, name: 'Owl', box: O.slice(2), mud: mud(O, [[-52, -60], [52, -50], [4, -38], [-30, -20], [20, -134]]), looks: { plum: 'Plum', rosy: 'Rosy', mint: 'Mint' },
      art: look => frame(O, Art.shadow(60) + recolor(Art.owl(), { plum: {}, rosy: { '#8d6bb8': '#f28ab4', '#6c4b99': '#d9608f', '#e9dcf7': '#ffe6f0', '#b79bd8': '#f2a6c4' }, mint: { '#8d6bb8': '#5fc2ae', '#6c4b99': '#3b9b8a', '#e9dcf7': '#e2f8f1', '#b79bd8': '#8fd6c6' } }[look])),
      wear: () => ({ head: spot(O, 0, -124, 66, 0), neck: spot(O, 0, -50, 64, 0) }),
      food: food('blueberry', 'blueberries', '<circle cx="30" cy="32" r="22" fill="#5b7be0"/><path d="M18 26Q21 18 29 17" stroke="#a9bcff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M30 12l3 7 7-3-3 7 7 3-8 2-6 6-4-7-8-2 7-4-2-7 6 3Z" fill="#3b4fa8" transform="translate(4 2) scale(.9)"/>')
    },
    {
      id: 'turtle', gait: 'waddle', blinks: false, name: 'Turtle', box: T.slice(2), mud: mud(T, [[-50, -62], [2, -84], [36, -50], [-20, -36], [94, -58]]), looks: { teal: 'Teal', berry: 'Berry', sunset: 'Sunset' },
      art: look => frame(T, recolor(Art.turtle(), { teal: {}, berry: { '#3f8f8a': '#d9508f', '#6cc0b4': '#ff9ac4' }, sunset: { '#3f8f8a': '#f08a3c', '#6cc0b4': '#ffd070' } }[look])),
      wear: () => ({ head: spot(T, 92, -88, 44, 6), neck: spot(T, 72, -44, 46, -34) }),
      food: food('strawberry', 'strawberries', '<path d="M30 56C10 44 2 22 16 16Q24 13 30 18Q36 13 44 16C58 22 50 44 30 56Z" fill="#ff4f6d"/><path d="M30 19L14 12Q24 8 27 10L30 3L33 10Q38 8 46 12Z" fill="#62c95f"/><g fill="#ffe28a"><circle cx="20" cy="28" r="2.3"/><circle cx="30" cy="30" r="2.3"/><circle cx="40" cy="28" r="2.3"/><circle cx="25" cy="39" r="2.3"/><circle cx="35" cy="39" r="2.3"/></g>')
    }
  ];
})();
