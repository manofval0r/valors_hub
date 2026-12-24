'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { canLend } from '../parts/logic';
import { Box, Chip, Poke, Pokes, Row, Say, SPRING, type SceneProps } from './kit';

/** Example clinics, nearest first. */
const CLINICS = [
  { name: 'Nearest', stock: 45, floor: 30 },
  { name: 'Next', stock: 80, floor: 20 },
  { name: 'Furthest', stock: 60, floor: 25 },
];

/** Three shelves, each with a line it must not sink below. */
export function Floor({ fixed }: SceneProps) {
  const [ask, setAsk] = useState(30);
  const pick = CLINICS.findIndex((c) => (fixed ? canLend(c.stock, ask, c.floor) : c.stock >= ask));
  const clinic = CLINICS[pick];
  const short = clinic && clinic.stock - ask < clinic.floor;
  return (
    <>
      <div className="sc-shelves">
        {CLINICS.map((c, i) => {
          const left = i === pick ? c.stock - ask : c.stock;
          return (
            <div key={c.name} data-tone={i === pick ? (short ? 'bad' : 'good') : undefined}>
              <div className="sc-shelf">
                <motion.i initial={false} animate={{ height: `${left}%` }} transition={SPRING} />
                <b style={{ bottom: `${c.floor}%` }}><span>minimum {c.floor}</span></b>
              </div>
              <p><strong>{c.name}</strong> {left} left</p>
            </div>
          );
        })}
      </div>
      <Say tone={!clinic || !short ? 'good' : 'bad'}>
        {!clinic ? 'Nobody can spare that much, so the answer is no.' : short ? 'The nearest clinic lends, and now it is the one running short.' : `The ${clinic.name.toLowerCase()} clinic lends and stays above its minimum.`}
      </Say>
      <Pokes>
        <Poke disabled={ask <= 10} onClick={() => setAsk(ask - 10)}>10 fewer</Poke>
        <span className="sc-count">Asking for <b>{ask}</b></span>
        <Poke disabled={ask >= 70} onClick={() => setAsk(ask + 10)}>10 more</Poke>
      </Pokes>
    </>
  );
}

type Reply = 'lender' | 'other' | 'wait';

/** What each reply gets back, in order. */
function answer(events: Reply[], fixed: boolean) {
  let open = true;
  let expired = false;
  let promised = 0;
  const thread = events.map((e) => {
    if (e === 'wait') { expired = true; return { from: 'Ten minutes pass', reply: '', tone: 'plain' as const }; }
    const from = e === 'lender' ? 'Lending clinic: YES' : 'Another phone: YES';
    if (!fixed) { promised += 1; return { from, reply: promised > 1 ? 'Promised again' : 'Promised', tone: promised > 1 || e === 'other' ? ('bad' as const) : ('good' as const) }; }
    if (e === 'other') return { from, reply: 'Not your offer', tone: 'plain' as const };
    if (!open) return { from, reply: 'Already answered', tone: 'plain' as const };
    if (expired) return { from, reply: 'Too late', tone: 'plain' as const };
    open = false;
    promised = 1;
    return { from, reply: 'Agreed', tone: 'good' as const };
  });
  return { thread, promised };
}

/** One offer by text message, and everything that can go wrong with the replies. */
export function Offer({ fixed }: SceneProps) {
  const [events, setEvents] = useState<Reply[]>(['other', 'lender', 'lender']);
  const { thread, promised } = answer(events, fixed);
  const add = (e: Reply) => setEvents(events.length >= 5 ? [e] : [...events, e]);
  return (
    <>
      <ol className="sc-thread">
        {thread.map((t, i) => (
          <motion.li key={i} layout initial={{ x: -24 }} animate={{ x: 0 }} transition={SPRING} data-tone={t.tone}>
            <span>{t.from}</span>{t.reply && <b>{t.reply}</b>}
          </motion.li>
        ))}
      </ol>
      <Say tone={fixed ? 'good' : promised > 1 ? 'bad' : 'plain'}>
        {fixed ? (promised ? 'Agreed once, by the right clinic.' : 'Nothing is agreed yet.') : `The same box has been promised ${promised === 1 ? 'once' : `${promised} times`}.`}
      </Say>
      <Pokes>
        <Poke onClick={() => add('lender')}>Lender says yes</Poke>
        <Poke onClick={() => add('other')}>Another phone says yes</Poke>
        <Poke onClick={() => add('wait')}>Wait ten minutes</Poke>
        <Poke onClick={() => setEvents([])}>Clear</Poke>
      </Pokes>
    </>
  );
}

/** Where the box is, against where the app thinks it is. */
export function Handover({ fixed }: SceneProps) {
  const [tried, setTried] = useState<'pressed' | 'guess' | 'code'>('pressed');
  const arrived = tried === 'code';
  const closed = !fixed || arrived;
  return (
    <>
      <Row>
        <Box name="Lending clinic" />
        <Box name="On the road" tone={closed && !arrived ? 'bad' : undefined}>{!arrived && <Chip id="box">Sealed box</Chip>}</Box>
        <Box name="Receiving clinic" tone={arrived ? 'good' : undefined}>{arrived && <Chip id="box" tone="good">Sealed box</Chip>}</Box>
      </Row>
      <div className="sc-code" aria-hidden="true">
        {fixed && [0, 1, 2, 3].map((i) => <i key={i} data-tone={tried === 'code' ? 'good' : tried === 'guess' ? 'bad' : undefined}>{tried === 'pressed' ? '' : '•'}</i>)}
        <span>{closed ? 'Transfer closed' : 'Transfer open'}</span>
      </div>
      <Say tone={closed && !arrived ? 'bad' : 'good'}>
        {arrived ? 'The code matches, so the box and the record agree.' : !fixed ? 'The rider pressed “delivered”. The app believes it, and the box is still out there.' : tried === 'guess' ? 'Wrong code. The transfer stays open.' : 'Pressing “delivered” isn’t enough. The app asks for the clinic’s code.'}
      </Say>
      <Pokes>
        <Poke on={tried === 'pressed'} onClick={() => setTried('pressed')}>Press delivered</Poke>
        {fixed && <Poke on={tried === 'guess'} onClick={() => setTried('guess')}>Guess the code</Poke>}
        <Poke on={arrived} onClick={() => setTried('code')}>{fixed ? 'Use the clinic’s code' : 'Really deliver it'}</Poke>
      </Pokes>
    </>
  );
}
