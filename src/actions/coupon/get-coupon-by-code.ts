"use server";

import prisma from "@/lib/prisma";

export const getCouponByCode = async (code: string) => {
  try {
    const coupon = await prisma.coupon.findUnique({
      where: { code },
      select: {
        code: true,
        discountPercentage: true,
        targetType: true,
      }
    });

    if (!coupon) return { ok: false };

    return {
      ok: true,
      coupon
    };
  } catch (error) {
    return { ok: false };
  }
};
