'use server';

import { auth } from '@/auth';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth-guards';



export const getPaginatedUsers = async({ page = 1, take = 12 } = {}) => {
  // Security: usar helper centralizado en lugar de check manual inline
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  if (isNaN(Number(page))) page = 1;
  if (page < 1) page = 1;

  try {
    const [users, totalCount] = await Promise.all([
      prisma.user.findMany({
        orderBy: {
          name: 'desc'
        },
        take: take,
        skip: (page - 1) * take,
      }),
      prisma.user.count()
    ]);

    const totalPages = Math.ceil(totalCount / take);

    return {
      ok: true,
      users: users,
      totalPages: totalPages
    }

  } catch (error) {
    console.log(error);
    return { ok: false, message: 'No se pudieron cargar los usuarios' };
  }
}