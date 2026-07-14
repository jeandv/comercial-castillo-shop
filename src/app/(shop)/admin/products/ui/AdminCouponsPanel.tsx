"use client";

import {
  IoFlashOutline,
  IoPulseOutline,
  IoShieldCheckmarkOutline,
} from "react-icons/io5";

import type { AdminCouponItem, Brand, Category } from "@/interfaces";
import { useAdminCouponsQuery } from "@/hooks/useAdminCouponsQuery";

import { CouponFormCard } from "./CouponFormCard";
import { CouponsTable } from "./CouponsTable";

interface Props {
  coupons: AdminCouponItem[];
  categories: Category[];
  brands: Brand[];
}

const EMPTY_COUPONS: AdminCouponItem[] = [];

export const AdminCouponsPanel = ({ coupons, categories, brands }: Props) => {
  const query = useAdminCouponsQuery({ initialData: coupons });
  const items = query.data ?? EMPTY_COUPONS;

  const activeCoupons = items.filter(
    (coupon) => coupon.isActive && new Date(coupon.expiresAt) > new Date(),
  ).length;
  const totalUsages = items.reduce(
    (total, coupon) => total + coupon.usageCount,
    0,
  );
  const averageDiscount =
    items.length > 0
      ? Math.round(
          items.reduce(
            (total, coupon) => total + coupon.discountPercentage,
            0,
          ) / items.length,
        )
      : 0;

  return (
    <section className="mt-8 space-y-6 animate-fade-in">
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-md border border-slate-200 bg-white p-5 shadow-premium">
          <div className="flex items-center gap-3">
            <div className="rounded-md bg-primary-50 p-3 text-primary-700">
              <IoPulseOutline className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">
                Activos
              </p>
              <p className="text-3xl font-black text-slate-900">
                {activeCoupons}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-md border border-slate-200 bg-white p-5 shadow-premium">
          <div className="flex items-center gap-3">
            <div className="rounded-md bg-emerald-50 p-3 text-emerald-700">
              <IoFlashOutline className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">
                Usos totales
              </p>
              <p className="text-3xl font-black text-slate-900">
                {totalUsages}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-md border border-slate-200 bg-white p-5 shadow-premium">
          <div className="flex items-center gap-3">
            <div className="rounded-md bg-amber-50 p-3 text-amber-700">
              <IoShieldCheckmarkOutline className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">
                Descuento medio
              </p>
              <p className="text-3xl font-black text-slate-900">
                {averageDiscount}%
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[460px_minmax(0,1fr)]">
        <CouponFormCard
          variant="catalog"
          categories={categories}
          brands={brands}
        />
        <CouponsTable
          coupons={items}
          emptyTitle="Todavía no hay cupones"
          emptyDescription="Crea el primer código para habilitar descuentos manuales en checkout."
        />
      </div>
    </section>
  );
};
