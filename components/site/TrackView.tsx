'use client';

import { useEffect } from 'react';
import { trackEvent } from '@/lib/analytics';

export default function TrackView({ slug }: { slug: string }) {
  useEffect(() => trackEvent('case_study_viewed', { slug }), [slug]);
  return null;
}
