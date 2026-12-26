// Small helpers used by every problem to record frames for the player.
// A frame = { tag, msg, panels }. `tag` points at a line of code (marked @@tag),
// `msg` is the caption, `panels` is what gets drawn on the board.
export const rec = () => {
  const frames = [];
  const f = (tag, msg, ...panels) => {
    if (frames.length >= 600) throw new Error('That input makes too many steps to watch. Try a smaller one.');
    frames.push(structuredClone({ tag, msg, panels: panels.filter(Boolean) }));
  };
  f.frames = frames;
  return f;
};
export const A = (label, cells, o = {}) => ({ t: 'arr', label, cells: [...cells], ...o });   // array or string
export const M = (label, entries, hit) => ({ t: 'map', label, entries: entries instanceof Map ? [...entries] : entries, hit });
export const S = (label, items, o = {}) => ({ t: 'stack', label, items: [...items], ...o }); // stack or queue
export const V = (vars) => ({ t: 'vars', vars });
export const L = (label, nodes, next, o = {}) => ({ t: 'list', label, nodes, next: [...next], ...o });
export const T = (label, slots, o = {}) => ({ t: 'tree', label, slots, ...o });               // slot i -> children 2i+1, 2i+2
export const R = (label, all, mark = {}) => ({ t: 'rec', label, shown: all.length, mark });   // recursion tree
export const G = (label, n, edges, o = {}) => ({ t: 'graph', label, n, edges, ...o });
export const B = (label, rows, o = {}) => ({ t: 'grid', label, rows, ...o });
export const I = (label, items, o = {}) => ({ t: 'iv', label, items, ...o });
export const rng = (a, b, role) => { const m = {}; for (let i = a; i <= b; i++) m[i] = role; return m; };
export const patchRec = (frames, all) => frames.forEach((fr) => fr.panels.forEach((p) => { if (p.t === 'rec') p.all = all; }));

// LeetCode level-order input -> slots where children of i are 2i+1 and 2i+2
export const slots = (arr) => {
  const out = [];
  if (!arr.length || arr[0] == null) return out;
  out[0] = arr[0];
  const q = [0];
  let k = 1;
  while (q.length && k < arr.length) {
    const i = q.shift();
    for (const c of [2 * i + 1, 2 * i + 2]) {
      if (k < arr.length) {
        const v = arr[k++];
        if (v != null) {
          if (c > 30) throw new Error('Keep the tree to 5 levels or fewer.');
          out[c] = v; q.push(c);
        }
      }
    }
  }
  return Array.from(out, (v) => (v === undefined ? null : v));
};
