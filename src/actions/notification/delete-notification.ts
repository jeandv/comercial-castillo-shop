'use server';

import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-guards';

type ActionResult = { ok: true } | { ok: false; message: string };

/** Elimina una notificación del usuario autenticado */
export async function deleteNotification(
  notificationId: string,
): Promise<ActionResult> {
  const guard = await requireAuth();
  if (!guard.ok) return guard;

  try {
    // Verificamos ownership antes de borrar
    const existing = await prisma.notification.findFirst({
      where: { id: notificationId, userId: guard.userId },
      select: { id: true },
    });

    if (!existing) {
      return { ok: false, message: 'Notificación no encontrada' };
    }

    await prisma.notification.update({
      where: { id: notificationId },
      data: { isDeleted: true },
    });

    return { ok: true };
  } catch (error) {
    console.error('[deleteNotification]', error);
    return { ok: false, message: 'No se pudo eliminar la notificación' };
  }
}

/** Marca TODAS las notificaciones del usuario como eliminadas (soft delete) */
export async function deleteAllNotifications(): Promise<ActionResult> {
  const guard = await requireAuth();
  if (!guard.ok) return guard;

  try {
    await prisma.notification.updateMany({
      where: { userId: guard.userId },
      data: { isDeleted: true },
    });

    return { ok: true };
  } catch (error) {
    console.error('[deleteAllNotifications]', error);
    return { ok: false, message: 'No se pudieron eliminar las notificaciones' };
  }
}
