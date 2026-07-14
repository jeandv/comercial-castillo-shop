"use server";

import prisma from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

interface FilterOptionsInput {
  query?: string;
  categoryId?: string;
  categoryIds?: string[];
  brandId?: string;
  brandIds?: string[];
  minPrice?: number;
  maxPrice?: number;
  discountOnly?: boolean;
}

export interface ProductFilterOption {
  id: string;
  name: string;
  count: number;
}

export interface ProductFilterOptions {
  brands: ProductFilterOption[];
  categories: ProductFilterOption[];
  discountCount: number;
}

const buildBaseWhere = ({
  query,
  categoryId,
  brandId,
}: Pick<FilterOptionsInput, "query" | "categoryId" | "brandId">): Prisma.ProductWhereInput => ({
  isActive: true,
  ...(categoryId && { categoryId }),
  ...(brandId && { brandId }),
  ...(query && {
    OR: [
      { title: { contains: query, mode: "insensitive" } },
      { description: { contains: query, mode: "insensitive" } },
      { category: { name: { contains: query, mode: "insensitive" } } },
      { brand: { name: { contains: query, mode: "insensitive" } } },
      { tags: { hasSome: [query] } },
    ],
  }),
});

const buildScopedWhere = ({
  query,
  categoryId,
  categoryIds,
  brandId,
  brandIds,
  minPrice,
  maxPrice,
  discountOnly,
}: FilterOptionsInput): Prisma.ProductWhereInput => {
  const now = new Date();

  return {
    ...buildBaseWhere({ query, categoryId, brandId }),
    ...(categoryIds?.length && { categoryId: { in: categoryIds } }),
    ...(brandIds?.length && { brandId: { in: brandIds } }),
    ...(minPrice !== undefined || maxPrice !== undefined
      ? {
          price: {
            ...(minPrice !== undefined && { gte: minPrice }),
            ...(maxPrice !== undefined && { lte: maxPrice }),
          },
        }
      : {}),
    ...(discountOnly && {
      discount: { gt: 0 },
      discountEndsAt: { gt: now },
    }),
  };
};

export const getProductFilterOptions = async (
  input: FilterOptionsInput,
): Promise<ProductFilterOptions> => {
  const baseWhere = buildBaseWhere(input);
  const scopedWhere = buildScopedWhere(input);
  const now = new Date();

  const [brandGroups, categoryGroups, discountCount] = await Promise.all([
    prisma.product.groupBy({
      by: ["brandId"],
      where: {
        ...baseWhere,
        brandId: { not: null },
      },
      _count: { _all: true },
    }),
    prisma.product.groupBy({
      by: ["categoryId"],
      where: {
        ...baseWhere,
        categoryId: { not: null },
      },
      _count: { _all: true },
    }),
    prisma.product.count({
      where: {
        ...scopedWhere,
        discount: { gt: 0 },
        discountEndsAt: { gt: now },
      },
    }),
  ]);

  const [brands, categories] = await Promise.all([
    prisma.brand.findMany({
      where: {
        id: { in: brandGroups.map((group) => group.brandId).filter(Boolean) as string[] },
        isActive: true,
      },
      select: { id: true, name: true, order: true },
      orderBy: [{ order: "asc" }, { name: "asc" }],
    }),
    prisma.category.findMany({
      where: {
        id: { in: categoryGroups.map((group) => group.categoryId).filter(Boolean) as string[] },
        isActive: true,
      },
      select: { id: true, name: true, order: true },
      orderBy: [{ order: "asc" }, { name: "asc" }],
    }),
  ]);

  const brandCounts = new Map(
    brandGroups
      .filter((group) => group.brandId)
      .map((group) => [group.brandId as string, group._count._all]),
  );
  const categoryCounts = new Map(
    categoryGroups
      .filter((group) => group.categoryId)
      .map((group) => [group.categoryId as string, group._count._all]),
  );

  return {
    brands: brands.map(({ id, name }) => ({
      id,
      name,
      count: brandCounts.get(id) ?? 0,
    })),
    categories: categories.map(({ id, name }) => ({
      id,
      name,
      count: categoryCounts.get(id) ?? 0,
    })),
    discountCount,
  };
};
