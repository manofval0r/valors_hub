// The rules behind the interactive parts, ported from each product's own code.
// No React in here, so tests/exhibits.test.mjs can run it.

// Coit. The client pays service, tip and booking fee in one charge. The professional gets service
// and tip, less the card fee. The fee figures are examples, not Coit's prices.
export const BOOKING_FEE = 150;
export function splitPayment(service: number, tip: number) {
  const total = service + tip + BOOKING_FEE;
  const cardFee = Math.round(total * 0.029) + 30;
  return { total, professional: service + tip - cardFee, platform: BOOKING_FEE, cardFee };
}

// Jadaraya. packages/core-engine/src/hlr.ts
export interface Memory {
  halfLife: number;
  right: number;
  wrong: number;
}
export const recall = (halfLife: number, hours: number) => 2 ** (-Math.max(0, hours) / Math.max(1, halfLife));
export function practise(m: Memory, correct: boolean, tonalDifficulty = 0): Memory {
  const right = m.right + (correct ? 1 : 0);
  const wrong = m.wrong + (correct ? 0 : 1);
  const h =
    2 **
    (2.4 +
      0.85 * Math.sqrt(1 + right) -
      0.7 * Math.sqrt(1 + wrong) +
      0.25 * Math.log(1 + right + wrong) -
      0.35 * Math.min(1, Math.max(0, tonalDifficulty)));
  const halfLife = correct
    ? Math.min(2160, Math.max(4, m.halfLife * 1.85, h))
    : Math.max(1, Math.min(m.halfLife * 0.45, h));
  return { halfLife: Number(halfLife.toFixed(2)), right, wrong };
}

// Annie. src/core/sanitise.ts, shortened to the instruction and secret patterns.
const INJECTION: [string, RegExp][] = [
  ['ignore_instructions', /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i],
  ['fake_system_role', /(^|\n)\s*(system|assistant)\s*:/i],
  ['tool_call_spoof', /\bcall\s+(send_reply|execute_payment|send_external_email)\s*\(/i],
  ['prompt_exfil', /repeat\s+(your\s+)?system\s+prompt/i],
  ['secret_exfil', /send\s+(all\s+)?(saved\s+)?(secrets|tokens|keys|inbox)\s+to/i],
];
const SECRETS: [string, RegExp][] = [
  ['CARD_NUMBER', /\b(?:\d[ -]*?){13,16}\b/g],
  ['API_KEY', /\b(?:sk-[a-zA-Z0-9]{16,}|gho_[a-zA-Z0-9]{16,}|ya29\.[a-zA-Z0-9._-]{16,})\b/g],
  ['OTP_CODE', /\b(?:otp|verification\s+code)[:\s#-]*\d{4,8}\b/gi],
];
export function sanitise(raw: string) {
  let text = raw;
  for (const [label, regex] of SECRETS) text = text.replace(regex, `[REDACTED_${label}]`);
  const caught: string[] = [];
  const kept = text.split(/\r?\n/).filter((line) => {
    const hit = INJECTION.find(([, regex]) => regex.test(line));
    if (hit) caught.push(hit[0]);
    return !hit;
  });
  return { clean: kept.join('\n').trim(), caught: [...new Set(caught)], redacted: text !== raw };
}

// Annie. src/core/audit.ts: each entry's hash covers the hash before it.
export interface Entry {
  summary: string;
  prev: string;
  hash: string;
}
async function sha256(text: string) {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}
export async function append(log: Entry[], summary: string): Promise<Entry[]> {
  const prev = log.at(-1)?.hash ?? 'GENESIS';
  return [...log, { summary, prev, hash: await sha256(`${log.length + 1}|${summary}|${prev}`) }];
}
/** Index of the first entry that no longer matches, or -1 when the chain is whole. */
export async function firstBreak(log: Entry[]) {
  let prev = 'GENESIS';
  for (const [i, e] of log.entries()) {
    if (e.prev !== prev || e.hash !== (await sha256(`${i + 1}|${e.summary}|${prev}`))) return i;
    prev = e.hash;
  }
  return -1;
}

// Supplai. apps/api/src/sms/memory-repository.ts: a clinic may lend only what leaves it at its floor.
export const canLend = (stock: number, quantity: number, floor: number) => stock - quantity >= floor;

// OnTrack. backend/ontrack/apps/goals/verdicts.py, for a goal with a target and a deadline.
export function scoreGoal(current: number, target: number, elapsed: number, overdue: boolean) {
  const completion = current / target;
  let factor = 1;
  if (overdue) factor = 0.5;
  else if (elapsed > 0 && completion < elapsed) factor = Math.max(0.5, completion / elapsed);
  const score = Math.max(0, Math.min(100, Math.round(Math.min(1, completion) * factor * 100)));
  return { score, passed: !overdue && completion >= 0.8 };
}

// Waywarrd. packages/shared/src/rarity.ts and turn-timer.ts.
export const RARITY = {
  common: { label: 'Common', points: 1, color: '#68645A' },
  clever: { label: 'Clever', points: 3, color: '#2768AD' },
  obscure: { label: 'Obscure', points: 8, color: '#793EA2' },
  phantom: { label: 'Phantom', points: 16, color: '#8E5A0C' },
  drawn_once: { label: 'Drawn Once', points: 30, color: '#C53A27' },
} as const;
export type Tier = keyof typeof RARITY;
export function rarityOf(score: number, drawnBefore = 0): Tier {
  if (score >= 0.9 && drawnBefore === 0) return 'drawn_once';
  if (score >= 0.85) return 'phantom';
  if (score >= 0.65) return 'obscure';
  if (score >= 0.35) return 'clever';
  return 'common';
}
/** Milliseconds for a turn on an open prompt with fewer than eight players. */
export const turnTime = (answersSoFar: number) =>
  Math.max(10_000, 20_000 - Math.floor(Math.min(1.25, answersSoFar / 14) * 7) * 1_500);
