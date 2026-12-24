'use client';

import Image from 'next/image';
import { useRef, useState, type KeyboardEvent } from 'react';
import type { Device, Screen, ScreenGroup } from '@/data/exhibits';
import DeviceFrame from './DeviceFrame';

const ORDER: ScreenGroup[] = ['Main flow', 'Onboarding', 'Settings', 'Empty and error'];

/** Every screen on one strip you can push along. Any of them opens full size. */
export default function ScreenGallery({ screens, device, address }: { screens: Screen[]; device: Device; address?: string }) {
  const sorted = ORDER.flatMap((g) => screens.filter((s) => s.group === g));
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const current = sorted[index];
  const step = (by: number) => setIndex((i) => (i + by + sorted.length) % sorted.length);
  const slide = (by: number) => strip.current?.scrollBy({ left: by * strip.current.clientWidth * 0.8, behavior: 'smooth' });
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight') step(1);
    if (event.key === 'ArrowLeft') step(-1);
  };

  return (
    <div className="reel">
      <div className="reel-strip" ref={strip} tabIndex={0} role="group" aria-label="All screens, scrolls sideways">
        {ORDER.filter((g) => sorted.some((s) => s.group === g)).map((g) => (
          <div key={g} className="reel-group" role="group" aria-label={g}>
            <p>{g}</p>
            <ul>
              {sorted.map((s, i) => s.group === g && (
                <li key={s.src}>
                  <button type="button" data-kind={s.device ?? device} aria-label={`Open ${s.label}`} style={{ '--ratio': s.width / s.height } as React.CSSProperties} onClick={() => { setIndex(i); dialog.current?.showModal(); }}>
                    <Image src={s.src} width={s.width} height={s.height} alt="" sizes={s.width > s.height ? '620px' : '220px'} draggable={false} />
                    <span>{s.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="arrows">
        <button type="button" aria-label="Slide back" onClick={() => slide(-1)}><Arrow back /></button>
        <button type="button" aria-label="Slide forward" onClick={() => slide(1)}><Arrow /></button>
      </div>

      <dialog
        ref={dialog}
        className="viewer"
        aria-label={`${current.label}, screen ${index + 1} of ${sorted.length}`}
        onKeyDown={onKeyDown}
        onClick={(e) => { if (e.target === e.currentTarget) dialog.current?.close(); }}
      >
        <div className="viewer-body">
          <div className="viewer-bar">
            <p><strong>{current.label}</strong> {index + 1} of {sorted.length}{current.mockup && <span className="tag">Mockup</span>}</p>
            <button type="button" onClick={() => dialog.current?.close()}>Close</button>
          </div>
          <div className="viewer-stage" tabIndex={0}>
            <DeviceFrame key={current.src} screen={current} device={device} address={address} sizes="(max-width: 800px) 900px, 1200px" />
          </div>
          <div className="viewer-foot">
            <button type="button" onClick={() => step(-1)}><Arrow back /> Previous</button>
            <p>{current.note}</p>
            <button type="button" onClick={() => step(1)}>Next <Arrow /></button>
          </div>
        </div>
      </dialog>
    </div>
  );
}

function Arrow({ back }: { back?: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d={back ? 'M20 12H4m7-7-7 7 7 7' : 'M4 12h16m-7-7 7 7-7 7'} />
    </svg>
  );
}
