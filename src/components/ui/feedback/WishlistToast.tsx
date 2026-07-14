"use client";

import { useEffect, useMemo, useState } from "react";
import {
  IoBookmarkOutline,
  IoCheckmarkOutline,
  IoCloseOutline,
  IoAlertCircleOutline,
  IoLogInOutline,
  IoTrashOutline,
} from "react-icons/io5";
import clsx from "clsx";

import { useUIStore } from "@/store";

export const WishlistToast = () => {
  const wishlistToast = useUIStore((state) => state.wishlistToast);
  const hideWishlistToast = useUIStore((state) => state.hideWishlistToast);

  const [shouldMount, setShouldMount] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (wishlistToast.visible) {
      setShouldMount(true);
      const raf = requestAnimationFrame(() => {
        requestAnimationFrame(() => setIsVisible(true));
      });
      return () => cancelAnimationFrame(raf);
    } else {
      setIsVisible(false);
      const timer = setTimeout(() => setShouldMount(false), 300);
      return () => clearTimeout(timer);
    }
  }, [wishlistToast.visible]);

  const copy = useMemo(() => {
    if (wishlistToast.action === "removed") {
      return {
        eyebrow: "Eliminado en lista de deseos",
        border: "border-rose-100",
        iconBg: "bg-rose-50",
        iconFg: "text-rose-600",
        badgeBg: "bg-rose-500",
        badgeIcon: <IoTrashOutline size={10} className="text-white" />,
      };
    }

    if (wishlistToast.action === "auth_required") {
      return {
        eyebrow: "Inicia sesión para guardar",
        border: "border-amber-100",
        iconBg: "bg-amber-50",
        iconFg: "text-amber-700",
        badgeBg: "bg-amber-500",
        badgeIcon: <IoLogInOutline size={10} className="text-white" />,
      };
    }

    if (wishlistToast.action === "error") {
      return {
        eyebrow: "No se pudo guardar",
        border: "border-slate-200",
        iconBg: "bg-slate-100",
        iconFg: "text-slate-700",
        badgeBg: "bg-slate-700",
        badgeIcon: <IoAlertCircleOutline size={10} className="text-white" />,
      };
    }

    return {
      eyebrow: "Agregado en lista de deseos",
      border: "border-indigo-100",
      iconBg: "bg-indigo-50",
      iconFg: "text-indigo-600",
      badgeBg: "bg-emerald-500",
      badgeIcon: (
        <IoCheckmarkOutline size={10} className="text-white" strokeWidth={3} />
      ),
    };
  }, [wishlistToast.action]);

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
      <div
        className={clsx(
          "flex items-center gap-3 pl-3 pr-2 py-3 rounded-md shadow-premium bg-white/95 backdrop-blur-md min-w-[260px] max-w-[320px]",
          copy.border,
        )}
      >
        <div className="relative shrink-0">
          <div
            className={clsx(
              "w-9 h-9 rounded-full flex items-center justify-center",
              copy.iconBg,
              copy.iconFg,
            )}
          >
            <IoBookmarkOutline size={20} />
          </div>
          <span
            className={clsx(
              "absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center shadow-sm",
              copy.badgeBg,
            )}
          >
            {copy.badgeIcon}
          </span>
        </div>

        <div className="flex-1 min-w-0">
          <p
            className={clsx(
              "text-[10px] font-bold uppercase tracking-widest leading-none",
              copy.iconFg,
            )}
          >
            {copy.eyebrow}
          </p>
          <p className="text-sm text-slate-700 font-medium truncate mt-1 leading-tight">
            {wishlistToast.productTitle}
          </p>
        </div>

        <button
          onClick={hideWishlistToast}
          aria-label="Cerrar notificación"
          className="shrink-0 rounded-md p-1 text-slate-300 transition-[background-color,color,transform] duration-150 ease-[var(--ease-out-emil)] hover:bg-slate-50 hover:text-slate-500 active:scale-95"
        >
          <IoCloseOutline size={17} />
        </button>
      </div>
    </div>
  );
};
