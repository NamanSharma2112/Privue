import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Activity, AlertTriangle, Command, Pause, Play, Sparkles, Star, Workflow as FlowIcon, ArrowDown, ArrowUp, Building2, CalendarClock, CircleCheck, ClipboardCheck, FileWarning, IndianRupee, LayoutGrid, Scale as ScaleIcon, Search, ShieldCheck, TrendingDown, TrendingUp, UserCheck, Wallet } from 'lucide-react';
import { BAND, BUSINESSES, CHECKS, band, lakh, sum } from '../data.js';
import Report from './Report.jsx';
import Ask from './Ask.jsx';
import Workflow from './Workflow.jsx';
import { Avatar, Chip } from './bits.jsx';
import { Lights } from './Satellites.jsx';

const signed = n => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');
const passed = b => b.checks.filter(Boolean).length;

export const Pill = Chip;
const Meter = ({ v, k = '' }) => <span className={`ticks ${k}`} style={{ '--v': Math.min(1, v) }} />;
const Spark = ({ d }) => <svg className="spark" viewBox="0 0 88 24" aria-hidden="true"><polyline points={d.map((n, i) => `${i * 8},${22 - ((n - 35) / 55) * 20}`).join(' ')} /></svg>;

/* Each view: icon, name, four figures [icon, label, value, note, alert] and
   columns { h: heading, w: width %, cell, num: right-aligned, by: sort value, x: hidden on phones }. */
