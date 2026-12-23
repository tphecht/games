// All the pictures, drawn as SVG strings so there are no image files to load.

const INK = '#2f1c4a';

const DRAGON_COLORS = {
  marigold: { name: 'Marigold', body: '#ffad33', dark: '#e07f16', belly: '#ffe7ad', wing: '#f2604c' },
  teal: { name: 'Teal', body: '#35b8a6', dark: '#1c8a80', belly: '#d8f5d0', wing: '#ffc145' },
  rose: { name: 'Rose', body: '#f4769b', dark: '#cf4a78', belly: '#ffe0dc', wing: '#8d6be0' },
  violet: { name: 'Violet', body: '#9470e8', dark: '#6c48c4', belly: '#eadcff', wing: '#45c4d6' }
};

// grow runs from 0 (just hatched) to 1 (all grown up)
function dragonArt(color, grow) {
  const c = DRAGON_COLORS[color] || DRAGON_COLORS.marigold;
  const head = 1.12 - grow * 0.2;
  const wing = 0.62 + grow * 0.6;
  const horn = 0.55 + grow * 0.75;
  const body = 0.86 + grow * 0.14;
  return `
<svg class="dragon-svg" viewBox="0 0 260 240" aria-hidden="true">
  <g stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
    <g class="d-wing" transform="translate(88 128) scale(${wing})">
      <path d="M0 0 C-14 -46 -48 -76 -84 -80 C-76 -66 -76 -56 -80 -44 C-68 -44 -62 -36 -62 -24 C-50 -28 -40 -20 -38 -6 C-28 -10 -12 -8 0 0Z" fill="${c.wing}"/>
      <path d="M-4 -6 C-24 -30 -48 -52 -80 -76 M-8 -6 C-28 -20 -42 -26 -60 -26" fill="none" stroke-width="3.5"/>
    </g>
    <g transform="translate(112 218) scale(${body}) translate(-112 -218)">
      <path class="d-tail" d="M76 200 C40 214 14 196 20 166 C22 154 34 152 38 160 C32 180 50 188 78 172Z" fill="${c.body}"/>
      <path d="M30 164 C14 160 8 144 14 128 C30 130 46 142 42 160 C38 164 34 165 30 164Z" fill="${c.wing}"/>
      <path d="M70 208 C52 160 76 112 116 104 C150 102 168 140 164 180 C162 204 152 218 128 218 L84 218 C76 218 72 214 70 208Z" fill="${c.body}"/>
      <path d="M118 210 C104 176 112 142 136 126 C156 136 166 160 162 186 C160 204 150 214 134 215Z" fill="${c.belly}" stroke="none"/>
      <path d="M116 158 C130 162 146 162 160 156 M114 178 C130 183 148 183 162 177 M116 198 C130 202 146 202 158 197" fill="none" stroke="${c.dark}" stroke-width="3" opacity=".55"/>
      <path d="M70 140 l-16 -7 l9 -13 M66 166 l-17 -3 l6 -14" fill="${c.wing}" transform="translate(6 -2)"/>
      <path d="M70 218 C62 190 84 176 102 186 C114 194 112 210 108 218Z" fill="${c.body}"/>
      <path d="M70 218 h50 a9 9 0 0 0 -9 -11 h-12" fill="${c.body}"/>
      <path d="M134 218 h32 a10 10 0 0 0 -10 -12 h-14 a10 10 0 0 0 -8 12Z" fill="${c.body}"/>
      <path d="M140 146 C150 152 164 152 172 144 C178 150 172 162 160 165 C148 167 138 162 134 156" fill="${c.body}"/>
    </g>
    <g transform="translate(130 ${118 + (1 - body) * 40}) scale(${head}) translate(-130 -118)">
      <g class="d-head">
        <g transform="translate(112 48) scale(${horn})"><path d="M-10 6 C-18 -14 -32 -24 -46 -24 C-42 -8 -32 10 -8 18Z" fill="${c.belly}"/></g>
        <path d="M94 74 C76 66 62 70 52 80 C64 84 66 92 64 102 C78 104 90 100 98 92Z" fill="${c.wing}"/>
        <path d="M90 84 C84 48 116 28 146 36 C164 41 174 54 178 66 C204 64 222 74 222 90 C222 108 204 116 180 116 C166 124 146 128 128 125 C106 121 93 106 90 84Z" fill="${c.body}"/>
        <path d="M150 122 C172 122 206 118 219 98 C200 104 176 104 158 100 C150 104 146 114 150 122Z" fill="${c.belly}" stroke="none"/>
        <path d="M219 97 C200 105 178 105 158 98" fill="none" stroke-width="4"/>
        <circle cx="205" cy="80" r="3.4" fill="${INK}" stroke="none"/>
        <g transform="translate(138 44) scale(${horn})"><path d="M-9 0 C-12 -18 -22 -30 -34 -34 C-34 -16 -28 -2 -12 10 C-4 12 2 6 -9 0Z" fill="${c.belly}"/></g>
        <g class="d-eye">
          <ellipse cx="150" cy="74" rx="14" ry="17" fill="#fff" stroke-width="4"/>
          <ellipse cx="154" cy="76" rx="8" ry="11" fill="${INK}" stroke="none"/>
          <circle cx="157" cy="71" r="3.6" fill="#fff" stroke="none"/>
        </g>
        <path class="lids" visibility="hidden" d="M137 76 q13 11 27 0" fill="none"/>
        <ellipse cx="134" cy="100" rx="9" ry="6" fill="${c.wing}" opacity=".45" stroke="none"/>
      </g>
    </g>
  </g>
</svg>`;
}

