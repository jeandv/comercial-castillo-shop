'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth-guards';

export const updateBrandsOrder = async (brands: { id: string, order: number }[]) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  try {
    const transactions = brands.map(brand => 
      prisma.brand.update({
        where: { id: brand.id },
        data: { order: brand.order }
      })
    );

    await prisma.$transaction(transactions);

    revalidatePath('/admin/brands');
    revalidatePath('/brand');
    revalidatePath('/');
    
    return { ok: true };
  } catch (error) {
    console.error('❌ Update brands order error:', error);
    return { ok: false, message: 'No se pudo actualizar el orden de las marcas' };
  }
};
