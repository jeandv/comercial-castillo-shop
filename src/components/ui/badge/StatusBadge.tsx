"use client";

import { IoCheckmarkCircleOutline, IoArchiveOutline } from "react-icons/io5";
import clsx from "clsx";

interface Props {
  isActive: boolean;
  activeText?: string;
  inactiveText?: string;
}

export const StatusBadge = ({ 
  isActive, 
  activeText = "En tienda", 
  inactiveText = "Archivado" 
}: Props) => {
  return (
    <div className={clsx(
      "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase transition-all duration-300",
      isActive 
        ? "bg-emerald-50 text-emerald-600 border border-emerald-100 shadow-sm shadow-emerald-50" 
        : "bg-slate-100 text-slate-500 border border-slate-200"
    )}>
      {isActive ? (
        <IoCheckmarkCircleOutline size={14} className="shrink-0" />
      ) : (
        <IoArchiveOutline size={14} className="shrink-0" />
      )}
      <span>{isActive ? activeText : inactiveText}</span>
    </div>
  );
};
