'use server';

import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-guards';

export type WishlistProduct = {
  id: string;
  slug: string;
  title: string;
  price: number;
  image: string | null;
  createdAt: Date;
};

type GetWishlistResult =
  | { ok: true; items: WishlistProduct[] }
  | { ok: false; message: string };

export async function getWishlist(): Promise<GetWishlistResult> {
  const guard = await requireAuth();
  if (!guard.ok) return guard;

  try {
    const items = await prisma.wishlistItem.findMany({
      where: { userId: guard.userId },
      orderBy: { createdAt: 'desc' },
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
    });

    return {
      ok: true,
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

