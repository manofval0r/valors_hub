'use client';

import { useState } from 'react';
import { scoreGoal } from './logic';

const TARGET = 5;
const WINDOW = 7;

export default function OnTrack() {
  const [done, setDone] = useState(3);
  const [day, setDay] = useState(5);
  const overdue = day > WINDOW;
  const { score, passed } = scoreGoal(done, TARGET, Math.min(1, day / WINDOW), overdue);
  return (
    <div className="part part-ontrack">
      <div className="part-controls">
        <label>
          Runs logged <output>{done} of {TARGET}</output>
          <input type="range" min={0} max={TARGET} value={done} onChange={(e) => setDone(+e.target.value)} />
        </label>
        <label>
          Day <output>{overdue ? 'After the deadline' : `${day} of ${WINDOW}`}</output>
          <input type="range" min={1} max={WINDOW + 1} value={day} onChange={(e) => setDay(+e.target.value)} />
        </label>
      </div>
      <div aria-live="polite">
        <p className="part-big">{score}<small>/100</small></p>
        <div className="segments" aria-hidden="true">
          {Array.from({ length: TARGET }, (_, i) => <i key={i} data-on={i < done || undefined} />)}
        </div>
        <p>
          {overdue
            ? 'Late. Finishing after the deadline halves the score.'
            : passed
              ? 'Met. Four out of five is enough to pass.'
              : done / TARGET < day / WINDOW
                ? 'Behind schedule, so the score drops with your pace.'
                : 'Not met yet, but you’re keeping pace.'}
        </p>
      </div>
    </div>
  );
}