const VIEWS = {
  overview: { icon: LayoutGrid, name: 'Businesses',
    kpis: l => { const risk = l.filter(b => b.score < 50), due = sum(l, b => b.due), rd = sum(risk, b => b.due), late = l.filter(b => b.late > 15).length; return [
      [Building2, 'Businesses', l.length, `${risk.length} at risk`],
      [Wallet, 'Outstanding', lakh(due), `of ${lakh(sum(l, b => b.limit))} limits`],
      [AlertTriangle, 'At risk', lakh(rd), `${Math.round((rd / due) * 100)}% of outstanding`],
      [CalendarClock, 'Late payers', late, 'over 15 days', true]]; },
    cols: [
      { h: 'Outstanding', w: 17, num: 1, by: b => b.due, cell: b => lakh(b.due) },
      { h: 'Late', w: 12, num: 1, x: 1, by: b => b.late, cell: b => (b.late ? `${b.late} days` : '–') },
      { h: 'Health', w: 17.5, ai: 1, by: b => b.score, cell: b => <Chip k={band(b.score)}>{b.score}</Chip> },
      { h: 'Advice', w: 20, ai: 1, x: 1, cell: b => (b.held ? <Chip k="held">On hold</Chip> : <Chip k={band(b.score)}>{b.score < 50 ? (/vendor/.test(b.kind) ? 'Stop advances' : 'Hold orders') : b.sug < b.limit ? 'Cut limit' : b.sug > b.limit ? 'Raise limit' : 'Keep limit'}</Chip>) }] },
  onboarding: { icon: UserCheck, name: 'Onboarding',
    kpis: l => { const ok = l.filter(b => passed(b) === 5).length, p = sum(l, passed); return [
      [CircleCheck, 'Approved', ok, `of ${l.length} businesses`],
      [UserCheck, 'In review', l.length - ok, 'checks not finished'],
      [ClipboardCheck, 'Checks passed', p, `of ${l.length * CHECKS.length}`],
      [FileWarning, 'Checks open', l.length * 5 - p, 'need a person', l.length * 5 - p > 0]]; },
    cols: [
      { h: 'Checks', w: 27, by: passed, cell: b => <span className="with-meter"><Meter v={passed(b) / 5} /><b>{passed(b)}/5</b></span> },
      { h: 'Status', w: 20, cell: b => passed(b) === 5 ? <Pill k="good">Approved</Pill> : <Pill k="watch">In review</Pill> },
      { h: 'Licence ends', w: 17, num: 1, x: 1, cell: b => b.lic }] },
  credit: { icon: ScaleIcon, name: 'Credit',
    kpis: l => { const over = l.filter(b => b.due > b.limit).length; return [
      [IndianRupee, 'Total limits', lakh(sum(l, b => b.limit)), `${Math.round((sum(l, b => b.due) / sum(l, b => b.limit)) * 100)}% used`],
      [ScaleIcon, 'Suggested', lakh(sum(l, b => b.sug)), 'based on health'],
      [TrendingDown, 'Limits to cut', l.filter(b => b.sug < b.limit).length, 'above suggested'],
      [AlertTriangle, 'Over limit', over, over ? 'needs attention' : 'none right now', over > 0]]; },
    cols: [
      { h: 'Used', w: 26, by: b => b.due / b.limit, cell: b => <span className="with-meter"><Meter v={b.due / b.limit} k={b.due > b.limit ? 'risk' : ''} /><b>{Math.round((b.due / b.limit) * 100)}%</b></span> },
      { h: 'Limit', w: 13, num: 1, by: b => b.limit, cell: b => lakh(b.limit) },
      { h: 'Suggested', w: 15, num: 1, x: 1, by: b => b.sug, cell: b => lakh(b.sug) },
      { h: 'Terms', w: 13, num: 1, x: 1, by: b => b.terms, cell: b => (b.terms ? `${b.terms} days` : 'Prepaid') }] },
  monitoring: { icon: Activity, name: 'Monitoring',
    kpis: l => { const f = l.filter(b => b.change < 0); return [
      [TrendingDown, 'Falling', f.length, 'since September'],
      [TrendingUp, 'Rising', l.filter(b => b.change > 0).length, 'since September'],
      [AlertTriangle, 'At risk', l.filter(b => b.score < 50).length, 'score below 50', true],
      [Activity, 'Biggest drop', signed(Math.min(...l.map(b => b.change))), 'Varnika Medicos']]; },
    cols: [
      { h: '2026', w: 20, x: 1, cell: b => <Spark d={b.trend} /> },
      { h: 'Change', w: 14, num: 1, by: b => b.change, cell: b => <b className={b.change < 0 ? 'risk' : b.change > 0 ? 'good' : ''}>{signed(b.change)}</b> },
      { h: 'Latest signal', w: 32, cell: b => b.signal }] },
  compliance: { icon: ShieldCheck, name: 'Compliance',
    kpis: l => [
      [CircleCheck, 'GST on time', l.filter(b => b.gst === 'On time').length, `of ${l.length} businesses`],
      [FileWarning, 'Open cases', sum(l, b => b.cases), `across ${l.filter(b => b.cases).length} businesses`],
      [CalendarClock, 'Licences ending', l.filter(b => /(Jan|Feb|Mar) 2027/.test(b.lic)).length, 'by March 2027'],
      [AlertTriangle, 'To review', l.filter(b => b.cases > 1 || b.gst === 'Late').length, 'needs attention', true]],
    cols: [
      { h: 'GST returns', w: 22, cell: b => <Pill k={b.gst === 'Late' ? 'risk' : 'good'}>{b.gst}</Pill> },
      { h: 'Licence ends', w: 22, num: 1, x: 1, cell: b => b.lic },
      { h: 'Open cases', w: 20, num: 1, by: b => b.cases, cell: b => b.cases || '–' }] },
};
const FILTERS = [['all', 'All'], ['risk', 'At risk'], ['watch', 'Watch'], ['good', 'Healthy']];
const NAV = [['ask', Sparkles, 'Ask Privue'], ...Object.entries(VIEWS).map(([k, v]) => [k, v.icon, v.name]), ['workflows', FlowIcon, 'Workflows']];
const TOUR = [['ask', 7600], ['overview', 6400], ['workflows', 7000]], SEEDS = ['varnika', 'orvani', 'nirvela'];

