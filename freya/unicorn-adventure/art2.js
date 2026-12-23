/* Drawings for chapters 6 to 10 and the chapter pictures, added to window.Art.
   Kept apart from art.js, which Freya's other games use too. */
Object.assign(Art, (() => {
  const A = Art, { shadow, eye, cheek } = A;

  // ---------- dragons ----------
  const D = { skin: '#ff8f66', deep: '#e0643f', light: '#ffe3b0', wing: '#ffc94a', wing2: '#f09a2a', horn: '#fff1cf', eye: '#3f8f6b' };
  // Head centred on 0,0. mood: happy, sad or sleep
  const head = (mood = 'happy', mama = false) => `
    <path d="M-34-40C-52-66-50-88-40-${mama ? 112 : 92}C-30-84-20-66-14-50ZM36-42C54-66 54-88 46-${mama ? 112 : 92}C34-84 24-66 18-50Z" fill="${D.horn}" stroke="#e5c78e" stroke-width="3"/>
    <path d="M-54-14L-90-30L-74-4L-88 14L-52 16ZM58-14L94-30L78-4L92 14L56 16Z" fill="${D.wing}"/>
    <path d="M-10-48L2-76L14-48Z" fill="${D.wing}"/>
    <ellipse cx="2" cy="0" rx="64" ry="54" fill="${D.skin}"/><ellipse cx="4" cy="26" rx="44" ry="27" fill="${D.light}"/>
    <ellipse cx="-8" cy="14" rx="4" ry="5" fill="${D.deep}"/><ellipse cx="16" cy="14" rx="4" ry="5" fill="${D.deep}"/>
    ${mood === 'sleep' ? '<path d="M-36-6q12 10 24 0M20-6q12 10 24 0" stroke="#2a1840" stroke-width="5" fill="none" stroke-linecap="round"/>'
      : eye(-24, -8, 14, D.eye, mama ? -1 : 0) + eye(32, -8, 14, D.eye, mama ? 1 : 0)}
    ${mood === 'sad' ? '<path d="M-10 38Q4 26 18 38M-42-30l22-8M50-30l-22-8" stroke="#a33d22" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M-40 6C-48 18-46 26-40 26C-34 26-32 18-40 6Z" fill="#6cc4f0"/>'
      : `<path d="M-14 30Q4 ${mood === 'sleep' ? 36 : 46} 22 30" stroke="#a33d22" stroke-width="4.5" fill="none" stroke-linecap="round"/>`}
    ${cheek(-42, 14)}${cheek(50, 14)}`;
  const foot = (x, s = 1) => `<g transform="translate(${x} 0) scale(${s})"><ellipse cy="-10" rx="25" ry="13" fill="${D.deep}"/><path d="M-22-6l-5 9h11zM-5-3l-1 9 8-1zM16-6l7 9h-12z" fill="${D.horn}"/></g>`;
  const pip = (mood = 'happy') => `${shadow(66)}
    <path d="M-34-34C-70-10-104-24-104-60" stroke="${D.skin}" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M-104-92L-124-54L-86-56Z" fill="${D.wing}"/>
    <g class="wave"><path d="M30-94C54-138 86-144 108-134C98-122 100-112 104-102C90-104 82-96 82-86C64-90 46-80 34-72Z" fill="${D.wing}"/></g>
    <path d="M-30-94C-54-138-86-144-108-134C-98-122-100-112-104-102C-90-104-82-96-82-86C-64-90-46-80-34-72Z" fill="${D.wing2}"/>
    ${foot(-26)}${foot(26)}<ellipse cy="-58" rx="48" ry="52" fill="${D.skin}"/><ellipse cx="3" cy="-50" rx="31" ry="38" fill="${D.light}"/>
    <path d="M-20-62h46M-25-46h56M-19-30h44" stroke="#f2c883" stroke-width="4" stroke-linecap="round"/>
    <path d="M-40-78Q-54-62-36-54M42-78Q56-62 40-54" stroke="${D.deep}" stroke-width="13" fill="none" stroke-linecap="round"/>
    <g transform="translate(0 -142)">${head(mood)}</g>`;
  const mama = (mood = 'happy') => `${shadow(150)}
    <path d="M-80-40C-150 0-230-20-236-100" stroke="${D.skin}" stroke-width="42" fill="none" stroke-linecap="round"/><path d="M-238-170L-276-92L-200-96Z" fill="${D.wing}"/>
    <path d="M-60-220C-110-340-210-370-280-340C-250-310-262-280-270-250C-232-258-206-236-206-206C-160-220-110-200-76-160Z" fill="${D.wing2}"/>
    <g class="wave"><path d="M60-220C110-340 210-370 280-340C250-310 262-280 270-250C232-258 206-236 206-206C160-220 110-200 76-160Z" fill="${D.wing}"/></g>
    ${foot(-62, 1.8)}${foot(62, 1.8)}
    <path d="M-104-90C-104-180-60-210-46-290H50C64-210 106-180 106-90C106 0-104 0-104-90Z" fill="${D.skin}"/><path d="M-62-84C-62-160-30-190-24-270H30C36-190 68-160 68-84C68-14-62-14-62-84Z" fill="${D.light}"/>
    <path d="M-20-236h46M-30-200h66M-44-160h96M-54-122h114M-54-84h114M-42-48h92" stroke="#f2c883" stroke-width="6" stroke-linecap="round"/>
    <path d="M-88-140Q-130-100-76-78M90-140Q132-100 80-78" stroke="${D.deep}" stroke-width="26" fill="none" stroke-linecap="round"/>
    <g transform="translate(0 -320) scale(1.3)">${head(mood, true)}</g>`;
  // Mama in the air, facing right, with whoever rides on her back
  const flying = riders => `
    <path d="M-150-10C-260 30-330-10-390-60" stroke="${D.skin}" stroke-width="44" fill="none" stroke-linecap="round"/><path d="M-440-110L-420-30L-364-84Z" fill="${D.wing}"/>
    <g class="beat"><path d="M-20-40C-60-190-10-300 90-340C84-300 110-280 140-262C116-246 120-216 134-190C104-180 96-120 96-40Z" fill="${D.wing2}"/></g>
    <path d="M-190-10C-190-90 100-90 150-60C200-90 220-140 236-190L310-150C300-80 260 0 190 30C80 80-190 70-190-10Z" fill="${D.skin}"/><path d="M-150 22C-40 76 120 66 190 22C240-14 270-70 290-120L304-140C300-80 260 0 190 30C100 72-80 70-150 22Z" fill="${D.light}"/>
    <path d="M-110 46q-10 34 24 34h20M80 50q-10 34 24 34h20" stroke="${D.deep}" stroke-width="26" fill="none" stroke-linecap="round"/>
    <g transform="translate(280 -210) scale(1.15)">${head('happy', true)}</g>
    <g transform="translate(-60 0)"><g class="beat"><path d="M-70 0C-150-120-140-240-50-320C-40-280-10-270 26-262C10-236 20-210 44-186C16-160 40-60 30 0Z" fill="${D.wing}"/><path d="M-50-300C-80-200-60-90-20-6M20-256C-20-180-20-90 6-6" stroke="${D.wing2}" stroke-width="7" fill="none" stroke-linecap="round"/></g></g>
    ${riders}`;

  const nest = (w = 150) => `<ellipse cy="0" rx="${w}" ry="${w * .22}" fill="#a8703f"/><ellipse cy="${-w * .06}" rx="${w * .86}" ry="${w * .14}" fill="#7a4a2b"/>`;
  const nestFront = (w = 150) => `<path d="M${-w} 0Q0 ${w * .34} ${w} 0Q${w * .9} ${w * .42} 0 ${w * .42}Q${-w * .9} ${w * .42} ${-w} 0Z" fill="#c08a4e"/><path d="M${-w * .8} ${w * .12}l${w * .4} ${w * .16}M${-w * .3} ${w * .3}l${w * .5}-${w * .1}M${w * .3} ${w * .28}l${w * .45}-${w * .16}M${-w * .55} ${w * .3}l${w * .3}-${w * .12}" stroke="#8a5a30" stroke-width="7" stroke-linecap="round"/>`;
  const egg = (cracks = 0) => `<path d="M0-250C70-250 112-150 112-92C112-30 66 0 0 0C-66 0-112-30-112-92C-112-150-70-250 0-250Z" fill="#fff3d9"/><path d="M40-240C86-214 112-140 112-92C112-30 66 0 0 0C-20 0-40-3-56-9C40-10 90-80 40-240Z" fill="#f3d6a6"/>
    <g fill="${D.skin}"><circle cx="-46" cy="-150" r="22"/><circle cx="30" cy="-186" r="16"/><circle cx="56" cy="-96" r="25"/><circle cx="-24" cy="-62" r="19"/><circle cx="-80" cy="-88" r="12"/><circle cx="6" cy="-120" r="11"/></g>
    <g stroke="#7a4a2b" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round">${['M-8-250l12 28-22 22 20 24', 'M-2-176l26 22-14 26 28 18', 'M-18-200l-32 14 4 30-32 16-6 24'].slice(0, cracks).map(d => `<path d="${d}"/>`).join('')}</g>`;
  const shell = () => `<path d="M-112-92L-80-124L-50-88L-18-128L16-90L48-126L80-90L112-116V-92C112-30 66 0 0 0C-66 0-112-30-112-92Z" fill="#fff3d9"/><g fill="${D.skin}"><circle cx="56" cy="-60" r="20"/><circle cx="-34" cy="-50" r="19"/><circle cx="-80" cy="-74" r="10"/></g>`;

  const face = mood => `<circle r="66" fill="${{ happy: '#ffd84f', sad: '#7cc8ff', angry: '#ff7a66' }[mood]}" stroke="#fff" stroke-width="8"/><ellipse cx="-22" cy="-10" rx="8" ry="11" fill="#3b2363"/><ellipse cx="22" cy="-10" rx="8" ry="11" fill="#3b2363"/>
    <path d="${{ happy: 'M-28 16Q0 46 28 16', sad: 'M-24 36Q0 12 24 36M-36-30l18-8M36-30l-18-8', angry: 'M-22 32Q0 20 22 32M-38-38l24 12M38-38l-24 12' }[mood]}" stroke="#3b2363" stroke-width="8" fill="none" stroke-linecap="round"/>${mood === 'sad' ? '<path d="M-30 8C-38 20-36 28-30 28C-24 28-22 20-30 8Z" fill="#fff"/>' : ''}`;

  // ---------- footprints, centred, about 90 wide, toes up ----------
  const toe = (r, l) => `<path transform="translate(0 16) rotate(${r})" d="M-11 0C-14-${l * .6}-9-${l * .8} 0-${l + 10}C9-${l * .8} 14-${l * .6} 11 0Z"/>`;
  const print = {
    dragon: () => `<ellipse cy="20" rx="26" ry="19"/>${toe(-52, 46)}${toe(0, 52)}${toe(52, 46)}`,
    small: () => `<g transform="scale(.42)">${print.dragon()}</g>`,
    five: () => `<ellipse cy="16" rx="32" ry="20"/>${[-80, -40, 0, 40, 80].map(r => toe(r, 48)).join('')}`,
    bunny: () => `<ellipse cx="-17" cy="-14" rx="11" ry="27"/><ellipse cx="17" cy="-14" rx="11" ry="27"/><circle cx="-8" cy="30" r="9"/><circle cx="10" cy="38" r="9"/>`,
    hoof: () => `<path d="M-30 26C-40-40 40-40 30 26L14 26C20-14-20-14-14 26Z"/>`,
    bird: () => `<path d="M0 36V-36M0 8L-28-20M0 8L28-20M0 36" fill="none" stroke="#7a4f2a" stroke-width="8" stroke-linecap="round"/>`,
    paw: () => `<path d="M0 0C16 0 28 16 26 28C22 40 8 32 0 32C-8 32-22 40-26 28C-28 16-16 0 0 0Z"/><circle cx="-29" cy="-4" r="9.5"/><circle cx="-11" cy="-19" r="10.5"/><circle cx="11" cy="-19" r="10.5"/><circle cx="29" cy="-4" r="9.5"/>`,
  };

  const beaver = () => `${shadow(70)}<path d="M-40-30C-100-20-130-60-116-88C-90-100-50-80-34-50Z" fill="#6b4226"/><path d="M-104-78l40 34M-88-88l36 34M-114-58l34 18" stroke="#8a5a38" stroke-width="4"/>
    <ellipse cx="-24" cy="-8" rx="24" ry="11" fill="#6b4226"/><ellipse cx="26" cy="-8" rx="24" ry="11" fill="#6b4226"/><ellipse cy="-56" rx="50" ry="52" fill="#a56a3c"/><ellipse cx="3" cy="-46" rx="31" ry="36" fill="#e2b684"/>
    <path d="M-42-76Q-56-56-34-50M44-76Q58-56 36-50" stroke="#8a5530" stroke-width="14" fill="none" stroke-linecap="round"/>
    <circle cx="-42" cy="-166" r="15" fill="#8a5530"/><circle cx="46" cy="-166" r="15" fill="#8a5530"/><ellipse cx="2" cy="-132" rx="58" ry="49" fill="#a56a3c"/><ellipse cx="4" cy="-112" rx="34" ry="23" fill="#e2b684"/>
    ${eye(-20, -142, 11, '#4a2a1a')}${eye(28, -142, 11, '#4a2a1a')}<ellipse cx="4" cy="-124" rx="12" ry="8" fill="#3a2114"/><path d="M-8-100h24v17q-6 4-12 0q-6 4-12 0Z" fill="#fff" stroke="#d9cbb8" stroke-width="2"/><path d="M4-100v15" stroke="#d9cbb8" stroke-width="2"/><path d="M-16-104Q4-94 24-104" stroke="#6b4226" stroke-width="4" fill="none" stroke-linecap="round"/>${cheek(-36, -118)}${cheek(44, -118)}
    <path d="M-56-164C-50-204 54-204 60-164Z" fill="#ffc83a"/><rect x="-66" y="-170" width="136" height="13" rx="6" fill="#f0a51e"/><path d="M2-194v28" stroke="#f0a51e" stroke-width="10" stroke-linecap="round"/>`;
  // A log lying flat, its middle on 0,0
  const log = w => `<rect x="${-w / 2}" y="-19" width="${w}" height="38" rx="15" fill="#a8703f"/><path d="M${-w / 2 + 14}-7H${w / 2 - 34}M${-w / 2 + 26} 7H${w / 2 - 44}" stroke="#865329" stroke-width="4" stroke-linecap="round"/><ellipse cx="${w / 2 - 9}" rx="10" ry="19" fill="#e3b983"/><ellipse cx="${w / 2 - 9}" rx="4" ry="9" fill="none" stroke="#b98a52" stroke-width="3"/>`;

  // ---------- things for the snowy mountain ----------
  const hatArt = `<path d="M-50 20C-54-46-28-64 0-64C28-64 54-46 50 20Z" fill="#5fb2ff"/><path d="M-46-14L-30-30L-14-14L2-30L18-14L34-30L48-14" stroke="#fff" stroke-width="7" fill="none" stroke-linejoin="round"/><rect x="-58" y="8" width="116" height="28" rx="14" fill="#fff"/><circle cy="-66" r="19" fill="#fff"/>`;
  const capeArt = `<path d="M-32-176C-70-160-94-90-104-34Q-70-20-46-32C-34-80-22-130-6-166ZM32-176C70-160 94-90 104-34Q70-20 46-32C34-80 22-130 6-166Z" fill="#e8384f"/><path d="M-104-34Q-70-20-46-32L-43-46Q-70-34-101-50ZM104-34Q70-20 46-32L43-46Q70-34 101-50Z" fill="#fff"/><path d="M-38-172Q0-146 38-172" stroke="#fff" stroke-width="20" fill="none" stroke-linecap="round"/>`;
  const scarfArt = `<path d="M-36-186Q0-160 36-186" stroke="#5fcf6a" stroke-width="25" fill="none" stroke-linecap="round"/><path d="M14-176L24-104" stroke="#5fcf6a" stroke-width="24"/><path d="M13-150l22-4M16-126l22-4" stroke="#fff" stroke-width="6"/><path d="M14-102v12M24-103v12M34-105v12" stroke="#5fcf6a" stroke-width="5" stroke-linecap="round"/>`;
  const wear = {
    hat: `<g transform="translate(0 -300) scale(1.12)">${hatArt}</g>`, cape: capeArt, scarf: scarfArt,
  };
  const clothes = {
    hat: () => `<g transform="translate(0 8) scale(.8)">${hatArt}</g>`,
    scarf: () => `<path d="M-40-24Q0 14 40-24" stroke="#5fcf6a" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M12-4L24 40" stroke="#5fcf6a" stroke-width="21"/><path d="M8 14l24-6M14 30l22-6" stroke="#fff" stroke-width="5"/><path d="M16 42v9M25 41v9M33 38v9" stroke="#5fcf6a" stroke-width="5" stroke-linecap="round"/>`,
    cape: () => `<g transform="translate(0 56) scale(.54)">${capeArt}</g>`,
    glasses: () => `<path d="M-14-4Q0-14 14-4" stroke="#ff5b9d" stroke-width="8" fill="none"/><rect x="-52" y="-22" width="42" height="36" rx="15" fill="#3b2363" stroke="#ff5b9d" stroke-width="7"/><rect x="10" y="-22" width="42" height="36" rx="15" fill="#3b2363" stroke="#ff5b9d" stroke-width="7"/><path d="M-42-10l10-6M20-10l10-6" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
    ring: () => `<circle r="35" fill="none" stroke="#fff" stroke-width="26"/><circle r="35" fill="none" stroke="#ff7fb6" stroke-width="26" stroke-dasharray="27.5 27.5"/><circle r="48" fill="none" stroke="#e9a8c6" stroke-width="2"/>`,
    icecream: () => `<path d="M-24-2L0 52L24-2Z" fill="#e3a758"/><path d="M-14 6l22 26M14 6l-22 26" stroke="#b97c34" stroke-width="3"/><circle cx="-14" cy="-14" r="19" fill="#ff9cc4"/><circle cx="14" cy="-14" r="19" fill="#fff3d9"/><circle cy="-34" r="19" fill="#8fe0c4"/><circle cy="-54" r="7" fill="#e8384f"/>`,
  };
  const pine = (x, y, s, f = '#2f7f6b', snow = true) => A.at(x, y, s, `<rect x="-14" y="-40" width="28" height="44" fill="#6b4a3a"/><path d="M0-330L74-190H40L98-90H54L116-30H-116L-54-90H-98L-40-190H-74Z" fill="${f}"/>${snow ? '<path d="M0-330L38-258Q18-270 0-254Q-18-270-38-258ZM-74-190L-40-190L-50-172ZM74-190L40-190L50-172Z" fill="#fff"/>' : ''}`);
  // A mountain cave: icy ones are full of snow, the warm one has flowers at the door
  const den = warm => `<path d="M-120 0C-126-150-60-190 0-190C60-190 126-150 120 0Z" fill="#9aa6cf"/><path d="M-84 0C-88-108-44-140 0-140C44-140 88-108 84 0Z" fill="${warm ? 'url(#warm)' : '#33406f'}"/>
    ${warm ? `<ellipse cy="4" rx="130" ry="20" fill="#7cc96a"/>${A.flowers([[-92, 8, .9, '#ff8fc4'], [-50, 14, .8, '#ffd24a'], [60, 14, .9, '#ff8fc4'], [98, 6, .8, '#fff']])}<g fill="#fff" opacity=".75" class="puff"><circle cx="20" cy="-206" r="16"/><circle cx="38" cy="-234" r="22"/><circle cx="24" cy="-268" r="28"/></g>`
      : `<path d="M-110-90C-96-170-50-196 0-196C50-196 96-170 110-90C80-150 44-160 0-160C-44-160-80-150-110-90Z" fill="#fff"/><path d="M-60-128l8 44 10-50M-22-140l8 54 10-54M22-140l8 40 10-46" fill="#cfeaff"/><path d="M-130 8C-120-40-70-34-54-54C-30-76 14-70 28-48C60-50 120-40 130 8Z" fill="#fff"/><path d="M-130 8C-60-14 60-14 130 8Z" fill="#dbe8fb"/>`}`;

  // ---------- the pictures on the chapter page, 300 by 225 ----------
  const S = (x, y, s, art) => `<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
  const scene = (sky, land, y, inner) => `<rect width="300" height="225" fill="${sky}"/><path d="M0 ${y}Q75 ${y - 12} 150 ${y}T300 ${y}V225H0Z" fill="${land}"/>${inner}`;
  const night = [[30, 30], [90, 60], [250, 26], [200, 70], [150, 28]].map(([x, y]) => S(x, y, 1, `<g fill="#fff4c4">${A.shape.star(6)}</g>`)).join('');
  const steps = kind => [[78, 200, -8], [128, 158, 12], [182, 118, -4], [228, 72, 14]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${35 + r}) scale(.62)" fill="#7a4f2a">${print[kind]()}</g>`).join('');
  const covers = [null,
    () => scene('#8fd3f5', '#7ed472', 170, `<path d="M20 190V60Q150 0 280 60V190" fill="#3f9a55"/><path d="M92 196V100A58 58 0 0 1 208 100V196Z" fill="#bfe6f8" stroke="#fff" stroke-width="9"/><path d="M116 194V58M138 194V46M162 194V46M184 194V58" stroke="#b77be0" stroke-width="6"/>` + S(150, 142, .62, `<path d="M-34-44V-64A34 34 0 0 1 34-64V-44" fill="none" stroke="#e08a12" stroke-width="13"/><rect x="-66" y="-48" width="132" height="112" rx="26" fill="url(#gold)" stroke="#b86f0c" stroke-width="5"/><g transform="translate(0 9)" fill="#4a2a70">${A.shape.heart(35)}</g>`)),
    () => scene('#7cc8f2', '#b9d96a', 185, S(110, 215, .37, A.giraffe()) + `<path d="M236 210L246 90H262L270 210Z" fill="#9a6238"/><ellipse cx="252" cy="70" rx="58" ry="40" fill="#5fb055"/>` + S(196, 40, .5, A.magicStar(42))),
    () => scene('#a8dcf2', '#7ccb70', 90, `<path d="M0 118Q150 98 300 118V225H0Z" fill="#3f9fdc"/>` + ['pink', 'purple', 'pink', 'purple'].map((c, i) => S(42 + i * 72, 190 - i % 2 * 6, .62, A.stone(c))).join('') + S(150, 150, .72, A.frog())),
    () => scene('#4b3a8c', '#4f9a78', 185, night + `<path d="M50 196C40 80 100 50 160 50C230 50 270 90 260 196Z" fill="#7b6fa6"/><path d="M86 196C82 110 120 86 156 86C200 86 226 112 224 196Z" fill="#1d1440"/>` + S(156, 188, .56, A.chest('blue')) + S(52, 116, .5, A.owl())),
    () => scene('#33267a', '#8468cc', 170, night + `<g fill="none" stroke-width="13">${['#ff6b8f', '#ffa64d', '#ffe066', '#6fdc8c', '#5fb8ff'].map((c, i) => `<circle cx="150" cy="190" r="${140 - i * 13}" stroke="${c}"/>`).join('')}</g><path d="M0 172Q75 160 150 172T300 172V225H0Z" fill="#8468cc"/>` + S(140, 214, .42, A.unicorn(0, true))),
    () => scene('#8fd3f5', '#7ed472', 160, S(150, 186, .82, nest()) + S(150, 196, .66, egg(2)) + S(150, 186, .82, nestFront())),
    () => scene('#bfe3a8', '#e8cf98', 20, steps('dragon')),
    () => scene('#a8dcf2', '#5cb0dc', 140, `<path d="M0 130H66L50 225H0ZM234 130H300V225H250Z" fill="#6fbd5e"/><path d="M50 128H126M178 128H250" stroke="#c08a4e" stroke-width="17" stroke-linecap="round"/><path d="M50 120Q150 84 250 120" fill="none" stroke="#8a5a30" stroke-width="5"/>` + S(150, 222, .7, beaver())),
    () => scene('#b9d5f7', '#fff', 175, `<path d="M20 190L150 20L280 190Z" fill="#8b98c8"/><path d="M150 20L192 76Q170 66 150 84Q130 66 108 76Z" fill="#fff"/><path d="M0 178Q75 164 150 178T300 178V225H0Z" fill="#fff"/>` + S(150, 218, .46, A.princess(0) + wear.cape + wear.scarf + wear.hat)),
    () => scene('#c98455', '#8a5a5e', 175, `<circle cx="150" cy="110" r="150" fill="url(#warm)"/>` + S(128, 212, .42, mama()) + S(222, 214, .5, pip())),
  ];

  return { head, pip, mama, flying, nest, nestFront, egg, shell, face, print, beaver, log, wear, clothes, pine, den, covers };
})());
