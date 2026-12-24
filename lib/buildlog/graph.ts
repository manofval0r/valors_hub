// The build log as a contribution graph cut like a jigsaw: a column per week, Monday at the top,
// this week last and widest. The page background and the build log panel both draw from this.
import { piece, type Tabs } from '../pieces';
import { addDays, weekday, weekNumber, weight } from './days';
import { isOff } from './shades';
import type { Day } from './types';

/** `past` has happened, `today` may still grow, `ahead` is an empty slot, `off` a hole with a reason. */
export type State = 'past' | 'today' | 'ahead' | 'off';

export interface Cell {
  day: Day;
  row: number; // Monday is 0
  back: number; // weeks before this one
  x: number;
  y: number;
  w: number;
  h: number;
  d: string;
  state: State;
  level: number;
  /** Earlier weeks trail off: 1 for this week, down towards 0. */
  fade: number;
}

export interface Shape {
  rowHeight: number;
  /** Width of an earlier week. */
  column: number;
  /** Width of this week. */
  current: number;
  /** How many earlier weeks to show. */
  past: number;
  /** Keep every week at full strength. */
  even?: boolean;
}

export const LEVELS = [0, 1, 2, 3, 4];

/** Nothing, then four strengths, as on GitHub. */
export function levelOf(day: Pick<Day, 'count' | 'minutes'>): number {
  const solid = weight(day);
  return solid === 0 ? 0 : solid < 0.3 ? 1 : solid < 0.55 ? 2 : solid < 0.8 ? 3 : 4;
}

export function stateOf(day: Day, today: string): State {
  if (day.date > today) return 'ahead';
  if (isOff(day)) return 'off';
  return day.date === today ? 'today' : 'past';
}

/** Which way a shared edge bulges. The same edge always answers the same. */
function way(week: number, row: number, axis: number): 1 | -1 {
  const s = Math.sin(week * 127.1 + row * 311.7 + axis * 74.7) * 43758.5453;
  return s - Math.floor(s) < 0.5 ? 1 : -1;
}

export function graph(days: Day[], today: string, shape: Shape): Cell[] {
  const { rowHeight: h, column, current, past, even } = shape;
  const byDate = new Map(days.map((day) => [day.date, day]));
  const monday = addDays(today, -weekday(today) - past * 7);
  const unit = Math.min(column, h);
  const cells: Cell[] = [];
  for (let i = 0; i < (past + 1) * 7; i++) {
    const date = addDays(monday, i);
    const day = byDate.get(date);
    if (!day) continue; // before this board started, or after it ends
    const [col, row] = [Math.floor(i / 7), i % 7];
    const back = past - col;
    const week = weekNumber(date);
    const tabs: Tabs = {
      top: row > 0 && byDate.has(addDays(date, -1)) ? way(week, row, 0) : 0,
      bottom: row < 6 && byDate.has(addDays(date, 1)) ? (-way(week, row + 1, 0) as 1 | -1) : 0,
      left: col > 0 && byDate.has(addDays(date, -7)) ? way(week, row, 1) : 0,
      right: back > 0 && byDate.has(addDays(date, 7)) ? (-way(week + 1, row, 1) as 1 | -1) : 0,
    };
    const [x, y, w] = [col * column, row * h, back ? column : current];
    cells.push({
      day, row, back, x, y, w, h,
      // In the wide column the knobs sit to the right, clear of the words.
      d: piece(x, y, w, h, tabs, unit, { x: back || w < unit * 2 ? 0.5 : 0.82, y: 0.5 }),
      state: stateOf(day, today),
      level: levelOf(day),
      fade: back === 0 || even ? 1 : Math.max(0.12, 0.72 * (1 - (back - 1) / (past + 1))),
    });
  }
  return cells;
}

/** Weeks from the start of the board to now, for the one time the whole of it is shown. */
export const weeksSince = (start: string, today: string) => weekNumber(today) - weekNumber(start);
