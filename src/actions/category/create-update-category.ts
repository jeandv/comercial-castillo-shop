'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth-guards';


import { v2 as cloudinary } from 'cloudinary';

cloudinary.config(process.env.CLOUDINARY_URL ?? '');

const categorySchema = z.object({
  id: z.string().uuid().optional().nullable(),
  name: z.string().min(3).max(100),
});

export const createUpdateCategory = async (formData: FormData) => {
  // Security: doble verificación de rol admin en el servidor
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  const data = Object.fromEntries(formData);

  const categoryParsed = categorySchema.safeParse(data);

  if (!categoryParsed.success) {
    console.error('❌ Category Validation Error:', categoryParsed.error.format());
    return { ok: false, message: 'Fallo en la validación de la categoría' };
  }

  const { id, name } = categoryParsed.data;
  const imageFile = formData.get('image') as File | null;

  try {
    let imageUrl: string | undefined;

    if (imageFile && imageFile.size > 0) {
      const buffer = await imageFile.arrayBuffer();
      const base64 = Buffer.from(buffer).toString('base64');
      const mime = imageFile.type || 'image/png';

      const result = await cloudinary.uploader.upload(`data:${mime};base64,${base64}`, {
        folder: 'categories',
        transformation: [{ width: 800, height: 600, crop: 'fill' }],
      });

      imageUrl = result.secure_url;
    }

    const categoryData = {
      name: name.trim(),
      ...(imageUrl && { imageUrl }),
    };

    if (id) {
      // Actualizar
      await prisma.category.update({
        where: { id },
        data: categoryData,
      });
    } else {
      // Crear
      await prisma.category.create({
        data: categoryData,
      });
    }

    revalidatePath('/admin/categories');
    revalidatePath('/');
    return { ok: true };
    
  } catch (error: any) {
    console.error(error);
    if (error.code === 'P2002') {
      return { ok: false, message: 'Ya existe una categoría con ese nombre' };
    }
    return { ok: false, message: 'No se pudo guardar la categoría' };
  }
};

