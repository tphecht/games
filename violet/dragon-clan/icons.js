// Small pictures for Dragonmoon: strengths, breaths, stores and treasures.
(() => {
  const icon = (body, color = 'currentColor') => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" style="color:${color}" fill="currentColor">${body}</svg>`;
  const snow = [0, 60, 120].map(a => `<g transform="rotate(${a} 12 12)"><path d="M11 2h2v20h-2z"/><path d="m12 7 3.6-3.4 1.2 1.3L12 9.6 7.2 4.9l1.2-1.3zM12 17l3.6 3.4 1.2-1.3-4.8-4.7-4.8 4.7 1.2 1.3z"/></g>`).join('');
  const ICONS = {
    might: icon('<path d="M4 21C3 14 4 8 8 3c0 6 0 11-1.5 18zM10 21c-.5-8 .5-14 4-19 .5 7-.2 13-1.5 19zM16 21c0-7 1-11 4.5-15C21 12 20 17 18.5 21z"/>', '#c2492c'),
    wits: icon('<path d="M1.5 12C5 6.5 8.5 4.5 12 4.5S19 6.5 22.5 12C19 17.5 15.5 19.5 12 19.5S5 17.5 1.5 12z"/><path d="M12 6.5c2 2 2.6 3.6 2.6 5.5S14 15.5 12 17.5C10 15.5 9.4 13.9 9.4 12S10 8.5 12 6.5z" fill="#f1e4c8"/>', '#2f7d86'),
    wing: icon('<path d="M22 3C13 3 5 6 2 14c3-1 5-.5 6 1.5 1.5-2 3.5-2 5 0 .8-2 2.7-3 5-2.5C16.5 9.5 18 6 22 3z"/><path d="M8 15.5c-1 2-1 3.5-.5 5.5 1-2.5 3-4 5.5-5.5" opacity=".6"/>', '#5a63b0'),
    heart: icon('<path d="M12 21C5 15.5 2 12 2 8a5 5 0 0 1 10-1.5A5 5 0 0 1 22 8c0 4-3 7.5-10 13z"/>', '#b8437a'),
    fire: icon('<path d="M13 1c1 5 6 7 6 13a7 7 0 0 1-14 0c0-3 1.5-5 3-6.5 0 2 .5 3 1.5 3.5C9.5 7 10.5 3.5 13 1z"/><path d="M12.5 12c.5 2.5 2.5 3 2.5 5.5a3 3 0 0 1-6 0c0-2 2-3 3.5-5.5z" fill="#ffd98a"/>', '#d8541e'),
    water: icon('<path d="M12 1.5C16 8 19.5 11 19.5 15.5a7.5 7.5 0 0 1-15 0C4.5 11 8 8 12 1.5z"/><path d="M8 15c0 2.5 1.5 4 4 4.5" fill="none" stroke="#d8f4f4" stroke-width="1.8" stroke-linecap="round"/>', '#22809c'),
    storm: icon('<path d="M14.5 1 4 13.5h6L8 23 20 9.5h-6.5z"/>', '#c08a10'),
    thorn: icon('<path d="M3 21C3 9 9 3 21 3c0 12-6 18-15 17l8-9-9.5 8z"/>', '#4f8038'),
    shadow: icon('<path d="M15 2a10 10 0 1 0 7 14A9 9 0 0 1 15 2z"/><circle cx="18.5" cy="7" r="1.3"/>', '#5a4390'),
    frost: icon(snow, '#4a90b8'),
    food: icon('<path d="M1.5 12C5 6 11 5 16 10l5.5-4.5C21 9 21 15 21.5 18.5L16 14c-5 5-11 4-14.5-2z"/><circle cx="6.5" cy="11" r="1.2" fill="#f1e4c8"/>', '#b0683a'),
    gems: icon('<path d="M6 3h12l4.5 6.5L12 22 1.5 9.5z"/><path d="M6 3l3 6.5L12 22 1.5 9.5zM9 9.5h6L12 3z" fill="#fff" opacity=".35"/>', '#9a3aa8'),
    herbs: icon('<path d="M11 22V12C5 12 3 9 2.5 4 8 4 11 6 12 10c1-5 4-7 9.5-7.5C21.5 9 18 13 13 13v9z"/>', '#4f8038'),
    fame: icon('<path d="M5 2h14v18l-7-4-7 4z"/><path d="m12 5 1.3 2.8 3 .4-2.2 2.1.6 3L12 11.8l-2.7 1.5.6-3-2.2-2.1 3-.4z" fill="#f1e4c8"/>', '#b8432a'),
    star: icon('<path d="m12 1.5 3 7 7.5.7-5.7 5 1.7 7.3L12 17.6l-6.5 3.9 1.7-7.3-5.7-5L9 8.5z"/>', '#d29424'),
    egg: icon('<path d="M12 1.5c4.5 0 8 7 8 12.5a8 8 0 0 1-16 0C4 8.5 7.5 1.5 12 1.5z"/><path d="M9 6c-1.5 2-2.3 4-2.5 6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>', '#4a80b8'),
    hurt: icon('<g transform="rotate(-45 12 12)"><rect x="1" y="7" width="22" height="10" rx="5"/><rect x="8" y="7" width="8" height="10" fill="#fff" opacity=".45"/></g>', '#c2492c'),
    cross: icon('<path d="M6 18a5 5 0 0 1 0-10 6.5 6.5 0 0 1 12.3 1.5A4.3 4.3 0 0 1 18 18z"/>', '#6a6a7a'),
    dragon: icon('<path d="M2 2c4 0 8 1 10.5 4C17 6 20 8.5 23 12c-1 2.5-3.5 3-7 3 .5 3 0 5-1 8H5c1.5-4 1-7 0-9C3.5 10.5 5 8 7.5 7 6 4.5 4 3 2 2z"/><path d="M12.5 9.5c1.5-.5 3 0 4 1-1.3 1-3 .8-4-1z" fill="#ffd98a"/>', '#3f6a4a'),
    map: icon('<path d="M1.5 5 8.5 2l7 3 7-3v17l-7 3-7-3-7 3z"/><path d="M8.5 2v17M15.5 5v17" stroke="#f1e4c8" stroke-width="1.4"/>', '#7a5a34'),
    moon: icon('<path d="M15 2a10 10 0 1 0 7 14A9 9 0 0 1 15 2z"/>', '#7a86c0'),
    item: icon('<path d="M2 11C2 6 5 4 12 4s10 2 10 7z"/><path d="M2 12.5h20V21H2z"/><rect x="10" y="10" width="4" height="6" fill="#ffd98a"/>', '#8a5a2a'),
    shard: icon('<path d="m13 1 6 9-5 13L5 14z"/><path d="M13 1 5 14l6-3z" fill="#fff" opacity=".5"/>', '#4a9ab8'),
    build: icon('<path d="m14 3 7 4-3 5-3-1.7L6.5 22 3 20l8.5-11.7L9 7z"/>', '#7a5a34'),
  };
  // Treasures are drawn in a 60 by 60 box.
  const g = (id, a, b) => `<linearGradient id="t-${id}" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const draw = (id, a, b, body) => `<svg class="prize" viewBox="0 0 60 60" aria-hidden="true"><defs>${g(id, a, b)}</defs>${body.replaceAll('FILL', `url(#t-${id})`)}</svg>`;
  const cord = '<path d="M10 4C14 22 22 26 30 27 38 26 46 22 50 4" fill="none" stroke="#6b4a2a" stroke-width="3"/>';
  const jar = c => `<path d="M20 12h20v6c8 5 11 11 11 19 0 10-8 17-21 17S9 47 9 37c0-8 3-14 11-19z" fill="#cfe4ea" opacity=".85"/><path d="M12 36h36c0 9-7 15-18 15s-18-6-18-15z" fill="${c}"/><rect x="18" y="6" width="24" height="8" rx="2" fill="#7a5432"/><path d="M17 27c-3 4-4 7-4 11" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`;
  const TREASURE = {
    claws: draw('claws', '#e8edf2', '#6a7482', '<path d="M8 10h44v9H8z" fill="#6b4a2a"/><path d="M10 19h9c1 14-1 24-9 34 1-12-2-22 0-34zM25 19h9c1 15-1 26-9 37 1-13-2-24 0-37zM40 19h9c1 14-1 24-9 34 1-12-2-22 0-34z" fill="FILL"/>'),
    tooth: draw('tooth', '#fff6e0', '#b89c6a', cord + '<path d="M22 24h16c2 12-2 24-8 33-6-9-10-21-8-33z" fill="FILL"/><path d="M21 24h18v5H21z" fill="#c9963a"/>'),
    hammer: draw('hammer', '#aab2bc', '#4a525e', '<path d="m26 26 7-3 12 30-7 3z" fill="#7a5432"/><path d="m6 20 34-15 7 15L13 35z" fill="FILL"/><path d="m14 17 3 16" stroke="#ff8a3a" stroke-width="3"/>'),
    spectacles: draw('spectacles', '#eafaff', '#7ac0dc', '<circle cx="16" cy="32" r="12" fill="FILL" stroke="#4a7a98" stroke-width="4"/><circle cx="44" cy="32" r="12" fill="FILL" stroke="#4a7a98" stroke-width="4"/><path d="M27 30q3-4 6 0" stroke="#4a7a98" stroke-width="4" fill="none"/>'),
    compass: draw('compass', '#f6ead0', '#c4a878', '<circle cx="30" cy="30" r="24" fill="#6b4a2a"/><circle cx="30" cy="30" r="19" fill="FILL"/><path d="m30 13 5 17h-10z" fill="#b8432a"/><path d="m30 47 5-17h-10z" fill="#3a4a5a"/>'),
    book: draw('book', '#7a4a9a', '#3a2258', '<path d="M8 10 40 4l12 6v38l-12 7-32-3z" fill="#e8d8b0"/><path d="M8 10 40 4v44L8 52z" fill="FILL"/><path d="M20 23c0-9 13-9 12-1 0 5-6 5-6 11M26 39v2" stroke="#ffd98a" stroke-width="4" fill="none" stroke-linecap="round"/>'),
    feather: draw('feather', '#f4e4c0', '#7a4a24', '<path d="M50 4C24 6 10 22 12 46c22 0 38-16 38-42z" fill="FILL"/><path d="M46 9 8 56" stroke="#4a2e16" stroke-width="2.5"/>'),
    cloak: draw('cloak', '#c4d0e4', '#5a688c', '<path d="M22 6h16c10 14 14 30 15 48-6-4-9 2-14-1-5 5-9-1-14 2-5-4-9 2-18-1C8 36 12 20 22 6z" fill="FILL"/><circle cx="30" cy="12" r="5" fill="#c9963a"/>'),
    windbell: draw('windbell', '#e8f0f4', '#7a94ac', '<path d="M30 3v7" stroke="#6b4a2a" stroke-width="4"/><path d="M30 8c10 0 13 10 14 22l5 9H11l5-9C17 18 20 8 30 8z" fill="FILL"/><circle cx="30" cy="44" r="5" fill="#5a6c84"/><path d="M4 50q8-6 14 0t14 0 14 0 10-1" stroke="#a8c4d8" stroke-width="3" fill="none"/>'),
    locket: draw('locket', '#ffffff', '#c8b4d0', cord + '<circle cx="30" cy="40" r="15" fill="#c9963a"/><circle cx="30" cy="40" r="11" fill="FILL"/>'),
    flute: draw('flute', '#d8b878', '#7a5426', '<path d="m6 44 40-36 8 8-40 36z" fill="FILL"/><g fill="#3a2410"><circle cx="22" cy="38" r="2.6"/><circle cx="30" cy="31" r="2.6"/><circle cx="38" cy="24" r="2.6"/></g>'),
    crown: draw('crown', '#ffe08a', '#b0761c', '<path d="M6 48 3 16l14 13L30 7l13 22 14-13-3 32z" fill="FILL"/><circle cx="30" cy="38" r="5" fill="#b8436a"/><circle cx="16" cy="40" r="3.5" fill="#4a9ab8"/><circle cx="44" cy="40" r="3.5" fill="#4a9ab8"/>'),
    emberstone: draw('emberstone', '#ffd06a', '#a82a10', cord + '<path d="m30 24 13 10-5 18H22l-5-18z" fill="FILL"/><path d="m30 24-3 14 5 5-2 9" stroke="#fff0b0" stroke-width="2.5" fill="none"/>'),
    shell: draw('shell', '#ffe4dc', '#c86a7a', '<path d="M30 8C48 8 56 24 54 38L36 52H24L6 38C4 24 12 8 30 8z" fill="FILL"/><path d="M30 10v41M18 14l8 37M42 14l-8 37M9 27l15 23M51 27 36 50" stroke="#8a3a50" stroke-width="2" opacity=".6"/>'),
    amber: draw('amber', '#ffd06a', '#b0640c', '<path d="M14 12 34 4l16 14 2 24-18 14L10 46 6 26z" fill="FILL"/><path d="M33 13 22 31h9l-5 17 15-22h-9z" fill="#fff6c8"/>'),
    seed: draw('seed', '#b8e07a', '#2f6a2a', '<path d="M30 22c14 0 18 10 18 18 0 10-8 16-18 16S12 50 12 40c0-8 4-18 18-18z" fill="FILL"/><path d="M30 24C30 12 36 5 48 4c0 11-6 17-18 20z" fill="#6fae4a"/>'),
    lantern: draw('lantern', '#8a6ad0', '#20143c', '<path d="M20 12c0-12 20-12 20 0" fill="none" stroke="#3a3048" stroke-width="4"/><path d="M14 14h32l-3 38H17z" fill="FILL"/><path d="M12 12h36v6H12zM14 50h32v6H14z" fill="#3a3048"/><path d="M35 26a9 9 0 1 0 2 14 8 8 0 0 1-2-14z" fill="#e4d8ff"/>'),
    snowglass: draw('snowglass', '#ffffff', '#6ab0dc', jar('#a8dcf4') + '<g fill="#fff"><circle cx="22" cy="28" r="2"/><circle cx="34" cy="24" r="2"/><circle cx="38" cy="33" r="2"/><circle cx="27" cy="35" r="2"/></g>'),
    antler: draw('antler', '#e4fffa', '#5ab8b4', '<path d="M27 57c2-14-2-19-9-25C10 25 8 17 9 6c5 6 5 11 9 15 0-6 1-11 5-16 1 8-1 13 2 19 4 5 6 9 7 14 2-8 9-10 11-17 1-5 0-9 3-15 4 7 5 14 1 22-5 9-12 13-13 29z" fill="FILL"/>'),
    star: draw('star', '#fffbe0', '#e0a02c', '<circle cx="30" cy="30" r="28" fill="#ffe08a" opacity=".35"/><path d="m30 3 7 19 20 1-16 13 6 20-17-12-17 12 6-20L3 23l20-1z" fill="FILL"/>'),
  };
  window.Icons = { ICONS, TREASURE };
})();
