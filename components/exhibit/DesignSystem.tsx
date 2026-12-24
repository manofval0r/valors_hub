import type { Exhibit } from '@/data/exhibits';

/** Its palette as one bar and its type at full size. */
export default function DesignSystem({ exhibit }: { exhibit: Exhibit }) {
  const { tokens, type, systemNote, slug, theme } = exhibit;
  // Koji sets its numbers in a second face, so its body sample uses that one.
  const bodyFont = slug === 'koji' ? 'var(--f-jetbrains), monospace' : theme.bodyFont;
  return (
    <div className="kit">
      <div className="kit-type">
        <h2>Design system</h2>
        <p className="specimen-big">{type.displaySample}</p>
        <p className="screen-note">{type.display}</p>
        <p className="specimen-body" style={{ fontFamily: bodyFont }}>{type.bodySample}</p>
        <p className="screen-note">{type.body}</p>
      </div>
      <div className="kit-colour">
        <ul className="swatches">
          {tokens.map((t) => (
            <li key={t.name}>
              <i style={{ background: t.value }} aria-hidden="true" />
              <strong>{t.name}</strong>
              <span>{t.use}</span>
              <code>{t.value}</code>
            </li>
          ))}
        </ul>
        <p>{systemNote}</p>
      </div>
    </div>
  );
}
