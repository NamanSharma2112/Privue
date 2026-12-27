import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Activity, AlertTriangle, ArrowDown, ArrowUp, Building2, CalendarClock, CircleCheck, ClipboardCheck, FileWarning, IndianRupee, LayoutGrid, Scale as ScaleIcon, Search, ShieldCheck, TrendingDown, TrendingUp, UserCheck, Wallet } from 'lucide-react';
import { ACTIVITY, BAND, BUSINESSES, CHECKS, DUE, band, lakh, sum } from '../data.js';
import Report from './Report.jsx';

const SPRING = { type: 'spring', duration: 0.3, bounce: 0 };
const signed = n => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');
const passed = b => b.checks.filter(Boolean).length;

export const Pill = ({ k, children }) => <span className={`pill ${k}`}><i />{children}</span>;
const Meter = ({ v, k = '' }) => <span className={`ticks ${k}`} style={{ '--v': Math.min(1, v) }} />;
const Spark = ({ d }) => <svg className="spark" viewBox="0 0 88 24" aria-hidden="true"><polyline points={d.map((n, i) => `${i * 8},${22 - ((n - 35) / 55) * 20}`).join(' ')} /></svg>;

/* Each view: icon, name, four figures [icon, label, value, note, alert] and
   columns { h: heading, w: width %, cell, num: right-aligned, by: sort value, x: hidden on phones }. */
