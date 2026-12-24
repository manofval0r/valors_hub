'use client';

import { LayoutGroup, MotionConfig, motion } from 'framer-motion';
import { useId, useState } from 'react';
import type { Problem } from '@/data/exhibits';
import { scenes } from './scenes';
import { SPRING } from './scenes/kit';

/** Every hard part as something to poke: the moment it goes wrong, and the same moment with the fix in. */
export default function Problems({ slug, problems }: { slug: string; problems: Problem[] }) {
  return (
    <MotionConfig reducedMotion="user">
      <ol className="cases">
        {problems.map((p, i) => <Case key={p.title} problem={p} slug={slug} index={i} />)}
      </ol>
    </MotionConfig>
  );
}

function Case({ problem, slug, index }: { problem: Problem; slug: string; index: number }) {
  const [fixed, setFixed] = useState(false);
  const id = useId();
  const Scene = scenes[slug][index];
  return (
    <li className="case" data-fixed={fixed || undefined}>
      <LayoutGroup id={id}>
        <div className="case-text">
          <h3>{problem.title}</h3>
          {/* Both states share a cell, so switching never moves the page. */}
          <div className="case-says">
            <p data-on={!fixed || undefined} inert={fixed}>{problem.problem}</p>
            <div data-on={fixed || undefined} inert={!fixed}><p>{problem.decision}</p><p>{problem.result}</p></div>
          </div>
          <div className="case-switch" role="group" aria-label={`${problem.title}: with or without the fix`}>
            {[false, true].map((on) => (
              <button key={String(on)} type="button" aria-pressed={fixed === on} onClick={() => setFixed(on)}>
                {fixed === on && <motion.i layoutId="thumb" transition={SPRING} aria-hidden="true" />}
                <span>{on ? 'With the fix' : 'Without it'}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="case-scene"><Scene fixed={fixed} /></div>
      </LayoutGroup>
    </li>
  );
}
