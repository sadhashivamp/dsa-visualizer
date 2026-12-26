import { rec, A, M, S, V, R, G, B, rng, patchRec } from './kit.js';
const key = (r, c) => `${r},${c}`;
const D = [[-1, 0, 'up'], [0, 1, 'right'], [1, 0, 'down'], [0, -1, 'left']];

export default [
{ id: 'subsets', p: 'backtracking', lc: 78, lvl: 'Medium', title: 'Subsets', fn: 'subsets', anyOrder: true,
  ask: 'Given different numbers, return every possible group you can make from them, including the empty group.',
  args: [{ k: 'nums', t: 'int[]', v: [1, 2, 3], max: 4 }], ret: 'List<List<Integer>>',
  check: (a) => new Set(a).size !== a.length && 'All numbers must be different.',
  tests: [[[0]], [[5, 6, 7, 8]]],
  spot: '"All subsets". Each item has two choices: take it or leave it. That is a decision tree.',
  idea: 'Pack a bag. For each item ask one question: take or skip? With 3 items you answer 3 questions, so there are 2 × 2 × 2 = 8 bags.',
  brute: ['There are 2ⁿ answers, so no method can be faster than that.', 'O(n · 2ⁿ)'], time: 'O(n · 2ⁿ)', space: 'O(n)',
  traps: ['Save a copy of the path. If you save the path itself, all answers become the same empty list at the end.', 'Undo the choice after you come back.'],
  next: 'What if numbers repeat (LeetCode 90)? Sort, and skip a number equal to the one you just skipped.',
  js: `function subsets(nums) {
  const out = [], path = []; @@init
  function go(i) {
    if (i === nums.length) {
      out.push([...path]); @@save
      return;
    }
    path.push(nums[i]); @@take
    go(i + 1);
    path.pop(); @@undo
    go(i + 1); @@skip
  }
  go(0);
  return out; @@done
}`,
  py: `def subsets(nums):
    out, path = [], [] @@init
    def go(i):
        if i == len(nums):
            out.append(path[:]) @@save
            return
        path.append(nums[i]) @@take
        go(i + 1)
        path.pop() @@undo
        go(i + 1) @@skip
    go(0)
    return out @@done`,
  java: `List<List<Integer>> out = new ArrayList<>(); @@init
List<Integer> path = new ArrayList<>();

public List<List<Integer>> subsets(int[] nums) {
    go(nums, 0);
    return out; @@done
}
void go(int[] nums, int i) {
    if (i == nums.length) {
        out.add(new ArrayList<>(path)); @@save
        return;
    }
    path.add(nums[i]); @@take
    go(nums, i + 1);
    path.remove(path.size() - 1); @@undo
    go(nums, i + 1); @@skip
}`,
  run(a) {
    const f = rec(), all = [{ p: -1, label: 'start' }], path = [], out = [], m = {}, on = [0];
    const P = (x = {}) => [R('choices', all, { ...m, ...Object.fromEntries(on.map((i) => [i, 'b'])), ...x }), S('path', path, { dir: 'q' }), M('answers', out.map((o, i) => [i + 1, `[${o.join(', ')}]`]), out.length)];
    f('init', 'The path is empty. At each level we decide about one number: take it (+) or skip it (−).', ...P());
    const go = (i) => {
      const me = on.at(-1);
      if (i === a.length) { out.push([...path]); m[me] = 'ok'; f('save', `All ${a.length} decisions are made. Save a copy: [${path.join(', ')}].`, ...P({ [me]: 'ok' })); return; }
      path.push(a[i]); all.push({ p: me, label: `+${a[i]}` }); on.push(all.length - 1);
      f('take', `Take ${a[i]}.`, ...P({ [on.at(-1)]: 'cur' })); go(i + 1);
      on.pop(); path.pop();
      f('undo', `Come back and remove ${a[i]} from the path.`, ...P({ [me]: 'cur' }));
      all.push({ p: me, label: `−${a[i]}` }); on.push(all.length - 1);
      f('skip', `Now the other choice: skip ${a[i]}.`, ...P({ [on.at(-1)]: 'cur' })); go(i + 1);
      on.pop();
    };
    go(0);
    f('done', `Every leaf is one answer. ${out.length} in total.`, ...P());
    patchRec(f.frames, all);
    return [f.frames, out];
  } },

{ id: 'permutations', p: 'backtracking', lc: 46, lvl: 'Medium', title: 'Permutations', fn: 'permute', anyOrder: true,
  ask: 'Given different numbers, return every possible order of them.',
  args: [{ k: 'nums', t: 'int[]', v: [1, 2, 3], max: 4 }], ret: 'List<List<Integer>>',
  check: (a) => new Set(a).size !== a.length && 'All numbers must be different.',
  tests: [[[0, 1]], [[1]]],
  spot: '"All orders". At each place, choose any item that is not used yet.',
  idea: 'Three friends sit on three chairs. Chair 1 has 3 choices, chair 2 has 2 left, chair 3 has 1. So 3 × 2 × 1 = 6 ways.',
  brute: ['There are n! answers, so no method can be faster than that.', 'O(n · n!)'], time: 'O(n · n!)', space: 'O(n)',
  traps: ['Undo both things: the path and the used mark.', 'Subsets move forward with i. Permutations always look at all items again.'],
  next: 'With repeated numbers (LeetCode 47), sort and skip a number if its equal neighbour before it is not used.',
  js: `function permute(nums) {
  const out = [], path = [], used = new Set(); @@init
  function go() {
    if (path.length === nums.length) {
      out.push([...path]); @@save
      return;
    }
    for (const x of nums) {
      if (used.has(x)) continue; @@skip
      path.push(x); used.add(x); @@take
      go();
      path.pop(); used.delete(x); @@undo
    }
  }
  go();
  return out; @@done
}`,
  py: `def permute(nums):
    out, path, used = [], [], set() @@init
    def go():
        if len(path) == len(nums):
            out.append(path[:]) @@save
            return
        for x in nums:
            if x in used: continue @@skip
            path.append(x); used.add(x) @@take
            go()
            path.pop(); used.remove(x) @@undo
    go()
    return out @@done`,
  java: `List<List<Integer>> out = new ArrayList<>(); @@init
List<Integer> path = new ArrayList<>();
Set<Integer> used = new HashSet<>();

public List<List<Integer>> permute(int[] nums) {
    if (path.size() == nums.length) {
        out.add(new ArrayList<>(path)); @@save
        return out;
    }
    for (int x : nums) {
        if (used.contains(x)) continue; @@skip
        path.add(x); used.add(x); @@take
        permute(nums);
        path.remove(path.size() - 1); used.remove(x); @@undo
    }
    return out; @@done
}`,
  run(a) {
    const f = rec(), all = [{ p: -1, label: 'start' }], path = [], out = [], m = {}, on = [0];
    const P = (x = {}) => [A('nums (grey = used)', a, { mark: Object.fromEntries(a.map((v, i) => [i, path.includes(v) ? 'dead' : undefined])) }), R('choices', all, { ...m, ...Object.fromEntries(on.map((i) => [i, 'b'])), ...x }), S('path', path, { dir: 'q' }), M('answers', out.map((o, i) => [i + 1, o.join(' ')]), out.length)];
    f('init', 'All chairs are empty. Nobody is used yet.', ...P());
    const go = () => {
      const me = on.at(-1);
      if (path.length === a.length) { out.push([...path]); m[me] = 'ok'; f('save', `All places are full. Save ${path.join(' ')}.`, ...P({ [me]: 'ok' })); return; }
      for (const x of a) {
        if (path.includes(x)) continue;
        path.push(x); all.push({ p: me, label: String(x) }); on.push(all.length - 1);
        f('take', `Place ${path.length}: put ${x}.`, ...P({ [on.at(-1)]: 'cur' })); go();
        on.pop(); path.pop();
        f('undo', `Take ${x} back out, so the next number can sit here.`, ...P({ [me]: 'cur' }));
      }
    };
    go();
    f('done', `All ${out.length} orders are found.`, ...P());
    patchRec(f.frames, all);
    return [f.frames, out];
  } },

{ id: 'n-queens', p: 'backtracking', lc: 52, lvl: 'Hard', title: 'N-Queens (count)', fn: 'totalNQueens',
  ask: 'Place n queens on an n × n chess board so that no queen attacks another. Queens attack along rows, columns and diagonals. Return how many ways there are.',
  args: [{ k: 'n', t: 'int', v: 4, lo: 1, hi: 5 }], ret: 'int',
  tests: [[1], [5], [3]],
  spot: 'Place things one by one with rules, and go back when stuck. Pure backtracking.',
  idea: 'Put one queen in each row. For each row, try every column. If no column is safe, the mistake is above, so go back up and move that queen.',
  brute: ['Try every way to put n queens on the board.', 'O(nⁿ)'], time: 'O(n!)', space: 'O(n)',
  traps: ['On one diagonal, row − col is always the same. On the other, row + col is the same. Store these numbers in sets.', 'Remove from all three sets when you go back.'],
  next: 'Return the boards too (LeetCode 51). Sudoku Solver (37) uses the same pattern.',
  js: `function totalNQueens(n) {
  const cols = new Set(), d1 = new Set(), d2 = new Set(); @@init
  let count = 0;
  function place(r) {
    if (r === n) { count++; return; } @@win
    for (let c = 0; c < n; c++) {
      if (cols.has(c) || d1.has(r - c) || d2.has(r + c)) continue; @@bad
      cols.add(c); d1.add(r - c); d2.add(r + c); @@put
      place(r + 1);
      cols.delete(c); d1.delete(r - c); d2.delete(r + c); @@undo
    }
  }
  place(0);
  return count; @@done
}`,
  py: `def totalNQueens(n):
    cols, d1, d2 = set(), set(), set() @@init
    def place(r):
        if r == n: return 1 @@win
        count = 0
        for c in range(n):
            if c in cols or r - c in d1 or r + c in d2: continue @@bad
            cols.add(c); d1.add(r - c); d2.add(r + c) @@put
            count += place(r + 1)
            cols.remove(c); d1.remove(r - c); d2.remove(r + c) @@undo
        return count
    return place(0) @@done`,
  java: `Set<Integer> cols = new HashSet<>(), d1 = new HashSet<>(), d2 = new HashSet<>(); @@init

public int totalNQueens(int n) {
    return place(0, n); @@done
}
int place(int r, int n) {
    if (r == n) return 1; @@win
    int count = 0;
    for (int c = 0; c < n; c++) {
        if (cols.contains(c) || d1.contains(r - c) || d2.contains(r + c)) continue; @@bad
        cols.add(c); d1.add(r - c); d2.add(r + c); @@put
        count += place(r + 1, n);
        cols.remove(c); d1.remove(r - c); d2.remove(r + c); @@undo
    }
    return count;
}`,
  run(n) {
    const f = rec(), q = []; let count = 0;
    const P = (x = {}) => { const rows = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => (q[r] === c ? '♛' : ''))); const m = {}; q.forEach((c, r) => { m[key(r, c)] = 'b'; }); return [B('board', rows, { mark: { ...m, ...x }, chess: true }), V({ row: Math.min(q.length + 1, n), 'ways found': count })]; };
    f('init', `We must place ${n} queens, one in each row.`, ...P());
    const go = (r) => {
      if (r === n) { count++; f('win', `All ${n} queens are safe. Way number ${count}.`, ...P(Object.fromEntries(q.map((c, i) => [key(i, c), 'ok'])))); return; }
      for (let c = 0; c < n; c++) {
        const hit = q.findIndex((qc, qr) => qc === c || Math.abs(qc - c) === r - qr);
        if (hit >= 0) { f('bad', `Row ${r + 1}, column ${c + 1}: the queen in row ${hit + 1} attacks it ${q[hit] === c ? 'from the same column' : 'on a diagonal'}. Skip.`, ...P({ [key(r, c)]: 'a', [key(hit, q[hit])]: 'a' })); continue; }
        q.push(c); f('put', `Row ${r + 1}, column ${c + 1} is safe. Put a queen.`, ...P({ [key(r, c)]: 'cur' }));
        go(r + 1);
        q.pop(); f('undo', `Go back to row ${r + 1} and lift the queen from column ${c + 1}. Try the next column.`, ...P({ [key(r, c)]: 'dead' }));
      }
    };
    go(0);
    f('done', `Every choice was tried. There ${count === 1 ? 'is 1 way' : `are ${count} ways`}.`, ...P());
    return [f.frames, count];
  } },

