'use client';

import { useState, type CSSProperties } from 'react';
import { cases } from '@/data/personal';

export default function Reviewer() {
  const [index, setIndex] = useState(0);
  const [picks, setPicks] = useState<Record<number, number>>({});
  const [shown, setShown] = useState<Record<number, boolean>>({});
  const c = cases[index];
  const pick = picks[index];
  const right = pick === c.bad;
  const open = right || shown[index];
  const caught = cases.filter((x, i) => picks[i] === x.bad).length;

  return (
    <div className="review">
      <div className="review-tabs" role="group" aria-label="Choose a change to review">
        {cases.map((x, i) => (
          <button key={x.slug} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>
            <strong>{x.product}</strong>
            <span data-state={picks[i] === x.bad ? 'caught' : undefined}>{picks[i] === x.bad ? 'Caught' : shown[i] ? 'Shown' : 'To review'}</span>
          </button>
        ))}
      </div>

      <div className="review-task">
        <h3>{c.task}</h3>
        <p>One of these lines has the bug. Pick the one you would block.</p>
      </div>

      <div className="review-code">
        <p className="review-file">{c.file}</p>
        <ol>
          {c.lines.map((line, i) => (
            <li key={`${c.slug}${i}`}>
              <button
                type="button"
                data-state={open && i === c.bad ? 'bad' : pick === i && !right ? 'fine' : undefined}
                aria-label={`Line ${i + 1}: ${line.trim()}`}
                onClick={() => setPicks({ ...picks, [index]: i })}
              >
                <i aria-hidden="true">{i + 1}</i><code>{line}</code>
              </button>
              {open && i === c.bad && (
                <div className="review-fix" aria-label="The fix that shipped">
                  {c.fix.map((l, n) => <p key={n} style={{ '--i': n } as CSSProperties}><i aria-hidden="true">{l === '…' ? '' : '+'}</i><code>{l}</code></p>)}
                </div>
              )}
            </li>
          ))}
        </ol>
      </div>

      <div className="review-result" aria-live="polite">
        {open ? (
          <>
            <h4>{right ? 'You caught it.' : 'It was this line.'}</h4>
            <p>{c.outcome}</p>
            <div className="btn-row">
              {index < cases.length - 1 && <button type="button" className="btn" onClick={() => setIndex(index + 1)}>Review the next one</button>}
              <a className="text-link" href={`${c.href}/commit/${c.commit}`} target="_blank" rel="noopener noreferrer">See commit {c.commit}</a>
            </div>
          </>
        ) : pick !== undefined ? (
          <>
            <h4>That line is fine.</h4>
            <p>{c.hint}</p>
            <button type="button" className="btn btn-second" onClick={() => setShown({ ...shown, [index]: true })}>Show me</button>
          </>
        ) : (
          <>
            <h4 data-none={!caught || undefined}>{caught ? `${caught} of ${cases.length} caught.` : 'Your call.'}</h4>
            <p>All three are real mistakes from my own public repositories. Each link goes to the commit that fixed it.</p>
          </>
        )}
      </div>
    </div>
  );
}
