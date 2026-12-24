import type { Metadata } from 'next';
import ProjectMap from '@/components/home/ProjectMap';

export const metadata: Metadata = {
  title: 'Project map',
  description: 'Every project by David Idowu, joined by the tools they share.',
  alternates: { canonical: '/constellation' },
};

export default function MapPage() {
  return (
    <main id="main" className="page">
      <header className="page-head">
        <h1>Project map</h1>
        <p className="lead">Two projects are joined when they share a tool. Pick a project, or a tool, to follow its lines.</p>
      </header>
      <ProjectMap />
    </main>
  );
}
