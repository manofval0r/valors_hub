import { test, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { registerHooks } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Let node load the app's own imports ("@/x", extensionless, next/cache) without a bundler.
const root = fileURLToPath(new URL('..', import.meta.url));
globalThis.__revalidated = [];
const nextCache =
  'data:text/javascript,' +
  encodeURIComponent(
    'export const unstable_cache = (fn) => fn; export const revalidateTag = (...a) => { globalThis.__revalidated.push(a); };',
  );
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === 'next/cache') return { url: nextCache, shortCircuit: true };
    let target = specifier;
    if (specifier.startsWith('@/')) target = pathToFileURL(join(root, specifier.slice(2))).href;
    if (/^(\.|file:)/.test(target) && !/\.(ts|mjs|js|json)$/.test(target)) {
      const url = new URL(`${target}.ts`, context.parentURL);
      if (existsSync(url)) return next(url.href, context);
    }
    return next(target, context);
  },
  load(url, context, next) {
    if (url.endsWith('.json')) return next(url, { ...context, importAttributes: { type: 'json' } });
    return next(url, context);
  },
});

const days = await import('../lib/buildlog/days.ts');
const jigsaw = await import('../lib/buildlog/jigsaw.ts');
const graph = await import('../lib/buildlog/graph.ts');
const daysOff = (await import('../data/days-off.json', { with: { type: 'json' } })).default;
const { POST: heartbeat } = await import('../app/api/heartbeat/route.ts');
const { POST: webhook } = await import('../app/api/github-webhook/route.ts');
const { GET: buildlog } = await import('../app/api/buildlog/route.ts');
const { beat } = await import('../reporter/beat.mjs');
const { isWork } = await import('../reporter/watch.mjs');

const realFetch = globalThis.fetch;
const ENV = ['GITHUB_TOKEN', 'HEARTBEAT_SECRET', 'GITHUB_WEBHOOK_SECRET', 'KV_REST_API_URL', 'KV_REST_API_TOKEN', 'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN'];
let calls;

/** Tiny stand-in for the Upstash REST API plus GitHub. */
function fakeNetwork({ redis = new Map(), github = null, redisDown = false } = {}) {
  globalThis.fetch = async (url, init) => {
    const body = JSON.parse(init.body);
    calls.push({ url: String(url), body });
    if (String(url).includes('api.github.com')) {
      if (!github) return new Response('nope', { status: 502 });
      return Response.json(github);
    }
    if (redisDown) throw new Error('redis down');
    return Response.json(
      body.map(([cmd, key, ...args]) => {
        if (cmd === 'GET') return { result: redis.get(key) ?? null };
        if (cmd === 'SET') return redis.set(key, args[0]), { result: 'OK' };
        if (cmd === 'HGETALL') return { result: Object.entries(redis.get(key) ?? {}).flat().map(String) };
        if (cmd === 'HSET') return redis.set(key, { ...redis.get(key), [args[0]]: args[1] }), { result: 1 };
        if (cmd === 'SETBIT') {
          const bits = redis.get(key) ?? new Set();
          const old = bits.has(args[0]) ? 1 : 0;
          redis.set(key, bits.add(args[0]));
          return { result: old };
        }
        if (cmd === 'BITCOUNT') return { result: redis.get(key)?.size ?? 0 };
        if (cmd === 'EXPIRE') return { result: 1 };
        return { error: `unknown ${cmd}` };
      }),
    );
  };
  return redis;
}

beforeEach((t) => {
  calls = [];
  globalThis.__revalidated.length = 0;
  for (const key of ENV) delete process.env[key];
  globalThis.fetch = async () => assert.fail(`unexpected request in ${t.name}`);
});
after(() => {
  globalThis.fetch = realFetch;
});

const post = (body, headers = {}) => new Request('http://localhost/x', { method: 'POST', body, headers });
const useRedis = () => {
  process.env.KV_REST_API_URL = 'https://redis.test';
  process.env.KV_REST_API_TOKEN = 't';
};

