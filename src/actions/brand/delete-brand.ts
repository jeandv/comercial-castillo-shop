'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth-guards';
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config(process.env.CLOUDINARY_URL ?? '');

export const deleteBrand = async (id: string) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  try {
    const brand = await prisma.brand.findUnique({ where: { id } });
    if (!brand) return { ok: false, message: 'Marca no encontrada' };

    // Delete brand — products get brandId = null via onDelete: SetNull
    await prisma.brand.delete({ where: { id } });

    // Attempt to remove logo from Cloudinary
    if (brand.logoUrl && brand.logoUrl.includes('cloudinary')) {
      try {
        // Extract public_id from URL: .../brands/filename.ext → brands/filename
        const segments = brand.logoUrl.split('/');
        const filenameWithExt = segments[segments.length - 1];
        const filename = filenameWithExt.split('.')[0];
        const publicId = `brands/${filename}`;
        await cloudinary.uploader.destroy(publicId);
      } catch {
        // Non-critical — logo cleanup failure doesn't roll back the deletion
        console.warn('⚠️ Could not delete brand logo from Cloudinary');
      }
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
