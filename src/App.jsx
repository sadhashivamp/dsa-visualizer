import { useMemo, useState } from 'react';
import { patterns, problems, byId, patternById } from './data/index.js';
import Player, { usePlayer } from './ui/Player.jsx';
import Code from './ui/Code.jsx';
import { Legend } from './ui/Board.jsx';
import { useRoute, useStored } from './ui/hooks.js';
import Basics from './ui/Basics.jsx';
import Quiz from './ui/Quiz.jsx';

const REPO = 'https://github.com/sadhashivamp/dsa-visualizer';
const link = (p) => `#/problem/${p.id}`;
const Level = ({ l }) => <span className={`lvl ${l}`}>{l}</span>;
const Glyph = ({ g }) => { const w = Math.max(...g.map((r) => r.length)), o = (4 - g.length) / 2; return <svg className="glyph" viewBox={`0 0 ${w * 10} 40`} aria-hidden="true">{g.flatMap((row, y) => [...row].map((c, x) => c !== ' ' && <rect key={`${x},${y}`} x={x * 10 + 1} y={(y + o) * 10 + 1} width="8" height="8" className={`g-${c === '.' ? 'x' : c}`} />))}</svg>; };

function Home({ done }) {
  const [q, setQ] = useState(''), [lvl, setLvl] = useState('');
  const demo = byId['pair-sum-sorted'], frames = useMemo(() => demo.run([1, 3, 4, 6, 8, 11], 10)[0], [demo]);
  const pl = usePlayer(frames, true);
  const s = q.trim().toLowerCase();
  const rows = patterns.map((p) => { const hit = p.name.toLowerCase().includes(s); return [p, problems.filter((x) => x.p === p.id && (!lvl || x.lvl === lvl) && (hit || x.title.toLowerCase().includes(s) || String(x.lc) === s))]; }).filter(([, l]) => l.length);
  const next = problems.find((p) => !done[p.id]);
  const n = problems.filter((p) => done[p.id]).length;
  return (
    <main>
      <section className="hero">
        <div>
          <h1>Don't memorise the code. Watch it run.</h1>
          <p>{patterns.length} patterns and {problems.length} interview problems, played one step at a time in simple English. Change the input, press play, and see what every line does.</p>
          <p className="go">{next ? <a className="btn" href={link(next)}>{n ? 'Continue' : 'Start'} with {next.title}</a> : <a className="btn" href="#/quiz">All done. Test yourself</a>}<a href="#/basics">New to Big O? Read this first</a></p>
        </div>
        <Player pl={pl} small />
      </section>
      <section className="path">
        <div className="pathhead">
          <h2>Learn in this order</h2>
          <p>{n ? `${n} of ${problems.length} problems done.` : 'Each pattern uses ideas from the ones above it.'}</p>
          <div className="find"><input type="search" placeholder="Find a problem or LeetCode number" aria-label="Find a problem" value={q} onChange={(e) => setQ(e.target.value)} />
            <select aria-label="Difficulty" value={lvl} onChange={(e) => setLvl(e.target.value)}><option value="">All levels</option><option>Easy</option><option>Medium</option><option>Hard</option></select></div>
        </div>
        {rows.length ? <ol>{rows.map(([p, list]) => (
          <li key={p.id} className="row">
            <Glyph g={p.glyph} />
            <div><h3><a href={`#/pattern/${p.id}`}>{patterns.indexOf(p) + 1}. {p.name}</a></h3><p>{p.short}</p></div>
            <Problems list={list} done={done} />
          </li>))}</ol> : <p className="nohit">No problem matches. Try a shorter word, or set the level to "All levels".</p>}
      </section>
    </main>);
}
const Problems = ({ list, done }) => <ul className="plist">{list.map((x) => <li key={x.id}><a href={link(x)}><span className={`tick ${done[x.id] ? 'y' : ''}`} aria-label={done[x.id] ? 'Done' : 'Not done'} role="img" />{x.title}</a><Level l={x.lvl} /></li>)}</ul>;

