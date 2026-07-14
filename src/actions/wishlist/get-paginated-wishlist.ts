'use server';

import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-guards';

import type { WishlistProduct } from './get-wishlist';

type GetPaginatedWishlistResult =
  | { ok: true; items: WishlistProduct[]; totalPages: number; currentPage: number }
  | { ok: false; message: string };

interface Options {
  page?: number;
  take?: number;
}

export async function getPaginatedWishlist(options: Options = {}): Promise<GetPaginatedWishlistResult> {
  const guard = await requireAuth();
  if (!guard.ok) return guard;

  let { page = 1, take = 9 } = options;

  if (isNaN(Number(page)) || page < 1) page = 1;
  if (isNaN(Number(take)) || take < 1) take = 9;

  try {
    const [totalCount, items] = await Promise.all([
      prisma.wishlistItem.count({
        where: { userId: guard.userId },
      }),
      prisma.wishlistItem.findMany({
        where: { userId: guard.userId },
        orderBy: { createdAt: 'desc' },
        take,
        skip: (page - 1) * take,
        select: {
          createdAt: true,
          product: {
            select: {
              id: true,
              slug: true,
              title: true,
              price: true,
              ProductImage: {
                select: { url: true },
                take: 1,
                orderBy: { id: 'asc' },
              },
            },
          },
        },
      }),
    ]);

    const totalPages = Math.max(1, Math.ceil(totalCount / take));

    return {
      ok: true,
      currentPage: page,
      totalPages,
      items: items.map((i) => ({
        id: i.product.id,
        slug: i.product.slug,
        title: i.product.title,
        price: i.product.price,
        image: i.product.ProductImage[0]?.url ?? null,
        createdAt: i.createdAt,
      })),
    };
  } catch (error) {
    console.log(error);
    return { ok: false, message: 'No se pudo cargar tu lista de deseos' };
  }
}

