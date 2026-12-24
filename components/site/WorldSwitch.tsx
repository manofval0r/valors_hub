'use client';

import { useSyncExternalStore } from 'react';
import { WORLDS, type World } from '@/lib/worlds';

const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => { listeners.delete(l); };
};

function choose(world: World, ground: string) {
  document.documentElement.dataset.world = world;
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute('content', ground);
  try { localStorage.setItem('world', world); } catch { /* private mode: lasts for this visit */ }
  listeners.forEach((l) => l());
}

export default function WorldSwitch({ labels }: { labels?: boolean }) {
  const world = useSyncExternalStore(subscribe, () => document.documentElement.dataset.world, () => 'ink');
  return (
    <div className="worlds" role="group" aria-label="Colour theme">
      {WORLDS.map((w) => (
        <button key={w.id} type="button" title={w.label} aria-label={w.label} aria-pressed={world === w.id} data-to={w.id} onClick={() => choose(w.id, w.ground)}>
          <i aria-hidden="true" />{labels && <span>{w.label}</span>}
        </button>
      ))}
    </div>
  );
}
