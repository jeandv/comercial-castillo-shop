"use server";

import prisma from "@/lib/prisma";

export interface SaleProduct {
  id: string;
  title: string;
  slug: string;
  price: number;
  discount: number;
  discountEndsAt: Date;
  image: string;
  categoryName: string | null;
  brandName: string | null;
}

export const getProductsOnSale = async (
  take = 8
): Promise<SaleProduct[]> => {
  const now = new Date();

  try {
    const products = await prisma.product.findMany({
      take,
      where: {
        isActive: true,
        discount: { gt: 0 },
        discountEndsAt: { gt: now },
      },
      select: {
        id: true,
        title: true,
        slug: true,
        price: true,
        discount: true,
        discountEndsAt: true,
        ProductImage: {
          take: 1,
          select: { url: true },
        },
        category: { select: { name: true } },
        brand: { select: { name: true } },
      },
      // menor descuento primero → mayor descuento al final
      orderBy: { discount: "asc" },
    });

    return products
      .filter((p) => p.discount !== null && p.discountEndsAt !== null)
      .map((p) => ({
        id: p.id,
        title: p.title,
        slug: p.slug,
        price: p.price,
        discount: p.discount as number,
        discountEndsAt: p.discountEndsAt as Date,
        image: p.ProductImage[0]?.url ?? "",
        categoryName: p.category?.name ?? null,
        brandName: p.brand?.name ?? null,
      }));
  } catch {
    return [];
  }
};
