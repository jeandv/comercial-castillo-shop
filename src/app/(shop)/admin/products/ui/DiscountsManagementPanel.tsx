"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  IoLayersOutline,
  IoPricetagOutline,
  IoTrashOutline,
} from "react-icons/io5";

import { bulkUpdateProductDiscount } from "@/actions";
import { useUIStore } from "@/store";
import { BulkDiscountTable } from "./BulkDiscountTable";
import {
  useAdminBulkDiscountsQuery,
  useInvalidateAdminProducts,
  type AdminBulkDiscount,
} from "@/hooks/useAdminProductsQuery";

type Option = {
  id: string;
  name: string;
};

interface Props {
  categories: Option[];
  brands: Option[];
  hasActiveDiscounts: boolean;
  bulkDiscounts: AdminBulkDiscount[];
}

const integerFieldProps = {
  inputMode: "numeric" as const,
  pattern: "[0-9]*",
  onKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (["e", "E", "+", "-", "."].includes(event.key)) {
      event.preventDefault();
    }
  },
};

const dateFieldProps = (max: number) => ({
  ...integerFieldProps,
  onInput: (event: React.FormEvent<HTMLInputElement>) => {
    let value = event.currentTarget.value.replace(/[^0-9]/g, "");
    if (value && parseInt(value) > max) {
      value = max.toString();
    }
    event.currentTarget.value = value;
  },
});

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
      if (data.targetType === "specific" && !data.categoryId && !data.brandId) {
        return false;
      }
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

const deleteDiscountSchema = z
  .object({
    targetType: z.enum(["all", "specific"]),
    categoryId: z.string().optional(),
    brandId: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.targetType === "specific" && !data.categoryId && !data.brandId) {
        return false;
      }
      return true;
    },
    {
      message: "Seleccione al menos una categoría o marca",
      path: ["categoryId"],
    },
  );

type DiscountFormData = z.infer<typeof discountSchema>;
type DeleteDiscountFormData = z.infer<typeof deleteDiscountSchema>;

