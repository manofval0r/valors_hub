'use client';

import { useState, type CSSProperties } from 'react';
import Swipe from '@/components/site/Swipe';
import { archive, flagships } from '@/data/exhibits';
import { stackGroups } from '@/data/stack';
import { rowPieces } from '@/lib/pieces';

const COLS = ['jadaraya', 'coit', 'waywarrd', 'supplai', 'ontrack', 'annie', 'koji'].map((slug) => flagships.find((e) => e.slug === slug));
const W = 100;
const H = 44;
const PATHS = rowPieces(COLS.map(() => W), H, 1.1);

/** Tools against products. A piece is placed where a product uses a tool, in that product's colour. */
export default function StackBoard() {
  const [only, setOnly] = useState<string | null>(null);
  // Phones show one group at a time. Wider screens show them all.
  const [group, setGroup] = useState(0);
  return (
    <div className="stack">
      <div className="stack-side">
      <h2>What each product is built with</h2>
      <p>A piece is placed where a product uses the tool. Pick a product to see only its pieces.</p>
      <Swipe as="div" className="stack-heads" label="products to show" loose>
        {COLS.map((e) => (
          <button
            key={e.slug}
            type="button"
            aria-pressed={only === e.slug}
            style={{ '--piece': e.piece.bg, '--piece-text': e.piece.text } as CSSProperties}
            onClick={() => setOnly(only === e.slug ? null : e.slug)}
          >
            <i aria-hidden="true" />{e.title}
          </button>
        ))}
      </Swipe>
      </div>
      <div className="stack-rows">
      <div className="stack-tabs" role="group" aria-label="Show one group of tools">
        {stackGroups.map((g, i) => <button key={g.title} type="button" aria-pressed={i === group} onClick={() => setGroup(i)}>{g.title}</button>)}
      </div>
      {stackGroups.map((g, i) => (
        <section key={g.title} data-on={i === group || undefined}>
          <div className="stack-title"><h3>{g.title}</h3></div>
          <ul>
            {g.tools.map((t) => (
              <li key={t.name} data-dim={(only && !t.in.includes(only)) || undefined}>
                <h4>{t.name}</h4>
                <svg viewBox={`-1 -1 ${W * COLS.length + 2} ${H + 2}`} role="img" aria-label={`Used in ${COLS.filter((e) => t.in.includes(e.slug)).map((e) => e.title).join(', ')}`}>
                  {COLS.map((e, i) => (
                    <path
                      key={e.slug}
                      d={PATHS[i]}
                      data-off={!t.in.includes(e.slug) || undefined}
                      data-dim={(only && only !== e.slug) || undefined}
                      style={t.in.includes(e.slug) ? { fill: e.piece.bg } : undefined}
                    />
                  ))}
                </svg>
                <p title={t.also?.map((s) => archive.find((a) => a.slug === s)?.title).join(', ')}>
                  {t.also ? `+${t.also.length} smaller` : ''}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
      </div>
    </div>
  );
}