{ id: 'number-of-islands', p: 'graphs', lc: 200, lvl: 'Medium', title: 'Number of Islands', fn: 'numIslands',
  ask: 'A map has land "1" and water "0". Land pieces that touch up, down, left or right are one island. Count the islands.',
  args: [{ k: 'grid', t: 'char[][]', v: [['1', '1', '0', '0'], ['1', '0', '0', '1'], ['0', '0', '1', '1'], ['1', '0', '0', '0']], max: 6 }], ret: 'int',
  tests: [[[['0']]], [[['1', '0', '1'], ['0', '1', '0']]]],
  spot: 'Connected groups in a grid. Each cell is a node, its four neighbours are its edges.',
  idea: 'Fly over the map. When you see land you have not visited, count one island. Then walk over all of that island and sink it, so you never count it again.',
  brute: ['For each land cell, search the grid again without marking.', 'O((r·c)²)'], time: 'O(r · c)', space: 'O(r · c)',
  traps: ['Mark a cell when you enter it, not later. If not, you go around in circles.', 'Diagonal cells do not touch in this problem.', 'If you may not change the input, use a visited set.'],
  next: 'Max Area of Island (695) returns the size from the same DFS. Try it.',
  js: `function numIslands(grid) {
  let count = 0; @@init
  function sink(r, c) {
    if (grid[r]?.[c] !== "1") return; @@stop
    grid[r][c] = "0"; @@sink
    sink(r - 1, c); sink(r, c + 1);
    sink(r + 1, c); sink(r, c - 1);
  }
  for (let r = 0; r < grid.length; r++)
    for (let c = 0; c < grid[0].length; c++)
      if (grid[r][c] === "1") { @@look
        count++; @@count
        sink(r, c);
      }
  return count; @@done
}`,
  py: `def numIslands(grid):
    rows, cols, count = len(grid), len(grid[0]), 0 @@init
    def sink(r, c):
        if not (0 <= r < rows and 0 <= c < cols) or grid[r][c] != "1": @@stop
            return
        grid[r][c] = "0" @@sink
        sink(r - 1, c); sink(r, c + 1)
        sink(r + 1, c); sink(r, c - 1)
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1": @@look
                count += 1 @@count
                sink(r, c)
    return count @@done`,
  java: `public int numIslands(char[][] grid) {
    int count = 0; @@init
    for (int r = 0; r < grid.length; r++)
        for (int c = 0; c < grid[0].length; c++)
            if (grid[r][c] == '1') { @@look
                count++; @@count
                sink(grid, r, c);
            }
    return count; @@done
}
void sink(char[][] g, int r, int c) {
    if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] != '1') return; @@stop
    g[r][c] = '0'; @@sink
    sink(g, r - 1, c); sink(g, r, c + 1);
    sink(g, r + 1, c); sink(g, r, c - 1);
}`,
  run(g0) {
    const f = rec(), g = g0.map((r) => [...r]), own = {}; let count = 0;
    const P = (x = {}) => { const m = {}, rows = g0.map((row, r) => row.map((v, c) => { m[key(r, c)] = own[key(r, c)] ? 'ok' : v === '1' ? 'land' : 'water'; return own[key(r, c)] || ''; })); return [B('map', rows, { mark: { ...m, ...x } }), V({ islands: count })]; };
    f('init', 'Brown is land, blue is water. Check the cells one by one, row by row.', ...P());
    const sink = (r, c, from) => {
      if (g[r]?.[c] !== '1') return;
      g[r][c] = '0'; own[key(r, c)] = count;
      f('sink', from ? `Go ${from}. This land touches the island. Mark it with ${count}.` : `Mark this cell with ${count}. Now look at its four neighbours.`, ...P({ [key(r, c)]: 'cur' }));
      for (const [dr, dc, w] of D) sink(r + dr, c + dc, w);
    };
    for (let r = 0; r < g.length; r++) for (let c = 0; c < g[0].length; c++) {
      if (g[r][c] === '1') { count++; f('count', `New land that nobody visited. This is island ${count}.`, ...P({ [key(r, c)]: 'cur' })); sink(r, c); f('stop', `No more land touches it. Island ${count} is complete. Continue the scan.`, ...P()); }
      else f('look', own[key(r, c)] ? `Row ${r + 1}, column ${c + 1}: already part of island ${own[key(r, c)]}. Skip.` : `Row ${r + 1}, column ${c + 1}: water. Skip.`, ...P({ [key(r, c)]: 'a' }));
    }
    f('done', `The scan is over. ${count} island${count === 1 ? '' : 's'}.`, ...P());
    return [f.frames, count];
  } },

