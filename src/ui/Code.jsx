import { useEffect, useMemo, useRef, useState } from 'react';
import { codeOf, parseCode } from '../data/index.js';

const LANG = [['js', 'JavaScript'], ['py', 'Python'], ['java', 'Java']];
const KW = /^(function|const|let|return|for|while|if|else|of|new|class|def|in|not|and|or|is|elif|continue|break|int|long|boolean|void|public|char|null|None|true|false|True|False|this|constructor|get|nonlocal)$/;
const paint = (s) => s.split(/(\/\/.*$|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b[A-Za-z_]\w*\b|\b\d+\b)/).map((t, i) => {
  const c = t.startsWith('//') ? 'c' : /^["']/.test(t) ? 's' : /^\d+$/.test(t) ? 'n' : KW.test(t) ? 'k' : '';
  return c ? <span key={i} className={`t-${c}`}>{t}</span> : t;
});

export default function Code({ p, tag, lang, setLang }) {
  const lines = useMemo(() => parseCode(codeOf(p, lang)), [p, lang]);
  const box = useRef(null), [ok, setOk] = useState(false);
  useEffect(() => {
    const b = box.current, l = b?.querySelector('.on'); if (!l) return;
    const y = l.offsetTop - b.offsetTop;
    if (y < b.scrollTop + 10 || y > b.scrollTop + b.clientHeight - 40) b.scrollTop = y - b.clientHeight / 2;
  }, [tag, lang]);
  const copy = async () => { try { await navigator.clipboard.writeText(lines.map((l) => l.text).join('\n')); setOk(true); setTimeout(() => setOk(false), 1500); } catch { /* clipboard blocked */ } };
  return (
    <div className="code">
      <div className="tabs" role="group" aria-label="Language">{LANG.map(([k, n]) => <button type="button" key={k} aria-pressed={k === lang} onClick={() => setLang(k)}>{n}</button>)}<button type="button" className="copy" onClick={copy}>{ok ? 'Copied' : 'Copy'}</button></div>
      <pre ref={box} tabIndex="0" aria-label="Code. The highlighted line runs in the current step."><code>{lines.map((l, i) => <span key={i} className={`ln ${l.tags.includes(tag) ? 'on' : ''}`}><i>{i + 1}</i><span>{paint(l.text)}{'\n'}</span></span>)}</code></pre>
    </div>);
}