const VIEWS = {
  overview: { icon: LayoutGrid, name: 'Overview',
    kpis: l => { const risk = l.filter(b => b.score < 50), due = sum(l, b => b.due), rd = sum(risk, b => b.due), late = l.filter(b => b.late > 15).length; return [
      [Building2, 'Businesses', l.length, `${risk.length} at risk`],
      [Wallet, 'Outstanding', lakh(due), `of ${lakh(sum(l, b => b.limit))} limits`],
      [AlertTriangle, 'At risk', lakh(rd), `${Math.round((rd / due) * 100)}% of outstanding`],
      [CalendarClock, 'Late payers', late, 'over 15 days', true]]; },
    cols: [
      { h: 'Health', w: 24, by: b => b.score, cell: b => <span className="with-meter"><Meter v={b.score / 100} k={band(b.score)} /><b>{b.score}</b></span> },
      { h: 'Status', w: 17, x: 1, cell: b => b.held ? <Pill k="held">On hold</Pill> : <Pill k={band(b.score)}>{BAND[band(b.score)]}</Pill> },
      { h: 'Outstanding', w: 16, num: 1, by: b => b.due, cell: b => lakh(b.due) },
      { h: 'Late', w: 12, num: 1, x: 1, by: b => b.late, cell: b => (b.late ? `${b.late} days` : '–') }] },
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

export default function Dashboard({ view, setView, filter, setFilter, ask }) {
  const [{ list, log }, setData] = useState({ list: BUSINESSES, log: ACTIVITY });
  const [q, setQ] = useState('');
  const [sort, setSort] = useState({ h: 'Health', dir: 1 });
  const [open, setOpen] = useState(null);
  const [toast, setToast] = useState(null);
  const [fresh, setFresh] = useState(false); // true when the report should be generated on screen
  useEffect(() => { if (ask) { setFresh(true); setOpen(ask.id); } }, [ask]);
  const opener = useRef(null);
  const V = VIEWS[view];
  const byId = id => list.find(b => b.id === id);
  useEffect(() => { setQ(''); }, [view, filter]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 5000); return () => clearTimeout(t); }, [toast]);

  const rows = useMemo(() => {
    const col = V.cols.find(c => c.h === sort.h && c.by), key = col ? col.by : b => b.score, dir = col ? sort.dir : 1;
    return list.filter(b => (filter === 'all' || band(b.score) === filter) && `${b.name} ${b.kind}`.toLowerCase().includes(q.trim().toLowerCase()))
      .sort((a, b) => (key(a) - key(b)) * dir);
  }, [list, V, sort, filter, q]);

  // Every change goes through here, so each one is logged and can be undone.
  const change = (id, patch, text, note) => {
    const before = { list, log };
    setData({ list: list.map(b => (b.id === id ? { ...b, ...patch } : b)), log: [[id, note, 'Just now'], ...log].slice(0, 3) });
    setToast({ text, undo: () => { setData(before); setToast(null); } });
  };
  const openReport = (id, e) => { opener.current = e.currentTarget; setFresh(false); setOpen(id); };
  const close = () => { setOpen(null); opener.current?.focus?.({ preventScroll: true }); };
  const Row = ({ id, text, when }) => (
    <li><button type="button" onClick={e => openReport(id, e)}><i className={band(byId(id).score)} /><span><b>{byId(id).name}</b>{text}</span><time>{when}</time></button></li>
  );

  return (
    <div className="app">
      <aside className="side" aria-label="Dashboard views">
        <div className="brand"><span>P</span>Your portfolio</div>
        {Object.entries(VIEWS).map(([k, { icon: Icon, name }]) => (
          <button key={k} type="button" aria-pressed={k === view} onClick={() => setView(k)}>
            {k === view && <motion.span layoutId="side" className="side-on" transition={SPRING} />}
            <Icon size={16} /><span>{name}</span>
          </button>
        ))}
        <h4>Needs action</h4>
        {list.filter(b => b.score < 50).map(b => (
          <button key={b.id} type="button" className="fav" onClick={e => openReport(b.id, e)}><i className="risk" /><span>{b.name}</span></button>
        ))}
      </aside>

      <div className="work">
        <header>
          <div className="crumb"><span>Portfolio</span><span aria-hidden="true">/</span><h2>{V.name}</h2></div>
          <label className="find"><Search size={16} /><input id="find" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search businesses" aria-label="Search businesses" /></label>
        </header>
        <div className="body">
          <dl className="card kpis">
            {V.kpis(list).map(([Icon, label, value, note, alert]) => (
              <div key={label}>
                <dt><Icon size={14} />{label}</dt>
                <dd className={alert && value ? 'risk' : ''}>
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span key={`${view}${value}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}>{value}</motion.span>
                  </AnimatePresence>
                </dd>
                <dd className="kpi-note">{note}</dd>
              </div>
            ))}
          </dl>

          <section className={`card table ${rows.length === list.length ? 'full' : ''}`} aria-label="Businesses">
            <div className="card-head">
              <h3>Businesses</h3>
              <div className="seg" role="group" aria-label="Filter by health">
                {FILTERS.map(([k, name]) => (
                  <button key={k} type="button" aria-pressed={k === filter} onClick={() => setFilter(k)}>
                    {k === filter && <motion.span layoutId="seg" className="seg-on" transition={SPRING} />}
                    <span>{name} <small>{k === 'all' ? list.length : list.filter(b => band(b.score) === k).length}</small></span>
                  </button>
                ))}
              </div>
            </div>
            <table>
              <colgroup><col />{V.cols.map(c => <col key={c.h} className={c.x ? 'x' : ''} style={{ width: `${c.w}%` }} />)}</colgroup>
              <thead><tr><th scope="col">Business</th>
                {V.cols.map(c => {
                  const on = sort.h === c.h, Arrow = sort.dir > 0 ? ArrowUp : ArrowDown;
                  return <th key={c.h} scope="col" className={`${c.num ? 'num' : ''} ${c.x ? 'x' : ''}`} aria-sort={on && c.by ? (sort.dir > 0 ? 'ascending' : 'descending') : undefined}>
                    {c.by ? <button type="button" onClick={() => setSort({ h: c.h, dir: on ? -sort.dir : 1 })}>{c.h}{on && <Arrow size={12} />}</button> : c.h}</th>;
                })}</tr></thead>
              <tbody>
                {rows.map(b => (
                  <tr key={b.id} onClick={e => openReport(b.id, { currentTarget: e.currentTarget.querySelector('button') })}>
                    <td><button type="button" className="name" aria-label={`Open report for ${b.name}`}>{b.name}<small>{b.kind}</small></button></td>
                    {V.cols.map(c => <td key={c.h} className={`${c.num ? 'num' : ''} ${c.x ? 'x' : ''}`}>{c.cell(b)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows.length && <p className="empty">No business matches “{q}”. Clear the search or choose All.</p>}
          </section>

          <div className="rail">
            <section className="card feed"><div className="card-head"><h3>Due soon</h3></div>
              {DUE.map(([g, items]) => <div key={g}><h4>{g}</h4><ul>{items.map(([id, t, w]) => <Row key={id} id={id} text={t} when={w} />)}</ul></div>)}
            </section>
            <section className="card feed"><div className="card-head"><h3>Recent activity</h3></div>
              <ul>{log.map(([id, t, w]) => <Row key={id + t} id={id} text={t} when={w} />)}</ul>
            </section>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open && <Report key={ask && fresh ? `ask${ask.n}` : 'report'} fresh={fresh} b={byId(open)} start={view === 'credit' ? 'credit' : view === 'onboarding' ? 'checks' : 'report'} onClose={close} change={change} />}
      </AnimatePresence>
      <div className="toasts" aria-live="polite">
        <AnimatePresence>
          {toast && (
            <motion.div key="toast" className="toast" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 24, transition: { duration: 0.2 } }} transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}>
              <span>{toast.text}</span><button type="button" onClick={toast.undo}>Undo</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
