import { useEffect, useRef } from 'react';

/* Every line is a trading partner flowing into Privue. Most are healthy (blues);
   a few are at risk (coral). Light pulses travel along them into the product. */
const HEALTHY = ['#3a2bd9', '#5a4cf0', '#7c72ff', '#4d8dff', '#38b6e8'];
const RISK = '#ff5436';
const hash = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const bez = (p, t) => { const u = 1 - t; return [0, 1].map(k => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]); };

export default function Threads({ dark = false, reach = 0.22 }) {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current, ctx = cv.getContext('2d'), still = document.createElement('canvas');
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    let W, H, lines = [], frame = 0, seen = true;
    const layout = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight; if (!W) return;
      for (const c of [cv, still]) { c.width = W * dpr; c.height = H * dpr; c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); }
      const n = W < 700 ? 34 : 72; lines = [];
      for (const side of [0, 1]) for (let i = 0; i < n; i++) {
        const t = i / (n - 1), j = hash(i + side * 100), x = v => (side ? W - v : v);
        const y0 = H * (0.02 + 0.8 * t) + (j - 0.5) * 6, xe = W * (0.012 + reach * (1 - t) ** 1.25);
        lines.push({ p: [[x(-20), y0], [x(xe * (0.55 + 0.3 * t)), y0 + 18 * j], [x(xe), H * (0.42 + 0.3 * t)], [x(xe), H + 4]], risk: (i * 7 + side * 3) % 17 === 5, c: HEALTHY[Math.floor(hash(i * 3 + side) * HEALTHY.length)], speed: 0.1 + 0.09 * hash(i + 7), at: hash(i * 5 + side * 31), pulse: (i + side) % 4 === 0 });
      }
      const s = still.getContext('2d'); s.clearRect(0, 0, W, H); s.lineWidth = 1;
      for (const l of lines) {
        const g = s.createLinearGradient(l.p[0][0], l.p[0][1], l.p[3][0], l.p[3][1]), c = l.risk ? RISK : l.c;
        g.addColorStop(0, c + '00'); g.addColorStop(0.3, c + (dark ? '55' : '40')); g.addColorStop(1, c + (l.risk ? 'ff' : dark ? 'cc' : 'b0'));
        s.strokeStyle = g; s.beginPath(); s.moveTo(...l.p[0]); s.bezierCurveTo(...l.p[1], ...l.p[2], ...l.p[3]); s.stroke();
      }
      paint(performance.now());
    };
    const paint = now => {
      ctx.clearRect(0, 0, W, H); ctx.drawImage(still, 0, 0, W, H);
      if (calm) return;
      ctx.lineCap = 'round';
      for (const l of lines) {
        if (!l.pulse && !l.risk) continue;
        const head = ((now / 1000) * l.speed + l.at) % 1.25;
        ctx.strokeStyle = l.risk ? RISK : dark ? '#c9c4ff' : l.c;
        for (let k = 0; k < 9; k++) {
          const a = head - k * 0.012, b = a - 0.012; if (b < 0 || a > 1) continue;
          ctx.globalAlpha = (1 - k / 9) * Math.min(1, a * 3); ctx.lineWidth = 2.4 - k * 0.17;
          ctx.beginPath(); ctx.moveTo(...bez(l.p, a)); ctx.lineTo(...bez(l.p, b)); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    };
    const loop = now => { paint(now); frame = seen ? requestAnimationFrame(loop) : 0; };
    const ro = new ResizeObserver(layout); ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !frame && !calm) frame = requestAnimationFrame(loop); }); io.observe(cv);
    return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(frame); };
  }, [dark, reach]);
  return <canvas ref={ref} className="threads" aria-hidden="true" />;
}