test('a day in Lagos starts at 23:00 UTC', () => {
  assert.equal(days.lagosDate('2026-12-22T22:59:59Z'), '2026-12-22');
  assert.equal(days.lagosDate('2026-12-22T23:30:00Z'), '2026-12-23');
  assert.equal(days.lagosDate('2026-12-31T23:00:00Z'), '2027-01-01');
  assert.equal(days.lagosMinute(Date.parse('2026-12-22T23:30:00Z')), 30);
});

test('days off only apply when nothing happened', () => {
  assert.equal(days.dayKind('2026-09-14', 0, daysOff), 'birthday');
  assert.equal(days.dayKind('2026-09-14', 3, daysOff), 'work');
  for (const d of ['24', '25', '28']) assert.equal(days.dayKind(`2026-12-${d}`, 0, daysOff), 'holiday');
  for (const d of ['23', '29']) assert.equal(days.dayKind(`2026-12-${d}`, 0, daysOff), 'quiet');
  assert.equal(days.dayKind('2026-06-03', 0, daysOff), 'quiet');
  const listed = { yearly: daysOff.yearly, dates: { '2026-06-03': { kind: 'sick' }, '2026-12-25': { kind: 'note', note: 'Travelling' } } };
  assert.equal(days.dayKind('2026-06-03', 0, listed), 'sick');
  assert.equal(days.dayKind('2026-12-25', 0, listed), 'note');
});

const day = (date, kind) => ({ date, count: kind === 'work' ? 1 : 0, minutes: 0, kind });

test('an empty today does not break the streak, an empty yesterday does', () => {
  const w = (d) => day(`2026-12-${d}`, 'work');
  const q = (d) => day(`2026-12-${d}`, 'quiet');
  assert.equal(days.streak([w('20'), w('21'), w('22'), q('23')], '2026-12-23'), 3);
  assert.equal(days.streak([w('20'), w('21'), w('22'), w('23')], '2026-12-23'), 4);
  assert.equal(days.streak([w('20'), w('21'), q('22'), w('23')], '2026-12-23'), 1);
  assert.equal(days.streak([w('20'), w('21'), q('22'), q('23')], '2026-12-23'), 0);
  assert.equal(days.streak([], '2026-12-23'), 0);
});

test('the board starts on 1 July 2026, holds 366 days and ignores anything earlier', () => {
  assert.equal(days.BOARD_START, '2026-07-01');
  const list = days.buildDays('2026-12-23', { '2026-06-30': 50, '2026-12-23': 4, '2026-12-01': 2 }, { '2026-12-23': 35, '2026-12-02': 9 }, daysOff);
  assert.equal(list.length, 366);
  assert.equal(list[0].date, '2026-07-01');
  assert.equal(list.at(-1).date, '2027-07-01');
  assert.equal(list.reduce((n, d) => n + d.count, 0), 6);
  assert.deepEqual(list.find((d) => d.date === '2026-12-23'), { date: '2026-12-23', count: 4, minutes: 35, kind: 'work' });
  assert.equal(list.find((d) => d.date === '2026-12-02').kind, 'work');
  assert.equal(list.find((d) => d.date === '2026-09-14').note, 'Birthday');
  assert.equal(new Set(list.map((d) => d.date)).size, 366);
});

test('days to come are blank, even planned holidays', () => {
  const list = days.buildDays('2026-12-23', { '2026-12-24': 9 }, { '2026-12-25': 9 }, daysOff);
  const future = list.filter((d) => d.date > '2026-12-23');
  assert.equal(future.length, 366 - 176);
  assert.ok(future.every((d) => d.kind === 'quiet' && d.count === 0 && d.minutes === 0 && !d.note));
  assert.equal(days.streak(days.buildDays('2026-12-23', { '2026-12-21': 1, '2026-12-22': 1 }, {}, daysOff), '2026-12-23'), 2);
  const all = Object.fromEntries(Array.from({ length: 60 }, (_, i) => [days.addDays('2026-06-01', i), 1]));
  assert.equal(days.streak(days.buildDays('2026-07-05', all, {}, daysOff), '2026-07-05'), 5, 'counts from the start date');
});

test('a full board is followed by a fresh one', () => {
  assert.equal(days.boardStart('2026-07-01'), '2026-07-01');
  assert.equal(days.boardStart('2027-07-01'), '2026-07-01');
  assert.equal(days.boardStart('2027-07-02'), '2027-07-02');
  assert.equal(days.boardStart('2028-07-02'), '2028-07-02');
  assert.equal(days.boardStart('2026-06-30'), '2026-07-01');
});

