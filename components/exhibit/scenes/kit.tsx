'use client';

import { motion, useInView, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

// The parts every problem scene is built from. A scene is a small state machine: things live in
// boxes, and when the state says a thing belongs somewhere else it travels there on a spring.

export interface SceneProps {
  /** False shows what went wrong. True shows the same moment with the fix in place. */
  fixed: boolean;
}
export type Tone = 'good' | 'bad' | 'plain';

export const SPRING = { type: 'spring', stiffness: 330, damping: 28 } as const;

/** Something that moves between boxes. Give it the same id everywhere it can appear. */
export function Chip({ id, tone = 'plain', ghost, children, onClick, label }: { id: string; tone?: Tone; ghost?: boolean; children: ReactNode; onClick?: () => void; label?: string }) {
  const shared = { layoutId: id, layout: true, transition: SPRING, className: 'sc-chip', 'data-tone': tone, 'data-ghost': ghost || undefined } as const;
  return onClick
    ? <motion.button type="button" aria-label={label} onClick={onClick} {...shared}>{children}</motion.button>
    : <motion.span {...shared}>{children}</motion.span>;
}

export function Box({ name, tone, children, grow, empty }: { name: ReactNode; tone?: Tone; children?: ReactNode; grow?: number; empty?: boolean }) {
  return (
    <div className="sc-box" data-tone={tone} data-empty={empty || undefined} style={grow ? { flexGrow: grow } : undefined}>
      <p className="sc-name">{name}</p>
      <div className="sc-in">{children}</div>
    </div>
  );
}

/** Boxes in a line, joined by wires. */
export const Row = ({ children }: { children: ReactNode }) => <div className="sc-row">{children}</div>;
export const Pokes = ({ children }: { children: ReactNode }) => <div className="sc-pokes">{children}</div>;
export const Poke = ({ children, on, ...rest }: { children: ReactNode; on?: boolean; onClick: () => void; disabled?: boolean }) => (
  <button type="button" className="sc-poke" aria-pressed={on} {...rest}>{children}</button>
);
/** The one line that says what just happened. */
export const Say = ({ tone, children }: { tone: Tone; children: ReactNode }) => <p className="sc-say" data-tone={tone} aria-live="polite">{children}</p>;
export const Mark = ({ ok }: { ok: boolean }) => <b className="sc-mark" data-tone={ok ? 'good' : 'bad'} aria-label={ok ? 'Accepted' : 'Refused'}>{ok ? '✓' : '✕'}</b>;

/** Counts from 0 to `max`, one step per `ms`, the first time it is seen and each time `key` changes. It rests at `max`. */
export function useRun(max: number, ms: number, key: unknown) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.5 });
  const still = useReducedMotion();
  const [at, setAt] = useState(max);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const play = useCallback(() => {
    clearInterval(timer.current);
    if (still) return setAt(max);
    let n = 0;
    setAt(0);
    timer.current = setInterval(() => {
      n += 1;
      setAt(n);
      if (n >= max) clearInterval(timer.current);
    }, ms);
  }, [max, ms, still]);
  useEffect(() => {
    const start = seen ? setTimeout(play, 0) : undefined;
    return () => { clearTimeout(start); clearInterval(timer.current); };
  }, [seen, play, key]);
  return { ref, at, play };
}
