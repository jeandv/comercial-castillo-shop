// ─── Notification Types ───────────────────────────────────────────────────────

export type NotificationType =
  | 'DISCOUNT'
  | 'COUPON'
  | 'LOW_STOCK'
  | 'BACK_IN_STOCK';

// ─── Core Notification Shape ──────────────────────────────────────────────────

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string | null;
  imageUrl?: string | null;
  isRead: boolean;
  createdAt: Date;
}
