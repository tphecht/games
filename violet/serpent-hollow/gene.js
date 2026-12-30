// How looks are passed on: genotypes, what they show, and what a pair can have. No browser needed.
import { SPECIES, MIXES, KIN } from './species.js';
export const lociOf = sp => SPECIES[sp].genes;
export const allelesOf = l => l.alleles || [l];
const pair = (g, i) => [+g[i * 2], +g[i * 2 + 1]];
const norm = (a, b) => a < b ? '' + a + b : '' + b + a;
export const pick = l => l[Math.random() * l.length | 0];

// Everything a genotype shows: [{ id, name, n (copies that show), locus, does }]
export function shows(sp, g) {
  const out = [];
  lociOf(sp).forEach((l, i) => {
    const [a, b] = pair(g, i), A = allelesOf(l);
    if (l.kin) { const x = A[a - 1], y = A[b - 1]; if (a === b) out.push({ id: x.id, name: x.name, n: 2, locus: i, kin: 1, does: x.does }); else { const k = [x.id, y.id].sort().join('+'); out.push({ id: k, name: MIXES[k], n: 1, locus: i, kin: 1, does: `Half ${x.name}, half ${y.name}: a kind of its own.` }); } return; }
    if (!a && !b) return;
    if (a && b) {
      const x = A[a - 1], y = A[b - 1];
      if (x.kind === 'rec') { const t = a === b ? x : A[0]; out.push({ id: t.id, name: t.name, n: 2, locus: i, does: t.does }); }
      else if (x.kind === 'dom') out.push({ id: x.id, name: x.name, n: 1, locus: i, does: x.does });
      else out.push({ id: x === y || !l.two ? x.id + '2' : l.id + '2', name: l.two || x.two || 'Super ' + x.name, n: 2, locus: i, super: 1, does: x.does, base: x.id });
    } else { const x = A[(a || b) - 1]; if (x.kind !== 'rec') out.push({ id: x.id, name: x.name, n: 1, locus: i, does: x.does }); }
  });
  for (const t of out) if (t.super && l2(sp, t)) t.id = lociOf(sp)[t.locus].id + '2';
  return out;
}
const l2 = (sp, t) => !!lociOf(sp)[t.locus].two;
// A key that is the same for snakes that look the same, and the name breeders use
export const looks = (sp, g) => shows(sp, g).map(t => t.id).sort().join('+');
const cap = s => s;
export function nameOf(sp, g, q, stage = 2) {
  const S = SPECIES[sp], t = shows(sp, g);
  if (sp === 'star') { const k = t.find(x => x.kin), rest = t.filter(x => !x.kin && x.id !== 'glow' && !/^wings/.test(x.id)).map(x => x.name), w = t.find(x => /^wings/.test(x.id)), gl = t.find(x => /^glow/.test(x.id)); return [gl?.name, ...rest, k.name].filter(Boolean).join(' ') + (w ? ` with ${w.name}` : ''); }
  if (S.line) return lineName(sp, q) || S.wild;
  if (!t.length) return S.wild;
  // the longest named group first, then what is left over
  const ids = t.map(x => x.id), keys = Object.keys(S.named).sort((a, b) => b.split('+').length - a.split('+').length); let left = new Set(ids); const parts = [];
  for (const k of keys) { const need = k.split('+'); if (need.every(n => left.has(n))) { parts.push(S.named[k]); need.forEach(n => left.delete(n)); } }
  for (const x of t) if (left.has(x.id)) parts.push(x.name);
  const L = ['Motley', 'Stripe', 'Striped', 'Tessera', 'Diffused', 'Piebald', 'Clown', 'Anaconda', 'Superconda', 'Jungle', 'Super Jungle', 'Pinstripe']; parts.sort((a, b) => L.includes(a) - L.includes(b));
  return cap(parts.join(' '));
}
// Lines that come from many small genes: q is [richness, contrast, size, calm], each 0 to 9
export const lineName = (sp, q) => { const l = SPECIES[sp].line; if (!l || !q) return ''; const best = [0, 2, 1].map((i, k) => [q[i], k]).sort((a, b) => b[0] - a[0])[0]; return best[0] >= 8 ? l[best[1]] : ''; };
export const lookKey = (sp, g, q) => SPECIES[sp].line ? lineName(sp, q) || 'classic' : looks(sp, g) || 'classic';

const mixQ = (a, b) => a.map((v, i) => Math.max(0, Math.min(9, Math.round((v + b[i]) / 2 + (Math.random() + Math.random() + Math.random() - 1.5) * 2.6))));
export function child(sp, ma, pa) { let g = ''; lociOf(sp).forEach((_, i) => { g += norm(pick(pair(ma.g, i)), pick(pair(pa.g, i))); }); return { sp, g, q: mixQ(ma.q, pa.q), sex: Math.random() < .5 ? 'f' : 'm', seed: Math.random() * 1000 | 0 }; }

