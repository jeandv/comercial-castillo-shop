"use client";

import { useState } from "react";
import {
  IoTrashOutline,
  IoEyeOutline,
  IoArchiveOutline,
} from "react-icons/io5";
import { deleteProduct, restoreProduct } from "@/actions";
import { ConfirmationModal } from "@/components/ui/modal/ConfirmationModal";

import { useUIStore } from "@/store";
import { useInvalidateAdminProducts } from "@/hooks/useAdminProductsQuery";

interface Props {
  productId: string;
  productTitle: string;
  isActive: boolean;
  hasOrders: boolean;
}

export const DeleteProductButton = ({
  productId,
  productTitle,
  isActive,
  hasOrders,
}: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const invalidateProducts = useInvalidateAdminProducts();
  const setAdminProcessing = useUIStore((state) => state.setAdminProcessing);

  const onDelete = async () => {
    setAdminProcessing("loading");
    const { ok, message } = await deleteProduct(productId);

    if (ok) {
      setAdminProcessing("success");
      invalidateProducts();
      setIsOpen(false);
    } else {
      setAdminProcessing("error");
      alert(message);
    }
  };

  const onRestore = async () => {
    setAdminProcessing("loading");
    const { ok, message } = await restoreProduct(productId);

    if (ok) {
      setAdminProcessing("success");
      invalidateProducts();
      setIsOpen(false);
    } else {
      setAdminProcessing("error");
      alert(message);
    }
  };

  const modalConfig = !isActive
    ? {
        title: "¿Restaurar producto?",
        message: `¿Querés volver a mostrar "${productTitle}" en la tienda?`,
        confirmText: "Restaurar",
        variant: "info" as const,
        icon: <IoEyeOutline size={48} />,
        action: onRestore,
      }
    : hasOrders
      ? {
          title: "¿Archivar producto?",
          message: `Este producto tiene ventas registradas y no puede eliminarse físicamente. Se moverá a la sección de archivados.`,
          confirmText: "Archivar",
          variant: "warning" as const,
          icon: <IoArchiveOutline size={48} />,
          action: onDelete,
        }
      : {
          title: "¿Eliminar producto?",
          message: `¿Estás seguro de que querés eliminar definitivamente "${productTitle}"? Esta acción no se puede deshacer.`,
          confirmText: "Eliminar",
          variant: "danger" as const,
          icon: <IoTrashOutline size={48} />,
          action: onDelete,
        };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className={`p-2 rounded-md transition-all ${
          !isActive
            ? "text-sky-400 hover:text-sky-600 hover:bg-sky-50"
            : hasOrders
              ? "text-amber-400 hover:text-amber-600 hover:bg-amber-50"
              : "text-slate-400 hover:text-red-500 hover:bg-red-50"
        }`}
        title={
          !isActive
            ? "Restaurar producto"
            : hasOrders
              ? "Archivar producto"
              : "Eliminar producto"
        }
      >
        {!isActive ? (
          <IoEyeOutline size={18} />
        ) : hasOrders ? (
          <IoArchiveOutline size={18} />
        ) : (
          <IoTrashOutline size={18} />
        )}
      </button>

      <ConfirmationModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onConfirm={modalConfig.action}
        title={modalConfig.title}
        message={modalConfig.message}
        confirmText={modalConfig.confirmText}
        cancelText="Cancelar"
        variant={modalConfig.variant}
        icon={modalConfig.icon}
      />
    </>
  );
};
