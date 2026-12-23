/* All the drawings, as functions that return SVG text.
   Characters stand on their own (0,0): feet at y=0, drawn upward. */
window.Art = (() => {
  const at = (x, y, s, inner, cls = '') =>
    `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}">${inner}</g></g>`;
  const shadow = (rx, x = 0) => `<ellipse cx="${x}" cy="2" rx="${rx}" ry="${rx * 0.13}" fill="#1d1440" opacity=".18"/>`;

  // A friendly eye with a lid that blinks
  const eye = (x, y, r, iris = '#4b2a6b', lash = 0) => `<g class="eye"><ellipse cx="${x}" cy="${y}" rx="${r * .85}" ry="${r}" fill="#2a1840"/>
    <ellipse cx="${x}" cy="${y + r * .25}" rx="${r * .6}" ry="${r * .62}" fill="${iris}"/>
    <circle cx="${x + r * .28}" cy="${y - r * .38}" r="${r * .34}" fill="#fff"/><circle cx="${x - r * .3}" cy="${y + r * .4}" r="${r * .16}" fill="#fff"/>
    ${lash ? `<path d="M${x + r * .6 * lash} ${y - r * .75}l${r * .5 * lash} ${-r * .35}M${x + r * .85 * lash} ${y - r * .3}l${r * .55 * lash} ${-r * .12}" stroke="#2a1840" stroke-width="${r * .2}" stroke-linecap="round"/>` : ''}</g>`;
  const cheek = (x, y, r = 11) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .65}" fill="#ff7fa8" opacity=".5"/>`;

  // ---------- shapes ----------
  const starPath = (r, k = .5) => {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = Math.PI * i / 5 - Math.PI / 2, q = i % 2 ? r * k : r;
      d += (i ? 'L' : 'M') + (Math.cos(a) * q).toFixed(1) + ' ' + (Math.sin(a) * q).toFixed(1);
    }
    return d + 'Z';
  };
  const shape = {
    star: r => `<path d="${starPath(r, .52)}" stroke-linejoin="round"/>`,
    heart: r => `<path transform="scale(${r / 50})" d="M0 44C-58 4-50-42-22-42C-8-42 0-30 0-22C0-30 8-42 22-42C50-42 58 4 0 44Z"/>`,
    moon: r => `<path transform="scale(${r / 50})" d="M14-48A48 48 0 1 0 40 28A38 38 0 0 1 14-48Z"/>`,
  };
  const magicStar = (r = 40) => `<g class="twinkle"><circle r="${r * 1.7}" fill="url(#glow)"/>
    <path d="${starPath(r)}" fill="url(#gold)" stroke="#fff6c9" stroke-width="${r * .12}" stroke-linejoin="round"/>
    <path d="M${-r * .3} ${-r * .05}l${r * .22} ${-r * .3}" stroke="#fff" stroke-width="${r * .12}" stroke-linecap="round"/></g>`;

  // ---------- princess ----------
  const PRINCESSES = [
    { skin: '#ffd9bf', shade: '#f3b899', hair: '#8a4f2d', hairHi: '#a9693f', dress: '#ff6fae', deep: '#d9438a', light: '#ffb3d4', eye: '#4a7bb5' },
    { skin: '#ffe0c8', shade: '#f5bf9f', hair: '#f2bc4b', hairHi: '#ffdb85', dress: '#8f6be8', deep: '#6a45c4', light: '#c9b3ff', eye: '#3f8f6b' },
    { skin: '#a86b45', shade: '#8a5433', hair: '#33201c', hairHi: '#543630', dress: '#ffb52e', deep: '#e08a12', light: '#ffe08f', eye: '#5a3418' },
  ];
  const crown = (s = 1) => `<g transform="scale(${s})"><path d="M-34 0L-40-38L-19-20L0-48L19-20L40-38L34 0Q0 9-34 0Z" fill="url(#gold)" stroke="#d98a12" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="0" cy="-12" r="6.5" fill="#ff5b9d"/><circle cx="-19" cy="-9" r="4.5" fill="#62c9ff"/><circle cx="19" cy="-9" r="4.5" fill="#62c9ff"/>
    <circle cx="0" cy="-49" r="5" fill="#fff2b0"/><circle cx="-40" cy="-39" r="4" fill="#fff2b0"/><circle cx="40" cy="-39" r="4" fill="#fff2b0"/></g>`;
  const princess = (i = 0) => {
    const c = PRINCESSES[i];
    return `${shadow(88)}
    <path d="M-58-270C-84-200-78-140-64-112C-30-90 30-90 64-112C78-140 84-200 58-270Z" fill="${c.hair}"/>
    <path d="M-58-190C-70-160-66-136-56-122M58-190C70-160 66-136 56-122" stroke="${c.hairHi}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <ellipse cx="-22" cy="-6" rx="19" ry="10" fill="${c.deep}"/><ellipse cx="22" cy="-6" rx="19" ry="10" fill="${c.deep}"/>
    <path d="M-28-130C-40-84-76-46-90-16Q-60 2-30-10Q0 6 30-10Q60 2 90-16C76-46 40-84 28-130Z" fill="${c.dress}"/>
    <path d="M6-130C20-80 44-46 50-8Q72-3 90-16C76-46 40-84 28-130Z" fill="${c.deep}" opacity=".45"/>
    <path d="M-90-16Q-60 2-30-10Q0 6 30-10Q60 2 90-16L84-28Q58-14 30-24Q0-10-30-24Q-58-14-84-28Z" fill="${c.light}"/>
    <path d="M-20-104Q-38-62-52-36M0-104V-34" stroke="${c.light}" stroke-width="4" opacity=".6" fill="none" stroke-linecap="round"/>
    <path d="M-30-176Q0-188 30-176L28-126Q0-116-28-126Z" fill="${c.dress}"/><path d="M-29-134Q0-122 29-134L28-124Q0-113-28-124Z" fill="${c.light}"/>
    <path d="M-37-158Q-66-136-58-112" stroke="${c.skin}" stroke-width="16" fill="none" stroke-linecap="round"/>
    <g class="wave"><path d="M37-158Q70-150 82-182" stroke="${c.skin}" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="83" cy="-186" r="11" fill="${c.skin}"/></g>
    <circle cx="-36" cy="-164" r="19" fill="${c.light}"/><circle cx="36" cy="-164" r="19" fill="${c.light}"/>
    <rect x="-11" y="-198" width="22" height="24" rx="9" fill="${c.shade}"/>
    <circle cy="-238" r="55" fill="${c.skin}"/>
    <path d="M-57-228C-62-296-26-302 0-300C26-302 62-296 57-228C50-250 38-262 20-268C0-250-36-248-57-228Z" fill="${c.hair}"/>
    <path d="M-40-268Q-22-288 6-288" stroke="${c.hairHi}" stroke-width="7" fill="none" stroke-linecap="round"/>
    ${eye(-21, -230, 11, c.eye, -1)}${eye(21, -230, 11, c.eye, 1)}${cheek(-35, -212)}${cheek(35, -212)}
    <path d="M-12-208Q0-196 12-208" stroke="#8a2f4a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <g transform="translate(0 -290)">${crown(.85)}</g>`;
  };

  // ---------- unicorn (faces right) ----------
  const UNICORNS = [
    { coat: '#fff', shade: '#e3d6f5', mane: ['#ff7fb6', '#c98bff', '#7cc8ff'], hoof: '#c98bff', eye: '#7a4fc4' },
    { coat: '#ffe3f0', shade: '#f7b9d6', mane: ['#8f6be8', '#b79bff', '#ff8fc4'], hoof: '#8f6be8', eye: '#c43f86' },
    { coat: '#dff3ff', shade: '#aed7f2', mane: ['#ffd24a', '#ff9f5b', '#ff7fb6'], hoof: '#ffb52e', eye: '#2f7fb8' },
  ];
  const unicorn = (i = 0, shiny = false) => {
    const c = UNICORNS[i], [a, b, d] = c.mane;
    const leg = (x, col) => `<path d="M${x - 19}-104L${x - 16}-14H${x + 16}L${x + 19}-104Z" fill="${col}"/><path d="M${x - 17}-22H${x + 17}L${x + 20} 0H${x - 20}Z" fill="${c.hoof}"/>`;
    return `${shadow(130)}
    <g class="tail"><path d="M-92-152C-150-176-176-120-160-70C-154-46-172-34-184-32C-150-18-122-40-122-76C-122-104-108-116-88-122Z" fill="${a}"/>
    <path d="M-94-144C-138-154-152-112-142-74C-138-52-146-40-152-34C-130-36-122-56-122-80C-122-104-108-116-88-122Z" fill="${b}"/></g>
    ${leg(-56, c.shade)}${leg(62, c.shade)}
    <ellipse cx="0" cy="-132" rx="108" ry="68" fill="${c.coat}"/>
    <path d="M-106-120C-90-66 80-62 107-124C100-46-92-44-106-120Z" fill="${c.shade}"/>
    ${leg(-82, c.coat)}${leg(36, c.coat)}
    <path d="M30-150C36-210 54-250 84-276L150-222C118-196 112-160 100-112Z" fill="${c.coat}"/>
    <g transform="translate(126 -330) rotate(20)"><path class="horn" d="M-15 14Q0 22 15 14L2-84Q0-90-2-84Z" fill="${shiny ? 'url(#gold)' : '#cfc7dc'}" stroke="${shiny ? '#e79a1a' : '#a9a0bb'}" stroke-width="2.5"/>
    <path d="M-12-6L10-16M-9-30L8-40M-6-54L5-62" stroke="${shiny ? '#fff3b8' : '#efeaf6'}" stroke-width="4.5" stroke-linecap="round"/></g>
    <path d="M66-316L62-362L94-332Z" fill="${c.coat}"/><path d="M71-324L69-348L86-332Z" fill="#ff9fc2"/>
    <ellipse cx="112" cy="-272" rx="64" ry="57" fill="${c.coat}"/>
    <ellipse cx="152" cy="-250" rx="37" ry="31" fill="${c.shade}"/><ellipse cx="153" cy="-254" rx="34" ry="27" fill="#ffd3e2"/>
    <ellipse cx="168" cy="-262" rx="3.5" ry="5" fill="#b8557f"/><path d="M142-240Q156-230 170-240" stroke="#b8557f" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${eye(114, -280, 15, c.eye, 1)}${cheek(100, -252, 13)}
    <path d="M96-338C60-346 34-320 38-292C14-284 6-256 20-236C0-222 0-192 18-180C6-160 18-136 42-134C62-150 58-172 56-184C74-196 74-216 68-230C86-240 88-262 82-276C96-292 104-316 96-338Z" fill="${a}"/>
    <path d="M88-326C64-326 50-308 54-286C34-276 30-256 38-240C22-226 24-202 34-190C28-172 32-152 42-144C52-158 50-176 48-188C64-198 66-216 60-230C76-242 78-262 72-276C86-290 92-310 88-326Z" fill="${b}"/>
    <path d="M96-336C124-344 142-324 136-302C122-306 108-302 98-292C92-306 90-322 96-336Z" fill="${d}"/><path d="M100-330C116-334 128-322 128-310" stroke="${b}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  };

  // ---------- giraffe (faces right). The neck and head can stretch. ----------
  const giraffe = (hat = '') => {
    const leg = (x, f) => `<path d="M${x - 15}-190L${x - 12}-12H${x + 12}L${x + 15}-190Z" fill="${f}"/><path d="M${x - 13}-18H${x + 13}L${x + 16} 0H${x - 16}Z" fill="#7a4a2b"/>`;
    const spot = (x, y, r, t = 0) => `<path transform="translate(${x} ${y}) rotate(${t}) scale(${r / 20})" d="M-18-8L-4-20L16-14L20 6L4 19L-15 14Z" fill="#c9793a" stroke="#c9793a" stroke-width="5" stroke-linejoin="round"/>`;
    return `${shadow(115)}
    <path d="M-88-236Q-120-206-108-160" stroke="#e9a94e" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="-107" cy="-152" r="12" fill="#7a4a2b"/>
    ${leg(-46, '#e0983f')}${leg(66, '#e0983f')}
    <path d="M-98-232C-92-282 60-292 92-262C112-240 104-170 60-162C10-150-60-150-84-172C-98-186-102-208-98-232Z" fill="#ffcb66"/>
    <path d="M-96-200C-60-168 50-170 101-216C100-176 84-166 60-162C10-150-60-150-84-172C-92-180-95-190-96-200Z" fill="#eda94a"/>
    ${leg(-70, '#ffcb66')}${leg(42, '#ffcb66')}
    ${spot(-58, -232, 20)}${spot(-14, -248, 17, 40)}${spot(-26, -204, 15, 80)}${spot(28, -218, 18, 10)}${spot(-70, -194, 11, 20)}${spot(-72, -120, 9)}${spot(42, -130, 9, 40)}
    <g class="neck"><path d="M26-250C44-330 62-400 72-452L122-440C118-370 108-300 96-226Q50-206 26-250Z" fill="#ffcb66"/>
      <path d="M100-440L122-440C118-370 108-300 96-226Q88-222 80-221C96-300 104-370 100-440Z" fill="#eda94a"/>
      <path d="M22-254C40-330 58-400 68-456L82-450C70-396 56-330 40-262Z" fill="#a85c2c"/>
      ${spot(68, -276, 15, 20)}${spot(82, -322, 13, 70)}${spot(74, -366, 12, 10)}${spot(94, -400, 11, 50)}</g>
    <g class="ghead"><path d="M76-520V-552M104-522V-554" stroke="#e0983f" stroke-width="10" stroke-linecap="round"/><circle cx="76" cy="-556" r="11" fill="#7a4a2b"/><circle cx="104" cy="-558" r="11" fill="#7a4a2b"/>
      <path d="M62-496Q22-520 18-494Q30-474 62-478Z" fill="#ffcb66"/><path d="M56-494Q34-506 30-494Q38-482 56-484Z" fill="#ffa9b8"/>
      <path d="M52-490C52-530 122-540 134-500C150-492 178-486 178-458C178-428 130-424 104-434C72-434 52-456 52-490Z" fill="#ffcb66"/>
      <path d="M134-476C156-484 178-478 178-458C178-428 130-424 108-434C112-456 120-470 134-476Z" fill="#fff0cc"/>
      <ellipse cx="164" cy="-468" rx="3.5" ry="5" fill="#8a5433"/><path d="M130-446Q148-436 164-447" stroke="#8a5433" stroke-width="4" fill="none" stroke-linecap="round"/>
      ${eye(104, -490, 13, '#6b3f1f', 1)}${cheek(92, -464, 12)}<g transform="translate(90 -528) rotate(-4)">${hat}</g></g>`;
  };

  // ---------- small friends ----------
  const frog = (hat = '') => `${shadow(66)}
    <ellipse cx="-50" cy="-18" rx="28" ry="17" fill="#3f9e4c"/><ellipse cx="50" cy="-18" rx="28" ry="17" fill="#3f9e4c"/>
    <path d="M-52-50C-52-104 52-104 52-50C52-10 34-4 0-4C-34-4-52-10-52-50Z" fill="#62c95f"/><ellipse cy="-34" rx="33" ry="28" fill="#dbf5b5"/>
    <circle cx="-32" cy="-116" r="24" fill="#62c95f"/><circle cx="32" cy="-116" r="24" fill="#62c95f"/>
    <path d="M-62-86C-62-122 62-122 62-86C62-58-62-58-62-86Z" fill="#62c95f"/>
    <circle cx="-32" cy="-118" r="17" fill="#fff"/><circle cx="32" cy="-118" r="17" fill="#fff"/>${eye(-30, -117, 11, '#2c5f33')}${eye(30, -117, 11, '#2c5f33')}
    <path d="M-34-86Q0-62 34-86" stroke="#27622f" stroke-width="5" fill="none" stroke-linecap="round"/>${cheek(-46, -84)}${cheek(46, -84)}
    <path d="M-34-8q-10 8-18 6m18-6q0 8-6 10M34-8q10 8 18 6m-18-6q0 8 6 10" stroke="#3f9e4c" stroke-width="7" stroke-linecap="round" fill="none"/><g transform="translate(0 -124)">${hat}</g>`;

  const owl = (hat = '') => `<path d="M-30-6v14M-18-6v14M30-6v14M18-6v14" stroke="#f2a23a" stroke-width="7" stroke-linecap="round"/>
    <path d="M-58-150L-44-120L44-120L58-150C72-60 60-2 0-2C-60-2-72-60-58-150Z" fill="#8d6bb8"/>
    <path d="M-60-92C-84-60-70-24-44-14C-36-44-42-76-60-92Z" fill="#6c4b99"/><path d="M60-92C84-60 70-24 44-14C36-44 42-76 60-92Z" fill="#6c4b99"/>
    <ellipse cy="-42" rx="33" ry="36" fill="#e9dcf7"/><path d="M-18-54q9 10 18 0q9 10 18 0M-18-34q9 10 18 0q9 10 18 0" stroke="#b79bd8" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="-25" cy="-102" r="27" fill="#fff6df"/><circle cx="25" cy="-102" r="27" fill="#fff6df"/>${eye(-23, -102, 15, '#d98a12')}${eye(23, -102, 15, '#d98a12')}
    <path d="M-9-88H9L0-70Z" fill="#f2a23a" stroke="#f2a23a" stroke-width="3" stroke-linejoin="round"/><g transform="translate(0 -134)">${hat}</g>`;

  const bunny = () => `${shadow(50)}<circle cx="-42" cy="-34" r="16" fill="#fff"/>
    <ellipse cx="-4" cy="-42" rx="42" ry="40" fill="#e9ddd6"/><ellipse cx="4" cy="-34" rx="25" ry="27" fill="#fff"/><ellipse cx="-20" cy="-7" rx="25" ry="10" fill="#fff"/><ellipse cx="24" cy="-7" rx="22" ry="10" fill="#fff"/>
    <path d="M-14-126C-40-190-26-214-10-208C8-198 6-150 4-124Z" fill="#e9ddd6"/><path d="M14-126C12-186 32-210 44-198C56-182 40-146 30-120Z" fill="#e9ddd6"/>
    <path d="M-10-136C-24-176-18-194-11-192C-2-186-2-154-2-136Z" fill="#ffb3c8"/><path d="M20-132C20-172 32-190 38-186C44-176 34-148 28-130Z" fill="#ffb3c8"/>
    <ellipse cx="8" cy="-100" rx="42" ry="37" fill="#f4ebe5"/>${eye(-6, -104, 10, '#6b3f2f')}${eye(26, -104, 10, '#6b3f2f')}<path d="M5-91H16L10-84Z" fill="#ff7fa8"/>
    <path d="M10-84q-6 9-13 3M10-84q6 9 13 3" stroke="#a8566f" stroke-width="3.5" fill="none" stroke-linecap="round"/>${cheek(-18, -88, 9)}${cheek(38, -88, 9)}`;

  const turtle = () => `${shadow(80)}<ellipse cx="-46" cy="-14" rx="18" ry="14" fill="#6fb56a"/><ellipse cx="38" cy="-14" rx="18" ry="14" fill="#6fb56a"/><path d="M-78-26L-100-14L-74-12Z" fill="#6fb56a"/>
    <path d="M46-34C66-40 58-88 88-94C122-98 130-54 104-46C84-42 80-20 50-16Z" fill="#8ed085"/>
    <path d="M-80-24C-78-108 58-112 62-24Z" fill="#3f8f8a"/><path d="M-84-28H66Q68-12 56-12H-74Q-88-12-84-28Z" fill="#f0d28a"/>
    <path d="M-28-82L6-84L16-54L-10-38L-38-54ZM-66-56L-50-66L-46-46L-60-34ZM28-70L46-54L44-36L26-44Z" fill="#6cc0b4"/>
    ${eye(98, -76, 9, '#27622f')}<path d="M100-58Q110-54 116-61" stroke="#27622f" stroke-width="3.5" fill="none" stroke-linecap="round"/>${cheek(88, -60, 7)}`;

  const butterfly = (a = '#ff8fc4', b = '#ffd24a') => `<g class="flap"><path d="M0 0C-14-34-46-34-44-10C-43 6-20 8 0 0C-24 6-34 26-20 32C-8 34-2 16 0 0Z" fill="${a}"/><path d="M0 0C14-34 46-34 44-10C43 6 20 8 0 0C24 6 34 26 20 32C8 34 2 16 0 0Z" fill="${a}"/>
    <circle cx="-28" cy="-12" r="7" fill="${b}"/><circle cx="28" cy="-12" r="7" fill="${b}"/></g><path d="M0-12V20" stroke="#4b2a6b" stroke-width="6" stroke-linecap="round"/><path d="M0-12q-4-12-12-14M0-12q4-12 12-14" stroke="#4b2a6b" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;

  // ---------- things to pick up (centred on 0,0, about 100 wide) ----------
  const item = {
    key: s => `<g fill="none" stroke="#b86f0c" stroke-width="22" stroke-linecap="round"><path d="M0-4V48M0 26H18M0 46H18"/></g><g fill="none" stroke="url(#gold)" stroke-width="14" stroke-linecap="round"><path d="M0-4V48M0 26H18M0 46H18"/></g>
      <g transform="translate(0 -24)"><g fill="url(#gold)" stroke="#b86f0c" stroke-width="5">${shape[s](30)}</g><g fill="${{ heart: '#ff5b9d', star: '#5fb8ff', moon: '#a77bff' }[s]}">${shape[s](17)}</g></g>`,
    leaves: () => `<path d="M-40 40Q0 10 34-40" stroke="#8a5433" stroke-width="7" fill="none" stroke-linecap="round"/>${[[-24, 26, -60], [-14, 14, 150], [2, 6, -50], [10, -10, 160], [24, -22, -40], [34, -38, 30]].map(([x, y, r], i) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0Q8-26 40-20Q30 8 0 0Z" fill="${i % 2 ? '#4fae4a' : '#79cf5a'}"/>`).join('')}`,
    fish: () => `<path d="M26 0L50-24V24Z" fill="#ff8b3d"/><path d="M-46 0C-30-36 20-32 32 0C20 32-30 36-46 0Z" fill="#ffab52"/><path d="M-6-26Q8-44 20-22Z" fill="#ff8b3d"/><path d="M-12-20Q0 0-12 20" stroke="#ff8b3d" stroke-width="4" fill="none"/><path d="M6-10q8 10 0 20" stroke="#ff8b3d" stroke-width="4" fill="none" stroke-linecap="round"/>${eye(-27, -6, 6)}<path d="M-42 8q6 4 11 0" stroke="#a84f14" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    sock: () => `<path d="M-14-46H22V4Q22 22 6 30L-20 44Q-42 46-42 26Q-40 14-26 8L-14 0Z" fill="#fff"/><path d="M-14-32H22V-20H-14ZM-14-8H22V4L21 8H-22L-14 0ZM-40 18Q-30 10-20 24Q-14 36-22 44Q-44 44-42 24Z" fill="#ff5b7f"/><path d="M-18-50H26V-36H-18Z" fill="#62c9ff"/>`,
    lantern: () => `<circle r="62" fill="url(#glow)"/><path d="M-18-34Q0-66 18-34" stroke="#7a4a2b" stroke-width="6" fill="none"/><path d="M-26-22L-16-36H16L26-22Z" fill="#c2562f"/><rect x="-22" y="-22" width="44" height="52" rx="6" fill="#ffe99a"/><path d="M0 22C-16 14-8-2 0-14C8-2 16 14 0 22Z" fill="#ff8b2e"/><path d="M0 20C-8 14-4 6 0 0C4 6 8 14 0 20Z" fill="#fff3b0"/><path d="M-22-22V30M22-22V30" stroke="#c2562f" stroke-width="5"/><rect x="-28" y="28" width="56" height="12" rx="5" fill="#c2562f"/>`,
    umbrella: () => `<path d="M0-30V34Q0 46 11 46Q21 46 21 35" stroke="#7a4a2b" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-50 2C-48-54 48-54 50 2Q38-10 25 2Q12-10 0 2Q-12-10-25 2Q-38-10-50 2Z" fill="#4fb3e8"/><path d="M-25 2C-22-30-10-40 0-41C10-40 22-30 25 2Q12-10 0 2Q-12-10-25 2Z" fill="#ffe066"/><path d="M0-41V-50" stroke="#7a4a2b" stroke-width="6" stroke-linecap="round"/>`,
    teapot: () => `<path d="M30-6Q56-20 48 8Q42 22 26 20" stroke="#e85d8f" stroke-width="8" fill="none"/><path d="M-30 4Q-46 2-52-22" stroke="#ff8fb5" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M-34 6C-34-38 34-38 34 6C34 40-34 40-34 6Z" fill="#ff8fb5"/><path d="M-20-24Q0-36 20-24Q0-16-20-24Z" fill="#e85d8f"/><circle cy="-36" r="7" fill="#e85d8f"/><g fill="#fff"><circle cx="-12" cy="8" r="6"/><circle cx="10" cy="14" r="6"/><circle cx="8" cy="-6" r="6"/></g>`,
  };

  // ---------- scenery ----------
  const sky = id => `<rect x="-2500" y="-2500" width="6600" height="3300" fill="url(#${id})"/>`;
  const ground = (y, top, col, bump = 26) => `<path d="M-2500 ${y}Q-1700 ${y - bump} -900 ${y}T700 ${y}T2300 ${y}T3900 ${y}V3400H-2500Z" fill="${col}"/><path d="M-2500 ${y}Q-1700 ${y - bump} -900 ${y}T700 ${y}T2300 ${y}T3900 ${y}V${y + 16}Q3100 ${y + bump + 16} 2300 ${y + 16}T700 ${y + 16}T-900 ${y + 16}T-2500 ${y + 16}Z" fill="${top}"/>`;
  const cloud = (x, y, s, o = .95) => at(x, y, s, `<path d="M-100 20C-130 20-130-22-96-22C-92-60-36-66-22-38C-4-70 52-60 54-28C96-34 112 20 74 20Z" fill="#fff" opacity="${o}"/>`, 'drift');
  const hill = (x, y, rx, ry, f) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`;
  const flower = (x, y, s, c) => at(x, y, s, `<path d="M0 0V-26" stroke="#3f8f45" stroke-width="5" stroke-linecap="round"/><g transform="translate(0 -34)">${[0, 72, 144, 216, 288].map(r => `<ellipse transform="rotate(${r})" cy="-10" rx="7.5" ry="10" fill="${c}"/>`).join('')}<circle r="6" fill="#fff0a8"/></g>`);
  const flowers = list => list.map(([x, y, s, c]) => flower(x, y, s, c)).join('');
  const roundTree = (x, y, s, a = '#4aa35a', b = '#6cc46a') => at(x, y, s, `<path d="M-16 0L-10-120H10L16 0Z" fill="#8a5a3a"/><circle cy="-180" r="86" fill="${a}"/><circle cx="-50" cy="-150" r="56" fill="${a}"/><circle cx="54" cy="-146" r="54" fill="${a}"/><circle cx="-18" cy="-206" r="54" fill="${b}"/><circle cx="-56" cy="-164" r="34" fill="${b}"/>`);

  const castle = (night = false) => {
    const w = night ? '#7a6bb8' : '#fbe6f4', sh = night ? '#5d4f9c' : '#e8c3e0', r1 = night ? '#d0508f' : '#ff86b8', r2 = night ? '#6b55d6' : '#a58bf0', win = night ? '#ffe48a' : '#8f7bc9';
    const tower = (x, base, W, h, roof) => `<rect x="${x - W / 2}" y="${base - h}" width="${W}" height="${h}" fill="${w}"/><rect x="${x + W / 6}" y="${base - h}" width="${W / 3}" height="${h}" fill="${sh}"/>
      <path d="M${x - W * .68} ${base - h}Q${x - W * .1} ${base - h - W * .7} ${x} ${base - h - W * 1.7}Q${x + W * .1} ${base - h - W * .7} ${x + W * .68} ${base - h}Z" fill="${roof}"/>
      <path d="M${x} ${base - h - W * 1.65}v-34l34 11l-34 11" fill="#ffd24a" stroke="#ffd24a" stroke-width="4" stroke-linejoin="round"/>
      <path d="M${x - 13} ${base - h + 74}v-24a13 13 0 0 1 26 0v24z" fill="${win}"/>`;
    return `${tower(-130, 0, 84, 300, r2)}${tower(130, 0, 84, 300, r2)}${tower(0, 0, 120, 380, r1)}
      <rect x="-230" y="-170" width="460" height="170" fill="${w}"/><path d="M-230-170v-26h36v26h34v-26h36v26h34v-26h36v26h108v-26h36v26h34v-26h36v26h34v-26h36v26z" fill="${w}"/><rect x="-230" y="-34" width="460" height="34" fill="${sh}"/>
      ${tower(-230, 0, 90, 220, r1)}${tower(230, 0, 90, 220, r1)}
      <path d="M-48 0V-74A48 48 0 0 1 48-74V0Z" fill="${night ? '#ffcf6b' : '#a8653f'}"/><path d="M0-122V0" stroke="${sh}" stroke-width="5"/>
      ${[-120, 120].map(x => `<path d="M${x - 15}-80v-26a15 15 0 0 1 30 0v26z" fill="${win}"/>`).join('')}`;
  };

  const chest = (c, open) => {
    const [a, b] = { pink: ['#ff7fb6', '#d9438a'], yellow: ['#ffd24a', '#dc9a14'], blue: ['#5fb8ff', '#2f7fc8'] }[c];
    return `${shadow(92)}${open ? `<path d="M-80-84L-70-150Q0-176 70-150L80-84Z" fill="${b}"/><path d="M-66-90L-58-138Q0-158 58-138L66-90Z" fill="#4a2440"/>` : ''}
      <path d="M-84-84H84L78 0H-78Z" fill="${a}"/><path d="M-80-24H80L78 0H-78Z" fill="${b}"/><path d="M-56-84L-53 0M56-84L53 0" stroke="${b}" stroke-width="13"/>
      ${open ? '' : `<path d="M-88-78C-88-150 88-150 88-78Z" fill="${a}"/><path d="M-58-124L-56-78M58-124L56-78" stroke="${b}" stroke-width="13"/><path d="M-66-104Q-40-126-8-126" stroke="#fff" stroke-width="7" opacity=".6" fill="none" stroke-linecap="round"/>`}
      <rect x="-90" y="-90" width="180" height="16" rx="7" fill="${b}"/><circle cy="-76" r="19" fill="url(#gold)" stroke="#b86f0c" stroke-width="3"/><path d="M0-82v10" stroke="#7a4a2b" stroke-width="7" stroke-linecap="round"/>`;
  };

  const STONE = { pink: ['#ff86b8', '#d9508f', 'heart'], purple: ['#a77bff', '#7a4fd6', 'moon'], yellow: ['#ffd24a', '#dc9a14', 'star'] };
  const stone = c => `<ellipse cy="14" rx="56" ry="27" fill="${STONE[c][1]}"/><ellipse rx="56" ry="27" fill="${STONE[c][0]}"/><g transform="scale(1 .62)" fill="#fff" opacity=".9">${shape[STONE[c][2]](21)}</g>`;
  const arrow = () => `<g class="nudge"><path d="M-62-24H8V-58L74 0L8 58V24H-62Q-74 0-62-24Z" fill="url(#gold)" stroke="#fff" stroke-width="9" stroke-linejoin="round"/></g>`;

  const defs = `<defs>
    <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffe98a"/><stop offset="1" stop-color="#ffae1f"/></linearGradient>
    <radialGradient id="glow"><stop stop-color="#fff3a8" stop-opacity=".95"/><stop offset=".45" stop-color="#ffe066" stop-opacity=".4"/><stop offset="1" stop-color="#ffe066" stop-opacity="0"/></radialGradient>
    <radialGradient id="warm"><stop stop-color="#ffdf8a"/><stop offset=".6" stop-color="#c98455"/><stop offset="1" stop-color="#7a4a5e"/></radialGradient>
    ${[['day', '#58b8f2', '#fbe3f3'], ['noon', '#4fb4ee', '#fff0c4'], ['river', '#6cc4f0', '#e2f7e4'], ['dusk', '#2a1f63', '#8a5bb0'], ['night', '#1c1650', '#7b4fae'], ['title', '#7a5be0', '#ffc3dc']].map(([id, a, b]) =>
      `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="-200" x2="0" y2="700"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('')}
    <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#5cc3ee"/><stop offset=".12" stop-color="#2f8fd0"/><stop offset="1" stop-color="#2468a8"/></linearGradient></defs>`;

  return { at, shadow, eye, cheek, shape, magicStar, crown, princess, unicorn, giraffe, frog, owl, bunny, turtle, butterfly, item, sky, ground, cloud, hill, flower, flowers, roundTree, castle, chest, stone, arrow, defs };
})();
