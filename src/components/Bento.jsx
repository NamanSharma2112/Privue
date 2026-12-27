import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { Activity, ArrowRight, Check, Pause, Play, Scale, ShieldCheck, UserCheck } from 'lucide-react';
import { ThinkingOrb } from 'thinking-orbs';
import { BUSINESSES, MONTHS, band, lakh } from '../data.js';
import { useGenerate } from '../lib/useGenerate.js';

const byId = id => BUSINESSES.find(b => b.id === id);
const V = byId('varnika'), OUT = [0.23, 1, 0.32, 1], SPRING = { type: 'spring', duration: 0.5, bounce: 0 };
const Playing = createContext(true);

/* Each box plays by itself: it ticks only while on screen, and waits while
   hovered, paused, or when the visitor prefers reduced motion. */
function useTicker(ref, ms, tick) {
  const seen = useInView(ref, { margin: '0px 0px -15% 0px' }), reduce = useReducedMotion(), on = useContext(Playing), fn = useRef(tick);
  useEffect(() => { fn.current = tick; });
  useEffect(() => {
    if (!seen || reduce || !on) return;
    const id = setInterval(() => { if (!ref.current?.matches(':hover')) fn.current(); }, ms);
    return () => clearInterval(id);
  }, [seen, reduce, on, ms]);
}

