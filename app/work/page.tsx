import type { Metadata } from 'next';
import Link from 'next/link';
import ExhibitCard from '@/components/exhibit/ExhibitCard';
import WorkIndex from '@/components/exhibit/WorkIndex';
import { archive, flagships } from '@/data/exhibits';

export const metadata: Metadata = {
  title: 'Work',
  description: 'Mobile apps, web apps, client websites and tools built by David Idowu.',
  alternates: { canonical: '/work' },
};

export default function WorkPage() {
  return (
    <main id="main" className="page">
      <header className="page-head">
        <h1>Everything I’ve built</h1>
        <p className="lead">{flagships.length} products in detail, then {archive.length} client sites, prototypes and tools. <Link className="text-link" href="/constellation">See how they connect</Link>.</p>
      </header>
      <div className="cards">
        {flagships.map((e) => <ExhibitCard key={e.slug} exhibit={e} heading="h2" />)}
      </div>
      <section className="block">
        <div className="block-head"><h2>{archive.length} more projects</h2></div>
        <WorkIndex />
      </section>
    </main>
  );
}
