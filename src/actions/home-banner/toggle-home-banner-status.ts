'use server';

import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth-guards';
import { revalidatePath } from 'next/cache';

export const toggleHomeBannerStatus = async (id: string, isActive: boolean) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  try {
    await prisma.homeBanner.update({
      where: { id },
      data: { isActive },
    });

    revalidatePath('/admin/home-banners');
    revalidatePath('/');

    return { ok: true };
  } catch (error) {
    console.error('Home banner status error:', error);
    return { ok: false, message: 'No se pudo actualizar el estado del banner' };
  }
};
