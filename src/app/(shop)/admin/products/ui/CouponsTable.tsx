"use client";

import clsx from "clsx";
import { IoTimeOutline } from "react-icons/io5";

import type { AdminCouponItem } from "@/interfaces";
import { currencyFormat } from "@/utils";
import {
  getCouponScopeLabel,
  getCouponStatus,
} from "@/lib/coupons/coupon-display";
import { useAdminCouponsQuery } from "@/hooks/useAdminCouponsQuery";

import { CouponStatusButton } from "./CouponStatusButton";
import { DeleteCouponButton } from "./DeleteCouponButton";

interface Props {
  coupons: AdminCouponItem[];
  emptyTitle: string;
  emptyDescription: string;
  productId?: string;
}

const EMPTY_COUPONS: AdminCouponItem[] = [];

export const CouponsTable = ({
  coupons,
  emptyTitle,
  emptyDescription,
  productId,
}: Props) => {
  const query = useAdminCouponsQuery({
    initialData: coupons,
    productId,
  });
  const items = query.data ?? EMPTY_COUPONS;

  if (items.length === 0) {
    return (
      <div className="rounded-md border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-sm">
        <h4 className="text-lg font-black text-slate-900">{emptyTitle}</h4>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          {emptyDescription}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-premium">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
        <div>
          <h4 className="text-lg font-black text-slate-900">Cupones creados</h4>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
            Control en tiempo real para checkout
          </p>
        </div>
        <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-black uppercase tracking-[0.14em] text-slate-500">
          {items.length} registros
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-slate-50/70">
            <tr>
              <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">
                Código
              </th>
              <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">
                Alcance
              </th>
              <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">
                Reglas
              </th>
              <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">
                Estado
              </th>
              <th className="px-5 py-4 text-right text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">
                Acción
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {items.map((coupon, index) => {
              const status = getCouponStatus(coupon);
              const scopeLabel = getCouponScopeLabel(coupon);

              return (
                <tr
                  key={coupon.id}
                  className={clsx(
                    "transition-colors duration-200 hover:bg-slate-50/70",
                    index % 2 === 0 ? "bg-white" : "bg-slate-50/20",
                  )}
                >
                  <td className="px-5 py-5 align-top">
                    <div className="flex flex-col gap-1">
                      <span className="font-mono text-sm font-black uppercase tracking-[0.2em] text-slate-900">
                        {coupon.code}
                      </span>
                      <span className="text-xs font-semibold text-slate-400">
                        {coupon.discountPercentage}% OFF
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-5 align-top">
                    <div className="max-w-[220px] flex flex-col items-start gap-2">
                      {coupon.isWelcome && (
                        <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-[0.14em] text-amber-700">
                          Bienvenida
                        </span>
                      )}
                      <span className="inline-flex rounded-full border border-primary-200 bg-primary-50 px-3 py-1 text-[11px] font-black uppercase tracking-[0.14em] text-primary-700">
                        {scopeLabel}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-5 align-top">
                    <div className="space-y-1.5 text-sm text-slate-600">
                      <div className="flex items-center gap-2">
                        <IoTimeOutline className="h-4 w-4 text-slate-400" />
                        <span>
                          Vence{" "}
                          {new Date(coupon.expiresAt).toLocaleDateString(
                            "es-ES",
                          )}{" "}
                          <br />
                          {new Date(coupon.expiresAt).toLocaleTimeString(
                            "en-US",
                            {
                              hour: "numeric",
                              minute: "2-digit",
                              hour12: true,
                            },
                          )}
                        </span>
                      </div>
                      <div className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
                        {coupon.maxUsesPerUser} uso
                        {coupon.maxUsesPerUser > 1 ? "s" : ""} por user
                      </div>
                      <div className="text-xs font-semibold text-emerald-700">
                        {coupon.usageCount} uso
                        {coupon.usageCount !== 1 ? "s" : ""} registrado
                        {coupon.usageCount !== 1 ? "s" : ""}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-5 align-top">
                    <span
                      className={clsx(
                        "inline-flex rounded-full border px-3 py-1 text-[11px] font-black uppercase tracking-[0.16em]",
                        status.className,
                      )}
                    >
                      {status.label}
                    </span>
                  </td>
                  <td className="px-5 py-5 align-top text-right">
                    <div className="flex items-center justify-end gap-2">
                      {!coupon.isWelcome && (
                        <CouponStatusButton
                          couponId={coupon.id}
                          isActive={coupon.isActive}
                          productId={productId}
                        />
                      )}
                      <DeleteCouponButton
                        couponId={coupon.id}
                        couponCode={coupon.code}
                        productId={productId}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