test('the view is one week until the last 14 days of a board', () => {
  const nth = (n) => days.viewFor(days.addDays(days.BOARD_START, n - 1)); // day 1 is the first
  assert.equal(nth(1), 'week');
  assert.equal(nth(351), 'week');
  assert.equal(nth(352), 'week');
  assert.equal(nth(353), 'board');
  assert.equal(nth(366), 'board');
  assert.equal(nth(367), 'week', 'the next board starts zoomed in');
  for (const d of ['18', '23', '31']) assert.equal(days.viewFor(`2026-12-${d}`), 'week');
});

test('a week runs Monday to Sunday', () => {
  const list = days.buildDays('2026-12-23', { '2026-12-21': 2 }, {}, daysOff);
  for (const today of ['2026-12-21', '2026-12-23', '2026-12-27']) {
    const week = days.weekOf(list, today);
    assert.equal(week.length, 7);
    assert.equal(week[0].date, '2026-12-21');
    assert.equal(week[6].date, '2026-12-27');
    assert.equal(week[days.weekday(today)].date, today);
    assert.equal(days.weekNumber(today), days.weekNumber('2026-12-21'));
  }
  assert.notEqual(days.weekNumber('2026-12-20'), days.weekNumber('2026-12-21'));
  const first = days.weekOf(days.buildDays('2026-07-01', {}, {}, daysOff), '2026-07-01');
  assert.deepEqual(first.map((d) => d?.date ?? null).slice(0, 3), [null, null, '2026-07-01']);
});

test('more work makes a more solid piece, between 0 and 1', () => {
  const w = (count, minutes) => days.weight({ count, minutes });
  assert.equal(w(0, 0), 0);
  assert.ok(w(1, 0) > 0 && w(1, 0) < w(5, 0) && w(5, 0) < w(5, 60) && w(500, 1440) <= 1);
});

test('neighbouring pieces share exactly the same edge', () => {
  const b = jigsaw.layout(1440, 900, 366);
  assert.ok(b.cols * b.rows >= 366);
  assert.ok(Math.abs(b.w * b.cols - 1440) < 1e-6 && Math.abs(b.h * b.rows - 900) < 1e-6);
  const right = jigsaw.sides(b, 30)[1];
  const left = jigsaw.sides(b, 31)[3];
  assert.deepEqual(right, left.toReversed());
  const bottom = jigsaw.sides(b, 30)[2];
  const top = jigsaw.sides(b, 30 + b.cols)[0];
  assert.deepEqual(bottom, top.toReversed());
  assert.equal(right.length, 10, 'an inner edge has a tab');
  assert.equal(jigsaw.sides(b, 0)[0].length, 2, 'the border is straight');
  assert.doesNotMatch(jigsaw.piecePath(b, 200), /NaN|undefined/);
});

const sample = (today) => days.buildDays(today, { '2026-12-21': 3, '2026-12-22': 12 }, {}, { yearly: [], dates: { '2026-12-14': { kind: 'sick' } } });

test('the graph has a column a week, this week last and widest', () => {
  const cells = graph.graph(sample('2026-12-23'), '2026-12-23', { rowHeight: 44, column: 44, current: 300, past: 4 });
  assert.equal(cells.length, 35);
  const week = cells.filter((c) => c.back === 0);
  assert.deepEqual(week.map((c) => c.day.date).slice(0, 2), ['2026-12-21', '2026-12-22']);
  assert.ok(week.every((c) => c.w === 300 && c.fade === 1 && c.x === 4 * 44));
  assert.deepEqual(week.map((c) => c.state), ['past', 'past', 'today', 'ahead', 'ahead', 'ahead', 'ahead']);
  assert.ok(cells.filter((c) => c.back).every((c) => c.fade < 1));
  assert.equal(cells.find((c) => c.day.date === '2026-12-14').state, 'off');
  assert.ok(cells.every((c) => !/NaN|undefined/.test(c.d)));
});

