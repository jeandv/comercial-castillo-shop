"use client";

import type { AdminCouponItem } from "@/interfaces";
import { useAdminCouponsQuery } from "@/hooks/useAdminCouponsQuery";

import { CouponFormCard } from "@/app/(shop)/admin/products/ui/CouponFormCard";
import { CouponsTable } from "@/app/(shop)/admin/products/ui/CouponsTable";

interface Props {
  product: {
    id: string;
    title: string;
  };
  coupons: AdminCouponItem[];
}

const EMPTY_COUPONS: AdminCouponItem[] = [];

export const ProductCouponsPanel = ({ product, coupons }: Props) => {
  const query = useAdminCouponsQuery({
    initialData: coupons,
    productId: product.id,
  });
  const items = query.data ?? EMPTY_COUPONS;

  return (
    <section className="mt-8 space-y-6 animate-fade-in">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-black text-slate-900">Cupones de este producto</h2>
        <p className="max-w-3xl text-sm leading-6 text-slate-500">
          Crea códigos exclusivos para este artículo. El checkout solo los aplicará si el producto no tiene una rebaja activa.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[420px_minmax(0,1fr)]">
        <CouponFormCard
          variant="product"
          categories={[]}
          brands={[]}
          product={product}
        />
        <CouponsTable
          coupons={items}
          emptyTitle="No hay cupones específicos para este producto"
          emptyDescription="Cuando crees un código aquí, aparecerá en esta tabla con su estado y cantidad de usos."
          productId={product.id}
        />
      </div>
    </section>
  );
};
