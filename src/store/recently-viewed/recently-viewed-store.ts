import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface State {
  recentlyViewedSlugs: string[];

  // Actions
  addProductSlug: (slug: string) => void;
  clearHistory: () => void;
}

export const useRecentlyViewedStore = create<State>()(
  persist(
    (set) => ({
      recentlyViewedSlugs: [],

      addProductSlug: (slug: string) => {
        set((state) => {
          // Remove if already exists (to move it to the top)
          const filteredSlugs = state.recentlyViewedSlugs.filter((s) => s !== slug);
          
          // Add to the beginning and limit to 12
          const newSlugs = [slug, ...filteredSlugs].slice(0, 12);
          
          return { recentlyViewedSlugs: newSlugs };
        });
      },

      clearHistory: () => set({ recentlyViewedSlugs: [] }),
    }),
    {
      name: 'recently-viewed-storage', // Key in localStorage
    }
  )
);
