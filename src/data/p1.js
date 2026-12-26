import { rec, A, M, V, rng } from './kit.js';
const sorted = (a) => a.every((x, i) => !i || a[i - 1] <= x);

export default [
{ id: 'two-sum', p: 'hashing', lc: 1, lvl: 'Easy', title: 'Two Sum', fn: 'twoSum',
  ask: 'Given a list of numbers and a target, return the positions of the two numbers that add up to the target. There is exactly one answer.',
  args: [{ k: 'nums', t: 'int[]', v: [2, 11, 7, 15], max: 10 }, { k: 'target', t: 'int', v: 9 }], ret: 'int[]',
  tests: [[[3, 3], 6], [[3, 2, 4], 6]],
  spot: 'It asks for a pair in an unsorted array. For each number you know exactly which partner you need, so look it up in a map.',
  idea: 'If you hold 2 and the target is 9, you do not need "some number". You need exactly 7. So ask the map: did I already see a 7?',
  brute: ['Check every pair with two loops.', 'O(n²)'], time: 'O(n)', space: 'O(n)',
  traps: ['Look in the map before you store the current number. If you store first, a number can pair with itself.', 'Return the positions, not the values.'],
  next: 'What if the array is already sorted? Then two pointers do it with no extra space.',
  js: `function twoSum(nums, target) {
  const seen = new Map(); @@init
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i]; @@need
    if (seen.has(need)) { @@check
      return [seen.get(need), i]; @@found
    }
    seen.set(nums[i], i); @@store
  }
  return []; @@none
}`,
  py: `def twoSum(nums, target):
    seen = {} @@init
    for i, x in enumerate(nums):
        need = target - x @@need
        if need in seen: @@check
            return [seen[need], i] @@found
        seen[x] = i @@store
    return [] @@none`,
  java: `public int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> seen = new HashMap<>(); @@init
    for (int i = 0; i < nums.length; i++) {
        int need = target - nums[i]; @@need
        if (seen.containsKey(need)) { @@check
            return new int[]{seen.get(need), i}; @@found
        }
        seen.put(nums[i], i); @@store
    }
    return new int[0]; @@none
}`,
  run(nums, target) {
    const f = rec(), seen = new Map();
    f('init', `We need two numbers that add to ${target}. Start with an empty map. It will remember number → position.`, A('nums', nums), M('seen', seen), V({ target }));
    for (let i = 0; i < nums.length; i++) {
      const need = target - nums[i];
      const p = (m, hit) => [A('nums', nums, { ptr: { i }, mark: { ...rng(0, i - 1, 'seen'), [i]: 'cur', ...m } }), M('seen', seen, hit), V({ target, need })];
      f('need', `We are at ${nums[i]}. Its partner must be ${target} − ${nums[i]} = ${need}.`, ...p());
      if (seen.has(need)) {
        const j = seen.get(need);
        f('check', `Is ${need} in the map? Yes! We saw it at position ${j}.`, ...p({}, need));
        f('found', `${need} + ${nums[i]} = ${target}. The answer is positions ${j} and ${i}. We walked the array only once.`, ...p({ [j]: 'ok', [i]: 'ok' }, need));
        return [f.frames, [j, i]];
      }
      f('check', `Is ${need} in the map? No, we have not seen it yet.`, ...p());
      seen.set(nums[i], i);
      f('store', `Store ${nums[i]} with its position ${i}. A later number may need it.`, ...p({}, nums[i]));
    }
    f('none', 'We reached the end. No pair adds up to the target.', A('nums', nums, { mark: rng(0, nums.length - 1, 'dead') }), M('seen', seen), V({ target }));
    return [f.frames, []];
  } },

{ id: 'group-anagrams', p: 'hashing', lc: 49, lvl: 'Medium', title: 'Group Anagrams', fn: 'groupAnagrams', anyOrder: true,
  ask: 'Given a list of words, put the words that use the same letters into the same group. Example: "eat" and "tea" go together.',
  args: [{ k: 'words', t: 'String[]', v: ['eat', 'tea', 'tan', 'ate', 'nat', 'bat'], max: 8 }], ret: 'List<List<String>>',
  tests: [[['a']], [['ab', 'ba', 'abc']]],
  spot: '"Group things that are the same" means: find a key that is equal for all members of a group, then use a map.',
  idea: 'Anagrams look different, but if you sort their letters they become the same word. That sorted word is the name of the group.',
  brute: ['Compare every word with every other word.', 'O(n² · k)'], time: 'O(n · k log k)', space: 'O(n · k)',
  traps: ['In JavaScript and Java, an array cannot be a map key by its content. Turn it into a string.'],
  next: 'Can you avoid sorting? Count the 26 letters and use the counts as the key. That makes it O(n · k).',
  js: `function groupAnagrams(words) {
  const groups = new Map(); @@init
  for (const w of words) {
    const key = [...w].sort().join(""); @@key
    if (!groups.has(key)) groups.set(key, []); @@make
    groups.get(key).push(w); @@add
  }
  return [...groups.values()]; @@done
}`,
  py: `def groupAnagrams(words):
    groups = {} @@init
    for w in words:
        key = "".join(sorted(w)) @@key
        if key not in groups: @@make
            groups[key] = []
        groups[key].append(w) @@add
    return list(groups.values()) @@done`,
  java: `public List<List<String>> groupAnagrams(String[] words) {
    Map<String, List<String>> groups = new HashMap<>(); @@init
    for (String w : words) {
        char[] letters = w.toCharArray();
        Arrays.sort(letters);
        String key = new String(letters); @@key
        groups.putIfAbsent(key, new ArrayList<>()); @@make
        groups.get(key).add(w); @@add
    }
    return new ArrayList<>(groups.values()); @@done
}`,
  run(words) {
    const f = rec(), g = new Map();
    const show = () => [...g].map(([k, v]) => [k, v.join(', ') || 'empty']);
    f('init', 'Make an empty map. Each key will be a group name, each value a list of words.', A('words', words), M('groups', []));
    words.forEach((w, i) => {
      const key = [...w].sort().join('');
      const arr = () => A('words', words, { ptr: { w: i }, mark: { ...rng(0, i - 1, 'seen'), [i]: 'cur' } });
      f('key', `Take "${w}". Sort its letters: "${key}". This is the group name.`, arr(), V({ word: w, key }), M('groups', show()));
      if (!g.has(key)) { g.set(key, []); f('make', `No group called "${key}" yet. Make a new empty one.`, arr(), V({ word: w, key }), M('groups', show(), key)); }
      g.get(key).push(w);
      f('add', `Put "${w}" into group "${key}".`, arr(), V({ word: w, key }), M('groups', show(), key));
    });
    f('done', `All words are placed. There are ${g.size} groups.`, A('words', words, { mark: rng(0, words.length - 1, 'ok') }), M('groups', show()));
    return [f.frames, [...g.values()]];
  } },

{ id: 'longest-consecutive', p: 'hashing', lc: 128, lvl: 'Medium', title: 'Longest Consecutive Sequence', fn: 'longestConsecutive',
  ask: 'Given an unsorted array, find the length of the longest run of numbers like 1, 2, 3, 4. The numbers can be anywhere in the array. It must run in O(n).',
  args: [{ k: 'nums', t: 'int[]', v: [100, 4, 200, 1, 3, 2], max: 10 }], ret: 'int',
  tests: [[[]], [[1, 2, 0, 1]], [[9, 1, 8, 2, 7]]],
  spot: 'Unsorted, and O(n) is required, so sorting is not allowed. You keep asking "is x + 1 here?". That is a set question.',
  idea: 'Only start counting from a number that is the beginning of a run. How do you know? The number just before it is missing.',
  brute: ['Sort first, then count runs.', 'O(n log n)'], time: 'O(n)', space: 'O(n)',
  traps: ['Without the "is it a start?" check, the code becomes O(n²) for input like 1, 2, 3, …, n.', 'Loop over the set, not the array, so duplicates do not repeat work.'],
  next: 'There is a loop inside a loop. Why is it still O(n)? Because the inner loop visits each number only once in total.',
  js: `function longestConsecutive(nums) {
  const set = new Set(nums); @@init
  let best = 0;
  for (const x of set) {
    if (set.has(x - 1)) continue; @@skip
    let end = x; @@start
    while (set.has(end + 1)) end++; @@grow
    best = Math.max(best, end - x + 1); @@best
  }
  return best; @@done
}`,
  py: `def longestConsecutive(nums):
    s = set(nums) @@init
    best = 0
    for x in s:
        if x - 1 in s: @@skip
            continue
        end = x @@start
        while end + 1 in s: @@grow
            end += 1
        best = max(best, end - x + 1) @@best
    return best @@done`,
  java: `public int longestConsecutive(int[] nums) {
    Set<Integer> set = new HashSet<>(); @@init
    for (int x : nums) set.add(x);
    int best = 0;
    for (int x : set) {
        if (set.contains(x - 1)) continue; @@skip
        int end = x; @@start
        while (set.contains(end + 1)) end++; @@grow
        best = Math.max(best, end - x + 1); @@best
    }
    return best; @@done
}`,
  run(nums) {
    const f = rec(), set = new Set(nums), u = [...set]; let best = 0;
    f('init', 'Put all numbers in a set. Now "is this number here?" takes one step.', A('set', u, { noIdx: true }), V({ best }));
    u.forEach((x, i) => {
      if (set.has(x - 1)) {
        f('skip', `Look at ${x}. ${x - 1} is also here, so ${x} is not the start of a run. Skip it.`, A('set', u, { noIdx: true, ptr: { x: i }, mark: { [i]: 'cur', [u.indexOf(x - 1)]: 'a' } }), V({ x, best }));
        return;
      }
      let end = x; const m = { [i]: 'cur' };
      f('start', `Look at ${x}. ${x - 1} is missing, so a run starts here.`, A('set', u, { noIdx: true, ptr: { x: i }, mark: m }), V({ x, end, best }));
      while (set.has(end + 1)) {
        end++; m[u.indexOf(end)] = 'b';
        f('grow', `Is ${end} here? Yes. The run grows to ${end}.`, A('set', u, { noIdx: true, ptr: { x: i, end: u.indexOf(end) }, mark: m }), V({ x, end, length: end - x + 1, best }));
      }
      best = Math.max(best, end - x + 1);
      f('best', `${end + 1} is missing, so the run stops. Its length is ${end - x + 1}. Best so far is ${best}.`, A('set', u, { noIdx: true, ptr: { x: i }, mark: m }), V({ x, end, length: end - x + 1, best }));
    });
    f('done', `The longest run has ${best} numbers.`, A('set', u, { noIdx: true }), V({ best }));
    return [f.frames, best];
  } },

{ id: 'pair-sum-sorted', p: 'two-pointers', lc: 167, lvl: 'Medium', title: 'Two Sum in a Sorted Array', fn: 'twoSum',
  ask: 'The array is sorted. Find two numbers that add up to the target and return their positions, counting from 1. Use no extra space.',
  args: [{ k: 'numbers', t: 'int[]', v: [1, 3, 4, 6, 8, 11], max: 10 }, { k: 'target', t: 'int', v: 10 }], ret: 'int[]',
  check: (a) => !sorted(a) && 'This pattern needs a sorted array. Put the numbers in increasing order.',
  tests: [[[2, 7, 11, 15], 9], [[-1, 0], -1]],
  spot: 'Sorted array + pair + no extra space. Those three together almost always mean two pointers.',
  idea: 'Smallest + biggest. If the sum is too big, the biggest number is too big for everyone, so drop it. If too small, drop the smallest.',
  brute: ['Check every pair.', 'O(n²)'], time: 'O(n)', space: 'O(1)',
  traps: ['This problem counts positions from 1, so add 1 to both.', 'Use L < R, not L ≤ R. One number cannot be used twice.'],
  next: 'Prove that dropping a number is safe. If a[R] is too big even with the smallest number left, no partner can fix it.',
  js: `function twoSum(numbers, target) {
  let L = 0, R = numbers.length - 1; @@init
  while (L < R) {
    const sum = numbers[L] + numbers[R]; @@sum
    if (sum === target) return [L + 1, R + 1]; @@found
    if (sum < target) L++; @@left
    else R--; @@right
  }
  return []; @@none
}`,
  py: `def twoSum(numbers, target):
    L, R = 0, len(numbers) - 1 @@init
    while L < R:
        total = numbers[L] + numbers[R] @@sum
        if total == target: @@found
            return [L + 1, R + 1]
        if total < target: @@left
            L += 1
        else: @@right
            R -= 1
    return [] @@none`,
  java: `public int[] twoSum(int[] numbers, int target) {
    int L = 0, R = numbers.length - 1; @@init
    while (L < R) {
        int sum = numbers[L] + numbers[R]; @@sum
        if (sum == target) return new int[]{L + 1, R + 1}; @@found
        if (sum < target) L++; @@left
        else R--; @@right
    }
    return new int[0]; @@none
}`,
  run(a, target) {
    const f = rec(); let L = 0, R = a.length - 1;
    const p = (m = {}) => A('numbers', a, { ptr: { L, R }, mark: { ...rng(0, L - 1, 'dead'), ...rng(R + 1, a.length - 1, 'dead'), [L]: 'a', [R]: 'b', ...m } });
    f('init', `Put L on the smallest number and R on the biggest. We want a sum of ${target}.`, p(), V({ target }));
    while (L < R) {
      const sum = a[L] + a[R];
      f('sum', `${a[L]} + ${a[R]} = ${sum}. We want ${target}.`, p(), V({ target, sum }));
      if (sum === target) { f('found', `Match! Positions ${L + 1} and ${R + 1}, counting from 1.`, p({ [L]: 'ok', [R]: 'ok' }), V({ target, sum })); return [f.frames, [L + 1, R + 1]]; }
      if (sum < target) { const x = a[L]; L++; f('left', `Too small. ${x} is too small even with the biggest number left, so it is out. Move L right.`, p(), V({ target, sum })); }
      else { const x = a[R]; R--; f('right', `Too big. ${x} is too big even with the smallest number left, so it is out. Move R left.`, p(), V({ target, sum })); }
    }
    f('none', 'L and R met. No pair works.', p(), V({ target }));
    return [f.frames, []];
  } },

{ id: 'container-water', p: 'two-pointers', lc: 11, lvl: 'Medium', title: 'Container With Most Water', fn: 'maxArea',
  ask: 'Each number is the height of a wall. Pick two walls so that the space between them holds the most water. Return that amount.',
  args: [{ k: 'height', t: 'int[]', v: [1, 8, 6, 2, 5, 4, 8, 3, 7], max: 12, lo: 0, hi: 20 }], ret: 'int',
  tests: [[[1, 1]], [[4, 3, 2, 1, 4]]],
  spot: 'You choose two ends, and the answer depends on both ends. Start with the widest choice and move inwards.',
  idea: 'Water only rises to the shorter wall. If you move the taller wall in, width goes down and height cannot go up. So always move the shorter wall.',
  brute: ['Try every pair of walls.', 'O(n²)'], time: 'O(n)', space: 'O(1)',
  traps: ['Use the shorter wall for the height, not the taller one.', 'Do not mix this up with Trapping Rain Water, where every bar holds water on top of it.'],
  next: 'If both walls are equal, which one do you move? Either. Neither can do better with a narrower partner of the same height.',
  js: `function maxArea(height) {
  let L = 0, R = height.length - 1, best = 0; @@init
  while (L < R) {
    const h = Math.min(height[L], height[R]);
    const area = h * (R - L); @@area
    best = Math.max(best, area); @@best
    if (height[L] < height[R]) L++; @@left
    else R--; @@right
  }
  return best; @@done
}`,
  py: `def maxArea(height):
    L, R, best = 0, len(height) - 1, 0 @@init
    while L < R:
        h = min(height[L], height[R])
        area = h * (R - L) @@area
        best = max(best, area) @@best
        if height[L] < height[R]: @@left
            L += 1
        else: @@right
            R -= 1
    return best @@done`,
  java: `public int maxArea(int[] height) {
    int L = 0, R = height.length - 1, best = 0; @@init
    while (L < R) {
        int h = Math.min(height[L], height[R]);
        int area = h * (R - L); @@area
        best = Math.max(best, area); @@best
        if (height[L] < height[R]) L++; @@left
        else R--; @@right
    }
    return best; @@done
}`,
  run(a) {
    const f = rec(); let L = 0, R = a.length - 1, best = 0, bl = 0, br = 0;
    const p = (w = true) => A('height', a, { bars: true, ptr: { L, R }, mark: { ...rng(0, L - 1, 'dead'), ...rng(R + 1, a.length - 1, 'dead'), [L]: 'a', [R]: 'b' }, water: w && L < R ? [L, R, Math.min(a[L], a[R])] : null });
    f('init', 'Start with the widest container: the first wall and the last wall.', p(false), V({ best }));
    while (L < R) {
      const h = Math.min(a[L], a[R]), area = h * (R - L);
      f('area', `Shorter wall is ${h}, width is ${R - L}. Water = ${h} × ${R - L} = ${area}.`, p(), V({ height: h, width: R - L, area, best }));
      if (area > best) { best = area; bl = L; br = R; f('best', `${area} is the most so far. Save it.`, p(), V({ height: h, width: R - L, area, best })); }
      if (a[L] < a[R]) { L++; f('left', `The left wall was shorter. Only a new left wall can raise the water. Move L.`, p(false), V({ best })); }
      else { R--; f('right', `The right wall was not taller. Moving the other wall cannot help. Move R.`, p(false), V({ best })); }
    }
    f('done', `The walls met. The most water is ${best}, between positions ${bl} and ${br}.`, A('height', a, { bars: true, mark: { [bl]: 'ok', [br]: 'ok' }, water: bl < br ? [bl, br, Math.min(a[bl], a[br])] : null }), V({ best }));
    return [f.frames, best];
  } },

{ id: 'three-sum', p: 'two-pointers', lc: 15, lvl: 'Medium', title: '3Sum', fn: 'threeSum', anyOrder: true,
  ask: 'Find all groups of three numbers that add up to 0. Do not return the same group twice.',
  args: [{ k: 'nums', t: 'int[]', v: [-1, 0, 1, 2, -1, -4], max: 9 }], ret: 'List<List<Integer>>',
  tests: [[[0, 0, 0, 0]], [[1, 2, 3]], [[-2, 0, 0, 2, 2]]],
  spot: 'Three numbers with a sum. Fix one number, and the rest is the "pair in a sorted array" problem.',
  idea: 'Sort. Hold one number still. Now you need two more that add up to its opposite. You already know how to do that with L and R.',
  brute: ['Three loops, then remove duplicates.', 'O(n³)'], time: 'O(n²)', space: 'O(1) extra',
  traps: ['Skip equal numbers for the fixed number and also for L. This is where most people lose the interview.', 'If the fixed number is above 0, stop. Everything after it is positive.'],
  next: 'How would you solve 4Sum? Fix two numbers, then use two pointers.',
  js: `function threeSum(nums) {
  nums.sort((a, b) => a - b); @@sort
  const out = [];
  for (let i = 0; i < nums.length - 2; i++) {
    if (nums[i] > 0) break; @@stop
    if (i > 0 && nums[i] === nums[i - 1]) continue; @@dup
    let L = i + 1, R = nums.length - 1; @@fix
    while (L < R) {
      const sum = nums[i] + nums[L] + nums[R]; @@sum
      if (sum < 0) L++; @@left
      else if (sum > 0) R--; @@right
      else {
        out.push([nums[i], nums[L], nums[R]]); @@found
        L++; R--;
        while (L < R && nums[L] === nums[L - 1]) L++; @@skip
      }
    }
  }
  return out; @@done
}`,
  py: `def threeSum(nums):
    nums.sort() @@sort
    out = []
    for i in range(len(nums) - 2):
        if nums[i] > 0: @@stop
            break
        if i > 0 and nums[i] == nums[i - 1]: @@dup
            continue
        L, R = i + 1, len(nums) - 1 @@fix
        while L < R:
            total = nums[i] + nums[L] + nums[R] @@sum
            if total < 0: @@left
                L += 1
            elif total > 0: @@right
                R -= 1
            else:
                out.append([nums[i], nums[L], nums[R]]) @@found
                L += 1
                R -= 1
                while L < R and nums[L] == nums[L - 1]: @@skip
                    L += 1
    return out @@done`,
  java: `public List<List<Integer>> threeSum(int[] nums) {
    Arrays.sort(nums); @@sort
    List<List<Integer>> out = new ArrayList<>();
    for (int i = 0; i < nums.length - 2; i++) {
        if (nums[i] > 0) break; @@stop
        if (i > 0 && nums[i] == nums[i - 1]) continue; @@dup
        int L = i + 1, R = nums.length - 1; @@fix
        while (L < R) {
            int sum = nums[i] + nums[L] + nums[R]; @@sum
            if (sum < 0) L++; @@left
            else if (sum > 0) R--; @@right
            else {
                out.add(Arrays.asList(nums[i], nums[L], nums[R])); @@found
                L++; R--;
                while (L < R && nums[L] == nums[L - 1]) L++; @@skip
            }
        }
    }
    return out; @@done
}`,
  run(input) {
    const f = rec(), a = [...input].sort((x, y) => x - y), n = a.length, out = [];
    const O = () => M('answers', out.map((t, i) => [i + 1, t.join(', ')]), out.length);
    f('sort', 'Sort the numbers first. Now we can use L and R, and equal numbers sit side by side.', A('nums (sorted)', a), O());
    for (let i = 0; i < n - 2; i++) {
      if (a[i] > 0) { f('stop', `${a[i]} is above 0, and all numbers after it are bigger. They can never add to 0. Stop.`, A('nums (sorted)', a, { ptr: { i }, mark: { [i]: 'cur' } }), O()); break; }
      if (i > 0 && a[i] === a[i - 1]) { f('dup', `${a[i]} is the same as the last fixed number. It would give the same answers. Skip.`, A('nums (sorted)', a, { ptr: { i }, mark: { ...rng(0, i - 1, 'dead'), [i]: 'cur' } }), O()); continue; }
      let L = i + 1, R = n - 1;
      const p = (m = {}) => A('nums (sorted)', a, { ptr: { i, L, R }, mark: { ...rng(0, i - 1, 'dead'), ...rng(i + 1, L - 1, 'dead'), ...rng(R + 1, n - 1, 'dead'), [L]: 'a', [R]: 'b', [i]: 'cur', ...m } });
      f('fix', `Hold ${a[i]}. Now find two numbers after it that add to ${-a[i]}.`, p(), V({ need: -a[i] }), O());
      while (L < R) {
        const s = a[i] + a[L] + a[R];
        f('sum', `${a[i]} + ${a[L]} + ${a[R]} = ${s}.`, p(), V({ sum: s }), O());
        if (s < 0) { L++; f('left', 'Below 0. We need something bigger, so move L right.', p(), V({ sum: s }), O()); }
        else if (s > 0) { R--; f('right', 'Above 0. We need something smaller, so move R left.', p(), V({ sum: s }), O()); }
        else {
          out.push([a[i], a[L], a[R]]);
          f('found', `Exactly 0. Save ${a[i]}, ${a[L]}, ${a[R]}. Then move both pointers.`, p({ [i]: 'ok', [L]: 'ok', [R]: 'ok' }), V({ sum: s }), O());
          L++; R--;
          while (L < R && a[L] === a[L - 1]) { L++; f('skip', 'The next number is the same as the one we used. Skip it, so we do not repeat an answer.', p(), O()); }
        }
      }
    }
    f('done', `Finished. ${out.length} group${out.length === 1 ? '' : 's'} found.`, A('nums (sorted)', a), O());
    return [f.frames, out];
  } },

{ id: 'max-sum-k', p: 'sliding-window', lc: 643, lvl: 'Easy', title: 'Biggest Sum of K Side-by-Side Numbers', fn: 'maxSum',
  ask: 'Find the biggest sum of exactly k numbers that sit next to each other. (LeetCode 643 asks for the average, which is this sum divided by k.)',
  args: [{ k: 'nums', t: 'int[]', v: [2, 1, 5, 1, 3, 2, 7], max: 12 }, { k: 'k', t: 'int', v: 3, lo: 1, hi: 12 }], ret: 'int',
  check: (a, k) => k > a.length && 'k cannot be bigger than the array.',
  tests: [[[-1, -5, -2], 1], [[1, 12, -5, -6, 50, 3], 4]],
  spot: '"Side by side" and "size k" together: a window of fixed size.',
  idea: 'When the window moves one step, only two numbers change: one leaves, one enters. Do not add up everything again.',
  brute: ['Add up k numbers for every start.', 'O(n · k)'], time: 'O(n)', space: 'O(1)',
  traps: ['Do not start best at 0. All numbers may be negative. Start with the first window.'],
  next: 'What if you need the biggest number in each window, not the sum? That needs a deque (LeetCode 239).',
  js: `function maxSum(nums, k) {
  let sum = 0;
  for (let i = 0; i < k; i++) sum += nums[i]; @@first
  let best = sum; @@save
  for (let R = k; R < nums.length; R++) {
    sum += nums[R] - nums[R - k]; @@slide
    best = Math.max(best, sum); @@best
  }
  return best; @@done
}`,
  py: `def maxSum(nums, k):
    total = sum(nums[:k]) @@first
    best = total @@save
    for R in range(k, len(nums)):
        total += nums[R] - nums[R - k] @@slide
        best = max(best, total) @@best
    return best @@done`,
  java: `public int maxSum(int[] nums, int k) {
    int sum = 0;
    for (int i = 0; i < k; i++) sum += nums[i]; @@first
    int best = sum; @@save
    for (int R = k; R < nums.length; R++) {
        sum += nums[R] - nums[R - k]; @@slide
        best = Math.max(best, sum); @@best
    }
    return best; @@done
}`,
  run(a, k) {
    const f = rec(); let sum = 0, bl = 0;
    for (let i = 0; i < k; i++) { sum += a[i]; f('first', `Build the first window. Add ${a[i]}. Sum is ${sum}.`, A('nums', a, { win: [0, i], mark: { [i]: 'cur' } }), V({ k, sum })); }
    let best = sum;
    f('save', `The first window is ready. Best is ${best}.`, A('nums', a, { win: [0, k - 1] }), V({ k, sum, best }));
    for (let R = k; R < a.length; R++) {
      sum += a[R] - a[R - k];
      f('slide', `Slide. ${a[R - k]} leaves on the left, ${a[R]} enters on the right. Sum is now ${sum}.`, A('nums', a, { win: [R - k + 1, R], mark: { [R - k]: 'dead', [R]: 'cur' } }), V({ k, sum, best }));
      const better = sum > best; if (better) { best = sum; bl = R - k + 1; }
      f('best', better ? `${sum} is a new best.` : `${sum} does not beat ${best}. Keep ${best}.`, A('nums', a, { win: [R - k + 1, R] }), V({ k, sum, best }));
    }
    f('done', `The biggest sum is ${best}.`, A('nums', a, { win: [bl, bl + k - 1], mark: rng(bl, bl + k - 1, 'ok') }), V({ best }));
    return [f.frames, best];
  } },

{ id: 'longest-unique-substring', p: 'sliding-window', lc: 3, lvl: 'Medium', title: 'Longest Substring Without Repeating Letters', fn: 'lengthOfLongestSubstring',
  ask: 'Given a string, find the length of the longest part that has no repeated letter.',
  args: [{ k: 's', t: 'String', v: 'abcabcbb', max: 14 }], ret: 'int',
  tests: [['bbbbb'], ['pwwkew'], ['abba'], ['']],
  spot: '"Longest substring" with a rule (no repeats). Grow on the right, shrink on the left when the rule breaks.',
  idea: 'Keep a window with no repeats. If the new letter is already inside, push out letters from the left until it is gone.',
  brute: ['Check every substring.', 'O(n³)'], time: 'O(n)', space: 'O(letters)',
  traps: ['Use while, not if, for shrinking. You may need to remove more than one letter.', 'A substring is side by side. "pwke" is not a substring of "pwwkew".'],
  next: 'Can L jump instead of walking? Yes. Store the last position of each letter and jump past it.',
  js: `function lengthOfLongestSubstring(s) {
  const inside = new Set(); @@init
  let L = 0, best = 0;
  for (let R = 0; R < s.length; R++) {
    while (inside.has(s[R])) { @@bad
      inside.delete(s[L]); @@shrink
      L++;
    }
    inside.add(s[R]); @@add
    best = Math.max(best, R - L + 1); @@best
  }
  return best; @@done
}`,
  py: `def lengthOfLongestSubstring(s):
    inside = set() @@init
    L = best = 0
    for R in range(len(s)):
        while s[R] in inside: @@bad
            inside.remove(s[L]) @@shrink
            L += 1
        inside.add(s[R]) @@add
        best = max(best, R - L + 1) @@best
    return best @@done`,
  java: `public int lengthOfLongestSubstring(String s) {
    Set<Character> inside = new HashSet<>(); @@init
    int L = 0, best = 0;
    for (int R = 0; R < s.length(); R++) {
        while (inside.contains(s.charAt(R))) { @@bad
            inside.remove(s.charAt(L)); @@shrink
            L++;
        }
        inside.add(s.charAt(R)); @@add
        best = Math.max(best, R - L + 1); @@best
    }
    return best; @@done
}`,
  run(s) {
    const f = rec(), a = [...s], ins = new Set(); let L = 0, best = 0, bl = 0;
    const set = (hit) => M('letters inside the window', [...ins].map((c) => [c, '']), hit);
    f('init', 'Start with an empty window. The set tells us which letters are inside.', A('s', a), set(), V({ best }));
    for (let R = 0; R < a.length; R++) {
      const p = (m = {}) => A('s', a, { ptr: { L, R }, win: L <= R - 1 ? [L, R - 1] : null, mark: { ...rng(0, L - 1, 'dead'), [R]: 'cur', ...m } });
      while (ins.has(a[R])) {
        f('bad', `"${a[R]}" is already inside the window. We cannot add it yet.`, p({ [a.indexOf(a[R], L)]: 'a' }), set(a[R]), V({ best }));
        const c = a[L]; ins.delete(c); L++;
        f('shrink', `Remove "${c}" from the left. Move L.`, p(), set(), V({ best }));
      }
      ins.add(a[R]);
      f('add', `"${a[R]}" is new here. Add it to the window.`, A('s', a, { ptr: { L, R }, win: [L, R], mark: { ...rng(0, L - 1, 'dead'), [R]: 'cur' } }), set(a[R]), V({ best }));
      if (R - L + 1 > best) { best = R - L + 1; bl = L; f('best', `The window has ${best} different letters. New best.`, A('s', a, { ptr: { L, R }, win: [L, R], mark: rng(0, L - 1, 'dead') }), set(), V({ best })); }
    }
    f('done', `The longest part is "${s.slice(bl, bl + best)}", length ${best}.`, A('s', a, { win: best ? [bl, bl + best - 1] : null, mark: rng(bl, bl + best - 1, 'ok') }), V({ best }));
    return [f.frames, best];
  } },

{ id: 'min-subarray-len', p: 'sliding-window', lc: 209, lvl: 'Medium', title: 'Smallest Subarray With Sum at Least Target', fn: 'minSubArrayLen',
  ask: 'All numbers are positive. Find the length of the shortest side-by-side part whose sum is at least target. Return 0 if there is none.',
  args: [{ k: 'target', t: 'int', v: 7, lo: 1 }, { k: 'nums', t: 'int[]', v: [2, 3, 1, 2, 4, 3], max: 12, lo: 1 }], ret: 'int',
  tests: [[4, [1, 4, 4]], [11, [1, 1, 1]]],
  spot: '"Shortest subarray" with "at least". Grow until it is enough, then shrink while it is still enough.',
  idea: 'Fill a bucket until it has enough. Then take things out from the old side as long as it still has enough. The smallest such bucket wins.',
  brute: ['Try every start and end.', 'O(n²)'], time: 'O(n)', space: 'O(1)',
  traps: ['This works only because all numbers are positive. With negatives, use prefix sums.', 'Update the best before you remove the left number.'],
  next: 'Why is it O(n) with a while inside a for? L only moves forward, so it moves at most n times in total.',
  js: `function minSubArrayLen(target, nums) {
  let L = 0, sum = 0, best = Infinity; @@init
  for (let R = 0; R < nums.length; R++) {
    sum += nums[R]; @@add
    while (sum >= target) { @@ok
      best = Math.min(best, R - L + 1); @@best
      sum -= nums[L]; @@shrink
      L++;
    }
  }
  return best === Infinity ? 0 : best; @@done
}`,
  py: `def minSubArrayLen(target, nums):
    L, total, best = 0, 0, float("inf") @@init
    for R in range(len(nums)):
        total += nums[R] @@add
        while total >= target: @@ok
            best = min(best, R - L + 1) @@best
            total -= nums[L] @@shrink
            L += 1
    return 0 if best == float("inf") else best @@done`,
  java: `public int minSubArrayLen(int target, int[] nums) {
    int L = 0, sum = 0, best = Integer.MAX_VALUE; @@init
    for (int R = 0; R < nums.length; R++) {
        sum += nums[R]; @@add
        while (sum >= target) { @@ok
            best = Math.min(best, R - L + 1); @@best
            sum -= nums[L]; @@shrink
            L++;
        }
    }
    return best == Integer.MAX_VALUE ? 0 : best; @@done
}`,
  run(target, a) {
    const f = rec(); let L = 0, sum = 0, best = Infinity, bl = 0;
    const v = () => V({ target, sum, best: best === Infinity ? 'none' : best });
    f('init', `Empty window. We need a sum of at least ${target}.`, A('nums', a), v());
    for (let R = 0; R < a.length; R++) {
      const p = (m = {}) => A('nums', a, { ptr: { L, R }, win: L <= R ? [L, R] : null, mark: { ...rng(0, L - 1, 'dead'), ...m } });
      sum += a[R];
      f('add', `Add ${a[R]}. Sum is ${sum}. ${sum >= target ? 'That is enough!' : 'Not enough yet, keep growing.'}`, p({ [R]: 'cur' }), v());
      while (sum >= target) {
        const len = R - L + 1;
        if (len < best) { best = len; bl = L; f('best', `This window works with ${len} number${len > 1 ? 's' : ''}. New shortest.`, p(), v()); }
        else f('ok', `Works with ${len} numbers, but ${best} is already as short or shorter.`, p(), v());
        const x = a[L]; sum -= x; L++;
        f('shrink', `Can it be shorter? Remove ${x} from the left. Sum is ${sum}.`, p(), v());
      }
    }
    const r = best === Infinity ? 0 : best;
    f('done', r ? `The shortest part has ${r} number${r > 1 ? 's' : ''}.` : 'No part reaches the target. Return 0.', A('nums', a, { win: r ? [bl, bl + r - 1] : null, mark: r ? rng(bl, bl + r - 1, 'ok') : {} }), v());
    return [f.frames, r];
  } },

{ id: 'subarray-sum-k', p: 'prefix-sum', lc: 560, lvl: 'Medium', title: 'Subarray Sum Equals K', fn: 'subarraySum',
  ask: 'Count how many side-by-side parts of the array add up to exactly k. Numbers can be negative.',
  args: [{ k: 'nums', t: 'int[]', v: [3, 4, 7, -4, 1, 3], max: 10 }, { k: 'k', t: 'int', v: 7 }], ret: 'int',
  tests: [[[1, 1, 1], 2], [[1, -1, 0], 0]],
  spot: 'Subarray + exact sum + negatives allowed. Sliding window breaks with negatives, so use prefix sum with a map.',
  idea: 'If the total now is 14 and the total some time ago was 7, then the part in between adds to 7. So count how many old totals equal (total − k).',
  brute: ['Try every start and end.', 'O(n²)'], time: 'O(n)', space: 'O(n)',
  traps: ['Put total 0 in the map with count 1 at the start. Without it you miss parts that begin at position 0.', 'Check the map before you store the new total. This matters when k is 0.'],
  next: 'Want the longest such part instead of the count? Store the first position of each total.',
  js: `function subarraySum(nums, k) {
  const seen = new Map([[0, 1]]); @@init
  let total = 0, count = 0;
  for (const x of nums) {
    total += x; @@add
    count += seen.get(total - k) || 0; @@look
    seen.set(total, (seen.get(total) || 0) + 1); @@store
  }
  return count; @@done
}`,
  py: `def subarraySum(nums, k):
    seen = {0: 1} @@init
    total = count = 0
    for x in nums:
        total += x @@add
        count += seen.get(total - k, 0) @@look
        seen[total] = seen.get(total, 0) + 1 @@store
    return count @@done`,
  java: `public int subarraySum(int[] nums, int k) {
    Map<Integer, Integer> seen = new HashMap<>();
    seen.put(0, 1); @@init
    int total = 0, count = 0;
    for (int x : nums) {
        total += x; @@add
        count += seen.getOrDefault(total - k, 0); @@look
        seen.merge(total, 1, Integer::sum); @@store
    }
    return count; @@done
}`,
  run(a, k) {
    const f = rec(), seen = new Map([[0, 1]]), pre = [0]; let total = 0, count = 0;
    f('init', 'Before the first number, the total is 0. So we have seen total 0 once.', A('nums', a), M('total → times seen', seen, 0), V({ k, total, count }));
    a.forEach((x, i) => {
      total += x; const need = total - k;
      const p = (m = {}) => A('nums', a, { ptr: { i }, mark: { ...rng(0, i - 1, 'seen'), [i]: 'cur', ...m } });
      f('add', `Add ${x}. The total from the start is ${total}.`, p(), M('total → times seen', seen), V({ k, total, count }));
      const c = seen.get(need) || 0; count += c;
      const st = pre.lastIndexOf(need);
      f('look', c ? `Look for an old total of ${total} − ${k} = ${need}. Found ${c} time${c > 1 ? 's' : ''}. ${c > 1 ? 'One such part is' : 'The part'} marked in green${c > 1 ? '.' : ` adds to ${k}.`}` : `Look for an old total of ${total} − ${k} = ${need}. Never seen, so no part ending here works.`,
        p(c ? rng(st, i, 'ok') : {}), M('total → times seen', seen, c ? need : undefined), V({ k, total, need, count }));
      seen.set(total, (seen.get(total) || 0) + 1); pre.push(total);
      f('store', `Remember that total ${total} has now been seen ${seen.get(total)} time${seen.get(total) > 1 ? 's' : ''}.`, p(), M('total → times seen', seen, total), V({ k, total, count }));
    });
    f('done', `${count} part${count === 1 ? '' : 's'} add up to ${k}.`, A('nums', a), V({ k, count }));
    return [f.frames, count];
  } },

{ id: 'product-except-self', p: 'prefix-sum', lc: 238, lvl: 'Medium', title: 'Product of Array Except Self', fn: 'productExceptSelf',
  ask: 'For each position, return the product of all the other numbers. Do not use division. Run in O(n).',
  args: [{ k: 'nums', t: 'int[]', v: [1, 2, 3, 4], max: 8, lo: -9, hi: 9 }], ret: 'int[]',
  tests: [[[-1, 1, 0, -3, 3]], [[2, 3]]],
  spot: '"Everything except this one" = everything on the left × everything on the right. Those are prefix and suffix products.',
  idea: 'Stand at one number. The answer is (all numbers on your left) × (all numbers on your right). Collect the left side in one walk, the right side in a second walk.',
  brute: ['For each position, multiply all the others.', 'O(n²)'], time: 'O(n)', space: 'O(1) extra',
  traps: ['Write the answer first, then include the current number in the running product. The other order counts the number itself.', 'Division fails when there is a zero. That is why the problem bans it.'],
  next: 'Can you explain why the output array does not count as extra space? It is required by the problem.',
  js: `function productExceptSelf(nums) {
  const n = nums.length, out = Array(n).fill(1); @@init
  let left = 1;
  for (let i = 0; i < n; i++) {
    out[i] = left; @@left
    left *= nums[i]; @@growL
  }
  let right = 1; @@turn
  for (let i = n - 1; i >= 0; i--) {
    out[i] *= right; @@right
    right *= nums[i]; @@growR
  }
  return out; @@done
}`,
  py: `def productExceptSelf(nums):
    n, out = len(nums), [1] * len(nums) @@init
    left = 1
    for i in range(n):
        out[i] = left @@left
        left *= nums[i] @@growL
    right = 1 @@turn
    for i in range(n - 1, -1, -1):
        out[i] *= right @@right
        right *= nums[i] @@growR
    return out @@done`,
  java: `public int[] productExceptSelf(int[] nums) {
    int n = nums.length;
    int[] out = new int[n]; @@init
    int left = 1;
    for (int i = 0; i < n; i++) {
        out[i] = left; @@left
        left *= nums[i]; @@growL
    }
    int right = 1; @@turn
    for (int i = n - 1; i >= 0; i--) {
        out[i] *= right; @@right
        right *= nums[i]; @@growR
    }
    return out; @@done
}`,
  run(a) {
    const f = rec(), n = a.length, out = Array(n).fill(1), z = (x) => (x === 0 ? 0 : x); let left = 1, right = 1;
    f('init', 'Make an answer array filled with 1.', A('nums', a), A('out', out));
    for (let i = 0; i < n; i++) {
      out[i] = left;
      f('left', `First walk. Everything to the left of position ${i} multiplies to ${left}. Write it.`, A('nums', a, { ptr: { i }, mark: { ...rng(0, i - 1, 'a'), [i]: 'cur' } }), A('out', out, { mark: { [i]: 'cur' } }), V({ left }));
      left = z(left * a[i]);
      f('growL', `Now include ${a[i]}. left becomes ${left}.`, A('nums', a, { ptr: { i }, mark: rng(0, i, 'a') }), A('out', out), V({ left }));
    }
    f('turn', 'The left side is done. Now walk back from the end and collect the right side.', A('nums', a), A('out', out), V({ right }));
    for (let i = n - 1; i >= 0; i--) {
      out[i] = z(out[i] * right);
      f('right', `Everything to the right of position ${i} multiplies to ${right}. Multiply it in: out[${i}] = ${out[i]}.`, A('nums', a, { ptr: { i }, mark: { ...rng(i + 1, n - 1, 'b'), [i]: 'cur' } }), A('out', out, { mark: { ...rng(i + 1, n - 1, 'ok'), [i]: 'ok' } }), V({ right }));
      right = z(right * a[i]);
      f('growR', `Include ${a[i]}. right becomes ${right}.`, A('nums', a, { ptr: { i }, mark: rng(i, n - 1, 'b') }), A('out', out, { mark: rng(i, n - 1, 'ok') }), V({ right }));
    }
    f('done', 'Two walks, no division.', A('nums', a), A('out', out, { mark: rng(0, n - 1, 'ok') }));
    return [f.frames, out];
  } },

{ id: 'binary-search', p: 'binary-search', lc: 704, lvl: 'Easy', title: 'Binary Search', fn: 'search',
  ask: 'Given a sorted array, return the position of the target. Return -1 if it is not there.',
  args: [{ k: 'nums', t: 'int[]', v: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], max: 14 }, { k: 'target', t: 'int', v: 23 }], ret: 'int',
  check: (a) => !sorted(a) && 'Binary search needs a sorted array. Put the numbers in increasing order.',
  tests: [[[1, 3, 5], 4], [[5], 5]],
  spot: 'Sorted + find a value. O(log n) is expected.',
  idea: 'Look at the middle. If the target is bigger, the whole left half is useless. Each look throws away half.',
  brute: ['Check every item from the start.', 'O(n)'], time: 'O(log n)', space: 'O(1)',
  traps: ['Use lo <= hi, or you miss the case with one item left.', 'Move to mid + 1 or mid − 1. If you move to mid, the loop may never end.', 'In Java, (lo + hi) can overflow. Use lo + (hi − lo) / 2.'],
  next: 'If the target repeats, how do you find its first position? When you find it, save it and keep searching left.',
  js: `function search(nums, target) {
  let lo = 0, hi = nums.length - 1; @@init
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2); @@mid
    if (nums[mid] === target) return mid; @@found
    if (nums[mid] < target) lo = mid + 1; @@right
    else hi = mid - 1; @@left
  }
  return -1; @@none
}`,
  py: `def search(nums, target):
    lo, hi = 0, len(nums) - 1 @@init
    while lo <= hi:
        mid = (lo + hi) // 2 @@mid
        if nums[mid] == target: @@found
            return mid
        if nums[mid] < target: @@right
            lo = mid + 1
        else: @@left
            hi = mid - 1
    return -1 @@none`,
  java: `public int search(int[] nums, int target) {
    int lo = 0, hi = nums.length - 1; @@init
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2; @@mid
        if (nums[mid] == target) return mid; @@found
        if (nums[mid] < target) lo = mid + 1; @@right
        else hi = mid - 1; @@left
    }
    return -1; @@none
}`,
  run(a, target) {
    const f = rec(), n = a.length; let lo = 0, hi = n - 1;
    const dead = () => ({ ...rng(0, lo - 1, 'dead'), ...rng(hi + 1, n - 1, 'dead') });
    f('init', `The target ${target} can be anywhere from lo to hi. That is ${n} choices.`, A('nums', a, { ptr: { lo, hi } }), V({ target, 'choices left': n }));
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      f('mid', `The middle is position ${mid}, value ${a[mid]}.`, A('nums', a, { ptr: { lo, hi, mid }, mark: { ...dead(), [mid]: 'cur' } }), V({ target, 'choices left': hi - lo + 1 }));
      if (a[mid] === target) { f('found', `${a[mid]} is the target. Return ${mid}.`, A('nums', a, { ptr: { mid }, mark: { ...dead(), [mid]: 'ok' } }), V({ target })); return [f.frames, mid]; }
      if (a[mid] < target) { lo = mid + 1; f('right', `${a[mid]} is smaller than ${target}. Everything up to here is too small. Throw it away.`, A('nums', a, { ptr: lo <= hi ? { lo, hi } : {}, mark: dead() }), V({ target, 'choices left': hi - lo + 1 })); }
      else { hi = mid - 1; f('left', `${a[mid]} is bigger than ${target}. Everything from here on is too big. Throw it away.`, A('nums', a, { ptr: lo <= hi ? { lo, hi } : {}, mark: dead() }), V({ target, 'choices left': hi - lo + 1 })); }
    }
    f('none', `No choices left. ${target} is not in the array. Return -1.`, A('nums', a, { mark: rng(0, n - 1, 'dead') }), V({ target }));
    return [f.frames, -1];
  } },

