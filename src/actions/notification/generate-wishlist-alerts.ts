'use server';

import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-guards';

const LOW_STOCK_THRESHOLD = 5;
const DEDUP_WINDOW_HOURS = 24;

type GenerateAlertsResult =
  | { ok: true; created: number }
  | { ok: false; message: string };

/**
 * Analiza los productos en la wishlist del usuario y genera notificaciones para:
 *   - DISCOUNT    → El producto tiene descuento activo (> 0) y no fue notificado en las últimas 24h
 *   - LOW_STOCK   → El stock es ≤ 5 y > 0, y no fue notificado en las últimas 24h
 *   - BACK_IN_STOCK → El lastKnownStock era 0 y ahora el producto tiene stock > 0
 *
 * Estrategia de deduplicación:
 *   Antes de insertar, busca si ya existe una notificación del mismo tipo+producto
 *   creada en las últimas DEDUP_WINDOW_HOURS horas para ese usuario.
 *
 * Snapshot de stock:
 *   Al terminar, actualiza `lastKnownStock` en WishlistItem para el próximo ciclo.
 */
export async function generateWishlistAlerts(): Promise<GenerateAlertsResult> {
  const guard = await requireAuth();
  if (!guard.ok) return guard;

  const userId = guard.userId;

  try {
    // 1. Obtener wishlist con datos del producto
    const wishlistItems = await prisma.wishlistItem.findMany({
      where: { userId },
      select: {
        id: true,
        lastKnownStock: true,
        product: {
          select: {
            id: true,
            slug: true,
            title: true,
            inStock: true,
            discount: true,
            ProductImage: {
              select: { url: true },
              take: 1,
              orderBy: { id: 'asc' },
            },
          },
        },
      },
    });

    if (wishlistItems.length === 0) return { ok: true, created: 0 };

    // 2. Calcular ventana de deduplicación
    const dedupSince = new Date(
      Date.now() - DEDUP_WINDOW_HOURS * 60 * 60 * 1000,
    );

    // 3. Obtener notifs recientes del usuario para deduplicar
    const recentNotifications = await prisma.notification.findMany({
      where: {
        userId,
        createdAt: { gte: dedupSince },
        type: { in: ['DISCOUNT', 'LOW_STOCK', 'BACK_IN_STOCK'] },
      },
      select: { type: true, link: true },
    });

    // Mapa de deduplicación: `${type}:${link}` → true
    const dedupMap = new Set(
      recentNotifications.map((n) => `${n.type}:${n.link}`),
    );

    const notificationsToCreate: {
      userId: string;
      type: 'DISCOUNT' | 'LOW_STOCK' | 'BACK_IN_STOCK';
      title: string;
      message: string;
      link: string;
      imageUrl: string | null;
    }[] = [];

    const stockUpdates: { id: string; lastKnownStock: number }[] = [];

    // 4. Analizar cada producto de la wishlist
    for (const item of wishlistItems) {
      const { product } = item;
      const productLink = `/product/${product.slug}`;
      const imageUrl = product.ProductImage[0]?.url ?? null;
      const currentStock = product.inStock;
      const prevStock = item.lastKnownStock;

      // ── BACK_IN_STOCK ──────────────────────────────────────────────────────
      // Tenía 0 de stock antes y ahora tiene > 0
      if (
        prevStock !== null &&
        prevStock === 0 &&
        currentStock > 0
      ) {
        const key = `BACK_IN_STOCK:${productLink}`;
        if (!dedupMap.has(key)) {
          notificationsToCreate.push({
            userId,
            type: 'BACK_IN_STOCK',
            title: '¡Volvió al stock!',
            message: `${product.title} ya está disponible nuevamente.`,
            link: productLink,
            imageUrl,
          });
          dedupMap.add(key);
        }
      }

      // ── LOW_STOCK ──────────────────────────────────────────────────────────
      // Stock entre 1 y LOW_STOCK_THRESHOLD (no 0, eso es out-of-stock)
      if (currentStock > 0 && currentStock <= LOW_STOCK_THRESHOLD) {
        const key = `LOW_STOCK:${productLink}`;
        if (!dedupMap.has(key)) {
          notificationsToCreate.push({
            userId,
            type: 'LOW_STOCK',
            title: '¡Pocas unidades!',
            message: `Solo quedan ${currentStock} unidades de ${product.title}.`,
            link: productLink,
            imageUrl,
          });
          dedupMap.add(key);
        }
      }

      // ── DISCOUNT ───────────────────────────────────────────────────────────
      // El producto tiene descuento activo
      if (product.discount > 0) {
        const key = `DISCOUNT:${productLink}`;
        if (!dedupMap.has(key)) {
          notificationsToCreate.push({
            userId,
            type: 'DISCOUNT',
            title: `¡${product.discount}% de descuento!`,
            message: `${product.title} tiene un descuento activo en tu lista de deseos.`,
            link: productLink,
            imageUrl,
          });
          dedupMap.add(key);
        }
      }

      // Siempre actualizamos el snapshot de stock para el próximo ciclo
      stockUpdates.push({ id: item.id, lastKnownStock: currentStock });
    }

    // 5. Insertar notificaciones nuevas en batch
    let created = 0;
    if (notificationsToCreate.length > 0) {
      const result = await prisma.notification.createMany({
        data: notificationsToCreate,
      });
      created = result.count;
    }

    // 6. Actualizar lastKnownStock para cada wishlist item (en paralelo)
    await Promise.all(
      stockUpdates.map(({ id, lastKnownStock }) =>
        prisma.wishlistItem.update({
          where: { id },
          data: { lastKnownStock },
        }),
      ),
    );

    return { ok: true, created };
  } catch (error) {
    console.error('[generateWishlistAlerts]', error);
    return { ok: false, message: 'Error al generar alertas de wishlist' };
  }
}
