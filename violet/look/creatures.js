// The cats and dragons in all of Violet's games. Each function returns SVG text.
// Light comes from the upper left, and color does the work that outlines used to.

// top and low shade the body; pale is chest and belly; glow is the eye.
const DRAGONS = {
  marigold: { name: 'Ember', top: '#e8913a', low: '#8c2f1c', pale: '#f3c987', wing: '#c2412a', wingLow: '#54151a', horn: '#f0dcb4', glow: '#ffe27a' },
  teal: { name: 'Tidal', top: '#3f9d97', low: '#123f52', pale: '#b9dcc4', wing: '#2b6f8f', wingLow: '#0e2740', horn: '#dfe9d8', glow: '#ffd05c' },
  rose: { name: 'Garnet', top: '#b8404f', low: '#4a1230', pale: '#e8b0a0', wing: '#7c2347', wingLow: '#2c0b26', horn: '#ead2bd', glow: '#a9f0c2' },
  violet: { name: 'Nightfall', top: '#6d5bb0', low: '#241a4d', pale: '#b9b4e0', wing: '#46408f', wingLow: '#151236', horn: '#cfd3ea', glow: '#8ff0ff' }
};

const CATS = {
  tabby: { top: '#d98a3d', low: '#85401c', pale: '#f0cf9c', mark: '#7c3714', glow: '#b9dc5a' },
  gray: { top: '#8d99a8', low: '#3f4a5a', pale: '#cdd5da', mark: '#4a5666', glow: '#f0b93c' },
  calico: { top: '#e9dcc6', low: '#a48d74', pale: '#fbf3e4', mark: '#b5622a', dark: '#3a2f33', glow: '#8fc65a' },
  tuxedo: { top: '#4b4f63', low: '#1a1b28', pale: '#eceae2', mark: '#1a1b28', glow: '#9ddc5c' },
  siamese: { top: '#e2cfb0', low: '#a1805f', pale: '#f2e6cf', mark: '#4a332b', glow: '#6fc4f2' },
  black: { top: '#474157', low: '#14121f', pale: '#5d5670', mark: '#14121f', glow: '#d8e24a' },
  tiger: { top: '#dd7f2c', low: '#8a3a14', pale: '#f5e3c4', mark: '#23150f', glow: '#e8d24a', round: true },
  snow: { top: '#dfe4ea', low: '#8a96a8', pale: '#f7f8f6', mark: '#4c5668', glow: '#7fd0ee', round: true },
  panther: { top: '#3c3a55', low: '#100f1c', pale: '#4c4968', mark: '#0c0b15', glow: '#ffc23d', round: true },
  sunrise: { top: '#dc8455', low: '#8a3038', pale: '#f6d3a8', mark: '#8a3038', wing: '#c0432f', wingLow: '#561a24', horn: '#f0dcb4', glow: '#ffe07a' },
  sea: { top: '#5fa8a4', low: '#1f4c60', pale: '#cfe6d6', mark: '#1f4c60', wing: '#2f7596', wingLow: '#11304a', horn: '#dfe9d8', glow: '#ffcf5e' },
  moon: { top: '#8c88b8', low: '#35305f', pale: '#d5d3ea', mark: '#35305f', wing: '#4d4892', wingLow: '#1a173c', horn: '#cfd3ea', glow: '#93eefc' }
};

const shade = (id, top, low, x2 = 0.35) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${low}"/></linearGradient>`;

// A raised wing with its shoulder at 0,0, reaching up and to the left
const wingArt = (id, c) => `<g class="wing">
  <path d="M0 0 C-10 -42 -26 -86 -46 -122 C-80 -140 -120 -146 -162 -136 C-138 -122 -134 -98 -168 -68 C-136 -70 -124 -56 -132 -18 C-102 -30 -76 -20 -64 12 C-44 2 -20 4 0 0Z" fill="url(#${id}w)"/>
  <path d="M-46 -122 C-90 -112 -134 -90 -168 -68 L-134 -98Z M-46 -122 C-76 -90 -112 -50 -132 -18 L-116 -58Z M-46 -122 C-52 -70 -60 -30 -64 12 L-74 -22Z" fill="#000" opacity=".2"/>
  <path d="M-46 -122 C-84 -134 -124 -140 -162 -136 M-46 -122 C-90 -112 -134 -90 -168 -68 M-46 -122 C-76 -90 -112 -50 -132 -18 M-46 -122 C-52 -70 -60 -30 -64 12" fill="none" stroke="${c.wing}" stroke-width="4" stroke-linecap="round"/>
  <path d="M4 6 C-8 -40 -24 -86 -42 -126 L-52 -140 L-52 -118 C-36 -82 -22 -40 -14 4Z" fill="${c.wing}"/>
  <path d="M-52 -140 L-44 -124 C-28 -88 -14 -50 -4 -12" fill="none" stroke="${c.horn}" stroke-width="2" opacity=".5"/></g>`;

