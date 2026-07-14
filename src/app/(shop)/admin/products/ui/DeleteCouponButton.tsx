"use client";

import { useState } from "react";
import { IoTrashOutline } from "react-icons/io5";

import { useDeleteCouponMutation } from "@/hooks/useAdminCouponsQuery";
import { useUIStore } from "@/store";
import { ConfirmationModal } from "@/components/ui/modal/ConfirmationModal";

interface Props {
  couponId: string;
  couponCode: string;
  productId?: string;
}

export const DeleteCouponButton = ({ couponId, couponCode, productId }: Props) => {
  const showNotification = useUIStore((state) => state.showNotification);
  const [isOpen, setIsOpen] = useState(false);
  const deleteMutation = useDeleteCouponMutation(productId);

  const onDelete = async () => {
    try {
      const response = await deleteMutation.mutateAsync(couponId);
      setIsOpen(false);
      showNotification(response.message, "success");
    } catch (error) {
      showNotification(
        error instanceof Error ? error.message : "No se pudo eliminar el cupón",
        "error",
      );
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-red-100 bg-red-50 text-red-600 transition-all duration-200 hover:-translate-y-0.5 hover:bg-red-100 hover:text-red-700"
        aria-label={`Eliminar cupón ${couponCode}`}
      >
        <IoTrashOutline className="h-4.5 w-4.5" />
      </button>

      <ConfirmationModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onConfirm={onDelete}
        title="¿Eliminar cupón?"
        message={`Se eliminará definitivamente el cupón ${couponCode}. Esta acción no se puede deshacer.`}
        confirmText={deleteMutation.isPending ? "Eliminando..." : "Sí, eliminar"}
        cancelText="Cancelar"
        variant="danger"
        icon={<IoTrashOutline size={46} />}
      />
    </>
  );
};
