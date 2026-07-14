'use server';

import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-guards';
import type { AppNotification } from '@/interfaces/notification.interface';

type GetNotificationsResult =
  | { ok: true; items: AppNotification[] }
  | { ok: false; message: string };

/**
 * Obtiene las últimas 30 notificaciones del usuario autenticado,
 * ordenadas por fecha de creación descendente.
 */
export async function getNotifications(): Promise<GetNotificationsResult> {
  const guard = await requireAuth();
  if (!guard.ok) return guard;

  try {
    const rows = await prisma.notification.findMany({
      where: { userId: guard.userId, isDeleted: false },
      orderBy: { createdAt: 'desc' },
      take: 30,
      select: {
        id: true,
        type: true,
        title: true,
        message: true,
        link: true,
        imageUrl: true,
        isRead: true,
        createdAt: true,
      },
    });

    const items: AppNotification[] = rows.map((r) => ({
      id: r.id,
      type: r.type,
      title: r.title,
      message: r.message,
      link: r.link,
      imageUrl: r.imageUrl,
      isRead: r.isRead,
      createdAt: r.createdAt,
    }));

    return { ok: true, items };
  } catch (error) {
    console.error('[getNotifications]', error);
    return { ok: false, message: 'No se pudieron cargar las notificaciones' };
  }
}
