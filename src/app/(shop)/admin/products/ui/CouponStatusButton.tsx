"use client";

import { useToggleCouponStatusMutation } from "@/hooks/useAdminCouponsQuery";
import { useUIStore } from "@/store";

interface Props {
  couponId: string;
  isActive: boolean;
  productId?: string;
}

export const CouponStatusButton = ({ couponId, isActive, productId }: Props) => {
  const showNotification = useUIStore((state) => state.showNotification);
  const toggleMutation = useToggleCouponStatusMutation(productId);

  const onToggle = async () => {
    try {
      const response = await toggleMutation.mutateAsync(couponId);
      showNotification(response.message, "success");
    } catch (error) {
      showNotification(
        error instanceof Error ? error.message : "No se pudo actualizar el cupón",
        "error",
      );
    }
  };

  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={toggleMutation.isPending}
      className="rounded-md border border-slate-200 px-3 py-2 text-xs font-black uppercase tracking-[0.16em] text-slate-600 transition-all duration-200 hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {toggleMutation.isPending ? "Procesando..." : isActive ? "Desactivar" : "Reactivar"}
    </button>
  );
};
