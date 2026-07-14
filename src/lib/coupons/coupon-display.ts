import type { AdminCouponItem } from "@/interfaces";

export const getCouponScopeLabel = (coupon: AdminCouponItem) => {
  switch (coupon.targetType) {
    case "ALL":
      return "Toda la tienda";
    case "CATEGORY":
      return coupon.category?.name ?? "Categoría";
    case "BRAND":
      return coupon.brand?.name ?? "Marca";
    case "CATEGORY_AND_BRAND":
      return `${coupon.category?.name ?? "Categoría"} ${coupon.brand?.name ?? "Marca"}`;
    case "PRODUCT":
      return coupon.product?.name ?? "Producto";
    default:
      return "Cupón";
  }
};

export const getCouponStatus = (coupon: AdminCouponItem) => {
  if (!coupon.isActive) {
    return {
      label: "Inactivo",
      className: "bg-slate-100 text-slate-500 border-slate-200",
    };
  }

  if (new Date(coupon.expiresAt) <= new Date()) {
    return {
      label: "Vencido",
      className: "bg-amber-50 text-amber-700 border-amber-200",
    };
  }

  return {
    label: "Activo",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  };
};
