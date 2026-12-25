// The secret word box on each child's page. Needs progress.js first.
{
  const box = document.querySelector('.secret');
  const section = box.dataset.section;
  const form = box.querySelector('form');
  const input = box.querySelector('input');
  const note = box.querySelector('.note');
  const playing = box.querySelector('.playing');
  const fresh = box.querySelector('.fresh');
  const shown = box.querySelector('.word');
  const peek = box.querySelector('.peek');
  let typed = '';

  function show(view, message = '') {
    form.hidden = view !== 'ask';
    fresh.hidden = view !== 'new';
    playing.hidden = view !== 'playing';
    note.textContent = message;
    if (view === 'playing') hideWord();
  }
  function hideWord() {
    shown.textContent = '★'.repeat(GameProgress.getWord(section).length);
    peek.textContent = 'Show';
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    typed = GameProgress.cleanWord(input.value);
    if (typed.length < 3) return show('ask', 'Use at least 3 letters.');
    const go = form.querySelector('button');
    go.disabled = true;
    note.textContent = 'Looking…';
    const result = await GameProgress.check(section, typed);
    go.disabled = false;
    if (result === 'found') {
      GameProgress.useWord(section, typed, false);
      show('playing', 'Welcome back! Your games are ready.');
    } else if (result === 'new') {
      fresh.querySelector('b').textContent = typed;
      show('new');
    } else {
      show('ask', 'We can’t look for your word right now. You can still play!');
    }
  });
  fresh.querySelector('.yes').addEventListener('click', () => {
    GameProgress.useWord(section, typed, true);
    show('playing', 'Your games will save with your word.');
  });
  fresh.querySelector('.no').addEventListener('click', () => { show('ask'); input.focus(); input.select(); });
  peek.addEventListener('click', () => {
    if (peek.textContent === 'Hide') return hideWord();
    shown.textContent = GameProgress.getWord(section);
    peek.textContent = 'Hide';
  });
  box.querySelector('.change').addEventListener('click', () => {
    GameProgress.forgetWord(section);
    input.value = '';
    show('ask');
    input.focus();
  });

  show(GameProgress.getWord(section) ? 'playing' : 'ask');
}
