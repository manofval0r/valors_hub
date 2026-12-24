'use client';

import { useMotionValue, animate, motion } from 'framer-motion';
import { useRef, useState, type PointerEvent } from 'react';
import { scoreGoal } from '../parts/logic';
import { Box, Chip, Poke, Pokes, Row, Say, type SceneProps } from './kit';

/** Example scores a flattering model might give the same week. */
const KIND = [78, 92, 85];

/** The same three runs, scored by a model or by arithmetic. */
export function Score({ fixed }: SceneProps) {
  const [asked, setAsked] = useState(1);
  const [ai, setAi] = useState(true);
  const { score } = scoreGoal(3, 5, 0.6, false);
  return (
    <>
      <Row>
        <Box name="Logged"><Chip id="log">3 of 5 runs</Chip></Box>
        <Box name={fixed ? 'Plain Python' : 'Language model'} tone={fixed ? 'good' : 'bad'}><b className="sc-num sc-big">{fixed ? score : ai ? KIND[asked % KIND.length] : '?'}</b></Box>
        <Box name="Words around it" empty={!ai}>{ai && <Chip id="words">{fixed ? 'A verdict' : 'Great job!'}</Chip>}</Box>
      </Row>
      <Say tone={fixed ? 'good' : 'bad'}>
        {fixed ? (ai ? `${score}, however often you ask.` : `The AI is down and the score is still ${score}.`) : ai ? 'Same three runs, a different score each time, and always a kind one.' : 'The AI is down, so there is no score at all.'}
      </Say>
      <Pokes>
        <Poke onClick={() => { setAsked(asked + 1); setAi(true); }}>Ask again</Poke>
        <Poke on={!ai} onClick={() => setAi(!ai)}>{ai ? 'Take the AI down' : 'Bring the AI back'}</Poke>
      </Pokes>
    </>
  );
}

const GOALS = ['Run three mornings', 'Read twelve books', 'Close five deals', 'Ship the landing page', 'Learn the guitar solo', 'Call home on Sundays', 'Write every weekday', 'Swim twice a week'];
const ROW = 52;
const VIEW = 224;
const END = VIEW - GOALS.length * ROW;

/** A list you can really drag. Without the fix, the middle of it belongs to another gesture. */
export function Gesture({ fixed }: SceneProps) {
  const y = useMotionValue(0);
  const pull = useMotionValue(0);
  const from = useRef<{ at: number; y: number; stolen: boolean } | null>(null);
  const [last, setLast] = useState<'none' | 'moved' | 'stolen'>('stolen');

  const down = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const across = (e.clientX - r.left) / r.width;
    e.currentTarget.setPointerCapture(e.pointerId);
    y.stop();
    from.current = { at: e.clientY, y: y.get(), stolen: !fixed && across > 0.14 && across < 0.86 };
  };
  const move = (e: PointerEvent) => {
    if (!from.current) return;
    const by = e.clientY - from.current.at;
    if (Math.abs(by) < 4) return;
    if (from.current.stolen) pull.set(Math.max(-6, Math.min(44, by * 0.35)));
    else {
      const next = from.current.y + by;
      y.set(next > 0 ? next * 0.3 : next < END ? END + (next - END) * 0.3 : next);
      pull.set(Math.min(44, Math.max(0, next * 0.35)));
    }
    setLast(from.current.stolen ? 'stolen' : 'moved');
  };
  const up = () => {
    if (!from.current) return;
    from.current = null;
    animate(pull, 0, { type: 'spring', stiffness: 260, damping: 24 });
    animate(y, Math.max(END, Math.min(0, y.get())), { type: 'spring', stiffness: 220, damping: 30, velocity: y.getVelocity() });
  };
  const scroll = () => {
    if (!fixed) {
      setLast('stolen');
      animate(pull, [0, 40, 40, 0], { duration: 1 });
    } else {
      setLast('moved');
      animate(y, y.get() < END / 2 ? 0 : END, { type: 'spring', stiffness: 90, damping: 18 });
    }
  };
  return (
    <>
      <div className="sc-phone" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <motion.i className="sc-pull" style={{ y: pull }} aria-hidden="true" />
        <motion.ul style={{ y }}>{GOALS.map((g) => <li key={g}>{g}</li>)}</motion.ul>
        {!fixed && <span className="sc-zone" aria-hidden="true" />}
      </div>
      <Say tone={fixed || last === 'moved' ? 'good' : 'bad'}>
        {fixed ? 'The list owns scrolling. It moves from wherever you touch it.' : last === 'moved' ? 'The edge works. Now try the middle.' : 'Pull to refresh takes the touch, so the list stays still.'}
      </Say>
      <Pokes><span className="sc-hint">Drag the list yourself, or</span><Poke onClick={scroll}>drag the middle for me</Poke></Pokes>
    </>
  );
}

const ROWS = [['Ada', 'Run three mornings'], ['Tobi', 'Read twelve books'], ['Ada', 'Save every week']];

/** A server that asks for the wrong person's rows, and a database that may or may not hand them over. */
export function Rows({ fixed }: SceneProps) {
  const [who, setWho] = useState('Ada');
  const goes = (owner: string) => owner === who && (!fixed || owner === 'Tobi');
  const chip = ([owner, goal]: string[], i: number) => <Chip key={i} id={`g${i}`} tone={goes(owner) ? (owner === 'Tobi' ? 'good' : 'bad') : 'plain'}>{owner}: {goal}</Chip>;
  const leak = who === 'Ada' && !fixed;
  return (
    <>
      <div className="sc-pair sc-tall">
        <Box name="Database" tone={fixed ? 'good' : undefined}>{ROWS.map((r, i) => !goes(r[0]) && chip(r, i))}</Box>
        <Box name="Tobi’s phone" tone={leak ? 'bad' : undefined}>{ROWS.map((r, i) => goes(r[0]) && chip(r, i))}</Box>
      </div>
      <Say tone={leak ? 'bad' : 'good'}>
        {leak ? 'The server made a mistake, and Tobi is reading Ada’s goals.' : who === 'Ada' ? 'The server made the same mistake. The database said no.' : 'Tobi gets Tobi’s own goals.'}
      </Say>
      <Pokes>
        <Poke on={who === 'Tobi'} onClick={() => setWho('Tobi')}>Ask for Tobi’s goals</Poke>
        <Poke on={who === 'Ada'} onClick={() => setWho('Ada')}>Ask for Ada’s by mistake</Poke>
      </Pokes>
    </>
  );
}
