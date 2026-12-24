import { unstable_cache } from 'next/cache';
import { addDays, boardStart, BOARD_SIZE } from './days';
import { KEYS, run, storeReady } from './store';

export const GITHUB_TAG = 'buildlog-github';
export type Counts = Record<string, number>;

// GitHub allows at most a year per range and a board is a day longer, so today is its own range.
const QUERY = `query($from: DateTime!, $to: DateTime!, $dayStart: DateTime!, $dayEnd: DateTime!) {
  viewer {
    board: contributionsCollection(from: $from, to: $to) { ...days }
    today: contributionsCollection(from: $dayStart, to: $dayEnd) { ...days }
  }
}
fragment days on ContributionsCollection {
  contributionCalendar { weeks { contributionDays { date contributionCount } } }
}`;

interface Range {
  contributionCalendar: { weeks: { contributionDays: { date: string; contributionCount: number }[] }[] };
}

interface Reply {
  data?: { viewer?: { board: Range; today: Range } };
}

/** Dates and counts only. Repo names are never asked for, so they can't leak. */
async function fetchCounts(today: string): Promise<Counts> {
  const start = boardStart(today);
  const lastFull = addDays(start, BOARD_SIZE - 2);
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      'Content-Type': 'application/json',
      'User-Agent': 'build-log',
    },
    body: JSON.stringify({
      query: QUERY,
      variables: {
        from: `${start}T00:00:00+01:00`,
        to: `${today < lastFull ? today : lastFull}T23:59:59+01:00`,
        dayStart: `${today}T00:00:00+01:00`,
        dayEnd: `${today}T23:59:59+01:00`,
      },
    }),
    cache: 'no-store',
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  const viewer = ((await res.json()) as Reply).data?.viewer;
  if (!viewer?.board || !viewer.today) throw new Error('GitHub sent no calendar');
  const counts: Counts = {};
  for (const range of [viewer.board, viewer.today])
    for (const week of range.contributionCalendar.weeks)
      for (const { date, contributionCount } of week.contributionDays)
        if (contributionCount > (counts[date] ?? 0)) counts[date] = contributionCount;
  if (storeReady()) await run([['SET', KEYS.github, JSON.stringify(counts)]]).catch(() => {});
  return counts;
}

// Errors throw, so a failure is never cached. The webhook expires the tag on a push; GitHub's
// calendar can trail a push by a few minutes, which the 15-minute refresh picks up.
export const githubCounts = unstable_cache(fetchCounts, ['buildlog-github'], {
  revalidate: 900,
  tags: [GITHUB_TAG],
});
