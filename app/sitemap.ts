import type { MetadataRoute } from 'next';
import { archive, flagships } from '@/data/exhibits';

const SITE = 'https://www.davidowu.tech';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE, priority: 1 },
    { url: `${SITE}/work`, priority: 0.9 },
    ...flagships.map((e) => ({ url: `${SITE}/work/${e.slug}`, priority: 0.8, images: e.screens.slice(0, 3).map((s) => SITE + s.src) })),
    ...archive.map((a) => ({ url: `${SITE}/work/${a.slug}`, priority: 0.5 })),
    { url: `${SITE}/constellation`, priority: 0.4 },
  ];
}
