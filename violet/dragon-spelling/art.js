// The small pictures that only Dragon Spelling uses. Creatures and places are in ../look/.

function eggArt(look) {
  const c = DRAGONS[look], id = `egg-${look}`;
  const scale = [];
  for (let row = 0; row < 8; row++) for (let i = 0; i < 6; i++) scale.push(`M${-4 + i * 24 + (row % 2) * 12} ${22 + row * 16} q12 20 24 0`);
  return `
<svg viewBox="0 0 120 150" aria-hidden="true">
  <defs>${shade(id, c.top, c.low)}<clipPath id="${id}c"><path d="M60 8 C92 8 112 60 112 92 C112 124 90 142 60 142 C30 142 8 124 8 92 C8 60 28 8 60 8Z"/></clipPath></defs>
  <ellipse cx="60" cy="143" rx="46" ry="6" fill="#000" opacity=".35"/>
  <g clip-path="url(#${id}c)"><rect width="120" height="150" fill="url(#${id})"/><path d="${scale.join('')}" fill="none" stroke="${c.low}" stroke-width="3" opacity=".6"/>
  <path d="M8 98 L26 84 L38 98 L54 80 L70 100 L84 84 L98 96 L114 82" fill="none" stroke="${c.glow}" stroke-width="7" opacity=".3"/><path d="M8 98 L26 84 L38 98 L54 80 L70 100 L84 84 L98 96 L114 82" fill="none" stroke="${c.glow}" stroke-width="2.5"/>
  <path d="M20 84 C22 52 36 26 54 16" fill="none" stroke="${c.pale}" stroke-width="5" stroke-linecap="round" opacity=".55"/></g>
</svg>`;
}

function lanternArt() {
  return `
<svg viewBox="0 0 60 84" aria-hidden="true">
  <path d="M30 0 V10" stroke="#15120f" stroke-width="3"/><circle class="l-glow" cx="30" cy="44" r="44"/>
  <path d="M16 20 H44 L48 66 H12Z" class="l-glass"/><path class="l-flame" d="M30 32 C38 44 39 58 30 61 C21 58 22 44 30 32Z"/>
  <path d="M12 20 L30 8 L48 20Z M10 66 H50 V73 H10Z M15 20 h4 l-3 46 h-4Z M45 20 h-4 l3 46 h4Z M28.5 20 h3 v46 h-3Z" fill="#15120f"/>
</svg>`;
}

function flameArt() {
  return `
<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true">
  <path d="M0 30 C40 8 90 16 130 2 C126 14 150 12 172 8 C164 20 184 22 200 30 C182 36 168 42 176 52 C150 46 130 46 134 58 C90 46 40 52 0 30Z" fill="#c23a1e"/>
  <path d="M6 30 C50 16 90 22 122 14 C122 24 146 24 168 30 C146 36 124 36 126 46 C90 40 50 44 6 30Z" fill="#f08a2c"/>
  <path d="M12 30 C50 24 90 26 126 30 C90 36 50 36 12 30Z" fill="#fff0b8"/>
</svg>`;
}

const GEM_COLORS = [['#f0705a', '#9c1f2a'], ['#f2b84e', '#9a5a18'], ['#8fe0dc', '#23707f'], ['#b8a0f0', '#4c3696'], ['#8fcf86', '#2c6440'], ['#a9c8f4', '#34548f']];
function gemArt(i) {
  const [light, dark] = GEM_COLORS[i % GEM_COLORS.length];
  return `
<svg viewBox="0 0 60 60" aria-hidden="true">
  <path d="M30 2 L10 16 L6 38 L30 58Z" fill="${light}"/><path d="M30 2 L50 16 L54 38 L30 58Z" fill="${dark}"/>
  <path d="M30 14 L18 22 L16 36 L30 47Z" fill="#fff" opacity=".35"/><path d="M30 14 L42 22 L44 36 L30 47Z" fill="${light}" opacity=".45"/>
</svg>`;
}

// Grumble, the storm from the story
function stormArt(mood) {
  const calm = mood === 'calm';
  const [light, mid, dark, eye] = calm ? ['#dfe3ee', '#aab4cc', '#76829f', '#fff3c4'] : ['#6f7894', '#454d69', '#232a40', '#ffd45c'];
  return `
<svg viewBox="0 0 240 180" aria-hidden="true">
  ${calm ? '' : '<path d="M92 118 L74 150 L88 150 L70 180 L112 140 L96 140 L110 118Z M160 112 L150 138 L162 138 L150 166 L184 130 L170 130 L180 112Z" fill="#ffe9a0"/>'}
  <path d="M40 124 C8 126 0 90 28 80 C16 50 48 30 74 44 C86 8 144 4 160 38 C194 20 226 50 210 80 C240 92 230 126 198 124Z" fill="${dark}"/>
  <path d="M44 112 C20 110 18 84 42 80 C34 56 60 44 80 56 C92 24 140 22 152 50 C180 38 202 58 190 82 C206 90 204 110 186 112Z" fill="${mid}"/>
  <path d="M60 76 C62 62 74 58 84 64 C94 40 128 36 142 54 C120 50 102 58 96 72 C84 68 70 68 60 76Z" fill="${light}" opacity=".7"/>
  ${calm ? `<path d="M82 88 q12 9 24 0 M134 88 q12 9 24 0" fill="none" stroke="#3b4560" stroke-width="4" stroke-linecap="round"/>`
    : `<path d="M74 76 L108 90 C100 102 82 98 74 76Z M166 76 L132 90 C140 102 158 98 166 76Z" fill="${eye}"/>`}
</svg>`;
}