{ id: 'rotting-oranges', p: 'graphs', lc: 994, lvl: 'Medium', title: 'Rotting Oranges', fn: 'orangesRotting',
  ask: 'In a grid, 2 is a rotten orange, 1 is fresh, 0 is empty. Every minute, a rotten orange makes its fresh neighbours rotten. How many minutes until none is fresh? Return -1 if it is not possible.',
  args: [{ k: 'grid', t: 'int[][]', v: [[2, 1, 1, 0], [1, 1, 0, 1], [0, 1, 1, 1]], max: 6, lo: 0, hi: 2 }], ret: 'int',
  check: (g) => g.some((r) => r.length !== g[0].length) && 'All rows must have the same length.',
  tests: [[[[2, 1, 1], [0, 1, 1], [1, 0, 1]]], [[[0, 2]]], [[[2, 1, 1], [1, 1, 1], [0, 1, 2]]]],
  spot: 'Something spreads one step per minute from many places at once. That is BFS with many starts.',
  idea: 'All rotten oranges start together. One round of the queue is one minute. The number of rounds is the answer.',
  brute: ['Each minute, scan the full grid again.', 'O((r·c)²)'], time: 'O(r · c)', space: 'O(r · c)',
  traps: ['Put all rotten oranges in the queue first. If you start from only one, the minutes are wrong.', 'Count fresh oranges. If any is left at the end, return −1.', 'If there are no fresh oranges at the start, the answer is 0.'],
  next: 'Same shape: Walls and Gates (286), 01 Matrix (542).',
  js: `function orangesRotting(grid) {
  let queue = [], fresh = 0, minutes = 0;
  grid.forEach((row, r) => row.forEach((v, c) => {
    if (v === 2) queue.push([r, c]); @@init
    if (v === 1) fresh++;
  }));
  while (queue.length && fresh) { @@round
    const next = [];
    for (const [r, c] of queue)
      for (const [a, b] of [[r-1,c], [r,c+1], [r+1,c], [r,c-1]])
        if (grid[a]?.[b] === 1) {
          grid[a][b] = 2; fresh--; @@rot
          next.push([a, b]);
        }
    queue = next;
    minutes++; @@tick
  }
  return fresh ? -1 : minutes; @@done
}`,
  py: `def orangesRotting(grid):
    rows, cols = len(grid), len(grid[0])
    queue = [(r, c) for r in range(rows) for c in range(cols) if grid[r][c] == 2] @@init
    fresh = sum(row.count(1) for row in grid)
    minutes = 0
    while queue and fresh: @@round
        nxt = []
        for r, c in queue:
            for a, b in ((r-1, c), (r, c+1), (r+1, c), (r, c-1)):
                if 0 <= a < rows and 0 <= b < cols and grid[a][b] == 1:
                    grid[a][b] = 2; fresh -= 1 @@rot
                    nxt.append((a, b))
        queue = nxt
        minutes += 1 @@tick
    return -1 if fresh else minutes @@done`,
  java: `public int orangesRotting(int[][] grid) {
    Queue<int[]> queue = new LinkedList<>();
    int fresh = 0, minutes = 0;
    for (int r = 0; r < grid.length; r++)
        for (int c = 0; c < grid[0].length; c++) {
            if (grid[r][c] == 2) queue.add(new int[]{r, c}); @@init
            if (grid[r][c] == 1) fresh++;
        }
    int[][] dirs = {{-1, 0}, {0, 1}, {1, 0}, {0, -1}};
    while (!queue.isEmpty() && fresh > 0) { @@round
        for (int size = queue.size(); size > 0; size--) {
            int[] o = queue.poll();
            for (int[] d : dirs) {
                int a = o[0] + d[0], b = o[1] + d[1];
                if (a < 0 || b < 0 || a >= grid.length || b >= grid[0].length || grid[a][b] != 1) continue;
                grid[a][b] = 2; fresh--; @@rot
                queue.add(new int[]{a, b});
            }
        }
        minutes++; @@tick
    }
    return fresh > 0 ? -1 : minutes; @@done
}`,
  run(g0) {
    const f = rec(), g = g0.map((r) => [...r]), at = {}; let q = [], fresh = 0, min = 0;
    g.forEach((row, r) => row.forEach((v, c) => { if (v === 2) { q.push([r, c]); at[key(r, c)] = 0; } if (v === 1) fresh++; }));
    const P = (x = {}) => { const m = {}; const rows = g.map((row, r) => row.map((v, c) => { m[key(r, c)] = ['none', 'fresh', 'rot'][v]; return v === 2 ? at[key(r, c)] : ''; })); return [B('box (number = minute it went rotten)', rows, { mark: { ...m, ...x } }), S('queue (row, column)', q.map(([r, c]) => `${r + 1},${c + 1}`), { dir: 'q' }), V({ minutes: min, fresh })]; };
    f('init', `All rotten oranges enter the queue together. ${fresh} orange${fresh === 1 ? ' is' : 's are'} fresh.`, ...P());
    while (q.length && fresh) {
      f('round', `Minute ${min + 1} starts. ${q.length} orange${q.length > 1 ? 's' : ''} in the queue will spread.`, ...P(Object.fromEntries(q.map(([r, c]) => [key(r, c), 'cur']))));
      const nx = [];
      for (const [r, c] of q) {
        const hit = {};
        for (const [dr, dc] of D) { const a = r + dr, b = c + dc; if (g[a]?.[b] === 1) { g[a][b] = 2; at[key(a, b)] = min + 1; fresh--; nx.push([a, b]); hit[key(a, b)] = 'a'; } }
        const k = Object.keys(hit).length;
        if (k) f('rot', `The orange at ${r + 1},${c + 1} spoils ${k} neighbour${k > 1 ? 's' : ''}.`, ...P({ ...hit, [key(r, c)]: 'cur' }));
      }
      q = nx; min++;
      f('tick', `Minute ${min} is over. ${fresh} still fresh.`, ...P());
    }
    f('done', fresh ? `${fresh} fresh orange${fresh > 1 ? 's' : ''} cannot be reached. Return -1.` : `All are rotten after ${min} minute${min === 1 ? '' : 's'}.`, ...P());
    return [f.frames, fresh ? -1 : min];
  } },

