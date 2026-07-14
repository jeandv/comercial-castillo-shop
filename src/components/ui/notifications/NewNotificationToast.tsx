"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import clsx from "clsx";
import { IoNotificationsOutline, IoCloseOutline } from "react-icons/io5";

import { useNotificationStore, useUIStore } from "@/store";
import type { NotificationType } from "@/interfaces";

// ─── Type config ──────────────────────────────────────────────────────────────

const TYPE_ACCENT: Record<NotificationType, string> = {
  DISCOUNT: "border-rose-400",
  COUPON: "border-violet-400",
  LOW_STOCK: "border-amber-400",
  BACK_IN_STOCK: "border-emerald-400",
};

const TYPE_ICON_COLOR: Record<NotificationType, string> = {
  DISCOUNT: "text-rose-500",
  COUPON: "text-violet-500",
  LOW_STOCK: "text-amber-500",
  BACK_IN_STOCK: "text-emerald-500",
};

/**
 * NewNotificationToast
 *
 * Mini modal que aparece suavemente cuando llega una nueva notificación durante el polling.
 * Se posiciona anclado al botón de campana, aparece debajo a la derecha.
 * Auto-dismiss: 4 segundos. Click: abre el dropdown de notificaciones.
 */
export const NewNotificationToast = () => {
  const alert = useNotificationStore((s) => s.newNotificationAlert);
  const clearNewAlert = useNotificationStore((s) => s.clearNewAlert);
  const openDropdown = useNotificationStore((s) => s.openDropdown);
  const closeProfileMenu = useUIStore((s) => s.closeProfileMenu);

  const [shouldMount, setShouldMount] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const dismissTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (alert) {
      // Montar primero, luego animar entrada en el siguiente frame
      setShouldMount(true);
      const raf = requestAnimationFrame(() => {
        requestAnimationFrame(() => setIsVisible(true));
      });

      // Auto-dismiss después de 4 segundos
      dismissTimer.current = setTimeout(() => {
        handleDismiss();
      }, 4000);

      return () => {
        cancelAnimationFrame(raf);
        if (dismissTimer.current) clearTimeout(dismissTimer.current);
      };
    } else {
      handleDismiss();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alert?.id]);

  const handleDismiss = () => {
    setIsVisible(false);
    const timer = setTimeout(() => {
      setShouldMount(false);
      clearNewAlert();
    }, 300);
    return () => clearTimeout(timer);
  };

  const handleClick = () => {
    closeProfileMenu();
    openDropdown();
    handleDismiss();
  };

  if (!shouldMount || !alert) return null;

  const accentBorder = TYPE_ACCENT[alert.type];
  const iconColor = TYPE_ICON_COLOR[alert.type];

  return (
    <div
      className={clsx(
        // Posicionamiento: justo debajo del botón campana (relativo al actions div del TopMenu)
        "absolute top-full right-0 mt-2 z-50",
        // En mobile limita el ancho para no salirse de pantalla
        "max-w-[calc(100vw-2rem)]",
        // Transición suave
        "transition-[opacity,transform] duration-200 ease-[var(--ease-out-emil)]",
        isVisible
          ? "opacity-100 translate-y-0 scale-100"
          : "opacity-0 -translate-y-2 scale-95 pointer-events-none",
      )}
    >
      <div
        className={clsx(
          "flex items-start gap-3 p-3 w-[280px]",
          "bg-white/95 backdrop-blur-md rounded-md shadow-xl",
          "border border-slate-200 border-l-4",
          accentBorder,
          "cursor-pointer select-none transition-transform duration-150 ease-[var(--ease-out-emil)] active:scale-[0.98]",
        )}
        onClick={handleClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && handleClick()}
        aria-label="Ver nueva notificación"
      >
        {/* Icono / imagen */}
        <div className="shrink-0 mt-0.5">
          {alert.imageUrl ? (
            <div className="relative w-9 h-9 rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
              <Image
                src={alert.imageUrl}
                alt={alert.title}
                fill
                className="object-cover"
                sizes="36px"
              />
            </div>
          ) : (
            <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center">
              <IoNotificationsOutline className={clsx("w-5 h-5", iconColor)} />
            </div>
          )}
        </div>

        {/* Texto */}
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">
            Nueva notificación
          </p>
          <p className="text-[13px] font-semibold text-slate-800 leading-tight truncate">
            {alert.title}
          </p>
          <p className="text-[11px] text-slate-500 leading-snug mt-0.5 line-clamp-2">
            {alert.message}
          </p>
        </div>

        {/* Botón cerrar */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleDismiss();
          }}
          className="shrink-0 rounded p-0.5 text-slate-300 transition-[color,transform] duration-150 ease-[var(--ease-out-emil)] hover:text-slate-500 active:scale-95"
          aria-label="Cerrar"
        >
          <IoCloseOutline className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