test('a graph near the start of a board has no days from before it', () => {
  const cells = graph.graph(sample('2026-07-03'), '2026-07-03', { rowHeight: 44, column: 44, current: 300, past: 4 });
  assert.deepEqual(cells.map((c) => c.day.date), ['2026-07-01', '2026-07-02', '2026-07-03', '2026-07-04', '2026-07-05']);
});

test('levels: nothing is 0, and more work never lowers the level', () => {
  assert.equal(graph.levelOf({ count: 0, minutes: 0 }), 0);
  const levels = [1, 3, 6, 10, 20].map((count) => graph.levelOf({ count, minutes: 0 }));
  assert.equal(levels[0], 1);
  assert.equal(levels.at(-1), 4);
  assert.deepEqual(levels, levels.toSorted());
});

test('the board fits a phone and a wide screen', () => {
  for (const [w, h] of [[375, 812], [2560, 1080], [320, 4000]]) {
    const b = jigsaw.layout(w, h, 366);
    assert.ok(b.cols * b.rows >= 366);
    assert.ok(b.cols * b.rows - 366 < b.cols, 'no empty rows');
  }
});

// Runs before any test that stores data: the route remembers the last good answer.
test('with nothing set up the log still answers and claims nothing', async () => {
  const res = await buildlog();
  assert.equal(res.status, 200);
  const log = await res.json();
  assert.equal(log.days.length, 366);
  assert.deepEqual(log.source, { github: false, live: false });
  assert.equal(log.live, null);
  assert.equal(log.lastActive, null);
});

test('forged or unconfigured heartbeats get 401 and store nothing', async () => {
  useRedis();
  const good = { authorization: 'Bearer s3cret' };
  assert.equal((await heartbeat(post('{"tool":"editor"}', good))).status, 401);
  assert.equal((await heartbeat(post('{"tool":"editor"}', { authorization: 'Bearer ' }))).status, 401);
  process.env.HEARTBEAT_SECRET = 's3cret';
  assert.equal((await heartbeat(post('{"tool":"editor"}'))).status, 401);
  assert.equal((await heartbeat(post('{"tool":"editor"}', { authorization: 'Bearer nope' }))).status, 401);
  assert.equal(calls.length, 0);
  assert.equal((await heartbeat(post('{"tool":"vim"}', good))).status, 400);
  assert.equal((await heartbeat(post('not json', good))).status, 400);
  assert.equal(calls.length, 0);
});

test('a heartbeat at 00:30 Lagos counts once per minute for the Lagos day', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-12-22T23:30:00Z') });
  useRedis();
  process.env.HEARTBEAT_SECRET = 's3cret';
  const redis = fakeNetwork();
  const send = () => heartbeat(post('{"tool":"claude-code"}', { authorization: 'Bearer s3cret' }));
  assert.equal((await send()).status, 204);
  assert.equal((await send()).status, 204);
  assert.equal(Number(redis.get('buildlog:minutes')['2026-12-23']), 1);
  t.mock.timers.tick(60_000);
  await send();
  assert.equal(Number(redis.get('buildlog:minutes')['2026-12-23']), 2);
  assert.equal(redis.get('buildlog:minutes')['2026-12-22'], undefined);

  let log = await (await buildlog()).json();
  assert.equal(log.live.tool, 'claude-code');
  assert.equal(log.days.find((d) => d.date === log.today).minutes, 2);
  assert.equal(log.streak, 1);
  t.mock.timers.tick(10 * 60_000 + 1);
  log = await (await buildlog()).json();
  assert.equal(log.live, null);
  assert.equal(log.lastActive, '2026-12-22T23:31:00.000Z');
});

test('on the last day of a board GitHub is still asked for no more than a year', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2027-07-01T12:00:00Z') });
  process.env.GITHUB_TOKEN = 'g';
  fakeNetwork();
  await buildlog();
  const { variables } = calls[0].body;
  assert.equal(variables.to, '2027-06-30T23:59:59+01:00');
  assert.equal(variables.dayStart, '2027-07-01T00:00:00+01:00');
});

test('a store failure while saving a heartbeat is reported, not thrown', async () => {
  useRedis();
  process.env.HEARTBEAT_SECRET = 's3cret';
  fakeNetwork({ redisDown: true });
  assert.equal((await heartbeat(post('{"tool":"editor"}', { authorization: 'Bearer s3cret' }))).status, 503);
});