// Quick actions: jump to a view or open a business.
function Palette({ list, go, open, close }) {
  const [q, setQ] = useState(''), [i, setI] = useState(0), box = useRef(null);
  useEffect(() => { box.current.focus({ preventScroll: true }); }, []);
  const items = [...NAV.map(([k, Icon, name]) => ({ key: k, name: `Go to ${name}`, icon: <Icon size={15} />, run: () => go(k) })), ...list.map(b => ({ key: b.id, name: b.name, icon: <Avatar b={b} />, run: e => open(b.id, e) }))]
    .filter(x => x.name.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 7);
  const keys = e => {
    if (e.key === 'Escape') close(); else if (e.key === 'ArrowDown') setI((i + 1) % items.length); else if (e.key === 'ArrowUp') setI((i - 1 + items.length) % items.length); else if (e.key === 'Enter') { items[i]?.run(e); close(); } else return;
    e.preventDefault();
  };
  return (
    <div className="palette-wrap" onPointerDown={e => e.target === e.currentTarget && close()}>
      <div className="palette" role="dialog" aria-label="Quick actions" onKeyDown={keys}>
        <input id="quick" ref={box} value={q} onChange={e => { setQ(e.target.value); setI(0); }} placeholder="Type a business or a view" aria-label="Type a business or a view" autoComplete="off" />
        <ul>{items.map((x, n) => <li key={x.key}><button type="button" data-on={n === i} onPointerEnter={() => setI(n)} onClick={e => { x.run(e); close(); }}>{x.icon}{x.name}</button></li>)}{!items.length && <li className="empty">Nothing matches “{q}”.</li>}</ul>
      </div>
    </div>
  );
}