// Digits roll to each new value.
const Roll = ({ value }) => (
  <span className="roll" role="img" aria-label={String(value)}>{String(value).split('').map((c, i, a) => (
    <span key={a.length - i}><i style={{ transform: `translateY(${-c}em)` }}>{'0123456789'.split('').map(d => <em key={d}>{d}</em>)}</i></span>))}</span>
);
const Swap = ({ id, children, className }) => (
  <span className={`swap ${className || ''}`}><AnimatePresence mode="popLayout" initial={false}>
    <motion.span key={id} initial={{ opacity: 0, y: 8, filter: 'blur(3px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -8, filter: 'blur(3px)' }} transition={{ duration: 0.3, ease: OUT }}>{children}</motion.span>
  </AnimatePresence></span>
);

// 1. A year of one business: the score slides, Privue flags it, the late payment follows.
function Falling() {
  const ref = useRef(null), [n, setN] = useState(11);
  useTicker(ref, 520, () => setN(v => (v >= 17 ? 0 : v + 1))); // months 0 to 11, then hold
  const m = Math.min(n, 11), x = i => 24 + i * 46, y = s => 236 - (s - 30) * 5, pts = V.trend.map((s, i) => `${x(i)},${y(s)}`);
  return (
    <div ref={ref} className="falling">
      <svg viewBox="0 0 560 262" role="img" aria-label="Varnika Medicos falls below 50 in September and is 47 days late by December">
        <defs><linearGradient id="fall" x1="0" x2="1"><stop offset=".45" stopColor="#3a2bd9" /><stop offset=".78" stopColor="#ff5436" /></linearGradient>
          <linearGradient id="under" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#7c72ff" stopOpacity=".2" /><stop offset="1" stopColor="#7c72ff" stopOpacity="0" /></linearGradient>
          <clipPath id="upto"><rect className="upto" width="560" height="262" style={{ transform: `translateX(${x(m) - 560}px)` }} /></clipPath></defs>
        {[70, 50].map(s => <g key={s}><line x1="0" x2="560" y1={y(s)} y2={y(s)} className={s === 50 ? 'risk-line' : 'rule'} /><text x="0" y={y(s) - 7}>{s === 50 ? 'At risk below 50' : 'Healthy above 70'}</text></g>)}
        <polyline points={pts.join(' ')} fill="none" stroke="#d9d6ea" strokeWidth="1.5" strokeDasharray="2 5" />
        <g clipPath="url(#upto)"><polygon points={`${x(0)},246 ${pts.join(' ')} ${x(11)},246`} fill="url(#under)" /><polyline points={pts.join(' ')} fill="none" stroke="url(#fall)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" /></g>
        <g className="cursor" style={{ transform: `translate(${x(m)}px, ${y(V.trend[m])}px)` }}><circle r="11" opacity=".18" fill={m >= 8 ? '#ff5436' : '#3a2bd9'} /><circle r="5" fill={m >= 8 ? '#ff5436' : '#3a2bd9'} stroke="#fff" strokeWidth="2.5" /></g>
      </svg>
      <div className="flag" data-on={m >= 8} style={{ left: '55%', top: '7%' }}><b>September</b>Privue marks it at risk</div>
      <div className="flag late" data-on={m >= 11} style={{ right: 0, top: '42%' }}><b>December</b>47 days late</div>
      <span className="month">{MONTHS[m]} <b>{V.trend[m]}</b></span>
    </div>
  );
}

// 2. Evidence becomes a limit, one business after another.
const DECIDE = ['nirvela', 'orvani', 'varnika', 'ashtaven'].map(byId);
function Decide() {
  const ref = useRef(null), [i, setI] = useState(0), b = DECIDE[i];
  useTicker(ref, 2800, () => setI(v => (v + 1) % DECIDE.length));
  return (
    <div className="decide" ref={ref}>
      <div className="who-is">{DECIDE.map((d, n) => <button key={d.id} type="button" aria-label={`Show ${d.name}`} aria-pressed={n === i} onClick={() => setI(n)}>{d.name[0]}</button>)}<Swap id={b.id}>{b.name}</Swap></div>
      <div className="big"><span>Health score</span><Roll value={b.score} /></div>
      <span className={`ticks ${band(b.score)}`} style={{ '--v': b.score / 100 }} />
      <dl><div><dt>Suggested limit</dt><dd>₹<Roll value={b.sug} /> L</dd></div><div><dt>Payment terms</dt><dd><Swap id={b.terms}>{b.terms ? `${b.terms} days` : 'Prepaid'}</Swap></dd></div></dl>
    </div>
  );
}

// 3. Reads the sources, then the answer is generated on screen (transitions.dev).
const ASK = ['nirvela', 'varnika', 'kelvora', 'ashtaven'].map(byId), READS = ['Reading GST returns', 'Reading bureau records', 'Reading court filings'];
function Summary() {
  const card = useGenerate(), ref = useRef(null), [n, setN] = useState(0), [step, setStep] = useState(-1), live = useRef(true);
  const seen = useInView(ref, { once: true, amount: 0.5 }), b = ASK[n % ASK.length];
  const next = useCallback(async first => {
    if (!live.current) return; live.current = false;
    for (let s = 0; s < READS.length; s++) { setStep(s); await new Promise(r => setTimeout(r, 480)); }
    if (!first) { card.hold(); setN(v => v + 1); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }
    setStep(3); await card.play({ variant: 'generation', duration: 1800 });
    setStep(-1); live.current = true;
  }, []);
  useLayoutEffect(() => { card.hold(); }, []);
  useEffect(() => { if (seen) next(true); }, [seen]);
  useTicker(ref, 8500, () => next());
  return (
    <div className="summary" ref={ref}>
      <div className="agent">
        <ThinkingOrb state={step < 0 ? 'solving' : 'searching'} size={20} theme="light" aria-hidden="true" />
        {step < 0 ? <Swap id="done">Read 4 sources</Swap> : <Swap id={step}><span className="shimmer">{READS[step] || 'Writing the answer'}</span></Swap>}
        <button type="button" onClick={() => next()} disabled={step >= 0}>Ask about another</button>
      </div>
      <div ref={card.ref} className="summary-card">
        <h4>{b.change < 0 ? `Why did ${b.name} drop?` : `Can I raise the limit for ${b.name}?`}</h4>
        <p>{b.why}</p>
        <ul><li>Payment delay<b>{b.late} days</b></li><li>Health score this year<b>{b.trend[0]} to {b.score}</b></li><li>Suggested limit<b>{lakh(b.sug)}</b></li></ul>
      </div>
    </div>
  );
}

// 4. One business carried through all four stages.
const STAGES = [['onboarding', UserCheck, 'Onboarding', b => `${b.checks.filter(Boolean).length} of 5 checks`], ['credit', Scale, 'Credit', b => `${lakh(b.sug)} limit`], ['monitoring', Activity, 'Monitoring', b => (b.change < 0 ? `Score down ${-b.change}` : b.change ? `Score up ${b.change}` : 'Score steady')], ['compliance', ShieldCheck, 'Compliance', b => (b.gst === 'Late' ? 'GST filed late' : 'GST on time')]];
const RUN = ['orvani', 'kelvora', 'sundhara'].map(byId);
function Stages({ show }) {
  const ref = useRef(null), [n, setN] = useState(3), at = n % 5, b = RUN[Math.floor(n / 5) % RUN.length];
  useTicker(ref, 1000, () => setN(v => v + 1));
  return (
    <div className="stages" ref={ref}>
      <p><span>{b.name[0]}</span><Swap id={b.id}>{b.name}</Swap></p>
      <ol><li className="track" aria-hidden="true"><i style={{ transform: `scaleX(${Math.min(at, 3) / 3})` }} /></li>
        {STAGES.map(([v, Icon, name, text], i) => { const done = i <= at, bad = (v === 'monitoring' && b.change < -3) || (v === 'compliance' && b.gst === 'Late') || (v === 'onboarding' && !b.checks.every(Boolean)); return (
          <li key={v}><button type="button" data-done={done} data-bad={done && bad} onClick={() => show(v)}><i>{done && !bad ? <Check size={18} /> : <Icon size={18} />}</i><b>{name}</b><span data-on={done}>{text(b)}</span></button></li>); })}</ol>
    </div>
  );
}

const Copy = ({ show, title, text, view, filter = 'all', label }) => (
  <div className="copy"><h3>{title} <span>{text}</span></h3><button type="button" className="go" aria-label={label} onClick={() => show(view, filter)}><ArrowRight size={17} /></button></div>
);

export default function Bento({ show }) {
  const [play, setPlay] = useState(true);
  return (
    <section className="bento" id="benefits">
      <h2>Find the risk early. <span>Privue reads what a business files, owes and disputes, then tells you what to do about it.</span></h2>
      <Playing.Provider value={play}><div className="cells">
        <article className="wide"><Falling /><Copy show={show} title="Prevent financial losses." text="Identify risky customers and vendors before they cause losses." view="overview" filter="risk" label="See who is at risk in the dashboard" /></article>
        <article><Decide /><Copy show={show} title="Improve decision-making." text="Replace gut feelings and manual research with evidence-backed assessments." view="credit" label="See credit limits in the dashboard" /></article>
        <article><Summary /><Copy show={show} title="Automate business intelligence." text="Use AI to make complex business information easier to understand." view="monitoring" label="See what changed in the dashboard" /></article>
        <article className="wide"><Stages show={show} /><Copy show={show} title="Centralize risk management." text="Bring onboarding, credit assessment, monitoring and compliance into one platform." view="compliance" label="See compliance in the dashboard" /></article>
      </div></Playing.Provider>
      <p className="note">Sample businesses and illustrative figures.<button type="button" onClick={() => setPlay(!play)}>{play ? <Pause size={14} /> : <Play size={14} />}{play ? 'Pause animations' : 'Play animations'}</button></p>
    </section>
  );
}
