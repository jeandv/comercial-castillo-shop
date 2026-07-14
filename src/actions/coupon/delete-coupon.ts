"use server";

import { revalidatePath } from "next/cache";

import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guards";

export const deleteCoupon = async (couponId: string) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  try {
    const existingCoupon = await prisma.coupon.findUnique({
      where: { id: couponId },
      select: {
        id: true,
        code: true,
        product: {
          select: {
            slug: true,
          },
        },
      },
    });

    if (!existingCoupon) {
      return { ok: false, message: "Cupón no encontrado" };
    }

    await prisma.coupon.delete({
      where: { id: couponId },
    });

    revalidatePath("/admin/products");
    revalidatePath("/checkout");

    if (existingCoupon.product?.slug) {
      revalidatePath(`/admin/product/${existingCoupon.product.slug}`);
    }

    return {
      ok: true,
      message: `Cupón ${existingCoupon.code} eliminado definitivamente`,
    };
  } catch (error) {
    console.error("[deleteCoupon]", error);
    return {
      ok: false,
      message: "No se pudo eliminar el cupón",
    };
  }
};
