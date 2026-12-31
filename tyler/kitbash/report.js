// "Report a bug" in the menu. Sends what the player wrote, plus what the game looked like to them, without anyone's name.
import { pop, unpop, toast, esc } from './ui.js';

const API = new URL('../../api/bugs', import.meta.url), faults = [];
const fault = e => { faults.push(String(e?.stack || e?.message || e).slice(0, 500)); if (faults.length > 5) faults.shift(); };
addEventListener('error', e => fault(e.error || e.message));
addEventListener('unhandledrejection', e => fault(e.reason));
let words = '', busy = false; // kept, so a new round starting in the middle of a sentence loses nothing

function about(S) {
  const { code, logs, fights, ...rest } = S, seats = S.seats.map(({ name, ...s }) => s);
  const game = { ...rest, seats, fights: S.phase === 'battle' ? fights : [] };
  const all = { screen: `${innerWidth}×${innerHeight} at ${devicePixelRatio}`, browser: navigator.userAgent, faults, game };
  const text = JSON.stringify(all);
  return text.length < 18000 ? text : JSON.stringify({ ...all, game: { ...game, fights: [] } }).slice(0, 18000);
}

export function report(S) {
  const seen = about(S); // as it is now, not after typing for three rounds
  pop(`<h2>Report a bug</h2><label class="bug">What went wrong, and what did you expect?<textarea maxlength="1500" rows="5">${esc(words)}</textarea></label>
    <p class="quiet">This also sends your army, the state of the game, your screen size and your browser. Names are left out. Please don’t write anything private.</p>
    <p class="row"><button class="go" data-do="send">Send report</button></p>`, async what => {
    if (what !== 'send' || busy) return;
    if (words.trim().length < 5) return toast('Write a few words about what went wrong first.');
    busy = true;
    try {
      const res = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'kitbash', text: words, about: seen }), signal: AbortSignal.timeout(10000) });
      if (res.status === 429) return toast('That’s a lot of reports at once. Please try again later.');
      if (!res.ok) throw new Error(res.status);
      words = ''; unpop(); toast('Thanks! Your report was sent.');
    } catch { toast('That didn’t get through. Your words are still here, so try again.'); } finally { busy = false; }
  });
  const box = document.querySelector('#pop textarea'); box.oninput = () => { words = box.value; }; box.focus();
}
