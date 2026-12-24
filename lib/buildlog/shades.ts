import type { Day } from './types';

/** Days with a reason for being empty stay as holes in the board. */
export const isOff = (day: Day) => day.kind !== 'work' && day.kind !== 'quiet';
