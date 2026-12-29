import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import Dashboard from './Dashboard.jsx';
import { AgentWindow, ChatWindow, ReportWindow } from './Satellites.jsx';

export const TRAVEL = 540; // scroll distance, in px, that settles the window
const REST = 84;           // where the window's top edge ends up inside the pinned area
const clamp = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));

/* A small window that arrives from the side between two points of the scroll.
   The outer element follows the scroll; the inner one can be dragged and springs back. */
function Arrive({ p, from, to, x, y, className, children }) {
  const t = useTransform(p, v => clamp(v, from, to));
  const style = {
    x: useTransform(t, v => x * (1 - v)), y: useTransform(t, v => y * (1 - v)), opacity: t,
    filter: useTransform(t, v => (v > 0.995 ? 'none' : `blur(${(1 - v) * 10}px)`)), pointerEvents: useTransform(t, v => (v > 0.9 ? 'auto' : 'none')),
  };
  return (
    <motion.div className={`sat ${className}`} style={style}>
      <motion.div drag dragSnapToOrigin dragElastic={0.5} dragTransition={{ bounceStiffness: 260, bounceDamping: 22 }} whileDrag={{ scale: 1.03 }} className="sat-in">{children}</motion.div>
    </motion.div>
  );
}

/* The page pins here. Scrolling down blurs the headline away, shrinks the big
   window into place and brings in the small ones. Scrolling up plays it back. */
export default function Scene({ children, ...dash }) {
  const scene = useRef(null), copy = useRef(null), win = useRef(null);
  const reduce = useReducedMotion();
  const [wide, setWide] = useState(() => matchMedia('(min-width: 901px)').matches);
  const [settled, setSettled] = useState(false), [gone, setGone] = useState(false), [n, setN] = useState(0), [play, setPlay] = useState(true);
  // `big` starts the window exactly as wide as the page content, so its edges line up with the logo and the nav button.
  const drop = useMotionValue(480), big = useMotionValue(1.25);
  const { scrollYProgress } = useScroll({ target: scene, offset: ['start 65px', `${TRAVEL}px 65px`] });
  const smooth = useSpring(scrollYProgress, { stiffness: 300, damping: 34, mass: 0.5 });
  const p = reduce ? scrollYProgress : smooth;

  useEffect(() => { const q = matchMedia('(min-width: 901px)'), f = () => setWide(q.matches); q.addEventListener('change', f); return () => q.removeEventListener('change', f); }, []);
  useLayoutEffect(() => {
    const measure = () => { drop.set(copy.current.offsetHeight - REST); big.set(Math.max(1, Math.min(1040, innerWidth - 2 * Math.min(40, innerWidth * 0.03)) / win.current.offsetWidth)); };
    const ro = new ResizeObserver(measure); ro.observe(copy.current); ro.observe(win.current); addEventListener('resize', measure); measure();
    return () => { ro.disconnect(); removeEventListener('resize', measure); };
  }, []);
  useMotionValueEvent(p, 'change', v => { setSettled(v > 0.7); setGone(v > 0.5); });

  const y = useTransform([p, drop], ([v, d]) => d * (1 - v));
  const scale = useTransform([p, big], ([v, b]) => b + (1 - b) * v);
  const fade = useTransform(p, v => 1 - clamp(v, 0.12, 0.5));
  const blur = useTransform(p, v => (v < 0.1 ? 'none' : `blur(${clamp(v, 0.1, 0.5) * 10}px)`));
  const live = play && !reduce && (settled || !wide);

  // The small windows tell one story at a time, together.
  useEffect(() => { if (!live) return; const id = setInterval(() => setN(v => v + 1), 6400); return () => clearInterval(id); }, [live]);

  return (
    <section ref={scene} className="scene">
      <span id="dashboard" className="anchor" style={wide ? { top: TRAVEL + 12 } : { top: 'auto', bottom: 720 }} />
      <div className="pin">
        <div className="sky" aria-hidden="true" />
        <motion.div ref={copy} className="hero" inert={wide && gone} style={wide ? { opacity: fade, filter: blur } : undefined}>{children}</motion.div>
        {wide && <>
          <Arrive p={p} from={0.5} to={0.86} x={-70} y={90} className="sat-chat"><ChatWindow n={n} /></Arrive>
          <Arrive p={p} from={0.36} to={0.76} x={-50} y={160} className="sat-agent"><AgentWindow n={n} on={settled} /></Arrive>
          <Arrive p={p} from={0.62} to={0.97} x={80} y={60} className="sat-report"><ReportWindow n={n} /></Arrive>
        </>}
        <motion.div ref={win} className="window" style={wide ? { y, scale, transformOrigin: '50% 0%' } : undefined} role="region" aria-label="Sample Privue dashboard">
          <Dashboard {...dash} live={live} play={play} setPlay={setPlay} />
        </motion.div>
        <p className="note">Sample data. The businesses and figures are made up to show how the product works.</p>
      </div>
      {wide && <div style={{ height: TRAVEL }} aria-hidden="true" />}
    </section>
  );
}
