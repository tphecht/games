// The signs on the buttons: how to move the clock, the camera, the sound and the cards. Drawn for this game, all with the same line.
const S = 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
const line = d => `<path d="${d}" ${S}/>`, full = d => `<path d="${d}" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>`;
const LOO = '<path d="M4.6 2.6h4.6c.6 0 1 .4 1 1v6.2H20a1 1 0 0 1 1 1.1c-.3 3.4-2.2 5.8-5 6.9l.6 3.6H8l.5-4.1C5.7 16.200 3.600 13.500 3.600 10V3.600c0-.6.4-1 1-1z"/>';
export const SIGNS = {
  time: '<circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 8.5V13l3 2M9.5 2.5h5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  reins: '<path d="M3 13c5 0 7-3 9-8 2 5 4 8 9 8-4 1-6 3-9 8-3-5-5-7-9-8z" fill="currentColor"/>',
  play: full('M7 4.5v15l12-7.5z'), pause: full('M6.5 5h3.2v14H6.5zM14.3 5h3.2v14h-3.2z'), fast: full('M4 6v12l8-6zM12.5 6v12l8-6z'), faster: full('M1.8 7v10l6.2-5zM8.8 7v10l6.2-5zM15.8 7v10l6.2-5z'),
  sound: full('M3 9.2h3.6L11.6 5v14l-5-4.2H3z') + line('M15 9c1.5 1.8 1.5 4.2 0 6M17.9 6.4c3 3.3 3 7.9 0 11.2'), mute: full('M3 9.2h3.6L11.6 5v14l-5-4.2H3z') + line('M15.6 9.3l5.6 5.6M21.2 9.3l-5.6 5.6'),
  follow: '<rect x="1.8" y="6.6" width="13.4" height="10.8" rx="2.6"/><path d="M16.4 11.1l4.3-3c.7-.5 1.6 0 1.6.8v6.2c0 .8-.9 1.3-1.6.8l-4.3-3z"/>',
  voice: line('M4.2 3.6h15.6a1.9 1.9 0 0 1 1.9 1.9v9.4a1.9 1.9 0 0 1-1.9 1.9h-7.4L7.2 21v-4.2h-3a1.9 1.9 0 0 1-1.9-1.9V5.5a1.9 1.9 0 0 1 1.9-1.9z') + line('M7.3 9.2v2M10.4 7.4v5.6M13.6 8.4v3.6M16.7 9.2v2'), hush: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  turn: line('M4.6 12a7.4 7.4 0 1 0 2.3-5.4L4.4 9M4.2 4.2V9H9'), undo: line('M4 9.5h10.5a5.5 5.5 0 0 1 0 11H9M4 9.5L8.6 5M4 9.5l4.6 4.5'), wall: line('M3 5h18v14H3zM3 9.7h18M3 14.3h18M9 5v4.7M15 9.7v4.6M9 14.3V19'),
  loo: LOO, privy: LOO,
  x: line('M5.5 5.5l13 13M18.5 5.5l-13 13'), menu: line('M4 6.5h16M4 12h16M4 17.5h16'), build: '<path d="M13.7 3.2l7.1 7.1-2.6 2.6-2.2-2.2-1.2 1.2L5.6 21.1a2 2 0 0 1-2.8-2.8L12 9.1l1.2-1.2-2-2H7.4z"/>', home: line('M3 11.6L12 4l9 7.6M5.6 9.8V20h12.8V9.8M10 20v-5.6h4V20'),
  plus: line('M12 5v14M5 12h14'), minus: line('M5 12h14'), left: line('M14.8 5.2L8 12l6.8 6.8'), right: line('M9.2 5.2L16 12l-6.8 6.8'), up: line('M5.2 14.8L12 8l6.8 6.8'), down: line('M5.2 9.2L12 16l6.8-6.8'),
  about: line('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11.2v5.4') + '<circle cx="12" cy="7.6" r="1.5"/>', photo: line('M3 8.2h4l1.7-2.7h6.6L17 8.2h4v11.3H3z') + line('M12 17a3.4 3.4 0 1 0 0-6.8 3.4 3.4 0 0 0 0 6.8z'), pencil: line('M4 20l1-4.2L16.4 4.4a1.9 1.9 0 0 1 2.7 0l.5.5a1.9 1.9 0 0 1 0 2.7L8.2 19z'),
  map: line('M3 6.4l6-2.4 6 2.4 6-2.4v13.6l-6 2.4-6-2.4-6 2.4zM9 4v13.6M15 6.4V20'), move: line('M12 2.8v18.4M2.8 12h18.4M9 5.8l3-3 3 3M9 18.2l3 3 3-3M5.8 9l-3 3 3 3M18.2 9l3 3-3 3'), lock: line('M5.5 11h13v9.5h-13zM8 11V7.8a4 4 0 0 1 8 0V11'), ok: line('M4.5 12.6l5 5L19.5 7'), stretch: line('M9 3H3v6M15 21h6v-6M3.4 3.4L10 10M20.6 20.6L14 14'),
};
