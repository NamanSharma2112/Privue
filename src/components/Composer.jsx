import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { ThinkingOrb } from 'thinking-orbs';
import { BUSINESSES } from '../data.js';
import { useGenerate } from '../lib/useGenerate.js';

const STEPS = ['Reading GST returns', 'Checking bureau records', 'Comparing court filings', 'Weighing the score'];
const STEP = 520, EASE = [0.23, 1, 0.32, 1];

/* The box draws itself on load. Sending a name shows Privue at work, then
   hands the business to the dashboard, where its report is generated. */
export default function Composer({ onReport }) {
  const box = useGenerate();
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(null);
  const [step, setStep] = useState(0);
  const [miss, setMiss] = useState(false);
  const timers = useRef([]);
  useLayoutEffect(() => { box.hold(); }, []);
  useEffect(() => { box.play({ duration: 1700 }); return () => timers.current.forEach(clearTimeout); }, []);

  const find = t => BUSINESSES.find(b => b.name.toLowerCase().includes(t.trim().toLowerCase()));
  const send = b => {
    if (busy) return;
    setMiss(!b); if (!b) return;
    setQ(b.name); setBusy(b); setStep(0);
    timers.current = STEPS.map((_, i) => setTimeout(() => i < STEPS.length - 1 ? setStep(i + 1) : (setBusy(null), setQ(''), onReport(b.id)), STEP * (i + 1)));
  };

  return (
    <div className="composer-wrap">
      <div className="glow" aria-hidden="true" />
      <form ref={box.ref} className="composer" onSubmit={e => { e.preventDefault(); send(q.trim() ? find(q) : null); }} aria-label="Check a business">
        <div className="ask">
          <AnimatePresence mode="popLayout" initial={false}>
            {busy ? (
              <motion.p key="busy" className="working" role="status" initial={{ opacity: 0, filter: 'blur(4px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease: EASE }}>
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span key={step} className="shimmer" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22, ease: EASE }}>{STEPS[step]}</motion.span>
                </AnimatePresence>
              </motion.p>
            ) : (
              <motion.input key="ask" id="ask" value={q} onChange={e => { setQ(e.target.value); setMiss(false); }} placeholder="Which business do you want to check?" aria-label="Business name" autoComplete="off" spellCheck={false}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} />
            )}
          </AnimatePresence>
          <button className="send" aria-label="Check this business" aria-busy={!!busy}>{busy ? <ThinkingOrb state="searching" size={20} theme="dark" aria-label="Working" /> : <ArrowUp size={18} />}</button>
        </div>
        <div className="chips">
          {miss ? <span role="status">This demo knows eight sample businesses. Try one:</span> : <span>Try</span>}
          {['varnika', 'nirvela', 'orvani'].map(id => { const b = BUSINESSES.find(x => x.id === id); return <button key={id} type="button" disabled={!!busy} onClick={() => send(b)}>{b.name}</button>; })}
        </div>
      </form>
    </div>
  );
}
