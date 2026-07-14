'use server';

import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-guards';
import { revalidatePath } from 'next/cache';

type RemoveWishlistResult =
  | { ok: true }
  | { ok: false; message: string };

export async function removeFromWishlist(productId: string): Promise<RemoveWishlistResult> {
  const guard = await requireAuth();
  if (!guard.ok) return guard;

  try {
    await prisma.wishlistItem.delete({
      where: {
        userId_productId: {
          userId: guard.userId,
          productId,
        },
      },
    });

    revalidatePath('/wishlist');
    return { ok: true };
  } catch (error) {
    console.log(error);
    return { ok: false, message: 'No se pudo eliminar de tu lista de deseos' };
  }
}

