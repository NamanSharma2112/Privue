import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useSpring } from 'motion/react';
import { BAND, BUSINESSES, SOURCES, band } from '../data.js';
import FIG from '../assets/scale.json'; // pre-drawn with the Isomatric kit

const G = FIG.geo, IDS = Object.keys(FIG.weights);
const [BEFORE, AFTER] = FIG.svg.split('<g id="weights"></g>');
const [DIAL, REST] = AFTER.split(/<path id="needle"[^>]*>/);
const Raw = ({ html }) => <g dangerouslySetInnerHTML={{ __html: html }} />;

// The dial runs from 0 to 100 over 270 degrees, drawn in the plane of its face.
const needlePath = n => {
  const a = -Math.PI * 0.75 + (n / 100) * Math.PI * 1.5;
  const at = r => [0, 1].map(i => (G.c[i] + G.x[i] * Math.sin(a) * r - G.y[i] * Math.cos(a) * r).toFixed(2)).join(' ');
  return `M${at(-7)}L${at(G.r)}`;
};

export default function Scale() {
  const [id, setId] = useState('varnika');
  const [off, setOff] = useState([false, false, false, false]);
  const b = BUSINESSES.find(x => x.id === id);
  const reduce = useReducedMotion();
  const total = b.pts.reduce((a, p, i) => a + (off[i] ? 0 : p), 0), all = !off.some(Boolean);
  const needle = useRef(null), spring = useSpring(0, { stiffness: 110, damping: 13 });
  useEffect(() => { reduce ? spring.jump(total) : spring.set(total); }, [total, reduce, spring]);
  useEffect(() => { const draw = v => needle.current.setAttribute('d', needlePath(v)); draw(spring.get()); return spring.on('change', draw); }, [spring]);
  const plates = useMemo(() => { let below = 0; return b.pts.map((p, i) => { const y = G.up[1] * below; if (!off[i]) below += p; return y; }); }, [b, off]);

  return (
    <section className="weigh" id="score"><div>
      <svg className="iso-svg" viewBox="60 60 480 330" role="img" aria-label="A platform scale. Each source of evidence is a plate as thick as the points it earned, and the dial shows the health score.">
        <Raw html={BEFORE} />
        <AnimatePresence initial={false}>
          {b.pts.map((_, i) => !off[i] && (
            <motion.g key={`${id}${i}`} initial={{ y: plates[i] - 36, opacity: 0 }} animate={{ y: plates[i], opacity: 1 }} exit={{ y: plates[i] - 36, opacity: 0, transition: { duration: 0.2 } }}
              transition={{ type: 'spring', duration: 0.5, bounce: 0.15, opacity: { duration: 0.2 } }}><Raw html={FIG.weights[id][i]} /></motion.g>
          ))}
        </AnimatePresence>
        <Raw html={DIAL} /><path ref={needle} className="iso-line needle" /><Raw html={REST || ''} />
      </svg>
      <div>
        <h2>One score, weighed from the evidence. <span>Take a source off the scale to see how much rests on it.</span></h2>
        <div className="seg wide who" role="group" aria-label="Sample business">
          {IDS.map(k => <button key={k} type="button" aria-pressed={k === id} onClick={() => { setId(k); setOff([false, false, false, false]); }}>
            {k === id && <motion.span layoutId="who" className="seg-on" transition={{ type: 'spring', duration: 0.3, bounce: 0 }} />}<span>{BUSINESSES.find(x => x.id === k).name}</span></button>)}
        </div>
        <ul className="checks weights">{SOURCES.map(([name, m], i) => <li key={name}><label>
          <input id={`ev-${i}`} type="checkbox" checked={!off[i]} onChange={() => setOff(off.map((v, n) => (n === i ? !v : v)))} />
          <span className="box"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg></span>{name}<span className="pts">{b.pts[i]} of {m}</span></label></li>)}</ul>
        <p className="sum"><span>{all ? `Health score: ${BAND[band(total)].toLowerCase()}` : 'Points on the scale'}</span><output className={all ? band(total) : ''}>{total}</output></p>
        <p className="note">Sample businesses and illustrative weights.</p>
      </div>
    </div></section>
  );
}
