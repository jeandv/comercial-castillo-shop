"use server";

import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guards";
import { mapAdminCoupon } from "@/lib/coupons/map-admin-coupon";
import type { AdminCouponItem } from "@/interfaces";

type GetAdminCouponsResult =
  | { ok: true; coupons: AdminCouponItem[] }
  | { ok: false; message: string };

interface GetAdminCouponsOptions {
  productId?: string;
}

export async function getAdminCoupons(
  options: GetAdminCouponsOptions = {},
): Promise<GetAdminCouponsResult> {
  const guard = await requireAdmin();
  if (!guard.ok) return guard;

  try {
    const coupons = await prisma.coupon.findMany({
      where: options.productId ? { productId: options.productId } : undefined,
      orderBy: [
        { isActive: "desc" },
        { expiresAt: "asc" },
        { createdAt: "desc" },
      ],
      include: {
        category: { select: { id: true, name: true } },
        brand: { select: { id: true, name: true } },
        product: { select: { id: true, title: true } },
        _count: { select: { usages: true } },
      },
    });

    return {
      ok: true,
      coupons: coupons.map(mapAdminCoupon),
    };
  } catch (error) {
    console.error("[getAdminCoupons]", error);
    return { ok: false, message: "No se pudieron cargar los cupones" };
  }
}
