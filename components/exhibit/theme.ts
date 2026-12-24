import type { CSSProperties } from 'react';
import type { Theme } from '@/data/exhibits';

/** A product's look as CSS variables. The --ink and --ground names are the frame's own, so shared parts recolour too. */
export function themeStyle(t: Theme): CSSProperties {
  return {
    '--bg': t.bg,
    '--surface': t.surface,
    '--text': t.text,
    '--muted': t.muted,
    '--accent': t.accent,
    '--on-accent': t.onAccent,
    '--line': t.line,
    '--radius': t.radius,
    '--display': t.displayFont,
    '--body': t.bodyFont,
    '--field': t.field.bg,
    '--field-text': t.field.text,
    '--field-muted': t.field.muted,
    '--ink-strong': t.text,
    '--ink-body': t.text,
    '--ink-soft': t.muted,
    '--ground': t.bg,
  } as CSSProperties;
}
