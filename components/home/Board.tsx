'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, type CSSProperties } from 'react';
import { flagships, screenOf } from '@/data/exhibits';
import { nowItems, proof } from '@/data/personal';
import { unitPiece } from '@/lib/pieces';
import { spring, step, type Spring } from '@/lib/spring';

const now = (slug: string) => nowItems.find((n) => n.href === `/work/${slug}`)?.label;
const figure = (slug: string) => proof.find((p) => p.href === `/work/${slug}`);

/** Left to right, top to bottom: the product, the screen its piece shows, and where it stands today. The slot after the last one is the visitor's. */
const ORDER: { slug: string; screen: string; fact: string; now?: boolean }[] = [
  { slug: 'jadaraya', screen: 'path', fact: `${now('jadaraya')} now`, now: true },
  { slug: 'coit', screen: 'wallet', fact: `${now('coit')} now`, now: true },
  { slug: 'waywarrd', screen: 'play', fact: 'Play it in the browser' },
  { slug: 'supplai', screen: 'home', fact: 'Working prototype' },
  { slug: 'ontrack', screen: 'home', fact: 'Live on the web' },
  { slug: 'annie', screen: 'phone-guard', fact: `${figure('annie').figure} ${figure('annie').title}` },
  { slug: 'koji', screen: 'brief', fact: 'In preview builds' },
];
const WIDE = { cols: 4, rows: 2, w: 330, h: 258 };
const TALL = { cols: 2, rows: 4, w: 175, h: 104 };
const COUNT = ORDER.length + 1;
/** Knobs sit left of the phones and below the labels, so nothing cuts through either. */
const KNOBS = { x: 0.2, y: 0.7 };

const cut = (g: typeof WIDE) => Array.from({ length: COUNT }, (_, i) => unitPiece(g.cols, g.rows, i, g.w, g.h, KNOBS));
const wide = cut(WIDE);
const tall = cut(TALL);

/** Where each piece flies in from, in pixels and degrees. */
const FROM = [[-150, -60, -11], [-40, -190, 7], [70, -170, -8], [190, -70, 12], [-170, 90, 9], [-30, 170, -7], [60, 190, 10], [160, 80, -6]];

const place = (i: number) =>
  ({
    '--i': i, '--fx': `${FROM[i][0]}px`, '--fy': `${FROM[i][1]}px`, '--fr': `${FROM[i][2]}deg`,
    '--wc': i % WIDE.cols, '--wr': Math.floor(i / WIDE.cols), '--wx': wide[i].padX, '--wy': wide[i].padY, '--wclip': `url(#w${i})`,
    '--tc': i % TALL.cols, '--tr': Math.floor(i / TALL.cols), '--tx': tall[i].padX, '--ty': tall[i].padY, '--tclip': `url(#t${i})`,
  }) as CSSProperties;

function Edge({ i }: { i: number }) {
  return (
    <>
      <svg className="edge edge-wide" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true"><path d={wide[i].d} /></svg>
      <svg className="edge edge-tall" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true"><path d={tall[i].d} /></svg>
    </>
  );
}

interface Body {
  el: HTMLElement;
  x: Spring;
  y: Spring;
  turn: Spring;
  lift: Spring;
}

/**
 * Pieces with weight. The nearest one rises to a mouse, its neighbours make room, and any piece can
 * be pulled out of the board and let go. Nothing runs while the board is at rest.
 */
