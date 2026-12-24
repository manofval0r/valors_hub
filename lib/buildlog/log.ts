import daysOff from '@/data/days-off.json';
import { buildDays, lagosDate, streak } from './days';
import { githubCounts, type Counts } from './github';
import { KEYS, run, storeReady } from './store';
import type { BuildLog, Tool } from './types';

export const TOOLS: Tool[] = ['claude-code', 'opencode', 'editor'];
const LIVE_MS = 10 * 60_000;

interface Stored {
  beat: { tool: Tool; at: string } | null;
  minutes: Counts;
  counts: Counts;
}

// Last good answers, kept while this server instance is warm.
let lastStored: Stored = { beat: null, minutes: {}, counts: {} };
let lastCounts: Counts | null = null;

async function readStore(): Promise<Stored> {
  const [beat, minutes, counts] = await run([
    ['GET', KEYS.live],
    ['HGETALL', KEYS.minutes],
    ['GET', KEYS.github],
  ]);
  const flat = (minutes ?? []) as string[];
  const byDate: Counts = {};
  for (let i = 0; i < flat.length; i += 2) byDate[flat[i]] = Number(flat[i + 1]);
  return {
    beat: beat ? JSON.parse(beat as string) : null,
    minutes: byDate,
    counts: counts ? JSON.parse(counts as string) : {},
  };
}

export async function getBuildLog(): Promise<BuildLog> {
  const now = Date.now();
  const today = lagosDate(now);
  const fail = (source: string) => (error: unknown) => {
    console.error(`buildlog: ${source} failed`, error instanceof Error ? error.message : error);
    return null;
  };
  const [stored, fresh] = await Promise.all([
    storeReady() ? readStore().catch(fail('store')) : null,
    process.env.GITHUB_TOKEN ? githubCounts(today).catch(fail('GitHub')) : null,
  ]);
  if (stored) lastStored = stored;
  if (fresh) lastCounts = fresh;

  const { beat, minutes } = lastStored;
  const days = buildDays(today, fresh ?? lastCounts ?? lastStored.counts, minutes, daysOff);
  const lastWork = days.findLast((d) => d.kind === 'work')?.date ?? null;
  // A heartbeat has a time, so it beats a bare date unless GitHub saw something on a later day.
  const lastActive = beat && (!lastWork || lagosDate(beat.at) >= lastWork) ? beat.at : lastWork;

  return {
    today,
    days,
    total: days.reduce((sum, d) => sum + d.count, 0),
    activeDays: days.filter((d) => d.kind === 'work').length,
    streak: streak(days, today),
    live: stored && beat && now - Date.parse(beat.at) <= LIVE_MS ? beat : null,
    lastActive,
    updatedAt: new Date(now).toISOString(),
    source: { github: fresh !== null, live: stored !== null },
  };
}
