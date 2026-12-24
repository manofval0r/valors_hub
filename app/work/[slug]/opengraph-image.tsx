import { notFound } from 'next/navigation';
import { archive, flagships } from '@/data/exhibits';
import { exhibitImage, plainImage } from '@/lib/share';

export const alt = 'Project by David Idowu';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const generateStaticParams = () => [...flagships, ...archive].map(({ slug }) => ({ slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const exhibit = flagships.find((e) => e.slug === slug);
  if (exhibit) return exhibitImage(exhibit);
  const item = archive.find((a) => a.slug === slug);
  if (!item) notFound();
  return plainImage(item.title, item.line);
}
