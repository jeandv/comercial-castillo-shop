'use server';

import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth-guards';
import { revalidatePath } from 'next/cache';
import { deleteImageByFileId } from '@/lib/imagekit';

export const deleteHomeBanner = async (id: string) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  try {
    const banner = await prisma.homeBanner.findUnique({ where: { id } });
    if (!banner) return { ok: false, message: 'Banner no encontrado' };

    await prisma.homeBanner.delete({ where: { id } });

    if (banner.cloudinaryPublicId) {
      await deleteImageByFileId(banner.cloudinaryPublicId);
    }

    if (banner.mobileCloudinaryPublicId) {
      await deleteImageByFileId(banner.mobileCloudinaryPublicId);
    }

    revalidatePath('/admin/home-banners');
    revalidatePath('/');

    return { ok: true };
  } catch (error) {
    console.error('Home banner delete error:', error);
    return { ok: false, message: 'No se pudo eliminar el banner' };
  }
};
