'use server';

import { auth } from '@/auth';
import prisma from '@/lib/prisma';

export async function isInWishlist(productId: string): Promise<boolean> {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) return false;

  const existing = await prisma.wishlistItem.findUnique({
    where: {
      userId_productId: {
        userId,
        productId,
      },
    },
    select: { id: true },
  });

  return !!existing;
}

