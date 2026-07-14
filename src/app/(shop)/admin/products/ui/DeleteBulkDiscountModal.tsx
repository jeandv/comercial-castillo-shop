"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  IoCloseOutline,
  IoTrashOutline,
  IoCheckmarkCircleOutline,
} from "react-icons/io5";
import { bulkUpdateProductDiscount } from "@/actions";
import { ConfirmationModal } from "@/components/ui/modal/ConfirmationModal";
import clsx from "clsx";
import { useInvalidateAdminProducts } from "@/hooks/useAdminProductsQuery";

const deleteDiscountSchema = z
  .object({
    targetType: z.enum(["all", "specific"]),
    categoryId: z.string().optional(),
    brandId: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.targetType === "specific" && !data.categoryId && !data.brandId)
        return false;
      return true;
    },
    {
      message: "Seleccione al menos una categoría o marca",
      path: ["categoryId"],
    },
  );

type DeleteDiscountFormData = z.infer<typeof deleteDiscountSchema>;

interface Props {
  categories: { id: string; name: string }[];
  brands: { id: string; name: string }[];
  disabled?: boolean;
}

export const DeleteBulkDiscountModal = ({
  categories,
  brands,
  disabled = false,
}: Props) => {
  const invalidateProducts = useInvalidateAdminProducts();
  const [isOpen, setIsOpen] = useState(false);
  const [alertModal, setAlertModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    variant: "info" | "warning" | "danger";
  }>({
    isOpen: false,
    title: "",
    message: "",
    variant: "info",
  });

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<DeleteDiscountFormData>({
    resolver: zodResolver(deleteDiscountSchema),
    defaultValues: {
      targetType: "specific",
    },
  });

  const targetType = watch("targetType");

  const onSubmit = async (data: DeleteDiscountFormData) => {
    const options = {
      all: data.targetType === "all",
      categoryId: data.targetType === "specific" ? data.categoryId : undefined,
      brandId: data.targetType === "specific" ? data.brandId : undefined,
    };

    // Al pasar descuento 0 y fecha null, reseteamos la descuentosción en la base de datos
    const { ok, message } = await bulkUpdateProductDiscount(options, 0, null);

    if (ok) {
      invalidateProducts();
      setIsOpen(false);
      reset();

      setTimeout(() => {
        setAlertModal({
          isOpen: true,
          title: "¡Éxito!",
          message: "descuentosciones eliminadas exitosamente.",
          variant: "info",
        });
      }, 200);
    } else {
      setIsOpen(false);
      setTimeout(() => {
        setAlertModal({
          isOpen: true,
          title: "Atención",
          message: message,
          variant: "warning",
        });
      }, 200);
    }
  };

  return (
    <>
      <div className="relative group">
        <button
          onClick={() => {
            if (!disabled) setIsOpen(true);
          }}
          disabled={disabled}
          className={clsx(
            "flex items-center px-4 py-2 border rounded-md shadow-sm transition-all font-bold text-sm",
            disabled
              ? "bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed"
              : "bg-white text-red-500 border-red-200 hover:bg-red-50 hover:text-red-700",
          )}
        >
          <IoTrashOutline className="mr-2 w-5 h-5" />
          Eliminar descuentos
        </button>

        {disabled && (
          <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] font-bold px-3 py-1.5 rounded shadow-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
            ¡No hay descuentos activas!
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800"></div>
          </div>
        )}
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-md shadow-premium w-full max-w-sm overflow-hidden relative border border-slate-100">
            <div className="p-5 border-b border-red-100 flex justify-between items-center bg-red-50/50">
              <h3 className="text-base font-bold text-red-600 flex items-center">
                <IoTrashOutline className="mr-2" />
                Eliminar descuentosciones
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-red-500 transition-colors p-1 rounded-md hover:bg-red-50"
              >
                <IoCloseOutline className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 pt-5 pb-1">
              <p className="text-xs text-slate-500 leading-relaxed bg-red-50/30 p-3 rounded-md border border-red-50">
                Puedes eliminar descuentos de toda la tienda o usar filtros. Al
                elegir <strong>&quot;Específicos&quot;</strong>, Puedes limpiar
                los descuentos de una Categoría, una Marca, o la combinación de
                ambas.
              </p>
            </div>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="px-6 pb-6 pt-4 space-y-5"
            >
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  ¿De dónde eliminar?
                </label>
                <select
                  {...register("targetType")}
                  className="w-full p-2.5 border border-slate-200 rounded-md bg-slate-50 focus:bg-white focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all outline-none text-sm font-medium"
                >
                  <option value="specific">
                    Específicos (Categoría y/o Marca)
                  </option>
                  <option value="all">De toda la tienda (Todas)</option>
                </select>
              </div>

              {targetType === "specific" && (
                <div className="animate-fade-in grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Categoría
                    </label>
                    <select
                      {...register("categoryId")}
                      className="w-full p-2.5 border border-slate-200 rounded-md bg-slate-50 focus:bg-white focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all outline-none text-sm font-medium"
                    >
                      <option value="">Cualquier Categoría</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Marca
                    </label>
                    <select
                      {...register("brandId")}
                      className="w-full p-2.5 border border-slate-200 rounded-md bg-slate-50 focus:bg-white focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all outline-none text-sm font-medium"
                    >
                      <option value="">Cualquier Marca</option>
                      {brands.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.categoryId && (
                    <span className="text-xs font-bold text-red-500 mt-1 col-span-2">
                      {errors.categoryId.message}
                    </span>
                  )}
                </div>
              )}

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 mt-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2.5 rounded-md font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors text-sm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 bg-red-600 text-white rounded-md font-bold hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-red-500/20 text-sm transition-all"
                >
                  {isSubmitting ? "Eliminando..." : "Eliminar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmationModal
        isOpen={alertModal.isOpen}
        title={alertModal.title}
        message={alertModal.message}
        variant={alertModal.variant}
        confirmText="Aceptar"
        cancelText="Cerrar"
        onClose={() => setAlertModal((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={() => setAlertModal((prev) => ({ ...prev, isOpen: false }))}
        icon={
          alertModal.variant === "info" ? (
            <IoCheckmarkCircleOutline size={48} />
          ) : undefined
        }
      />
    </>
  );
};
