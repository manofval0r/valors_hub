// Watches project folders and reports "editor" when a source file is saved. This covers
// Antigravity, VS Code and anything else without a hook of its own. File names stay on this PC.
//
//   node watch.mjs "C:\CD STF"
import { watch } from 'node:fs';
import { stat } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { beat } from './beat.mjs';

const SOURCE = /\.(tsx?|jsx?|mjs|cjs|css|scss|html|mdx?|py|ipynb|dart|kts?|java|swift|go|rs|cs|php|rb|sql|vue|svelte|astro|tex)$/i;
const GENERATED = /(^|[\\/])(\.[^\\/]+|node_modules|dist|build|out|coverage|vendor|venv|__pycache__|target|Pods)[\\/]/i;

export const isWork = (file) => Boolean(file) && SOURCE.test(file) && !GENERATED.test(file);

function watchFolder(root) {
  let busy = false;
  const watcher = watch(root, { recursive: true }, async (_event, file) => {
    if (busy || !isWork(file)) return;
    busy = true;
    try {
      // Deletes and moves aren't edits: only count a file written just now.
      const { mtimeMs } = await stat(join(root, file));
      if (Date.now() - mtimeMs < 10_000) await beat('editor');
    } catch {
      // The file is already gone.
    } finally {
      busy = false;
    }
  });
  watcher.on('error', (error) => {
    console.error(`Stopped watching ${root}: ${error.message}. Trying again in a minute.`);
    watcher.close();
    setTimeout(start, 60_000, root);
  });
  console.log(`Watching ${root}`);
}

function start(root) {
  try {
    watchFolder(root);
  } catch (error) {
    console.error(`Can't watch ${root}: ${error.message}. Trying again in a minute.`);
    setTimeout(start, 60_000, root);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const roots = process.argv.slice(2);
  if (!roots.length) console.error('Give at least one folder to watch.');
  roots.forEach(start);
}
