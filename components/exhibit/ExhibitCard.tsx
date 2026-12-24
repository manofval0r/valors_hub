/// <reference types="react/canary" />
import Link from 'next/link';
import { ViewTransition } from 'react';
import type { Exhibit } from '@/data/exhibits';
import Scene from './Scene';
import { themeStyle } from './theme';

/** One flagship. The same view-transition name sits on the top of its page, so the card grows into it. */
export default function ExhibitCard({ exhibit, heading: Heading = 'h3' }: { exhibit: Exhibit; heading?: 'h2' | 'h3' }) {
  return (
    <ViewTransition name={`exhibit-${exhibit.slug}`} share="exhibit" default="none">
      <Link href={`/work/${exhibit.slug}`} className="card field" data-slug={exhibit.slug} style={themeStyle(exhibit.theme)}>
        <div className="card-copy">
          <Heading className="card-title">{exhibit.title}</Heading>
          <p className="card-line">{exhibit.line}</p>
          <p className="card-meta">{exhibit.status}.</p>
        </div>
        <Scene exhibit={exhibit} />
      </Link>
    </ViewTransition>
  );
}
