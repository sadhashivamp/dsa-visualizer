export const patterns = [
  { id: 'hashing', name: 'Hashing', glyph: ['s..s', 'yy  ', 'pp  '],
    short: 'Remember what you have seen, so you never search twice.',
    story: 'At a wedding cloakroom you get token 27. When you come back, nobody checks every bag. They go straight to shelf 27. A hash map is that shelf: give it a key, get the value in one step.',
    how: ['Decide what question you keep asking ("have I seen this number?").', 'Make that thing the key of a map or set.', 'Walk the array once. Ask the map first, then store the current item.'],
    clues: ['find a pair or duplicate in an unsorted array', 'count how many times', 'group things that are the same', 'must be O(n)'],
    template: `seen = empty map
for each item x:
    if the thing x needs is in seen:
        answer found
    put x in seen` },
  { id: 'two-pointers', name: 'Two pointers', glyph: ['p....s', ' p..s ', '  ps  '],
    short: 'Two fingers on the array. Every move rules something out.',
    story: 'Two people search a sorted bookshelf, one from each end, walking towards each other. Each time they compare, one of them can safely step forward, because the books behind can never be the answer.',
    how: ['Sort the array if it is not sorted (and if order does not matter).', 'Put L at the start and R at the end.', 'Compare. Move the pointer that cannot be part of a better answer.', 'Stop when they meet.'],
    clues: ['array is sorted', 'find a pair or triplet with a sum', 'compare from both ends', 'do it without extra space'],
    template: `L = 0, R = last index
while L < R:
    look at a[L] and a[R]
    if good: save the answer
    move L right  OR  move R left` },
  { id: 'sliding-window', name: 'Sliding window', glyph: ['yyy...', '.yyy..', '..yyy.'],
    short: 'Slide a frame over the array instead of starting again.',
    story: 'You look out of a train window. When the train moves, one tree leaves on the left and one new tree enters on the right. You do not need to look at the whole view again. Just update those two.',
    how: ['Grow the window by moving R.', 'Add the new item to your running total or count.', 'While the window breaks the rule, remove items from the left.', 'After each move, check if this window is the best one.'],
    clues: ['subarray or substring (side by side items)', 'longest / shortest / maximum of', 'size exactly k', 'at most / at least some limit'],
    template: `L = 0
for R in 0..n-1:
    add a[R] to the window
    while window breaks the rule:
        remove a[L]; L = L + 1
    update the best answer` },
  { id: 'prefix-sum', name: 'Prefix sum', glyph: ['y.....', 'yyy...', 'yyyyyy'],
    short: 'Save running totals, then any range is one subtraction.',
    story: 'Your bike shows total kilometres. To know how far today\'s ride was, you do not measure the road. You take the reading now minus the reading this morning.',
    how: ['Walk once and keep the total so far.', 'Sum of a middle part = total up to its end minus total before its start.', 'To count such parts, keep old totals in a map.'],
    clues: ['sum of a range', 'subarray sum equals k', 'numbers can be negative (sliding window fails)', 'everything except this item'],
    template: `total = 0
for each x:
    total = total + x
    need = total - k
    use what you stored about need
    store total` },
  { id: 'binary-search', name: 'Binary search', glyph: ['pyyyys', '...pys', '....y.'],
    short: 'Throw away half of the choices with each question.',
    story: 'Guess a number from 1 to 100. If I say "higher" after you guess 50, half of the numbers are gone. After 7 guesses you must have it. That works on arrays, and on answers too.',
    how: ['Set lo and hi around every possible answer.', 'Look at the middle.', 'Ask a yes/no question that tells you which half is useless.', 'Move lo or hi past the middle. Repeat.'],
    clues: ['array is sorted (or sorted then rotated)', 'must be O(log n)', 'minimum speed / size / days that still works', 'if x works, then everything bigger also works'],
    template: `lo = smallest, hi = biggest
while lo <= hi:
    mid = middle of lo and hi
    if mid is the answer: return it
    if answer is on the right: lo = mid + 1
    else: hi = mid - 1` },
  { id: 'linked-list', name: 'Linked list pointers', glyph: ['y.y.y', '     ', 'p..s.'],
    short: 'You only hold one node. Save the next one before you cut.',
    story: 'A treasure hunt: each slip of paper only tells you where the next slip is. If you throw away a slip before reading it, you lose the rest of the hunt.',
    how: ['Use names for the nodes you hold: prev, cur, next.', 'Before you change a link, save where it was pointing.', 'For loops, use a slow pointer (1 step) and a fast pointer (2 steps).', 'A dummy first node removes most special cases.'],
    clues: ['input is a linked list', 'reverse / merge / reorder', 'find a cycle or the middle', 'use O(1) space'],
    template: `prev = null, cur = head
while cur is not null:
    next = cur.next      (save it)
    change cur.next
    prev = cur
    cur = next` },
  { id: 'stack', name: 'Stack', glyph: ['  y ', '  p ', ' pp ', 'ppp '],
    short: 'The last thing you kept is the first thing you need.',
    story: 'A pile of plates. You add on top and take from the top. When a new item arrives, it only has to argue with the plate on top.',
    how: ['Push items that are still waiting for their answer.', 'When a new item comes, look at the top.', 'While the new item settles the top one, pop it and record the answer.', 'Push the new item.'],
    clues: ['matching pairs, nested things', 'next greater / next smaller', 'undo the most recent', 'how far until something bigger'],
    template: `stack = empty
for each item x:
    while stack not empty and x settles the top:
        pop it, record its answer
    push x` },
  { id: 'intervals', name: 'Intervals', glyph: ['yyy   ', '  pp  ', '   sss'],
    short: 'Sort the time slots first. Then only neighbours matter.',
    story: 'You arrange your meetings on a calendar in time order. Now to find a clash you only compare each meeting with the one just before it, not with the whole week.',
    how: ['Sort by start (to merge) or by end (to keep the most).', 'Hold the last interval you kept.', 'New one starts before the last one ends? They overlap.', 'Merge or drop. Otherwise keep it.'],
    clues: ['start and end times', 'overlap, merge, clash', 'meetings, bookings, ranges'],
    template: `sort intervals
last = first interval
for each next interval:
    if next.start <= last.end:
        overlap: merge or remove
    else:
        keep it, last = next` },
  { id: 'tree-dfs', name: 'Tree DFS', glyph: ['  y  ', ' y . ', 'y . .'],
    short: 'Trust the children to answer. Combine their answers.',
    story: 'The CEO wants the number of employees. She asks two managers. Each manager asks their own team. Nobody counts the full company. Everyone just adds up what came from below.',
    how: ['Decide what one node must return to its parent.', 'Write the empty-node answer (base case).', 'Ask left and right by calling the same function.', 'Combine the two answers and return.'],
    clues: ['depth, height, path in a tree', 'check a rule for every node', 'answer depends on left and right subtrees'],
    template: `solve(node):
    if node is empty: return base answer
    a = solve(node.left)
    b = solve(node.right)
    return combine(a, b, node)` },
  { id: 'tree-bfs', name: 'Tree BFS', glyph: ['  y  ', ' p p ', 's s s'],
    short: 'Visit the tree floor by floor using a queue.',
    story: 'A lift that opens on every floor. You greet everyone on floor 1, and they tell you who lives on floor 2. You finish one floor before going to the next.',
    how: ['Put the root in a queue.', 'Note the queue size. That is how many nodes are on this level.', 'Take out exactly that many, adding their children at the back.', 'One round of the loop = one level.'],
    clues: ['level by level', 'nearest / minimum depth', 'view from the side', 'zigzag order'],
    template: `queue = [root]
while queue is not empty:
    size = queue length
    repeat size times:
        node = take from front
        add its children to the back
    one level is done` },
  { id: 'heap', name: 'Heap (top K)', glyph: ['  y  ', ' p p ', 's s  '],
    short: 'Always know the smallest or biggest without full sorting.',
    story: 'A "top 3 scores" board in a game parlour. A new score only has to beat the lowest score on the board. You never sort all the scores ever played.',
    how: ['For the K biggest, keep a min-heap of size K.', 'Push each new item.', 'If the size goes over K, pop the smallest.', 'At the end the heap holds exactly the K biggest.'],
    clues: ['kth largest / smallest', 'top K / most frequent', 'data keeps coming (stream)', 'merge K sorted things'],
    template: `heap = empty min-heap
for each x:
    push x
    if heap size > K:
        pop the smallest
top of heap = Kth largest` },
  { id: 'backtracking', name: 'Backtracking', glyph: ['  y  ', ' y p ', 'm p p'],
    short: 'Try a choice, go deeper, then undo it and try the next.',
    story: 'You are in a maze with a chalk. At every turn you pick one path and mark it. Dead end? Walk back, rub off the mark, and pick the next path.',
    how: ['Ask: what is one decision I make at each step?', 'Make the choice (add it to the path).', 'Call the function for the next step.', 'Undo the choice, so the next option starts clean.'],
    clues: ['all combinations / subsets / permutations', 'generate every valid', 'place things with rules (queens, sudoku)', 'n is small (around 20 or less)'],
    template: `go(path):
    if path is complete: save a copy; return
    for each choice allowed now:
        add choice to path
        go(path)
        remove choice from path` },
  { id: 'graphs', name: 'Graphs and grids', glyph: ['yy..', 'y..p', '..pp'],
    short: 'Spread out from a place and mark where you have been.',
    story: 'Drop colour in water. It spreads to every place it can touch, and it never colours the same place twice. BFS spreads in rings. DFS runs down one path first.',
    how: ['Find the nodes, and what makes two nodes neighbours.', 'Start from a node and mark it visited at once.', 'Visit its unvisited neighbours (stack or recursion for DFS, queue for BFS).', 'Shortest steps? Use BFS. Order of tasks? Use topological sort.'],
    clues: ['grid with land / water / walls', 'connected groups', 'fewest steps, spreading over time', 'this must happen before that'],
    template: `mark start visited, put it in queue
while queue is not empty:
    node = take from front
    for each neighbour not visited:
        mark it visited
        add it to the queue` },
  { id: 'greedy', name: 'Greedy', glyph: ['...y..', '.yyy..', 'yyyyy.'],
    short: 'Take the best choice now, when it can never hurt later.',
    story: 'You are climbing with a bag. If the bag of old items pulls you down more than it helps, drop it and start fresh. You never regret dropping something with a negative value.',
    how: ['Find the one number you need to carry forward.', 'At each step update it with the best local choice.', 'Convince yourself that the choice is never bad later. This proof is what interviewers ask for.'],
    clues: ['maximum profit or sum in one pass', 'can you reach the end', 'best so far', 'local choice looks clearly best'],
    template: `carry = start value
best = start value
for each x:
    carry = best choice using x
    best = better of (best, carry)` },
  { id: 'dp-1d', name: 'DP on one line', glyph: ['yy....', '.pys..', '...pym'],
    short: 'Solve small versions first, save them, and build up.',
    story: 'What is 1+1+1+1+1? You say 5. Add one more "+1"? You say 6 at once, because you remembered 5. DP is only that: remember, do not recalculate.',
    how: ['Say in words what dp[i] means. This is the hardest and most important step.', 'Ask: what was the last choice? Write dp[i] using smaller answers.', 'Fill the first values by hand.', 'Fill the table from left to right.'],
    clues: ['how many ways', 'minimum or maximum cost', 'choices affect later choices', 'recursion repeats the same call'],
    template: `dp[0] = known answer
for i in 1..n:
    dp[i] = best of the choices,
            each using an older dp value
return dp[n]` },
  { id: 'dp-2d', name: 'DP on a grid', glyph: ['yyyy', 'y.p.', 'ypys'],
    short: 'When two things change, the table needs two directions.',
    story: 'A mileage chart in a road map: rows are cities, columns are cities, and each box is one answer. You fill a box by looking at boxes you already filled.',
    how: ['Name the two things that change (row and column, or position in each string).', 'Say what dp[r][c] means in words.', 'Fill the first row and first column.', 'Each other box uses the box above, left, or diagonal.'],
    clues: ['two strings compared', 'paths in a grid', 'items and a capacity', 'edit / match / common'],
    template: `fill first row and first column
for r in 1..rows:
    for c in 1..cols:
        dp[r][c] = combine(
            above, left, diagonal)
return last box` },
];