{ id: 'rotated-search', p: 'binary-search', lc: 33, lvl: 'Medium', title: 'Search in Rotated Sorted Array', fn: 'search',
  ask: 'A sorted array was cut at some place and the two parts were swapped, like 4 5 6 7 0 1 2. Find the target in O(log n). All numbers are different.',
  args: [{ k: 'nums', t: 'int[]', v: [4, 5, 6, 7, 0, 1, 2], max: 14 }, { k: 'target', t: 'int', v: 0 }], ret: 'int',
  check: (a) => (new Set(a).size !== a.length ? 'All numbers must be different.' : a.filter((x, i) => x > a[(i + 1) % a.length]).length > 1 && 'This must be a sorted array that was rotated, like 4, 5, 6, 0, 1.'),
  tests: [[[4, 5, 6, 7, 0, 1, 2], 3], [[3, 1], 1], [[5, 1, 3], 5]],
  spot: 'Still "sorted" in a way, and O(log n) is asked. One half is always in order.',
  idea: 'Cut a rotated array in the middle and at least one half is perfectly sorted. Check if the target is inside that sorted half. If not, it must be in the other.',
  brute: ['Check every item.', 'O(n)'], time: 'O(log n)', space: 'O(1)',
  traps: ['Use nums[lo] <= nums[mid] with the equals sign. When lo and mid are the same, the left half still counts as sorted.', 'Check the range with both ends. The target must be ≥ the first and < the middle.'],
  next: 'What if there are duplicates? Then nums[lo], nums[mid] and nums[hi] may be equal, and the worst case becomes O(n).',
  js: `function search(nums, target) {
  let lo = 0, hi = nums.length - 1; @@init
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2); @@mid
    if (nums[mid] === target) return mid; @@found
    if (nums[lo] <= nums[mid]) { @@leftSorted
      if (nums[lo] <= target && target < nums[mid]) hi = mid - 1; @@inL
      else lo = mid + 1; @@outL
    } else { @@rightSorted
      if (nums[mid] < target && target <= nums[hi]) lo = mid + 1; @@inR
      else hi = mid - 1; @@outR
    }
  }
  return -1; @@none
}`,
  py: `def search(nums, target):
    lo, hi = 0, len(nums) - 1 @@init
    while lo <= hi:
        mid = (lo + hi) // 2 @@mid
        if nums[mid] == target: @@found
            return mid
        if nums[lo] <= nums[mid]: @@leftSorted
            if nums[lo] <= target < nums[mid]: @@inL
                hi = mid - 1
            else: @@outL
                lo = mid + 1
        else: @@rightSorted
            if nums[mid] < target <= nums[hi]: @@inR
                lo = mid + 1
            else: @@outR
                hi = mid - 1
    return -1 @@none`,
  java: `public int search(int[] nums, int target) {
    int lo = 0, hi = nums.length - 1; @@init
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2; @@mid
        if (nums[mid] == target) return mid; @@found
        if (nums[lo] <= nums[mid]) { @@leftSorted
            if (nums[lo] <= target && target < nums[mid]) hi = mid - 1; @@inL
            else lo = mid + 1; @@outL
        } else { @@rightSorted
            if (nums[mid] < target && target <= nums[hi]) lo = mid + 1; @@inR
            else hi = mid - 1; @@outR
        }
    }
    return -1; @@none
}`,
  run(a, target) {
    const f = rec(), n = a.length; let lo = 0, hi = n - 1;
    const dead = () => ({ ...rng(0, lo - 1, 'dead'), ...rng(hi + 1, n - 1, 'dead') });
    f('init', `Look for ${target}. The bars show the shape: it goes up, drops once, then goes up again.`, A('nums', a, { bars: true, ptr: { lo, hi } }), V({ target }));
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      const p = (m = {}) => A('nums', a, { bars: true, ptr: { lo, hi, mid }, mark: { ...dead(), ...m, [mid]: 'cur' } });
      f('mid', `The middle value is ${a[mid]}.`, p(), V({ target }));
      if (a[mid] === target) { f('found', `Found ${target} at position ${mid}.`, A('nums', a, { bars: true, ptr: { mid }, mark: { ...dead(), [mid]: 'ok' } }), V({ target })); return [f.frames, mid]; }
      const after = (tag, msg) => f(tag, msg, A('nums', a, { bars: true, ptr: lo <= hi ? { lo, hi } : {}, mark: dead() }), V({ target }));
      if (a[lo] <= a[mid]) {
        f('leftSorted', `${a[lo]} ≤ ${a[mid]}, so the left half (pink) is in order.`, p(rng(lo, mid - 1, 'a')), V({ target }));
        const [x, y] = [a[lo], a[mid]];
        if (x <= target && target < y) { hi = mid - 1; after('inL', `${target} is between ${x} and ${y}. It must be in the left half.`); }
        else { lo = mid + 1; after('outL', `${target} is not between ${x} and ${y}. So it can only be in the right half.`); }
      } else {
        f('rightSorted', `${a[lo]} > ${a[mid]}, so the drop is on the left. The right half (blue) is in order.`, p(rng(mid + 1, hi, 'b')), V({ target }));
        const [x, y] = [a[mid], a[hi]];
        if (x < target && target <= y) { lo = mid + 1; after('inR', `${target} is between ${x} and ${y}. It must be in the right half.`); }
        else { hi = mid - 1; after('outR', `${target} is not between ${x} and ${y}. So it can only be in the left half.`); }
      }
    }
    f('none', `Nothing left. ${target} is not here. Return -1.`, A('nums', a, { bars: true, mark: rng(0, n - 1, 'dead') }), V({ target }));
    return [f.frames, -1];
  } },

