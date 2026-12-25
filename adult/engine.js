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

// Paragraphs and choices of a page, for these flags. "flow" is the page the text runs on into.
export function open(page, flags) {
  const text = [], choices = [];
  let flow;
  const walk = (items) => {
    for (const it of items) {
      if (typeof it === 'string') text.push(it);
      else if (it.flow) flow = it.flow;
      else if (it.to) { if (holds(it.if, flags)) choices.push(it); }
      else walk(holds(it.if, flags) ? it.then : it.else);
    }
  };
  walk(page.body);
  return { text, choices, flow };
}

// Everything that is read between two choices: the page a choice leads to, and each page it runs
// on into. Flags come back with what those pages set.
export function turn(pages, id, flags) {
  const parts = [];
  while (true) {
    const page = pages[id];
    flags = apply(page.set, flags);
    const { text, choices, flow } = open(page, flags);
    parts.push({ id, page, text });
    if (!flow || !pages[flow] || parts.some((p) => p.id === flow)) return { parts, choices, flags };
    id = flow;
  }
}
