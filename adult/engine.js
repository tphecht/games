// The rules of the book, with no drawing in them, so they can also be tested in Node.
export const holds = (cond, flags) =>
  !cond || cond.split('&').every((t) => (t[0] === '!' ? !flags[t.slice(1)] : !!flags[t]));

export function apply(set, flags) {
  const next = { ...flags };
  for (const s of set ?? []) {
    const m = /^(\w+)\+(\d+)$/.exec(s);
    if (m) next[m[1]] = (next[m[1]] ?? 0) + Number(m[2]);
    else next[s] = 1;
  }
  return next;
}

// Paragraphs and choices of a page, for these flags.
export function open(page, flags) {
  const text = [], choices = [];
  const walk = (items) => {
    for (const it of items) {
      if (typeof it === 'string') text.push(it);
      else if (it.to) { if (holds(it.if, flags)) choices.push(it); }
      else walk(holds(it.if, flags) ? it.then : it.else);
    }
  };
  walk(page.body);
  return { text, choices };
}
