'use client';

import Link from 'next/link';
import { useState } from 'react';
import { archive, flagships } from '@/data/exhibits';
import { trackEvent } from '@/lib/analytics';

// Several names for one tool count as the same tool here.
const SAME: Record<string, string> = { 'React 19': 'React', Express: 'Node.js', 'Durable Objects': 'Cloudflare Workers', D1: 'Cloudflare Workers', 'Stripe Connect': 'Stripe', 'Row-level security': 'Postgres', Supabase: 'Postgres', SQL: 'Postgres', Expo: 'React Native' };
const tools = (stack: string[]) => [...new Set(stack.map((t) => SAME[t] ?? t))];

const NODES = [
  ...flagships.map((e) => ({ slug: e.slug, title: e.title, line: e.line, tools: tools(e.stack), color: e.piece.bg })),
  ...archive.map((a) => ({ slug: a.slug, title: a.title, line: a.line, tools: tools(a.stack), color: null })),
];
const ALL = [...new Set(NODES.flatMap((n) => n.tools))];
const TOOLS = ALL.filter((t) => NODES.filter((n) => n.tools.includes(t)).length > 2);
const R = 300;
const at = (i: number, r = R) => {
  const a = (i / NODES.length) * Math.PI * 2 - Math.PI / 2;
  return [Math.round(Math.cos(a) * r * 10) / 10, Math.round(Math.sin(a) * r * 10) / 10];
};
const LINES = NODES.flatMap((a, i) =>
  NODES.slice(i + 1).flatMap((b, k) => {
    const shared = a.tools.filter((t) => b.tools.includes(t));
    return shared.length ? [{ a: i, b: i + 1 + k, shared }] : [];
  }),
);

/** Every project on a ring, joined through the middle by the tools they share. Labels sit outside, so none can collide. */
export default function ProjectMap() {
  const [picked, setPicked] = useState(0);
  const [tool, setTool] = useState<string | null>(null);
  const node = NODES[picked];
  const near = new Set(LINES.filter((l) => l.a === picked || l.b === picked).flatMap((l) => [l.a, l.b]));
  const lit = (i: number) => (tool ? NODES[i].tools.includes(tool) : i === picked || near.has(i));

  const pick = (i: number) => {
    setTool(null);
    setPicked(i);
  };

  return (
    <div className="map">
      <svg viewBox="-530 -450 1060 900" role="group" aria-label="Projects joined by shared tools">
        {LINES.map(({ a, b, shared }) => {
          const on = tool ? shared.includes(tool) : a === picked || b === picked;
          return <path key={`${a}-${b}`} d={`M${at(a)}Q0 0 ${at(b)}`} data-on={on || undefined} strokeWidth={on ? 1.5 + shared.length : 1} />;
        })}
        {NODES.map((n, i) => {
          const [x, y] = at(i);
          const turn = (i / NODES.length) * 360 - 90;
          const flip = turn > 90;
          return (
            <g
              key={n.slug}
              role="button"
              tabIndex={0}
              aria-pressed={i === picked}
              aria-label={n.title}
              data-on={lit(i) || undefined}
              onClick={() => pick(i)}
              onPointerEnter={(e) => { if (e.pointerType === 'mouse') pick(i); }}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i); } }}
            >
              <circle className="hit" cx={x} cy={y} r="34" />
              <circle cx={x} cy={y} r={n.color ? 15 : 8} style={n.color ? { fill: n.color } : undefined} />
              <text transform={`rotate(${turn}) translate(${R + 28}) rotate(${flip ? 180 : 0})`} textAnchor={flip ? 'end' : 'start'} dy=".34em">{n.title}</text>
            </g>
          );
        })}
      </svg>
      <div className="map-side">
        <div aria-live="polite">
          <h2>{tool ?? node.title}</h2>
          {tool ? (
            <ul className="map-list">{NODES.filter((n) => n.tools.includes(tool)).map((n) => <li key={n.slug}><Link className="text-link" href={`/work/${n.slug}`}>{n.title}</Link></li>)}</ul>
          ) : (
            <>
              <p className="lead">{node.line}</p>
              <p>{node.tools.join(', ')}</p>
              <Link className="btn" href={`/work/${node.slug}`} onClick={() => trackEvent('constellation_node_clicked', { slug: node.slug })}>Open {node.title}</Link>
            </>
          )}
        </div>
        <div className="map-tools" role="group" aria-label="Highlight a tool">
          {TOOLS.map((t) => (
            <button key={t} type="button" aria-pressed={tool === t} onClick={() => { setTool(tool === t ? null : t); trackEvent('constellation_tech_filter_applied', { tech: t }); }}>{t}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
