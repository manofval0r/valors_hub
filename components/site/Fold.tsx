'use client';

import { useId, useState, type ReactNode } from 'react';

/** Hidden behind a button on phones, simply there above it. Always in the page's HTML. */
export default function Fold({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="fold" data-open={open || undefined}>
      <button type="button" className="fold-button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>{label}</button>
      <div id={id} className={`fold-body ${className ?? ''}`}>{children}</div>
    </div>
  );
}
