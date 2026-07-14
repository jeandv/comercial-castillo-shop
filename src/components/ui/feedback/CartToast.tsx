"use client";

import { useEffect, useState } from "react";
import {
  IoCartOutline,
  IoCheckmarkOutline,
  IoCloseOutline,
} from "react-icons/io5";
import clsx from "clsx";

import { useUIStore } from "@/store";

/**
 * CartToast
 *
 * Fixed bottom-right notification that confirms a product was added to the cart.
 * Reads from the global `cartToast` state in ui-store.
 *
 * Animation strategy:
 *  - `shouldMount`  → controls whether the DOM node exists at all
 *  - `isVisible`    → drives the CSS transition for enter / exit
 *
 * On show:  shouldMount=true → next tick isVisible=true  → slide + fade in
 * On hide:  isVisible=false  → CSS transition plays      → after 300ms shouldMount=false
 */
export const CartToast = () => {
  const cartToast = useUIStore((state) => state.cartToast);
  const hideCartToast = useUIStore((state) => state.hideCartToast);

  const [shouldMount, setShouldMount] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (cartToast.visible) {
      // Mount first, then trigger the transition on the next frame
      setShouldMount(true);
      const raf = requestAnimationFrame(() => {
        requestAnimationFrame(() => setIsVisible(true));
      });
      return () => cancelAnimationFrame(raf);
    } else {
      // Start the exit transition, then unmount after it completes
      setIsVisible(false);
      const timer = setTimeout(() => setShouldMount(false), 300);
      return () => clearTimeout(timer);
    }
  }, [cartToast.visible]);

  if (!shouldMount) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className={clsx(
        "fixed bottom-6 right-6 z-50",
        "transition-[opacity,transform] duration-200 ease-[var(--ease-out-emil)]",
        isVisible
          ? "translate-y-0 scale-100 opacity-100"
          : "pointer-events-none translate-y-3 scale-[0.98] opacity-0",
      )}
    >
      <div className="flex items-center gap-3 pl-3 pr-2 py-3 rounded-md shadow-premium bg-white/95 backdrop-blur-md border border-emerald-100 min-w-[260px] max-w-[320px]">
        {/* Left icon — cart badge with checkmark */}
        <div className="relative shrink-0">
          <div className="w-9 h-9 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600">
            <IoCartOutline size={20} />
          </div>
          {/* Small checkmark badge */}
          <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center shadow-sm">
            <IoCheckmarkOutline
              size={10}
              className="text-white"
              strokeWidth={3}
            />
          </span>
        </div>

        {/* Text content */}
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 leading-none">
            ¡Agregado al carrito!
          </p>
          <p className="text-sm text-slate-700 font-medium truncate mt-1 leading-tight">
            {cartToast.productTitle}
          </p>
        </div>

        {/* Dismiss button */}
        <button
          onClick={hideCartToast}
          aria-label="Cerrar notificación"
          className="shrink-0 rounded-md p-1 text-slate-300 transition-[background-color,color,transform] duration-150 ease-[var(--ease-out-emil)] hover:bg-slate-50 hover:text-slate-500 active:scale-95"
        >
          <IoCloseOutline size={17} />
        </button>
      </div>
    </div>
  );
};
