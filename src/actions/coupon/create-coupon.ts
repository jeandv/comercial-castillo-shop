"use server";

import { revalidatePath } from "next/cache";

import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guards";
import { couponFormSchema } from "@/lib/schemas/coupon.schema";

export const createCoupon = async (input: unknown) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  const parsed = couponFormSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Datos de cupón inválidos",
    };
  }

  const data = parsed.data;

  try {
    if (data.isWelcome) {
      const existingWelcome = await prisma.coupon.findFirst({
        where: { isWelcome: true },
      });
      if (existingWelcome) {
        return {
          ok: false,
          message: "Ya existe un cupón de bienvenida. Elimínalo para crear uno nuevo.",
        };
      }
    }

    if (data.targetType !== "ALL") {
      const productCount = await prisma.product.count({
        where: {
          ...(data.targetType === "CATEGORY" && data.categoryId
            ? { categoryId: data.categoryId }
            : {}),
          ...(data.targetType === "BRAND" && data.brandId
            ? { brandId: data.brandId }
            : {}),
          ...(data.targetType === "CATEGORY_AND_BRAND" && data.categoryId && data.brandId
            ? { categoryId: data.categoryId, brandId: data.brandId }
            : {}),
          ...(data.targetType === "PRODUCT" && data.productId
            ? { id: data.productId }
            : {}),
        },
      });

      if (productCount === 0) {
        return {
          ok: false,
          message: "No existen productos creados con esta combinación. No se creó ningún cupón.",
        };
      }
    }

    const coupon = await prisma.coupon.create({
      data: {
        code: data.code,
        discountPercentage: data.discountPercentage,
        expiresAt: new Date(`${data.year}-${data.month.padStart(2, "0")}-${data.day.padStart(2, "0")}T${data.time}`),
        maxUsesPerUser: data.isWelcome ? 1 : data.maxUsesPerUser,
        targetType: data.targetType,
        isWelcome: data.isWelcome,
        categoryId:
          data.targetType === "CATEGORY" ||
          data.targetType === "CATEGORY_AND_BRAND"
            ? data.categoryId || null
            : null,
        brandId:
          data.targetType === "BRAND" ||
          data.targetType === "CATEGORY_AND_BRAND"
            ? data.brandId || null
            : null,
        productId: data.targetType === "PRODUCT" ? data.productId || null : null,
      },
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

    revalidatePath("/admin/products");
    revalidatePath("/checkout");

    if (coupon.product?.slug) {
      revalidatePath(`/admin/product/${coupon.product.slug}`);
    }

    return {
      ok: true,
      couponId: coupon.id,
      code: coupon.code,
      message: `Cupón ${coupon.code} creado correctamente`,
    };
  } catch (error: any) {
    if (error?.code === "P2002") {
      return {
        ok: false,
        message: "Ese código de cupón ya existe",
      };
    }

    console.error("[createCoupon]", error);
    return {
      ok: false,
      message: "No se pudo crear el cupón",
    };
  }
};
