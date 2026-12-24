'use client';

import { useState } from 'react';

type Step = 'message' | 'preview' | 'applied' | 'discarded';
const DAY = [
  { time: '16:00', name: 'Database systems lab', kind: 'coursework' },
  { time: '19:00', name: 'Internship take-home', kind: 'jobs' },
];
const PROPOSAL = { time: '20:30', name: 'Capstone diagrams, 45 min', kind: 'project' };

export default function Koji() {
  const [step, setStep] = useState<Step>('message');
  const rows = step === 'applied' ? [...DAY, PROPOSAL] : DAY;
  return (
    <div className="part part-koji">
      <div className="part-controls">
        <p className="bubble">I still need to finish the capstone diagrams tonight</p>
        {step === 'message' && <button type="button" className="btn" onClick={() => setStep('preview')}>Send to Koji</button>}
        {step === 'preview' && (
          <div className="proposal">
            <p className="part-small">proposed change</p>
            <p><b>{PROPOSAL.time}</b> {PROPOSAL.name}</p>
            <div className="btn-row">
              <button type="button" className="btn" onClick={() => setStep('applied')}>Apply</button>
              <button type="button" className="btn btn-second" onClick={() => setStep('discarded')}>Discard</button>
            </div>
          </div>
        )}
        {(step === 'applied' || step === 'discarded') && (
          <div>
            <p>{step === 'applied' ? 'Added to tonight.' : 'Discarded. Your timeline hasn’t changed.'}</p>
            <button type="button" className="btn-plain" onClick={() => setStep('message')}>Try again</button>
          </div>
        )}
      </div>
      <ul className="timeline" aria-label="Today" aria-live="polite">
        {rows.map((r) => (
          <li key={r.time} data-new={r === PROPOSAL || undefined}>
            <b>{r.time}</b><span>{r.name}</span><small>{r.kind}</small>
          </li>
        ))}
      </ul>
    </div>
  );
}
