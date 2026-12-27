import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { Pause, Play } from 'lucide-react';
import iso from '../assets/iso.png';
import dpiit from '../assets/dpiit.png';
import nextgen from '../assets/nextgen.png';
import fof from '../assets/fof.png';

const CERTS = [
  { src: iso, w: 54, alt: 'ISO', title: 'ISO Certified.', text: 'Information security and data-handling practices across the Privue platform.' },
  { src: dpiit, w: 116, alt: 'DPIIT Startup India', title: 'DPIIT Recognised Startup.', text: 'Department for Promotion of Industry and Internal Trade, Government of India.' },
  { src: nextgen, w: 94, alt: 'NextGen Pharma Summit and Awards', title: 'Excellence in AI-Powered Technology Enablement.', text: 'NextGen Pharma Summit & Awards 2026.' },
  { src: fof, w: 150, alt: '21st Edition Future of Finance Summit and Awards 2026', title: 'Emerging Technology in Receivables & Collections Intelligence.', text: 'Partner at the 21st Edition Future of Finance Summit & Awards 2026.' },
];

/* The line under the active logo is the timer. It waits while hovered, focused, off screen or paused. */
export default function Certifications() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const ref = useRef(null);
  const seen = useInView(ref, { amount: 0.4 });
  const reduce = useReducedMotion();
  useEffect(() => { if (reduce) setPaused(true); }, [reduce]);
  return (
    <section ref={ref} className="certs" id="certifications" aria-label="Certifications and recognition"
      onPointerEnter={e => e.pointerType === 'mouse' && setHeld(true)} onPointerLeave={() => setHeld(false)}
      onFocus={e => e.target.matches(':focus-visible') && setHeld(true)} onBlur={() => setHeld(false)}>
      <div className="cert-row">
        {CERTS.map((x, n) => (
          <button key={x.title} type="button" className="cert" aria-pressed={n === i} onClick={() => setI(n)}>
            <img src={x.src} alt={x.alt} width={x.w} style={{ width: x.w }} />
            {n === i && <i key={i} data-run={seen && !held && !paused} onAnimationEnd={() => setI((i + 1) % CERTS.length)} />}
          </button>
        ))}
      </div>
      <div className="cert-line">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.p key={i} initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -10, filter: 'blur(6px)' }} transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}>
            <b>{CERTS[i].title}</b> {CERTS[i].text}</motion.p>
        </AnimatePresence>
        <button type="button" className="icon-btn" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play certifications' : 'Pause certifications'}>{paused ? <Play size={14} /> : <Pause size={14} />}</button>
      </div>
    </section>
  );
}
