import { useLayoutEffect, useRef, useState } from 'react';

const ROLE = { L: 'a', a: 'a', slow: 'a', lo: 'a', prev: 'a', buy: 'a', R: 'b', b: 'b', fast: 'b', hi: 'b', next: 'b', far: 'b', end: 'b' };
const role = (n) => ROLE[n] || 'cur';
const entries = (ptr = {}) => Object.entries(ptr).filter(([, i]) => i != null && i >= 0);

function Pointers({ ptr, n }) {
  const used = {};
  const list = entries(ptr).filter(([, i]) => i < n);
  return list.map(([name, i]) => {
    const k = (used[i] = (used[i] ?? -1) + 1);
    return <span key={name} className={`ptr r-${role(name)}`} style={{ left: `calc(var(--w) * ${i})`, '--k': k }}>{k === 0 && <i />}{name}</span>;
  });
}
const depth = (ptr) => { const c = {}; let m = 0; entries(ptr).forEach(([, i]) => { c[i] = (c[i] || 0) + 1; m = Math.max(m, c[i]); }); return m; };

function Arr({ p }) {
  const n = p.cells.length, nums = p.bars ? p.cells.map(Number) : [];
  const top = Math.max(1, ...nums), low = Math.min(0, ...nums), H = 150;
  const h = (v) => ((v - low) / (top - low)) * H;
  if (!n) return <p className="none">empty</p>;
  return (
    <div className="arr" style={{ '--n': n, paddingBottom: p.ptr ? 10 + 20 * Math.max(1, depth(p.ptr)) : 0 }}>
      <div className={`cells ${p.bars ? 'bars' : ''}`}>
        {p.win && p.win[1] >= p.win[0] && <span className="win" style={{ left: `calc(var(--w) * ${p.win[0]})`, width: `calc(var(--w) * ${p.win[1] - p.win[0] + 1})` }} />}
        {p.water && <span className="water" style={{ left: `calc(var(--w) * ${p.water[0] + (p.water[3] ? 0 : 0.5)})`, width: `calc(var(--w) * ${p.water[1] - p.water[0] + (p.water[3] ? 1 : 0)})`, height: h(p.water[2]) }} />}
        {p.cells.map((c, i) => p.bars
          ? <span key={i} className="barcol"><b>{c}</b><span className={`bar m-${p.mark?.[i] || 'x'}`} style={{ height: Math.max(3, h(nums[i])) }} /></span>
          : <span key={i} className={`cell m-${p.mark?.[i] || 'x'}`}>{!p.noIdx && <small>{i}</small>}{c}</span>)}
      </div>
      <div className="ptrs"><Pointers ptr={p.ptr} n={n} /></div>
    </div>
  );
}

function Grid({ p }) {
  const cols = p.rows[0].length + (p.rowHead ? 1 : 0);
  return (
    <div className={`grid ${p.chess ? 'chess' : ''}`} style={{ '--n': Math.max(cols, 4), gridTemplateColumns: `repeat(${cols}, var(--w))` }}>
      {p.colHead && [<span key="x" />, ...p.colHead.map((c, i) => <span key={i} className="head">{c}</span>)]}
      {p.rows.map((row, r) => [p.rowHead && <span key={`h${r}`} className="head">{p.rowHead[r]}</span>,
        ...row.map((v, c) => <span key={`${r},${c}`} className={`cell m-${p.mark?.[`${r},${c}`] || 'x'} ${(r + c) % 2 ? 'odd' : ''}`}>{v}</span>)])}
    </div>
  );
}

const Svg = ({ w, h, min, children, label }) => <div className="scroll"><svg viewBox={`0 0 ${w} ${h}`} style={{ maxWidth: w, minWidth: min }} role="img" aria-label={label}>{children}</svg></div>;
const Arrow = ({ id }) => <marker id={id} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" className="tip" /></marker>;
const Node = ({ x, y, text, r = 20, w = 0, mark, note, noteDx = 0, up }) => (
  <g className={`node m-${mark || 'x'}`} transform={`translate(${x} ${y})`}>
    <rect x={-(w || r * 2) / 2} y={-r} width={w || r * 2} height={r * 2} rx={r} /><text dy="6">{text}</text>
    {note !== undefined && <text className="note" y={up ? -r - 6 : r + 15} x={noteDx}>{note}</text>}
  </g>);

