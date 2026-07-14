'use server';

import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth-guards';

export const getPaginatedCategories = async({ page = 1, take = 12 } = {}) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  if (isNaN(Number(page))) page = 1;
  if (page < 1) page = 1;

  try {
    const [categories, totalCount] = await Promise.all([
      prisma.category.findMany({
        orderBy: [
          { order: 'desc' },
          { name: 'asc' }
        ],
        take: take,
        skip: (page - 1) * take,
        include: {
          _count: {
            select: { Product: true }
          }
        }
      }),
      prisma.category.count()
    ]);

    const totalPages = Math.ceil(totalCount / take);

    return {
      ok: true,
      categories: categories,
      totalPages: totalPages
    }
  } catch (error) {
    console.log(error);
    return { ok: false, message: 'No se pudieron cargar las categorías' };
  }
}
