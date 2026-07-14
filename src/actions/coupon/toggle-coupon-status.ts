"use server";

import { revalidatePath } from "next/cache";

import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guards";
import { notifyUsersAboutCoupon } from "@/actions/notification/notify-coupon";

export const toggleCouponStatus = async (couponId: string) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  try {
    const existingCoupon = await prisma.coupon.findUnique({
      where: { id: couponId },
      select: {
        id: true,
        isActive: true,
        code: true,
        discountPercentage: true,
        targetType: true,
        category: { select: { name: true } },
        brand: { select: { name: true } },
        product: {
          select: {
            slug: true,
            title: true,
          },
        },
      },
    });

    if (!existingCoupon) {
      return { ok: false, message: "Cupón no encontrado" };
    }

    const willBeActive = !existingCoupon.isActive;

    await prisma.coupon.update({
      where: { id: couponId },
      data: {
        isActive: willBeActive,
      },
    });

    // Si el cupón se está ACTIVANDO, notificamos a todos los usuarios
    if (willBeActive) {
      let scopeLabel = "todos los productos";
      if (existingCoupon.targetType === "CATEGORY" && existingCoupon.category) {
        scopeLabel = `la categoría ${existingCoupon.category.name}`;
      } else if (existingCoupon.targetType === "BRAND" && existingCoupon.brand) {
        scopeLabel = `la marca ${existingCoupon.brand.name}`;
      } else if (existingCoupon.targetType === "PRODUCT" && existingCoupon.product) {
        scopeLabel = existingCoupon.product.title;
      } else if (
        existingCoupon.targetType === "CATEGORY_AND_BRAND" &&
        existingCoupon.category &&
        existingCoupon.brand
      ) {
        scopeLabel = `${existingCoupon.category.name} - ${existingCoupon.brand.name}`;
      }

      // Fire & forget — no bloqueamos la respuesta del admin
      notifyUsersAboutCoupon(
        existingCoupon.id,
        existingCoupon.code,
        existingCoupon.discountPercentage,
        scopeLabel,
      ).catch((err) => console.error("[toggleCouponStatus] notify error:", err));
    }

    revalidatePath("/admin/products");
    revalidatePath("/checkout");

    if (existingCoupon.product?.slug) {
      revalidatePath(`/admin/product/${existingCoupon.product.slug}`);
    }

    return {
      ok: true,
      message: willBeActive
        ? "Cupón activado"
        : "Cupón desactivado",
    };
  } catch (error) {
    console.error("[toggleCouponStatus]", error);
    return {
      ok: false,
      message: "No se pudo actualizar el cupón",
    };
  }
};