function eggArt(color) {
  const c = DRAGON_COLORS[color];
  return `
<svg viewBox="0 0 120 150" aria-hidden="true">
  <g stroke="${INK}" stroke-width="5" stroke-linejoin="round">
    <path d="M60 8 C92 8 112 60 112 92 C112 124 90 142 60 142 C30 142 8 124 8 92 C8 60 28 8 60 8Z" fill="${c.body}"/>
    <g fill="${c.wing}" stroke-width="4">
      <circle cx="40" cy="56" r="9"/><circle cx="78" cy="42" r="6"/><circle cx="84" cy="88" r="12"/><circle cx="44" cy="106" r="10"/>
    </g>
    <path d="M24 72 C28 48 38 30 50 22" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>
  </g>
</svg>`;
}

const CAT_LOOKS = {
  tabby: { fur: '#f59a3c', light: '#ffe2bd', eye: '#3f8f5c', mark: '#c96a17' },
  gray: { fur: '#9aa0b8', light: '#dfe2ee', eye: '#e0a100', mark: '#6f7592' },
  calico: { fur: '#fff6ea', light: '#ffffff', eye: '#3f8f5c', mark: '#e8893a' },
  tuxedo: { fur: '#45405e', light: '#ffffff', eye: '#6cc24a', mark: '#45405e' },
  siamese: { fur: '#f3e2cb', light: '#fff6ea', eye: '#3a8fd0', mark: '#7a5a4e' },
  black: { fur: '#38304e', light: '#574d73', eye: '#c6d93a', mark: '#38304e' }
};

