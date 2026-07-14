"use server";

import prisma from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { unstable_noStore as noStore } from "next/cache";
interface PaginationOptions {
  page?: number;
  take?: number;
  categoryId?: string;
  categoryIds?: string[];
  brandId?: string;
  brandIds?: string[];
  brandName?: string;
  query?: string;
  sort?: string;
  includeInactive?: boolean;
  minPrice?: number;
  maxPrice?: number;
  discountOnly?: boolean;
}


export const getPaginatedProductsWithImages = async (options: PaginationOptions) => {

  let {
    page = 1,
    take = 12,
    categoryId,
    categoryIds,
    brandId,
    brandIds,
    brandName,
    query,
    sort,
    includeInactive = false,
    minPrice,
    maxPrice,
    discountOnly = false,
  } = options;

  if (isNaN(Number(page))) page = 1;
  if (page < 1) page = 1;

  try {
    const now = new Date();
    const whereCondition: Prisma.ProductWhereInput = {
      ...(categoryId && { categoryId }),
      ...(categoryIds?.length && { categoryId: { in: categoryIds } }),
      // brandId: UUID exact match (used by existing brand pages)
      ...(brandId && { brandId }),
      ...(brandIds?.length && { brandId: { in: brandIds } }),
      // brandName: text search by name (used by advanced search filter)
      ...(brandName && {
        brand: { name: { contains: brandName, mode: 'insensitive' as const } },
      }),
      ...(!includeInactive && { isActive: true }),
      ...(discountOnly && {
        discount: { gt: 0 },
        discountEndsAt: { gt: now },
      }),
      ...(minPrice !== undefined || maxPrice !== undefined
        ? {
            price: {
              ...(minPrice !== undefined && { gte: minPrice }),
              ...(maxPrice !== undefined && { lte: maxPrice }),
            },
          }
        : {}),
      ...(query && {
        OR: [
          { title: { contains: query, mode: 'insensitive' as const } },
          { description: { contains: query, mode: 'insensitive' as const } },
          { category: { name: { contains: query, mode: 'insensitive' as const } } },
          { brand: { name: { contains: query, mode: 'insensitive' as const } } },
          { tags: { hasSome: [query] } },
        ],
      }),
    };

    // 1. Obtener los productos
    const products = await prisma.product.findMany({
      take: take,
      skip: (page - 1) * take,
      include: {
        ProductImage: {
          take: 2,
          select: {
            url: true,
          },
        },
        category: {
          select: {
            name: true,
          }
        },
        brand: {
          select: {
            name: true,
          }
        },
        _count: {
          select: {
            OrderItem: true,
          }
        }
      },
      where: whereCondition,
      orderBy: {
        ...(sort === 'low-price' && { price: 'asc' }),
        ...(sort === 'high-price' && { price: 'desc' }),
        ...(sort === 'low-stock' && { inStock: 'asc' }),
        ...(sort === 'high-stock' && { inStock: 'desc' }),
        ...(sort === 'newest' && { createdAt: 'desc' }),
        ...(sort === 'oldest' && { createdAt: 'asc' }),
        ...(!sort && { price: 'desc' }),
      }
    });

    // 2. Obtener el total de páginas
    const totalCount = await prisma.product.count({
      where: whereCondition,
    });

    const totalPages = Math.ceil(totalCount / take);

    return {
      currentPage: page,
      totalPages: totalPages,
      products: products.map((product) => ({
        ...product,
        images: product.ProductImage.map((image) => image.url),
        brand: product.brand,
      })),
    };
  } catch (error) {
    throw new Error("No se pudo cargar los productos");
  }
};
