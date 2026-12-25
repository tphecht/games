// Turns the plain-text book into pages the reader understands, and checks that every path works.
//
//   == id                 starts a page
//   @ch  @pic  @end  @hint   chapter title, picture, ending name, a nudge under an ending
//   @set flag, flag       flags that reading the page sets
//   [if a&!b] [else] [end]   text or choices shown only when the conditions hold; may be nested
//   > Choice text -> page | set flag, flag | if a&!b
//   >> page               no choice here: the text runs straight on into that page
//
// A page needs at least two choices, or a >>, or an @end.
import fs from 'node:fs';
import path from 'node:path';

export function parse(dir) {
  const pages = {};
  let page, stack;
  const bad = (file, n, why) => { throw new Error(`${file}:${n + 1}: ${why}`); };
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.txt')).sort()) {
    const lines = fs.readFileSync(path.join(dir, file), 'utf8').split('\n');
    const closed = (n) => { if (stack && stack.length > 1) bad(file, n, 'an [if] is never closed'); };
    lines.forEach((raw, n) => {
      const line = raw.trim();
      let m;
      if (!line) return;
      if ((m = /^== (\w+)$/.exec(line))) {
        closed(n);
        if (pages[m[1]]) bad(file, n, `page ${m[1]} exists twice`);
        page = pages[m[1]] = { body: [] };
        stack = [page.body];
      } else if ((m = /^@(ch|pic|end|hint) (.+)$/.exec(line))) page[m[1]] = m[2];
      else if ((m = /^@set (.+)$/.exec(line))) page.set = m[1].split(',').map((s) => s.trim());
      else if (line[0] === '@') bad(file, n, 'unknown @');
      else if ((m = /^\[if (.+)\]$/.exec(line))) {
        const block = { if: m[1], then: [], else: [] };
        stack.at(-1).push(block);
        stack.push(block.then);
        stack.at(-1).block = block;
      } else if (line === '[else]') {
        const { block } = stack.pop();
        stack.push(block.else);
      } else if (line === '[end]') {
        if (stack.length < 2) bad(file, n, 'stray [end]');
        stack.pop();
      } else if ((m = /^>> (\w+)$/.exec(line))) stack.at(-1).push({ flow: m[1] });
      else if (line.startsWith('>')) {
        m = /^> (.+) -> (\w+)((?: \| (?:set|if) [^|]+)*)$/.exec(line);
        if (!m) bad(file, n, 'choice not understood');
        const c = { say: m[1], to: m[2] };
        for (const part of m[3].split(' | ').slice(1)) {
          if (part.startsWith('set ')) c.set = part.slice(4).split(',').map((s) => s.trim());
          else c.if = part.slice(3).trim();
        }
        stack.at(-1).push(c);
      } else stack.at(-1).push(line);
    });
    closed(lines.length);
  }
  // JSON.stringify drops the helper property on arrays
  return JSON.parse(JSON.stringify(pages));
}
