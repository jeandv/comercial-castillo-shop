'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth-guards';
import { uploadImage } from '@/lib/imagekit';

const brandSchema = z.object({
  id: z.string().uuid().optional().nullable(),
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres').max(100),
});

export const createUpdateBrand = async (formData: FormData) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  const data = Object.fromEntries(formData);
  const parsed = brandSchema.safeParse(data);

  if (!parsed.success) {
    return { ok: false, message: 'Datos inválidos: ' + parsed.error.errors[0]?.message };
  }

  const { id, name } = parsed.data;
  const logoFile = formData.get('logo') as File | null;

  try {
    let logoUrl: string | undefined;

    if (logoFile && logoFile.size > 0) {
      const uploaded = await uploadImage(logoFile, {
        folder: 'brands',
        width: 400,
        height: 200,
        fit: 'inside',
      });

      logoUrl = uploaded.url;
    }

    if (id) {
      // Update
      await prisma.brand.update({
        where: { id },
        data: {
          name: name.trim(),
          ...(logoUrl && { logoUrl }),
        },
      });
    } else {
      // Create — logo is required
      if (!logoUrl) {
        return { ok: false, message: 'El logo es obligatorio para crear una marca' };
      }
      await prisma.brand.create({
        data: { name: name.trim(), logoUrl },
      });
    }

    revalidatePath('/admin/brands');
    revalidatePath('/brand');
    revalidatePath('/');
    return { ok: true };

  } catch (error: any) {
    console.error('❌ Brand save error:', error);
    if (error.code === 'P2002') {
      return { ok: false, message: 'Ya existe una marca con ese nombre' };
    }
    return { ok: false, message: 'No se pudo guardar la marca' };
  }
};
