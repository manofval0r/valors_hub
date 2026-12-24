'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Device, Screen } from '@/data/exhibits';

/** How far down the screen a step becomes the current one. On a phone the device covers the top half. */
const line = () => (window.innerWidth < 900 ? 0.7 : 0.5);

/** A device that stays put while the story scrolls past, showing the screen each part is about. */
export default function Walk({ screens, device, address }: { screens: Screen[]; device: Device; address?: string }) {
  const [at, setAt] = useState(0);
  const steps = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const watcher = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setAt(steps.current.indexOf(hit.target as HTMLLIElement));
      },
      { rootMargin: `-${line() * 100}% 0px -${99 - line() * 100}% 0px` },
    );
    steps.current.forEach((el) => el && watcher.observe(el));
    return () => watcher.disconnect();
  }, []);

  const [first] = screens;
  const show = (i: number) => {
    const box = steps.current[i].getBoundingClientRect();
    window.scrollBy({ top: box.top + box.height / 2 - window.innerHeight * line(), behavior: 'smooth' });
  };
  return (
    <div className="walk" data-kind={device}>
      <div className="walk-stage field">
        <div className={`device device-${device}`} style={{ '--ratio': first.width / first.height } as CSSProperties}>
          <div className="device-shell">
            {device !== 'phone' && <div className="device-bar" aria-hidden="true"><span>{address}</span></div>}
            <div className="walk-window">
              {screens.map((s, i) => (
                <Image
                  key={s.src}
                  src={s.src}
                  width={s.width}
                  height={s.height}
                  alt={`${s.label} screen${s.mockup ? ' (mockup)' : ''}`}
                  data-on={i === at || undefined}
                  data-past={i < at || undefined}
                  sizes={device === 'phone' ? '(max-width: 800px) 60vw, 380px' : '(max-width: 800px) 92vw, 820px'}
                  loading="eager"
                  draggable={false}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="walk-dots" role="group" aria-label="Jump to a screen">
          {screens.map((s, i) => <button key={s.src} type="button" aria-label={s.label} aria-pressed={i === at} onClick={() => show(i)} />)}
        </div>
      </div>
      <ol className="walk-steps">
        {screens.map((s, i) => (
          <li key={s.src} ref={(el) => { steps.current[i] = el; }} data-on={i === at || undefined}>
            <h3>{s.label}</h3>
            <p>{s.note}</p>
            {s.mockup && <span className="tag">Mockup</span>}
          </li>
        ))}
      </ol>
    </div>
  );
}
