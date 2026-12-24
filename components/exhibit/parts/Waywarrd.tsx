'use client';

import { useState, type FormEvent } from 'react';
import { PACK } from './countries';
import { RARITY, rarityOf, turnTime, type Tier } from './logic';

const plain = (s: string) => s.toLowerCase().replace(/^the /, '').replace(/[^a-z ]/g, '').trim();
const TIERS = Object.keys(RARITY) as Tier[];

export default function Waywarrd() {
  const [text, setText] = useState('');
  const [given, setGiven] = useState<{ name: string; tier: Tier }[]>([]);
  const [reply, setReply] = useState('Start with an easy one, then go stranger.');

  const answer = (event: FormEvent) => {
    event.preventDefault();
    const guess = plain(text);
    if (!guess) return;
    const found = PACK.find(([, ...names]) => names.some((n) => plain(n) === guess));
    if (!found) return setReply('Not on the list for this prompt. In the game you could try again until time runs out.');
    const [score, name] = found;
    if (given.some((g) => g.name === name)) return setReply(`${name} has already been used.`);
    const tier = rarityOf(score);
    setGiven([{ name, tier }, ...given]);
    setText('');
    setReply(`${name} is ${RARITY[tier].label}, worth ${RARITY[tier].points} ${RARITY[tier].points === 1 ? 'point' : 'points'}.`);
  };

  const seconds = turnTime(given.length) / 1000;
  const points = given.reduce((sum, g) => sum + RARITY[g.tier].points, 0);
  const best = given.length ? Math.max(...given.map((g) => TIERS.indexOf(g.tier))) : -1;
  return (
    <div className="part part-waywarrd">
      <form className="part-controls" onSubmit={answer}>
        <label>
          A country ending in A
          <input value={text} maxLength={40} autoComplete="off" spellCheck={false} onChange={(e) => setText(e.target.value)} />
        </label>
        <div className="btn-row">
          <button type="submit" className="btn">Answer</button>
          {given.length > 0 && <button type="button" className="btn-plain" onClick={() => { setGiven([]); setReply('Start with an easy one, then go stranger.'); }}>Start over</button>}
        </div>
        <p className="verdict" aria-live="polite">{reply}</p>
        <ol className="ladder">
          {TIERS.map((t, i) => (
            <li key={t} data-hit={i === best || undefined} style={{ '--tier': RARITY[t].color } as React.CSSProperties}>
              <span>{RARITY[t].label}</span><b>{RARITY[t].points}</b>
            </li>
          ))}
        </ol>
      </form>
      <div className="way-table">
        <div className="way-dial" style={{ '--sweep': `${360 - (seconds / 20) * 360}deg` } as React.CSSProperties}>
          <i aria-hidden="true" />
          <p><strong>{seconds}</strong> seconds for the next answer</p>
        </div>
        <p><strong>{points}</strong> {points === 1 ? 'point' : 'points'}</p>
        <ul aria-label="Answers so far">
          {given.slice(0, 6).map((g) => <li key={g.name} style={{ background: RARITY[g.tier].color }}>{g.name}</li>)}
        </ul>
      </div>
    </div>
  );
}
