'use server';

import { auth } from '@/auth';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth-guards';
import { OrderStatus } from '@prisma/client';

export const getPaginatedOrders = async ({ page = 1, take = 12, status }: { page?: number, take?: number, status?: OrderStatus } = {}) => {
  // Security: doble verificación centralizada de rol admin
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  if (isNaN(Number(page))) page = 1;
  if (page < 1) page = 1;

  try {
    const whereClause = status ? { status } : {};

    const [orders, totalCount] = await Promise.all([
      prisma.order.findMany({
        where: whereClause,
        orderBy: {
          createdAt: 'desc'
        },
        include: {
          user: {
            select: {
              email: true
            }
          },
          OrderAddress: {
            select: {
              firstName: true,
              lastName: true,
              cedula: true
            }
          }

        },

        take: take,
        skip: (page - 1) * take,
      }),
      prisma.order.count({ where: whereClause })
    ]);

    const totalPages = Math.ceil(totalCount / take);

    return {
      ok: true,
      orders: orders,
      totalPages: totalPages
    }
  } catch (error) {
    console.log(error);
    return { ok: false, message: 'No se pudieron cargar las Ordenes' };
  }
}