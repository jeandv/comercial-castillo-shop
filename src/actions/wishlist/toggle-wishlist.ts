'use server';

import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-guards';
import { revalidatePath } from 'next/cache';

type ToggleWishlistResult =
  | { ok: true; action: 'added' | 'removed' }
  | { ok: false; message: string };

export async function toggleWishlist(productId: string): Promise<ToggleWishlistResult> {
  const guard = await requireAuth();
  if (!guard.ok) return guard;

  try {
    const existing = await prisma.wishlistItem.findUnique({
      where: {
        userId_productId: {
          userId: guard.userId,
          productId,
        },
      },
      select: { id: true },
    });

    if (existing) {
      await prisma.wishlistItem.delete({ where: { id: existing.id } });
      revalidatePath('/wishlist');
      return { ok: true, action: 'removed' };
    }

    await prisma.wishlistItem.create({
      data: {
        userId: guard.userId,
        productId,
      },
    });

    revalidatePath('/wishlist');
    return { ok: true, action: 'added' };
  } catch (error) {
    console.log(error);
    return { ok: false, message: 'No se pudo actualizar la lista de deseos' };
  }
}