{ id: 'course-schedule', p: 'graphs', lc: 207, lvl: 'Medium', title: 'Course Schedule', fn: 'canFinish',
  ask: 'There are n courses, 0 to n − 1. A pair [a, b] means you must finish b before a. Can you finish all courses?',
  args: [{ k: 'n', t: 'int', v: 5, lo: 1, hi: 8 }, { k: 'pairs', t: 'int[][]', v: [[1, 0], [2, 0], [3, 1], [3, 2], [4, 3]], max: 12, lo: 0, hi: 7, empty: true }], ret: 'boolean',
  check: (n, e) => e.some((x) => x.length !== 2 || x[0] >= n || x[1] >= n || x[0] === x[1]) && 'Each pair needs two different course numbers below n. Example: [[1,0],[2,1]]',
  tests: [[2, [[1, 0], [0, 1]]], [3, []], [4, [[1, 0], [2, 1], [1, 2], [3, 0]]]],
  spot: '"This before that". It is a directed graph, and the question is whether it has a circle. Use topological sort.',
  idea: 'Take any course that has nothing before it. Finish it and cross it off for the others. If you get stuck with courses left, they wait for each other in a circle.',
  brute: ['From each course, follow all paths and look for a circle.', 'O(n · (n + e))'], time: 'O(n + e)', space: 'O(n + e)',
  traps: ['Be careful with direction. [a, b] means an arrow from b to a.', 'The final check is "did I finish n courses?", not "is the queue empty?".'],
  next: 'Return the order itself (LeetCode 210). It is the order in which nodes leave the queue.',
  js: `function canFinish(n, pairs) {
  const need = Array(n).fill(0); @@init
  const after = Array.from({ length: n }, () => []);
  for (const [a, b] of pairs) { after[b].push(a); need[a]++; }
  const queue = [];
  for (let i = 0; i < n; i++) if (need[i] === 0) queue.push(i); @@start
  let done = 0;
  while (queue.length) {
    const c = queue.shift(); done++; @@take
    for (const nx of after[c])
      if (--need[nx] === 0) queue.push(nx); @@free
  }
  return done === n; @@done
}`,
  py: `def canFinish(n, pairs):
    need = [0] * n @@init
    after = [[] for _ in range(n)]
    for a, b in pairs:
        after[b].append(a)
        need[a] += 1
    queue = deque(i for i in range(n) if need[i] == 0) @@start
    done = 0
    while queue:
        c = queue.popleft(); done += 1 @@take
        for nx in after[c]:
            need[nx] -= 1 @@free
            if need[nx] == 0: queue.append(nx)
    return done == n @@done`,
  java: `public boolean canFinish(int n, int[][] pairs) {
    int[] need = new int[n]; @@init
    List<List<Integer>> after = new ArrayList<>();
    for (int i = 0; i < n; i++) after.add(new ArrayList<>());
    for (int[] p : pairs) { after.get(p[1]).add(p[0]); need[p[0]]++; }
    Queue<Integer> queue = new LinkedList<>();
    for (int i = 0; i < n; i++) if (need[i] == 0) queue.add(i); @@start
    int done = 0;
    while (!queue.isEmpty()) {
        int c = queue.poll(); done++; @@take
        for (int nx : after.get(c))
            if (--need[nx] == 0) queue.add(nx); @@free
    }
    return done == n; @@done
}`,
  run(n, pairs) {
    const f = rec(), need = Array(n).fill(0), after = Array.from({ length: n }, () => []), m = {}, es = pairs.map(([a, b]) => [b, a]), used = {};
    pairs.forEach(([a, b]) => { after[b].push(a); need[a]++; });
    const q = []; let done = 0;
    const P = (x = {}) => [G('courses (arrow = must come before)', n, es, { mark: { ...m, ...Object.fromEntries(q.map((i) => [i, 'b'])), ...x }, note: { ...need }, dim: { ...used } }), S('queue (ready to take)', q, { dir: 'q' }), V({ finished: done, 'out of': n })];
    f('init', 'The small number shows how many courses must come before this one.', ...P());
    need.forEach((k, i) => { if (!k) q.push(i); });
    f('start', q.length ? `Course${q.length > 1 ? 's' : ''} ${q.join(', ')} need${q.length > 1 ? '' : 's'} nothing first. Put in the queue.` : 'Every course waits for another one. Nothing can start.', ...P());
    while (q.length) {
      const c = q.shift(); done++; m[c] = 'ok';
      f('take', `Finish course ${c}.`, ...P({ [c]: 'cur' }));
      for (const nx of after[c]) {
        need[nx]--; es.forEach((e, i) => { if (e[0] === c && e[1] === nx) used[i] = true; });
        if (!need[nx]) q.push(nx);
        f('free', `Course ${nx} waited for ${c}. Now it waits for ${need[nx]} more. ${need[nx] ? '' : 'It is ready!'}`, ...P({ [c]: 'cur' }));
      }
    }
    const left = need.map((k, i) => i).filter((i) => !m[i]);
    f('done', done === n ? `All ${n} courses are finished. Return true.` : `Stuck. Courses ${left.join(', ')} wait in a circle or behind one. Return false.`, ...P(Object.fromEntries(left.map((i) => [i, 'a']))));
    return [f.frames, done === n];
  } },

