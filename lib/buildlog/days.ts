import type { Day, DayKind } from './types';

type OffKind = Exclude<DayKind, 'work' | 'quiet'>;

export interface DaysOff {
  yearly: { from: string; to: string; kind: string; note?: string }[]; // MM-DD, inclusive
  dates: Record<string, { kind: string; note?: string }>; // YYYY-MM-DD
}

/** Day one of the first board. Nothing before it is shown or counted. */
export const BOARD_START = '2026-07-01';
/** Pieces on a board. When one is full, the next board starts the day after. */
export const BOARD_SIZE = 366;
/** The whole board is only shown for this many days at its end. Until then the view is one week. */
export const REVEAL_DAYS = 14;

const DAY_MS = 86_400_000;
const LAGOS_MS = 3_600_000; // UTC+1 all year, no daylight saving
const OFF_KINDS: string[] = ['birthday', 'holiday', 'sick', 'note'] satisfies OffKind[];

export function lagosDate(time: string | number): string {
  return new Date(new Date(time).getTime() + LAGOS_MS).toISOString().slice(0, 10);
}

/** Minute of the Lagos day, 0 to 1439. */
export function lagosMinute(ms: number): number {
  return Math.floor(((ms + LAGOS_MS) % DAY_MS) / 60_000);
}

export function addDays(date: string, n: number): string {
  return new Date(Date.parse(date) + n * DAY_MS).toISOString().slice(0, 10);
}

/** First day of the board that holds `today`. */
export function boardStart(today: string): string {
  const elapsed = Math.round((Date.parse(today) - Date.parse(BOARD_START)) / DAY_MS);
  return addDays(BOARD_START, Math.max(0, Math.floor(elapsed / BOARD_SIZE)) * BOARD_SIZE);
}

export type View = 'week' | 'board';

/** What visitors see: this week, or the finished-looking board during its last two weeks. */
export function viewFor(today: string): View {
  const index = Math.round((Date.parse(today) - Date.parse(boardStart(today))) / DAY_MS);
  return index >= BOARD_SIZE - REVEAL_DAYS ? 'board' : 'week';
}

/** Monday = 0. */
export const weekday = (date: string) => (new Date(date).getUTCDay() + 6) % 7;

/** A number for the week a day is in; each week gets its own cut. */
export const weekNumber = (date: string) => Math.floor((Date.parse(date) / DAY_MS + 3) / 7);

/** Monday to Sunday around today. A day that isn't on this board is null. */
export function weekOf(days: Day[], today: string): (Day | null)[] {
  const monday = addDays(today, -weekday(today));
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(monday, i);
    return days.find((d) => d.date === date) ?? null;
  });
}

function dayOff(date: string, daysOff: DaysOff): { kind: OffKind; note?: string } | null {
  const monthDay = date.slice(5);
  const entry =
    daysOff.dates[date] ?? daysOff.yearly.find((r) => monthDay >= r.from && monthDay <= r.to);
  if (!entry || !OFF_KINDS.includes(entry.kind)) return null;
  return { kind: entry.kind as OffKind, note: entry.note };
}

/** Work always wins; a day off only explains a day with no activity. */
export function dayKind(date: string, activity: number, daysOff: DaysOff): DayKind {
  if (activity > 0) return 'work';
  return dayOff(date, daysOff)?.kind ?? 'quiet';
}

/** The whole board. Days after today are blank, whatever the sources or the days-off file say. */
export function buildDays(
  today: string,
  counts: Record<string, number>,
  minutes: Record<string, number>,
  daysOff: DaysOff,
): Day[] {
  const start = boardStart(today);
  return Array.from({ length: BOARD_SIZE }, (_, i) => {
    const date = addDays(start, i);
    if (date > today) return { date, count: 0, minutes: 0, kind: 'quiet' };
    const day: Day = { date, count: counts[date] ?? 0, minutes: minutes[date] ?? 0, kind: 'quiet' };
    day.kind = dayKind(date, day.count + day.minutes, daysOff);
    const note = day.kind === 'work' ? undefined : dayOff(date, daysOff)?.note;
    if (note) day.note = note;
    return day;
  });
}

/** Working days in a row. Today only counts once it has work in it, but never breaks the run. */
export function streak(days: Day[], today: string): number {
  let i = days.findLastIndex((d) => d.date <= today);
  if (i >= 0 && days[i].date === today && days[i].kind !== 'work') i--;
  let n = 0;
  for (; i >= 0 && days[i].kind === 'work'; i--) n++;
  return n;
}

/** How solid a day's piece is, 0 to 1. A few commits or an hour already reads; it never quite fills up. */
export function weight({ count, minutes }: Pick<Day, 'count' | 'minutes'>): number {
  return 1 - Math.exp(-(count / 8 + minutes / 100));
}
