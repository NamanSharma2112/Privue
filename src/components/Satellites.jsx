import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BAND, BUSINESSES, band, lakh } from '../data.js';

const byId = id => BUSINESSES.find(b => b.id === id);
const OUT = [0.23, 1, 0.32, 1];
export const Lights = () => <span className="lights" aria-hidden="true"><i /><i /><i /></span>;

const STORY = [
  { id: 'varnika', room: 'credit-control', who: 'Neha', q: 'who should we stop supplying today?', a: 'Varnika Medicos. It is 47 days late and its score fell to 38.', task: 'Check Varnika Medicos before the next dispatch.', found: 'Two GST returns late and a recovery case filed. Hold new orders.' },
  { id: 'sundhara', room: 'onboarding', who: 'Arjun', q: 'is Sundhara Surgicals cleared?', a: 'Not yet. The bank account and the new director still need checking.', task: 'Finish onboarding checks for Sundhara Surgicals.', found: 'Three of five checks passed. Director KYC is still open.' },
  { id: 'orvani', room: 'sales', who: 'Kabir', q: 'can we raise the limit for Orvani?', a: 'Yes. Score 88, nothing overdue. Up to ₹120 L on 45 days.', task: 'Review the credit limit for Orvani Healthcare.', found: 'Clean record and low debt. Suggested limit is ₹120 L.' },
];

export function ChatWindow({ n }) {
  const s = STORY[n % STORY.length];
  const pop = d => ({ initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.3, delay: d, ease: OUT } });
  return (
    <><Lights /><div className="pane chat-pane" key={s.id}>
      <b className="room"># {s.room}</b>
      <motion.div {...pop(0.35)}><i className="face">{s.who[0]}</i><p><b>{s.who}</b><time>10:24</time><br /><mark>@Privue</mark> {s.q}</p></motion.div>
      <motion.div {...pop(1.5)}><i className="face app-face">P</i><p><b>Privue</b><em>App</em><time>10:24</time><br />{s.a}</p></motion.div>
    </div></>
  );
}

// Types its task, runs the checks one by one, then reports.
const CHECKS = ['gst-returns', 'bureau-record', 'court-filings'];
export function AgentWindow({ n, on }) {
  const s = STORY[n % STORY.length], reduce = useReducedMotion(), [t, setT] = useState(999);
  useEffect(() => {
    if (!on || reduce) { setT(999); return; }
    setT(0); const id = setInterval(() => setT(v => (v > 180 ? v : v + 1)), 28); return () => clearInterval(id);
  }, [n, on, reduce]);
  const typed = s.task.slice(0, t), run = Math.floor((t - s.task.length - 6) / 13);
  return (
    <><Lights /><div className="pane agent-pane">
      <p className="cmd">&gt; {typed}{t < s.task.length && <u />}</p>
      {run >= 0 && <p className="ok">{run >= 3 ? 'Ran 3 checks' : 'Running checks'}</p>}
      {CHECKS.map((c, i) => run > i && <p key={c} className="sub">{c}</p>)}
      {run >= 4 && <p className="ok">{s.found}</p>}
      <span className="auto"><b>auto</b> Privue agent</span>
    </div></>
  );
}

export function ReportWindow({ n }) {
  const b = byId(STORY[n % STORY.length].id), k = band(b.score), [tab, setTab] = useState('Signals');
  const ROWS = { Signals: [['Latest', b.signal], ['This year', `${b.trend[0]} to ${b.score}`], ['Open cases', b.cases || 'None']], Limits: [['Outstanding', lakh(b.due)], ['Limit now', lakh(b.limit)], ['Suggested', lakh(b.sug)]] };
  return (
    <><Lights /><div className="pane report-pane">
      <b className="title">{b.name}</b>
      <div className={`gauge ${k}`}>
        <svg viewBox="0 0 200 112" role="img" aria-label={`Health score ${b.score} out of 100, ${BAND[k]}`}>
          <path d="M20 100A80 80 0 0 1 180 100" pathLength="100" className="rail-arc" />
          <motion.path d="M20 100A80 80 0 0 1 180 100" pathLength="100" className="fill-arc" initial={false} animate={{ strokeDashoffset: 100 - b.score }} transition={{ type: 'spring', duration: 1.1, bounce: 0.12 }} />
        </svg>
        <div><AnimatePresence mode="popLayout" initial={false}><motion.strong key={b.id} initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }} transition={{ duration: 0.35, ease: OUT }}>{b.score}</motion.strong></AnimatePresence><span>{BAND[k]}</span></div>
      </div>
      <div className="mini-tabs" role="group" aria-label="Report details">{Object.keys(ROWS).map(x => <button key={x} type="button" aria-pressed={x === tab} onClick={() => setTab(x)}>{x}{x === tab && <i />}</button>)}</div>
      <dl>{ROWS[tab].map(([a, v]) => <div key={a}><dt>{a}</dt><dd>{v}</dd></div>)}</dl>
    </div></>
  );
}
