import type { Metadata } from 'next';
import Link from 'next/link';
import BuildLogPanel from '@/components/buildlog/BuildLogPanel';
import ExhibitCard from '@/components/exhibit/ExhibitCard';
import WorkIndex from '@/components/exhibit/WorkIndex';
import Board from '@/components/home/Board';
import Contact from '@/components/home/Contact';
import Record from '@/components/home/Record';
import Reviewer from '@/components/home/Reviewer';
import StackBoard from '@/components/home/StackBoard';
import CvButton from '@/components/site/CvButton';
import Fold from '@/components/site/Fold';
import Swipe from '@/components/site/Swipe';
import { archive, flagships } from '@/data/exhibits';
import { certifications, contactInfo, education, nowItems, personalInfo, principles, profile, proof, resumes, story } from '@/data/personal';

const CARDS = ['coit', 'jadaraya', 'annie', 'waywarrd', 'supplai', 'koji', 'ontrack'];

export const metadata: Metadata = { alternates: { canonical: '/' } };

/** Tells search engines that this site is about a person, and which profiles are theirs. */
const PERSON = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: personalInfo.name,
  jobTitle: personalInfo.title,
  description: personalInfo.definition,
  url: 'https://www.davidowu.tech/',
  sameAs: Object.values(contactInfo.socials),
  address: { '@type': 'PostalAddress', addressLocality: 'Lagos', addressCountry: 'NG' },
};

export default function Home() {
  return (
    <main id="main" className="page home">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON) }} />
      <section className="hero">
        <div className="hero-type">
          <h1>
            <span className="hero-name">{personalInfo.name}</span>{' '}
            <span className="hero-role">{personalInfo.title}</span>
          </h1>
          <div className="hero-side">
            <p>{personalInfo.definition}</p>
            <div className="btn-row">
              <a className="btn" href="#work">See the work</a>
              <CvButton className="btn btn-second">Read my CV</CvButton>
            </div>
          </div>
        </div>
        <Board />
      </section>

      <section id="work" className="block">
        <div className="block-head">
          <h2>Seven products, each in its own colours</h2>
          <p className="lead">Open one to use a working piece of it and see what went wrong along the way.</p>
        </div>
        <Swipe as="div" className="cards" label="products">
          {CARDS.map((slug) => <ExhibitCard key={slug} exhibit={flagships.find((e) => e.slug === slug)} />)}
        </Swipe>
      </section>

      <section id="review" className="block">
        <div className="block-head">
          <h2>Agents write it. You’re the reviewer.</h2>
          <p className="lead">Three real mistakes from my own projects. See if you’d have stopped them.</p>
        </div>
        <Reviewer />
        <Fold label={`${principles.length} rules I took from mistakes`} className="rules">
          {principles.map((p) => (
            <details key={p.title} name="rules">
              <summary>{p.title}</summary>
              <p>{p.text}</p>
              <Link className="text-link" href={p.href}>{p.link}</Link>
            </details>
          ))}
        </Fold>
      </section>

      <section id="build-log" className="block" aria-labelledby="build-log-title">
        <BuildLogPanel />
        <Fold label="What I’m doing now"><Swipe className="now" label="things I’m doing now">
          {nowItems.map((n) => (
            <li key={n.title}>
              <p>{n.label}</p>
              <h3>{n.href ? <Link href={n.href}>{n.title}</Link> : n.title}</h3>
              <p>{n.text}</p>
            </li>
          ))}
        </Swipe></Fold>
      </section>

      <section id="story" className="block story">
        <h2>{story.heading}</h2>
        <div className="story-text">
          <p className="lead">{story.paragraphs[0]}</p>
          <Fold label="Read the rest of the story">{story.paragraphs.slice(1).map((p) => <p key={p}>{p}</p>)}</Fold>
        </div>
        <dl className="profile">{profile.map((p) => <div key={p.label}><dt>{p.label}</dt><dd>{p.value}</dd></div>)}</dl>
        <div className="cvs" id="cv">
          <h3>Pick the CV that fits the role</h3>
          <Swipe className="shelf" label="CVs">
            {resumes.map((r) => (
              <li key={r.id}>
                <CvButton resume={r.id}><strong>{r.role}</strong><span>{r.description}</span></CvButton>
              </li>
            ))}
          </Swipe>
        </div>
      </section>

      <section id="record" className="block">
        <div className="block-head">
          <h2>Experience</h2>
          <p className="lead">Six roles since 2024, several of them at once. Pick one to read what I did there.</p>
        </div>
        <Record />
        <Swipe className="proof" label="results">
          {proof.map((p) => (
            <li key={p.title}><Link href={p.href}><b>{p.figure}</b><strong>{p.title}</strong><span>{p.text}</span></Link></li>
          ))}
        </Swipe>
        <Fold label="Degree and certificates" className="learning">
          <div>
            <h3>{education.degree}</h3>
            <p>{education.school}, {education.dates}.</p>
            <p>{education.focus}</p>
          </div>
          <details>
            <summary>{certifications.length} certificates</summary>
            <ul>
              {certifications.map((c) => (
                <li key={c.name}>
                  <span>{c.url ? <a className="text-link" href={c.url}>{c.name}</a> : c.name}</span>
                  <small>{c.issuer}, {c.year}</small>
                </li>
              ))}
            </ul>
          </details>
        </Fold>
      </section>

      <section id="stack" className="block"><StackBoard /></section>

      <section id="more" className="block">
        <div className="block-head">
          <h2>{archive.length} more projects</h2>
          <p className="lead">Client sites, prototypes and tools. You can also <Link className="text-link" href="/constellation">see how they all connect</Link>.</p>
        </div>
        <WorkIndex />
      </section>

      <section id="contact" className="block"><Contact /></section>
    </main>
  );
}
