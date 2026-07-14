"use server";

import prisma from "@/lib/prisma";

export interface SearchSuggestion {
  id: string;
  title: string;
  slug: string;
  price: number;
  discount: number | null;
  discountEndsAt: Date | null;
  image: string;
  categoryName: string | null;
  brandName: string | null;
}

export const getSearchSuggestions = async (
  query: string
): Promise<SearchSuggestion[]> => {
  if (!query || query.trim().length < 2) return [];

  try {
    const products = await prisma.product.findMany({
      take: 6,
      where: {
        isActive: true,
        OR: [
          { title: { contains: query, mode: "insensitive" } },
          { tags: { hasSome: [query.toLowerCase()] } },
          { brand: { name: { contains: query, mode: "insensitive" } } },
          { category: { name: { contains: query, mode: "insensitive" } } },
        ],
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
      orderBy: { title: "asc" },
    });

    return products.map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      price: p.price,
      discount: p.discount,
      discountEndsAt: p.discountEndsAt,
      image: p.ProductImage[0]?.url ?? "",
      categoryName: p.category?.name ?? null,
      brandName: p.brand?.name ?? null,
    }));
  } catch {
    return [];
  }
};
