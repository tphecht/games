// The on-screen keyboard. On a tablet it is the keyboard. On a computer it shows
// where the next key is and which finger to use. Drawing our own also keeps the
// tablet's autocorrect from spelling the words for her.

const Keyboard = (() => {
  const box = document.getElementById('keyboard');
  const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
  const FINGERS = [
    ['left pinky', 'qaz'], ['left ring finger', 'wsx'], ['left middle finger', 'edc'], ['left pointer', 'rfvtgb'],
    ['right pointer', 'yhnujm'], ['right middle finger', 'ik,'], ['right ring finger', 'ol.'], ['right pinky', "p'"]
  ];
  let onKey = null;
  let shifted = false;

  const fingerOf = ch => FINGERS.findIndex(f => f[1].includes(ch));

  function key(label, value, extra = '') {
    const f = fingerOf(value);
    return `<button type="button" tabindex="-1" class="key ${f >= 0 ? 'f' + f : ''} ${extra}" data-key="${value}">${label}</button>`;
  }

  // shift adds the shift key, sentences adds shift, space and punctuation
  function show(handler, { sentences = false, shift = sentences } = {}) {
    onKey = handler;
    shifted = false;
    box.innerHTML = `
      <div class="row">${[...ROWS[0]].map(c => key(c, c)).join('')}</div>
      <div class="row">${[...ROWS[1]].map(c => key(c, c, c === 'f' || c === 'j' ? 'bump' : '')).join('')}</div>
      <div class="row">${shift ? key('Shift', 'Shift', 'wide') : ''}${[...ROWS[2]].map(c => key(c, c)).join('')}${key('Delete', 'Backspace', 'wide')}</div>
      ${sentences ? `<div class="row">${key(',', ',')}${key('!', '!')}${key('space', ' ', 'space')}${key('?', '?')}${key('.', '.')}</div>` : ''}
      <p class="finger" id="finger"></p>`;
    box.hidden = false;
  }

  function hide() { box.hidden = true; onKey = null; }

  function setShift(value) {
    shifted = value;
    box.classList.toggle('shifted', value);
  }

  // Glow on the next key, for the typing games. Pass null to clear.
  function guide(ch) {
    box.querySelectorAll('.next').forEach(k => k.classList.remove('next'));
    const note = document.getElementById('finger');
    if (!note) return;
    note.textContent = '';
    if (!ch) return;
    const lower = ch.toLowerCase();
    const capital = ch !== lower;
    const find = k => [...box.querySelectorAll('.key')].find(b => b.dataset.key === k);
    const target = find(lower);
    if (target) target.classList.add('next');
    if (capital && !shifted) find('Shift').classList.add('next');
    if (ch === ' ') note.textContent = 'Space bar: use your thumb';
    else if (ch === '!') note.textContent = 'Hold Shift and press 1';
    else if (ch === '?') note.textContent = 'Hold Shift and press the ? key';
    else if (fingerOf(lower) >= 0) note.textContent = `${capital ? 'Hold Shift, then ' : ''}${lower}: use your ${FINGERS[fingerOf(lower)][0]}`;
  }

  function flash(k) {
    const el = [...box.querySelectorAll('.key')].find(b => b.dataset.key === k);
    if (!el) return;
    el.classList.add('down');
    setTimeout(() => el.classList.remove('down'), 110);
  }

  box.addEventListener('pointerdown', e => {
    const el = e.target.closest('.key');
    if (!el || !onKey) return;
    e.preventDefault();
    let k = el.dataset.key;
    if (k === 'Shift') { setShift(!shifted); return; }
    flash(k);
    if (shifted && /^[a-z]$/.test(k)) k = k.toUpperCase();
    setShift(false);
    onKey(k);
  });

  // Without this, a tap that ends a round also "clicks" whatever appears under her finger.
  box.addEventListener('touchstart', e => e.preventDefault(), { passive: false });

  document.addEventListener('keydown', e => {
    if (!onKey || e.ctrlKey || e.metaKey || e.altKey || e.repeat && e.key !== 'Backspace') return;
    const focused = document.activeElement;
    const onButton = focused && focused !== document.body && focused.closest('button, a, input, textarea');
    if (onButton && (e.key === 'Enter' || e.key === ' ' || focused.closest('input, textarea'))) return;
    const k = e.key === '’' ? "'" : e.key;
    if (k.length !== 1 && k !== 'Backspace' && k !== 'Enter') return;
    e.preventDefault(); // stops space scrolling and quick find
    flash(k.length === 1 ? k.toLowerCase() : k);
    onKey(k);
  });

  return { show, hide, guide };
})();
