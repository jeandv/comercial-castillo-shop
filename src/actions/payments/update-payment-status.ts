'use server';

import { requireAdmin } from '@/lib/auth-guards';
import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export const updatePaymentStatus = async (orderId: string, isPaid: boolean) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  try {
    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: { 
        isPaid: isPaid,
        paidAt: isPaid ? new Date() : null,
        paymentStatus: isPaid ? 'PAID' : 'PENDING',
      }
    });

    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath(`/orders/${orderId}`);
    revalidatePath(`/admin/orders`);
    
    return {
      ok: true,
      message: 'Estado de pago actualizado correctamente'
    };
  } catch (error) {
    console.error(error);
    return {
      ok: false,
      message: 'No se pudo actualizar el estado de pago'
    };
  }
};
