'use client';

import { Children, useEffect, useRef, useState, type ReactNode } from 'react';
import { rowPieces } from '@/lib/pieces';

interface Props {
  className: string;
  /** What is in the row, for the buttons: "products". */
  label: string;
  children: ReactNode;
  as?: 'ul' | 'div';
  /** Leaves out "2 of 7" where the row has no clear first item. */
  loose?: boolean;
}

/**
 * On phones and upright tablets, a row you push sideways, with buttons and a count under it.
 * The stylesheet decides at which widths each list becomes a row. Where everything fits, the bar is hidden.
 */
export default function Swipe({ className, label, children, as: Tag = 'ul', loose }: Props) {
  const row = useRef<HTMLElement>(null);
  const [at, setAt] = useState(0);
  const [ends, setEnds] = useState({ start: true, end: false, fits: false });
  const count = Children.count(children);

  useEffect(() => {
    const el = row.current;
    let frame = 0;
    const read = () => {
      frame = 0;
      const max = el.scrollWidth - el.clientWidth;
      const items = [...el.children] as HTMLElement[];
      const first = items[0]?.offsetLeft ?? 0;
      const end = el.scrollLeft >= max - 4;
      const near = items.reduce((best, item, i) => (Math.abs(item.offsetLeft - first - el.scrollLeft) < Math.abs(items[best].offsetLeft - first - el.scrollLeft) ? i : best), 0);
      setAt(end && max > 4 ? items.length - 1 : near);
      setEnds({ start: el.scrollLeft <= 4, end, fits: max <= 4 });
    };
    const later = () => { frame ||= requestAnimationFrame(read); };
    const size = new ResizeObserver(later);
    size.observe(el);
    // Filtering a list changes its length without changing the row's own size.
    const changes = new MutationObserver(later);
    changes.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-out'] });
    el.addEventListener('scroll', later, { passive: true });
    return () => { cancelAnimationFrame(frame); size.disconnect(); changes.disconnect(); el.removeEventListener('scroll', later); };
  }, []);

  const go = (by: 1 | -1) => {
    const el = row.current;
    const items = [...el.children] as HTMLElement[];
    const step = loose ? el.clientWidth * 0.8 : items[1].offsetLeft - items[0].offsetLeft;
    el.scrollBy({ left: by * step, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };

  return (
    <div className="swipe" data-fits={ends.fits || undefined}>
      <Tag ref={row as never} className={`${className} swipe-row`} role={Tag === 'div' ? 'group' : undefined} aria-label={label}>{children}</Tag>
      <div className="swipe-bar">
        {loose ? <span>Swipe for more</span> : (
          <>
            <svg viewBox={`-1 -1 ${count * 20 + 2} 14`} style={{ width: count * 20 + 2 }} aria-hidden="true">
              {rowPieces(Array.from({ length: count }, () => 20), 12, 1).map((d, i) => <path key={i} d={d} data-on={i === at || undefined} />)}
            </svg>
            <span>{at + 1} of {count}</span>
          </>
        )}
        <button type="button" aria-label={`Previous ${label}`} aria-disabled={ends.start} onClick={() => go(-1)}><Arrow back /></button>
        <button type="button" aria-label={`Next ${label}`} aria-disabled={ends.end} onClick={() => go(1)}><Arrow /></button>
      </div>
    </div>
  );
}

const Arrow = ({ back }: { back?: boolean }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" aria-hidden="true">
    <path d={back ? 'M20 12H4m7-7-7 7 7 7' : 'M4 12h16m-7-7 7 7-7 7'} />
  </svg>
);
