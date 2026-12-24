'use client';

import { useSyncExternalStore } from 'react';
import type { BuildLog } from '@/lib/buildlog/types';

// One poll for the whole page, shared by the background and the panel.

export interface Snapshot {
  log: BuildLog | null;
  now: number; // server clock at the time of this snapshot
  failed: boolean; // the last check failed
}

const POLL_MS = 15_000;
const LIVE_CLAIM_MS = 60_000; // without an answer for this long, stop saying "working now"

const EMPTY: Snapshot = { log: null, now: 0, failed: false };
let snapshot = EMPTY;
let receivedAt = 0; // performance.now() of the last good answer
let timer: ReturnType<typeof setTimeout> | undefined;
let request: AbortController | null = null;
const listeners = new Set<() => void>();

function publish(next: Snapshot) {
  snapshot = next;
  listeners.forEach((l) => l());
}

/** Keep the last data, but let time pass and drop a live claim we can no longer back. */
function age(failed: boolean) {
  const { log } = snapshot;
  if (!log) return publish({ ...snapshot, failed });
  const elapsed = performance.now() - receivedAt;
  publish({
    log: elapsed > LIVE_CLAIM_MS && log.live ? { ...log, live: null } : log,
    now: Date.parse(log.updatedAt) + elapsed,
    failed,
  });
}

async function poll() {
  clearTimeout(timer);
  if (document.hidden || request) return;
  const current = new AbortController();
  request = current;
  const giveUp = setTimeout(() => current.abort(), 12_000);
  try {
    const res = await fetch('/api/buildlog', { signal: current.signal });
    if (!res.ok) throw new Error(String(res.status));
    const log = (await res.json()) as BuildLog;
    receivedAt = performance.now();
    publish({ log, now: Date.parse(log.updatedAt), failed: false });
  } catch {
    if (request === current) age(true);
  } finally {
    clearTimeout(giveUp);
    if (request === current) {
      request = null;
      if (listeners.size && !document.hidden) timer = setTimeout(poll, POLL_MS);
    }
  }
}

function pause() {
  clearTimeout(timer);
  const current = request;
  request = null;
  current?.abort();
}

function onVisibility() {
  if (document.hidden) return pause();
  age(snapshot.failed);
  void poll();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    document.addEventListener('visibilitychange', onVisibility);
    void poll();
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size) return;
    document.removeEventListener('visibilitychange', onVisibility);
    pause();
  };
}

export function useBuildLog(): Snapshot {
  return useSyncExternalStore(subscribe, () => snapshot, () => EMPTY);
}
