'use client';

import { LayoutGroup, MotionConfig, motion } from 'framer-motion';
import { useRef, useState, type FormEvent } from 'react';
import { contactInfo } from '@/data/personal';
import { trackEvent } from '@/lib/analytics';
import { piece } from '@/lib/pieces';

const KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;

/** What a visitor might want. `start` opens their message for them. */
const NEEDS = [
  { id: 'role', label: 'a role', start: 'We’re hiring for ' },
  { id: 'app', label: 'a mobile app', start: 'The app should ' },
  { id: 'site', label: 'a website', start: 'The website is for ' },
  { id: 'product', label: 'a whole product', start: 'The product helps ' },
  { id: 'agent', label: 'an agent', start: 'The agent would take over ' },
  { id: 'other', label: 'something else', start: '' },
];
type Need = (typeof NEEDS)[number];

const W = 156;
const H = 48;
const SHAPE = piece(1, 23, W, H, { top: 1, right: 1, bottom: 0, left: -1 }, 74, { x: 0.78, y: 0.5 });
const VIEW = `0 0 ${W + 24} ${H + 24}`;
const SPRING = { type: 'spring', stiffness: 380, damping: 27 } as const;

/** One loose piece. The same element travels between the tray and the letter. */
function Piece({ need, placed, onPick, slot }: { need: Need; placed?: boolean; onPick: () => void; slot: React.RefObject<HTMLSpanElement> }) {
  const dragged = useRef(false);
  return (
    <motion.button
      type="button"
      layoutId={`need-${need.id}`}
      className="need"
      aria-pressed={!!placed}
      transition={SPRING}
      drag={!placed}
      dragSnapToOrigin
      dragElastic={1}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.96 }}
      whileDrag={{ scale: 1.08, zIndex: 5 }}
      onPointerDown={() => { dragged.current = false; }}
      onDragStart={() => { dragged.current = true; }}
      onDragEnd={(e) => {
        const r = slot.current.getBoundingClientRect();
        const { clientX: x, clientY: y } = e as PointerEvent;
        // Close is good enough: the slot pulls a piece in from 60 pixels away.
        if (x > r.left - 60 && x < r.right + 60 && y > r.top - 60 && y < r.bottom + 60) onPick();
      }}
      onClick={() => { if (!dragged.current) onPick(); }}
    >
      <svg viewBox={VIEW} aria-hidden="true"><path d={SHAPE} /></svg>
      <span>{need.label}</span>
    </motion.button>
  );
}

function CopyEmail() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contactInfo.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      location.href = `mailto:${contactInfo.email}`;
    }
  };
  return (
    <button type="button" className="copy" onClick={copy}>
      <span>{contactInfo.email}</span>
      <b aria-live="polite">{copied ? 'Copied' : 'Copy'}</b>
    </button>
  );
}

/** A letter with a hole in it. The visitor drops in what they need, fills the blanks and sends it. */
export default function Contact() {
  const [need, setNeed] = useState<Need | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const slot = useRef<HTMLSpanElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);

  const pick = (next: Need | null) => {
    // Only an untouched opening is replaced. Anything the visitor wrote stays.
    if (!message.trim() || NEEDS.some((n) => n.start && n.start.trim() === message.trim())) setMessage(next?.start ?? '');
    setNeed(next);
  };

  const body = [need && `Looking for: ${need.label}`, message.trim()].filter(Boolean).join('\n\n');

  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!KEY) {
      location.href = `mailto:${contactInfo.email}?subject=${encodeURIComponent(`Message from ${name}`)}&body=${encodeURIComponent(body)}`;
      return;
    }
    setStatus('sending');
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ access_key: KEY, name, email, message: body, subject: `Portfolio message from ${name}` }),
      });
      setStatus(response.ok ? 'sent' : 'failed');
      if (response.ok) trackEvent('contact_form_submitted');
    } catch {
      setStatus('failed');
    }
  };

  const grow = (value: string, least: number) => ({ width: `${Math.max(least, value.length + 1.5)}ch` });

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup>
        <div className="close" data-solid data-sent={status === 'sent' || undefined}>
          <div className="close-head">
            <h2>One slot is open. What goes in it?</h2>
            <div className="tray" role="group" aria-label="What do you need?">
              {NEEDS.map((n) => (
                <span key={n.id} className="tray-spot">
                  {need?.id !== n.id && <Piece need={n} slot={slot} onPick={() => pick(n)} />}
                </span>
              ))}
            </div>
          </div>

          {status === 'sent' ? (
            <div className="letter letter-sent" role="status">
              <p>It fits. Thanks, {name.trim()}.</p>
              <p className="letter-note">Your message has been sent. I’ll reply to {email}.</p>
              <button type="button" className="btn" onClick={() => { setStatus('idle'); setNeed(null); setMessage(''); }}>Write another</button>
            </div>
          ) : (
            <form className="letter" onSubmit={send}>
              <p>
                Hi David, I’m{' '}
                <input name="name" aria-label="Your name" placeholder="your name" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} style={grow(name, 9)} />
                {' '}and I have{' '}
                <span className="hole" ref={slot} data-full={need ? true : undefined}>
                  <svg viewBox={VIEW} aria-hidden="true"><path d={SHAPE} /></svg>
                  {need && <Piece need={need} placed slot={slot} onPick={() => pick(null)} />}
                </span>
                {' '}in mind.
              </p>
              <textarea ref={box} name="message" aria-label="Your message" placeholder="Tell me about it." rows={2} required value={message} onChange={(e) => setMessage(e.target.value)} />
              <p>
                Write back to{' '}
                <input name="email" type="email" aria-label="Your email" placeholder="you@email.com" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} style={grow(email, 14)} />.
              </p>
              <div className="letter-foot">
                <button type="submit" className="btn" disabled={status === 'sending'}>{status === 'sending' ? 'Sending' : KEY ? 'Send it' : 'Open in my email app'}</button>
                {status === 'failed' && <p role="alert">That didn’t send. What you wrote is still here, or email me directly.</p>}
              </div>
            </form>
          )}

          <div className="close-foot">
            <CopyEmail />
            <a href={contactInfo.socials.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href={contactInfo.socials.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          </div>
        </div>
      </LayoutGroup>
    </MotionConfig>
  );
}
