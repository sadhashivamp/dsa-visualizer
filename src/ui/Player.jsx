import { useEffect, useState } from 'react';
import Board from './Board.jsx';
import { useStored } from './hooks.js';

const P = { first: 'M6 5v14M19 5l-9 7 9 7z', prev: 'M16 5l-9 7 9 7z', next: 'M8 5l9 7-9 7z', play: 'M7 4l13 8-13 8z', pause: 'M7 5h3v14H7zM14 5h3v14h-3z', again: 'M5 12a7 7 0 1 0 2.5-5.4M5 4v4h4' };
export const Icon = ({ d }) => <svg className={`ico i-${d}`} viewBox="0 0 24 24" aria-hidden="true"><path d={P[d]} /></svg>;

export function usePlayer(frames, auto = false) {
  const [i, setI] = useState(0), [playing, setPlaying] = useState(false), [speed, setSpeed] = useState(1);
  const last = frames.length - 1;
  useEffect(() => { setI(0); setPlaying(auto && !window.matchMedia('(prefers-reduced-motion: reduce)').matches); }, [frames, auto]);
  const at = Math.min(i, last);
  useEffect(() => {
    if (!playing) return;
    if (at >= last && !auto) { setPlaying(false); return; }
    // longer captions stay longer, so there is time to read
    const ms = at >= last ? 4500 : (900 + frames[at].msg.length * 32) / speed;
    const t = setTimeout(() => setI(at >= last ? 0 : at + 1), ms);
    return () => clearTimeout(t);
  }, [playing, at, last, speed, frames, auto]);
  const go = (n) => { setPlaying(false); setI(Math.max(0, Math.min(last, n))); };
  const toggle = () => { if (at >= last) setI(0); setPlaying(!playing || at >= last); };
  return { i: at, last, playing, speed, setSpeed, go, toggle, frame: frames[at], prev: frames[at - 1] };
}

export default function Player({ pl, small }) {
  const { i, last, playing, speed, setSpeed, go, toggle, frame, prev } = pl;
  const [guess, setGuess] = useStored('guess', false);
  const [open, setOpen] = useState(-1);
  useEffect(() => {
    if (small) return;
    const h = (e) => {
      if (/INPUT|TEXTAREA|SELECT|BUTTON|A/.test(e.target.tagName) && !(e.target.type === 'button' && e.key.startsWith('Arrow'))) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); } else if (e.key === ' ') { e.preventDefault(); toggle(); }
    };
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h);
  });
  const hide = !small && guess && i > 0 && open !== i;
  return (
    <div className={`player ${small ? 'small' : ''}`}>
      <Board frame={frame} prev={prev} />
      <div className="say" aria-live={playing ? 'off' : 'polite'}>
        {hide ? <button type="button" className="reveal" onClick={() => setOpen(i)}>What happened, and why? Say it, then tap to check.</button> : <p>{frame.msg}</p>}
      </div>
      <div className="ctl">
        {!small && <button type="button" onClick={() => go(0)} disabled={!i} aria-label="Go to the first step"><Icon d="first" /></button>}
        <button type="button" onClick={() => go(i - 1)} disabled={!i} aria-label="Previous step"><Icon d="prev" /></button>
        <button type="button" className="main" onClick={toggle}><Icon d={playing ? 'pause' : i === last ? 'again' : 'play'} />{playing ? 'Pause' : i === last ? 'Again' : 'Play'}</button>
        <button type="button" onClick={() => go(i + 1)} disabled={i === last} aria-label="Next step"><Icon d="next" /></button>
        <input type="range" min="0" max={last} value={i} onChange={(e) => go(+e.target.value)} aria-label="Step" />
        <span className="count">{i + 1} / {last + 1}</span>
      </div>
      {!small && <div className="opts">
        <label>Speed <select value={speed} onChange={(e) => setSpeed(+e.target.value)}><option value="0.5">Slow</option><option value="1">Normal</option><option value="2">Fast</option><option value="4">Very fast</option></select></label>
        <label><input type="checkbox" checked={guess} onChange={(e) => setGuess(e.target.checked)} /> Guess first (hide the explanation)</label>
        <span className="keys">Keys: ← → to step, space to play</span>
      </div>}
    </div>);
}
