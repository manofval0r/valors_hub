'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { BOOKING_FEE, splitPayment } from '../parts/logic';
import { Box, Chip, Poke, Pokes, Row, Say, SPRING, useRun, type SceneProps } from './kit';

const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;
const TIP = 500;
/** Example prices whose card fee lands on half a cent, where rounding goes wrong. */
const PRICES = [4850, 5850, 3850];

/** Each share rounded by itself, against shares worked out from one whole-cent sum. */
export function Ledger({ fixed }: SceneProps) {
  const [n, setN] = useState(0);
  const service = PRICES[n % PRICES.length];
  const right = splitPayment(service, TIP);
  const rawFee = right.total * 0.029 + 30;
  const shares = fixed
    ? { pro: right.professional, platform: right.platform, card: right.cardFee }
    : { pro: Math.round(service + TIP - rawFee), platform: BOOKING_FEE, card: Math.round(rawFee) };
  const sum = shares.pro + shares.platform + shares.card;
  const ok = sum === right.total;
  return (
    <>
      <div className="sc-bill"><span>Card payment</span><strong>{money(right.total)}</strong></div>
      <div className="split sc-split" aria-hidden="true">
        {(['pro', 'platform', 'card'] as const).map((k) => <motion.i key={k} layout transition={SPRING} data-tone={k} style={{ flexGrow: shares[k] }} />)}
      </div>
      <Row>
        <Box name="Professional"><b className="sc-num">{money(shares.pro)}</b></Box>
        <Box name="Platform"><b className="sc-num">{money(shares.platform)}</b></Box>
        <Box name="Card fee"><b className="sc-num">{money(shares.card)}</b></Box>
      </Row>
      <Say tone={ok ? 'good' : 'bad'}>
        {ok ? `One sum in whole cents. The shares add up to ${money(sum)}.` : `Each share is rounded on its own. They add up to ${money(sum)}, a cent that nobody paid.`}
      </Say>
      <Pokes><Poke onClick={() => setN(n + 1)}>Try another price</Poke></Pokes>
    </>
  );
}

const TABLES = ['bookings.price', 'payouts.status', 'refunds.amount'];

/** The live database and the repository side by side, and a release that may or may not notice. */
export function Drift({ fixed }: SceneProps) {
  const [edited, setEdited] = useState(true);
  const live = edited ? TABLES.with(1, 'payouts.state') : TABLES;
  const stopped = fixed && edited;
  const list = (rows: string[]) => <ul className="sc-lines">{rows.map((r, i) => <li key={i} data-tone={edited && i === 1 ? (fixed ? 'bad' : 'warn') : undefined}><code>{r}</code></li>)}</ul>;
  const release = <Chip id="release" tone={stopped ? 'bad' : edited ? 'bad' : 'good'}>Release</Chip>;
  return (
    <>
      <div className="sc-pair">
        <Box name="In the repository">{list(TABLES)}</Box>
        <Box name="Live database">{list(live)}</Box>
      </div>
      <Row>
        <Box name={fixed ? 'Compare the two' : 'No comparison'} empty={!fixed} tone={stopped ? 'bad' : undefined}>{stopped && release}</Box>
        <Box name="Released" tone={!stopped && edited ? 'bad' : undefined}>{!stopped && release}</Box>
      </Row>
      <Say tone={edited && !fixed ? 'bad' : stopped ? 'good' : 'plain'}>
        {!edited ? 'Both sides match, so the release goes out.' : fixed ? 'Stopped, and it names the check: payouts differs.' : 'The code asks for a column that is gone, and it ships anyway.'}
      </Say>
      <Pokes><Poke onClick={() => setEdited(!edited)}>{edited ? 'Undo the hand edit' : 'Edit the live database by hand'}</Poke></Pokes>
    </>
  );
}

/** An update that installs, then either runs or falls back to the old version. */
export function Rollback({ fixed }: SceneProps) {
  const { ref, at, play } = useRun(fixed ? 3 : 8, 640, fixed);
  const place = fixed ? at : at % 4;
  const crash = !fixed && place === 3;
  const phone = <Chip id="phone" tone={crash ? 'bad' : fixed && at === 3 ? 'good' : 'plain'}>{crash ? 'Crash' : place === 0 ? 'Old app' : 'New app'}</Chip>;
  const boxes = ['On the phone', 'Update installs', 'It launches'];
  return (
    <div ref={ref} className="sc-stack">
      <Row>
        {boxes.map((b, i) => (
          <Box key={b} name={b} tone={crash && i === 2 ? 'bad' : fixed && at === 3 && i === 2 ? 'good' : undefined}>
            {(place === i || (place === 3 && i === 2)) && phone}
          </Box>
        ))}
      </Row>
      <div className="sc-bundle">
        <span>Inside the update</span>
        <i>Screens</i><i>Code</i><i data-missing={!fixed || undefined}>Public settings</i>
      </div>
      <Say tone={fixed ? 'good' : 'bad'}>{fixed ? 'The settings are in the bundle, so the new version stays.' : 'No settings, so it crashes and the phone goes back to the old app.'}</Say>
      <Pokes><Poke onClick={play}>Publish it again</Poke></Pokes>
    </div>
  );
}
