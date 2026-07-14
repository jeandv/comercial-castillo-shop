'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth-guards';


export const deleteCategory = async (id: string) => {
  // Security: esta action NO tenía ningún guard — cualquiera podía llamarla
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  try {

    
    // Al haber configurado onDelete: SetNull en el schema.prisma, 
    // Prisma se encarga de dejar en null el categoryId de los productos asociados.
    await prisma.category.delete({
      where: { id }
    });

    revalidatePath('/admin/categories');
    return { ok: true };

  } catch (error) {
    console.error(error);
    return {
      ok: false,
      message: 'No se pudo eliminar la categoría'
    };
  }
};
