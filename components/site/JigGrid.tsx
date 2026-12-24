import { gridTabs, piece } from '@/lib/pieces';

const W = 100;
const H = 52;

/** A few words cut as one small jigsaw, two pieces across. */
export default function JigGrid({ labels, ordered }: { labels: string[]; ordered?: boolean }) {
  const cols = 2;
  const rows = Math.ceil(labels.length / cols);
  const List = ordered ? 'ol' : 'ul';
  return (
    <div className="jig" style={{ '--rows': rows } as React.CSSProperties}>
      <svg viewBox={`-1 -1 ${W * cols + 2} ${H * rows + 2}`} aria-hidden="true">
        {labels.map((l, i) => {
          // An odd last piece stretches across the row it is alone in.
          const wide = i === labels.length - 1 && labels.length % 2 === 1;
          const tabs = { ...gridTabs(cols, rows, i), ...(wide ? { right: 0, top: 0 } : {}) };
          if (!wide && labels.length % 2 === 1 && Math.floor(i / cols) === rows - 2) tabs.bottom = 0;
          return <path key={l} d={piece((i % cols) * W, Math.floor(i / cols) * H, wide ? W * cols : W, H, tabs, 40)} style={{ '--i': i } as React.CSSProperties} />;
        })}
      </svg>
      <List>{labels.map((l) => <li key={l}>{l}</li>)}</List>
    </div>
  );
}
