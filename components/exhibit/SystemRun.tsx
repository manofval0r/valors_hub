'use client';

import { animate, motion, useInView, useMotionValue, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import type { Step } from '@/data/exhibits';

const W = 1000;
const H = 230;
type XY = [number, number];

/** A smooth line through every stop. */
const curve = (p: XY[]) =>
  p.slice(1).reduce((d, [x, y], i) => {
    const [px, py] = p[i];
    const mid = (px + x) / 2;
    return `${d}C${mid} ${py} ${mid} ${y} ${x} ${y}`;
  }, `M${p[0].join(' ')}`);
const steps = (p: XY[]) => p.slice(1).reduce((d, [x, y], i) => `${d}H${(p[i][0] + x) / 2}V${y}H${x}`, `M${p[0].join(' ')}`);
const straight = (p: XY[]) => `M${p.map((q) => q.join(' ')).join('L')}`;

/** Each product's line has its own shape: stairs, a road, a pipe, a clock's arc, a day, a delivery route, a climb. */
const LINES: Record<string, { y: (t: number, i: number) => number; draw: (p: XY[]) => string; tokens: string[] }> = {
  coit: { y: (t) => 45 + t * 140, draw: steps, tokens: ['$51.50', '3 shares', '1 charge', '3 rows', '$48.21'] },
  jadaraya: { y: (_, i) => (i % 2 ? 165 : 65), draw: curve, tokens: ['ƙasa', 'Marked', 'Jada', 'In line', 'Saved'] },
  annie: { y: () => 115, draw: straight, tokens: ['Message', 'Cleaned', 'Intent', 'Allowed?', 'Done', 'Logged'] },
  waywarrd: { y: (t) => 190 - Math.sin(Math.PI * t) * 145, draw: curve, tokens: ['Prompt', 'Answer', 'Checked', 'Rare?', 'Points'] },
  koji: { y: () => 115, draw: straight, tokens: ['“Capstone tonight”', 'Proposal', 'Preview', '20:30', 'Next step'] },
  supplai: { y: (_, i) => [170, 60, 130, 50, 150][i], draw: curve, tokens: ['Need 20', 'Match', '10:00', 'Sealed box', '4 digits'] },
  ontrack: { y: (t) => 185 - t * 140, draw: straight, tokens: ['“Five runs”', '5 in 7 days', '3 logged', '60', 'Verdict'] },
};

/** The system as something that runs: one thing goes in at the start and changes at every stop. */
export default function SystemRun({ slug, items }: { slug: string; items: Step[] }) {
  const line = LINES[slug];
  const n = items.length;
  const points = items.map((_, i): XY => [((i + 0.5) / n) * W, Math.round(line.y(i / (n - 1), i))]);
  const d = line.draw(points);

  const root = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const stops = useRef<number[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const seen = useInView(root, { once: true, amount: 0.55 });
  const still = useReducedMotion();
  const [at, setAt] = useState(0);
  const along = useMotionValue(0);
  const x = useMotionValue(`${(points[0][0] / W) * 100}%`);
  const y = useMotionValue(`${(points[0][1] / H) * 100}%`);

  // Where along the drawn line each stop sits.
  useEffect(() => {
    const el = path.current;
    const total = el.getTotalLength();
    stops.current = points.map(([px]) => {
      let best = 0;
      let gap = Infinity;
      for (let s = 0; s <= 240; s++) {
        const p = el.getPointAtLength((s / 240) * total);
        if (Math.abs(p.x - px) < gap) { gap = Math.abs(p.x - px); best = (s / 240) * total; }
      }
      return best;
    });
    return along.on('change', (v) => {
      const p = el.getPointAtLength(v);
      x.set(`${(p.x / W) * 100}%`);
      y.set(`${(p.y / H) * 100}%`);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d]);

  const go = (i: number) => {
    setAt(i);
    if (still) along.jump(stops.current[i]);
    else animate(along, stops.current[i], { type: 'spring', stiffness: 70, damping: 17 });
  };
  const run = (from = 0) => {
    clearTimeout(timer.current);
    go(from);
    if (from < n - 1) timer.current = setTimeout(() => run(from + 1), from ? 1900 : 1300);
  };
  const pick = (i: number) => { clearTimeout(timer.current); go(i); };

  useEffect(() => {
    if (seen && !still) run();
    return () => clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen]);

  return (
    <div className="run" ref={root} style={{ '--n': n } as React.CSSProperties}>
      <div className="run-track">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <path className="run-line" d={d} ref={path} />
          <path className="run-over" d={d} />
        </svg>
        <ol>
          {items.map((s, i) => (
            <li key={s.who} data-on={i === at || undefined} data-done={i < at || undefined} style={{ '--x': `${(points[i][0] / W) * 100}%`, '--y': `${(points[i][1] / H) * 100}%` } as React.CSSProperties}>
              <button type="button" aria-pressed={i === at} onClick={() => pick(i)}><i aria-hidden="true" /><strong>{s.who}</strong></button>
              <p>{s.does}</p>
            </li>
          ))}
        </ol>
        <motion.span className="run-token" style={{ left: x, top: y }} aria-hidden="true">
          <motion.b key={at} initial={{ scale: 0.7 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 18 }}>{line.tokens[at]}</motion.b>
        </motion.span>
      </div>
      <div className="run-foot">
        <div className="run-says">{items.map((s, i) => <p key={s.who} data-on={i === at || undefined} aria-hidden="true">{s.does}</p>)}</div>
        <button type="button" className="btn btn-second" onClick={() => run()}>Run it again</button>
      </div>
    </div>
  );
}