function catArt(look) {
  const c = CAT_LOOKS[look];
  const point = look === 'siamese' ? c.mark : c.fur;
  const marks = {
    tabby: `<path d="M60 22 v13 M48 25 l3 11 M72 25 l-3 11 M27 58 l11 2 M93 58 l-11 2 M34 104 l12 3 M86 104 l-12 3 M34 118 l11 1 M86 118 l-11 1" fill="none" stroke="${c.mark}" stroke-width="5"/>`,
    calico: `<path d="M28 34 C36 20 52 20 58 24 C60 38 48 50 28 50Z" fill="${c.mark}" stroke="none"/><path d="M94 40 C88 24 78 20 72 22 C70 34 78 44 94 50Z" fill="#4a4262" stroke="none"/><path d="M34 122 C32 104 40 96 48 98 C54 112 46 128 36 130Z" fill="#4a4262" stroke="none"/><path d="M88 128 C90 112 84 104 78 106 C74 116 78 128 84 131Z" fill="${c.mark}" stroke="none"/>`,
    siamese: `<path d="M60 40 C76 40 82 54 80 68 C76 80 44 80 40 68 C38 54 44 40 60 40Z" fill="${c.mark}" opacity=".85" stroke="none"/>`,
    gray: '', tuxedo: '', black: ''
  }[look] || c.marks || '';
  const ears = c.round
    ? `<circle cx="30" cy="26" r="15" fill="${point}"/><circle cx="90" cy="26" r="15" fill="${point}"/><circle cx="30" cy="26" r="6" fill="#f7a8a8" stroke="none"/><circle cx="90" cy="26" r="6" fill="#f7a8a8" stroke="none"/>`
    : `<path d="M24 44 L20 10 L46 22Z M96 44 L100 10 L74 22Z" fill="${point}"/><path d="M27 32 L26 19 L37 25Z M93 32 L94 19 L83 25Z" fill="#f7a8a8" stroke="none"/>`;
  return `
<svg class="cat-svg" viewBox="0 0 130 144" aria-hidden="true">
  <g stroke="${INK}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round">
    <path class="c-tail" d="M88 128 C112 130 122 112 114 94 C111 87 102 90 104 97 C108 108 100 114 86 112Z" fill="${point}"/>
    <path d="M36 132 C24 104 38 78 60 78 C82 78 96 104 84 132 C80 138 40 138 36 132Z" fill="${c.fur}"/>
    <path d="M60 84 C74 86 74 112 60 116 C46 112 46 86 60 84Z" fill="${c.light}" stroke="none"/>
    ${ears}
    <path d="M60 18 C86 18 102 34 100 56 C98 76 82 86 60 86 C38 86 22 76 20 56 C18 34 34 18 60 18Z" fill="${c.fur}"/>
    ${marks}
    ${look === 'siamese' ? '' : `<path d="M60 60 C76 58 80 70 74 77 C68 83 52 83 46 77 C40 70 44 58 60 60Z" fill="${c.light}" stroke="none"/>`}
    <g class="c-eyes">
      <ellipse cx="42" cy="54" rx="8.5" ry="10" fill="${c.eye}" stroke-width="3"/><ellipse cx="78" cy="54" rx="8.5" ry="10" fill="${c.eye}" stroke-width="3"/>
      <ellipse cx="43" cy="54" rx="3.6" ry="7.6" fill="${INK}" stroke="none"/><ellipse cx="77" cy="54" rx="3.6" ry="7.6" fill="${INK}" stroke="none"/>
      <circle cx="45" cy="50" r="2.4" fill="#fff" stroke="none"/><circle cx="79" cy="50" r="2.4" fill="#fff" stroke="none"/>
    </g>
    <path class="lids" visibility="hidden" d="M33 55 q9 8 18 0 M69 55 q9 8 18 0" fill="none"/>
    <path d="M55 65 h10 l-5 5.5Z" fill="#f28c98" stroke-width="2.5"/>
    <path d="M60 71 C59 77 53 77 51 74 M60 71 C61 77 67 77 69 74" fill="none" stroke-width="3"/>
    <path d="M28 66 L8 62 M28 72 L9 75 M92 66 L112 62 M92 72 L111 75" fill="none" stroke-width="2.5"/>
    <path d="M42 136 C38 126 52 122 56 130 L56 136Z M64 136 L64 130 C68 122 82 126 78 136Z" fill="${look === 'tuxedo' || look === 'siamese' ? (look === 'siamese' ? c.mark : c.light) : c.fur}"/>
  </g>
</svg>`;
}

