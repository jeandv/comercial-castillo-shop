'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth-guards';
import { z } from 'zod';

const updateDiscountSchema = z.object({
  discount: z.number().min(0).max(100),
  discountEndsAt: z.string().nullable().optional(),
});

export const updateProductDiscount = async (productId: string, discount: number, discountEndsAt?: Date | null) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  const parsed = updateDiscountSchema.safeParse({ discount, discountEndsAt });
  if (!parsed.success) {
    return { ok: false, message: 'Datos de descuento inválidos' };
  }

  try {
    const product = await prisma.product.update({
      where: { id: productId },
      data: {
        discount: parsed.data.discount,
        discountEndsAt: parsed.data.discountEndsAt,
      },
    });

    revalidatePath('/admin/products');
    revalidatePath(`/admin/product/${product.slug}`);
    revalidatePath(`/product/${product.slug}`);
    revalidatePath('/');

    return { ok: true, product };
  } catch (error) {
    console.error('❌ Error updating product discount:', error);
    return { ok: false, message: 'No se pudo actualizar el descuento del producto' };
  }
};

export const bulkUpdateProductDiscount = async (
  options: { categoryId?: string; brandId?: string; all?: boolean },
  discount: number,
  discountEndsAt?: string | null
) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  const parsed = updateDiscountSchema.safeParse({ discount, discountEndsAt });
  if (!parsed.success) {
    return { ok: false, message: 'Datos de descuento inválidos' };
  }

  try {
    const cleanCatId = options.categoryId || null;
    const cleanBrandId = options.brandId || null;

    const whereClause: any = {};

    if (!options.all) {
      if (cleanCatId) whereClause.categoryId = cleanCatId;
      if (cleanBrandId) whereClause.brandId = cleanBrandId;

      if (!cleanCatId && !cleanBrandId) {
        return {
          ok: false,
          message: "Debe especificar una categoría, marca o aplicar a todos",
        };
      }
    }

    const result = await prisma.product.updateMany({
      where: whereClause,
      data: {
        discount: parsed.data.discount,
        discountEndsAt: parsed.data.discountEndsAt
          ? new Date(parsed.data.discountEndsAt)
          : null,
      },
    });

    // VERIFICACIÓN ATÓMICA: Si no afectó a ningún producto, lanzamos error y evitamos limpiar caché
    if (result.count === 0) {
      return {
        ok: false,
        message:
          "No existen productos creados con esta combinación. No se aplicó ningún descuento.",
      };
    }

    // Crear o eliminar reglas de descuento masivo
    if (parsed.data.discount > 0 && parsed.data.discountEndsAt) {
      // DESACTIVAR TRASLAPES ESPECÍFICOS: 
      // El usuario solicitó que el descuento a toda la tienda (ALL) NUNCA se vea afectado automáticamente.
      // Solo desactivaremos reglas específicas que coincidan con la nueva.
      const overlapWhere: any = { 
        isActive: true,
        targetType: { not: "ALL" } // Protegemos la regla global
      };

      if (options.all) {
        // Si creamos un nuevo ALL, desactivamos todas las demás reglas específicas
        // ya que el nuevo ALL las sobreescribe en los productos.
      } else {
        const orConditions: any[] = [];
        if (cleanCatId) orConditions.push({ categoryId: cleanCatId });
        if (cleanBrandId) orConditions.push({ brandId: cleanBrandId });
        
        if (orConditions.length > 0) {
          overlapWhere.OR = orConditions;
        }
      }

      await prisma.bulkDiscount.updateMany({
        where: overlapWhere,
        data: { isActive: false },
      });

      let targetType: "ALL" | "CATEGORY" | "BRAND" | "CATEGORY_AND_BRAND" = "ALL";
      if (!options.all) {
        if (cleanCatId && cleanBrandId) targetType = "CATEGORY_AND_BRAND";
        else if (cleanCatId) targetType = "CATEGORY";
        else if (cleanBrandId) targetType = "BRAND";
      }

      await prisma.bulkDiscount.create({
        data: {
          discountPercentage: parsed.data.discount,
          expiresAt: new Date(parsed.data.discountEndsAt),
          targetType,
          categoryId: cleanCatId,
          brandId: cleanBrandId,
          isActive: true,
        },
      });
    } else if (parsed.data.discount === 0) {
      // Al limpiar descuentos (discount = 0), eliminar también las reglas guardadas
      const deleteWhere: any = {};
      if (!options.all) {
        if (cleanCatId) deleteWhere.categoryId = cleanCatId;
        if (cleanBrandId) deleteWhere.brandId = cleanBrandId;
      }
      await prisma.bulkDiscount.deleteMany({
        where: deleteWhere,
      });
    }

    // Como es masivo, revalidamos de forma puntual para máxima velocidad
    revalidatePath('/admin/products');
    revalidatePath('/');
    revalidatePath('/(shop)', 'page');

    return { ok: true, count: result.count, message: `Descuento aplicado a ${result.count} productos` };
  } catch (error) {
    console.error('❌ Error in bulk updating discounts:', error);
    return { ok: false, message: 'No se pudo aplicar el descuento en lote' };
  }
};