export const DiscountsManagementPanel = ({
  categories,
  brands,
  hasActiveDiscounts,
  bulkDiscounts,
}: Props) => {
  const showNotification = useUIStore((state) => state.showNotification);
  const invalidateProducts = useInvalidateAdminProducts();
  const bulkDiscountsQuery = useAdminBulkDiscountsQuery(bulkDiscounts);
  const [isApplying, startApplyTransition] = useTransition();
  const [isDeleting, startDeleteTransition] = useTransition();

  const {
    register: registerCreate,
    handleSubmit: handleCreateSubmit,
    watch: watchCreate,
    reset: resetCreate,
    formState: { errors: createErrors },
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

  const {
    register: registerDelete,
    handleSubmit: handleDeleteSubmit,
    watch: watchDelete,
    reset: resetDelete,
    formState: { errors: deleteErrors },
  } = useForm<DeleteDiscountFormData>({
    resolver: zodResolver(deleteDiscountSchema),
    defaultValues: {
      targetType: "specific",
    },
  });

  const createTargetType = watchCreate("targetType");
  const deleteTargetType = watchDelete("targetType");

  const onApplyDiscount = (data: DiscountFormData) => {
    startApplyTransition(async () => {
      const options = {
        all: data.targetType === "all",
        categoryId:
          data.targetType === "specific" ? data.categoryId : undefined,
        brandId: data.targetType === "specific" ? data.brandId : undefined,
      };

      let endsAtDateStr: string | null = null;
      if (data.discount > 0) {
        const dateStr = `${data.year}-${data.month.padStart(2, "0")}-${data.day.padStart(2, "0")}T${data.time}`;
        endsAtDateStr = new Date(dateStr).toISOString();
      }

      const response = await bulkUpdateProductDiscount(
        options,
        data.discount,
        endsAtDateStr,
      );

      if (!response.ok) {
        showNotification(response.message, "error");
        return;
      }

      resetCreate({
        targetType: "specific",
        discount: 0,
        day: "",
        month: "",
        year: new Date().getFullYear().toString(),
        time: "23:59",
      });
      invalidateProducts();
      showNotification(response.message, "success");
    });
  };

  const onDeleteDiscount = (data: DeleteDiscountFormData) => {
    startDeleteTransition(async () => {
      const options = {
        all: data.targetType === "all",
        categoryId:
          data.targetType === "specific" ? data.categoryId : undefined,
        brandId: data.targetType === "specific" ? data.brandId : undefined,
      };

      const response = await bulkUpdateProductDiscount(options, 0, null);

      if (!response.ok) {
        showNotification(response.message, "error");
        return;
      }

      resetDelete({ targetType: "specific" });
      invalidateProducts();
      showNotification("Descuentos eliminados exitosamente.", "success");
    });
  };

  return (
    <section className="mt-8 space-y-6 animate-fade-in">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-black text-slate-900">
          Aplicar descuentos
        </h2>
        <p className="max-w-3xl text-sm leading-6 text-slate-500">
          Mantiene exactamente la misma lógica actual: puedes aplicar o limpiar
          promociones sobre toda la tienda, una categoría, una marca o la
          combinación de ambas, solo si existen productos afectados.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-md border border-slate-200 bg-white p-6 shadow-premium">
          <div className="flex items-start gap-4">
            <div className="rounded-md bg-primary-50 p-3 text-primary-700">
              <IoPricetagOutline className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-400">
                Crear promociones
              </p>
              <h3 className="mt-2 text-xl font-black text-slate-900">
                Aplicar descuentos masivos
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Mismo alcance que el modal anterior, ahora visible dentro de su
                propia subsección.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleCreateSubmit(onApplyDiscount)}
            className="mt-8 space-y-5"
          >
            <div>
              <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">
                Aplicar sobre
              </label>
              <select
                {...registerCreate("targetType")}
                className="w-full rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition-all duration-200 focus:border-primary-400 focus:bg-white focus:ring-4 focus:ring-primary-50"
              >
                <option value="specific">
                  Específicos (Categoría y/o Marca)
                </option>
                <option value="all">Toda la tienda</option>
              </select>
            </div>

            {createTargetType === "specific" && (
              <div className="grid gap-4 md:grid-cols-2 animate-fade-in">
                <div>
                  <label className="mb-2 block text-xs font-bold text-slate-600">
                    Categoría
                  </label>
                  <select
                    {...registerCreate("categoryId")}
                    className="w-full rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition-all duration-200 focus:border-primary-400 focus:bg-white focus:ring-4 focus:ring-primary-50"
                  >
                    <option value="">Cualquier categoría</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-slate-600">
                    Marca
                  </label>
                  <select
                    {...registerCreate("brandId")}
                    className="w-full rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition-all duration-200 focus:border-primary-400 focus:bg-white focus:ring-4 focus:ring-primary-50"
                  >
                    <option value="">Cualquier marca</option>
                    {brands.map((brand) => (
                      <option key={brand.id} value={brand.id}>
                        {brand.name}
                      </option>
                    ))}
                  </select>
                </div>

                {createErrors.categoryId && (
                  <span className="md:col-span-2 text-xs font-bold text-red-500">
                    {createErrors.categoryId.message}
                  </span>
                )}
              </div>
            )}

            <div className="rounded-md border border-slate-200 bg-slate-50/70 p-4">
              <div className="mb-4 flex items-center gap-2">
                <IoLayersOutline className="h-5 w-5 text-primary-600" />
                <span className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">
                  Configuración
                </span>
              </div>

              <div className="grid gap-4 md:grid-cols-[1fr,120px,1fr,120px]">
                <div className="md:col-span-4">
                  <label className="mb-2 block text-xs font-bold text-slate-600">
                    % descuento
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      {...registerCreate("discount")}
                      {...integerFieldProps}
                      className="w-full rounded-md border border-slate-200 bg-white px-4 py-3 pr-10 text-sm font-black text-red-600 outline-none transition-all duration-200 focus:border-primary-400 focus:ring-4 focus:ring-primary-50"
                    />
                    <span className="absolute right-4 top-3 text-sm font-black text-slate-400">
                      %
                    </span>
                  </div>
                  {createErrors.discount && (
                    <span className="mt-1.5 block text-xs font-bold text-red-500">
                      {createErrors.discount.message}
                    </span>
                  )}
                </div>

                <div className="md:col-span-4">
                  <label className="mb-2 block text-xs font-bold text-slate-600">
                    Vence el (Día / Mes / Año - Hora)
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    <input
                      type="number"
                      placeholder="DD"
                      {...registerCreate("day")}
                      {...dateFieldProps(31)}
                      className="w-full rounded-md border border-slate-200 bg-white px-3 py-3 text-sm font-semibold text-slate-700 outline-none transition-all focus:border-primary-400 focus:ring-4 focus:ring-primary-50"
                    />
                    <input
                      type="number"
                      placeholder="MM"
                      {...registerCreate("month")}
                      {...dateFieldProps(12)}
                      className="w-full rounded-md border border-slate-200 bg-white px-3 py-3 text-sm font-semibold text-slate-700 outline-none transition-all focus:border-primary-400 focus:ring-4 focus:ring-primary-50"
                    />
                    <input
                      type="number"
                      placeholder="YYYY"
                      {...registerCreate("year")}
                      {...integerFieldProps}
                      onInput={(e) => {
                        e.currentTarget.value = e.currentTarget.value.slice(0, 4);
                      }}
                      className="w-full rounded-md border border-slate-200 bg-white px-3 py-3 text-sm font-semibold text-slate-700 outline-none transition-all focus:border-primary-400 focus:ring-4 focus:ring-primary-50"
                    />
                    <input
                      type="time"
                      {...registerCreate("time")}
                      className="w-full rounded-md border border-slate-200 bg-white px-2 py-3 text-sm font-semibold text-slate-700 outline-none transition-all focus:border-primary-400 focus:ring-4 focus:ring-primary-50"
                    />
                  </div>
                  {(createErrors.day || createErrors.month || createErrors.year || createErrors.time) && (
                    <span className="mt-1.5 block text-xs font-bold text-red-500">
                      Verifique que la fecha y hora sean válidas.
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isApplying}
              className="inline-flex w-full items-center justify-center rounded-md bg-slate-900 px-6 py-3 text-sm font-black text-white shadow-lg shadow-slate-900/10 transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isApplying ? "Aplicando..." : "Aplicar descuentos"}
            </button>
          </form>
        </div>

        <div className="rounded-md border border-red-100 bg-white p-6 shadow-premium">
          <div className="flex items-start gap-4">
            <div className="rounded-md bg-red-50 p-3 text-red-600">
              <IoTrashOutline className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-400">
                Limpiar promociones
              </p>
              <h3 className="mt-2 text-xl font-black text-slate-900">
                Eliminar descuentos activos
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Usa el mismo filtro actual para quitar promociones por alcance.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleDeleteSubmit(onDeleteDiscount)}
            className="mt-8 space-y-5"
          >
            <div>
              <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">
                Eliminar desde
              </label>
              <select
                {...registerDelete("targetType")}
                className="w-full rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition-all duration-200 focus:border-red-400 focus:bg-white focus:ring-4 focus:ring-red-50"
              >
                <option value="specific">
                  Específicos (Categoría y/o Marca)
                </option>
                <option value="all">Toda la tienda</option>
              </select>
            </div>

            {deleteTargetType === "specific" && (
              <div className="grid gap-4 md:grid-cols-2 animate-fade-in">
                <div>
                  <label className="mb-2 block text-xs font-bold text-slate-600">
                    Categoría
                  </label>
                  <select
                    {...registerDelete("categoryId")}
                    className="w-full rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition-all duration-200 focus:border-red-400 focus:bg-white focus:ring-4 focus:ring-red-50"
                  >
                    <option value="">Cualquier categoría</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-slate-600">
                    Marca
                  </label>
                  <select
                    {...registerDelete("brandId")}
                    className="w-full rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition-all duration-200 focus:border-red-400 focus:bg-white focus:ring-4 focus:ring-red-50"
                  >
                    <option value="">Cualquier marca</option>
                    {brands.map((brand) => (
                      <option key={brand.id} value={brand.id}>
                        {brand.name}
                      </option>
                    ))}
                  </select>
                </div>

                {deleteErrors.categoryId && (
                  <span className="md:col-span-2 text-xs font-bold text-red-500">
                    {deleteErrors.categoryId.message}
                  </span>
                )}
              </div>
            )}

            <div className="rounded-md border border-red-100 bg-red-50/50 p-4">
              <p className="text-sm font-semibold leading-6 text-red-700">
                {hasActiveDiscounts
                  ? "Si el filtro no tiene productos con descuento, el sistema frenará la acción como hasta ahora."
                  : "Actualmente no hay descuentos activos, así que este panel queda bloqueado hasta que exista al menos uno."}
              </p>
            </div>

            <button
              type="submit"
              disabled={isDeleting || !hasActiveDiscounts}
              className="inline-flex w-full items-center justify-center rounded-md bg-red-600 px-6 py-3 text-sm font-black text-white shadow-lg shadow-red-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isDeleting ? "Eliminando..." : "Eliminar descuentos"}
            </button>
          </form>
        </div>
      </div>

      <div className="mt-12 animate-fade-in">
        <div className="flex flex-col gap-2 mb-6">
          <h3 className="text-xl font-black text-slate-900">
            Descuentos Programados
          </h3>
          <p className="text-sm text-slate-500">
            Historial de reglas aplicadas masivamente que aún no han vencido.
          </p>
        </div>
      <BulkDiscountTable discounts={bulkDiscountsQuery.data} />
      </div>
    </section>
  );
};
