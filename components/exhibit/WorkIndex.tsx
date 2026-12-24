'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import JigGrid from '@/components/site/JigGrid';
import Swipe from '@/components/site/Swipe';
import { archive, type ArchiveItem } from '@/data/exhibits';

const GROUPS: { id: string; label: string; kinds: ArchiveItem['kind'][] }[] = [
  { id: 'client', label: 'Client sites', kinds: ['client'] },
  { id: 'product', label: 'Products', kinds: ['product'] },
  { id: 'tools', label: 'Tools and studies', kinds: ['tooling', 'study'] },
];
const of = (id: string) => archive.filter((a) => GROUPS.find((g) => g.id === id).kinds.includes(a.kind));

/** Every smaller project as one block of names. Pointing at a name shows what it is. */
export default function WorkIndex() {
  const [group, setGroup] = useState<string | null>(null);
  const [slug, setSlug] = useState(archive[0].slug);
  const item = archive.find((a) => a.slug === slug);
  const shown = group ? of(group) : archive;

  const choose = (id: string) => {
    const next = group === id ? null : id;
    setGroup(next);
    if (next && !of(next).includes(item)) setSlug(of(next)[0].slug);
  };

  return (
    <div className="index-of">
      <div className="index-left">
        <div className="chips" role="group" aria-label="Show one kind of work">
          {GROUPS.map((g) => (
            <button key={g.id} type="button" aria-pressed={group === g.id} onClick={() => choose(g.id)}>{g.label} <b>{of(g.id).length}</b></button>
          ))}
        </div>
        <Swipe className="names" label="projects" loose>
          {archive.map((a) => (
            <li key={a.slug} data-out={!shown.includes(a) || undefined}>
              <Link
                href={`/work/${a.slug}`}
                data-on={a.slug === slug || undefined}
                onPointerEnter={(e) => { if (e.pointerType === 'mouse') setSlug(a.slug); }}
                onFocus={() => setSlug(a.slug)}
                onClick={(e) => {
                  // On a touch screen the first tap shows the preview and the second opens the page.
                  if (a.slug !== slug && matchMedia('(hover: none)').matches) { e.preventDefault(); setSlug(a.slug); }
                }}
              >
                {a.title}
              </Link>
            </li>
          ))}
        </Swipe>
      </div>

      <Link href={`/work/${item.slug}`} className="peek" key={item.slug} aria-label={`Open ${item.title}`}>
        <span className="peek-pic">
          {item.image ? (
            <Image {...item.image} alt="" sizes="(max-width: 900px) 92vw, 520px" />
          ) : (
            <JigGrid labels={item.flow?.steps ?? item.stack.slice(0, 5)} ordered={!!item.flow} />
          )}
        </span>
        <span className="peek-text">
          <strong>{item.title}</strong>
          <span>{item.line}</span>
          <small>{item.role}, {item.year}</small>
        </span>
      </Link>
    </div>
  );
}
