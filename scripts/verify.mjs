// Runs every problem's JavaScript, Python and Java code on every test input
// and checks that all of them agree with the answer shown by the animation.
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { problems, parseCode, codeOf } from '../src/data/index.js';

const plain = (p, l) => parseCode(codeOf(p, l)).map((x) => x.text).join('\n');
const norm = (p, v) => { const s = (x) => JSON.stringify(x); return p.anyOrder ? s(v.map((x) => (Array.isArray(x) ? [...x].sort() : x)).map(s).sort()) : s(v); };
const cases = (p) => [p.args.map((a) => a.v), ...(p.tests || [])];
const copy = (x) => JSON.parse(JSON.stringify(x));
let bad = 0, n = 0; const fail = (...a) => { bad++; console.log('FAIL', ...a); };
const want = {};

// 1. animation: tags exist in all three languages, captions are clean
for (const p of problems) {
  want[p.id] = [];
  for (const args of cases(p)) {
    const err = p.check?.(...copy(args)); if (err) fail(p.id, 'check rejects', JSON.stringify(args), err);
    try {
      const [frames, ans] = p.run(...copy(args)); want[p.id].push(norm(p, ans));
      if (frames.length > 260) console.log('long', p.id, frames.length);
      for (const l of ['js', 'py', 'java']) { const t = new Set(parseCode(p[l]).flatMap((x) => x.tags)); for (const fr of frames) if (!t.has(fr.tag)) { fail(p.id, l, 'missing tag', fr.tag); break; } }
      for (const fr of frames) if (/undefined|NaN|\[object/.test(fr.msg + JSON.stringify(fr.panels))) { fail(p.id, 'odd text', fr.msg); break; }
    } catch (e) { fail(p.id, 'run', JSON.stringify(args), e.message); want[p.id].push(null); }
  }
}
// 2. JavaScript
const pre = `class ListNode{constructor(v,n=null){this.val=v;this.next=n}} class TreeNode{constructor(v){this.val=v;this.left=null;this.right=null}}
const mkL=(a,pos=-1)=>{const ns=a.map(v=>new ListNode(v));ns.forEach((x,i)=>x.next=ns[i+1]??null);if(pos>=0)ns.at(-1).next=ns[pos];return ns[0]??null};
const mkT=(a)=>{if(!a.length)return null;const r=new TreeNode(a[0]),q=[r];let k=1;while(k<a.length){const n=q.shift();for(const s of['left','right'])if(k<a.length){const v=a[k++];if(v!=null)q.push(n[s]=new TreeNode(v))}}return r};
const find=(t,v)=>!t?null:t.val===v?t:find(t.left,v)||find(t.right,v); const unL=(l)=>{const o=[];while(l){o.push(l.val);l=l.next}return o};`;
for (const p of problems) cases(p).forEach((args, i) => {
  n++;
  try {
    const r = new Function('A', `${pre}\n${plain(p, 'js')}\nconst t=${JSON.stringify(p.args.map((a) => a.t))};let x=[],T;t.forEach((k,i)=>x.push(k==='list'?mkL(A[i],${p.adapt === 'cycle'}?A[1]:-1):k==='tree'?(T=mkT(A[i])):k==='node'?find(T,A[i]):A[i]));${p.adapt === 'cycle' ? 'x=[x[0]];' : ''}const r=${p.fn}(...x);return ${p.ret === 'list' ? 'unL(r)' : p.ret === 'node' ? 'r.val' : 'r'};`)(copy(args));
    if (norm(p, r) !== want[p.id][i]) fail(p.id, 'js', JSON.stringify(args), norm(p, r), 'animation', want[p.id][i]);
  } catch (e) { fail(p.id, 'js', e.message); }
});
// 3. Python
rmSync('.verify', { recursive: true, force: true }); mkdirSync('.verify');
writeFileSync('.verify/d.json', JSON.stringify(problems.map((p) => ({ id: p.id, code: plain(p, 'py'), fn: p.fn, t: p.args.map((a) => a.t), ret: p.ret, cycle: p.adapt === 'cycle', cases: cases(p) }))));
writeFileSync('.verify/r.py', `import json,heapq
from collections import deque,Counter
class ListNode:
    def __init__(s,v): s.val=v; s.next=None
class TreeNode:
    def __init__(s,v): s.val=v; s.left=s.right=None
def mkL(a,pos=-1):
    ns=[ListNode(v) for v in a]
    for x,y in zip(ns,ns[1:]): x.next=y
    if pos>=0: ns[-1].next=ns[pos]
    return ns[0] if ns else None
def mkT(a):
    if not a: return None
    r=TreeNode(a[0]); q=deque([r]); k=1
    while k<len(a):
        n=q.popleft()
        for s in ('left','right'):
            if k<len(a):
                v=a[k]; k+=1
                if v is not None: c=TreeNode(v); setattr(n,s,c); q.append(c)
    return r
def find(t,v): return None if not t else t if t.val==v else find(t.left,v) or find(t.right,v)
out={}
for p in json.load(open('.verify/d.json')):
    g=dict(ListNode=ListNode,TreeNode=TreeNode,heapq=heapq,deque=deque,Counter=Counter); res=[]
    try:
        exec(p['code'],g)
        for A in p['cases']:
            x=[];T=None
            for k,v in zip(p['t'],A):
                if k=='list': x.append(mkL(v,A[1] if p['cycle'] else -1))
                elif k=='tree': T=mkT(v); x.append(T)
                elif k=='node': x.append(find(T,v))
                else: x.append(v)
            if p['cycle']: x=x[:1]
            r=g[p['fn']](*x)
            if p['ret']=='list':
                o=[]
                while r: o.append(r.val); r=r.next
                r=o
            if p['ret']=='node': r=r.val
            res.append(r)
    except Exception as e: res='ERR '+repr(e)
    out[p['id']]=res
print(json.dumps(out))`);
const py = JSON.parse(execFileSync('python3', ['.verify/r.py'], { encoding: 'utf8' }));
for (const p of problems) { if (typeof py[p.id] === 'string') fail(p.id, 'py', py[p.id]); else py[p.id].forEach((r, i) => { n++; if (norm(p, r) !== want[p.id][i]) fail(p.id, 'py', JSON.stringify(cases(p)[i]), norm(p, r), want[p.id][i]); }); }
// 4. Java
const lit = (t, v) => ({ int: () => `${v}`, String: () => JSON.stringify(v), 'int[]': () => `new int[]{${v}}`, 'String[]': () => `new String[]{${v.map((s) => JSON.stringify(s))}}`, 'int[][]': () => `new int[][]{${v.map((r) => `{${r}}`)}}`, 'char[][]': () => `new char[][]{${v.map((r) => `{${r.map((c) => `'${c}'`)}}`)}}` })[t]();
const box = (v) => `new Integer[]{${v.map((x) => (x == null ? 'null' : x))}}`;
let main = `import java.util.*;\nclass ListNode{int val;ListNode next;ListNode(int v){val=v;}}\nclass TreeNode{int val;TreeNode left,right;TreeNode(int v){val=v;}}\n`;
problems.forEach((p, i) => { main += `class S${i}{\n${plain(p, 'java')}\n}\n`; });
main += `public class Main{
static ListNode mkL(int pos,int...a){ListNode[] n=new ListNode[a.length];for(int i=0;i<a.length;i++)n[i]=new ListNode(a[i]);for(int i=0;i+1<a.length;i++)n[i].next=n[i+1];if(pos>=0)n[a.length-1].next=n[pos];return a.length==0?null:n[0];}
static TreeNode mkT(Integer[] a){if(a.length==0)return null;TreeNode r=new TreeNode(a[0]);Deque<TreeNode> q=new ArrayDeque<>();q.add(r);int k=1;while(k<a.length){TreeNode n=q.poll();if(a[k]!=null)q.add(n.left=new TreeNode(a[k]));k++;if(k<a.length){if(a[k]!=null)q.add(n.right=new TreeNode(a[k]));k++;}}return r;}
static TreeNode find(TreeNode t,int v){if(t==null||t.val==v)return t;TreeNode l=find(t.left,v);return l!=null?l:find(t.right,v);}
static String s(Object o){if(o instanceof String)return "\\""+o+"\\"";if(o instanceof int[]){StringJoiner j=new StringJoiner(",","[","]");for(int x:(int[])o)j.add(""+x);return j.toString();}if(o instanceof int[][]){StringJoiner j=new StringJoiner(",","[","]");for(int[] x:(int[][])o)j.add(s(x));return j.toString();}if(o instanceof List){StringJoiner j=new StringJoiner(",","[","]");for(Object x:(List<?>)o)j.add(s(x));return j.toString();}return ""+o;}
static List<Integer> unL(ListNode l){List<Integer> o=new ArrayList<>();while(l!=null){o.add(l.val);l=l.next;}return o;}
`;
const calls = [];
problems.forEach((p, i) => cases(p).forEach((args, j) => {
  let head = '', xs = p.args.map((a, k) => { const v = args[k]; if (a.t === 'list') return `mkL(${p.adapt === 'cycle' ? args[1] : -1}${v.length ? ',' + v : ''})`; if (a.t === 'tree') { head = `TreeNode T=mkT(${box(v)});`; return 'T'; } if (a.t === 'node') return `find(T,${v})`; return lit(a.t, v); });
  if (p.adapt === 'cycle') xs = [xs[0]];
  const c = `new S${i}().${p.fn}(${xs})`;
  main += `static void t${calls.length}(){${head}System.out.println(s(${p.ret === 'list' ? `unL(${c})` : p.ret === 'node' ? `${c}.val` : c}));}\n`;
  calls.push([p, args, want[p.id][j]]);
}));
main += `public static void main(String[] z){${calls.map((_, i) => `try{t${i}();}catch(Exception e){System.out.println("\\"ERR "+e+"\\"");}`).join('')}}}`;
writeFileSync('.verify/Main.java', main);
try {
  execFileSync('javac', ['-d', '.verify', '.verify/Main.java'], { stdio: 'pipe' });
  const o = execFileSync('java', ['-cp', '.verify', 'Main'], { encoding: 'utf8' }).trim().split('\n');
  calls.forEach(([p, args, w], i) => { n++; let r; try { r = norm(p, JSON.parse(o[i])); } catch { r = o[i]; } if (r !== w) fail(p.id, 'java', JSON.stringify(args), r, w); });
} catch (e) { fail('java compile', String(e.stderr || e).slice(0, 1500)); }
console.log(`${problems.length} problems, ${n} code runs, ${bad} failures`);
process.exit(bad ? 1 : 0);
