'use server';

import { auth } from '@/auth';
import prisma from '@/lib/prisma';



import { OrderStatus } from '@prisma/client';

export const getOrdersByUser = async({ status }: { status?: OrderStatus } = {}) => {

  const session = await auth();

  if ( !session?.user ) {
    return {
      ok: false,
      message: 'Debe de estar autenticado'
    }
  }

  const whereClause: any = {
    userId: session.user.id
  };

  if (status) {
    whereClause.status = status;
  }

  const orders = await prisma.order.findMany({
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
    }

  })



  return {
    ok: true,
    orders: orders,
  }


}