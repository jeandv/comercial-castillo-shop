'use client';

import { useEffect } from 'react';
import { useRecentlyViewedStore } from '@/store/recently-viewed/recently-viewed-store';

interface Props {
  slug: string;
}

export const RecentlyViewedTracker = ({ slug }: Props) => {
  const addProductSlug = useRecentlyViewedStore((state) => state.addProductSlug);

  useEffect(() => {
    if (slug) {
      addProductSlug(slug);
    }
  }, [slug, addProductSlug]);

  return null; // Invisible component
};
