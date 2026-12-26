# Dry Run: DSA patterns you can watch

Learn data structures and algorithms by watching every step, in simple English.

**Live site:** https://sadhashivamp.github.io/dsa-visualizer/

- 16 patterns in learning order, from hashing to 2D dynamic programming
- 43 interview problems, each with a step-by-step animation
- The running line is highlighted in JavaScript, Python and Java
- Change the input and watch your own example
- "Guess first" mode, a "Spot the pattern" quiz and a Big O page
- Progress is saved in the browser. No login.

## Run it

```bash
npm install
npm run dev
npm test        # runs every solution in JavaScript, Python and Java (needs python3 and a JDK)
npm run build
```

## Add a problem

Add one object to `src/data/p1.js`, `p2.js` or `p3.js`.

- `js`, `py`, `java`: the solution. End a line with `@@name` to give it a tag.
- `run(...input)`: solves the problem and calls `f(tag, caption, ...panels)` for every step. It returns `[frames, answer]`.
- Panels come from `src/data/kit.js`: array, map, stack, variables, list, tree, recursion tree, graph, grid, intervals.

Then run `npm test`. It checks that the animation and all three solutions give the same answer.

## Publish

`npm run build`, then push the `dist` folder to the `gh-pages` branch.

Made by Sadha Shivam Pendem.