const spike = ([x, y, size, turn]) => `<path d="M-7 3 Q-3 -8 -9 ${-size} Q5 ${-size * 0.45} 8 3Z" transform="translate(${x} ${y}) rotate(${turn})"/>`;

const dragonDefs = (c, id) => `<defs>${shade(`${id}b`, c.top, c.low)}${shade(`${id}w`, c.wing, c.wingLow, -0.2)}${shade(`${id}p`, c.pale, c.top, 0)}
    <pattern id="${id}s" width="14" height="12" patternUnits="userSpaceOnUse"><path d="M0 2 Q7 13 14 2 M-7 8 Q0 19 7 8 M7 8 Q14 19 21 8" fill="none" stroke="${c.low}" stroke-width="1.6"/></pattern></defs>`;

const dragonHead = (grow, c, id, x = 214, y = 92) => {
  const horn = 0.45 + grow * 0.55;
  return `<g transform="translate(${x} ${y}) scale(${1.3 - grow * 0.3}) translate(-214 -92)"><g class="d-head">
    <path d="M206 58 C188 46 160 42 132 52 C156 54 180 66 200 78Z" transform="translate(206 62) scale(${horn}) translate(-206 -62)" fill="${c.low}"/>
    <path d="M206 92 L186 98 L204 100 L192 112 L212 106 L206 118 L224 108Z" fill="${c.wing}"/>
    <path d="M228 98 C256 94 288 82 311 74 C311 88 292 96 273 101 C257 107 238 112 224 104Z" fill="${c.pale}"/>
    <path d="M196 66 C202 44 224 34 246 38 C264 42 284 54 306 57 C317 59 321 67 316 75 C311 83 298 85 286 88 C268 93 252 101 234 104 C212 107 192 92 196 66Z" fill="url(#${id}b)"/>
    <path d="M196 66 C202 44 224 34 246 38 C240 50 236 60 238 72 C230 90 216 98 206 94 C198 86 194 76 196 66Z" fill="url(#${id}s)" opacity=".45"/>
    <path d="M238 84 C262 88 292 84 316 74" stroke="${c.low}" stroke-width="2.5" fill="none"/>
    <path d="M246 38 C264 42 284 54 306 57" stroke="${c.pale}" stroke-width="2.5" fill="none" opacity=".6"/>
    <path d="M301 64 q6 -3 8 2 q-5 3 -8 -2Z" fill="${c.low}"/>
    <path d="M214 48 C202 28 176 14 142 14 C166 24 186 42 202 62Z" transform="translate(210 56) scale(${horn}) translate(-210 -56)" fill="${c.horn}"/>
    <path d="M196 40 l-5 9 M182 30 l-4 8 M168 23 l-2 6" transform="translate(210 56) scale(${horn}) translate(-210 -56)" stroke="${c.low}" stroke-width="2" opacity=".4"/>
    <path d="M226 62 C234 48 254 46 268 60 C258 58 244 60 234 68Z" fill="${c.low}"/>
    <g class="d-eye"><path d="M234 67 C242 57 256 56 266 62 C260 73 244 77 234 67Z" fill="${c.glow}"/><path d="M252 58 C256 63 255 70 251 73 C248 68 248 62 252 58Z" fill="#120d14"/><circle cx="246" cy="62" r="1.8" fill="#fff"/></g>
    <path class="lids" visibility="hidden" d="M235 66 Q250 75 266 63" fill="none" stroke="#120d14" stroke-width="3.5" stroke-linecap="round"/>
  </g></g>`;
};

