"use client";

import Image from "next/image";
import { cn } from "@/utils";

interface Props {
  className?: string;
}

/**
 * Banner informativo de Cashea para la página de producto.
 * Diseñado para ser llamativo y premium siguiendo la estética de la marca.
 */
export const CasheaBanner = ({ className }: Props) => {
  return (
    <div
      className={cn(
        "motion-card group/cashea relative flex items-center gap-4 overflow-hidden rounded-md border border-[#FEF3C7] bg-[#FFFBEB] p-4 shadow-sm hover:border-[#FDE68A]",
        className,
      )}
    >
      {/* Contenedor del Logo */}
      <div className="relative flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-md border border-[#FEF3C7] bg-white p-2 shadow-sm transition-transform duration-200 ease-[var(--ease-out-emil)] group-hover/cashea:scale-105">
        <Image
          src="/imgs/cashea.jpg"
          alt="Cashea Logo"
          width={40}
          height={40}
          className="object-contain"
        />
      </div>

      {/* Texto Informativo */}
      <div className="flex flex-col gap-0.5 relative z-10">
        <span className="text-[10px] font-black text-[#92400E] uppercase tracking-[0.15em] leading-none mb-0.5">
          Adivina :) ¡Tenemos Cashea!
        </span>
        <p className="text-[13px] text-slate-700 font-medium leading-tight">
          Llevátelo hoy y pagalo en{" "}
          <span className="text-slate-900 font-extrabold underline decoration-[#FBBF24] underline-offset-2">
            cuotas!
          </span>
        </p>
      </div>
    </div>
  );
};
