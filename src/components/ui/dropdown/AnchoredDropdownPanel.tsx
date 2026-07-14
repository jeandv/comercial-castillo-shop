"use client";

import { useEffect, useState, type ReactNode } from "react";
import clsx from "clsx";

interface AnchoredDropdownPanelProps {
  children: ReactNode;
  labelledBy: string;
  className?: string;
  widthClassName?: string;
}

export const AnchoredDropdownPanel = ({
  children,
  labelledBy,
  className,
  widthClassName = "w-[calc(100vw-2rem)] sm:w-[380px]",
}: AnchoredDropdownPanelProps) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => setIsVisible(true));
    });

    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      role="menu"
      aria-labelledby={labelledBy}
      className={clsx(
        "absolute right-0 top-full mt-2 z-50",
        widthClassName,
        "origin-top-right overflow-hidden rounded-md border border-slate-200 bg-white shadow-xl",
        "transition-[opacity,transform] duration-200 ease-[var(--ease-out-emil)]",
        isVisible
          ? "translate-y-0 scale-100 opacity-100"
          : "pointer-events-none -translate-y-2 scale-95 opacity-0",
        className,
      )}
    >
      {children}
    </div>
  );
};
