import { create } from 'zustand';
import type { AppNotification } from '@/interfaces/notification.interface';

// ─── Types ────────────────────────────────────────────────────────────────────

interface NotificationState {
  isDropdownOpen: boolean;

  /** La notificación más reciente detectada por el polling, para disparar el mini-toast */
  newNotificationAlert: AppNotification | null;

  // ── Actions ─────────────────────────────────────────────────────────────────
  toggleDropdown: () => void;
  openDropdown: () => void;
  closeDropdown: () => void;
  setNewAlert: (notification: AppNotification) => void;
  clearNewAlert: () => void;
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useNotificationStore = create<NotificationState>()((set) => ({
  isDropdownOpen: false,
  newNotificationAlert: null,

  toggleDropdown: () =>
    set((state) => ({ isDropdownOpen: !state.isDropdownOpen })),

  openDropdown: () => set({ isDropdownOpen: true }),

  closeDropdown: () => set({ isDropdownOpen: false }),

  setNewAlert: (notification) => set({ newNotificationAlert: notification }),

  clearNewAlert: () => set({ newNotificationAlert: null }),
}));
