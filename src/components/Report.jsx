import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Check, X } from 'lucide-react';
import { BAND, CHECKS, MONTHS, SOURCES, band, lakh } from '../data.js';
import { Pill } from './Dashboard.jsx';
import { useGenerate } from '../lib/useGenerate.js';

const DRAWER = [0.32, 0.72, 0, 1];
const TABS = [['report', 'Report'], ['credit', 'Credit'], ['checks', 'Checks']];

function Chart({ d }) {
  const box = useRef(null), [w, setW] = useState(340), [at, setAt] = useState(null);
  useLayoutEffect(() => { const ro = new ResizeObserver(([e]) => setW(e.contentRect.width)); ro.observe(box.current); return () => ro.disconnect(); }, []);
  const x = i => 5 + (i * (w - 10)) / 11, y = n => 88 - ((n - 30) / 65) * 80, i = at ?? 11;
  return (
    <div className="chart" ref={box} onPointerLeave={() => setAt(null)}
      onPointerMove={e => setAt(Math.max(0, Math.min(11, Math.round(((e.clientX - box.current.getBoundingClientRect().left - 5) / (w - 10)) * 11))))}>
      <svg width={w} height="112" role="img" aria-label={`Health score in 2026, from ${d[0]} in January to ${d[11]} in December`}>
        <line x1="0" x2={w} y1="88" y2="88" className="axis" /><line x1="0" x2={w} y1={y(50)} y2={y(50)} className="limit" />
        <text x="0" y={y(50) + 15}>At risk below 50</text>
        <polygon points={`${x(0)},88 ${d.map((n, k) => `${x(k)},${y(n)}`).join(' ')} ${x(11)},88`} className="area" />
        {at !== null && <line x1={x(i)} x2={x(i)} y1="4" y2="88" className="cross" />}
        <polyline points={d.map((n, k) => `${x(k)},${y(n)}`).join(' ')} /><circle cx={x(i)} cy={y(d[i])} r="4.5" />
        <text x="0" y="108">Jan</text><text x={w} y="108" textAnchor="end">Dec 2026</text>
      </svg>
      {at !== null && <span className="tip" style={{ left: Math.max(32, Math.min(w - 32, x(i))), top: y(d[i]) }}>{MONTHS[i]}: {d[i]}</span>}
    </div>
  );
}

export default function Report({ b, start, fresh, onClose, change }) {
  const [tab, setTab] = useState(start);
  const [limit, setLimit] = useState(b.limit);
  const panel = useRef(null);
  const body = useGenerate();
  useLayoutEffect(() => { if (fresh) body.hold(); }, []);
  useEffect(() => { if (!fresh) return; const t = setTimeout(() => body.play({ duration: 1900 }), 620); return () => clearTimeout(t); }, []);
  const phone = matchMedia('(max-width:820px)').matches;
  const away = phone ? { y: '100%' } : { x: '100%' };
  const k = band(b.score), used = Math.round((b.due / limit) * 100), max = Math.max(b.limit, b.sug) * 1.5;
  useEffect(() => { setLimit(b.limit); }, [b.id, b.limit]);
  useEffect(() => { panel.current.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    const esc = e => e.key === 'Escape' && onClose();
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, [onClose]);

  return (
    <>
      <motion.div className="scrim" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.2 } }} transition={{ duration: 0.3 }} />
      <motion.section ref={panel} tabIndex={-1} className="drawer" role="dialog" aria-label={`Report for ${b.name}`}
        initial={away} animate={{ x: 0, y: 0 }} exit={{ ...away, transition: { duration: 0.22, ease: DRAWER } }} transition={{ duration: 0.36, ease: DRAWER }}>
        <header><div><h3>{b.name}</h3><span>{b.kind}</span></div><button type="button" className="icon-btn" onClick={onClose} aria-label="Close report"><X size={18} /></button></header>
        <div ref={body.ref} className="drawer-body">
        <div className="seg wide" role="group" aria-label="Report sections">
          {TABS.map(([id, name]) => <button key={id} type="button" aria-pressed={id === tab} onClick={() => setTab(id)}>
            {id === tab && <motion.span layoutId="rep" className="seg-on" transition={{ type: 'spring', duration: 0.3, bounce: 0 }} />}<span>{name}</span></button>)}
        </div>

        {tab === 'report' && <>
          <div className="score"><b>{b.score}</b><span>out of 100</span>{b.held ? <Pill k="held">On hold</Pill> : <Pill k={k}>{BAND[k]}</Pill>}</div>
          <Chart d={b.trend} />
          <p>{b.why}</p>
          <dl className="sources">{SOURCES.map(([name, m], i) => <div key={name}><dt>{name}</dt><dd className="ticks" style={{ '--v': b.pts[i] / m }} /><dd>{b.pts[i]}/{m}</dd></div>)}</dl>
          <button type="button" className={`btn ${b.held ? 'quiet' : ''}`} onClick={() => b.held ? change(b.id, { held: false }, `${b.name} can order again`, 'Orders released') : change(b.id, { held: true }, `New orders held for ${b.name}`, 'New orders held')}>{b.held ? 'Release orders' : 'Hold new orders'}</button>
        </>}

        {tab === 'credit' && <>
          <div className="score"><b>{lakh(limit)}</b><span>credit limit</span></div>
          <div className="slide">
            <input id="limit" type="range" min="5" max={max} step="1" value={limit} onChange={e => setLimit(+e.target.value)} aria-label="Credit limit in lakh rupees" aria-valuetext={lakh(limit)} />
            <div><span>₹5 L</span><span>{lakh(max)}</span></div>
          </div>
          <dl className="facts">
            <div><dt>Outstanding</dt><dd>{lakh(b.due)}</dd></div>
            <div><dt>Limit used</dt><dd className={used > 100 ? 'risk' : ''}>{used}%</dd></div>
            <div><dt>Suggested limit</dt><dd>{lakh(b.sug)}</dd></div>
            <div><dt>Payment terms</dt><dd>{b.terms ? `${b.terms} days` : 'Prepaid'}</dd></div>
          </dl>
          <p>{used > 100 ? `This limit is ${lakh(b.due - limit)} below what they already owe, so new orders stop until they pay it down.` : `They could order ${lakh(limit - b.due)} more before reaching this limit.`}</p>
          <button type="button" className="btn quiet" disabled={limit === b.sug} onClick={() => setLimit(b.sug)}>Use suggested limit</button>
          <button type="button" className="btn" disabled={limit === b.limit} onClick={() => change(b.id, { limit }, `Limit set to ${lakh(limit)} for ${b.name}`, `Limit set to ${lakh(limit)}`)}>Apply limit</button>
        </>}

        {tab === 'checks' && <>
          <div className="score"><b>{b.checks.filter(Boolean).length}</b><span>of 5 checks passed</span>{b.checks.every(Boolean) ? <Pill k="good">Approved</Pill> : <Pill k="watch">In review</Pill>}</div>
          <ul className="checks">{CHECKS.map((c, i) => <li key={c}><label>
            <input id={`chk-${i}`} type="checkbox" checked={b.checks[i]} onChange={() => { const on = !b.checks[i]; change(b.id, { checks: b.checks.map((v, n) => (n === i ? on : v)) }, `${c}: ${on ? 'passed' : 'reopened'}`, on ? 'Check passed' : 'Check reopened'); }} />
            <span className="box"><Check size={14} strokeWidth={3} /></span>{c}</label></li>)}</ul>
          <p>When all five pass, the business moves to Approved.</p>
        </>}
        </div>
      </motion.section>
    </>
  );
}