// grow runs from 0 (a hatchling) to 1 (full grown)
function dragonArt(look, grow = 1) {
  const c = DRAGONS[look] || DRAGONS.marigold;
  const id = `d-${look}-`;
  const wing = 0.5 + grow * 0.5, back = 0.6 + grow * 0.4;
  return `
<svg class="dragon-svg" viewBox="0 0 340 300" aria-hidden="true">
  ${dragonDefs(c, id)}
  <g class="d-wing far" transform="translate(204 146) rotate(26) scale(${wing * 0.86})"><g opacity=".96">${wingArt(id, c)}</g><path d="M0 0 C-10 -42 -26 -86 -46 -122 C-80 -140 -120 -146 -162 -136 C-138 -122 -134 -98 -168 -68 C-136 -70 -124 -56 -132 -18 C-102 -30 -76 -20 -64 12 C-44 2 -20 4 0 0Z" fill="${c.low}" opacity=".5"/></g>
  <g class="tail"><path d="M108 280 C62 298 18 276 12 236 C8 208 26 188 50 190 C36 200 32 216 38 230 C48 252 80 250 106 232Z" fill="url(#${id}b)"/>
  <path d="M46 196 C34 176 44 152 74 140 C82 164 74 188 52 200Z" fill="url(#${id}w)"/><path d="M50 196 C52 178 60 160 72 146" stroke="${c.wing}" stroke-width="3" fill="none"/></g>
  <path d="M200 230 C206 250 214 266 214 278 C214 284 218 287 224 287 L250 287 C258 286 257 277 249 275 C240 272 236 264 236 252 C236 232 240 214 240 196Z" fill="${c.low}"/>
  <g fill="${c.wing}" class="spikes">${[[196, 74, 20, -50], [183, 92, 23, -62], [176, 112, 25, -66], [165, 133, 26, -52], [146, 150, 27, -36], [124, 163, 26, -32], [105, 183, 24, -48], [93, 208, 20, -62]].map(([x, y, s, t]) => spike([x, y, s * back, t])).join('')}</g>
  <path id="${id}body" d="M202 60 C184 74 176 94 177 114 C177 134 160 147 138 159 C104 178 84 206 88 244 C90 266 98 282 112 287 L178 287 C187 286 186 276 178 274 L164 271 C170 257 178 246 188 238 C192 252 196 266 196 278 C196 284 200 287 206 287 L234 287 C242 286 241 277 233 274 C224 271 221 265 221 255 C221 234 230 214 234 192 C239 166 226 150 220 132 C216 116 224 104 236 94Z" fill="url(#${id}b)"/>
  <path d="M202 60 C184 74 176 94 177 114 C177 134 160 147 138 159 C104 178 84 206 88 244 C90 266 98 282 112 287 L160 287 C170 257 178 246 188 238 C200 234 226 230 234 192 C239 166 226 150 220 132 C216 116 224 104 236 94Z" fill="url(#${id}s)" opacity=".4"/>
  <path d="M236 94 C224 104 216 116 220 132 C226 150 239 166 234 192 C231 212 223 228 214 238 C204 226 206 204 208 188 C210 168 196 152 194 134 C193 116 204 100 218 90Z" fill="url(#${id}p)"/>
  <path d="M197 118 Q210 122 218 116 M194 134 Q208 141 221 134 M200 152 Q215 158 229 149 M207 170 Q222 175 236 167 M208 188 Q222 192 235 186 M206 206 Q218 211 231 204 M206 222 Q214 227 224 222" stroke="${c.low}" stroke-width="2" fill="none" opacity=".45"/>
  <path d="M112 287 C90 262 94 222 124 208 C152 198 172 218 170 244 C169 256 165 266 160 272 L178 274 C187 277 186 286 178 287Z" fill="url(#${id}b)"/><path d="M98 246 C98 222 116 206 138 208" stroke="${c.pale}" stroke-width="2.5" fill="none" opacity=".45"/>
  <path d="M166 286 q2 -8 9 -9 M176 286 q2 -7 7 -8 M222 286 q2 -8 9 -9 M232 286 q2 -7 6 -8" stroke="${c.horn}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <g class="d-wing" transform="translate(178 156) scale(${wing})">${wingArt(id, c)}</g>
  ${dragonHead(grow, c, id)}
</svg>`;
}