test('the webhook only trusts a valid signature', async () => {
  const body = '{"ref":"refs/heads/main"}';
  const sign = (secret) => `sha256=${createHmac('sha256', secret).update(body).digest('hex')}`;
  const headers = (sig) => ({ 'x-hub-signature-256': sig, 'x-github-event': 'push' });
  assert.equal((await webhook(post(body, headers(sign(''))))).status, 401);
  process.env.GITHUB_WEBHOOK_SECRET = 'hook';
  assert.equal((await webhook(post(body, headers(sign('other'))))).status, 401);
  assert.equal((await webhook(post(body))).status, 401);
  assert.equal(globalThis.__revalidated.length, 0);
  assert.equal((await webhook(post(body, headers(sign('hook'))))).status, 204);
  assert.deepEqual(globalThis.__revalidated, [['buildlog-github', { expire: 0 }]]);
});

test('GitHub counts show, are saved, and come back when GitHub fails', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-12-23T12:00:00Z') });
  useRedis();
  process.env.GITHUB_TOKEN = 'g';
  const range = (...list) => ({ contributionCalendar: { weeks: [{ contributionDays: list.map(([date, contributionCount]) => ({ date, contributionCount })) }] } });
  const github = { data: { viewer: { board: range(['2026-06-30', 40], ['2026-12-22', 7], ['2026-12-23', 0]), today: range(['2026-12-23', 0]) } } };
  const redis = fakeNetwork({ github });
  let log = await (await buildlog()).json();
  assert.equal(log.total, 7);
  assert.equal(log.streak, 1);
  assert.equal(log.lastActive, '2026-12-22');
  assert.equal(log.source.github, true);
  const { variables } = calls.find((c) => c.url.includes('github')).body;
  assert.equal(variables.from, '2026-07-01T00:00:00+01:00');
  assert.equal(variables.to, '2026-12-23T23:59:59+01:00');

  fakeNetwork({ redis }); // GitHub now answers 502
  log = await (await buildlog()).json();
  assert.equal(log.total, 7);
  assert.equal(log.source.github, false);

  fakeNetwork({ github: { errors: [{ message: 'bad' }] }, redisDown: true });
  const res = await buildlog();
  assert.equal(res.status, 200);
  assert.equal((await res.json()).live, null);
});

test('the reporter sends only the tool, and not more than once a minute', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'buildlog-'));
  const seen = [];
  const server = createServer((req, res) => {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      seen.push({ body, auth: req.headers.authorization });
      res.writeHead(204).end();
    });
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const options = {
    config: { url: `http://127.0.0.1:${server.address().port}`, secret: 'abc' },
    stateFile: join(dir, 'state.json'),
  };
  globalThis.fetch = realFetch;
  try {
    const t0 = Date.now();
    assert.equal(await beat('claude-code', { ...options, now: t0 }), true);
    assert.equal(await beat('claude-code', { ...options, now: t0 + 20_000 }), false);
    assert.equal(await beat('editor', { ...options, now: t0 + 100_000 }), false, 'an agent is already reporting');
    assert.equal(await beat('opencode', { ...options, now: t0 + 21_000 }), true, 'a different agent shows at once');
    assert.equal(await beat('editor', { ...options, now: t0 + 400_000 }), true);
    assert.deepEqual(seen.map((s) => s.body), ['{"tool":"claude-code"}', '{"tool":"opencode"}', '{"tool":"editor"}']);
    assert.equal(seen[0].auth, 'Bearer abc');
    assert.equal(await beat('vim', { ...options, now: t0 + 900_000 }), false);
    assert.equal(await beat('editor', { ...options, config: { url: 'http://example.com', secret: 'abc' }, now: t0 + 900_000 }), false, 'never sends the secret over plain http');
  } finally {
    server.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('the watcher ignores generated files', () => {
  assert.ok(isWork('Koji\\app\\index.tsx'));
  assert.ok(!isWork('Koji\\node_modules\\x\\index.js'));
  assert.ok(!isWork('Koji\\.next\\server\\app.js'));
  assert.ok(!isWork('Koji\\.env'));
  assert.ok(!isWork('Koji\\debug.log'));
  assert.ok(!isWork(null));
});
