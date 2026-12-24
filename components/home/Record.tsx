'use client';

import Link from 'next/link';
import { useState, useSyncExternalStore } from 'react';
import { experience } from '@/data/personal';

/** The rail runs from January 2024 for this many months. */
const MONTHS = 36;
const YEARS = [2024, 2025, 2026];
const at = (month: number) => `${(month / MONTHS) * 100}%`;

const WIDE = '(min-width: 1000px)';
const onWidth = (tell: () => void) => {
  const query = matchMedia(WIDE);
  query.addEventListener('change', tell);
  return () => query.removeEventListener('change', tell);
};

/**
 * Every role on one timeline, each followed by what happened in it. Wide screens lift the text into
 * a second column. Narrow ones open it under the role that was tapped.
 */
export default function Record() {
  const [index, setIndex] = useState(0);
  // Narrow screens start with every role closed. Wide ones always show the picked role.
  const [opened, setOpened] = useState(false);
  const wide = useSyncExternalStore(onWidth, () => matchMedia(WIDE).matches, () => false);
  const pick = (i: number) => {
    setOpened(i !== index || !opened);
    setIndex(i);
  };
  return (
    <div className="gantt" data-opened={opened || undefined}>
      <div className="gantt-years" aria-hidden="true">{YEARS.map((y) => <span key={y}>{y}</span>)}</div>
      <ul>
        {experience.map((j, i) => (
          <li key={j.company}>
            <button
              type="button"
              aria-expanded={i === index && (wide || opened)}
              aria-controls={`role-${i}`}
              onClick={() => pick(i)}
              onPointerEnter={(e) => { if (wide && e.pointerType === 'mouse') setIndex(i); }}
            >
              <span className="gantt-name"><strong>{j.company}</strong><small>{j.start} to {j.end.replace('Present', 'now')}</small></span>
              <span className="gantt-rail" aria-hidden="true">
                <i style={{ left: at(j.from), width: at(j.to - j.from) }} data-now={j.end === 'Present' || undefined} />
              </span>
            </button>
            {/* On wide screens every role is laid in the same cell, so the panel never changes height. */}
            <article className="job" id={`role-${i}`} data-on={i === index || undefined} inert={i !== index}>
              <h3>{j.role}</h3>
              <p className="job-place">{j.company}, {j.place.toLowerCase() === 'remote' ? 'remote' : j.place}</p>
              <p className="impact">{j.impact}</p>
              <ul>{j.details.map((d) => <li key={d}>{d}</li>)}</ul>
              {j.href && <Link className="text-link" href={j.href}>See the project</Link>}
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}