const catHeadMarks = {
  tabby: c => `<path d="M74 37 L80 58 L83 37Z M90 39 L92 60 L99 43Z M64 42 L70 57 L72 39Z M122 78 L96 80 L121 88Z M116 97 L94 92 L108 106Z" fill="${c.mark}"/>`,
  tiger: c => `<path d="M74 37 L79 62 L84 37Z M90 39 L90 64 L100 43Z M62 43 L70 60 L71 39Z M123 72 L92 78 L122 82Z M121 90 L92 90 L114 100Z" fill="${c.mark}"/>`,
  calico: c => `<path d="M82 36 C100 36 122 54 122 80 C112 88 92 80 88 64 C86 54 76 48 82 36Z" fill="${c.dark}"/><path d="M50 56 C58 45 70 38 80 37 C80 48 72 56 60 60Z" fill="${c.mark}"/>`,
  siamese: c => `<path d="M30 82 C34 72 44 62 54 54 C74 54 84 72 78 92 C70 108 52 108 38 104 C30 96 28 88 30 82Z" fill="${c.mark}" opacity=".85"/>`,
  snow: c => `<g fill="${c.mark}"><circle cx="80" cy="46" r="3.4"/><circle cx="93" cy="50" r="3.6"/><circle cx="71" cy="51" r="2.8"/><circle cx="104" cy="62" r="4"/><circle cx="96" cy="74" r="3.6"/><circle cx="110" cy="80" r="4"/><circle cx="100" cy="92" r="3.6"/></g>`,
  tuxedo: c => `<path d="M30 82 C38 80 44 86 58 92 C72 100 84 112 76 122 C58 116 46 110 38 104 C28 98 26 88 30 82Z" fill="${c.pale}"/>`
};
const catBodyMarks = {
  tabby: c => `<path d="M128 106 C122 128 118 142 104 150 C118 150 134 138 139 120Z M150 134 C144 156 134 168 118 174 C136 176 152 164 158 148Z M170 172 C158 186 148 190 134 192 C150 200 168 196 177 190Z M182 206 C166 214 156 214 142 212 C156 224 172 226 184 222Z M104 100 C102 116 96 126 88 132 C100 130 110 118 113 106Z" fill="${c.mark}" opacity=".8"/>`,
  tiger: c => `<path d="M128 104 C122 132 114 146 98 156 C116 154 134 140 140 120Z M150 132 C142 158 130 172 110 180 C134 180 152 166 159 148Z M170 170 C156 188 144 194 126 196 C148 204 168 198 178 190Z M183 206 C166 216 152 218 136 214 C152 228 172 230 185 222Z M104 98 C102 116 94 130 82 138 C98 136 110 120 114 106Z M64 176 L84 184 L65 188Z M66 202 L84 208 L66 213Z" fill="${c.mark}"/>`,
  calico: c => `<path d="M118 98 C146 118 162 148 170 172 C150 186 124 170 120 148 C118 128 108 116 118 98Z" fill="${c.mark}"/><path d="M178 194 C188 220 184 244 172 251 C150 246 142 226 152 210 C158 200 170 200 178 194Z" fill="${c.dark}"/>`,
  siamese: c => `<path d="M62 206 C64 220 64 234 54 241 C44 244 44 253 52 253 L84 253 C92 252 92 232 94 214Z" fill="${c.mark}" opacity=".75"/>`,
  snow: c => `<g fill="none" stroke="${c.mark}" stroke-width="4"><path d="M118 116 q10 -6 14 6 M138 138 q12 -4 12 10 M112 146 q10 -4 12 8 M146 170 q14 -4 14 10 M118 178 q10 -6 14 6 M160 200 q12 -2 10 12 M132 208 q12 -6 14 8 M150 230 q12 -4 12 8 M98 126 q8 -4 10 6"/></g>`,
  tuxedo: c => `<path d="M52 241 C44 244 44 253 52 253 L84 253 C90 250 90 242 86 238 C74 236 62 236 52 241Z" fill="${c.pale}"/>`
};
const DARK_TAIL = ['siamese'];

