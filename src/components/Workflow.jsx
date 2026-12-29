import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { Bell, Check, FileSearch, GitBranch, Loader, OctagonPause, RotateCcw } from 'lucide-react';

const STEPS = [
  [Bell, 'A GST return is filed late', 'Varnika Medicos, November return'],
  [FileSearch, 'Read bureau and court records', 'Finds one new recovery case'],
  [GitBranch, 'Is the score below 50?', 'Score is 38, so yes'],
  [OctagonPause, 'Hold new orders and tell credit', 'Posts in # credit-control'],
];
const HISTORY = [['Varnika Medicos', 'now'], ['Kelvora Lifesciences', '22 Dec'], ['Nirvela Drug House', '20 Dec'], ['Sundhara Surgicals', '11 Dec']];

export default function Workflow() {
  const reduce = useReducedMotion(), [at, setAt] = useState(0), [run, setRun] = useState(0);
  useEffect(() => {
    if (reduce) { setAt(4); return; }
    setAt(0); const id = setInterval(() => setAt(v => (v >= 4 ? v : v + 1)), 1150); return () => clearInterval(id);
  }, [run, reduce]);
  return (
    <div className="flow">
      <div className="canvas">
        <ol>{STEPS.map(([Icon, title, text], i) => {
          const s = i < at ? 'done' : i === at ? 'run' : 'wait';
          return <li key={title} data-s={s}><i><Icon size={16} /></i><span><b>{title}</b>{text}</span>
            <em>{s === 'done' ? <><Check size={12} strokeWidth={3} />Done</> : s === 'run' ? <><Loader size={12} />Running</> : 'Waiting'}</em></li>;
        })}</ol>
      </div>
      <aside>
        <h3>Run history</h3>
        <ul>{HISTORY.map(([name, when], i) => <li key={name}><i data-s={i || at >= 4 ? 'done' : 'run'} />{name}<time>{i ? when : at >= 4 ? 'Done' : 'Running'}</time></li>)}</ul>
        <dl><div><dt>Runs this month</dt><dd>4</dd></div><div><dt>Orders held</dt><dd>{at >= 4 ? 2 : 1}</dd></div></dl>
        <button type="button" onClick={() => setRun(run + 1)}><RotateCcw size={14} />Run again</button>
      </aside>
    </div>
  );
}