// One landmark for each place, drawn in a 200 by 200 box standing on y=190.
const LANDMARKS = {
  harbor: `
    <path d="M78 190 L88 66 H124 L134 190Z" fill="#fff4e6"/><path d="M85 100 L127 100 L130 132 L82 132Z M79 170 h54 l1 20 h-56Z" fill="#f2604c"/>
    <path d="M84 66 h44 v-8 h-44Z" fill="#5a4390"/><path d="M92 58 V36 H120 V58Z" fill="#ffd65c"/><path d="M86 36 L106 16 L126 36Z" fill="#f2604c"/>
    <path d="M6 172 h62 c-4 14 -12 18 -20 18 h-24 c-10 0 -16 -8 -18 -18Z" fill="#c97b4a"/><path d="M36 170 V112 M40 116 C58 128 62 146 62 160 H40Z" fill="#fff4e6"/>`,
  cave: `
    <path d="M4 190 C2 130 26 60 74 40 C96 28 120 34 140 54 C182 84 198 140 196 190Z" fill="#8a78b8"/>
    <path d="M56 190 C54 142 72 104 100 102 C130 102 148 142 146 190Z" fill="#3a2860"/>
    <path d="M74 118 l6 22 l8 -30 M112 104 l7 26 l9 -14" fill="#8a78b8"/>
    <path d="M22 190 l8 -34 l12 -10 l10 44Z M150 190 l6 -44 l14 -8 l14 52Z" fill="#6fd6e0"/><path d="M164 190 l12 -28 l12 28Z" fill="#f7a8d0"/>`,
  meadow: `
    <path d="M70 190 L80 84 H120 L130 190Z" fill="#fff4e6"/><path d="M74 86 C78 58 122 58 126 86Z" fill="#f2604c"/>
    <path d="M90 190 v-26 a10 10 0 0 1 20 0 v26Z" fill="#8a5a3c"/>
    <g class="blades"><path d="M97 80 L92 12 H108 L103 80Z M103 77 L171 72 V88 L103 83Z M97 80 L92 148 H108 L103 80Z M97 77 L29 72 V88 L97 83Z" fill="#ffd65c"/></g><circle cx="100" cy="80" r="8" fill="#5a4390"/>`,
  bridges: `
    <path d="M0 190 C6 104 84 104 94 190 H76 C70 138 26 138 18 190Z" fill="#f2604c"/><path d="M106 190 C116 104 194 104 200 190 H182 C174 138 130 138 124 190Z" fill="#4fb3bf"/>
    <path d="M22 148 v-28 M46 128 v-28 M72 146 v-28 M22 120 Q46 86 72 118 M128 146 v-28 M154 128 v-28 M178 148 v-28 M128 118 Q154 86 178 120" fill="none"/>
    <path d="M96 190 V70 h8 V190Z" fill="#c97b4a"/><path d="M100 76 H52 l-12 11 l12 11 H100Z M100 104 h46 l12 11 l-12 11 H100Z" fill="#ffe7ad"/>`,
  tower: `
    <path d="M70 190 L78 140 H128 L132 190Z" fill="#e8c9f0"/><path d="M68 140 L62 92 H116 L136 140Z" fill="#b796e0"/><path d="M76 92 L84 52 H132 L124 92Z" fill="#e8c9f0"/>
    <path d="M74 52 L112 6 L142 52Z" fill="#f2604c"/><path d="M112 6 V-10 l22 7 l-22 7" fill="#ffd65c"/>
    <path d="M90 190 v-22 a11 11 0 0 1 22 0 v22Z" fill="#5a4390"/><circle cx="96" cy="116" r="10" fill="#ffd65c"/><circle cx="108" cy="72" r="9" fill="#ffd65c"/>`,
  mountain: `
    <path d="M-6 190 L66 60 L92 96 L122 30 L206 190Z" fill="#6a5aa0"/><path d="M122 30 L101 76 L114 70 L122 84 L132 70 L144 74Z" fill="#fff"/><path d="M66 60 L48 92 L60 88 L68 98 L78 80Z" fill="#fff"/>
    <path d="M96 190 l10 -36 h20 l10 36Z" fill="#3a2860"/>`
};

function landmarkArt(id) {
  return `<svg viewBox="-6 -14 212 206" aria-hidden="true"><g stroke="${INK}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round">${LANDMARKS[id]}</g></svg>`;
}

// The six places follow one day, from sunrise at the harbor to night on the mountain.
const SKIES = {
  harbor: { top: '#ffcf9e', low: '#ffeccb', far: '#7fc4c9', near: '#3f98a8', sun: ['#fff3b8', 210, 150] },
  cave: { top: '#a9d8f0', low: '#dff3ee', far: '#a08fcb', near: '#6fae7c', sun: ['#fff3b8', 250, 90] },
  meadow: { top: '#7cc8f0', low: '#d9f2f2', far: '#a5d582', near: '#6dbb63', sun: ['#fff0a0', 330, 60] },
  bridges: { top: '#ffb27a', low: '#ffe0a8', far: '#c98bb0', near: '#5fa07c', sun: ['#fff0b0', 340, 170] },
  tower: { top: '#8f6cc8', low: '#ffb7a8', far: '#7a5aa8', near: '#4d7f86', sun: ['#ffd9a0', 300, 250] },
  mountain: { top: '#2c2160', low: '#7a5ab0', far: '#4a3a86', near: '#33548a', sun: ['#fdf3cf', 300, 80] },
  list: { top: '#8fd3c8', low: '#e4f6d8', far: '#8fcf9a', near: '#4fa583', sun: ['#fff0a0', 320, 80] }
};