function catHead(look, grow, c, id, extra, x = 84, y = 104, size = 1) {
  const ears = c.round
    ? `<path d="M62 46 C54 32 58 18 68 16 C80 16 86 28 86 42Z" fill="${c.low}"/>`
    : `<path d="M58 48 C54 30 56 14 62 4 C76 14 86 28 88 44Z" fill="${c.low}"/>`;
  const near = c.round
    ? `<path d="M84 44 C80 24 90 12 104 14 C118 18 122 38 114 58Z" fill="url(#${id}b)"/><path d="M91 42 C89 30 95 22 103 24 C111 28 113 40 108 51Z" fill="${c.low}" opacity=".7"/>`
    : `<path d="M80 42 C82 24 92 8 106 -4 L110 12 L115 14 C120 30 120 46 115 62Z" fill="${look === 'siamese' ? c.mark : `url(#${id}b)`}"/><path d="M90 40 C92 28 97 16 104 8 C110 22 111 38 107 52Z" fill="${c.low}" opacity=".75"/><path d="M92 42 q4 -12 8 -14 M97 46 q4 -12 7 -13" stroke="${c.pale}" stroke-width="2.5" fill="none"/>`;
  return `<g transform="translate(${x} ${y}) scale(${(1.22 - grow * 0.22) * size}) translate(-84 -104)"><g class="c-head">
    ${look === 'siamese' ? ears.replace(c.low, c.mark) : ears}
    <path d="M30 82 C33 73 41 65 50 56 C60 44 74 36 90 37 C112 40 127 60 123 84 L130 94 L118 98 L122 110 L108 108 L106 120 L94 114 L86 126 L76 118 C60 117 47 111 38 105 C32 101 33 97 36 94 C28 92 27 87 30 82Z" fill="url(#${id}b)"/>
    ${(catHeadMarks[look] || (() => ''))(c)}
    ${near}${extra.horns || ''}
    <path d="M36 94 C30 100 34 104 40 106 C52 112 66 114 74 106 C70 98 56 92 46 86Z" fill="${look === 'siamese' ? c.mark : c.pale}"/>
    <path d="M50 56 C60 44 74 36 90 37" fill="none" stroke="${c.pale}" stroke-width="2.5" opacity=".55"/>
    <path d="M27 83 L40 79 L37 89 C32 91 27 88 27 83Z" fill="#3a1f22"/><path d="M36 93 C46 99 56 99 63 94" stroke="#2a1a1c" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M42 73 C50 58 68 55 81 65 C74 64 70 66 76 70 C66 82 52 82 42 73Z" fill="#1a1216"/>
    <g class="c-eyes"><path d="M46 72 C53 61 66 60 75 67 C67 78 54 79 46 72Z" fill="${c.glow}"/><path d="M59 62 C63 67 62 74 58 77 C55 72 55 66 59 62Z" fill="#120d14"/><circle cx="54" cy="67" r="1.8" fill="#fff"/></g>
    <path class="lids" visibility="hidden" d="M42 73 C50 58 68 55 81 65 C74 64 70 66 76 70 C66 82 52 82 42 73Z" fill="${c.top}"/><path class="lids" visibility="hidden" d="M46 71 Q60 80 76 68" fill="none" stroke="#120d14" stroke-width="3" stroke-linecap="round"/>
    <path d="M46 93 L10 88 M47 97 L8 101 M50 101 L14 113" stroke="#f6efe0" stroke-width="1.6" opacity=".8"/>
  </g></g>`;
}

// Drawn in a 240 by 260 box, facing left
function catBody(look, grow, c, id, extra = {}) {
  return `
  <g class="tail"><path d="M168 253 C200 262 234 242 238 204 C241 172 220 156 210 134 C202 150 206 168 214 182 C224 204 206 236 174 236Z" fill="${DARK_TAIL.includes(look) ? c.mark : `url(#${id}b)`}"/>${extra.tail || ''}</g>
  <path d="M84 170 C92 200 96 226 88 242 C80 246 80 253 88 253 L108 253 C114 252 112 240 112 230 L120 180Z" fill="${c.low}"/>
  ${extra.back || ''}
  <path d="M100 74 C130 92 152 126 166 158 C182 190 192 222 180 244 C176 252 162 253 148 253 L100 253 C91 252 91 243 100 241 L106 239 C101 226 98 214 97 202 C94 218 93 232 92 246 C92 252 88 253 82 253 L52 253 C43 252 44 243 52 241 C59 238 63 234 63 226 C64 210 60 190 54 172 C46 150 44 126 56 104Z" fill="url(#${id}b)"/>
  ${(catBodyMarks[look] || (() => ''))(c)}
  <path d="M150 253 C122 250 104 226 116 202 C128 184 158 184 170 204" fill="none" stroke="${c.low}" stroke-width="4" opacity=".5" stroke-linecap="round"/>
  <path d="M130 100 C152 126 164 152 176 180 C184 200 188 222 182 238" fill="none" stroke="${c.pale}" stroke-width="3" opacity=".5" stroke-linecap="round"/>
  <path d="M52 104 C44 124 44 146 52 164 L60 158 L62 178 L72 164 L76 184 L84 164 L94 172 L94 150 L106 150 L100 132 L110 124 L98 104Z" fill="${c.pale}"/>
  <path d="M62 124 l4 16 M76 128 l2 18 M88 122 l4 14" stroke="${c.low}" stroke-width="2" opacity=".3"/>
  <path d="M54 251 q0 -7 6 -8 M64 252 q0 -7 5 -8 M102 251 q0 -7 6 -8 M112 252 q0 -7 5 -8" stroke="${c.low}" stroke-width="2.5" fill="none" opacity=".7"/>
  ${catHead(look, grow, c, id, extra)}`;
}

function catArt(look, grow = 1) {
  const c = CATS[look], id = `c-${look}-`;
  return `<svg class="cat-svg" viewBox="0 0 240 260" aria-hidden="true"><defs>${shade(`${id}b`, c.top, c.low)}</defs>${catBody(look, grow, c, id)}</svg>`;
}

// A cat with a dragon's wings, horns and tail
function catDragonArt(look, grow = 1) {
  const c = CATS[look], id = `x-${look}-`;
  const wing = 0.48 + grow * 0.36, horn = 0.5 + grow * 0.5;
  const w = (x, y, s, turn) => `<g class="d-wing" transform="translate(${x} ${y}) rotate(${turn}) scale(${-s} ${s})">${wingArt(id, c)}</g>`;
  return `<svg class="cat-svg" viewBox="0 0 290 290" aria-hidden="true"><defs>${shade(`${id}b`, c.top, c.low)}${shade(`${id}w`, c.wing, c.wingLow, -0.2)}</defs>
    <g transform="translate(0 30)">${w(104, 124, wing * 0.9, -30)}${catBody(look, grow, c, id, {
      tail: `<path d="M212 144 C194 130 194 106 214 88 C232 104 234 130 216 146Z" fill="url(#${id}w)"/>`,
      horns: `<path d="M74 42 C76 22 92 4 118 -6 C108 10 100 26 94 42Z" transform="translate(84 42) scale(${horn}) translate(-84 -42)" fill="${c.horn}"/>`,
      back: `<g fill="${c.wing}">${[[134, 100, 18, 40], [152, 128, 18, 50], [168, 160, 17, 58], [181, 194, 15, 66]].map(spike).join('')}</g>`
    })}${w(128, 136, wing, 4)}</g></svg>`;
}

// ---------- Walking ----------
// The same creatures on their feet, in the same boxes, though tails and noses reach past the edges.
// Legs are marked "leg a" and "leg b": the two sets swing in turn.

const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const blend = (a, b, t) => `#${hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
// A leg starts the color of the body beside it and ends dark at the foot.
const legShade = (id, c) => shade(`${id}l`, blend(c.top, c.low, 0.55), c.low, 0) + shade(`${id}f`, blend(c.top, c.low, 0.85), blend(c.low, '#000000', 0.25), 0);
const leg = (set, x, y, d, fill, extra = '') => `<g transform="translate(${x} ${y})"><g class="leg ${set}"><path d="${d}" fill="${fill}"/>${extra}</g></g>`;

function dragonWalkArt(look, grow = 1) {
  const c = DRAGONS[look] || DRAGONS.marigold, id = `dw-${look}-`;
  const wing = 0.5 + grow * 0.5, back = 0.6 + grow * 0.4;
  const claws = `<path d="M6 72 q2 -7 8 -7 M15 72 q2 -6 7 -6" stroke="${c.horn}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  const front = 'M-17 -14 C-18 14 -13 34 -12 50 C-13 62 -14 67 -11 73 L20 73 C27 72 26 63 18 61 C11 59 9 53 10 43 C13 27 19 9 18 -14Z';
  const hind = 'M-28 -20 C-34 10 -18 28 -15 44 C-14 56 -18 66 -13 73 L19 73 C26 72 25 63 17 61 C9 59 7 52 10 42 C21 31 30 10 25 -16 C14 -32 -14 -34 -28 -20Z';
  const neck = 'M234 84 C212 100 208 128 196 146 C178 160 134 156 106 170 C84 182 78 212 94 230 C118 246 182 246 212 234 C236 224 244 198 247 174 C250 152 262 138 276 124Z';
  return `
<svg class="dragon-svg" viewBox="0 0 340 300" aria-hidden="true">
  ${dragonDefs(c, id).replace('</defs>', `${legShade(id, c)}</defs>`)}
  <g class="d-wing far" transform="translate(198 158) rotate(26) scale(${wing * 0.86})">${wingArt(id, c)}</g>
  ${leg('b', 220, 214, front, `url(#${id}f)`)}${leg('a', 140, 214, hind, `url(#${id}f)`)}
  <g class="tail"><path d="M112 168 C72 172 46 204 2 200 C-14 198 -26 190 -34 180 C-34 206 -12 224 16 226 C54 228 82 230 112 234Z" fill="url(#${id}b)"/><g transform="translate(-30 188) rotate(-62) translate(-50 -196)"><path d="M46 196 C34 176 44 152 74 140 C82 164 74 188 52 200Z" fill="url(#${id}w)"/><path d="M50 196 C52 178 60 160 72 146" stroke="${c.wing}" stroke-width="3" fill="none"/></g></g>
  <g fill="${c.wing}" class="spikes">${[[222, 100, 21, -62], [211, 122, 24, -66], [199, 144, 26, -50], [177, 156, 27, -26], [152, 160, 27, -20], [127, 165, 26, -26], [103, 174, 24, -38], [78, 184, 20, -36], [52, 196, 16, -30]].map(([x, y, s, t]) => spike([x, y, s * back, t])).join('')}</g>
  <path d="${neck}" fill="url(#${id}b)"/><path d="${neck}" fill="url(#${id}s)" opacity=".4"/>
  <path d="M276 124 C262 138 250 152 247 174 C244 198 236 224 212 234 C186 243 150 243 124 239 C160 234 204 226 216 200 C226 176 222 146 252 118Z" fill="url(#${id}p)"/>
  <path d="M243 128 Q254 138 262 137 M230 148 Q242 158 253 154 M224 168 Q238 178 248 173 M221 188 Q234 198 244 192 M212 206 Q224 217 235 212 M194 220 Q204 230 213 232" stroke="${c.low}" stroke-width="2" fill="none" opacity=".45"/>
  ${leg('b', 116, 214, hind, `url(#${id}l)`, claws)}${leg('a', 200, 214, front, `url(#${id}l)`, claws)}
  <g class="d-wing" transform="translate(172 168) scale(${wing})">${wingArt(id, c)}</g>
  ${dragonHead(grow, c, id, 252, 110)}
</svg>`;
}

const catWalkMarks = {
  tabby: c => `<path d="M92 120 L100 160 L108 118Z M118 116 L125 164 L134 116Z M144 117 L150 166 L160 119Z M170 121 L173 166 L186 126Z" fill="${c.mark}" opacity=".8"/>`,
  tiger: c => `<path d="M80 122 L88 168 L95 119Z M101 118 L104 174 L114 116Z M122 116 L130 170 L136 116Z M144 117 L147 176 L158 118Z M166 120 L171 170 L180 123Z M188 126 L190 168 L200 136Z" fill="${c.mark}"/>`,
  calico: c => `<path d="M88 121 C104 114 134 114 142 117 C146 144 126 160 108 154 C94 148 88 134 88 121Z" fill="${c.mark}"/><path d="M170 121 C196 122 212 138 214 162 C204 178 180 172 174 156 C170 144 168 132 170 121Z" fill="${c.dark}"/>`,
  siamese: () => '',
  snow: c => `<g fill="none" stroke="${c.mark}" stroke-width="4"><path d="M92 134 q10 -6 14 6 M118 130 q12 -4 12 10 M146 132 q12 -4 12 8 M172 136 q14 -4 14 10 M104 156 q10 -6 14 6 M132 156 q12 -2 10 12 M160 156 q12 -6 14 8 M188 162 q10 -4 10 8"/></g>`,
  tuxedo: () => ''
};

// The walking cat, as tall as the sitting one so the change is not a jump
function catWalkBody(look, grow, c, id, extra = {}) {
  const dark = look === 'siamese', socks = look === 'tuxedo' ? `<path d="M-14 66 C-20 70 -21 76 -18 81 L10 81 C12 76 11 71 9 66Z" fill="${c.pale}"/>` : '';
  const near = dark ? c.mark : `url(#${id}l)`, far = dark ? blend(c.mark, '#000000', 0.3) : `url(#${id}f)`;
  const front = 'M-15 -14 C-14 24 -9 46 -9 64 C-17 68 -22 75 -18 81 L9 81 C12 76 11 70 10 64 C11 44 17 20 17 -14Z';
  const hind = 'M-24 -20 C-28 12 -12 28 -5 44 C-3 54 -6 62 -8 66 C-16 70 -19 76 -16 81 L10 81 C14 70 13 56 16 42 C26 24 29 -2 20 -20 C8 -32 -14 -32 -24 -20Z';
  const claw = `<path d="M-12 80 q0 -6 5 -7 M-3 81 q0 -6 5 -7" stroke="${c.low}" stroke-width="2.5" fill="none" opacity=".7"/>`;
  return `
  <g class="tail"><path d="M196 136 C226 152 246 128 242 98 C240 78 250 64 264 66" fill="none" stroke="${dark ? c.mark : blend(c.top, c.low, 0.45)}" stroke-width="19" stroke-linecap="round"/>${extra.tail || ''}</g>
  ${leg('b', 92, 172, front, far)}${leg('a', 176, 172, hind, far)}
  ${extra.back || ''}
  <path d="M58 98 C76 104 86 118 100 119 C130 112 170 112 194 126 C214 138 222 160 212 182 C200 198 168 192 140 196 C112 202 84 202 64 188 C46 172 40 140 42 116Z" fill="url(#${id}b)"/>
  ${(catWalkMarks[look] || (() => ''))(c)}
  ${look === 'tuxedo' ? `<path d="M70 191 C100 200 130 198 160 193 C130 184 96 180 70 191Z" fill="${c.pale}"/>` : ''}
  ${leg('b', 192, 172, hind, near, socks + claw)}${leg('a', 74, 172, front, near, socks + claw)}
  <path d="M100 119 C130 112 170 112 194 126 C206 133 213 143 216 155" fill="none" stroke="${c.pale}" stroke-width="3" opacity=".45" stroke-linecap="round"/>
  <path d="M34 120 C32 140 36 158 44 172 L51 164 L55 184 L64 168 L70 186 L76 164 L87 168 L84 150 L94 146 L86 132 L92 122Z" fill="${c.pale}"/>
  ${catHead(look, grow, c, id, extra, 60, 124, 0.92)}`;
}

function catWalkArt(look, grow = 1) {
  const c = CATS[look], id = `cw-${look}-`;
  return `<svg class="cat-svg" viewBox="0 0 240 260" aria-hidden="true"><defs>${shade(`${id}b`, c.top, c.low)}${legShade(id, c)}</defs>${catWalkBody(look, grow, c, id)}</svg>`;
}

function catDragonWalkArt(look, grow = 1) {
  const c = CATS[look], id = `xw-${look}-`;
  const wing = 0.48 + grow * 0.36, horn = 0.5 + grow * 0.5;
  const w = (x, y, s, turn) => `<g class="d-wing" transform="translate(${x} ${y}) rotate(${turn}) scale(${-s} ${s})">${wingArt(id, c)}</g>`;
  return `<svg class="cat-svg" viewBox="0 0 290 290" aria-hidden="true"><defs>${shade(`${id}b`, c.top, c.low)}${shade(`${id}w`, c.wing, c.wingLow, -0.2)}${legShade(id, c)}</defs>
    <g transform="translate(0 30)">${w(108, 134, wing * 0.9, -30)}${catWalkBody(look, grow, c, id, {
      tail: `<path d="M256 78 C246 56 256 38 280 32 C292 50 286 72 266 80Z" fill="url(#${id}w)"/>`,
      horns: `<path d="M74 42 C76 22 92 4 118 -6 C108 10 100 26 94 42Z" transform="translate(84 42) scale(${horn}) translate(-84 -42)" fill="${c.horn}"/>`,
      back: `<g fill="${c.wing}">${[[104, 121, 17, 20], [130, 118, 18, 22], [156, 118, 18, 26], [182, 122, 17, 34]].map(spike).join('')}</g>`
    })}${w(126, 142, wing, 4)}</g></svg>`;
}
