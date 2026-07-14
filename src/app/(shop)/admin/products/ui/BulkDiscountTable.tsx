"use client";

import { useState, useTransition } from "react";
import { deleteBulkDiscount } from "@/actions";
import { useUIStore } from "@/store";
import { IoTrashOutline, IoFileTrayOutline } from "react-icons/io5";
import { BulkDiscountStatusButton } from "./BulkDiscountStatusButton";
import { ConfirmationModal } from "@/components/ui/modal/ConfirmationModal";
import {
  useInvalidateAdminProducts,
  type AdminBulkDiscount,
} from "@/hooks/useAdminProductsQuery";

interface Props {
  discounts: AdminBulkDiscount[];
}

export const BulkDiscountTable = ({ discounts }: Props) => {
  const showNotification = useUIStore((state) => state.showNotification);
  const invalidateProducts = useInvalidateAdminProducts();
  const [isDeleting, startTransition] = useTransition();
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; id: string }>({
    isOpen: false,
    id: "",
  });

  const onDeleteClick = (id: string) => {
    setDeleteModal({ isOpen: true, id });
  };

  const onConfirmDelete = () => {
    const id = deleteModal.id;
    setDeleteModal({ isOpen: false, id: "" });

    startTransition(async () => {
      const { ok, message } = await deleteBulkDiscount(id);

      if (ok) {
        showNotification(message, "success");
        invalidateProducts();
      } else {
        showNotification(message, "error");
      }
    });
  };

  const getTargetLabel = (discount: AdminBulkDiscount) => {
    switch (discount.targetType) {
      case "ALL":
        return <span className="text-primary-600 font-bold">Toda la tienda</span>;
      case "CATEGORY":
        return (
          <span className="text-slate-700">
            Categoría: <strong className="text-slate-900">{discount.category?.name}</strong>
          </span>
        );
      case "BRAND":
        return (
          <span className="text-slate-700">
            Marca: <strong className="text-slate-900">{discount.brand?.name}</strong>
          </span>
        );
      case "CATEGORY_AND_BRAND":
        return (
          <span className="text-slate-700">
            {discount.category?.name} + {discount.brand?.name}
          </span>
        );
      default:
        return discount.targetType;
    }
  };

  if (discounts.length === 0) {
    return (
      <div className="bg-white rounded-md shadow-premium border border-slate-100 p-12 flex flex-col items-center justify-center text-center animate-fade-in">
        <div className="bg-slate-50 p-4 rounded-full mb-4">
          <IoFileTrayOutline className="w-12 h-12 text-slate-300" />
        </div>
        <h4 className="text-lg font-black text-slate-800 mb-1">No hay descuentos activos</h4>
        <p className="text-sm text-slate-500 max-w-xs">
          Las reglas que crees aparecerán aquí. Actualmente todos tus productos mantienen su precio base.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-md shadow-premium border border-slate-100 overflow-hidden animate-fade-in">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50/50">
              <tr>
                <th className="px-6 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]">
                  Alcance / Afecta a
                </th>
                <th className="px-6 py-4 text-center text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]">
                  % Descuento
                </th>
                <th className="px-6 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]">
                  Vencimiento
                </th>
                <th className="px-6 py-4 text-center text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]">
                  Estado
                </th>
                <th className="px-6 py-4 text-center text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {discounts.map((discount) => (
                <tr key={discount.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {getTargetLabel(discount)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold bg-red-50 text-red-700 border border-red-100">
                      -{discount.discountPercentage}%
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-slate-700">
                        {new Date(discount.expiresAt).toLocaleDateString("es-ES")}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">
                        {new Date(discount.expiresAt).toLocaleTimeString("es-ES", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })} hs
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <div className="flex justify-center">
                      <BulkDiscountStatusButton id={discount.id} isActive={discount.isActive} />
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <button
                      onClick={() => onDeleteClick(discount.id)}
                      disabled={isDeleting}
                      className="text-slate-400 hover:text-red-500 transition-colors p-2 rounded-md hover:bg-red-50 disabled:opacity-50"
                      title="Eliminar regla"
                    >
                      <IoTrashOutline className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmationModal
        isOpen={deleteModal.isOpen}
        title="¿Eliminar regla de descuento?"
        message="Esta acción no se puede deshacer. Los productos afectados volverán a su precio original inmediatamente."
        variant="danger"
        confirmText="Sí, eliminar"
        cancelText="Cancelar"
        onClose={() => setDeleteModal({ isOpen: false, id: "" })}
        onConfirm={onConfirmDelete}
      />
    </>
  );
};
