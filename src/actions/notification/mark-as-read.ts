'use server';

import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-guards';

type ActionResult = { ok: true } | { ok: false; message: string };

/** Marca una sola notificación como leída */
export async function markNotificationAsRead(
  notificationId: string,
): Promise<ActionResult> {
  const guard = await requireAuth();
  if (!guard.ok) return guard;

  try {
    // Verificamos que la notificación pertenezca al usuario antes de actualizar
    const existing = await prisma.notification.findFirst({
      where: { id: notificationId, userId: guard.userId },
      select: { id: true },
    });

    if (!existing) {
      return { ok: false, message: 'Notificación no encontrada' };
    }

    await prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true },
    });

    return { ok: true };
  } catch (error) {
    console.error('[markNotificationAsRead]', error);
    return { ok: false, message: 'No se pudo marcar la notificación' };
  }
}

/** Marca todas las notificaciones del usuario como leídas */
export async function markAllNotificationsAsRead(): Promise<ActionResult> {
  const guard = await requireAuth();
  if (!guard.ok) return guard;

  try {
    await prisma.notification.updateMany({
      where: { userId: guard.userId, isRead: false },
      data: { isRead: true },
    });

    return { ok: true };
  } catch (error) {
    console.error('[markAllNotificationsAsRead]', error);
    return { ok: false, message: 'No se pudieron marcar las notificaciones' };
  }
}
