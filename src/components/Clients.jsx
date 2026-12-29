import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { Pause, Play } from 'lucide-react';
import darcl from '../assets/clients/cj-darcl.png';
import mygate from '../assets/clients/mygate.png';
import mypaisaa from '../assets/clients/mypaisaa.png';
import recykal from '../assets/clients/recykal.png';
import equirus from '../assets/clients/equirus.png';
import ams from '../assets/clients/ams.png';
import gtpl from '../assets/clients/gtpl.png';

// [logo, name, width at which it looks the same size as the others]
const CLIENTS = [[darcl, 'CJ Darcl Logistics', 138], [recykal, 'Recykal', 142], [ams, 'AMS Advanced MedTech Solutions', 116], [mygate, 'MyGate', 134], [equirus, 'Equirus', 158], [gtpl, 'GTPL', 100], [mypaisaa, 'myPaisaa', 130]];
const EASE = [0.77, 0, 0.175, 1];

/* Each slot rolls upward to its next logo, one slot after another. */
export default function Clients() {
  const ref = useRef(null), seen = useInView(ref, { amount: 0.4 }), reduce = useReducedMotion();
  const [n, setN] = useState(0), [play, setPlay] = useState(true);
  useEffect(() => {
    if (!seen || reduce || !play) return;
    const id = setInterval(() => { if (!ref.current?.querySelector('ul')?.matches(':hover')) setN(v => v + 1); }, 2800); return () => clearInterval(id);
  }, [seen, reduce, play]);
  if (reduce) return <section className="clients" aria-label="Businesses Privue works with"><p>Businesses that work with Privue</p><ul className="all">{CLIENTS.map(([src, name, w]) => <li key={name}><img src={src} alt={name} style={{ width: w }} /></li>)}</ul></section>;
  return (
    <section className="clients" ref={ref} aria-label="Businesses Privue works with">
      <p>Businesses that work with Privue<button type="button" className="icon-btn" onClick={() => setPlay(!play)} aria-label={play ? 'Pause logos' : 'Play logos'}>{play ? <Pause size={13} /> : <Play size={13} />}</button></p>
      <span className="sr">{CLIENTS.map(c => c[1]).join(', ')}</span>
      <ul aria-hidden="true">{[0, 1, 2, 3].map(k => {
        const [src, name, w] = CLIENTS[(n * 4 + k) % CLIENTS.length];
        return <li key={k}><AnimatePresence initial={false}>
          <motion.span key={`${n}${name}`} initial={{ y: '100%', opacity: 0, filter: 'blur(5px)' }} animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }} exit={{ y: '-100%', opacity: 0, filter: 'blur(5px)' }} transition={{ duration: 0.75, delay: k * 0.09, ease: EASE }}><img src={src} alt="" style={{ width: w }} /></motion.span>
        </AnimatePresence></li>;
      })}</ul>
    </section>
  );
}
