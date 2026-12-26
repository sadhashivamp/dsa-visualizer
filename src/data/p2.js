import { rec, A, M, S, V, L, T, I, rng, slots } from './kit.js';
const chain = (n) => Array.from({ length: n }, (_, i) => (i + 1 < n ? i + 1 : -1));
const nm = (vals, i) => (i < 0 ? 'null' : vals[i]);
const has = (t, i) => i < t.length && t[i] != null;
const isSorted = (a) => a.every((x, i) => !i || a[i - 1] <= x);

export default [
{ id: 'reverse-list', p: 'linked-list', lc: 206, lvl: 'Easy', title: 'Reverse Linked List', fn: 'reverseList',
  ask: 'Turn a linked list around, so 1 → 2 → 3 becomes 3 → 2 → 1. Return the new first node.',
  args: [{ k: 'head', t: 'list', v: [1, 2, 3, 4], max: 8 }], ret: 'list',
  tests: [[[]], [[7]]],
  spot: 'Changing the direction of links in place. You need prev, cur and next.',
  idea: 'Walk along the list. At each node, turn its arrow to point back. But the arrow was your only way forward, so save the next node first.',
  brute: ['Copy the values to an array and build a new list.', 'O(n) time, O(n) space'], time: 'O(n)', space: 'O(1)',
  traps: ['Save next before you change cur.next. If not, the rest of the list is lost.', 'Return prev, not cur. At the end cur is null.'],
  next: 'Can you write it with recursion? Can you reverse only a part of the list (LeetCode 92)?',
  js: `function reverseList(head) {
  let prev = null, cur = head; @@init
  while (cur) {
    const next = cur.next; @@save
    cur.next = prev; @@flip
    prev = cur; @@move
    cur = next;
  }
  return prev; @@done
}`,
  py: `def reverseList(head):
    prev, cur = None, head @@init
    while cur:
        nxt = cur.next @@save
        cur.next = prev @@flip
        prev = cur @@move
        cur = nxt
    return prev @@done`,
  java: `public ListNode reverseList(ListNode head) {
    ListNode prev = null, cur = head; @@init
    while (cur != null) {
        ListNode next = cur.next; @@save
        cur.next = prev; @@flip
        prev = cur; @@move
        cur = next;
    }
    return prev; @@done
}`,
  run(vals) {
    const f = rec(), nx = chain(vals.length); let prev = -1, cur = vals.length ? 0 : -1;
    const v = () => V({ prev: nm(vals, prev), cur: nm(vals, cur) });
    f('init', 'cur starts at the first node. prev is null, because nothing comes before it.', L('list', vals, nx, { ptr: { cur, prev } }), v());
    while (cur >= 0) {
      const next = nx[cur], ptr = { prev, cur, next };
      f('save', next >= 0 ? `Save the next node (${vals[next]}) so we do not lose the rest.` : 'The next node is null. This is the last one.', L('list', vals, nx, { ptr, mark: { [cur]: 'cur' } }), v());
      nx[cur] = prev;
      f('flip', `Turn the arrow of ${vals[cur]}. It now points to ${nm(vals, prev)}.`, L('list', vals, nx, { ptr, mark: { [cur]: 'ok' } }), v());
      prev = cur; cur = next;
      f('move', 'Move prev and cur one step forward.', L('list', vals, nx, { ptr: { prev, cur } }), v());
    }
    f('done', `cur is null, so we are done. prev is the new first node: ${nm(vals, prev)}.`, L('list', vals, nx, { ptr: { head: prev }, mark: rng(0, vals.length - 1, 'ok') }));
    return [f.frames, [...vals].reverse()];
  } },

{ id: 'list-cycle', p: 'linked-list', lc: 141, lvl: 'Easy', title: 'Linked List Cycle', fn: 'hasCycle', adapt: 'cycle',
  ask: 'The last node of a list may point back to an earlier node, which makes a loop. Return true if there is a loop. (pos is where the last node points back to. -1 means no loop.)',
  args: [{ k: 'head', t: 'list', v: [3, 2, 0, -4, 5], max: 8 }, { k: 'pos', t: 'int', v: 1, lo: -1, hi: 7 }], ret: 'boolean',
  check: (a, pos) => pos >= a.length && 'pos must be smaller than the length of the list.',
  tests: [[[1, 2], 0], [[1, 2, 3], -1], [[], -1]],
  spot: 'Detect a loop with O(1) space. Two speeds: slow and fast.',
  idea: 'Two runners on a track. On a straight road the fast one reaches the end. On a round track the fast one must catch the slow one from behind.',
  brute: ['Store every visited node in a set.', 'O(n) time, O(n) space'], time: 'O(n)', space: 'O(1)',
  traps: ['Check both fast and fast.next before taking two steps.', 'Compare the nodes, not their values. Two nodes can have the same value.'],
  next: 'Find where the loop starts (LeetCode 142). After they meet, put one pointer at the head and move both one step at a time.',
  js: `function hasCycle(head) {
  let slow = head, fast = head; @@init
  while (fast && fast.next) { @@check
    slow = slow.next; @@move
    fast = fast.next.next;
    if (slow === fast) return true; @@meet
  }
  return false; @@none
}`,
  py: `def hasCycle(head):
    slow = fast = head @@init
    while fast and fast.next: @@check
        slow = slow.next @@move
        fast = fast.next.next
        if slow is fast: @@meet
            return True
    return False @@none`,
  java: `public boolean hasCycle(ListNode head) {
    ListNode slow = head, fast = head; @@init
    while (fast != null && fast.next != null) { @@check
        slow = slow.next; @@move
        fast = fast.next.next;
        if (slow == fast) return true; @@meet
    }
    return false; @@none
}`,
  run(vals, pos) {
    const f = rec(), nx = chain(vals.length); if (vals.length) nx[vals.length - 1] = pos;
    let slow = vals.length ? 0 : -1, fast = slow;
    const p = (m = {}) => L('list', vals, nx, { ptr: { slow, fast }, mark: m });
    f('init', 'Both runners start at the first node.', p());
    while (fast >= 0 && nx[fast] >= 0) {
      f('check', 'fast can still take two steps, so keep going.', p());
      slow = nx[slow]; fast = nx[nx[fast]];
      f('move', `slow takes 1 step, fast takes 2 steps. slow is on ${nm(vals, slow)}, fast is on ${nm(vals, fast)}.`, p());
      if (slow === fast) { f('meet', 'They are on the same node. That can happen only if there is a loop. Return true.', p({ [slow]: 'ok' })); return [f.frames, true]; }
    }
    f('none', 'fast reached the end. A list with an end has no loop. Return false.', p());
    return [f.frames, false];
  } },

{ id: 'merge-lists', p: 'linked-list', lc: 21, lvl: 'Easy', title: 'Merge Two Sorted Lists', fn: 'mergeTwoLists',
  ask: 'Join two sorted linked lists into one sorted list. Use the same nodes. Do not make new ones.',
  args: [{ k: 'list1', t: 'list', v: [1, 3, 5], max: 6 }, { k: 'list2', t: 'list', v: [2, 3, 6, 8], max: 6 }], ret: 'list',
  check: (a, b) => (!isSorted(a) || !isSorted(b)) && 'Both lists must be sorted.',
  tests: [[[], []], [[], [0]], [[5], [1, 2, 4]]],
  spot: 'Two sorted lists: always compare the two front items. A dummy node makes the start easy.',
  idea: 'Two queues of people, each sorted by height. To make one queue, always call the shorter of the two people in front.',
  brute: ['Collect all values, sort them, build a new list.', 'O(n log n)'], time: 'O(n + m)', space: 'O(1)',
  traps: ['Do not forget the leftover part when one list ends. Attach it in one step.', 'Return dummy.next, not dummy.'],
  next: 'How do you merge K lists? Use a min-heap that holds the front node of each list (LeetCode 23).',
  js: `function mergeTwoLists(a, b) {
  const dummy = new ListNode(0); @@init
  let tail = dummy;
  while (a && b) {
    if (a.val <= b.val) { @@cmp
      tail.next = a; a = a.next; @@takeA
    } else {
      tail.next = b; b = b.next; @@takeB
    }
    tail = tail.next;
  }
  tail.next = a || b; @@rest
  return dummy.next; @@done
}`,
  py: `def mergeTwoLists(a, b):
    dummy = tail = ListNode(0) @@init
    while a and b:
        if a.val <= b.val: @@cmp
            tail.next, a = a, a.next @@takeA
        else:
            tail.next, b = b, b.next @@takeB
        tail = tail.next
    tail.next = a or b @@rest
    return dummy.next @@done`,
  java: `public ListNode mergeTwoLists(ListNode a, ListNode b) {
    ListNode dummy = new ListNode(0); @@init
    ListNode tail = dummy;
    while (a != null && b != null) {
        if (a.val <= b.val) { @@cmp
            tail.next = a; a = a.next; @@takeA
        } else {
            tail.next = b; b = b.next; @@takeB
        }
        tail = tail.next;
    }
    tail.next = a != null ? a : b; @@rest
    return dummy.next; @@done
}`,
  run(x, y) {
    const f = rec(), out = []; let i = 0, j = 0;
    const p = (mi, mj) => [
      L('a', x, chain(x.length), { ptr: { a: i < x.length ? i : -1 }, mark: { ...rng(0, i - 1, 'dead'), ...(mi ? { [i]: mi } : {}) } }),
      L('b', y, chain(y.length), { ptr: { b: j < y.length ? j : -1 }, mark: { ...rng(0, j - 1, 'dead'), ...(mj ? { [j]: mj } : {}) } }),
      L('merged', out, chain(out.length), { mark: out.length ? { [out.length - 1]: 'ok' } : {} })];
    f('init', 'Make a dummy node. We will hang the merged list behind it.', ...p());
    while (i < x.length && j < y.length) {
      f('cmp', `Compare the two fronts: ${x[i]} and ${y[j]}.`, ...p('cur', 'cur'));
      if (x[i] <= y[j]) { out.push(x[i++]); f('takeA', `${out.at(-1)} is smaller or equal. Take it from list a.`, ...p()); }
      else { out.push(y[j++]); f('takeB', `${out.at(-1)} is smaller. Take it from list b.`, ...p()); }
    }
    const rest = i < x.length ? x.slice(i) : y.slice(j);
    i = x.length; j = y.length; out.push(...rest);
    f('rest', rest.length ? `One list is empty. The rest (${rest.join(', ')}) is already sorted, so attach it in one step.` : 'Both lists are empty now.', ...p());
    f('done', 'Return the node after dummy. That is the real first node.', L('merged', out, chain(out.length), { mark: rng(0, out.length - 1, 'ok') }));
    return [f.frames, out];
  } },

{ id: 'valid-parentheses', p: 'stack', lc: 20, lvl: 'Easy', title: 'Valid Parentheses', fn: 'isValid',
  ask: 'Given a string of brackets ( ) [ ] { }, check that every bracket is closed by the same kind, in the right order.',
  args: [{ k: 's', t: 'String', v: '{[()]}()', max: 14 }], ret: 'boolean',
  check: (s) => /[^()[\]{}]/.test(s) && 'Use only the brackets ( ) [ ] { }.',
  tests: [['(]'], ['(('], [')'], ['([)]']],
  spot: 'Nested pairs. The bracket opened last must be closed first. That is exactly a stack.',
  idea: 'Boxes inside boxes. You must close the inner box before the outer one. So a closing bracket must match the most recent open one.',
  brute: ['Keep removing (), [] and {} from the string until nothing changes.', 'O(n²)'], time: 'O(n)', space: 'O(n)',
  traps: ['A closing bracket when the stack is empty is wrong.', 'At the end the stack must be empty. "((" has no wrong pair, but it is not valid.'],
  next: 'What if there is only one kind of bracket? Then a counter is enough. Why is a counter not enough for three kinds?',
  js: `function isValid(s) {
  const pair = { ")": "(", "]": "[", "}": "{" };
  const stack = []; @@init
  for (const c of s) {
    if (!pair[c]) stack.push(c); @@push
    else if (stack.pop() !== pair[c]) return false; @@pop,bad
  }
  return stack.length === 0; @@done
}`,
  py: `def isValid(s):
    pair = {")": "(", "]": "[", "}": "{"}
    stack = [] @@init
    for c in s:
        if c not in pair:
            stack.append(c) @@push
        elif not stack or stack.pop() != pair[c]: @@pop
            return False @@bad
    return not stack @@done`,
  java: `public boolean isValid(String s) {
    Map<Character, Character> pair = Map.of(')', '(', ']', '[', '}', '{');
    Deque<Character> stack = new ArrayDeque<>(); @@init
    for (char c : s.toCharArray()) {
        if (!pair.containsKey(c)) stack.push(c); @@push
        else if (stack.isEmpty() || stack.pop() != pair.get(c)) @@pop
            return false; @@bad
    }
    return stack.isEmpty(); @@done
}`,
  run(s) {
    const f = rec(), a = [...s], st = [], pair = { ')': '(', ']': '[', '}': '{' };
    f('init', 'Start with an empty stack. It holds brackets that are still open.', A('s', a), S('stack', st));
    for (let i = 0; i < a.length; i++) {
      const c = a[i], p = (r) => A('s', a, { ptr: { i }, mark: { ...rng(0, i - 1, 'seen'), [i]: r } });
      if (!pair[c]) { st.push(c); f('push', `"${c}" opens. Put it on the stack and wait for its partner.`, p('cur'), S('stack', st, { mark: { [st.length - 1]: 'cur' } })); }
      else if (st.at(-1) === pair[c]) {
        f('pop', `"${c}" closes. The top of the stack is "${st.at(-1)}". They match.`, p('ok'), S('stack', st, { mark: { [st.length - 1]: 'ok' } }));
        st.pop();
        f('pop', 'Take the pair away.', p('ok'), S('stack', st));
      } else {
        f('bad', st.length ? `"${c}" needs "${pair[c]}" on top, but the top is "${st.at(-1)}". Not valid.` : `"${c}" closes, but nothing is open. Not valid.`, p('a'), S('stack', st, { mark: { [st.length - 1]: 'a' } }));
        return [f.frames, false];
      }
    }
    f('done', st.length ? `${st.length} bracket${st.length > 1 ? 's are' : ' is'} still open. Not valid.` : 'The stack is empty. Every bracket found its partner. Valid!', A('s', a, { mark: rng(0, a.length - 1, st.length ? 'seen' : 'ok') }), S('stack', st, { mark: rng(0, st.length - 1, 'a') }));
    return [f.frames, st.length === 0];
  } },

{ id: 'daily-temperatures', p: 'stack', lc: 739, lvl: 'Medium', title: 'Daily Temperatures', fn: 'dailyTemperatures',
  ask: 'For each day, find how many days you must wait for a warmer day. Write 0 if it never gets warmer.',
  args: [{ k: 'temps', t: 'int[]', v: [73, 74, 75, 71, 69, 72, 76, 73], max: 10, lo: 0 }], ret: 'int[]',
  tests: [[[30, 40, 50]], [[50, 40, 40]]],
  spot: '"Next greater item" for every position. This is the classic monotonic stack.',
  idea: 'Days are waiting in a line for a warmer day. When a warm day comes, it answers all the colder days waiting at the top of the stack in one go.',
  brute: ['For each day, look ahead until a warmer one.', 'O(n²)'], time: 'O(n)', space: 'O(n)',
  traps: ['Store positions in the stack, not temperatures. You need positions to count the days.', 'Use strictly warmer (>). The same temperature is not warmer.'],
  next: 'Why is it O(n) with a while inside? Each day is pushed once and popped at most once.',
  js: `function dailyTemperatures(temps) {
  const wait = Array(temps.length).fill(0);
  const stack = []; @@init
  for (let i = 0; i < temps.length; i++) {
    while (stack.length && temps[i] > temps[stack.at(-1)]) { @@cmp
      const j = stack.pop(); @@pop
      wait[j] = i - j;
    }
    stack.push(i); @@push
  }
  return wait; @@done
}`,
  py: `def dailyTemperatures(temps):
    wait = [0] * len(temps)
    stack = [] @@init
    for i, t in enumerate(temps):
        while stack and t > temps[stack[-1]]: @@cmp
            j = stack.pop() @@pop
            wait[j] = i - j
        stack.append(i) @@push
    return wait @@done`,
  java: `public int[] dailyTemperatures(int[] temps) {
    int[] wait = new int[temps.length];
    Deque<Integer> stack = new ArrayDeque<>(); @@init
    for (int i = 0; i < temps.length; i++) {
        while (!stack.isEmpty() && temps[i] > temps[stack.peek()]) { @@cmp
            int j = stack.pop(); @@pop
            wait[j] = i - j;
        }
        stack.push(i); @@push
    }
    return wait; @@done
}`,
  run(a) {
    const f = rec(), w = Array(a.length).fill(0), st = [];
    const p = (i, m = {}) => [A('temps', a, { ptr: { i }, mark: { ...Object.fromEntries(st.map((s) => [s, 'b'])), [i]: 'cur', ...m } }), A('wait', w, { mark: Object.fromEntries(Object.entries(m)) }), S('stack (day: temp)', st.map((s) => `${s}: ${a[s]}`))];
    f('init', 'The stack holds days that still wait for a warmer day (blue).', A('temps', a), A('wait', w), S('stack (day: temp)', []));
    a.forEach((t, i) => {
      while (st.length && t > a[st.at(-1)]) {
        const j = st.at(-1);
        f('cmp', `Today is ${t}. The day on top had ${a[j]}. Today is warmer!`, ...p(i));
        st.pop(); w[j] = i - j;
        f('pop', `Day ${j} gets its answer: ${i} − ${j} = ${w[j]} day${w[j] > 1 ? 's' : ''}. Remove it from the stack.`, ...p(i, { [j]: 'ok' }));
      }
      st.push(i);
      f('push', st.length > 1 ? `${t} is not warmer than ${a[st.at(-2)]} below it. Day ${i} joins the waiting stack.` : `Nobody else is waiting. Day ${i} joins the stack.`, ...p(i));
    });
    f('done', st.length ? `The days still on the stack never get warmer. They stay 0.` : 'All done.', A('temps', a, { mark: Object.fromEntries(st.map((s) => [s, 'b'])) }), A('wait', w, { mark: rng(0, a.length - 1, 'ok') }));
    return [f.frames, w];
  } },

{ id: 'largest-rectangle', p: 'stack', lc: 84, lvl: 'Hard', title: 'Largest Rectangle in Histogram', fn: 'largestRectangleArea',
  ask: 'Each number is the height of a bar of width 1. Find the area of the biggest rectangle that fits inside the bars.',
  args: [{ k: 'heights', t: 'int[]', v: [2, 1, 5, 6, 2, 3], max: 10, lo: 0, hi: 15 }], ret: 'int',
  tests: [[[2, 4]], [[3, 3, 3]], [[5, 4, 3, 2]]],
  spot: 'For every bar you need the first shorter bar on the left and on the right. "Nearest smaller" means monotonic stack.',
  idea: 'Take one bar and stretch it left and right until a shorter bar blocks it. When a shorter bar arrives, all taller bars on the stack are blocked, so their rectangles are final.',
  brute: ['For each bar, walk left and right.', 'O(n²)'], time: 'O(n)', space: 'O(n)',
  traps: ['Add a bar of height 0 at the end. It pushes out everything that is still on the stack.', 'Width is i − (new top) − 1, not i − popped position.'],
  next: 'Use this inside a grid: Maximal Rectangle (LeetCode 85) calls this once for each row.',
  js: `function largestRectangleArea(heights) {
  const h = [...heights, 0], stack = []; @@init
  let best = 0;
  for (let i = 0; i < h.length; i++) {
    while (stack.length && h[i] < h[stack.at(-1)]) { @@cmp
      const height = h[stack.pop()];
      const left = stack.length ? stack.at(-1) : -1;
      best = Math.max(best, height * (i - left - 1)); @@area
    }
    stack.push(i); @@push
  }
  return best; @@done
}`,
  py: `def largestRectangleArea(heights):
    h, stack = heights + [0], [] @@init
    best = 0
    for i in range(len(h)):
        while stack and h[i] < h[stack[-1]]: @@cmp
            height = h[stack.pop()]
            left = stack[-1] if stack else -1
            best = max(best, height * (i - left - 1)) @@area
        stack.append(i) @@push
    return best @@done`,
  java: `public int largestRectangleArea(int[] heights) {
    int[] h = Arrays.copyOf(heights, heights.length + 1); @@init
    Deque<Integer> stack = new ArrayDeque<>();
    int best = 0;
    for (int i = 0; i < h.length; i++) {
        while (!stack.isEmpty() && h[i] < h[stack.peek()]) { @@cmp
            int height = h[stack.pop()];
            int left = stack.isEmpty() ? -1 : stack.peek();
            best = Math.max(best, height * (i - left - 1)); @@area
        }
        stack.push(i); @@push
    }
    return best; @@done
}`,
  run(x) {
    const f = rec(), h = [...x, 0], st = []; let best = 0, br = null;
    const p = (i, m = {}, water = null) => [A('heights (+ a 0 at the end)', h, { bars: true, ptr: { i }, mark: { ...Object.fromEntries(st.map((s) => [s, 'b'])), [i]: 'cur', ...m }, water }), S('stack (position: height)', st.map((s) => `${s}: ${h[s]}`))];
    f('init', 'Add a 0 at the end. The stack keeps bars that can still stretch to the right (blue).', ...p(-1), V({ best }));
    for (let i = 0; i < h.length; i++) {
      while (st.length && h[i] < h[st.at(-1)]) {
        const t = st.at(-1);
        f('cmp', `Height ${h[i]} is shorter than ${h[t]} on top. Bar ${t} cannot stretch any more.`, ...p(i, { [t]: 'a' }), V({ best }));
        st.pop(); const left = st.length ? st.at(-1) : -1, w = i - left - 1, ar = h[t] * w;
        if (ar > best) { best = ar; br = [left + 1, i - 1, h[t]]; }
        f('area', `Bar ${t}: height ${h[t]} × width ${w} = ${ar}. ${best === ar ? 'Best so far.' : `Best stays ${best}.`}`, ...p(i, { [t]: 'a' }, [left + 1, i - 1, h[t], 1]), V({ height: h[t], width: w, area: ar, best }));
      }
      st.push(i);
      if (i < x.length) f('push', `Push bar ${i} (height ${h[i]}). The heights on the stack never go down.`, ...p(i), V({ best }));
    }
    f('done', `The biggest rectangle has area ${best}.`, A('heights', x, { bars: true, mark: br ? rng(br[0], br[1], 'ok') : {}, water: br && [...br, 1] }), V({ best }));
    return [f.frames, best];
  } },

{ id: 'merge-intervals', p: 'intervals', lc: 56, lvl: 'Medium', title: 'Merge Intervals', fn: 'merge',
  ask: 'Given a list of [start, end] ranges, join all ranges that overlap or touch.',
  args: [{ k: 'intervals', t: 'int[][]', v: [[8, 10], [1, 3], [2, 6], [15, 18], [10, 12]], max: 8, lo: 0, hi: 30 }], ret: 'int[][]',
  check: (a) => a.some((x) => x.length !== 2 || x[0] > x[1]) && 'Each interval needs a start and an end, with start ≤ end. Example: [[1,3],[2,6]]',
  tests: [[[[1, 4], [4, 5]]], [[[1, 9], [2, 3]]]],
  spot: 'Ranges that overlap. Sort by start, then you only compare with the last one you kept.',
  idea: 'Lay the ranges on a time line from left to right. If the next one starts before the last one ends, they are one long block.',
  brute: ['Compare each range with all others, repeat until nothing changes.', 'O(n²)'], time: 'O(n log n)', space: 'O(n)',
  traps: ['The new end is the bigger of the two ends. A small range can sit fully inside a big one.', '[1,4] and [4,5] touch, so they merge. Use ≤.'],
  next: 'Insert one new range into a sorted list without sorting again (LeetCode 57).',
  js: `function merge(intervals) {
  intervals.sort((a, b) => a[0] - b[0]); @@sort
  const out = [intervals[0]]; @@first
  for (const [s, e] of intervals.slice(1)) {
    const last = out.at(-1);
    if (s <= last[1]) last[1] = Math.max(last[1], e); @@join
    else out.push([s, e]); @@keep
  }
  return out; @@done
}`,
  py: `def merge(intervals):
    intervals.sort() @@sort
    out = [intervals[0]] @@first
    for s, e in intervals[1:]:
        last = out[-1]
        if s <= last[1]: @@join
            last[1] = max(last[1], e)
        else: @@keep
            out.append([s, e])
    return out @@done`,
  java: `public int[][] merge(int[][] intervals) {
    Arrays.sort(intervals, (a, b) -> a[0] - b[0]); @@sort
    List<int[]> out = new ArrayList<>();
    out.add(intervals[0]); @@first
    for (int i = 1; i < intervals.length; i++) {
        int[] last = out.get(out.size() - 1), cur = intervals[i];
        if (cur[0] <= last[1]) last[1] = Math.max(last[1], cur[1]); @@join
        else out.add(cur); @@keep
    }
    return out.toArray(new int[0][]); @@done
}`,
  run(x) {
    const f = rec(), a = x.map((r) => [...r]).sort((p, q) => p[0] - q[0]), out = [[...a[0]]], mx = Math.max(10, ...x.map((r) => r[1]));
    const p = (i, r = 'cur') => [I('sorted ranges', a, { max: mx, mark: { ...rng(0, i - 1, 'seen'), [i]: r } }), I('merged', out, { max: mx, mark: { [out.length - 1]: 'b' } })];
    f('sort', 'Sort by start. Now ranges that overlap are next to each other.', I('sorted ranges', a, { max: mx }));
    f('first', `Keep the first range [${a[0]}]. It is our "last" one now (blue).`, ...p(0));
    for (let i = 1; i < a.length; i++) {
      const [s, e] = a[i], last = out.at(-1), old = last[1];
      if (s <= old) { last[1] = Math.max(old, e); f('join', `[${s}, ${e}] starts at ${s}, and the last one ends at ${old}. They overlap. New end is the bigger of ${old} and ${e}: ${last[1]}.`, ...p(i, 'a')); }
      else { out.push([s, e]); f('keep', `[${s}, ${e}] starts after ${old}. There is a gap, so keep it as a new range.`, ...p(i)); }
    }
    f('done', `${a.length} ranges became ${out.length}.`, I('sorted ranges', a, { max: mx, mark: rng(0, a.length - 1, 'seen') }), I('merged', out, { max: mx, mark: rng(0, out.length - 1, 'ok') }));
    return [f.frames, out];
  } },

{ id: 'erase-overlap', p: 'intervals', lc: 435, lvl: 'Medium', title: 'Non-overlapping Intervals', fn: 'eraseOverlapIntervals',
  ask: 'Remove as few ranges as possible so that no two ranges overlap. Return how many you removed. Touching ends are fine.',
  args: [{ k: 'intervals', t: 'int[][]', v: [[1, 5], [2, 3], [3, 6], [6, 8], [7, 9]], max: 8, lo: 0, hi: 30 }], ret: 'int',
  check: (a) => a.some((x) => x.length !== 2 || x[0] >= x[1]) && 'Each interval needs start < end. Example: [[1,5],[2,3]]',
  tests: [[[[1, 2], [1, 2], [1, 2]]], [[[1, 2], [2, 3]]]],
  spot: 'Keep as many ranges as possible with no clash. Sort by end, not by start.',
  idea: 'One meeting room, many requests. Always accept the meeting that finishes first. It leaves the most free time for the others.',
  brute: ['Try every way to remove ranges.', 'O(2ⁿ)'], time: 'O(n log n)', space: 'O(1)',
  traps: ['Sorting by start can keep one very long range that blocks many short ones.', 'A range that starts exactly when the last one ends is not an overlap here.'],
  next: 'Same idea: Minimum Number of Arrows to Burst Balloons (LeetCode 452).',
  js: `function eraseOverlapIntervals(intervals) {
  intervals.sort((a, b) => a[1] - b[1]); @@sort
  let end = -Infinity, removed = 0; @@init
  for (const [s, e] of intervals) {
    if (s >= end) end = e; @@keep
    else removed++; @@drop
  }
  return removed; @@done
}`,
  py: `def eraseOverlapIntervals(intervals):
    intervals.sort(key=lambda x: x[1]) @@sort
    end, removed = float("-inf"), 0 @@init
    for s, e in intervals:
        if s >= end: @@keep
            end = e
        else: @@drop
            removed += 1
    return removed @@done`,
  java: `public int eraseOverlapIntervals(int[][] intervals) {
    Arrays.sort(intervals, (a, b) -> a[1] - b[1]); @@sort
    int end = Integer.MIN_VALUE, removed = 0; @@init
    for (int[] r : intervals) {
        if (r[0] >= end) end = r[1]; @@keep
        else removed++; @@drop
    }
    return removed; @@done
}`,
  run(x) {
    const f = rec(), a = x.map((r) => [...r]).sort((p, q) => p[1] - q[1]), m = {}; let end = -Infinity, removed = 0;
    f('sort', 'Sort by end time. The one that finishes first comes first.', I('ranges', a));
    f('init', 'Nothing is kept yet.', I('ranges', a), V({ end: 'none', removed }));
    a.forEach(([s, e], i) => {
      if (s >= end) { const o = end; end = e; m[i] = 'ok'; f('keep', `[${s}, ${e}] ${o === -Infinity ? 'is the first to finish' : `starts at ${s}, not before ${o}`}. Keep it. The room is busy until ${e}.`, I('ranges', a, { mark: { ...m }, line: end }), V({ end, removed })); }
      else { removed++; m[i] = 'dead'; f('drop', `[${s}, ${e}] starts at ${s}, but the room is busy until ${end}. Remove it. It ends later, so it is the worse one to keep.`, I('ranges', a, { mark: { ...m, [i]: 'a' }, line: end }), V({ end, removed })); }
    });
    f('done', `Removed ${removed}. The green ones do not clash.`, I('ranges', a, { mark: m }), V({ removed }));
    return [f.frames, removed];
  } },

{ id: 'max-depth', p: 'tree-dfs', lc: 104, lvl: 'Easy', title: 'Maximum Depth of a Tree', fn: 'maxDepth',
  ask: 'Return how many levels the tree has, counted from the root down to the deepest leaf.',
  args: [{ k: 'root', t: 'tree', v: [3, 9, 20, null, null, 15, 7], max: 31 }], ret: 'int',
  tests: [[[]], [[1, null, 2]], [[1, 2, 3, 4]]],
  spot: 'The depth of a node depends on its children. Children answer first, then the parent.',
  idea: 'Each node asks its two children: "how deep are you?" It takes the bigger answer and adds 1 for itself.',
  brute: ['Write out every path from root to leaf and measure it.', 'O(n · height)'], time: 'O(n)', space: 'O(height)',
  traps: ['An empty node returns 0, not 1.', 'Very deep trees can overflow the call stack. Then use BFS.'],
  next: 'Use the same idea for "is it balanced" (110) and "diameter" (543).',
  js: `function maxDepth(root) {
  if (!root) return 0; @@empty
  const left = maxDepth(root.left); @@left
  const right = maxDepth(root.right); @@right
  return 1 + Math.max(left, right); @@ret
}`,
  py: `def maxDepth(root):
    if not root: @@empty
        return 0
    left = maxDepth(root.left) @@left
    right = maxDepth(root.right) @@right
    return 1 + max(left, right) @@ret`,
  java: `public int maxDepth(TreeNode root) {
    if (root == null) return 0; @@empty
    int left = maxDepth(root.left); @@left
    int right = maxDepth(root.right); @@right
    return 1 + Math.max(left, right); @@ret
}`,
  run(arr) {
    const f = rec(), t = slots(arr), note = {}, done = {}, st = [];
    const p = (m = {}) => [T('tree', t, { mark: { ...done, ...Object.fromEntries(st.map((s) => [s, 'b'])), ...m }, note }), S('call stack', st.map((s) => t[s]))];
    const go = (i) => {
      if (!has(t, i)) return 0;
      st.push(i);
      f('left', `At ${t[i]}. Ask the left child first. ${has(t, 2 * i + 1) ? `Go down to ${t[2 * i + 1]}.` : 'There is none, so the answer is 0.'}`, ...p({ [i]: 'cur' }));
      const l = go(2 * i + 1);
      f('right', `Back at ${t[i]}. Left says ${l}. Now ask the right child. ${has(t, 2 * i + 2) ? `Go down to ${t[2 * i + 2]}.` : 'There is none, so the answer is 0.'}`, ...p({ [i]: 'cur' }));
      const r = go(2 * i + 2), d = 1 + Math.max(l, r);
      note[i] = d; f('ret', `${t[i]} has left = ${l} and right = ${r}. It returns 1 + ${Math.max(l, r)} = ${d}.`, ...p({ [i]: 'ok' }));
      done[i] = 'ok'; st.pop(); return d;
    };
    if (!t.length) { f('empty', 'The tree is empty. Depth is 0.', S('call stack', [])); return [f.frames, 0]; }
    f('empty', 'Start at the root. An empty place returns 0.', T('tree', t));
    const d = go(0);
    f('ret', `The root returned ${d}. The tree has ${d} level${d > 1 ? 's' : ''}.`, T('tree', t, { mark: done, note }));
    return [f.frames, d];
  } },

{ id: 'validate-bst', p: 'tree-dfs', lc: 98, lvl: 'Medium', title: 'Validate Binary Search Tree', fn: 'isValidBST',
  ask: 'In a binary search tree, every value in the left subtree is smaller than the node, and every value in the right subtree is bigger. Check if the tree follows this rule.',
  args: [{ k: 'root', t: 'tree', v: [8, 4, 12, 2, 6, 10, 14], max: 31 }], ret: 'boolean',
  tests: [[[5, 1, 4, null, null, 3, 6]], [[5, 4, 6, null, null, 3, 7]], [[2, 2]]],
  spot: 'A rule that every node must follow, and the rule comes from all its ancestors. Pass limits down.',
  idea: 'Each step down makes the allowed range smaller. Go left: the parent becomes the upper limit. Go right: the parent becomes the lower limit.',
  brute: ['For each node, check all values in both subtrees.', 'O(n²)'], time: 'O(n)', space: 'O(height)',
  traps: ['Checking only the direct children is wrong. In 5, 4, 6, -, -, 3, 7 the 3 is fine for its parent 6 but wrong for the root 5.', 'Equal values are not allowed.', 'In Java use long limits, because a node can hold the smallest int.'],
  next: 'Other way: an inorder walk of a BST gives sorted values. Check that each value is bigger than the last.',
  js: `function isValidBST(root, lo = -Infinity, hi = Infinity) {
  if (!root) return true; @@empty
  if (root.val <= lo || root.val >= hi) return false; @@check,bad
  return isValidBST(root.left, lo, root.val) @@left
      && isValidBST(root.right, root.val, hi); @@right
}`,
  py: `def isValidBST(root, lo=float("-inf"), hi=float("inf")):
    if not root: @@empty
        return True
    if not lo < root.val < hi: @@check
        return False @@bad
    return (isValidBST(root.left, lo, root.val) @@left
            and isValidBST(root.right, root.val, hi)) @@right`,
  java: `public boolean isValidBST(TreeNode root) {
    return ok(root, Long.MIN_VALUE, Long.MAX_VALUE);
}
boolean ok(TreeNode node, long lo, long hi) {
    if (node == null) return true; @@empty
    if (node.val <= lo || node.val >= hi) return false; @@check,bad
    return ok(node.left, lo, node.val) @@left
        && ok(node.right, node.val, hi); @@right
}`,
  run(arr) {
    const f = rec(), t = slots(arr), done = {}, note = {};
    const s = (x) => (x === -Infinity ? '−∞' : x === Infinity ? '∞' : x);
    const go = (i, lo, hi, tag) => {
      if (!has(t, i)) return true;
      note[i] = `${s(lo)}…${s(hi)}`;
      const v = V({ 'must be above': s(lo), 'must be below': s(hi) });
      const good = t[i] > lo && t[i] < hi;
      if (!good) { f('bad', `${t[i]} must be between ${s(lo)} and ${s(hi)}. It is not! The tree breaks the rule.`, T('tree', t, { mark: { ...done, [i]: 'a' }, note }), v); return false; }
      f('check', `${t[i]} must be between ${s(lo)} and ${s(hi)}. Yes.`, T('tree', t, { mark: { ...done, [i]: 'cur' }, note }), v);
      done[i] = 'ok';
      if (has(t, 2 * i + 1)) f('left', `Go left. Everything there must be below ${t[i]}.`, T('tree', t, { mark: { ...done, [2 * i + 1]: 'b' }, note }), V({ 'must be above': s(lo), 'must be below': t[i] }));
      if (!go(2 * i + 1, lo, t[i])) return false;
      if (has(t, 2 * i + 2)) f('right', `Go right from ${t[i]}. Everything there must be above ${t[i]}.`, T('tree', t, { mark: { ...done, [2 * i + 2]: 'b' }, note }), V({ 'must be above': t[i], 'must be below': s(hi) }));
      return go(2 * i + 2, t[i], hi);
    };
    f('empty', 'The root can be anything: between −∞ and ∞. The limits get tighter as we go down.', T('tree', t));
    const r = go(0, -Infinity, Infinity);
    f(r ? 'right' : 'bad', r ? 'Every node is inside its limits. This is a valid BST.' : 'One wrong node is enough. Return false.', T('tree', t, { mark: done, note }));
    return [f.frames, r];
  } },

{ id: 'lca', p: 'tree-dfs', lc: 236, lvl: 'Medium', title: 'Lowest Common Ancestor', fn: 'lowestCommonAncestor',
  ask: 'Given two nodes p and q in a tree, find the lowest node that has both of them below it. A node can be its own ancestor.',
  args: [{ k: 'root', t: 'tree', v: [3, 5, 1, 6, 2, 0, 8], max: 31 }, { k: 'p', t: 'node', v: 6 }, { k: 'q', t: 'node', v: 2 }], ret: 'node',
  check: (a, p, q) => (new Set(a.filter((x) => x != null)).size !== a.filter((x) => x != null).length ? 'All values in the tree must be different.' : (!a.includes(p) || !a.includes(q) || p === q) && 'p and q must be two different values that are in the tree.'),
  tests: [[[3, 5, 1, 6, 2, 0, 8], 5, 1], [[3, 5, 1, 6, 2, 0, 8], 5, 2]],
  spot: 'Each subtree can answer "I have p or q". The node that hears yes from both sides is the answer.',
  idea: 'Two cousins look for their closest common relative. Each branch of the family reports what it found. The first person who gets a "found" from both sides is the one.',
  brute: ['Write the path from the root to each node, then compare the paths.', 'O(n) time, O(n) space'], time: 'O(n)', space: 'O(height)',
  traps: ['When you find p, return at once. If q is below p, then p is the answer anyway.', 'This assumes both nodes are in the tree.'],
  next: 'If the tree is a BST it is easier. Go left or right by value until p and q split.',
  js: `function lowestCommonAncestor(root, p, q) {
  if (!root) return null; @@empty
  if (root === p || root === q) return root; @@hit
  const left = lowestCommonAncestor(root.left, p, q); @@left
  const right = lowestCommonAncestor(root.right, p, q); @@right
  if (left && right) return root; @@both
  return left || right; @@one
}`,
  py: `def lowestCommonAncestor(root, p, q):
    if not root: @@empty
        return None
    if root is p or root is q: @@hit
        return root
    left = lowestCommonAncestor(root.left, p, q) @@left
    right = lowestCommonAncestor(root.right, p, q) @@right
    if left and right: @@both
        return root
    return left or right @@one`,
  java: `public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
    if (root == null) return null; @@empty
    if (root == p || root == q) return root; @@hit
    TreeNode left = lowestCommonAncestor(root.left, p, q); @@left
    TreeNode right = lowestCommonAncestor(root.right, p, q); @@right
    if (left != null && right != null) return root; @@both
    return left != null ? left : right; @@one
}`,
  run(arr, p, q) {
    const f = rec(), t = slots(arr), note = {}, m = {}, st = [];
    const pic = (x = {}) => T('tree', t, { mark: { ...m, ...x }, note });
    const v = () => V({ p, q });
    f('empty', `Find the lowest node above both ${p} and ${q}.`, pic({ [t.indexOf(p)]: 'a', [t.indexOf(q)]: 'b' }), v());
    const go = (i) => {
      if (!has(t, i)) return null;
      if (t[i] === p || t[i] === q) { note[i] = t[i]; m[i] = t[i] === p ? 'a' : 'b'; f('hit', `${t[i]} is one of the two. Report it up. No need to look below it.`, pic({ [i]: 'ok' }), v()); return t[i]; }
      f('left', `At ${t[i]}. Ask the left side${has(t, 2 * i + 1) ? '' : ' (empty, so nothing)'}.`, pic({ [i]: 'cur' }), v());
      const l = go(2 * i + 1);
      f('right', `At ${t[i]}. Left found ${l ?? 'nothing'}. Ask the right side${has(t, 2 * i + 2) ? '' : ' (empty, so nothing)'}.`, pic({ [i]: 'cur' }), v());
      const r = go(2 * i + 2);
      if (l !== null && r !== null) { note[i] = t[i]; f('both', `${t[i]} hears from both sides: ${l} on the left, ${r} on the right. So ${t[i]} is the answer.`, pic({ [i]: 'ok' }), v()); m[i] = 'ok'; return t[i]; }
      const o = l ?? r; note[i] = o ?? 'none'; m[i] = 'seen';
      f('one', o === null ? `${t[i]} found nothing on both sides. Report nothing.` : `${t[i]} heard only from one side. Pass ${o} up.`, pic({ [i]: 'cur' }), v());
      return o;
    };
    const r = go(0);
    f(r === p || r === q ? 'hit' : 'both', `The lowest common ancestor is ${r}.`, pic({ [t.indexOf(r)]: 'ok' }), v());
    return [f.frames, r];
  } },

{ id: 'level-order', p: 'tree-bfs', lc: 102, lvl: 'Medium', title: 'Level Order Traversal', fn: 'levelOrder',
  ask: 'Return the values of the tree level by level, from left to right. Each level is its own list.',
  args: [{ k: 'root', t: 'tree', v: [3, 9, 20, 4, null, 15, 7], max: 31 }], ret: 'List<List<Integer>>',
  tests: [[[]], [[1]], [[1, 2, 3, 4, null, null, 5]]],
  spot: '"Level by level" is the name of BFS. Use a queue.',
  idea: 'The queue holds one full level. Take them all out, and while doing that, their children line up behind them. Now the queue holds the next level.',
  brute: ['Find the height, then walk the full tree once for each level.', 'O(n · height)'], time: 'O(n)', space: 'O(width)',
  traps: ['Save the queue size before the inner loop. The queue grows while you work.', 'In JavaScript, shift() is slow for big queues. Building a new array for each level is faster.'],
  next: 'Zigzag order (103), average of levels (637), and minimum depth (111) are small changes to this code.',
  js: `function levelOrder(root) {
  if (!root) return []; @@empty
  const out = [];
  let queue = [root]; @@init
  while (queue.length) {
    const level = [], next = []; @@level
    for (const node of queue) {
      level.push(node.val); @@take
      if (node.left) next.push(node.left); @@kids
      if (node.right) next.push(node.right);
    }
    out.push(level); @@save
    queue = next;
  }
  return out; @@done
}`,
  py: `def levelOrder(root):
    if not root: @@empty
        return []
    out, queue = [], deque([root]) @@init
    while queue:
        level = [] @@level
        for _ in range(len(queue)):
            node = queue.popleft()
            level.append(node.val) @@take
            if node.left: queue.append(node.left) @@kids
            if node.right: queue.append(node.right)
        out.append(level) @@save
    return out @@done`,
  java: `public List<List<Integer>> levelOrder(TreeNode root) {
    List<List<Integer>> out = new ArrayList<>();
    if (root == null) return out; @@empty
    Queue<TreeNode> queue = new LinkedList<>();
    queue.add(root); @@init
    while (!queue.isEmpty()) {
        List<Integer> level = new ArrayList<>(); @@level
        for (int size = queue.size(); size > 0; size--) {
            TreeNode node = queue.poll();
            level.add(node.val); @@take
            if (node.left != null) queue.add(node.left); @@kids
            if (node.right != null) queue.add(node.right);
        }
        out.add(level); @@save
    }
    return out; @@done
}`,
  run(arr) {
    const f = rec(), t = slots(arr), out = [], m = {}; let q = [0];
    if (!t.length) { f('empty', 'The tree is empty. Return an empty list.', S('queue', [], { dir: 'q' })); return [f.frames, []]; }
    const O = () => M('answer', out.map((l, i) => [`level ${i + 1}`, l.join(', ')]), `level ${out.length}`);
    const Q = (a) => S('queue (front is on the left)', a.map((i) => t[i]), { dir: 'q' });
    f('init', 'Put the root in the queue.', T('tree', t, { mark: { 0: 'b' } }), Q(q), O());
    while (q.length) {
      const level = [], size = q.length; let cur = [...q];
      f('level', `The queue has ${size} node${size > 1 ? 's' : ''}. That is one full level.`, T('tree', t, { mark: { ...m, ...Object.fromEntries(cur.map((i) => [i, 'b'])) } }), Q(cur), O());
      for (let k = 0; k < size; k++) {
        const i = cur.shift(), kids = [2 * i + 1, 2 * i + 2].filter((c) => has(t, c));
        level.push(t[i]); m[i] = 'ok';
        f('take', `Take ${t[i]} from the front. This level so far: ${level.join(', ')}.`, T('tree', t, { mark: { ...m, ...Object.fromEntries(cur.map((c) => [c, 'b'])), [i]: 'cur' } }), Q(cur), O());
        if (kids.length) { cur.push(...kids); f('kids', `Its child${kids.length > 1 ? 'ren' : ''} ${kids.map((c) => t[c]).join(' and ')} go${kids.length > 1 ? '' : 'es'} to the back of the queue.`, T('tree', t, { mark: { ...m, ...Object.fromEntries(cur.map((c) => [c, 'b'])), [i]: 'cur' } }), Q(cur), O()); }
      }
      out.push(level); q = cur;
      f('save', `Level ${out.length} is complete.`, T('tree', t, { mark: { ...m, ...Object.fromEntries(q.map((c) => [c, 'b'])) } }), Q(q), O());
    }
    f('done', `The queue is empty. The tree has ${out.length} levels.`, T('tree', t, { mark: m }), O());
    return [f.frames, out];
  } },

{ id: 'right-side-view', p: 'tree-bfs', lc: 199, lvl: 'Medium', title: 'Right Side View of a Tree', fn: 'rightSideView',
  ask: 'Imagine you stand on the right side of the tree. Return the values you can see, from top to bottom.',
  args: [{ k: 'root', t: 'tree', v: [1, 2, 3, null, 5, null, 4, 7], max: 31 }], ret: 'List<Integer>',
  tests: [[[]], [[1, 2]], [[1, 2, 3, 4]]],
  spot: 'One answer for each level: the last node. So go level by level.',
  idea: 'From the right side, each level hides behind its last node. So do BFS and keep only the last value of every level.',
  brute: ['Do full level order, store everything, then pick the last ones.', 'O(n)'], time: 'O(n)', space: 'O(width)',
  traps: ['Following only right children is wrong. If the right side is short, you can see a node from the left side.'],
  next: 'Can you do it with DFS? Visit the right child first, and take the first node you meet at each depth.',
  js: `function rightSideView(root) {
  const out = [];
  let queue = root ? [root] : []; @@init
  while (queue.length) {
    out.push(queue.at(-1).val); @@see
    const next = [];
    for (const node of queue) {
      if (node.left) next.push(node.left); @@kids
      if (node.right) next.push(node.right);
    }
    queue = next;
  }
  return out; @@done
}`,
  py: `def rightSideView(root):
    out = []
    queue = [root] if root else [] @@init
    while queue:
        out.append(queue[-1].val) @@see
        nxt = []
        for node in queue:
            if node.left: nxt.append(node.left) @@kids
            if node.right: nxt.append(node.right)
        queue = nxt
    return out @@done`,
  java: `public List<Integer> rightSideView(TreeNode root) {
    List<Integer> out = new ArrayList<>();
    List<TreeNode> queue = new ArrayList<>();
    if (root != null) queue.add(root); @@init
    while (!queue.isEmpty()) {
        out.add(queue.get(queue.size() - 1).val); @@see
        List<TreeNode> next = new ArrayList<>();
        for (TreeNode node : queue) {
            if (node.left != null) next.add(node.left); @@kids
            if (node.right != null) next.add(node.right);
        }
        queue = next;
    }
    return out; @@done
}`,
  run(arr) {
    const f = rec(), t = slots(arr), out = [], m = {}; let q = t.length ? [0] : [];
    const p = (x = {}) => [T('tree', t, { mark: { ...m, ...x } }), S('this level', q.map((i) => t[i]), { dir: 'q', mark: x.last ? { [q.length - 1]: 'ok' } : {} }), A('what we see', out)];
    f('init', q.length ? 'Start with the first level: only the root.' : 'The tree is empty. There is nothing to see.', ...p());
    while (q.length) {
      const last = q.at(-1); out.push(t[last]);
      f('see', `The last node on this level is ${t[last]}. It hides the others, so we see ${t[last]}.`, ...p({ ...Object.fromEntries(q.map((i) => [i, 'b'])), [last]: 'ok', last: true }));
      q.forEach((i) => { m[i] = 'seen'; }); m[last] = 'ok';
      q = q.flatMap((i) => [2 * i + 1, 2 * i + 2]).filter((c) => has(t, c));
      if (q.length) f('kids', `Collect all children from left to right: ${q.map((i) => t[i]).join(', ')}. This is the next level.`, ...p(Object.fromEntries(q.map((i) => [i, 'b']))));
    }
    f('done', `From the right side you see: ${out.join(', ') || 'nothing'}.`, T('tree', t, { mark: m }), A('what we see', out, { mark: rng(0, out.length - 1, 'ok') }));
    return [f.frames, out];
  } },

{ id: 'kth-largest', p: 'heap', lc: 215, lvl: 'Medium', title: 'Kth Largest Element', fn: 'findKthLargest', heap: true,
  ask: 'Return the kth largest number in an unsorted array. For example, k = 2 means the second biggest.',
  args: [{ k: 'nums', t: 'int[]', v: [3, 2, 1, 5, 6, 4], max: 12 }, { k: 'k', t: 'int', v: 3, lo: 1, hi: 12 }], ret: 'int',
  check: (a, k) => k > a.length && 'k cannot be bigger than the array.',
  tests: [[[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], [[1], 1]],
  spot: '"Kth largest". Keep K items in a min-heap, and the smallest of them is the answer.',
  idea: 'A club with K seats for the biggest numbers. The smallest member sits at the door. When someone bigger comes, the one at the door leaves.',
  brute: ['Sort everything.', 'O(n log n)'], time: 'O(n log k)', space: 'O(k)',
  traps: ['It feels backwards, but for the K largest you need a min-heap. You want to remove the smallest quickly.'],
  next: 'Quickselect gives O(n) on average. Be ready to explain it: partition like quicksort, but go into one side only.',
  js: `function findKthLargest(nums, k) {
  const heap = new MinHeap(); @@init
  for (const x of nums) {
    heap.push(x); @@push
    if (heap.size > k) heap.pop(); @@pop
  }
  return heap.top; @@done
}`,
  py: `def findKthLargest(nums, k):
    heap = [] @@init
    for x in nums:
        heapq.heappush(heap, x) @@push
        if len(heap) > k: @@pop
            heapq.heappop(heap)
    return heap[0] @@done`,
  java: `public int findKthLargest(int[] nums, int k) {
    PriorityQueue<Integer> heap = new PriorityQueue<>(); @@init
    for (int x : nums) {
        heap.add(x); @@push
        if (heap.size() > k) heap.poll(); @@pop
    }
    return heap.peek(); @@done
}`,
  run(a, k) {
    const f = rec(), h = [];
    const p = (i, m = {}) => [A('nums', a, { ptr: { x: i }, mark: { ...rng(0, i - 1, 'seen'), [i]: 'cur' } }), T('min-heap (smallest on top)', h, { mark: m }), V({ k, size: h.length })];
    const sw = (i, j) => { [h[i], h[j]] = [h[j], h[i]]; };
    f('init', `An empty min-heap. It will hold the ${k} biggest numbers we have seen.`, A('nums', a), V({ k, size: 0 }));
    a.forEach((x, i) => {
      h.push(x); let c = h.length - 1;
      f('push', `Add ${x} at the bottom of the heap.`, ...p(i, { [c]: 'cur' }));
      while (c && h[(c - 1) >> 1] > h[c]) { const q = (c - 1) >> 1; f('push', `${h[c]} is smaller than its parent ${h[q]}. Swap them.`, ...p(i, { [c]: 'cur', [q]: 'a' })); sw(c, q); c = q; }
      if (h.length > k) {
        f('pop', `Now ${h.length} numbers, but only ${k} seats. The smallest is ${h[0]}. It must leave.`, ...p(i, { 0: 'a' }));
        const last = h.pop(); if (h.length) h[0] = last; c = 0;
        for (;;) { let s = c; for (const q of [2 * c + 1, 2 * c + 2]) if (q < h.length && h[q] < h[s]) s = q; if (s === c) break; f('pop', `The last item ${h[c]} moved to the top. Its child ${h[s]} is smaller, so swap.`, ...p(i, { [c]: 'cur', [s]: 'b' })); sw(c, s); c = s; }
        f('pop', `The heap again holds the ${k} biggest so far.`, ...p(i, { 0: 'b' }));
      }
    });
    f('done', `The heap holds the ${k} biggest numbers. The smallest of them is on top: ${h[0]}. That is the answer.`, A('nums', a), T('min-heap (smallest on top)', h, { mark: { 0: 'ok' } }), V({ k }));
    return [f.frames, h[0]];
  } },

{ id: 'top-k-frequent', p: 'heap', lc: 347, lvl: 'Medium', title: 'Top K Frequent Elements', fn: 'topKFrequent', anyOrder: true, heap: true,
  ask: 'Return the k numbers that appear the most times. The order of the answer does not matter.',
  args: [{ k: 'nums', t: 'int[]', v: [4, 1, 1, 2, 2, 1, 4, 4, 4, 3], max: 14 }, { k: 'k', t: 'int', v: 2, lo: 1, hi: 14 }], ret: 'int[]',
  check: (a, k) => { const c = {}; a.forEach((x) => { c[x] = (c[x] || 0) + 1; }); const s = Object.values(c).sort((p, q) => q - p); return k > s.length ? `There are only ${s.length} different numbers. Choose a smaller k.` : s[k] === s[k - 1] && 'There is a tie at the cut, so the answer is not clear. Change k or the numbers.'; },
  tests: [[[1], 1], [[1, 1, 1, 2, 2, 3], 2]],
  spot: '"Top K most frequent" = count with a map, then keep the top K with a heap.',
  idea: 'Two known patterns joined. First count each number. Then run the "K seats" club, but the seat is given by count, not by value.',
  brute: ['Count, then sort all numbers by count.', 'O(n log n)'], time: 'O(n log k)', space: 'O(n)',
  traps: ['Compare by count inside the heap, but return the number itself.'],
  next: 'Can you do it in O(n)? Yes, with buckets: put each number in a bucket with index = its count.',
  js: `function topKFrequent(nums, k) {
  const count = new Map();
  for (const x of nums) count.set(x, (count.get(x) || 0) + 1); @@count
  const heap = new MinHeap((x) => count.get(x)); @@init
  for (const x of count.keys()) {
    heap.push(x); @@push
    if (heap.size > k) heap.pop(); @@pop
  }
  return heap.items; @@done
}`,
  py: `def topKFrequent(nums, k):
    count = Counter(nums) @@count
    heap = [] @@init
    for x, c in count.items():
        heapq.heappush(heap, (c, x)) @@push
        if len(heap) > k: @@pop
            heapq.heappop(heap)
    return [x for c, x in heap] @@done`,
  java: `public int[] topKFrequent(int[] nums, int k) {
    Map<Integer, Integer> count = new HashMap<>();
    for (int x : nums) count.merge(x, 1, Integer::sum); @@count
    PriorityQueue<Integer> heap = @@init
        new PriorityQueue<>((a, b) -> count.get(a) - count.get(b));
    for (int x : count.keySet()) {
        heap.add(x); @@push
        if (heap.size() > k) heap.poll(); @@pop
    }
    return heap.stream().mapToInt(x -> x).toArray(); @@done
}`,
  run(a, k) {
    const f = rec(), c = new Map(); let h = [];
    a.forEach((x, i) => { c.set(x, (c.get(x) || 0) + 1); f('count', `Count ${x}. Seen ${c.get(x)} time${c.get(x) > 1 ? 's' : ''}.`, A('nums', a, { ptr: { x: i }, mark: { ...rng(0, i - 1, 'seen'), [i]: 'cur' } }), M('number → count', c, x)); });
    const H = (m) => T('min-heap by count (number × count)', h.map((x) => `${x} ×${c.get(x)}`), { mark: m, wide: true });
    f('init', `Counting is done. Now a heap with ${k} seat${k > 1 ? 's' : ''}. The lowest count sits on top.`, M('number → count', c), V({ k }));
    const less = (i, j) => c.get(h[i]) < c.get(h[j]);
    for (const x of c.keys()) {
      h.push(x); let i = h.length - 1; while (i && less(i, (i - 1) >> 1)) { const q = (i - 1) >> 1; [h[i], h[q]] = [h[q], h[i]]; i = q; }
      f('push', `Add ${x}, which appears ${c.get(x)} time${c.get(x) > 1 ? 's' : ''}. The lowest count moves to the top.`, M('number → count', c, x), H({ [h.indexOf(x)]: 'cur' }), V({ k, size: h.length }));
      if (h.length > k) {
        const out = h[0];
        f('pop', `Too many. ${out} has the lowest count, so it leaves.`, M('number → count', c, out), H({ 0: 'a' }), V({ k, size: h.length }));
        const last = h.pop(); if (h.length) h[0] = last; i = 0;
        for (;;) { let s = i; for (const q of [2 * i + 1, 2 * i + 2]) if (q < h.length && less(q, s)) s = q; if (s === i) break; [h[i], h[s]] = [h[s], h[i]]; i = s; }
        f('pop', `${h.join(' and ')} stay${h.length > 1 ? '' : 's'}.`, M('number → count', c), H({}), V({ k, size: h.length }));
      }
    }
    f('done', `The most frequent: ${h.join(', ')}.`, M('number → count', c), H(rng(0, h.length - 1, 'ok')));
    return [f.frames, h];
  } },
];