export default function Dashboard({ view, setView, filter, setFilter, live, play, setPlay }) {
  const [list, setList] = useState(BUSINESSES);
  const [q, setQ] = useState('');
  const [sort, setSort] = useState({ h: 'Health', dir: 1 });
  const [open, setOpen] = useState(null);
  const [quick, setQuick] = useState(false);
  const [toast, setToast] = useState(null);
  const [fresh, setFresh] = useState(false); // true when the report should be generated on screen
  const [lap, setLap] = useState(0);
  const [filled, setFilled] = useState(99); // rows whose AI columns have an answer
  const root = useRef(null), opener = useRef(null);
  const V = VIEWS[view], reduce = useReducedMotion();
  const byId = id => list.find(b => b.id === id);

  useEffect(() => { setQ(''); }, [view, filter]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 5000); return () => clearTimeout(t); }, [toast]);
  useEffect(() => {
    if (view !== 'overview' || reduce) { setFilled(99); return; }
    setFilled(-3); const id = setInterval(() => setFilled(n => (n > 8 ? n : n + 1)), 190); return () => clearInterval(id);
  }, [view, reduce]);
  // The tour moves through three views until someone uses the window.
  useEffect(() => {
    if (!live || open || quick) return;
    const i = TOUR.findIndex(([v]) => v === view); if (i < 0) return;
    const t = setTimeout(() => { if (i === TOUR.length - 1) setLap(n => n + 1); setFilter('all'); setView(TOUR[(i + 1) % TOUR.length][0]); }, TOUR[i][1]);
    return () => clearTimeout(t);
  }, [live, view, open, quick]);

  const rows = useMemo(() => {
    if (!V) return [];
    const col = V.cols.find(c => c.h === sort.h && c.by), key = col ? col.by : b => b.score, dir = col ? sort.dir : 1;
    return list.filter(b => (filter === 'all' || band(b.score) === filter) && `${b.name} ${b.kind}`.toLowerCase().includes(q.trim().toLowerCase()))
      .sort((a, b) => (key(a) - key(b)) * dir);
  }, [list, V, sort, filter, q]);

  // Every change goes through here, so each one can be undone.
  const change = (id, patch, text) => {
    const before = list;
    setList(list.map(b => (b.id === id ? { ...b, ...patch } : b)));
    setToast({ text, undo: () => { setList(before); setToast(null); } });
  };
  const hold = b => change(b.id, { held: !b.held }, b.held ? `${b.name} can order again` : `New orders held for ${b.name}`);
  const openReport = (id, e, draw = false) => { opener.current = e?.currentTarget; setFresh(draw); setOpen(id); };
  const close = () => { setOpen(null); opener.current?.focus?.({ preventScroll: true }); };
  const go = k => { setFilter('all'); setView(k); };
  const [, Icon, title] = NAV.find(([k]) => k === view);

  return (
    <div className="chrome" ref={root} onPointerDownCapture={e => !e.target.closest('.tour') && setPlay(false)} onKeyDownCapture={e => !e.target.closest('.tour') && e.key !== 'Tab' && setPlay(false)}>
      <div className="titlebar"><Lights />{!reduce && <button type="button" className="tour" onClick={() => { if (!play && !TOUR.some(([v]) => v === view)) setView('ask'); setPlay(!play); }} aria-label={play ? 'Pause the tour' : 'Play the tour'}>{play ? <Pause size={12} /> : <Play size={12} />}</button>}</div>
      <div className="app">
        <aside className="side" aria-label="Dashboard views">
          <div className="brand"><span>P</span>Your portfolio</div>
          <button type="button" className="quick" onClick={() => setQuick(true)}><Command size={14} /><span>Quick actions</span></button>
          <div className="nav">{NAV.map(([k, I, name]) => (
            <button key={k} type="button" aria-pressed={k === view} onClick={() => go(k)}>
              {k === view && <span className="side-on" />}
              <I size={15} /><span>{name}</span></button>))}</div>
          <h4>Needs action</h4>
          {list.filter(b => b.score < 50).map(b => <button key={b.id} type="button" className="fav" onClick={e => openReport(b.id, e)}><Avatar b={b} /><span>{b.name}</span></button>)}
        </aside>

        <div className="work">
          <header><Icon size={15} /><h2>{title}</h2><Star size={14} className="star" aria-hidden="true" />
            {V && <label className="find"><Search size={14} /><input id="find" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search" aria-label="Search businesses" /></label>}</header>
          {view === 'ask' && <Ask key={lap} seed={SEEDS[lap % SEEDS.length]} list={list} onReport={(id, e) => openReport(id, e, true)} onHold={hold} />}
          {view === 'workflows' && <Workflow />}
          {V && <>
            <div className="tools" role="group" aria-label="Filter by health">{FILTERS.map(([k, name]) => (
              <button key={k} type="button" aria-pressed={k === filter} onClick={() => setFilter(k)}>{name}<small>{k === 'all' ? list.length : list.filter(b => band(b.score) === k).length}</small></button>))}</div>
            <div className="grid-wrap"><table>
              <colgroup><col />{V.cols.map(c => <col key={c.h} className={c.x ? 'x' : ''} style={{ width: `${c.w}%` }} />)}</colgroup>
              <thead><tr><th scope="col">Business</th>
                {V.cols.map(c => {
                  const on = sort.h === c.h, Arrow = sort.dir > 0 ? ArrowUp : ArrowDown;
                  return <th key={c.h} scope="col" className={`${c.num ? 'num' : ''} ${c.x ? 'x' : ''}`} aria-sort={on && c.by ? (sort.dir > 0 ? 'ascending' : 'descending') : undefined}>
                    {c.by ? <button type="button" onClick={() => setSort({ h: c.h, dir: on ? -sort.dir : 1 })}>{c.h}{on && <Arrow size={12} />}</button> : c.h}{c.ai && <em>AI</em>}</th>;
                })}</tr></thead>
              <tbody>{rows.map((b, i) => (
                <tr key={b.id} onClick={e => openReport(b.id, { currentTarget: e.currentTarget.querySelector('button') })}>
                  <td><button type="button" className="name" aria-label={`Open report for ${b.name}`}><Avatar b={b} /><span>{b.name}<small>{b.kind}</small></span></button></td>
                  {V.cols.map(c => <td key={c.h} className={`${c.num ? 'num' : ''} ${c.x ? 'x' : ''} ${c.ai ? 'ai' : ''}`}>{c.ai && i > filled ? <span className="shimmer reading">Reading</span> : <span className={c.ai ? 'landed' : ''}>{c.cell(b)}</span>}</td>)}
                </tr>))}</tbody>
            </table>{!rows.length && <p className="empty">No business matches “{q}”. Clear the search or choose All.</p>}</div>
            <dl className="totals">{V.kpis(list).map(([, label, value, note, alert]) => <div key={label}><dt>{label}</dt><dd className={alert && value ? 'risk' : ''} title={note}>{value}</dd></div>)}</dl>
          </>}
        </div>

        {quick && <Palette list={list} go={go} open={openReport} close={() => setQuick(false)} />}
        <AnimatePresence>
          {open && <Report key="report" fresh={fresh} b={byId(open)} start={view === 'credit' ? 'credit' : view === 'onboarding' ? 'checks' : 'report'} onClose={close} change={change} />}
        </AnimatePresence>
        <div className="toasts" aria-live="polite"><AnimatePresence>
          {toast && (
            <motion.div key="toast" className="toast" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 24, transition: { duration: 0.2 } }} transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}>
              <span>{toast.text}</span><button type="button" onClick={toast.undo}>Undo</button></motion.div>)}
        </AnimatePresence></div>
      </div>
    </div>
  );
}
