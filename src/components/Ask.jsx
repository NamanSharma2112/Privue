import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { BAND, BUSINESSES, band, lakh } from '../data.js';
import { Avatar, Chip } from './bits.jsx';

const find = t => { const q = t.toLowerCase(); return BUSINESSES.find(b => q.includes(b.name.toLowerCase()) || q.includes(b.name.split(' ')[0].toLowerCase())); };
const isVendor = b => /vendor/i.test(b.kind);
export const questionFor = b => (isVendor(b) ? `Should I keep buying from ${b.name}?` : `Should I keep supplying ${b.name}?`);

const answer = b => {
  const k = band(b.score);
  return {
    head: k === 'risk' ? (isVendor(b) ? 'Stop new advances and line up a second source.' : 'Hold new orders until they pay.') : k === 'watch' ? `Yes, but keep the limit at ${lakh(b.sug)}.` : `Yes. You can go up to ${lakh(b.sug)}.`,
    lines: [`Payments: ${b.late ? `${b.late} days late` : 'nothing overdue'}, ${lakh(b.due)} outstanding`, `Score: ${b.trend[0]} in January, ${b.score} now`, `Latest signal: ${b.signal.toLowerCase().replace('gst', 'GST')}`, `Legal: ${b.cases ? `${b.cases} open case${b.cases > 1 ? 's' : ''}` : 'no open cases'}`],
  };
};

/* A question and an answer that writes itself out. `seed` is the business the tour asks about. */
export default function Ask({ seed, list, onReport, onHold }) {
  const [chat, setChat] = useState({ id: seed, q: questionFor(BUSINESSES.find(b => b.id === seed)) });
  const [text, setText] = useState(''), [k, setK] = useState(0);
  const reduce = useReducedMotion(), log = useRef(null);
  const b = list.find(x => x.id === chat.id), a = useMemo(() => (b ? answer(b) : null), [chat]);
  const parts = a ? [a.head, ...a.lines] : ['This demo only knows its eight sample businesses. Try Varnika Medicos or Orvani Healthcare.'];
  const all = parts.reduce((s, x) => s + x.length, 0);

  useEffect(() => {
    if (reduce) { setK(9999); return; }
    setK(-28); const id = setInterval(() => setK(v => (v > all ? v : v + 2)), 20); return () => clearInterval(id);
  }, [chat, all, reduce]);
  const send = q => { if (!q.trim()) return; setChat({ id: find(q)?.id, q: q.trim() }); setText(''); log.current.scrollTop = 0; };
  let left = k; const shown = parts.map(s => { const cut = s.slice(0, Math.max(0, left)); left -= s.length; return cut; });
  const done = k >= all;

  return (
    <div className="askview">
      <div className="log" ref={log} aria-live="off">
        <p className="mine">{chat.q}</p>
        {k < 0 ? <p className="shimmer">Reading filings and payments</p> : <>
          <p className="head">{shown[0]}</p>
          {b && k > a.head.length && <button type="button" className="ctx" onClick={e => onReport(b.id, e)}><Avatar b={b} /><span><b>{b.name}</b>{b.kind}</span><Chip k={band(b.score)}>{b.score} {BAND[band(b.score)]}</Chip></button>}
          {b && shown[1] && <><p className="head small">What I found</p><ol>{shown.slice(1).map((s, i) => s && <li key={i}>{s}</li>)}</ol></>}
          {b && done && <div className="next"><button type="button" onClick={e => onReport(b.id, e)}>Open full report</button>{band(b.score) === 'risk' && !isVendor(b) && <button type="button" onClick={() => onHold(b)}>{b.held ? 'Release orders' : 'Hold new orders'}</button>}</div>}
        </>}
      </div>
      <form className="askbox" onSubmit={e => { e.preventDefault(); send(text); }}>
        <input id="ask-privue" value={text} onChange={e => setText(e.target.value)} placeholder="Ask about any business" aria-label="Ask about any business" autoComplete="off" />
        <div>{['nirvela', 'orvani', 'kelvora'].map(id => { const x = BUSINESSES.find(v => v.id === id); return <button key={id} type="button" onClick={() => send(questionFor(x))}>{x.name}</button>; })}<button className="go-ask" aria-label="Send"><ArrowUp size={15} /></button></div>
      </form>
    </div>
  );
}
