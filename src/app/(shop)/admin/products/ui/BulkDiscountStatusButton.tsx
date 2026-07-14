"use client";

import { useTransition } from "react";
import { toggleBulkDiscountStatus } from "@/actions";
import { useUIStore } from "@/store";
import clsx from "clsx";
import { useInvalidateAdminProducts } from "@/hooks/useAdminProductsQuery";

interface Props {
  id: string;
  isActive: boolean;
}

export const BulkDiscountStatusButton = ({ id, isActive }: Props) => {
  const showNotification = useUIStore((state) => state.showNotification);
  const invalidateProducts = useInvalidateAdminProducts();
  const [isPending, startTransition] = useTransition();

  const onToggle = () => {
    startTransition(async () => {
      const { ok, message } = await toggleBulkDiscountStatus(id, !isActive);

      if (ok) {
        showNotification(message, "success");
        invalidateProducts();
      } else {
        showNotification(message, "error");
      }
    });
  };

  return (
    <div className="flex flex-col items-center gap-1.5">
      <button
        type="button"
        onClick={onToggle}
        disabled={isPending}
        className={clsx(
          "relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed",
          isActive ? "bg-emerald-500" : "bg-slate-300",
        )}
        role="switch"
        aria-checked={isActive}
        title={isActive ? "Desactivar descuento" : "Activar descuento"}
      >
        <span className="sr-only">Cambiar estado del descuento</span>
        <span
          aria-hidden="true"
          className={clsx(
            "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
            isActive ? "translate-x-5" : "translate-x-0",
          )}
        />
      </button>
      <span
        className={clsx(
          "text-[9px] font-black uppercase tracking-widest",
          isActive ? "text-emerald-600" : "text-slate-400",
        )}
      >
        {isActive ? "Activo" : "Desactivado"}
      </span>
    </div>
  );
};