function Pattern({ p, done }) {
  const i = patterns.indexOf(p), list = problems.filter((x) => x.p === p.id), nx = patterns[i + 1];
  return (
    <main className="doc">
      <p className="crumb"><a href="#/">All patterns</a></p>
      <header className="phead"><Glyph g={p.glyph} /><div><h1>{p.name}</h1><p className="lead">{p.short}</p></div></header>
      <div className="two">
        <section><h2>Think of it like this</h2><p>{p.story}</p>
          <h2>How it works</h2><ol className="steps">{p.how.map((h) => <li key={h}>{h}</li>)}</ol></section>
        <section><h2>Use it when the question says</h2><ul className="clues">{p.clues.map((c) => <li key={c}>{c}</li>)}</ul>
          <h2>The shape of the code</h2><pre className="tmpl">{p.template}</pre></section>
      </div>
      <section><h2>Watch these problems</h2><Problems list={list} done={done} /></section>
      {nx && <p className="after">Next pattern: <a href={`#/pattern/${nx.id}`}>{nx.name}</a></p>}
    </main>);
}

const HINT = { 'int[]': 'numbers with commas', list: 'numbers with commas', 'String[]': 'words with commas', tree: 'level by level, use null for a gap', 'int[][]': 'like [[1,2],[3,4]]', 'char[][]': 'rows of 0 and 1, separated by commas' };
const show = (t, v) => (['int[]', 'list', 'String[]'].includes(t) ? v.join(', ') : t === 'tree' ? v.map((x) => x ?? 'null').join(', ') : t === 'int[][]' ? JSON.stringify(v) : t === 'char[][]' ? v.map((r) => r.join('')).join(', ') : String(v));
function read(a, s) {
  const no = (m) => { throw new Error(`${a.k}: ${m}`); };
  const lo = a.lo ?? -99, hi = a.hi ?? 99, max = a.max ?? 12;
  const int = (x) => { const v = String(x).trim(); if (!/^-?\d+$/.test(v)) no(`"${v}" is not a whole number.`); if (+v < lo || +v > hi) no(`use numbers from ${lo} to ${hi}.`); return +v; };
  const parts = () => s.replace(/^\s*\[|\]\s*$/g, '').split(',').map((x) => x.trim()).filter((x) => x !== '');
  const size = (l) => { if (l.length > max) no(`use at most ${max}, so it fits on the board.`); return l; };
  if (a.t === 'int' || a.t === 'node') return int(s);
  if (a.t === 'String') { const v = s.trim(); if (v.length > max) no(`use at most ${max} letters.`); return v; }
  if (a.t === 'tree') return size(parts()).map((x) => (/^(null|none|-)$/i.test(x) ? null : int(x)));
  if (a.t === 'int[][]') { let v; try { v = JSON.parse(s); } catch { no(`write it like ${show(a.t, a.v)}`); } if (!Array.isArray(v) || (!v.length && !a.empty) || v.some((r) => !Array.isArray(r) || !r.length)) no(`write it like ${show(a.t, a.v)}`); size(v).forEach((r) => size(r)); return v.map((r) => r.map(int)); }
  if (a.t === 'char[][]') { const v = size(parts()).map((r) => [...r]); if (!v.length || v.some((r) => r.length !== v[0].length || r.length > max || r.some((c) => !/[01]/.test(c)))) no(`use rows of 0 and 1 with the same length (at most ${max}).`); return v; }
  const l = size(parts());
  if (!l.length && a.t !== 'list' && a.t !== 'String[]') no('type at least one number.');
  if (a.t === 'String[]') { if (!l.length) no('type at least one word.'); return l; }
  return l.map(int);
}

