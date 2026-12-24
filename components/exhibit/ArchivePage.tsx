import Image from 'next/image';
import Link from 'next/link';
import type { ArchiveItem } from '@/data/exhibits';
import { rowPieces } from '@/lib/pieces';

/** A smaller page in the frame's own colours. */
export default function ArchivePage({ item }: { item: ArchiveItem }) {
  return (
    <main id="main" className="page archive-page">
      <header className="archive-head">
        <h1>{item.title}</h1>
        <p className="lead">{item.line}</p>
      </header>
      {item.image && (
        <Image className="archive-shot" {...item.image} priority sizes="(max-width: 1400px) 94vw, 1300px" />
      )}
      {item.flow && (
        <figure className="flow">
          <ol>{item.flow.steps.map((s) => <li key={s}>{s}</li>)}</ol>
          <div className="flow-wide" aria-hidden="true">
            <svg viewBox={`0 0 ${item.flow.steps.length * 300} 150`}>
              {rowPieces(item.flow.steps.map(() => 300), 150).map((d) => <path key={d} d={d} />)}
            </svg>
            <ol>{item.flow.steps.map((s) => <li key={s}>{s}</li>)}</ol>
          </div>
          <figcaption>{item.flow.caption}</figcaption>
        </figure>
      )}
      <div className="archive-body">
        <div>
          {item.about.map((p) => <p key={p}>{p}</p>)}
          {item.note && <p className="note">{item.note}</p>}
          {item.links.length > 0 && (
            <div className="btn-row">
              {item.links.map((l, i) => (
                <a key={l.href} className={i ? 'btn btn-second' : 'btn'} href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a>
              ))}
            </div>
          )}
        </div>
        <dl className="facts">
          <div><dt>My role</dt><dd>{item.role}</dd></div>
          <div><dt>Year</dt><dd>{item.year}</dd></div>
          <div><dt>Built with</dt><dd>{item.stack.join(', ')}</dd></div>
        </dl>
      </div>
      <p><Link className="text-link" href="/work">All work</Link></p>
    </main>
  );
}
