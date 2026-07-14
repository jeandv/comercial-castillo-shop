'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth-guards';

export const updateCategoriesOrder = async (categories: { id: string, order: number }[]) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  try {
    const transactions = categories.map(category => 
      prisma.category.update({
        where: { id: category.id },
        data: { order: category.order }
      })
    );

    await prisma.$transaction(transactions);

    revalidatePath('/admin/categories');
    revalidatePath('/categories');
    revalidatePath('/');
    
    return { ok: true };
  } catch (error) {
    console.error('❌ Update categories order error:', error);
    return { ok: false, message: 'No se pudo actualizar el orden de las categorías' };
  }
};
