'use server';

import prisma from '@/lib/prisma';

const DEDUP_WINDOW_HOURS = 24;

type NotifyCouponResult =
  | { ok: true; created: number }
  | { ok: false; message: string };

/**
 * Genera notificaciones de tipo COUPON para todos los usuarios con cuenta activa.
 * Se llama desde toggleCouponStatus cuando se activa un cupón.
 *
 * Deduplicación: no genera notif si el usuario ya recibió una del mismo cupón
 * en las últimas 24hs (usando el link como clave).
 */
export async function notifyUsersAboutCoupon(
  couponId: string,
  couponCode: string,
  discountPercentage: number,
  scopeLabel: string, // Ej: "todos los productos", "Categoría: Electrónica"
): Promise<NotifyCouponResult> {
  try {
    const couponLink = `/checkout`; // Llevan al checkout donde pueden usar el cupón
    const dedupSince = new Date(
      Date.now() - DEDUP_WINDOW_HOURS * 60 * 60 * 1000,
    );

    // 1. Obtener todos los usuarios (solo ids)
    const users = await prisma.user.findMany({
      select: { id: true },
    });

    if (users.length === 0) return { ok: true, created: 0 };

    // 2. Buscar quiénes ya recibieron notif de este cupón en las últimas 24hs
    const alreadyNotified = await prisma.notification.findMany({
      where: {
        type: 'COUPON',
        link: couponLink,
        message: { contains: couponCode },
        createdAt: { gte: dedupSince },
      },
      select: { userId: true },
    });

    const alreadyNotifiedSet = new Set(alreadyNotified.map((n) => n.userId));

    // 3. Filtrar usuarios que aún no recibieron la notif
    const usersToNotify = users.filter((u) => !alreadyNotifiedSet.has(u.id));

    if (usersToNotify.length === 0) return { ok: true, created: 0 };

    // 4. Crear notificaciones en batch
    const result = await prisma.notification.createMany({
      data: usersToNotify.map((u) => ({
        userId: u.id,
        type: 'COUPON' as const,
        title: `🎟️ Nuevo cupón: ${discountPercentage}% OFF`,
        message: `Usá el código ${couponCode} para obtener ${discountPercentage}% de descuento en ${scopeLabel}.`,
        link: couponLink,
        imageUrl: null,
      })),
    });

    return { ok: true, created: result.count };
  } catch (error) {
    console.error('[notifyUsersAboutCoupon]', error);
    return { ok: false, message: 'Error al notificar usuarios del cupón' };
  }
}
