'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { Box, Chip, Poke, Pokes, Say, SPRING, useRun, type SceneProps } from './kit';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

/** A misread date, written straight in or held up for you to look at first. */
export function Preview({ fixed }: SceneProps) {
  const [choice, setChoice] = useState<'wait' | 'apply' | 'discard'>('wait');
  const ghost = fixed && choice === 'wait';
  const there = !fixed || choice !== 'discard';
  return (
    <>
      <p className="sc-bubble">The essay is due on Friday</p>
      <div className="sc-week">
        {DAYS.map((d, i) => (
          <div key={d} data-tone={i === 3 && there && !ghost ? 'bad' : undefined}>
            <p>{d}</p>
            {i === 0 && <span className="sc-chip">Lab</span>}
            <AnimatePresence>{i === 3 && there && <motion.span key="essay" className="sc-chip" data-tone="bad" data-ghost={ghost || undefined} initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }} transition={SPRING}>Essay</motion.span>}</AnimatePresence>
          </div>
        ))}
      </div>
      <Say tone={fixed && choice !== 'apply' ? 'good' : 'bad'}>
        {!fixed ? 'The model read Thursday and wrote it into your week.' : choice === 'wait' ? 'It read Thursday, but this is only a preview. You can see the mistake.' : choice === 'discard' ? 'Discarded. The timeline was never touched.' : 'You applied the wrong day. That was your call, and you can see it.'}
      </Say>
      {fixed && (
        <Pokes>
          {choice === 'wait' ? <><Poke onClick={() => setChoice('discard')}>Discard</Poke><Poke onClick={() => setChoice('apply')}>Apply</Poke></> : <Poke onClick={() => setChoice('wait')}>Ask again</Poke>}
        </Pokes>
      )}
    </>
  );
}

const SCREENS = ['Brief', 'Timeline', 'Progress', 'Course'];
const LIMIT = 3;

/** Four screens open at once. Without the cache each one makes its own call. */
export function Joined({ fixed }: SceneProps) {
  const { ref, at, play } = useRun(3, 620, fixed);
  const request = (i: number, tone: 'plain' | 'good' | 'bad', text: string) => <Chip key={i} id={`r${i}`} tone={tone}>{text}</Chip>;
  const sent = at >= 1;
  const back = at >= 3;
  const all = SCREENS.map((_, i) => i);
  return (
    <div ref={ref} className="sc-stack">
      <div className="sc-fan">
        <div className="sc-screens">
          {SCREENS.map((s, i) => (
            <Box key={s} name={s} tone={back ? (!fixed && i >= LIMIT ? 'bad' : 'good') : undefined}>
              {(!sent || back) && request(i, !back ? 'plain' : !fixed && i >= LIMIT ? 'bad' : 'good', !back ? 'Ask' : !fixed && i >= LIMIT ? 'Refused' : 'Answer')}
            </Box>
          ))}
        </div>
        <Box name={fixed ? 'Short cache' : 'No cache'} empty={!fixed}>{fixed && sent && !back && all.filter((i) => i > 0 || at < 2).map((i) => request(i, 'plain', 'Ask'))}</Box>
        <Box name="Server" tone={!fixed && at >= 2 ? 'bad' : undefined}>{sent && !back && (fixed ? (at === 2 ? [0] : []) : all).map((i) => request(i, i >= LIMIT ? 'bad' : 'plain', 'Ask'))}</Box>
      </div>
      <Say tone={fixed ? 'good' : 'bad'}>{fixed ? 'Identical questions join up. One call answers four screens.' : 'Four calls for the same thing, and the server stops answering.'}</Say>
      <Pokes><Poke onClick={play}>Open all four again</Poke></Pokes>
    </div>
  );
}

const THEMES = ['#5A45F0', '#0F7B6C', '#B4430F'];
const STRAYS: Record<number, string> = { 2: '#6552EE', 5: '#5140DC', 9: '#5F4BF5' };

/** Twelve bits of interface. Three of them only look like the brand colour. */
export function Strays({ fixed }: SceneProps) {
  const [n, setN] = useState(1);
  return (
    <>
      <div className="sc-swatches">
        {Array.from({ length: 12 }, (_, i) => {
          const stray = !fixed && STRAYS[i];
          return <motion.i key={i} initial={false} animate={{ backgroundColor: stray || THEMES[n] }} transition={{ delay: i * 0.025, duration: 0.3 }} data-stray={(stray && n > 0) || undefined} data-was={(fixed && !!STRAYS[i]) || undefined} />;
        })}
      </div>
      <Say tone={fixed ? 'good' : n ? 'bad' : 'plain'}>
        {fixed ? 'The build failed until those three used the token. Now all twelve move together.' : n ? 'Three pieces stayed behind. Each had its own copy of the colour.' : 'They look the same. Three of them aren’t. Change the theme to find them.'}
      </Say>
      <Pokes><Poke onClick={() => setN((n + 1) % THEMES.length)}>Change the theme colour</Poke></Pokes>
    </>
  );
}
