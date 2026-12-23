// The on-screen keyboard. On a tablet it is the keyboard. On a computer it shows
// where the next key is and which finger to use. Drawing our own also keeps the
// tablet's autocorrect from spelling the words for her.

const Keyboard = (() => {
  const box = document.getElementById('keyboard');
  // Keys sit where they do on a US keyboard, and each needs Shift for the mark above it.
  const SHIFTED = { '1': '!', '/': '?' };
  const NAMES = { ',': 'comma', '.': 'period', '/': 'the ? key' };
  const UNSHIFTED = { '!': '1', '?': '/' };
  const FINGERS = [
    ['left pinky', 'qaz1'], ['left ring finger', 'wsx2'], ['left middle finger', 'edc3'], ['left pointer', 'rfvtgb45'],
    ['right pointer', 'yhnujm67'], ['right middle finger', 'ik,8'], ['right ring finger', 'ol.9'], ['right pinky', "p'/0"]
  ];
  let onKey = null;
  let shifted = false;
  let guided = null;

  const fingerOf = ch => FINGERS.findIndex(f => f[1].includes(ch));

  // Rows are measured in quarter keys, so every row keeps its real sideways offset.
  function key(value, { label = value, width = 4, start = 0, extra = '' } = {}) {
    const f = fingerOf(value);
    const above = SHIFTED[value] ? `<small>${SHIFTED[value]}</small>` : '';
    const bump = value === 'f' || value === 'j' ? 'bump' : '';
    return `<button type="button" tabindex="-1" class="key ${f >= 0 ? 'f' + f : ''} ${bump} ${extra}" style="grid-column:${start || 'auto'} / span ${width}" data-key="${value}">${above}${label}</button>`;
  }
  const row = (letters, start) => [...letters].map((c, i) => key(c, { start: start + i * 4 })).join('');
  const remove = start => key('Backspace', { label: 'Delete', width: 48 - start, start, extra: 'wide' });

  // shift adds the shift key. sentences adds shift, space, numbers and punctuation.
  function show(handler, { sentences = false, shift = sentences } = {}) {
    onKey = handler;
    guided = null;
    box.classList.toggle('full', sentences);
    box.innerHTML = `
      ${sentences ? `<div class="row">${row('1234567890', 1)}${remove(41)}</div>` : ''}
      <div class="row">${row('qwertyuiop', 3)}${sentences ? '' : remove(43)}</div>
      <div class="row">${row('asdfghjkl', 4)}</div>
      <div class="row">${shift ? key('Shift', { width: 5, start: 1, extra: 'wide' }) : ''}${row(sentences ? 'zxcvbnm,./' : 'zxcvbnm', 6)}</div>
      ${sentences ? `<div class="row">${key(' ', { label: 'space', width: 20, start: 14, extra: 'space' })}</div>` : ''}
      <p class="finger" id="finger"></p>`;
    setShift(false);
    box.hidden = false;
  }

  function hide() { box.hidden = true; onKey = null; }

  function setShift(value) {
    shifted = value;
    box.classList.toggle('shifted', value);
    guide(guided);
  }

  // Glow on the next key, for the typing games. Pass null to clear.
  function guide(ch) {
    guided = ch;
    box.querySelectorAll('.next').forEach(k => k.classList.remove('next'));
    const note = document.getElementById('finger');
    if (!note) return;
    note.textContent = '';
    if (!ch) return;
    const lower = UNSHIFTED[ch] || ch.toLowerCase();
    const needsShift = ch !== lower;
    const find = k => [...box.querySelectorAll('.key')].find(b => b.dataset.key === k);
    const target = find(lower);
    if (target) target.classList.add('next');
    if (needsShift && !shifted) find('Shift').classList.add('next');
    if (ch === ' ') note.textContent = 'Space bar: use your thumb';
    else if (fingerOf(lower) >= 0) note.textContent = `${needsShift ? 'Hold Shift, then ' : ''}${NAMES[lower] || lower}: use your ${FINGERS[fingerOf(lower)][0]}`;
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
    if (shifted) k = SHIFTED[k] || (/^[a-z]$/.test(k) ? k.toUpperCase() : k);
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
    flash(UNSHIFTED[k] || (k.length === 1 ? k.toLowerCase() : k));
    onKey(k);
  });

  return { show, hide, guide };
})();
