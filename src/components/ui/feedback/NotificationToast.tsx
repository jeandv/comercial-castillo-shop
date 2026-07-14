"use client";

import { useEffect, useState } from "react";
import {
  IoCheckmarkCircleOutline,
  IoCloseCircleOutline,
  IoInformationCircleOutline,
  IoCloseOutline,
} from "react-icons/io5";
import clsx from "clsx";

import { useUIStore } from "@/store";

export const NotificationToast = () => {
  const notificationToast = useUIStore((state) => state.notificationToast);
  const hideNotification = useUIStore((state) => state.hideNotification);

  const [shouldMount, setShouldMount] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (notificationToast.visible) {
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
  }, [notificationToast.visible]);

  if (!shouldMount) return null;

  const config = {
    success: {
      icon: <IoCheckmarkCircleOutline size={20} />,
      bg: "bg-emerald-50",
      border: "border-emerald-100",
      text: "text-emerald-600",
      accent: "bg-emerald-500",
      title: "Éxito",
    },
    error: {
      icon: <IoCloseCircleOutline size={20} />,
      bg: "bg-rose-50",
      border: "border-rose-100",
      text: "text-rose-600",
      accent: "bg-rose-500",
      title: "Error",
    },
    info: {
      icon: <IoInformationCircleOutline size={20} />,
      bg: "bg-blue-50",
      border: "border-blue-100",
      text: "text-blue-600",
      accent: "bg-blue-500",
      title: "Aviso",
    },
  };

  const current = config[notificationToast.type];

  return (
    <div
      role="status"
      aria-live="polite"
      className={clsx(
        "fixed bottom-6 right-6 z-[60]",
        "transition-[opacity,transform] duration-200 ease-[var(--ease-out-emil)]",
        isVisible
          ? "translate-y-0 scale-100 opacity-100"
          : "pointer-events-none translate-y-3 scale-[0.98] opacity-0",
      )}
    >
      <div
        className={clsx(
          "flex items-center gap-3 pl-3 pr-2 py-3 rounded-md shadow-premium bg-white/95 backdrop-blur-md border min-w-[280px] max-w-[400px]",
          current.border,
        )}
      >
        <div className="relative shrink-0">
          <div
            className={clsx(
              "w-9 h-9 rounded-full flex items-center justify-center",
              current.bg,
              current.text,
            )}
          >
            {current.icon}
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <p
            className={clsx(
              "text-[10px] font-bold uppercase tracking-widest leading-none",
              current.text,
            )}
          >
            {current.title}
          </p>
          <p className="text-sm text-slate-700 font-medium mt-1 leading-tight">
            {notificationToast.message}
          </p>
        </div>

        <button
          onClick={hideNotification}
          className="shrink-0 rounded-md p-1 text-slate-300 transition-[background-color,color,transform] duration-150 ease-[var(--ease-out-emil)] hover:bg-slate-50 hover:text-slate-500 active:scale-95"
        >
          <IoCloseOutline size={17} />
        </button>
      </div>
    </div>
  );
};
