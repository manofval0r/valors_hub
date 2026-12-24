import type { Metadata } from 'next';
import Link from 'next/link';
import { MARK_PATH } from '@/components/site/Mark';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <main id="main" className="page missing">
      <svg viewBox="0 0 56 56" aria-hidden="true">
        <path d={MARK_PATH} fill="none" stroke="var(--signal-text)" strokeWidth=".6" strokeDasharray="1.4 1.4" />
      </svg>
      <h1>This piece is missing</h1>
      <p className="lead">The link may be old, or the page has moved. Every project is on the work page.</p>
      <div className="btn-row">
        <Link className="btn" href="/work">See the work</Link>
        <Link className="btn btn-second" href="/">Go home</Link>
      </div>
    </main>
  );
}
