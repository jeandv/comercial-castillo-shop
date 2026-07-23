'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth-guards';
import { deleteImageByUrl } from '@/lib/imagekit';

export const deleteBrand = async (id: string) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  try {
    const brand = await prisma.brand.findUnique({ where: { id } });
    if (!brand) return { ok: false, message: 'Marca no encontrada' };

    // Delete brand — products get brandId = null via onDelete: SetNull
    await prisma.brand.delete({ where: { id } });

    // Limpieza best-effort del logo en ImageKit — un fallo acá no revierte la eliminación
    if (brand.logoUrl && brand.logoUrl.startsWith('http')) {
      await deleteImageByUrl(brand.logoUrl);
    }

    revalidatePath('/admin/brands');
    revalidatePath('/brand');
    revalidatePath('/');
    return { ok: true };

  } catch (error) {
    console.error('❌ Delete brand error:', error);
    return { ok: false, message: 'No se pudo eliminar la marca' };
  }
};