{ id: 'best-time-stock', p: 'greedy', lc: 121, lvl: 'Easy', title: 'Best Time to Buy and Sell Stock', fn: 'maxProfit',
  ask: 'Each number is the price on one day. Buy on one day and sell on a later day. Return the biggest profit, or 0 if there is none.',
  args: [{ k: 'prices', t: 'int[]', v: [7, 1, 5, 3, 6, 4], max: 12, lo: 0, hi: 60 }], ret: 'int',
  tests: [[[7, 6, 4, 3, 1]], [[2, 4, 1]]],
  spot: 'One pass, best so far. For each day only one fact from the past matters: the lowest price.',
  idea: 'Pretend you sell today. The best day to have bought is the cheapest day before today. So just remember the cheapest price.',
  brute: ['Try every buy day with every sell day.', 'O(n²)'], time: 'O(n)', space: 'O(1)',
  traps: ['You cannot take the lowest and highest price of the full array. The highest may come before the lowest.'],
  next: 'If you can trade many times (LeetCode 122), add up every rise from one day to the next.',
  js: `function maxProfit(prices) {
  let low = Infinity, best = 0; @@init
  for (const p of prices) {
    if (p < low) low = p; @@low
    else best = Math.max(best, p - low); @@sell
  }
  return best; @@done
}`,
  py: `def maxProfit(prices):
    low, best = float("inf"), 0 @@init
    for p in prices:
        if p < low: @@low
            low = p
        else: @@sell
            best = max(best, p - low)
    return best @@done`,
  java: `public int maxProfit(int[] prices) {
    int low = Integer.MAX_VALUE, best = 0; @@init
    for (int p : prices) {
        if (p < low) low = p; @@low
        else best = Math.max(best, p - low); @@sell
    }
    return best; @@done
}`,
  run(a) {
    const f = rec(); let lo = -1, best = 0, pair = null;
    f('init', 'No price seen yet. Best profit is 0.', A('prices', a, { bars: true }), V({ low: 'none', best }));
    a.forEach((p, i) => {
      if (lo < 0 || p < a[lo]) { lo = i; f('low', `${p} is the cheapest price so far. Remember it as the buy day.`, A('prices', a, { bars: true, ptr: { today: i }, mark: { [i]: 'a' } }), V({ low: p, best })); return; }
      const g = p - a[lo], nb = g > best; if (nb) { best = g; pair = [lo, i]; }
      f('sell', `Sell today at ${p}? Profit ${p} − ${a[lo]} = ${g}. ${nb ? 'New best!' : `Best stays ${best}.`}`, A('prices', a, { bars: true, ptr: { buy: lo, today: i }, mark: { [lo]: 'a', [i]: 'cur' } }), V({ low: a[lo], profit: g, best }));
    });
    f('done', pair ? `Buy at ${a[pair[0]]}, sell at ${a[pair[1]]}. Profit ${best}.` : 'Prices never go up. Do not buy. Profit 0.', A('prices', a, { bars: true, mark: pair ? { [pair[0]]: 'ok', [pair[1]]: 'ok' } : {} }), V({ best }));
    return [f.frames, best];
  } },

{ id: 'max-subarray', p: 'greedy', lc: 53, lvl: 'Medium', title: "Maximum Subarray (Kadane's Algorithm)", fn: 'maxSubArray',
  ask: 'Find the side-by-side part of the array with the biggest sum. Return the sum. Numbers can be negative.',
  args: [{ k: 'nums', t: 'int[]', v: [-2, 1, -3, 4, -1, 2, 1, -5, 4], max: 12 }], ret: 'int',
  tests: [[[-3, -1, -2]], [[5, 4, -1, 7, 8]]],
  spot: 'Biggest sum of a subarray of any length, with negatives. This is Kadane.',
  idea: 'You carry a bag with a running sum. If the bag is negative, it only pulls the next number down. Drop it and start fresh.',
  brute: ['Try every start and end.', 'O(n²)'], time: 'O(n)', space: 'O(1)',
  traps: ['Start best with the first number, not with 0. If all numbers are negative, the answer is negative.'],
  next: 'Do you see that this is also DP? cur is "the best sum that ends exactly here".',
  js: `function maxSubArray(nums) {
  let cur = nums[0], best = nums[0]; @@init
  for (let i = 1; i < nums.length; i++) {
    cur = Math.max(nums[i], cur + nums[i]); @@fresh,join
    best = Math.max(best, cur); @@best
  }
  return best; @@done
}`,
  py: `def maxSubArray(nums):
    cur = best = nums[0] @@init
    for x in nums[1:]:
        cur = max(x, cur + x) @@fresh,join
        best = max(best, cur) @@best
    return best @@done`,
  java: `public int maxSubArray(int[] nums) {
    int cur = nums[0], best = nums[0]; @@init
    for (int i = 1; i < nums.length; i++) {
        cur = Math.max(nums[i], cur + nums[i]); @@fresh,join
        best = Math.max(best, cur); @@best
    }
    return best; @@done
}`,
  run(a) {
    const f = rec(); let cur = a[0], best = a[0], s = 0, b = [0, 0];
    f('init', `Start with ${a[0]}. It is the current sum and the best sum.`, A('nums', a, { win: [0, 0], mark: { 0: 'cur' } }), V({ cur, best }));
    for (let i = 1; i < a.length; i++) {
      const old = cur;
      const p = () => A('nums', a, { ptr: { i }, win: [s, i], mark: { ...rng(0, s - 1, 'dead'), [i]: 'cur' } });
      if (old < 0) { cur = a[i]; s = i; f('fresh', `The bag has ${old}. That is negative, so it only hurts. Drop it and start fresh with ${a[i]}.`, p(), V({ cur, best })); }
      else { cur = old + a[i]; f('join', `The bag has ${old}. It helps, so keep it: ${old} + (${a[i]}) = ${cur}.`, p(), V({ cur, best })); }
      if (cur > best) { best = cur; b = [s, i]; f('best', `${best} is the new best sum.`, p(), V({ cur, best })); }
    }
    f('done', `The best part has the sum ${best}.`, A('nums', a, { win: b, mark: rng(b[0], b[1], 'ok') }), V({ best }));
    return [f.frames, best];
  } },

