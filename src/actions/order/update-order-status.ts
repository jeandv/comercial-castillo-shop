'use server';

import { requireAdmin } from '@/lib/auth-guards';
import prisma from '@/lib/prisma';
import { OrderStatus } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { sendOrderOnTheWayEmail } from './send-order-email';

export const updateOrderStatus = async (orderId: string, newStatus: OrderStatus) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  try {
    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: { status: newStatus },
      include: {
        user: { select: { email: true, name: true } }
      }
    });

    // Send email notification dynamically avoiding await lock, SOLO SI ES ON_THE_WAY
    // Según requerimiento: "Segundo y ultimo: EN CAMINO"
    if (newStatus === OrderStatus.ON_THE_WAY) {
      await sendOrderOnTheWayEmail(updatedOrder.user.email, updatedOrder.user.name, orderId);
    }


    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath(`/orders/${orderId}`);
    revalidatePath(`/admin/orders`);
    
    return {
      ok: true,
      message: 'Estado actualizado correctamente'
    };
  } catch (error) {
    console.error(error);
    return {
      ok: false,
      message: 'No se pudo actualizar el estado de la orden'
    };
  }
};
