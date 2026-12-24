/// <reference types="react/canary" />
import Link from 'next/link';
import { ViewTransition, type ReactNode } from 'react';
import { cases } from '@/data/personal';
import { archive, flagships, type Exhibit, type SectionId } from '@/data/exhibits';
import DesignSystem from './DesignSystem';
import Evolution from './Evolution';
import { parts } from './parts';
import Problems from './Problems';
import Scene from './Scene';
import ScreenGallery from './ScreenGallery';
import SystemRun from './SystemRun';
import { themeStyle } from './theme';
import Walk from './Walk';

const Head = ({ title, note }: { title: string; note?: string }) => (
  <div className="section-head"><h2>{title}</h2>{note && <p>{note}</p>}</div>
);

export default function ExhibitPage({ exhibit }: { exhibit: Exhibit }) {
  const { slug, title, theme, agents, evolution, mockupReason, screensNote, system, part } = exhibit;
  const next = flagships[(flagships.indexOf(exhibit) + 1) % flagships.length];
  const Part = parts[slug];
  // The story follows the main flow in the product's own device. Everything else is on the strip.
  const story = exhibit.screens.filter((s) => s.group === 'Main flow' && !s.device).slice(0, 4);

  const sections: Record<SectionId, ReactNode> = {
    part: (
      <section key="part" className="sec-part" id="try">
        <Head title={part.title} note={part.intro} />
        <Part />
      </section>
    ),
    screens: (
      <section key="screens" className="sec-screens">
        <Head title={`All ${exhibit.screens.length} screens`} note={mockupReason ?? screensNote} />
        <ScreenGallery screens={exhibit.screens} device={theme.device} address={exhibit.address} />
      </section>
    ),
    system: (
      <section key="system" className="sec-system">
        <Head title={system.title} />
        <SystemRun slug={slug} items={system.steps} />
      </section>
    ),
    problems: (
      <section key="problems" className="sec-problems">
        <Head title="What went wrong, and what fixed it" note="Each one starts broken. Try it, then switch the fix on. Names and numbers in the scenes are examples." />
        <Problems slug={slug} problems={exhibit.problems} />
      </section>
    ),
    evolution: evolution && (
      <section key="evolution" className="sec-evolution">
        <Head title="How the design changed" note={evolution.note} />
        <Evolution steps={evolution.steps} />
      </section>
    ),
    design: <section key="design" className="sec-design"><DesignSystem exhibit={exhibit} /></section>,
    agents: agents && (
      <section key="agents" className="sec-agents">
        <Head title={`Built with ${agents.harness.join(' and ')}`} />
        <dl className="agents">
          <div><dt>How the work was checked</dt><dd>{agents.checked}</dd></div>
          {agents.wrong && <div><dt>Something it got wrong</dt><dd>{agents.wrong}</dd></div>}
          {agents.caught && <div><dt>How it was caught</dt><dd>{agents.caught}</dd></div>}
        </dl>
        {cases.some((c) => c.slug === slug) && <p><Link className="text-link" href="/#review">Try to spot this bug in the code</Link></p>}
      </section>
    ),
  };

  return (
    <main id="main" className="mat">
      <article className="exhibit" data-slug={slug} style={themeStyle(theme)}>
        <ViewTransition name={`exhibit-${slug}`} share="exhibit" default="none">
          <header className="opening wide card field" data-slug={slug}>
            <div className="card-copy">
              <h1 className="card-title">{title}</h1>
              <p className="card-line">{exhibit.line}</p>
            </div>
            <Scene exhibit={exhibit} priority />
          </header>
        </ViewTransition>

        <section className="about-product">
          <div>
            <p className="lead">{exhibit.about}</p>
            <div className="btn-row">
              {exhibit.links.map((l, i) => (
                <a key={l.href} className={i ? 'btn btn-second' : 'btn'} href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a>
              ))}
              <a className={exhibit.links.length ? 'btn btn-second' : 'btn'} href="#try">{part.title}</a>
            </div>
          </div>
          <dl className="facts">
            <div><dt>My role</dt><dd>{exhibit.role}</dd></div>
            <div><dt>Status</dt><dd>{exhibit.status}</dd></div>
            <div><dt>What was built</dt><dd>{exhibit.platform}</dd></div>
            <div><dt>Built with</dt><dd>{exhibit.stack.join(', ')}</dd></div>
          </dl>
        </section>

        <section className="sec-walk" aria-label={`A walk through ${title}`}>
          <Walk screens={story} device={theme.device} address={exhibit.address} />
        </section>

        {exhibit.order.map((id) => sections[id])}
      </article>

      <nav className="next-row" aria-label="More projects">
        <ViewTransition name={`exhibit-${next.slug}`} share="exhibit" default="none">
          <Link className="next wide card field" data-slug={next.slug} href={`/work/${next.slug}`} style={themeStyle(next.theme)}>
            <div className="card-copy">
              <p className="next-tag">Next project</p>
              <strong className="card-title">{next.title}</strong>
              <p className="card-line">{next.line}</p>
            </div>
            <Scene exhibit={next} />
          </Link>
        </ViewTransition>
        <Link className="next-all" href="/work">Or see all {flagships.length + archive.length} projects</Link>
      </nav>
    </main>
  );
}