{ id: 'jump-game', p: 'greedy', lc: 55, lvl: 'Medium', title: 'Jump Game', fn: 'canJump',
  ask: 'You stand on the first position. Each number is the longest jump you can make from there. Can you reach the last position?',
  args: [{ k: 'nums', t: 'int[]', v: [2, 3, 1, 0, 1, 4], max: 12, lo: 0, hi: 12 }], ret: 'boolean',
  tests: [[[3, 2, 1, 0, 4]], [[0]], [[1, 0, 2]]],
  spot: '"Can you reach the end?" You do not need the path. One number is enough: the farthest place you can reach.',
  idea: 'Colour every position you can reach. Each position you stand on may push the colour further. If you walk to a place with no colour, you are stuck.',
  brute: ['Try every jump from every place with recursion.', 'O(2ⁿ)'], time: 'O(n)', space: 'O(1)',
  traps: ['You do not have to jump the full number. 3 means 1, 2 or 3 steps.', 'Check "i > far" before you use nums[i].'],
  next: 'Find the smallest number of jumps (LeetCode 45). Think of it as BFS levels on the array.',
  js: `function canJump(nums) {
  let far = 0; @@init
  for (let i = 0; i < nums.length; i++) {
    if (i > far) return false; @@stuck
    far = Math.max(far, i + nums[i]); @@reach
  }
  return true; @@done
}`,
  py: `def canJump(nums):
    far = 0 @@init
    for i, x in enumerate(nums):
        if i > far: @@stuck
            return False
        far = max(far, i + x) @@reach
    return True @@done`,
  java: `public boolean canJump(int[] nums) {
    int far = 0; @@init
    for (int i = 0; i < nums.length; i++) {
        if (i > far) return false; @@stuck
        far = Math.max(far, i + nums[i]); @@reach
    }
    return true; @@done
}`,
  run(a) {
    const f = rec(), n = a.length; let far = 0;
    const p = (i, r = 'cur') => A('nums', a, { ptr: { i, far: Math.min(far, n - 1) }, win: [0, Math.min(far, n - 1)], mark: { [i]: r } });
    f('init', 'At the start we can only reach position 0. The band shows what we can reach.', p(0), V({ far }));
    for (let i = 0; i < n; i++) {
      if (i > far) { f('stuck', `Position ${i} is outside the band. We can never stand here. Return false.`, p(i, 'a'), V({ far })); return [f.frames, false]; }
      const o = far; far = Math.max(far, i + a[i]);
      f('reach', far > o ? `From ${i} we can jump up to ${a[i]}, so we reach ${i} + ${a[i]} = ${i + a[i]}. The band grows.` : `From ${i} we reach ${i + a[i]}. That is not further than ${far}.`, p(i), V({ far }));
    }
    f('done', 'We walked to the end without leaving the band. Return true.', A('nums', a, { win: [0, n - 1], mark: { [n - 1]: 'ok' } }), V({ far }));
    return [f.frames, true];
  } },

{ id: 'climbing-stairs', p: 'dp-1d', lc: 70, lvl: 'Easy', title: 'Climbing Stairs', fn: 'climbStairs',
  ask: 'You climb n stairs. Each time you take 1 or 2 steps. In how many different ways can you reach the top?',
  args: [{ k: 'n', t: 'int', v: 6, lo: 1, hi: 12 }], ret: 'int',
  tests: [[1], [2], [10]],
  spot: '"How many ways", and each step depends on the steps before it. Your first DP problem.',
  idea: 'How did you arrive on stair 5? Only from stair 4 (one step) or from stair 3 (two steps). So ways(5) = ways(4) + ways(3).',
  brute: ['Recursion that tries 1 and 2 at each stair.', 'O(2ⁿ)'], time: 'O(n)', space: 'O(n), can be O(1)',
  traps: ['dp[0] is 1. There is one way to be at the start: do nothing.', 'Do not add 1. We count ways, not steps.'],
  next: 'You only use the last two values. So replace the table with two variables and get O(1) space.',
  js: `function climbStairs(n) {
  const dp = [1, 1]; @@init
  for (let i = 2; i <= n; i++) {
    dp[i] = dp[i - 1] + dp[i - 2]; @@fill
  }
  return dp[n]; @@done
}`,
  py: `def climbStairs(n):
    dp = [1, 1] @@init
    for i in range(2, n + 1):
        dp.append(dp[i - 1] + dp[i - 2]) @@fill
    return dp[n] @@done`,
  java: `public int climbStairs(int n) {
    int[] dp = new int[n + 1];
    dp[0] = dp[1] = 1; @@init
    for (int i = 2; i <= n; i++) {
        dp[i] = dp[i - 1] + dp[i - 2]; @@fill
    }
    return dp[n]; @@done
}`,
  run(n) {
    const f = rec(), dp = [1, 1], show = () => Array.from({ length: n + 1 }, (_, i) => dp[i] ?? '');
    f('init', 'dp[i] = number of ways to reach stair i. Stair 0: one way (stand still). Stair 1: one way.', A('dp (ways to reach each stair)', show(), { mark: { 0: 'ok', 1: 'ok' } }));
    for (let i = 2; i <= n; i++) {
      f('fill', `Stair ${i}: we can come from stair ${i - 1} or from stair ${i - 2}.`, A('dp (ways to reach each stair)', show(), { ptr: { i }, mark: { [i - 1]: 'a', [i - 2]: 'b', [i]: 'cur' } }));
      dp[i] = dp[i - 1] + dp[i - 2];
      f('fill', `${dp[i - 1]} + ${dp[i - 2]} = ${dp[i]} ways.`, A('dp (ways to reach each stair)', show(), { ptr: { i }, mark: { [i - 1]: 'a', [i - 2]: 'b', [i]: 'ok' } }));
    }
    f('done', `${dp[n]} way${dp[n] > 1 ? 's' : ''} to climb ${n} stair${n > 1 ? 's' : ''}.`, A('dp (ways to reach each stair)', show(), { mark: { [n]: 'ok' } }));
    return [f.frames, dp[n]];
  } },