function List({ p }) {
  const n = p.nodes.length, GX = 88, y = 64, x = (i) => 48 + i * GX;
  if (!n) return <p className="none">empty</p>;
  const used = {};
  return (
    <Svg w={Math.max(n * GX + 50, 260)} h={y + 34 + 20 * Math.max(1, depth(p.ptr))} min={n * 56} label={p.label}>
      <defs><Arrow id="al" /></defs>
      {p.next.map((t, i) => {
        if (t === i + 1) return <path key={i} className="link" markerEnd="url(#al)" d={`M${x(i) + 24} ${y}H${x(t) - 25}`} />;
        if (t >= 0 && t === i - 1 && !p.next.some((q, k) => q === k + 1 && k === t)) return <path key={i} className="link back" markerEnd="url(#al)" d={`M${x(i) - 24} ${y}H${x(t) + 25}`} />;
        if (t >= 0) return <path key={i} className="link back" markerEnd="url(#al)" d={t === i ? `M${x(i) + 12} ${y - 20}C${x(i) + 40} 4 ${x(i) - 40} 4 ${x(i) - 10} ${y - 23}` : `M${x(i)} ${y - 20}C${x(i)} 6 ${x(t)} 6 ${x(t)} ${y - 23}`} />;
        return i === n - 1 ? <text key={i} className="nul" x={x(i) + 42} y={y + 5}>null</text> : i === 0 ? <text key={i} className="nul" x={x(0)} y={y - 30}>↑ null</text> : null;
      })}
      {p.nodes.map((v, i) => <Node key={i} x={x(i)} y={y} r={20} w={46} text={v} mark={p.mark?.[i]} />)}
      {entries(p.ptr).map(([name, i]) => { const k = (used[i] = (used[i] ?? -1) + 1); return <text key={name} className={`ptxt r-${role(name)}`} x={x(i)} y={y + 40 + k * 18}>{name}</text>; })}
    </Svg>);
}

function Tree({ p }) {
  const last = p.slots.length - 1;
  if (last < 0) return <p className="none">empty</p>;
  const lv = (i) => Math.floor(Math.log2(i + 1)), d = lv(last), W = Math.max(260, 2 ** d * (p.wide ? 74 : 58)), dy = 72;
  const pos = (i) => { const l = lv(i); return [((i + 1 - 2 ** l + 0.5) / 2 ** l) * W, 26 + l * dy]; };
  const on = (i) => p.slots[i] != null;
  return (
    <Svg w={W} h={26 + d * dy + 46} min={Math.min(W, 2 ** d * 34)} label={p.label}>
      {p.slots.map((v, i) => i > 0 && on(i) && <line key={i} className="edge" x1={pos((i - 1) >> 1)[0]} y1={pos((i - 1) >> 1)[1]} x2={pos(i)[0]} y2={pos(i)[1]} />)}
      {p.slots.map((v, i) => on(i) && <Node key={i} x={pos(i)[0]} y={pos(i)[1]} text={v} w={p.wide ? 66 : 0} mark={p.mark?.[i]} note={p.note?.[i]} />)}
    </Svg>);
}

function Rec({ p }) {
  const all = p.all, kids = all.map(() => []); all.forEach((n, i) => n.p >= 0 && kids[n.p].push(i));
  const xy = []; let leaf = 0, dm = 0;
  const go = (i, d) => { dm = Math.max(dm, d); if (!kids[i].length) xy[i] = [leaf++, d]; else { kids[i].forEach((k) => go(k, d + 1)); xy[i] = [(xy[kids[i][0]][0] + xy[kids[i].at(-1)][0]) / 2, d]; } };
  go(0, 0);
  const G = 52, X = (i) => 30 + xy[i][0] * G, Y = (i) => 20 + xy[i][1] * 58, W = Math.max(300, 60 + (leaf - 1) * G), off = (W - (60 + (leaf - 1) * G)) / 2;
  return (
    <Svg w={W} h={40 + dm * 58} min={leaf * 34} label={p.label}><g transform={`translate(${off} 0)`}>
      {all.slice(0, p.shown).map((n, i) => n.p >= 0 && <line key={i} className="edge" x1={X(n.p)} y1={Y(n.p)} x2={X(i)} y2={Y(i)} />)}
      {all.slice(0, p.shown).map((n, i) => <Node key={i} x={X(i)} y={Y(i)} r={15} w={i ? 40 : 54} text={n.label} mark={p.mark?.[i]} />)}
    </g></Svg>);
}