function useWeight(ref: React.RefObject<HTMLUListElement>) {
  useEffect(() => {
    const board = ref.current;
    if (!matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
    const bodies: Body[] = [...board.children].map((el) => ({ el: el as HTMLElement, x: spring(), y: spring(), turn: spring(), lift: spring() }));
    let frame = 0;
    let last = 0;
    let held: { body: Body; id: number; x: number; y: number; moved: boolean } | null = null;
    let swallowClick = false;

    const run = (time: number) => {
      const dt = Math.min(0.032, (time - last) / 1000 || 0.016);
      last = time;
      let resting = true;
      for (const b of bodies) {
        const grip = held?.moved && held.body === b;
        // Two half steps keep a stiff spring steady when frames are late.
        for (let n = 0; n < 2; n++) {
          const done = [
            step(b.x, dt / 2, grip ? 900 : 210, grip ? 46 : 17),
            step(b.y, dt / 2, grip ? 900 : 210, grip ? 46 : 17),
            step(b.turn, dt / 2, 170, 13),
            step(b.lift, dt / 2, 240, 22),
          ];
          resting &&= done.every(Boolean);
        }
        b.el.style.transform = `translate3d(${b.x.x.toFixed(2)}px,${b.y.x.toFixed(2)}px,0) rotate(${b.turn.x.toFixed(3)}deg) scale(${(1 + b.lift.x * 0.045).toFixed(4)})`;
        b.el.style.setProperty('--lift', b.lift.x.toFixed(3));
      }
      frame = resting && !held ? 0 : requestAnimationFrame(run);
    };
    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(run);
    };

    const box = () => board.getBoundingClientRect();
    const centre = (i: number, r: DOMRect) => {
      const cols = r.width > 700 ? 4 : 2;
      return [r.left + ((i % cols) + 0.5) * (r.width / cols), r.top + (Math.floor(i / cols) + 0.5) * (r.height / (COUNT / cols))];
    };

    const move = (e: PointerEvent) => {
      const r = box();
      if (held) {
        const dx = e.clientX - held.x;
        const dy = e.clientY - held.y;
        if (!held.moved && Math.hypot(dx, dy) > 7) {
          held.moved = true;
          board.setPointerCapture(held.id);
          held.body.el.dataset.held = '';
        }
        if (held.moved) {
          const { body } = held;
          body.turn.to = Math.max(-14, Math.min(14, (dx - body.x.x) * 0.12 + dx * 0.02));
          body.x.to = dx;
          body.y.to = dy;
          body.lift.to = 1.4;
          bodies.forEach((b, i) => {
            if (b === body) return;
            const [cx, cy] = centre(i, r);
            const [ax, ay] = [cx - e.clientX, cy - e.clientY];
            const near = Math.max(0, 1 - Math.hypot(ax, ay) / 420);
            const far = Math.hypot(ax, ay) || 1;
            b.x.to = (ax / far) * near * 26;
            b.y.to = (ay / far) * near * 26;
            b.turn.to = (ax / far) * near * 3;
            b.lift.to = 0;
          });
          return wake();
        }
      }
      bodies.forEach((b, i) => {
        const [cx, cy] = centre(i, r);
        const [ax, ay] = [e.clientX - cx, e.clientY - cy];
        const inside = Math.abs(ax) < r.width / (r.width > 700 ? 8 : 4) && Math.abs(ay) < r.height / (r.width > 700 ? 4 : 8);
        const near = Math.max(0, 1 - Math.hypot(ax, ay) / 460);
        b.lift.to = inside ? 1 : 0;
        // The one under the mouse leans towards it. The rest give way a little.
        b.x.to = inside ? ax * 0.05 : -(ax / 460) * near * 16;
        b.y.to = inside ? ay * 0.05 - 5 : -(ay / 460) * near * 16;
        b.turn.to = inside ? ax * 0.007 : 0;
        b.el.toggleAttribute('data-up', inside);
      });
      wake();
    };
    const rest = () => {
      for (const b of bodies) {
        b.x.to = b.y.to = b.turn.to = b.lift.to = 0;
        b.el.removeAttribute('data-up');
      }
      wake();
    };
    const down = (e: PointerEvent) => {
      const body = bodies.find((b) => b.el.contains(e.target as Node));
      if (e.button === 0 && body) held = { body, id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
    };
    const up = () => {
      if (!held) return;
      swallowClick = held.moved;
      delete held.body.el.dataset.held;
      const { moved } = held;
      held = null;
      if (moved) rest();
      setTimeout(() => { swallowClick = false; });
    };
    const click = (e: MouseEvent) => { if (swallowClick) { e.preventDefault(); e.stopPropagation(); } };
    const noGhost = (e: Event) => e.preventDefault();

    board.addEventListener('pointermove', move);
    board.addEventListener('pointerleave', rest);
    board.addEventListener('pointerdown', down);
    board.addEventListener('pointerup', up);
    board.addEventListener('pointercancel', up);
    board.addEventListener('click', click, true);
    board.addEventListener('dragstart', noGhost);
    return () => {
      cancelAnimationFrame(frame);
      board.removeEventListener('pointermove', move);
      board.removeEventListener('pointerleave', rest);
      board.removeEventListener('pointerdown', down);
      board.removeEventListener('pointerup', up);
      board.removeEventListener('pointercancel', up);
      board.removeEventListener('click', click, true);
      board.removeEventListener('dragstart', noGhost);
    };
  }, [ref]);
}

export default function Board() {
  const ref = useRef<HTMLUListElement>(null);
  useWeight(ref);
  return (
    <>
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          {wide.map((p, i) => <clipPath key={i} id={`w${i}`} clipPathUnits="objectBoundingBox"><path d={p.d} /></clipPath>)}
          {tall.map((p, i) => <clipPath key={i} id={`t${i}`} clipPathUnits="objectBoundingBox"><path d={p.d} /></clipPath>)}
        </defs>
      </svg>
      <ul className="board" aria-label="Products" ref={ref}>
        {ORDER.map(({ slug, screen: name, fact, now: live }, i) => {
          const e = flagships.find((x) => x.slug === slug);
          const screen = screenOf(e, name);
          return (
            <li key={slug} style={place(i)}>
              <div className="fly">
                <Link
                  href={`/work/${slug}`}
                  data-slug={slug}
                  draggable={false}
                  style={{ '--piece': e.piece.bg, '--piece-text': e.piece.text, '--display': e.theme.displayFont } as CSSProperties}
                >
                  <span className="cell">
                    <strong>{e.title}</strong>
                    <span className="cell-kind">{e.kind}</span>
                    <span className="cell-fact" data-now={live || undefined}>{fact}</span>
                    <Image src={screen.src} width={screen.width} height={screen.height} alt="" sizes="(max-width: 800px) 30vw, 190px" priority draggable={false} />
                  </span>
                  <Edge i={i} />
                </Link>
              </div>
            </li>
          );
        })}
        <li className="slot" style={place(COUNT - 1)}>
          <div className="fly">
            <Link href="/#contact" draggable={false}>
              <span className="cell"><strong>Yours</strong><span className="cell-kind">One slot is open</span></span>
              <Edge i={COUNT - 1} />
            </Link>
          </div>
        </li>
      </ul>
    </>
  );
}