{ id: 'house-robber', p: 'dp-1d', lc: 198, lvl: 'Medium', title: 'House Robber', fn: 'rob',
  ask: 'Each house in a row has some money. You cannot take from two houses that are next to each other. What is the most money you can take?',
  args: [{ k: 'nums', t: 'int[]', v: [2, 7, 9, 3, 1, 8], max: 10, lo: 0 }], ret: 'int',
  tests: [[[5]], [[2, 1, 1, 2]], [[0, 0]]],
  spot: 'Maximum total, and one choice blocks the next choice. Take or skip, with memory.',
  idea: 'At each house you have two choices. Skip it and keep the best so far. Or take it, and add the best from two houses ago.',
  brute: ['Try every allowed set of houses.', 'O(2ⁿ)'], time: 'O(n)', space: 'O(n), can be O(1)',
  traps: ['"Take every second house" is wrong. In 2, 1, 1, 2 the answer is 4: the first and the last.', 'Handle a row with only one house.'],
  next: 'If the houses are in a circle (LeetCode 213), solve twice: once without the first house, once without the last.',
  js: `function rob(nums) {
  const dp = [nums[0]]; @@init
  for (let i = 1; i < nums.length; i++) {
    const take = nums[i] + (dp[i - 2] ?? 0); @@choose
    const skip = dp[i - 1];
    dp[i] = Math.max(take, skip); @@fill
  }
  return dp[nums.length - 1]; @@done
}`,
  py: `def rob(nums):
    dp = [nums[0]] @@init
    for i in range(1, len(nums)):
        take = nums[i] + (dp[i - 2] if i > 1 else 0) @@choose
        skip = dp[i - 1]
        dp.append(max(take, skip)) @@fill
    return dp[-1] @@done`,
  java: `public int rob(int[] nums) {
    int[] dp = new int[nums.length];
    dp[0] = nums[0]; @@init
    for (int i = 1; i < nums.length; i++) {
        int take = nums[i] + (i > 1 ? dp[i - 2] : 0); @@choose
        int skip = dp[i - 1];
        dp[i] = Math.max(take, skip); @@fill
    }
    return dp[nums.length - 1]; @@done
}`,
  run(a) {
    const f = rec(), dp = [a[0]], n = a.length, sh = () => a.map((_, i) => dp[i] ?? '');
    f('init', `dp[i] = the most money from the first houses up to house i. With one house, take it: ${a[0]}.`, A('money in each house', a, { mark: { 0: 'cur' } }), A('dp', sh(), { mark: { 0: 'ok' } }));
    for (let i = 1; i < n; i++) {
      const b = dp[i - 2] ?? 0, take = a[i] + b, skip = dp[i - 1];
      f('choose', `House ${i}. Take it: ${a[i]} + ${b} = ${take}. Skip it: stay with ${skip}.`, A('money in each house', a, { ptr: { i }, mark: { [i]: 'cur', [i - 1]: 'dead' } }), A('dp', sh(), { mark: { [i - 1]: 'b', [i - 2]: 'a', [i]: 'cur' } }), V({ take, skip }));
      dp[i] = Math.max(take, skip);
      f('fill', take > skip ? `Taking is better. dp[${i}] = ${take}.` : `Skipping is just as good or better. dp[${i}] = ${skip}.`, A('money in each house', a, { ptr: { i }, mark: { [i]: take > skip ? 'ok' : 'dead' } }), A('dp', sh(), { mark: { [i]: 'ok' } }), V({ take, skip }));
    }
    const m = {}; for (let i = n - 1; i >= 0;) { if (i === 0 || dp[i] !== dp[i - 1]) { m[i] = 'ok'; i -= 2; } else i--; }
    f('done', `The most money is ${dp[n - 1]}. The green houses give this total.`, A('money in each house', a, { mark: m }), A('dp', sh(), { mark: { [n - 1]: 'ok' } }));
    return [f.frames, dp[n - 1]];
  } },

{ id: 'coin-change', p: 'dp-1d', lc: 322, lvl: 'Medium', title: 'Coin Change', fn: 'coinChange',
  ask: 'You have coins of some values, as many of each as you want. Make the amount with the fewest coins. Return -1 if it is not possible.',
  args: [{ k: 'coins', t: 'int[]', v: [1, 4, 5], max: 4, lo: 1, hi: 20 }, { k: 'amount', t: 'int', v: 8, lo: 0, hi: 14 }], ret: 'int',
  tests: [[[2], 3], [[1], 0], [[1, 2, 5], 11]],
  spot: '"Fewest coins to make a total". Every amount can be built from a smaller amount.',
  idea: 'To make 8, think about the last coin. If it was a 5, you needed the best way to make 3 before it. Try every coin as the last coin.',
  brute: ['Try all combinations with recursion.', 'O(coins^amount)'], time: 'O(coins · amount)', space: 'O(amount)',
  traps: ['Always taking the biggest coin is wrong. For 8 with 1, 4, 5: greedy gives 5+1+1+1, but 4+4 is better.', 'Fill the table with infinity, and turn infinity into −1 at the end.'],
  next: 'Count the number of ways instead (LeetCode 518). Which loop must be outside then, and why?',
  js: `function coinChange(coins, amount) {
  const dp = Array(amount + 1).fill(Infinity);
  dp[0] = 0; @@init
  for (let a = 1; a <= amount; a++) {
    for (const c of coins) {
      if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1); @@try
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount]; @@done
}`,
  py: `def coinChange(coins, amount):
    dp = [0] + [float("inf")] * amount @@init
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a: @@try
                dp[a] = min(dp[a], dp[a - c] + 1)
    return -1 if dp[amount] == float("inf") else dp[amount] @@done`,
  java: `public int coinChange(int[] coins, int amount) {
    int[] dp = new int[amount + 1];
    Arrays.fill(dp, amount + 1);
    dp[0] = 0; @@init
    for (int a = 1; a <= amount; a++) {
        for (int c : coins) {
            if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1); @@try
        }
    }
    return dp[amount] > amount ? -1 : dp[amount]; @@done
}`,
  run(coins, amount) {
    const f = rec(), dp = Array(amount + 1).fill(Infinity); dp[0] = 0; const last = [];
    const sh = () => dp.map((x) => (x === Infinity ? '∞' : x)), n = 'dp (fewest coins for each amount)';
    f('init', 'dp[a] = fewest coins to make amount a. Amount 0 needs 0 coins. Others are unknown (∞).', A('coins', coins), A(n, sh(), { mark: { 0: 'ok' } }));
    for (let a = 1; a <= amount; a++) coins.forEach((c, k) => {
      if (c > a) return;
      const o = dp[a], t = dp[a - c] + 1, s = (x) => (x === Infinity ? '∞' : x);
      if (t < o) { dp[a] = t; last[a] = c; }
      f('try', t === Infinity ? `Amount ${a}, last coin ${c}: amount ${a - c} is not possible, so this does not work.` : `Amount ${a}, last coin ${c}: dp[${a - c}] + 1 = ${t}. ${t < o ? `Better than ${s(o)}, so write ${t}.` : `Not better than ${o}.`}`, A('coins', coins, { mark: { [k]: 'cur' } }), A(n, sh(), { ptr: { a }, mark: { [a - c]: 'b', [a]: t < o ? 'ok' : 'cur' } }));
    });
    const r = dp[amount] === Infinity ? -1 : dp[amount], used = []; if (r > 0) for (let a = amount; a > 0; a -= last[a]) used.push(last[a]);
    f('done', r < 0 ? `Amount ${amount} is not possible. Return -1.` : r ? `Fewest coins for ${amount}: ${r} (${used.join(' + ')}).` : 'Amount 0 needs no coins.', A('coins', coins), A(n, sh(), { mark: { [amount]: r < 0 ? 'a' : 'ok' } }));
    return [f.frames, r];
  } },

