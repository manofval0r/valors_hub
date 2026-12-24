'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useBuildLog } from '@/components/buildlog/useBuildLog';
import { statusText } from '@/lib/buildlog/words';
import { rowPieces } from '@/lib/pieces';
import CvButton from './CvButton';
import Mark from './Mark';
import WorldSwitch from './WorldSwitch';

const NAV = [
  { id: 'work', label: 'Work', href: '/#work', w: 82 },
  { id: 'build-log', label: 'Build log', href: '/#build-log', w: 108 },
  { id: 'story', label: 'Story', href: '/#story', w: 82 },
  { id: 'record', label: 'Record', href: '/#record', w: 92 },
  { id: 'contact', label: 'Contact', href: '/#contact', w: 98 },
];
const H = 42;
const PATHS = rowPieces(NAV.map((n) => n.w), H, 0.9);
const WIDTH = NAV.reduce((sum, n) => sum + n.w, 0);

/** The section being read: the last one whose top has passed a third of the screen. */
function useSection(path: string) {
  const [section, setSection] = useState<string | null>(null);
  useEffect(() => {
    if (path !== '/') return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const line = innerHeight / 3;
      const passed = NAV.filter(({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= line);
      setSection(passed.at(-1)?.id ?? null);
    };
    const onScroll = () => { frame ||= requestAnimationFrame(read); };
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
    };
  }, [path]);
  if (path === '/') return section;
  return path.startsWith('/work') || path === '/constellation' ? 'work' : null;
}

/** Open to work, and what the build log knows right now. */
function Status() {
  const { log, now } = useBuildLog();
  const known = log && (log.live || log.lastActive);
  return (
    <Link href="/#contact" className="status">
      <i data-live={log?.live ? true : undefined} aria-hidden="true" />
      <span>
        <b>Open to work</b>
        <small>{known ? statusText(log, now) : 'Remote or hybrid'}</small>
      </span>
    </Link>
  );
}

export default function Header() {
  const path = usePathname();
  const section = useSection(path);
  const sheet = useRef<HTMLDialogElement>(null);
  const close = () => sheet.current?.close();

  return (
    <header className="site-header">
      <Link href="/" className="brand" aria-label="David Idowu, home">
        <Mark />
        <span>David Idowu</span>
      </Link>

      <nav className="pieces" aria-label="Main" style={{ width: WIDTH }}>
        <svg viewBox={`0 0 ${WIDTH} ${H}`} width={WIDTH} height={H} aria-hidden="true">
          {NAV.map((n, i) => <path key={n.id} d={PATHS[i]} data-on={section === n.id || undefined} />)}
        </svg>
        {NAV.map((n) => (
          <Link key={n.id} href={n.href} style={{ width: n.w }} aria-current={section === n.id ? 'true' : undefined}>{n.label}</Link>
        ))}
      </nav>

      <div className="header-end">
        <Status />
        <WorldSwitch />
        <CvButton className="btn btn-small">CV</CvButton>
        <button type="button" className="menu-button" aria-haspopup="dialog" onClick={() => sheet.current?.showModal()}>Menu</button>
      </div>

      <dialog ref={sheet} className="menu" aria-label="Menu" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        <div className="menu-top">
          <Status />
          <button type="button" className="menu-button" onClick={close}>Close</button>
        </div>
        <nav aria-label="Menu">
          {NAV.map((n) => <Link key={n.id} href={n.href} onClick={close}>{n.label}</Link>)}
          <Link href="/work" onClick={close}>All projects</Link>
        </nav>
        <WorldSwitch labels />
      </dialog>
    </header>
  );
}
