import { useMemo, useState } from 'react';
import { patterns, problems, patternById } from '../data/index.js';
const mix = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export default function Quiz() {
  const [round, setRound] = useState(0), [i, setI] = useState(0), [pick, setPick] = useState(null), [score, setScore] = useState(0);
  const qs = useMemo(() => mix(problems).slice(0, 10).map((p) => ({ p, opts: mix([p.p, ...mix(patterns.filter((x) => x.id !== p.p)).slice(0, 3).map((x) => x.id)]) })), [round]);
  const again = () => { setRound(round + 1); setI(0); setPick(null); setScore(0); };
  if (i >= qs.length) return <main className="doc quiz"><h1>{score} out of {qs.length}</h1><p className="lead">{score >= 8 ? 'You read questions like an interviewer hopes you will.' : 'Open the patterns you missed and read "Use it when the question says". Then try again.'}</p><button className="btn" type="button" onClick={again}>Try 10 new ones</button></main>;
  const { p, opts } = qs[i];
  const choose = (o) => { if (pick) return; setPick(o); if (o === p.p) setScore(score + 1); };
  return (
    <main className="doc quiz">
      <h1>Spot the pattern</h1><p className="lead">In an interview, choosing the pattern is half of the work. Read the question and pick one.</p>
      <p className="count">Question {i + 1} of {qs.length}. Score {score}.</p>
      <blockquote>{p.ask}</blockquote>
      <div className="opts4">{opts.map((o) => <button type="button" key={o} disabled={!!pick && o !== p.p && o !== pick} className={pick ? (o === p.p ? 'right' : o === pick ? 'wrong' : '') : ''} onClick={() => choose(o)}>{patternById[o].name}</button>)}</div>
      <div aria-live="polite">{pick && <div className="why"><p><b>{pick === p.p ? 'Yes.' : `Not this one. It is ${patternById[p.p].name}.`}</b> {p.spot}</p><button type="button" className="btn" onClick={() => { setI(i + 1); setPick(null); }}>{i + 1 < qs.length ? 'Next question' : 'See my score'}</button><a href={`#/problem/${p.id}`}>Watch {p.title}</a></div>}</div>
    </main>);
}
