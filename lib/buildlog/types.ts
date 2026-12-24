export type Tool = 'claude-code' | 'opencode' | 'editor';
export type DayKind = 'work' | 'quiet' | 'birthday' | 'holiday' | 'sick' | 'note';

export interface Day {
  date: string; // YYYY-MM-DD, Africa/Lagos
  count: number; // GitHub contributions
  minutes: number; // live minutes from the reporter
  kind: DayKind;
  note?: string;
}

export interface BuildLog {
  today: string; // YYYY-MM-DD, Africa/Lagos
  days: Day[]; // the current 366-day board, oldest first; days after `today` are still to come
  total: number;
  activeDays: number;
  streak: number;
  live: { tool: Tool; at: string } | null; // heartbeat within 10 minutes
  lastActive: string | null; // ISO time or date
  updatedAt: string;
  source: { github: boolean; live: boolean }; // false when that source failed or is not set up
}
