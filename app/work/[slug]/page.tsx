import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ArchivePage from '@/components/exhibit/ArchivePage';
import ExhibitPage from '@/components/exhibit/ExhibitPage';
import TrackView from '@/components/site/TrackView';
import { archive, flagships } from '@/data/exhibits';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => [...flagships, ...archive].map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const entry = [...flagships, ...archive].find((e) => e.slug === slug);
  if (!entry) return {};
  return {
    title: entry.title,
    description: entry.line,
    alternates: { canonical: `/work/${slug}` },
    openGraph: { title: entry.title, description: entry.line },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const exhibit = flagships.find((e) => e.slug === slug);
  const item = archive.find((a) => a.slug === slug);
  if (!exhibit && !item) notFound();
  return (
    <>
      <TrackView slug={slug} />
      {exhibit ? <ExhibitPage exhibit={exhibit} /> : <ArchivePage item={item} />}
    </>
  );
}