function Problem({ p, done, setDone, lang, setLang }) {
  const start = useMemo(() => p.args.map((a) => a.v), [p]);
  const [args, setArgs] = useState(start), [txt, setTxt] = useState(() => p.args.map((a) => show(a.t, a.v))), [err, setErr] = useState('');
  const frames = useMemo(() => p.run(...structuredClone(args))[0], [p, args]);
  const pl = usePlayer(frames);
  const run = (e) => {
    e.preventDefault();
    try { const v = p.args.map((a, i) => read(a, txt[i])); const c = p.check?.(...v); if (c) throw new Error(c); p.run(...structuredClone(v)); setArgs(v); setErr(''); } catch (x) { setErr(x.message); }
  };
  const reset = () => { setArgs(start); setTxt(p.args.map((a) => show(a.t, a.v))); setErr(''); };
  const pat = patternById[p.p], i = problems.indexOf(p), pr = problems[i - 1], nx = problems[i + 1], is = !!done[p.id];
  return (
    <main className="prob">
      <p className="crumb"><a href="#/">All patterns</a> / <a href={`#/pattern/${pat.id}`}>{pat.name}</a></p>
      <header><h1>{p.title}</h1><Level l={p.lvl} /></header>
      <p className="ask">{p.ask}</p>
      <div className="work">
        <div className="left">
          <Player pl={pl} />
          <Legend />
          <form className="inputs" onSubmit={run}>
            <h2>Try your own input</h2>
            <div>{p.args.map((a, k) => <label key={a.k} className={['int', 'node'].includes(a.t) ? 'n' : ''}><span>{a.k}{HINT[a.t] && <small>{HINT[a.t]}</small>}</span><input value={txt[k]} onChange={(e) => setTxt(txt.map((t, j) => (j === k ? e.target.value : t)))} spellCheck="false" autoCapitalize="off" autoComplete="off" /></label>)}
              <button className="btn">Watch it</button><button type="button" className="plain" onClick={reset}>Reset</button></div>
            {err && <p className="err" role="alert">{err}</p>}
          </form>
        </div>
        <Code p={p} tag={pl.frame.tag} lang={lang} setLang={setLang} />
      </div>
      <div className="two notes">
        <section><h2>The idea</h2><p>{p.idea}</p><h2>How to spot the pattern</h2><p>{p.spot}</p></section>
        <section><h2>Slow way and fast way</h2>
          <table><thead><tr><th /><th>Time</th><th>Space</th></tr></thead><tbody><tr><th>Slow: <span>{p.brute[0]}</span></th><td colSpan="2">{p.brute[1]}</td></tr><tr><th>Fast: <span>{pat.name}</span></th><td>{p.time}</td><td>{p.space}</td></tr></tbody></table>
          <h2>Common mistakes</h2><ul>{p.traps.map((t) => <li key={t}>{t}</li>)}</ul></section>
      </div>
      <section className="follow"><h2>What the interviewer asks next</h2><p>{p.next}</p></section>
      <div className="end">
        <button type="button" className={`btn ${is ? 'isdone' : ''}`} aria-pressed={is} onClick={() => setDone({ ...done, [p.id]: !is })}>{is ? 'Done' : 'Mark as done'}</button>
        <a href={`https://leetcode.com/problemset/?search=${p.lc}`} target="_blank" rel="noreferrer">Solve it on LeetCode (no. {p.lc})</a>
        <nav>{pr && <a href={link(pr)}>Previous: {pr.title}</a>}{nx && <a href={link(nx)}>Next: {nx.title}</a>}</nav>
      </div>
    </main>);
}

export default function App() {
  const [page, id] = useRoute();
  const [done, setDone] = useStored('done', {}), [lang, setLang] = useStored('lang', 'java');
  const [, setTheme] = useStored('theme', null);
  const flip = () => { const d = document.documentElement, now = d.dataset.theme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'), t = now === 'dark' ? 'light' : 'dark'; d.dataset.theme = t; setTheme(t); };
  const p = byId[id], pt = patternById[id];
  document.title = (page === 'problem' && p ? `${p.title}: ` : page === 'pattern' && pt ? `${pt.name}: ` : '') + 'Dry Run, DSA patterns you can watch';
  return (<>
    <header className="top"><a className="logo" href="#/"><img src="./favicon.svg" alt="" width="28" height="28" />Dry Run</a>
      <nav><a href="#/" aria-current={!page ? 'page' : undefined}>Patterns</a><a href="#/basics" aria-current={page === 'basics' ? 'page' : undefined}>Big O</a><a href="#/quiz" aria-current={page === 'quiz' ? 'page' : undefined}>Spot the pattern</a><button type="button" onClick={flip} aria-label="Switch between light and dark"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" /></svg></button></nav></header>
    {page === 'problem' && p ? <Problem key={p.id} p={p} done={done} setDone={setDone} lang={lang} setLang={setLang} /> : page === 'pattern' && pt ? <Pattern p={pt} done={done} /> : page === 'basics' ? <Basics /> : page === 'quiz' ? <Quiz /> : <Home done={done} />}
    <footer><p>Made by Sadha Shivam Pendem for freshers and developers preparing for product company interviews. <a href={REPO}>Code on GitHub</a></p><p>Your progress is saved only in this browser. Not connected with LeetCode.</p></footer>
  </>);
}
