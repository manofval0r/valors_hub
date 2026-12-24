// One damped spring, shared by the board on the first screen and the puzzle behind the page.

export interface Spring {
  x: number;
  v: number;
  to: number;
}

export const spring = (x = 0): Spring => ({ x, v: 0, to: x });

/** Moves a spring on by `dt` seconds. Returns true once it has come to rest. */
export function step(s: Spring, dt: number, stiffness: number, damping: number): boolean {
  s.v += ((s.to - s.x) * stiffness - s.v * damping) * dt;
  s.x += s.v * dt;
  if (Math.abs(s.v) > 0.01 || Math.abs(s.to - s.x) > 0.01) return false;
  s.x = s.to;
  s.v = 0;
  return true;
}
