"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  IoLayersOutline,
  IoPricetagOutline,
  IoSparklesOutline,
} from "react-icons/io5";

import { useCreateCouponMutation } from "@/hooks/useAdminCouponsQuery";
import { useUIStore } from "@/store";
import {
  couponFormSchema,
  type CouponFormData,
} from "@/lib/schemas/coupon.schema";

type Option = {
  id: string;
  name: string;
};

interface Props {
  variant: "catalog" | "product";
  categories: Option[];
  brands: Option[];
  product?: {
    id: string;
    title: string;
  };
}

const integerFieldProps = {
  inputMode: "numeric" as const,
  pattern: "[0-9]*",
  onKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (["e", "E", "+", "-", "."].includes(event.key)) {
      event.preventDefault();
    }
  },
  onInput: (event: React.FormEvent<HTMLInputElement>) => {
    event.currentTarget.value = event.currentTarget.value.replace(
      /[^0-9]/g,
      "",
    );
  },
};

const catalogDefaults: CouponFormData = {
  code: "",
  discountPercentage: 10,
  day: "",
  month: "",
  year: new Date().getFullYear().toString(),
  time: "23:59",
  maxUsesPerUser: 1,
  targetType: "ALL",
  categoryId: "",
  brandId: "",
  productId: "",
  isWelcome: false,
};

