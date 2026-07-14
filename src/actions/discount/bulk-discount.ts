'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth-guards';

export const getBulkDiscounts = async () => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  try {
    const discounts = await prisma.bulkDiscount.findMany({
      where: {
        expiresAt: {
          gt: new Date(),
        },
      },
      include: {
        category: { select: { name: true } },
        brand: { select: { name: true } },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return { ok: true, discounts };
  } catch (error) {
    console.error('❌ Error getting bulk discounts:', error);
    return { ok: false, message: 'No se pudieron obtener los descuentos' };
  }
};

export const toggleBulkDiscountStatus = async (id: string, isActive: boolean) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  try {
    const discountRule = await prisma.bulkDiscount.update({
      where: { id },
      data: { isActive },
    });

    // Sync products
    const whereClause: any = {};
    if (discountRule.targetType === 'CATEGORY') whereClause.categoryId = discountRule.categoryId;
    if (discountRule.targetType === 'BRAND') whereClause.brandId = discountRule.brandId;
    if (discountRule.targetType === 'CATEGORY_AND_BRAND') {
      whereClause.categoryId = discountRule.categoryId;
      whereClause.brandId = discountRule.brandId;
    }

    await prisma.product.updateMany({
      where: whereClause,
      data: {
        discount: isActive ? discountRule.discountPercentage : 0,
        discountEndsAt: isActive ? discountRule.expiresAt : null,
      },
    });

    revalidatePath('/admin/products');
    return { ok: true, message: `Descuento ${isActive ? 'activado' : 'desactivado'} correctamente` };
  } catch (error) {
    console.error('❌ Error toggling bulk discount:', error);
    return { ok: false, message: 'Error al cambiar el estado del descuento' };
  }
};

export const deleteBulkDiscount = async (id: string) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  try {
    const discountRule = await prisma.bulkDiscount.findUnique({ where: { id } });
    if (!discountRule) return { ok: false, message: 'Descuento no encontrado' };

    // Set product discounts to 0
    const whereClause: any = {};
    if (discountRule.targetType === 'CATEGORY') whereClause.categoryId = discountRule.categoryId;
    if (discountRule.targetType === 'BRAND') whereClause.brandId = discountRule.brandId;
    if (discountRule.targetType === 'CATEGORY_AND_BRAND') {
      whereClause.categoryId = discountRule.categoryId;
      whereClause.brandId = discountRule.brandId;
    }

    await prisma.product.updateMany({
      where: whereClause,
      data: {
        discount: 0,
        discountEndsAt: null,
      },
    });

    await prisma.bulkDiscount.delete({ where: { id } });

    revalidatePath('/admin/products');
    return { ok: true, message: 'Descuento eliminado correctamente' };
  } catch (error) {
    console.error('❌ Error deleting bulk discount:', error);
    return { ok: false, message: 'Error al eliminar el descuento' };
  }
};
