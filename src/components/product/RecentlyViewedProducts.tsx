"use client";

import { useEffect, useState } from "react";
import { useRecentlyViewedStore } from "@/store/recently-viewed/recently-viewed-store";
import { RecentlyViewedCard } from "./RecentlyViewedCard";
import { IoChevronForwardOutline, IoChevronBackOutline } from "react-icons/io5";
import { useRef } from "react";
import { useProductsBySlugsQuery } from "@/hooks/useCatalogQueries";

export const RecentlyViewedProducts = () => {
  const slugs = useRecentlyViewedStore((state) => state.recentlyViewedSlugs);
  const [hasHydrated, setHasHydrated] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const {
    data: products = [],
    isPending,
    isFetching,
  } = useProductsBySlugsQuery(hasHydrated ? slugs : []);
  const loading = isPending || isFetching;

  // Wait for hydration to avoid mismatch between server and client
  useEffect(() => {
    setHasHydrated(true);
  }, []);

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const scrollAmount = 300;
      scrollContainerRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  if (!hasHydrated || slugs.length === 0) return null;
  if (products.length === 0 && !loading) return null;

  return (
    <section className="motion-reveal relative mb-10">
      <div className="flex items-center justify-between mb-4 px-2">
        <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
          <span className="w-2 h-2 bg-primary-500 rounded-full animate-pulse" />
          Lo último que viste
        </h2>
      </div>

      <div className="relative group/carousel">
        {/* Navigation Buttons */}
        {!loading && products.length > 3 && (
          <>
            <button
              onClick={() => scroll("left")}
              className="absolute -left-2 top-1/2 z-20 hidden -translate-y-1/2 items-center justify-center rounded-full border border-slate-100 bg-white/90 p-2.5 text-slate-600 opacity-0 shadow-lg transition-[opacity,background-color,color,transform] duration-150 ease-[var(--ease-out-emil)] hover:bg-primary-600 hover:text-white active:scale-95 group-hover/carousel:opacity-100 sm:flex"
              aria-label="Anterior"
            >
              <IoChevronBackOutline size={20} />
            </button>
            <button
              onClick={() => scroll("right")}
              className="absolute -right-2 top-1/2 z-20 hidden -translate-y-1/2 items-center justify-center rounded-full border border-slate-100 bg-white/90 p-2.5 text-slate-600 opacity-0 shadow-lg transition-[opacity,background-color,color,transform] duration-150 ease-[var(--ease-out-emil)] hover:bg-primary-600 hover:text-white active:scale-95 group-hover/carousel:opacity-100 sm:flex"
              aria-label="Siguiente"
            >
              <IoChevronForwardOutline size={20} />
            </button>
          </>
        )}

        {/* Horizontal scrollable container */}
        <div
          ref={scrollContainerRef}
          className="flex gap-4 overflow-x-auto pb-4 px-2 scrollbar-hide snap-x scroll-smooth"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {loading
            ? // Skeletons
              Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="w-32 sm:w-40 h-52 bg-slate-100 rounded-md animate-pulse flex-shrink-0"
                />
              ))
            : products.map((product) => (
                <div key={product.id} className="snap-start">
                  <RecentlyViewedCard product={product} />
                </div>
              ))}
        </div>
      </div>
    </section>
  );
};
