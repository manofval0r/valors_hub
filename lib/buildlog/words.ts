// Every word the build log shows to visitors.
import type { BuildLog, Day, Tool } from './types';

const TOOL: Record<Tool, string> = {
  'claude-code': 'Claude Code',
  opencode: 'OpenCode',
  editor: 'an editor',
};

const KIND: Partial<Record<Day['kind'], string>> = { birthday: 'Birthday', holiday: 'Holiday', sick: 'Sick day' };

const plural = (n: number, word: string) => `${n.toLocaleString('en-GB')} ${word}${n === 1 ? '' : 's'}`;

const formatDate = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Date(date).toLocaleDateString('en-GB', { ...options, timeZone: 'UTC' });

export const shortDate = (date: string) => formatDate(date, { day: 'numeric', month: 'short' });
export const weekdayName = (date: string) => formatDate(date, { weekday: 'short' });
export const monthName = (date: string) => formatDate(date, { month: 'short' });
export const longDate = (date: string) => formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' });

export function duration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return [h && `${h}h`, m && `${m}m`].filter(Boolean).join(' ') || '0m';
}

/** What a day held. Quiet days carry no reason. */
export function dayText(day: Day): string {
  if (day.kind !== 'work') return day.note ?? KIND[day.kind] ?? 'Nothing logged';
  return [day.count && plural(day.count, 'contribution'), day.minutes && `${duration(day.minutes)} at work`]
    .filter(Boolean)
    .join(', ');
}

export function ago(from: string, now: number, today: string): string {
  if (from.length === 10) {
    const days = Math.round((Date.parse(today) - Date.parse(from)) / 86_400_000);
    return days <= 0 ? 'today' : days === 1 ? 'yesterday' : `${days} days ago`;
  }
  const minutes = Math.max(0, Math.floor((now - Date.parse(from)) / 60_000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)}h ago`;
  return plural(Math.floor(minutes / (60 * 24)), 'day') + ' ago';
}

export function statusText(log: BuildLog, now: number): string {
  if (log.live) return `Working now in ${TOOL[log.live.tool]}`;
  return log.lastActive ? `Last active ${ago(log.lastActive, now, log.today)}` : 'No activity yet';
}
