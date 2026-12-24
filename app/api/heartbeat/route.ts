import { secretMatches } from '@/lib/buildlog/auth';
import { lagosDate, lagosMinute } from '@/lib/buildlog/days';
import { TOOLS } from '@/lib/buildlog/log';
import { KEYS, run } from '@/lib/buildlog/store';
import type { Tool } from '@/lib/buildlog/types';

export async function POST(request: Request) {
  const bearer = request.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1] ?? null;
  if (!secretMatches(bearer, process.env.HEARTBEAT_SECRET)) return new Response(null, { status: 401 });

  const tool = await request.json().then((b) => b?.tool as Tool, () => null);
  if (!TOOLS.includes(tool)) return new Response(null, { status: 400 });

  const now = Date.now();
  const date = lagosDate(now);
  const bits = KEYS.dayBits(date);
  try {
    // One bit per minute, so repeats and overlapping tools never count twice.
    const [, , minutes] = await run([
      ['SET', KEYS.live, JSON.stringify({ tool, at: new Date(now).toISOString() })],
      ['SETBIT', bits, lagosMinute(now), 1],
      ['BITCOUNT', bits],
      ['EXPIRE', bits, 172_800],
    ]);
    await run([['HSET', KEYS.minutes, date, Number(minutes)]]);
  } catch (error) {
    console.error('buildlog: heartbeat not saved', error instanceof Error ? error.message : error);
    return new Response(null, { status: 503 });
  }
  return new Response(null, { status: 204 });
}
