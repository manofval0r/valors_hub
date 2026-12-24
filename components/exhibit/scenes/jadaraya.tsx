'use client';

import { useState } from 'react';
import { Box, Chip, Mark, Poke, Pokes, Row, Say, type SceneProps } from './kit';

const plain = (s: string) => s.replace(/ɗ/g, 'd').replace(/ƙ/g, 'k').replace(/ɓ/g, 'b');

/** Two apps marking one answer, with a rule book each or one between them. */
export function SharedRules({ fixed }: SceneProps) {
  const [answer, setAnswer] = useState('daya');
  const right = 'ɗaya';
  const kind = plain(answer) === plain(right);
  const web = kind;
  const phone = fixed ? kind : answer === right;
  return (
    <>
      <p className="sc-ask">How do you say “one” in Hausa?</p>
      <div className="sc-pokes sc-first">{['ɗaya', 'daya', 'biyu'].map((a) => <Poke key={a} on={a === answer} onClick={() => setAnswer(a)}><span lang="ha">{a}</span></Poke>)}</div>
      <Row>
        <Box name="Web app" tone={web ? 'good' : 'bad'}>{!fixed && <Chip id="rules-a">Its own rules</Chip>}<Mark ok={web} /></Box>
        {fixed && <Box name="Shared package"><Chip id="rules-a" tone="good">One set of rules</Chip></Box>}
        <Box name="Phone app" tone={phone ? 'good' : 'bad'}>{!fixed && <Chip id="rules-b">Its own rules</Chip>}<Mark ok={phone} /></Box>
      </Row>
      <Say tone={web === phone ? 'good' : 'bad'}>{web === phone ? 'Both apps give the same mark.' : 'Same learner, same answer, two different marks.'}</Say>
    </>
  );
}

const WORDS = [
  { word: 'ɗaya', means: 'one', strict: false },
  { word: 'ƙasa', means: 'land', strict: true },
];

/** What an ordinary keyboard can type, set against the real spelling. */
export function Letters({ fixed }: SceneProps) {
  const [n, setN] = useState(0);
  const { word, means, strict } = WORDS[n];
  const typed = plain(word);
  const ok = fixed && !strict;
  return (
    <>
      <div className="sc-pokes sc-first">{WORDS.map((w, i) => <Poke key={w.word} on={i === n} onClick={() => setN(i)}><span lang="ha">{w.word}</span>, “{w.means}”</Poke>)}</div>
      <div className="sc-tiles" lang="ha">
        <p>Typed</p>
        <ul>{[...typed].map((l, i) => <li key={i} data-tone={l !== word[i] ? (ok ? 'good' : 'bad') : undefined}>{l}</li>)}</ul>
        <p>Correct</p>
        <ul>{[...word].map((l, i) => <li key={i} data-tone={typed[i] !== l ? 'mark' : undefined}>{l}</li>)}</ul>
      </div>
      <Say tone={ok || (fixed && strict) ? 'good' : 'bad'}>
        {ok ? `Accepted, and the learner sees “${word}” spelled properly.`
          : fixed ? `Still wrong. Here the hook changes the meaning from “${means}”, so it has to be right.`
          : `Marked wrong. The learner knows the word but has no “${word[0]}” key.`}
      </Say>
    </>
  );
}

/** Lessons finished offline, waiting their turn. The second one will be refused. */
export function Queue({ fixed }: SceneProps) {
  const [count, setCount] = useState(3);
  const [online, setOnline] = useState(true);
  const lessons = Array.from({ length: count }, (_, i) => i + 1);
  const where = (n: number) => {
    if (!online) return 'phone';
    if (n === 2) return fixed ? 'aside' : 'phone';
    return n === 1 || fixed ? 'account' : 'phone';
  };
  const chips = (place: string) => lessons.filter((n) => where(n) === place).map((n) => <Chip key={n} id={`l${n}`} tone={n === 2 && online ? 'bad' : place === 'account' ? 'good' : 'plain'}>{n}</Chip>);
  const stuck = online && !fixed && count > 2;
  return (
    <>
      <Row>
        <Box name="Waiting on the phone" tone={stuck ? 'bad' : undefined}>{chips('phone')}</Box>
        <Box name="Saved to the account">{chips('account')}</Box>
        <Box name="Set aside" empty={!fixed}>{chips('aside')}</Box>
      </Row>
      <Say tone={!online ? 'plain' : stuck ? 'bad' : 'good'}>
        {!online ? 'No connection. Finished lessons wait in order.' : stuck ? 'Lesson 2 was refused, and everything behind it is stuck.' : 'Lesson 2 is set aside. The rest are saved once each, in order.'}
      </Say>
      <Pokes>
        <Poke onClick={() => setCount(count < 7 ? count + 1 : 3)}>{count < 7 ? 'Finish a lesson' : 'Start over'}</Poke>
        <Poke on={!online} onClick={() => setOnline(!online)}>{online ? 'Lose the connection' : 'Get the connection back'}</Poke>
      </Pokes>
    </>
  );
}
