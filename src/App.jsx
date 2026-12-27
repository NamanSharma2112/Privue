import { useCallback, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import Threads from './components/Threads.jsx';
import Composer from './components/Composer.jsx';
import Certifications from './components/Certifications.jsx';
import Dashboard from './components/Dashboard.jsx';
import Bento from './components/Bento.jsx';
import Scale from './components/Scale.jsx';
import Booking from './components/Booking.jsx';
import founders from './assets/founders.jpg';

// Paste a Calendly or Cal.com link here and every "Book call" button opens it.
const BOOKING_URL = '';
const LINKS = [['#dashboard', 'Dashboard'], ['#benefits', 'What you get'], ['#score', 'The score'], ['#press', 'Press']];

export default function App() {
  const [view, setView] = useState('overview');
  const [filter, setFilter] = useState('all');
  const [ask, setAsk] = useState(null);
  const dialog = useRef(null);
  const book = useCallback(() => {
    if (BOOKING_URL) Object.assign(document.createElement('a'), { href: BOOKING_URL, target: '_blank', rel: 'noopener' }).click();
    else dialog.current.showModal();
  }, []);
  const show = (v, f = 'all') => { setView(v); setFilter(f); document.getElementById('dashboard').scrollIntoView(); };
  const report = id => { show('overview'); setAsk(a => ({ id, n: (a?.n || 0) + 1 })); };

  return (
    <MotionConfig reducedMotion="user">
      <header className="bar"><nav aria-label="Main">
        <a className="logo" href="#top">Privue</a>
        <div>{LINKS.map(([h, t]) => <a key={h} href={h}>{t}</a>)}</div>
        <button className="btn small" type="button" onClick={book}>Book call</button>
      </nav></header>

      <main id="top">
        <section className="hero">
          <Threads />
          <div className="hero-copy">
            <h1>Know who you’re doing business with. <span>Before it matters.</span></h1>
            <p>Privue helps businesses understand who they are doing business with, how financially reliable those businesses are, and what risks they should act on before it’s too late.</p>
            <Composer onReport={report} />
            <button className="btn" type="button" onClick={book}>Book call</button>
          </div>
          <Certifications />
        </section>

        <section className="stage" id="dashboard" aria-label="Sample Privue dashboard">
          <div className="shell"><Dashboard view={view} setView={setView} filter={filter} setFilter={setFilter} ask={ask} /></div>
          <p className="note">Sample data. The businesses and figures are made up to show how the product works.</p>
        </section>

        <Bento show={show} />
        <Scale />

        <section className="press" id="press">
          <blockquote>“Privue is building a web-based AI risk analytics application that converts fragmented data into predictive intelligence on dealers and distributors”</blockquote>
          <div><img src={founders} alt="Two members of the Privue team seated on a sofa" width="72" height="72" /><p><b>ThePrint</b>June 2026. Also featured in ANI and UAE Times.</p></div>
        </section>
      </main>

      <section className="end">
        <Threads dark reach={0.3} />
        <div className="end-in">
          <h2>Check the next business before you extend it credit.</h2>
          <button className="btn invert" type="button" onClick={book}>Book call</button>
        </div>
        <footer><a className="logo" href="#top">Privue</a>{LINKS.map(([h, t]) => <a key={h} href={h}>{t}</a>)}<span>Gurugram, India</span></footer>
      </section>
      <Booking ref={dialog} />
    </MotionConfig>
  );
}
