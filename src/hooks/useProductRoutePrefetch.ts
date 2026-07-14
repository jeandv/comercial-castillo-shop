"use client";

import { useCallback, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";

type ProductRoutePrefetchHandlers = {
  onMouseEnter: () => void;
  onMouseOver: () => void;
  onPointerEnter: () => void;
  onFocus: () => void;
  onTouchStart: () => void;
};

export const useProductRoutePrefetch = (slug: string) => {
  const router = useRouter();
  const prefetchedRef = useRef(false);

  const prefetchProductRoute = useCallback(() => {
    if (prefetchedRef.current || !slug) return;

    prefetchedRef.current = true;
    router.prefetch(`/product/${slug}`);
  }, [router, slug]);

  const prefetchHandlers = useMemo<ProductRoutePrefetchHandlers>(
    () => ({
      onMouseEnter: prefetchProductRoute,
      onMouseOver: prefetchProductRoute,
      onPointerEnter: prefetchProductRoute,
      onFocus: prefetchProductRoute,
      onTouchStart: prefetchProductRoute,
    }),
    [prefetchProductRoute],
  );

  return {
    prefetchProductRoute,
    prefetchHandlers,
  };
};
