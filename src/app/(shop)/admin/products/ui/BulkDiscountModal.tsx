"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  IoCloseOutline,
  IoPricetagOutline,
  IoCheckmarkCircleOutline,
  IoWarningOutline,
} from "react-icons/io5";
import { bulkUpdateProductDiscount } from "@/actions";
import { ConfirmationModal } from "@/components/ui/modal/ConfirmationModal";
import { useInvalidateAdminProducts } from "@/hooks/useAdminProductsQuery";

const discountSchema = z
  .object({
    targetType: z.enum(["all", "specific"]),
    categoryId: z.string().optional(),
    brandId: z.string().optional(),
    discount: z.coerce.number().min(1, "Min 1%").max(100, "Max 100%"),
    day: z.string().min(1, "Requerido"),
    month: z.string().min(1, "Requerido"),
    year: z.string().min(1, "Requerido"),
    time: z.string().min(1, "Requerida"),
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
  )
  .refine(
    (data) => {
      if (data.discount > 0) {
        const dateStr = `${data.year}-${data.month.padStart(2, "0")}-${data.day.padStart(2, "0")}T${data.time}`;
        const expiresAt = new Date(dateStr);
        if (Number.isNaN(expiresAt.getTime())) {
          return false;
        }
      }
      return true;
    },
    {
      message: "La fecha no es válida",
      path: ["day"],
    },
  )
  .refine(
    (data) => {
      if (data.discount > 0) {
        const dateStr = `${data.year}-${data.month.padStart(2, "0")}-${data.day.padStart(2, "0")}T${data.time}`;
        const expiresAt = new Date(dateStr);
        if (expiresAt <= new Date()) {
          return false;
        }
      }
      return true;
    },
    {
      message: "La fecha debe estar en el futuro",
      path: ["day"],
    },
  );

type DiscountFormData = z.infer<typeof discountSchema>;

interface Props {
  categories: { id: string; name: string }[];
  brands: { id: string; name: string }[];
}

export const BulkDiscountModal = ({ categories, brands }: Props) => {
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
  } = useForm<DiscountFormData>({
    resolver: zodResolver(discountSchema),
    defaultValues: {
      targetType: "specific",
      discount: 0,
      day: "",
      month: "",
      year: new Date().getFullYear().toString(),
      time: "23:59",
    },
  });

  const targetType = watch("targetType");

  const onSubmit = async (data: DiscountFormData) => {
    const options = {
      all: data.targetType === "all",
      categoryId: data.targetType === "specific" ? data.categoryId : undefined,
      brandId: data.targetType === "specific" ? data.brandId : undefined,
    };

    let endsAtDateStr: string | null = null;
    if (data.discount > 0) {
      const dateStr = `${data.year}-${data.month.padStart(2, "0")}-${data.day.padStart(2, "0")}T${data.time}`;
      endsAtDateStr = new Date(dateStr).toISOString();
    }

    const { ok, message } = await bulkUpdateProductDiscount(
      options,
      data.discount,
      endsAtDateStr,
    );

    if (ok) {
      setIsOpen(false);
      reset();

      let msg = `Se aplicó el ${data.discount}% de descuento`;
      if (options.all) {
        msg += " a toda la tienda.";
      } else if (options.categoryId && options.brandId) {
        const catName = categories.find(
          (c) => c.id === options.categoryId,
        )?.name;
        const brandName = brands.find((b) => b.id === options.brandId)?.name;
        msg += ` a la categoría ${catName} y la marca ${brandName}.`;
      } else if (options.categoryId) {
        const catName = categories.find(
          (c) => c.id === options.categoryId,
        )?.name;
        msg += ` a la categoría ${catName}.`;
      } else if (options.brandId) {
        const brandName = brands.find((b) => b.id === options.brandId)?.name;
        msg += ` a la marca ${brandName}.`;
      }

      invalidateProducts();

      setTimeout(() => {
        setAlertModal({
          isOpen: true,
          title: "¡Éxito!",
          message: msg,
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
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded-md shadow-sm hover:bg-slate-50 hover:text-primary-600 transition-all font-bold text-sm"
      >
        <IoPricetagOutline className="mr-2 w-5 h-5 text-primary-500" />
        Crear descuentos
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-md shadow-premium w-full max-w-md overflow-hidden relative border border-slate-100">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-base font-bold text-slate-800 flex items-center">
                <IoPricetagOutline className="mr-2 text-primary-500" />
                Descuento Masivo
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-red-500 transition-colors p-1 rounded-md hover:bg-red-50"
              >
                <IoCloseOutline className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 pt-5 pb-1">
              <p className="text-xs text-slate-500 leading-relaxed bg-slate-50 p-3 rounded-md border border-slate-100">
                Puedes aplicar el descuento a toda la tienda o filtrarlo. Si
                elegís <strong>&quot;Específicos&quot;</strong>, Puedes
                seleccionar solo una Categoría, solo una Marca, o combinar ambas
                (ej: <em>&quot;Celulares&quot; + &quot;Samsung&quot;</em>).
              </p>
            </div>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="px-6 pb-6 pt-4 space-y-5"
            >
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  ¿A quién aplicar?
                </label>
                <select
                  {...register("targetType")}
                  className="w-full p-2.5 border border-slate-200 rounded-md bg-slate-50 focus:bg-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none text-sm font-medium"
                >
                  <option value="specific">
                    Específicos (Categoría y/o Marca)
                  </option>
                  <option value="all">A toda la tienda (Todos)</option>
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
                      className="w-full p-2.5 border border-slate-200 rounded-md bg-slate-50 focus:bg-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none text-sm font-medium"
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
                      className="w-full p-2.5 border border-slate-200 rounded-md bg-slate-50 focus:bg-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none text-sm font-medium"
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

              <div className="flex flex-col gap-5">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    % Descuento
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      {...register("discount")}
                      onKeyDown={(e) => {
                        if (["e", "E", "+", "-", "."].includes(e.key))
                          e.preventDefault();
                      }}
                      onInput={(e) => {
                        e.currentTarget.value = e.currentTarget.value.replace(
                          /[^0-9]/g,
                          "",
                        );
                      }}
                      className="w-full p-2.5 border border-slate-200 rounded-md bg-slate-50 focus:bg-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none pr-7 font-mono text-sm font-bold text-red-600"
                    />
                    <span className="absolute right-3 top-2.5 text-slate-400 font-bold">
                      %
                    </span>
                  </div>
                  {errors.discount && (
                    <span className="text-xs font-bold text-red-500 mt-1.5 block">
                      {errors.discount.message}
                    </span>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Vence el (Día / Mes / Año - Hora)
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    <input
                      type="number"
                      placeholder="DD"
                      {...register("day")}
                      onInput={(e) => {
                        let value = e.currentTarget.value.replace(/[^0-9]/g, "");
                        if (value && parseInt(value) > 31) value = "31";
                        e.currentTarget.value = value;
                      }}
                      className="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-3 text-sm font-semibold text-slate-700 outline-none transition-all focus:border-primary-400 focus:bg-white focus:ring-2 focus:ring-primary-500"
                    />
                    <input
                      type="number"
                      placeholder="MM"
                      {...register("month")}
                      onInput={(e) => {
                        let value = e.currentTarget.value.replace(/[^0-9]/g, "");
                        if (value && parseInt(value) > 12) value = "12";
                        e.currentTarget.value = value;
                      }}
                      className="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-3 text-sm font-semibold text-slate-700 outline-none transition-all focus:border-primary-400 focus:bg-white focus:ring-2 focus:ring-primary-500"
                    />
                    <input
                      type="number"
                      placeholder="YYYY"
                      {...register("year")}
                      onInput={(e) => {
                        e.currentTarget.value = e.currentTarget.value.slice(0, 4);
                      }}
                      className="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-3 text-sm font-semibold text-slate-700 outline-none transition-all focus:border-primary-400 focus:bg-white focus:ring-2 focus:ring-primary-500"
                    />
                    <input
                      type="time"
                      {...register("time")}
                      className="w-full rounded-md border border-slate-200 bg-slate-50 px-2 py-3 text-sm font-semibold text-slate-700 outline-none transition-all focus:border-primary-400 focus:bg-white focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  {(errors.day || errors.month || errors.year || errors.time) && (
                    <span className="text-xs font-bold text-red-500 mt-1.5 block">
                      Verifique que la fecha y hora sean válidas.
                    </span>
                  )}
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-3">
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
                  className="btn-primary py-2.5 px-6 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-primary-500/20"
                >
                  {isSubmitting ? "Aplicando..." : "Aplicar descuentos"}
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
