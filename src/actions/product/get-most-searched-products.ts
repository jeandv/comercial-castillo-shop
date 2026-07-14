"use server";

import prisma from "@/lib/prisma";

export interface MostSearchedProduct {
  id: string;
  title: string;
  slug: string;
  price: number;
  discount: number | null;
  discountEndsAt: Date | null;
  image: string;
  totalSold: number;
}

export const getMostSearchedProducts = async (
  take = 5
): Promise<MostSearchedProduct[]> => {
  try {
    const products = await prisma.product.findMany({
      take,
      where: { isActive: true },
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
        _count: {
          select: { OrderItem: true },
        },
      },
      orderBy: {
        OrderItem: { _count: "desc" },
      },
    });

    return products.map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      price: p.price,
      discount: p.discount,
      discountEndsAt: p.discountEndsAt,
      image: p.ProductImage[0]?.url ?? "",
      totalSold: p._count.OrderItem,
    }));
  } catch {
    return [];
  }
};
