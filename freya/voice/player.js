// Plays Freya's recorded lines, one after another. The recordings are made by make-voices.mjs.
window.Clips = (() => {
  const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
  const el = new Audio();
  el.preload = 'auto';
  let finish = null, unlocked = false;

  const stop = () => { if (finish) finish('stopped'); };

  // Resolves with 'done', 'stopped' (something newer took over) or 'failed' (a recording would not play).
  const one = url => new Promise(resolve => {
    let stall;
    const end = how => {
      if (finish !== end) return;
      finish = null;
      clearTimeout(stall);
      el.onended = el.onerror = el.onplaying = null;
      if (how !== 'done') el.pause();
      resolve(how);
    };
    finish = end;
    el.onended = () => end('done');
    el.onerror = () => end('failed');
    el.onplaying = () => { clearTimeout(stall); stall = setTimeout(() => end('done'), ((el.duration || 12) + 3) * 1000); };
    stall = setTimeout(() => end('failed'), 4000);
    el.src = url;
    el.play().catch(() => end('failed'));
  });
  const play = async urls => {
    stop();
    for (const url of urls) {
      const how = await one(url);
      if (how !== 'done') return how;
    }
    return 'done';
  };

  // Tablets only allow sound after a tap: call this from the first one.
  const unlock = () => {
    if (unlocked) return;
    unlocked = true;
    if (finish) return;
    el.src = SILENCE;
    el.play().catch(() => {});
  };
  return { play, stop, unlock };
})();
