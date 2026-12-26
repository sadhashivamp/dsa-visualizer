import { patterns } from './patterns.js';
import p1 from './p1.js';
import p2 from './p2.js';
import p3 from './p3.js';

export { patterns };
const all = [...p1, ...p2, ...p3];
// keep the learning order: pattern order first, then Easy -> Hard as written
export const problems = patterns.flatMap((p) => all.filter((q) => q.p === p.id));
export const byId = Object.fromEntries(problems.map((p) => [p.id, p]));
export const patternById = Object.fromEntries(patterns.map((p) => [p.id, p]));

export const HEAP_JS = `
// JavaScript has no built-in heap, so write a small one:
class MinHeap {
  constructor(rank = (x) => x) { this.items = []; this.rank = rank; }
  get size() { return this.items.length; }
  get top() { return this.items[0]; }
  less(i, j) { return this.rank(this.items[i]) < this.rank(this.items[j]); }
  swap(i, j) { [this.items[i], this.items[j]] = [this.items[j], this.items[i]]; }
  push(x) {
    this.items.push(x);
    let i = this.size - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (!this.less(i, parent)) break;
      this.swap(i, parent);
      i = parent;
    }
  }
  pop() {
    this.swap(0, this.size - 1);
    const out = this.items.pop();
    let i = 0;
    while (true) {
      let small = i;
      for (const c of [2 * i + 1, 2 * i + 2])
        if (c < this.size && this.less(c, small)) small = c;
      if (small === i) return out;
      this.swap(i, small);
      i = small;
    }
  }
}`;

// Split "code @@tag" lines into { text, tags }
export const parseCode = (src) => src.split('\n').map((line) => {
  const m = line.match(/^(.*?)\s*@@([\w,]+)$/);
  return m ? { text: m[1], tags: m[2].split(',') } : { text: line, tags: [] };
});
export const codeOf = (p, lang) => (lang === 'js' && p.heap ? p.js + '\n' + HEAP_JS : p[lang]);
