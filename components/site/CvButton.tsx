'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { createPortal } from 'react-dom';

// The PDF reader is heavy, so it loads the first time someone asks for it.
const ResumeSheet = dynamic(() => import('@/components/ui/ResumeSheet'), { ssr: false });

interface Props {
  className?: string;
  children: React.ReactNode;
  /** Opens straight on this CV instead of the list. */
  resume?: string;
}

export default function CvButton({ className, children, resume }: Props) {
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  return (
    <>
      <button type="button" className={className} aria-haspopup="dialog" onClick={() => { setUsed(true); setOpen(true); }}>
        {children}
      </button>
      {used && createPortal(<ResumeSheet isOpen={open} initial={resume} onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}