function sceneArt(id) {
  const s = SKIES[id];
  const stars = id === 'mountain'
    ? [[120, 60], [190, 120], [380, 40], [440, 110], [560, 50], [640, 90], [700, 40], [90, 150], [250, 30]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff" opacity=".85"/>`).join('')
    : '';
  const mark = LANDMARKS[id]
    ? `<g transform="translate(440 128)" stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${LANDMARKS[id]}</g>` : '';
  return `
<svg class="backdrop" viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs><linearGradient id="sky-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.top}"/><stop offset=".8" stop-color="${s.low}"/></linearGradient></defs>
  <rect width="800" height="400" fill="url(#sky-${id})"/>${stars}
  <circle cx="${s.sun[1]}" cy="${s.sun[2]}" r="34" fill="${s.sun[0]}"/>
  <path d="M0 300 C90 230 180 250 270 290 C380 230 480 250 560 290 C650 240 730 250 800 280 V400 H0Z" fill="${s.far}"/>
  ${mark}
  <path d="M0 330 C160 296 320 310 440 318 C580 326 700 300 800 316 V400 H0Z" fill="${s.near}"/>
</svg>`;
}

function lanternArt() {
  return `
<svg viewBox="0 0 60 84" aria-hidden="true"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round">
  <path d="M30 0 V12" /><path class="l-glass" d="M16 18 H44 C58 30 58 52 44 64 H16 C2 52 2 30 16 18Z"/>
  <path d="M17 12 h26 v7 h-26Z M17 63 h26 v7 h-26Z" fill="#5a4390"/><path class="l-flame" d="M30 28 C40 38 40 54 30 56 C20 54 20 38 30 28Z"/><path d="M30 70 v12"/>
</g></svg>`;
}

function flameArt() {
  return `
<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true">
  <path d="M0 30 C40 8 90 16 130 2 C126 14 150 12 172 8 C164 20 184 22 200 30 C182 36 168 42 176 52 C150 46 130 46 134 58 C90 46 40 52 0 30Z" fill="#f2604c"/>
  <path d="M6 30 C50 16 90 22 122 14 C122 24 146 24 168 30 C146 36 124 36 126 46 C90 40 50 44 6 30Z" fill="#ffb224"/>
  <path d="M12 30 C50 24 90 26 126 30 C90 36 50 36 12 30Z" fill="#fff3b8"/>
</svg>`;
}

const GEM_COLORS = ['#f2604c', '#ffb224', '#4fb3bf', '#9470e8', '#5fb56a', '#f4769b'];
function gemArt(i) {
  const c = GEM_COLORS[i % GEM_COLORS.length];
  return `
<svg viewBox="0 0 60 52" aria-hidden="true"><g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round">
  <path d="M14 4 H46 L57 19 L30 49 L3 19Z" fill="${c}"/><path d="M3 19 H57 M14 4 L21 19 L30 49 L39 19 L46 4 M21 19 L30 4 L39 19" fill="none" stroke-width="2.5"/>
  <path d="M14 4 L21 19 L30 4Z" fill="#fff" opacity=".45" stroke="none"/></g></svg>`;
}

// Grumble, the storm cloud from the story
function stormArt(mood) {
  const face = mood === 'happy'
    ? '<path d="M82 74 q8 -10 16 0 M122 74 q8 -10 16 0 M92 90 q18 20 36 0" fill="none"/>'
    : '<path d="M78 62 l20 8 M142 62 l-20 8 M96 98 q14 -12 28 0" fill="none"/><circle cx="92" cy="78" r="4" fill="#2f1c4a"/><circle cx="128" cy="78" r="4" fill="#2f1c4a"/>';
  return `
<svg viewBox="0 0 220 150" aria-hidden="true"><g stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
  <path d="M50 122 C16 124 2 90 26 74 C18 44 52 28 72 42 C84 8 138 6 150 40 C182 26 210 52 196 78 C222 94 206 124 176 122Z" fill="${mood === 'happy' ? '#e4e0f7' : '#a79fc8'}"/>
  ${face}</g></svg>`;
}
