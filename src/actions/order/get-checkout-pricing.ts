"use server";

import { z } from "zod";

import { requireAuth } from "@/lib/auth-guards";
import { resolveCheckoutPricing } from "@/lib/coupons/checkout-pricing";
import { couponCodeSchema } from "@/lib/schemas/coupon.schema";
import { productToOrderSchema } from "@/lib/schemas/order.schema";

export const getCheckoutPricing = async (
  items: unknown,
  couponCode?: string | null,
) => {
  const guard = await requireAuth();
  if (!guard.ok) return { ok: false, message: guard.message };

  const parsedItems = z.array(productToOrderSchema).safeParse(items);
  if (!parsedItems.success) {
    return { ok: false, message: "Datos de carrito inválidos" };
  }

  const parsedCoupon = couponCode
    ? couponCodeSchema.safeParse({ code: couponCode })
    : null;

  if (parsedCoupon && !parsedCoupon.success) {
    return {
      ok: false,
      message: parsedCoupon.error.issues[0]?.message ?? "Código inválido",
    };
  }

  const result = await resolveCheckoutPricing({
    userId: guard.userId,
    items: parsedItems.data,
    couponCode: parsedCoupon?.data.code ?? null,
  });

  if (!result.ok) {
    return {
      ok: false,
      message: result.message,
      summary: result.summary,
    };
  }

  return {
    ok: true,
    summary: result.summary,
  };
};
