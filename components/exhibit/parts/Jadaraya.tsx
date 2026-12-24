'use client';

import { useState } from 'react';
import { practise, recall, type Memory } from './logic';

const START: Memory = { halfLife: 12, right: 0, wrong: 0 };
const DAYS = 14;
const W = 560;
const H = 200;

const span = (hours: number) => (hours < 48 ? `${Math.round(hours)} hours` : `${Math.round(hours / 24)} days`);

export default function Jadaraya() {
  const [memory, setMemory] = useState(START);
  const curve = Array.from({ length: 85 }, (_, i) => {
    const hours = (i / 84) * DAYS * 24;
    return `${((i / 84) * W).toFixed(1)} ${(H - recall(memory.halfLife, hours) * H).toFixed(1)}`;
  }).join('L');
  const half = (memory.halfLife / (DAYS * 24)) * W;

  return (
    <div className="part part-jadaraya">
      <div className="part-controls">
        <p className="part-big" lang="ha">ƙasa</p>
        <p className="part-small">“land” in Hausa. The hook on the ƙ changes the word.</p>
        <div className="btn-row">
          <button type="button" className="btn" onClick={() => setMemory(practise(memory, true, 1))}>Got it</button>
          <button type="button" className="btn btn-second" onClick={() => setMemory(practise(memory, false, 1))}>Missed it</button>
          <button type="button" className="btn-plain" onClick={() => setMemory(START)}>Start over</button>
        </div>
      </div>
      <div>
        <svg viewBox={`-2 -6 ${W + 4} ${H + 12}`} role="img" aria-label={`Chance of remembering the word over ${DAYS} days`}>
          <path d={`M0 ${H / 2}H${W}`} stroke="var(--line)" strokeDasharray="4 6" />
          <path d={`M0 ${H}H${W}`} stroke="var(--line)" />
          <path d={`M${curve}L${W} ${H}L0 ${H}Z`} fill="var(--accent)" fillOpacity="0.14" />
          <path d={`M${curve}`} fill="none" stroke="var(--accent)" strokeWidth="5" strokeLinecap="round" />
          {half <= W && <circle cx={half} cy={H / 2} r="8" fill="#FFC83D" stroke="var(--surface)" strokeWidth="4" />}
        </svg>
        <div className="axis" aria-hidden="true"><span>Now</span><span>{DAYS} days</span></div>
        <p aria-live="polite">
          In {span(memory.halfLife)} you’d have a 50% chance of remembering it.
        </p>
      </div>
    </div>
  );
}