{ id: 'unique-paths', p: 'dp-2d', lc: 62, lvl: 'Medium', title: 'Unique Paths', fn: 'uniquePaths',
  ask: 'A robot stands in the top left of a grid with m rows and n columns. It can only move right or down. How many different paths lead to the bottom right?',
  args: [{ k: 'm', t: 'int', v: 3, lo: 1, hi: 6 }, { k: 'n', t: 'int', v: 5, lo: 1, hi: 7 }], ret: 'int',
  tests: [[1, 1], [3, 2], [6, 7]],
  spot: '"How many paths" in a grid with only two directions. Each box depends on the one above and the one on the left.',
  idea: 'You can enter a box only from above or from the left. So the paths to a box = paths to the box above + paths to the box on the left.',
  brute: ['Walk every path with recursion.', 'O(2^(m+n))'], time: 'O(m · n)', space: 'O(m · n), can be O(n)',
  traps: ['The first row and the first column are all 1. There is only one straight way to go.'],
  next: 'With walls in the grid (LeetCode 63), a wall box gets 0. With costs (64), use min instead of plus.',
  js: `function uniquePaths(m, n) {
  const dp = Array.from({ length: m }, () => Array(n).fill(1)); @@init
  for (let r = 1; r < m; r++) {
    for (let c = 1; c < n; c++) {
      dp[r][c] = dp[r - 1][c] + dp[r][c - 1]; @@fill
    }
  }
  return dp[m - 1][n - 1]; @@done
}`,
  py: `def uniquePaths(m, n):
    dp = [[1] * n for _ in range(m)] @@init
    for r in range(1, m):
        for c in range(1, n):
            dp[r][c] = dp[r - 1][c] + dp[r][c - 1] @@fill
    return dp[m - 1][n - 1] @@done`,
  java: `public int uniquePaths(int m, int n) {
    int[][] dp = new int[m][n];
    for (int[] row : dp) Arrays.fill(row, 1); @@init
    for (int r = 1; r < m; r++) {
        for (int c = 1; c < n; c++) {
            dp[r][c] = dp[r - 1][c] + dp[r][c - 1]; @@fill
        }
    }
    return dp[m - 1][n - 1]; @@done
}`,
  run(m, n) {
    const f = rec(), d = Array.from({ length: m }, (_, r) => Array.from({ length: n }, (_, c) => (r && c ? '' : 1))), e = {};
    for (let r = 0; r < m; r++) e[key(r, 0)] = 'seen'; for (let c = 0; c < n; c++) e[key(0, c)] = 'seen';
    f('init', 'The first row and first column are 1. You can reach them only by going straight.', B('dp (paths to each box)', d, { mark: e }));
    for (let r = 1; r < m; r++) for (let c = 1; c < n; c++) {
      d[r][c] = d[r - 1][c] + d[r][c - 1];
      f('fill', `From above ${d[r - 1][c]}, from the left ${d[r][c - 1]}. Together ${d[r][c]}.`, B('dp (paths to each box)', d, { mark: { [key(r - 1, c)]: 'a', [key(r, c - 1)]: 'b', [key(r, c)]: 'cur' } }));
    }
    f('done', `${d[m - 1][n - 1]} path${d[m - 1][n - 1] > 1 ? 's' : ''} to the last box.`, B('dp (paths to each box)', d, { mark: { [key(m - 1, n - 1)]: 'ok' } }));
    return [f.frames, d[m - 1][n - 1]];
  } },

{ id: 'lcs', p: 'dp-2d', lc: 1143, lvl: 'Medium', title: 'Longest Common Subsequence', fn: 'longestCommonSubsequence',
  ask: 'Given two strings, find the length of the longest set of letters that appears in both in the same order. The letters do not have to be side by side.',
  args: [{ k: 'a', t: 'String', v: 'abcde', max: 7 }, { k: 'b', t: 'String', v: 'ace', max: 7 }], ret: 'int',
  check: (a, b) => (!a || !b) && 'Type at least one letter in each string.',
  tests: [['abc', 'def'], ['bsbin', 'jmjkbkj'], ['abc', 'abc']],
  spot: 'Two strings compared letter by letter. Two positions change, so use a 2D table.',
  idea: 'Compare the last letters. Same? Both use it: 1 + the answer without both letters. Different? Drop one letter from either side and take the better answer.',
  brute: ['Make every subsequence of one string and look for it in the other.', 'O(2ⁿ · m)'], time: 'O(n · m)', space: 'O(n · m)',
  traps: ['The table has one extra row and column for the empty string. So letter i is a[i − 1].', 'On a match, use the diagonal box, not the left or above one.'],
  next: 'Edit Distance (72) uses the same table with three choices. git diff is based on this idea.',
  js: `function longestCommonSubsequence(a, b) {
  const dp = Array.from({ length: a.length + 1 }, @@init
    () => Array(b.length + 1).fill(0));
  for (let r = 1; r <= a.length; r++) {
    for (let c = 1; c <= b.length; c++) {
      if (a[r - 1] === b[c - 1]) dp[r][c] = 1 + dp[r - 1][c - 1]; @@match
      else dp[r][c] = Math.max(dp[r - 1][c], dp[r][c - 1]); @@miss
    }
  }
  return dp[a.length][b.length]; @@done
}`,
  py: `def longestCommonSubsequence(a, b):
    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)] @@init
    for r in range(1, len(a) + 1):
        for c in range(1, len(b) + 1):
            if a[r - 1] == b[c - 1]: @@match
                dp[r][c] = 1 + dp[r - 1][c - 1]
            else: @@miss
                dp[r][c] = max(dp[r - 1][c], dp[r][c - 1])
    return dp[len(a)][len(b)] @@done`,
  java: `public int longestCommonSubsequence(String a, String b) {
    int[][] dp = new int[a.length() + 1][b.length() + 1]; @@init
    for (int r = 1; r <= a.length(); r++) {
        for (int c = 1; c <= b.length(); c++) {
            if (a.charAt(r - 1) == b.charAt(c - 1)) dp[r][c] = 1 + dp[r - 1][c - 1]; @@match
            else dp[r][c] = Math.max(dp[r - 1][c], dp[r][c - 1]); @@miss
        }
    }
    return dp[a.length()][b.length()]; @@done
}`,
  run(a, b) {
    const f = rec(), d = Array.from({ length: a.length + 1 }, (_, r) => Array.from({ length: b.length + 1 }, (_, c) => (r && c ? '' : 0)));
    const P = (mark) => B('dp (row = letters of a, column = letters of b)', d, { mark, rowHead: ['∅', ...a], colHead: ['∅', ...b] }), n = a.length, m = b.length;
    f('init', 'The first row and column are 0. An empty string has nothing in common with anything.', P({}));
    for (let r = 1; r <= n; r++) for (let c = 1; c <= m; c++) {
      if (a[r - 1] === b[c - 1]) { d[r][c] = 1 + d[r - 1][c - 1]; f('match', `"${a[r - 1]}" = "${b[c - 1]}". A match! Diagonal ${d[r - 1][c - 1]} + 1 = ${d[r][c]}.`, P({ [key(r - 1, c - 1)]: 'b', [key(r, c)]: 'ok' })); }
      else { d[r][c] = Math.max(d[r - 1][c], d[r][c - 1]); f('miss', `"${a[r - 1]}" and "${b[c - 1]}" are different. Take the bigger of above (${d[r - 1][c]}) and left (${d[r][c - 1]}): ${d[r][c]}.`, P({ [key(r - 1, c)]: 'a', [key(r, c - 1)]: 'b', [key(r, c)]: 'cur' })); }
    }
    const mk = {}; let w = '', r = n, c = m;
    while (r && c) { if (a[r - 1] === b[c - 1]) { mk[key(r, c)] = 'ok'; w = a[r - 1] + w; r--; c--; } else if (d[r - 1][c] >= d[r][c - 1]) r--; else c--; }
    mk[key(n, m)] = 'ok';
    f('done', d[n][m] ? `The answer is ${d[n][m]}. Walk back over the matches to read the letters: "${w}".` : 'No letter in common. The answer is 0.', P(mk));
    return [f.frames, d[n][m]];
  } },
];
