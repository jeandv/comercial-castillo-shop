'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth-guards';
import { uploadImage } from '@/lib/imagekit';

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
      const uploaded = await uploadImage(imageFile, {
        folder: 'categories',
        width: 800,
        height: 600,
        fit: 'cover',
      });

      imageUrl = uploaded.url;
    }

    const categoryData = {
      name: name.trim(),
      ...(imageUrl && { imageUrl }),
    };

    let category;

    if (id) {
      // Actualizar
      category = await prisma.category.update({
        where: { id },
        data: categoryData,
      });
    } else {
      // Crear
      category = await prisma.category.create({
        data: categoryData,
      });
    }

    revalidatePath('/admin/categories');
    revalidatePath('/admin/product/[slug]', 'page');
    revalidatePath('/');
    return { ok: true, category: { id: category.id, name: category.name } };

  } catch (error: any) {
    console.error(error);
    if (error.code === 'P2002') {
      return { ok: false, message: 'Ya existe una categoría con ese nombre' };
    }
    return { ok: false, message: 'No se pudo guardar la categoría' };
  }
};

