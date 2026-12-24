// node adult/tools/check.mjs <book folder>   follows every path and reports dead ends
import { parse } from './book.mjs';
import { open, apply } from '../engine.js';

export function check(pages) {
  const problems = new Set(), seen = new Set(), visited = new Set(), endings = new Set();
  // Only flags that some page looks at can change what happens next.
  const used = new Set();
  JSON.stringify(pages, (k, v) => { if (k === 'if') v.split('&').forEach((t) => used.add(t.replace('!', ''))); return v; });
  const todo = [['start', {}]];
  while (todo.length) {
    const [id, flags] = todo.pop();
    const key = id + Object.keys(flags).filter((f) => used.has(f)).sort().join();
    if (seen.has(key)) continue;
    seen.add(key);
    visited.add(id);
    const page = pages[id];
    if (!page) { problems.add(`no page called ${id}`); continue; }
    const { text, choices } = open(page, flags);
    if (!text.length) problems.add(`${id}: no text for ${Object.keys(flags)}`);
    if (page.end) endings.add(page.end);
    else if (!choices.length) problems.add(`${id}: dead end with ${Object.keys(flags)}`);
    for (const c of choices) todo.push([c.to, apply(c.set, flags)]);
  }
  for (const id in pages) if (!visited.has(id)) problems.add(`${id}: never reached`);
  return { problems: [...problems], pages: visited.size, states: seen.size, endings: [...endings] };
}

if (process.argv[1]?.endsWith('check.mjs')) {
  const pages = parse(process.argv[2]);
  const r = check(pages);
  console.log(r);
  // how long one read is, over random read-throughs
  let words = [];
  for (let i = 0; i < 400; i++) {
    let id = 'start', flags = {}, n = 0;
    while (true) {
      const { text, choices } = open(pages[id], flags);
      n += text.join(' ').split(/\s+/).length;
      if (!choices.length) break;
      const c = choices[Math.floor(Math.random() * choices.length)];
      flags = apply(c.set, flags); id = c.to;
    }
    words.push(n);
  }
  words.sort((a, b) => a - b);
  console.log('words in one read: shortest', words[0], 'middle', words[200], 'longest', words.at(-1));
  if (r.problems.length) process.exit(1);
}
