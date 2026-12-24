// Upstash Redis over REST. Plain fetch, no SDK.

export const KEYS = {
  live: 'buildlog:live', // {"tool","at"} of the last heartbeat
  minutes: 'buildlog:minutes', // hash: Lagos date -> active minutes
  github: 'buildlog:github', // last good GitHub counts
  dayBits: (date: string) => `buildlog:bits:${date}`, // one bit per active minute
};

type Command = (string | number)[];

function config() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ''), token } : null;
}

export const storeReady = () => config() !== null;

/** Runs commands in one round trip. Throws if the store is missing, slow or any command fails. */
export async function run(commands: Command[]): Promise<unknown[]> {
  const c = config();
  if (!c) throw new Error('Build log store is not set up');
  const res = await fetch(`${c.url}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${c.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
    cache: 'no-store',
    signal: AbortSignal.timeout(2500),
  });
  if (!res.ok) throw new Error(`Build log store answered ${res.status}`);
  const replies = (await res.json()) as { result?: unknown; error?: string }[];
  return replies.map((r) => {
    if (r.error) throw new Error(`Build log store: ${r.error}`);
    return r.result;
  });
}
