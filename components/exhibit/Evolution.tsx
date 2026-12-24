'use client';

import Image from 'next/image';
import { useState, type CSSProperties } from 'react';
import type { Exhibit } from '@/data/exhibits';

/** One phone, every version of its home screen. Drag to wipe from one to the next. */
export default function Evolution({ steps }: { steps: Exhibit['evolution']['steps'] }) {
  const last = steps.length - 1;
  const [at, setAt] = useState(1.5);
  const near = Math.round(at);
  return (
    <div className="wipe">
      <div className="device device-phone">
        <div className="device-shell">
          <div className="walk-window">
            {steps.map((s, i) => (
              <Image
                key={s.src}
                src={s.src}
                width={s.width}
                height={s.height}
                alt={i === near ? `Home screen: ${s.label.toLowerCase()}` : ''}
                data-on
                style={{ clipPath: `inset(0 ${100 - Math.max(0, Math.min(1, at - i + 1)) * 100}% 0 0)` }}
                sizes="340px"
                draggable={false}
              />
            ))}
            {at % 1 !== 0 && <i className="wipe-edge" style={{ left: `${(at % 1) * 100}%` }} />}
          </div>
        </div>
      </div>
      <div className="wipe-side">
        <ol>{steps.map((s, i) => <li key={s.src} data-on={i === near || undefined}><button type="button" onClick={() => setAt(i)}>{s.label}</button></li>)}</ol>
        <label>
          <span className="sr-only">Move through the versions</span>
          <input type="range" min={0} max={last} step={0.01} value={at} aria-valuetext={steps[near].label} onChange={(e) => setAt(+e.target.value)} style={{ '--at': at / last } as CSSProperties} />
        </label>
      </div>
    </div>
  );
}
