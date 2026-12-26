import { useState } from 'react';
const L = (n) => Math.max(1, Math.ceil(Math.log2(n)));
const R = [
  ['O(1)', 'Same work for any size', 'Read one item, look in a map', () => 1],
  ['O(log n)', 'Halve the work each time', 'Binary search', (n) => L(n)],
  ['O(n)', 'Touch each item once', 'Two pointers, sliding window', (n) => n],
  ['O(n log n)', 'Sort, then walk', 'Merge intervals', (n) => n * L(n)],
  ['O(n²)', 'Compare every pair', 'Two loops, most slow ways', (n) => n * n],
  ['O(2ⁿ)', 'Every yes/no choice', 'Subsets', (n) => 2 ** n],
];
const N = [5, 10, 20, 50, 100, 1000, 10000, 100000, 1000000];
const num = (x) => (x < 1e6 ? x.toLocaleString('en-IN') : x < 1e15 ? `${+(x / 10 ** Math.floor(Math.log10(x))).toFixed(1)} × 10^${Math.floor(Math.log10(x))}` : 'too big to matter');
const time = (x) => { const s = x / 1e8; return s < 0.001 ? 'instant' : s < 1 ? `${Math.max(1, Math.round(s * 1000))} ms` : s < 100 ? `${Math.round(s)} s` : s < 7200 ? `${Math.round(s / 60)} min` : s < 86400 * 3 ? `${Math.round(s / 3600)} hours` : s < 86400 * 700 ? `${Math.round(s / 86400)} days` : 'years'; };
export default function Basics() {
  const [k, setK] = useState(4), n = N[k];
  return (
    <main className="doc">
      <h1>Big O in five minutes</h1>
      <p className="lead">Big O answers one question: when the input gets bigger, how fast does the work grow?</p>
      <p>Finding one name in a class list of 50 is easy. In a list of 10 lakh names, checking one by one is slow, but opening the middle page again and again needs only about 20 looks. The list is the same. The way of searching is different. Big O gives a name to that difference.</p>
      <h2>Move the slider and compare</h2>
      <label className="nsl">Input size n = <b>{n.toLocaleString('en-IN')}</b><input type="range" min="0" max={N.length - 1} value={k} onChange={(e) => setK(+e.target.value)} aria-valuetext={String(n)} /></label>
      <div className="tw"><table className="bigo"><thead><tr><th>Name</th><th>Meaning</th><th>Steps</th><th>Time*</th></tr></thead><tbody>{R.map(([a, b, c, fn]) => { const v = fn(n), t = v / 1e8; return <tr key={a}><th>{a}</th><td>{b}<small>{c}</small></td><td>{num(v)}</td><td className={t > 5 ? 'bad' : t > 0.5 ? 'mid' : 'good'}>{time(v)}</td></tr>; })}</tbody></table></div>
      <p className="fine">*At about 10 crore (100 million) simple steps in one second. Real time depends on the computer and language.</p>
      <h2>Read the limits before you code</h2>
      <p>Interview questions often tell you the biggest n. It is a hint about which method will pass.</p>
      <div className="tw"><table className="bigo"><thead><tr><th>If n is up to</th><th>You can use</th><th>Think of</th></tr></thead><tbody>
        <tr><th>10 to 20</th><td>O(2ⁿ), O(n!) for about 10</td><td><a href="#/pattern/backtracking">Backtracking</a></td></tr>
        <tr><th>1,000</th><td>O(n²)</td><td><a href="#/pattern/dp-2d">DP on a grid</a></td></tr>
        <tr><th>1,00,000</th><td>O(n log n)</td><td>Sorting, <a href="#/pattern/heap">heap</a>, <a href="#/pattern/intervals">intervals</a></td></tr>
        <tr><th>10,00,000</th><td>O(n)</td><td><a href="#/pattern/hashing">Hashing</a>, <a href="#/pattern/sliding-window">sliding window</a></td></tr>
        <tr><th>100 crore</th><td>O(log n)</td><td><a href="#/pattern/binary-search">Binary search</a></td></tr></tbody></table></div>
      <h2>How to use this site</h2>
      <ol className="steps"><li>Read the question. Think for two minutes. Do not press play yet.</li><li>Play it once and only watch the board.</li><li>Step through it again and follow the yellow line in the code.</li><li>Turn on "Guess first" and explain each step in your own words.</li><li>Close the page and write the code yourself.</li></ol>
      <p><a className="btn" href="#/pattern/hashing">Start with the first pattern</a></p>
    </main>);
}
