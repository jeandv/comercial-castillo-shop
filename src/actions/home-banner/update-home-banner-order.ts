'use server';

import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth-guards';
import { revalidatePath } from 'next/cache';

export const updateHomeBannersOrder = async (
  banners: { id: string; order: number }[],
) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  try {
    await prisma.$transaction(
      banners.map((banner) =>
        prisma.homeBanner.update({
          where: { id: banner.id },
          data: { order: banner.order },
        }),
      ),
    );

    revalidatePath('/admin/home-banners');
    revalidatePath('/');

    return { ok: true };
  } catch (error) {
    console.error('Home banner order error:', error);
    return { ok: false, message: 'No se pudo actualizar el orden de los banners' };
  }
};
