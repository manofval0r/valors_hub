import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { contactInfo } from '@/data/personal';
import { flagships } from '@/data/exhibits';
import { unitPiece } from '@/lib/pieces';
import CvButton from './CvButton';
import LagosTime from './LagosTime';

const COLS = 8;
const outside = { target: '_blank', rel: 'noopener noreferrer' };

interface Slot {
  key: string;
  look?: CSSProperties;
  open?: boolean;
  body: ReactNode;
}

/** The whole site as one finished board: the products on top, the ways out below, and a slot still open. */
const SLOTS: Slot[] = [
  ...flagships.map((e) => ({
    key: e.slug,
    look: { '--piece': e.piece.bg, '--piece-text': e.piece.text, fontFamily: e.theme.displayFont } as CSSProperties,
    body: <Link href={`/work/${e.slug}`}><span>{e.title}</span></Link>,
  })),
  { key: 'yours', open: true, body: <Link href="/#contact"><span>Yours</span></Link> },
  { key: 'work', body: <Link href="/work"><span>All projects</span></Link> },
  { key: 'map', body: <Link href="/constellation"><span>Project map</span></Link> },
  { key: 'log', body: <Link href="/#build-log"><span>Build log</span></Link> },
  { key: 'github', body: <a href={contactInfo.socials.github} {...outside}><span>GitHub</span></a> },
  { key: 'linkedin', body: <a href={contactInfo.socials.linkedin} {...outside}><span>LinkedIn</span></a> },
  { key: 'email', body: <a href={`mailto:${contactInfo.email}`}><span>Email</span></a> },
  { key: 'cv', body: <CvButton><span>Read my CV</span></CvButton> },
  { key: 'top', body: <a href="#main"><span>Back to top</span></a> },
];

/** Knobs sit to the right and low, clear of the names. */
const KNOBS = { x: 0.74, y: 0.66 };
const WIDE = SLOTS.map((_, i) => unitPiece(COLS, 2, i, 180, 132, KNOBS));
const TALL = SLOTS.map((_, i) => unitPiece(4, 4, i, 97, 92, KNOBS));

export default function Footer() {
  return (
    <footer className="site-footer">
      <svg width="0" height="0" className="footer-cuts" aria-hidden="true">
        <defs>
          {SLOTS.map((s, i) => (
            <g key={s.key}>
              <clipPath id={`fw${i}`} clipPathUnits="objectBoundingBox"><path d={WIDE[i].d} /></clipPath>
              <clipPath id={`ft${i}`} clipPathUnits="objectBoundingBox"><path d={TALL[i].d} /></clipPath>
            </g>
          ))}
        </defs>
      </svg>
      <nav aria-label="Footer">
        <ul className="footer-board">
          {SLOTS.map((s, i) => (
            <li
              key={s.key}
              data-open={s.open || undefined}
              data-tone={s.look || s.open ? undefined : (i % 2) + 1}
              style={{
                ...s.look,
                '--i': i % COLS, '--row': Math.floor(i / COLS),
                '--wc': i % COLS, '--wr': Math.floor(i / COLS), '--wx': WIDE[i].padX, '--wy': WIDE[i].padY, '--wclip': `url(#fw${i})`,
                '--tc': i % 4, '--tr': Math.floor(i / 4), '--tx': TALL[i].padX, '--ty': TALL[i].padY, '--tclip': `url(#ft${i})`,
              } as CSSProperties}
            >
              {s.body}
              <svg className="footer-edge" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
                <path className="only-wide" d={WIDE[i].d} /><path className="only-tall" d={TALL[i].d} />
              </svg>
            </li>
          ))}
        </ul>
      </nav>
      <p className="footer-sign"><strong>David Idowu</strong><span><LagosTime /></span></p>
    </footer>
  );
}
