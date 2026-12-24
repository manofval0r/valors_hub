'use client';

import { useInView, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Box, Chip, Mark, Poke, Pokes, Row, Say, type SceneProps } from './kit';

const PAIRS = [
  { typed: 'Jamiaca', real: 'Jamaica', same: true },
  { typed: 'Niger', real: 'Nigeria', same: false },
  { typed: 'Iceland', real: 'Ireland', same: false },
  { typed: 'Shrek', real: 'Shrek 2', same: false },
];

/** Two words laid over each other, so you can see how little separates them. */
export function Fuzzy({ fixed }: SceneProps) {
  const [n, setN] = useState(1);
  const { typed, real, same } = PAIRS[n];
  const counts = fixed ? same : true;
  const right = counts === same;
  const long = Math.max(typed.length, real.length);
  const letters = (word: string, other: string) => Array.from({ length: long }, (_, i) => <li key={i} data-tone={(word[i] ?? '') !== (other[i] ?? '') ? 'mark' : undefined}>{word[i] ?? ''}</li>);
  return (
    <>
      <div className="sc-pokes sc-first">{PAIRS.map((p, i) => <Poke key={p.typed} on={i === n} onClick={() => setN(i)}>{p.typed}</Poke>)}</div>
      <div className="sc-tiles">
        <p>Typed</p><ul>{letters(typed, real)}</ul>
        <p>On the list</p><ul>{letters(real, typed)}</ul>
      </div>
      <Say tone={right ? 'good' : 'bad'}>
        {same ? 'A slip of the fingers. It counts.' : fixed ? `Kept apart. ${typed} is not ${real}, however close it looks.` : `Close enough, says a loose match. ${typed} passes for ${real}.`}
      </Say>
    </>
  );
}

const TURN = 8;
function Dial({ left }: { left: number }) {
  return (
    <svg className="sc-dial" viewBox="0 0 60 60" role="img" aria-label={`${left} seconds left`}>
      <circle cx="30" cy="30" r="26" />
      <path d="M30 30V9" style={{ transform: `rotate(${(TURN - left) * (360 / TURN)}deg)` }} />
      <text x="30" y="49" textAnchor="middle">{left}</text>
    </svg>
  );
}

/** Three phones counting down. They only agree when none of them is keeping the time. */
export function Clock({ fixed }: SceneProps) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { amount: 0.4 });
  const still = useReducedMotion();
  const [time, setTime] = useState(2);
  const [late, setLate] = useState(true);
  useEffect(() => {
    if (!seen || still) return;
    const timer = setInterval(() => setTime((t) => (t === 0 ? TURN : t - 1)), 1000);
    return () => clearInterval(timer);
  }, [seen, still]);
  const lag = fixed ? [0, 0, 0] : [2, 0, -1];
  const left = lag.map((l) => Math.min(TURN, Math.max(0, time + l)));
  return (
    <div ref={ref} className="sc-stack">
      <Row>
        {left.map((l, i) => <Box key={i} name={`Phone ${i + 1}`}><Dial left={l} />{late && <Mark ok={fixed || i === 0} />}</Box>)}
        <Box name="Server" tone={fixed ? 'good' : undefined} empty={!fixed}>{fixed && <Dial left={time} />}</Box>
      </Row>
      <Say tone={fixed ? 'good' : 'bad'}>
        {!late ? (fixed ? 'One clock. The phones only draw it.' : 'Three phones, three different times.') : fixed ? 'The answer came in the grace period, and the server let it land.' : 'The last answer was in time on one phone and too late on two.'}
      </Say>
      <Pokes><Poke on={late} onClick={() => setLate(!late)}>Answer at the last moment</Poke></Pokes>
    </div>
  );
}

const STOPS = ['The list', 'Saved answers', 'Fact check'];
const KINDS = ['On the list', 'Given before', 'Never seen'];

/** An answer looks for someone who knows it. */
export function Cascade({ fixed }: SceneProps) {
  const [kind, setKind] = useState(2);
  const known = fixed || kind === 0;
  const at = fixed ? kind : 0;
  return (
    <>
      <div className="sc-pokes sc-first">{KINDS.map((k, i) => <Poke key={k} on={i === kind} onClick={() => setKind(i)}>{k}</Poke>)}</div>
      <Row>
        {STOPS.map((s, i) => (
          <Box key={s} name={s} empty={!fixed && i > 0} tone={i === at ? (known ? 'good' : 'bad') : undefined}>
            {i === at && <Chip id="answer" tone={known ? 'good' : 'bad'}>Answer</Chip>}
            {i === 2 && fixed && <i className="sc-fuse" data-on={at === 2 || undefined} />}
          </Box>
        ))}
      </Row>
      <Say tone={known ? 'good' : 'bad'}>
        {!known ? 'Right or not, it isn’t on the list, so it is thrown out.' : ['Judged at once.', 'Someone gave it in an earlier match, so it is judged at once.', 'Checked against the facts, with a time limit so the table never waits long.'][kind]}
      </Say>
    </>
  );
}