{ id: 'koko-bananas', p: 'binary-search', lc: 875, lvl: 'Medium', title: 'Koko Eating Bananas', fn: 'minEatingSpeed',
  ask: 'Koko picks an eating speed. Each hour she eats from one pile only, up to that many bananas. Find the slowest speed that finishes all piles in h hours.',
  args: [{ k: 'piles', t: 'int[]', v: [3, 6, 7, 11], max: 8, lo: 1, hi: 14 }, { k: 'h', t: 'int', v: 8, lo: 1 }], ret: 'int',
  check: (a, h) => h < a.length && 'h must be at least the number of piles. She eats from one pile per hour.',
  tests: [[[14, 11, 4, 8, 13], 5], [[2, 9], 6]],
  spot: '"Smallest speed that still works." If speed 5 works, 6 works too. So search on the answer, not on the array.',
  idea: 'Write all speeds in a line: slow ones fail, fast ones work. There is one place where "fail" turns into "work". Binary search finds that place.',
  brute: ['Try speed 1, 2, 3 and so on.', 'O(n · max)'], time: 'O(n log max)', space: 'O(1)',
  traps: ['When a speed works, use hi = mid, not mid − 1. It may be the answer.', 'Round hours up. 7 bananas at speed 4 takes 2 hours.'],
  next: 'Same trick: ship packages in D days, split array largest sum, minimum days to make bouquets.',
  js: `function minEatingSpeed(piles, h) {
  let lo = 1, hi = Math.max(...piles); @@init
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2); @@mid
    let hours = 0;
    for (const p of piles) hours += Math.ceil(p / mid); @@hours
    if (hours <= h) hi = mid; @@works
    else lo = mid + 1; @@slow
  }
  return lo; @@done
}`,
  py: `def minEatingSpeed(piles, h):
    lo, hi = 1, max(piles) @@init
    while lo < hi:
        mid = (lo + hi) // 2 @@mid
        hours = sum((p + mid - 1) // mid for p in piles) @@hours
        if hours <= h: @@works
            hi = mid
        else: @@slow
            lo = mid + 1
    return lo @@done`,
  java: `public int minEatingSpeed(int[] piles, int h) {
    int lo = 1, hi = 1; @@init
    for (int p : piles) hi = Math.max(hi, p);
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2; @@mid
        long hours = 0;
        for (int p : piles) hours += (p + mid - 1) / mid; @@hours
        if (hours <= h) hi = mid; @@works
        else lo = mid + 1; @@slow
    }
    return lo; @@done
}`,
  run(piles, h) {
    const f = rec(), mx = Math.max(...piles), sp = Array.from({ length: mx }, (_, i) => i + 1); let lo = 1, hi = mx;
    const line = (m = {}, extra = {}) => A('possible speeds', sp, { noIdx: true, ptr: { lo: lo - 1, hi: hi - 1, ...extra }, mark: { ...rng(0, lo - 2, 'dead'), ...rng(hi, mx - 1, 'seen'), ...m } });
    f('init', `The speed is between 1 and ${mx}. Faster than the biggest pile is useless, because she eats one pile per hour.`, A('piles', piles), line(), V({ h }));
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2), hrs = piles.map((p) => Math.ceil(p / mid)), hours = hrs.reduce((a, b) => a + b, 0);
      f('mid', `Try speed ${mid}.`, A('piles', piles), line({ [mid - 1]: 'cur' }, { mid: mid - 1 }), V({ h, speed: mid }));
      f('hours', `Hours for each pile: ${hrs.join(' + ')} = ${hours}.`, A('piles', piles), A('hours needed', hrs, { mark: rng(0, hrs.length - 1, 'cur') }), line({ [mid - 1]: 'cur' }, { mid: mid - 1 }), V({ h, speed: mid, hours }));
      if (hours <= h) { hi = mid; f('works', `${hours} ≤ ${h}. Speed ${mid} works, but maybe a slower one also works. Keep ${mid} and look left.`, A('piles', piles), line(), V({ h, hours })); }
      else { lo = mid + 1; f('slow', `${hours} > ${h}. Too slow. All slower speeds fail too. Look right.`, A('piles', piles), line(), V({ h, hours })); }
    }
    f('done', `Only speed ${lo} is left. That is the slowest speed that works.`, A('piles', piles), line({ [lo - 1]: 'ok' }), V({ h }));
    return [f.frames, lo];
  } },
];