function Graph({ p }) {
  const n = p.n, W = 420, H = 290, at = (i) => (n === 1 ? [W / 2, H / 2] : [W / 2 + 160 * Math.sin((2 * Math.PI * i) / n), H / 2 - 105 * Math.cos((2 * Math.PI * i) / n)]);
  return (
    <Svg w={W} h={H} label={p.label}><defs><Arrow id="ag" /></defs>
      {p.edges.map(([a, b], i) => { const [x1, y1] = at(a), [x2, y2] = at(b), l = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / l, uy = (y2 - y1) / l, tw = p.edges.some(([c, d]) => c === b && d === a) ? 6 : 0;
        return <line key={i} className={`link ${p.dim?.[i] ? 'used' : ''}`} markerEnd="url(#ag)" x1={x1 + ux * 22 - uy * tw} y1={y1 + uy * 22 + ux * tw} x2={x2 - ux * 24 - uy * tw} y2={y2 - uy * 24 + ux * tw} />; })}
      {Array.from({ length: n }, (_, i) => <Node key={i} x={at(i)[0]} y={at(i)[1]} text={i} mark={p.mark?.[i]} up={at(i)[1] < H / 2 - 9} note={`waits: ${p.note[i]}`} noteDx={at(i)[0] > W / 2 + 5 ? 10 : at(i)[0] < W / 2 - 5 ? -10 : 0} />)}
    </Svg>);
}

function Intervals({ p }) {
  const max = p.max || Math.max(10, ...p.items.map((x) => x[1])), W = 560, sx = (v) => 16 + (v / max) * (W - 32), rh = 28, H = p.items.length * rh + 26, step = max > 20 ? 5 : max > 12 ? 2 : 1;
  return (
    <Svg w={W} h={H} label={p.label}>
      {Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step).map((v) => <g key={v}><line className="tick" x1={sx(v)} x2={sx(v)} y1="0" y2={H - 18} /><text className="tk" x={sx(v)} y={H - 3}>{v}</text></g>)}
      {p.line != null && <line className="busy" x1={sx(p.line)} x2={sx(p.line)} y1="0" y2={H - 18} />}
      {p.items.map(([s, e], i) => <g key={i} className={`iv m-${p.mark?.[i] || 'x'}`}><rect x={sx(s)} y={4 + i * rh} width={Math.max(4, sx(e) - sx(s))} height="20" rx="3" /><text x={(sx(s) + sx(e)) / 2} y={19 + i * rh}>{s}–{e}</text></g>)}
    </Svg>);
}

const Map_ = ({ p }) => (p.entries.length ? <div className="map">{p.entries.map(([k, v]) => <span key={k} className={`kv ${p.hit !== undefined && k === p.hit ? 'hit' : ''}`}><b>{k}</b>{v !== '' && <em>{v}</em>}</span>)}</div> : <p className="none">empty</p>);
const Stack = ({ p }) => (
  <div className={p.dir === 'q' ? 'queue' : 'stack'}>{p.items.length ? p.items.map((v, i) => <span key={i} className={`m-${p.mark?.[i] || 'x'}`}>{v}{p.dir !== 'q' && i === p.items.length - 1 && <i>top</i>}</span>) : <p className="none">empty</p>}</div>);
const Vars = ({ p, prev }) => <dl className="vars">{Object.entries(p.vars).map(([k, v]) => <div key={k} className={prev && prev.vars[k] !== v ? 'chg' : ''}><dt>{k}</dt><dd>{String(v)}</dd></div>)}</dl>;

const KIND = { arr: Arr, grid: Grid, list: List, tree: Tree, rec: Rec, graph: Graph, iv: Intervals, map: Map_, stack: Stack, vars: Vars };
const WIDE = new Set(['arr', 'grid', 'list', 'tree', 'rec', 'graph', 'iv']);

export default function Board({ frame, prev }) {
  const ref = useRef(null), [min, setMin] = useState(0);
  // the board only grows, so the buttons below it do not jump around
  useLayoutEffect(() => { const h = ref.current?.offsetHeight || 0; if (h > min) setMin(h); }, [frame, min]);
  return (
    <div className="stage" style={{ minHeight: min }}><div ref={ref} className="panels">
      {frame.panels.map((p, i) => { const K = KIND[p.t]; return (
        <section key={p.t + p.label + i} className={`panel p-${p.t} ${WIDE.has(p.t) ? 'wide' : ''}`}>{p.label && <h4>{p.label}</h4>}<K p={p} prev={prev?.panels.find((q) => q.t === p.t)} /></section>); })}
    </div></div>);
}
export const Legend = () => (
  <ul className="legend" aria-label="What the colours mean">
    <li><i className="m-cur" />looking at now</li><li><i className="m-a" />first pointer / compare</li><li><i className="m-b" />second pointer / waiting</li><li><i className="m-ok" />answer</li><li><i className="m-seen" />done</li><li><i className="m-dead" />ruled out</li>
  </ul>);
