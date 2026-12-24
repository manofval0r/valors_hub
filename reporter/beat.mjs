// Tells the portfolio "I'm working, in this tool". That is all it ever sends: the tool's name.
// The server adds the time. No file names, prompts or project names leave this PC.
//
//   node beat.mjs claude-code          quiet; safe in hooks, always exits 0
//   node beat.mjs claude-code --test   sends now and says what happened
import { readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const TOOLS = ['claude-code', 'opencode', 'editor'];
const EVERY_MS = 45_000;
const AGENT_OWNS_MS = 3 * 60_000; // file changes this soon after an agent beat are the agent's

export const CONFIG_FILE = join(homedir(), '.buildlog.json');
const STATE_FILE = join(homedir(), '.buildlog-state.json');

const readJson = (file) => {
  try {
    return JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  } catch {
    return null;
  }
};

/** Never throws. True when the site accepted a heartbeat. */
export async function beat(tool, options = {}) {
  const { now = Date.now(), stateFile = STATE_FILE, force = false, log = () => {} } = options;
  const config = options.config ?? readJson(CONFIG_FILE);
  try {
    if (!TOOLS.includes(tool)) return log(`Unknown tool: ${tool}`), false;
    if (!config?.url || !config?.secret) return log(`Missing url or secret in ${CONFIG_FILE}`), false;
    const url = new URL('/api/heartbeat', config.url);
    if (url.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(url.hostname))
      return log('The url must start with https'), false;

    const last = readJson(stateFile);
    const since = last ? now - last.at : Infinity;
    if (!force && since >= 0) {
      if (last?.tool === tool && since < EVERY_MS) return false;
      if (tool === 'editor' && last?.tool !== 'editor' && since < AGENT_OWNS_MS) return false;
    }
    writeFileSync(stateFile, JSON.stringify({ tool, at: now }));

    const res = await fetch(url, {
      method: 'POST',
      headers: { authorization: `Bearer ${config.secret}`, 'content-type': 'application/json' },
      body: JSON.stringify({ tool }),
      redirect: 'error',
      signal: AbortSignal.timeout(4000),
    });
    log(res.ok ? 'Sent. The site has it.' : `The site answered ${res.status}`);
    return res.ok;
  } catch (error) {
    log(`Not sent: ${error.message}`);
    return false;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const test = process.argv.includes('--test');
  await beat(process.argv[2], test ? { force: true, log: console.log } : {});
}