export const CouponFormCard = ({
  variant,
  categories,
  brands,
  product,
}: Props) => {
  const showNotification = useUIStore((state) => state.showNotification);
  const createMutation = useCreateCouponMutation(product?.id);

  const productDefaults: CouponFormData = {
    ...catalogDefaults,
    targetType: "PRODUCT",
    productId: product?.id ?? "",
  };

  const defaultValues =
    variant === "product" ? productDefaults : catalogDefaults;

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors },
  } = useForm<CouponFormData>({
    resolver: zodResolver(couponFormSchema),
    defaultValues,
  });

  const targetType = watch("targetType");
  const isWelcome = watch("isWelcome");

  if (isWelcome && watch("maxUsesPerUser") !== 1) {
    setValue("maxUsesPerUser", 1);
  }

  const onSubmit = async (data: CouponFormData) => {
    try {
      const response = await createMutation.mutateAsync({
        ...data,
        code: data.code.toUpperCase(),
        day: data.day,
        month: data.month,
        year: data.year,
        time: data.time,
        productId: variant === "product" ? product?.id : data.productId,
        targetType: variant === "product" ? "PRODUCT" : data.targetType,
      });

      reset(variant === "product" ? productDefaults : catalogDefaults);
      showNotification(response.message, "success");
    } catch (error) {
      showNotification(
        error instanceof Error ? error.message : "No se pudo crear el cupón",
        "error",
      );
    }
  };

  const showCategorySelect =
    variant === "catalog" &&
    (targetType === "CATEGORY" || targetType === "CATEGORY_AND_BRAND");
  const showBrandSelect =
    variant === "catalog" &&
    (targetType === "BRAND" || targetType === "CATEGORY_AND_BRAND");

  return (
    <div className="relative overflow-hidden rounded-md border border-slate-200 bg-white shadow-premium">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary-500 via-emerald-500 to-amber-400" />
      <div className="absolute -right-16 -top-14 h-36 w-36 rounded-full bg-primary-100/60 blur-3xl" />
      <div className="absolute -left-10 bottom-0 h-24 w-24 rounded-full bg-amber-100/70 blur-2xl" />

      <div className="relative p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary-200 bg-primary-50 px-3 py-1 text-[11px] font-black uppercase tracking-[0.18em] text-primary-700">
              <IoSparklesOutline className="h-4 w-4" />
              Cupón inteligente
            </span>
            <h3 className="mt-4 text-2xl font-black text-slate-900">
              {variant === "product"
                ? "Crear cupón para este producto"
                : "Crear cupón para checkout"}
            </h3>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              {variant === "product"
                ? `Este cupón solo impactará a ${product?.title ?? "este producto"} y nunca se combinará con rebajas activas.`
                : "Define un código único, porcentaje, duración y el alcance exacto del descuento para el checkout."}
            </p>
          </div>

          <div className="hidden rounded-md border border-slate-200 bg-slate-50 p-3 text-slate-500 sm:block">
            <IoPricetagOutline className="h-6 w-6" />
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">
                Código
              </label>
              <input
                type="text"
                maxLength={24}
                {...register("code")}
                onInput={(event) => {
                  event.currentTarget.value = event.currentTarget.value
                    .toUpperCase()
                    .replace(/[^A-Z0-9]/g, "");
                }}
                placeholder="VIP25"
                className="w-full rounded-md border border-slate-200 bg-slate-50 px-4 py-3 font-mono text-sm font-bold uppercase tracking-[0.2em] text-slate-800 outline-none transition-all duration-200 focus:border-primary-400 focus:bg-white focus:ring-4 focus:ring-primary-50"
              />
              {errors.code && (
                <span className="mt-1.5 block text-xs font-bold text-red-500">
                  {errors.code.message}
                </span>
              )}
            </div>

            <div>
              <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">
                % descuento
              </label>
              <div className="relative">
                <input
                  type="number"
                  {...register("discountPercentage")}
                  {...integerFieldProps}
                  className="w-full rounded-md border border-slate-200 bg-slate-50 px-4 py-3 pr-10 text-sm font-black text-emerald-700 outline-none transition-all duration-200 focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-50"
                />
                <span className="absolute right-4 top-3 text-sm font-black text-slate-400">
                  %
                </span>
              </div>
              {errors.discountPercentage && (
                <span className="mt-1.5 block text-xs font-bold text-red-500">
                  {errors.discountPercentage.message}
                </span>
              )}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">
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
                <span className="mt-1.5 block text-xs font-bold text-red-500">
                  Verifique que la fecha y hora sean válidas.
                </span>
              )}
            </div>

            <div>
              <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">
                Usos por user
              </label>
              <input
                type="number"
                {...register("maxUsesPerUser")}
                {...integerFieldProps}
                disabled={isWelcome}
                className="w-full rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-black text-slate-700 outline-none transition-all duration-200 focus:border-primary-400 focus:bg-white focus:ring-4 focus:ring-primary-50 disabled:opacity-50"
              />
              {errors.maxUsesPerUser && (
                <span className="mt-1.5 block text-xs font-bold text-red-500">
                  {errors.maxUsesPerUser.message}
                </span>
              )}
            </div>

            <div className="md:col-span-2 flex items-center gap-3 rounded-md border border-amber-200 bg-amber-50 p-4">
              <input
                type="checkbox"
                id="isWelcome"
                {...register("isWelcome")}
                className="h-5 w-5 rounded border-amber-300 text-amber-600 focus:ring-amber-500"
              />
              <div className="flex flex-col">
                <label htmlFor="isWelcome" className="text-sm font-bold text-amber-900 cursor-pointer">
                  Cupón de Bienvenida
                </label>
                <span className="text-xs text-amber-700">Solo puede existir un cupón activo de este tipo. Se le notificará a los solo a los nuevos usuarios a partir de ahora.</span>
              </div>
            </div>
          </div>

          {variant === "catalog" ? (
            <div className="rounded-md border border-slate-200 bg-slate-50/80 p-4">
              <div className="mb-4 flex items-center gap-2">
                <IoLayersOutline className="h-5 w-5 text-primary-600" />
                <span className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">
                  Alcance del cupón
                </span>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className="mb-2 block text-xs font-bold text-slate-600">
                    Aplicar sobre
                  </label>
                  <select
                    {...register("targetType")}
                    className="w-full rounded-md border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition-all duration-200 focus:border-primary-400 focus:ring-4 focus:ring-primary-50"
                  >
                    <option value="ALL">Toda la tienda</option>
                    <option value="CATEGORY">Solo una categoría</option>
                    <option value="BRAND">Solo una marca</option>
                    <option value="CATEGORY_AND_BRAND">
                      Categoría + marca
                    </option>
                  </select>
                </div>

                {showCategorySelect && (
                  <div className="animate-fade-in">
                    <label className="mb-2 block text-xs font-bold text-slate-600">
                      Categoría
                    </label>
                    <select
                      {...register("categoryId")}
                      className="w-full rounded-md border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition-all duration-200 focus:border-primary-400 focus:ring-4 focus:ring-primary-50"
                    >
                      <option value="">Selecciona una categoría</option>
                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                    {errors.categoryId && (
                      <span className="mt-1.5 block text-xs font-bold text-red-500">
                        {errors.categoryId.message}
                      </span>
                    )}
                  </div>
                )}

                {showBrandSelect && (
                  <div className="animate-fade-in">
                    <label className="mb-2 block text-xs font-bold text-slate-600">
                      Marca
                    </label>
                    <select
                      {...register("brandId")}
                      className="w-full rounded-md border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition-all duration-200 focus:border-primary-400 focus:ring-4 focus:ring-primary-50"
                    >
                      <option value="">Selecciona una marca</option>
                      {brands.map((brand) => (
                        <option key={brand.id} value={brand.id}>
                          {brand.name}
                        </option>
                      ))}
                    </select>
                    {errors.brandId && (
                      <span className="mt-1.5 block text-xs font-bold text-red-500">
                        {errors.brandId.message}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-md border border-emerald-200 bg-emerald-50/80 p-4 text-sm text-emerald-800">
              <span className="block text-[11px] font-black uppercase tracking-[0.18em] text-emerald-700">
                Alcance bloqueado
              </span>
              <p className="mt-2 font-semibold leading-6">
                Este cupón quedará enlazado exclusivamente al producto actual y
                se validará solo en checkout.
              </p>
              <input
                type="hidden"
                {...register("targetType")}
                value="PRODUCT"
              />
              <input
                type="hidden"
                {...register("productId")}
                value={product?.id ?? ""}
              />
            </div>
          )}

          <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-6 text-slate-400">
              {isWelcome 
                ? "Este cupón de bienvenida SÍ aplica sobre productos con descuentos activos." 
                : "No aplica en productos con descuentos."}
            </p>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="inline-flex items-center justify-center rounded-md bg-slate-900 px-6 py-3 text-sm font-black text-white shadow-lg shadow-slate-900/10 transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {createMutation.isPending ? "Guardando..." : "Crear cupón"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