// Chances for one gene of a pair: { '01': .5, … }
export const square = (a, b, i) => { const o = {}; for (const x of pair(a, i)) for (const y of pair(b, i)) { const k = norm(x, y); o[k] = (o[k] || 0) + .25; } return o; };
// What the babies can look like: [{ key, g, p }], the most likely first. Uses only the genes you know about when known is given.
export function chances(sp, A, B) {
  let list = [{ g: '', p: 1 }]; lociOf(sp).forEach((_, i) => { const s = square(A, B, i), next = {}; for (const r of list) for (const k in s) { const g = r.g + k; next[g] = (next[g] || 0) + r.p * s[k]; } list = Object.entries(next).map(([g, p]) => ({ g, p })); if (list.length > 6000) list = list.sort((a, b) => b.p - a.p).slice(0, 6000); });
  const by = {}; for (const r of list) { const k = looks(sp, r.g) || 'classic'; (by[k] ||= { key: k, g: r.g, p: 0 }).p += r.p; } return Object.values(by).sort((a, b) => b.p - a.p);
}
// ---------- What the keeper knows ----------
// One sign per gene: '1' known for certain, '?' nobody knows, 'h' half a chance to carry it, 't' two chances in three
export const seen = (sp, g, k) => lociOf(sp).map((l, i) => { const [a, b] = pair(g, i); return k?.[i] === '1' || l.kin || a && b || (a || b) && allelesOf(l)[(a || b) - 1].kind !== 'rec' && !allelesOf(l).some(x => x.kind === 'rec') || !(a || b) && !allelesOf(l).some(x => x.kind === 'rec') ? '1' : k?.[i] || '?'; }).join('');
// The genotype as far as it is known: unknown genes count as ordinary
export const known = s => { let g = ''; lociOf(s.sp).forEach((_, i) => { g += s.k[i] === '1' ? s.g.substr(i * 2, 2) : '00'; }); return g; };
// What a baby may carry, from what is known about its parents
export function birthK(c, ma, pa) {
  return lociOf(c.sp).map((l, i) => {
    if (seen(c.sp, c.g, '')[i] === '1') return '1'; const M = pair(ma.g, i), P = pair(pa.g, i), mk = ma.k[i] === '1', pk = pa.k[i] === '1'; if (!mk && !pk) return '?';
    const s = square(ma.g, pa.g, i); if (mk && pk) { const plain = s['00'] || 0; const carry = Object.keys(s).filter(k => /^0[1-9]$/.test(k)).reduce((n, k) => n + s[k], 0); return !plain || !carry ? '1' : plain === carry ? 'h' : 't'; }
    const K = mk ? M : P; if (K[0] && K[1]) return '1'; return '?';
  }).join('');
}
// Carried but hidden: [{ name, sure }]
export function carries(s) {
  const out = []; lociOf(s.sp).forEach((l, i) => { const A = allelesOf(l), [a, b] = pair(s.g, i); if (!A.some(x => x.kind === 'rec')) return; if (s.k[i] === '1') { if ((a || b) && !(a && b)) out.push({ name: A[(a || b) - 1].name, sure: 1, locus: i }); } else if (s.k[i] === 'h' || s.k[i] === 't') out.push({ name: A.map(x => x.name).join(' or '), sure: 0, chance: s.k[i] === 'h' ? '1 in 2' : '2 in 3', locus: i }); }); return out;
}
// How special a snake is: 1 for ordinary, more for every rare thing it shows
export function worth(s) { const t = shows(s.sp, s.g); let w = 1; for (const x of t) w += x.kin ? (x.n === 1 ? 1.5 : .6) : x.super ? 1.9 : x.n === 2 ? 1.5 : .8; w += t.filter(x => !x.kin).length > 1 ? (t.length - 1) * .8 : 0; if (SPECIES[s.sp].line && lineName(s.sp, s.q)) w += 2; return w + Math.max(0, s.q[0] - 6) * .15; }
// A snake from outside: mostly ordinary, with something hidden or shown now and then
export function stranger(sp, o = {}) {
  let g = ''; const want = o.shows || [], hide = o.hides || [];
  lociOf(sp).forEach(l => { const A = allelesOf(l); let r = '00'; A.forEach((x, n) => { if (l.kin) return; if (want.includes(x.id)) r = x.kind === 'rec' ? '' + (n + 1) + (n + 1) : '0' + (n + 1); else if (want.includes((l.two ? l.id : x.id) + '2')) r = '' + (n + 1) + (n + 1); else if (hide.includes(x.id)) r = '0' + (n + 1); }); if (l.kin) { const k = (o.kin || [pick(KIN)]).map(x => KIN.indexOf(x) + 1); r = norm(k[0], k[1] ?? k[0]); } g += r; });
  const q = [0, 0, 0, 0].map(() => 2 + Math.random() * 5 | 0); return { sp, g, k: '', q: o.q || q, sex: o.sex || (Math.random() < .5 ? 'f' : 'm'), seed: Math.random() * 1000 | 0 };
}
