import { create } from "zustand";

// ─── Types ────────────────────────────────────────────────────────────────────

interface CartToastState {
  visible: boolean;
  productTitle: string;
}

interface WishlistToastState {
  visible: boolean;
  productTitle: string;
  action: 'added' | 'removed' | 'auth_required' | 'error';
}

interface NotificationToastState {
  visible: boolean;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface State {
  isSideMenuOpen: boolean;
  isCartDrawerOpen: boolean;
  isProfileMenuOpen: boolean;
  adminProcessStatus: "idle" | "loading" | "success" | "error";

  /** Global toast state for "add to cart" feedback */
  cartToast: CartToastState;

  /** Global toast state for wishlist feedback */
  wishlistToast: WishlistToastState;

  /** Generic notification toast state */
  notificationToast: NotificationToastState;

  // ── Side menu ──────────────────────────────────────────────────────────────
  openSideMenu: () => void;
  closeSideMenu: () => void;

  // ── Cart Drawer ─────────────────────────────────────────────────────────────
  openCartDrawer: () => void;
  closeCartDrawer: () => void;

  // Profile dropdown
  openProfileMenu: () => void;
  closeProfileMenu: () => void;
  toggleProfileMenu: () => void;

  // ── Admin process ──────────────────────────────────────────────────────────
  setAdminProcessing: (
    status: "idle" | "loading" | "success" | "error",
  ) => void;

  // ── Cart toast ─────────────────────────────────────────────────────────────
  showCartToast: (productTitle: string) => void;
  hideCartToast: () => void;

  // ── Wishlist toast ─────────────────────────────────────────────────────────
  showWishlistToast: (
    action: 'added' | 'removed' | 'auth_required' | 'error',
    productTitle: string,
  ) => void;
  hideWishlistToast: () => void;

  // ── Notification toast ─────────────────────────────────────────────────────
  showNotification: (
    message: string,
    type?: 'success' | 'error' | 'info',
  ) => void;
  hideNotification: () => void;
}

// ─── Store ────────────────────────────────────────────────────────────────────

let cartToastTimer: ReturnType<typeof setTimeout> | null = null;
let wishlistToastTimer: ReturnType<typeof setTimeout> | null = null;
let notificationToastTimer: ReturnType<typeof setTimeout> | null = null;

export const useUIStore = create<State>()((set) => ({
  isSideMenuOpen: false,
  isCartDrawerOpen: false,
  isProfileMenuOpen: false,
  adminProcessStatus: "idle",
  cartToast: {
    visible: false,
    productTitle: "",
  },
  wishlistToast: {
    visible: false,
    productTitle: '',
    action: 'added',
  },
  notificationToast: {
    visible: false,
    message: '',
    type: 'info',
  },

  // ── Side menu ──────────────────────────────────────────────────────────────
  openSideMenu: () => set({ isSideMenuOpen: true, isProfileMenuOpen: false }),
  closeSideMenu: () => set({ isSideMenuOpen: false }),

  // ── Cart Drawer ─────────────────────────────────────────────────────────────
  openCartDrawer: () => set({ isCartDrawerOpen: true, isProfileMenuOpen: false }),
  closeCartDrawer: () => set({ isCartDrawerOpen: false }),

  // Profile dropdown
  openProfileMenu: () => set({ isProfileMenuOpen: true }),
  closeProfileMenu: () => set({ isProfileMenuOpen: false }),
  toggleProfileMenu: () =>
    set((state) => ({ isProfileMenuOpen: !state.isProfileMenuOpen })),

  // ── Admin process ──────────────────────────────────────────────────────────
  setAdminProcessing: (status) => {
    set({ adminProcessStatus: status });

    // Auto-reset success state after 2 seconds
    if (status === "success") {
      setTimeout(() => {
        set({ adminProcessStatus: "idle" });
      }, 2000);
    }
  },

  // ── Cart toast ─────────────────────────────────────────────────────────────
  showCartToast: (productTitle: string) => {
    // Clear any running auto-dismiss timer to avoid premature hide
    // when the user adds multiple products in quick succession
    if (cartToastTimer) {
      clearTimeout(cartToastTimer);
      cartToastTimer = null;
    }

    set({ cartToast: { visible: true, productTitle } });

    // Auto-dismiss after 2.8 s
    cartToastTimer = setTimeout(() => {
      set((state) => ({
        cartToast: { ...state.cartToast, visible: false },
      }));
      cartToastTimer = null;
    }, 2800);
  },

  hideCartToast: () => {
    if (cartToastTimer) {
      clearTimeout(cartToastTimer);
      cartToastTimer = null;
    }
    set((state) => ({
      cartToast: { ...state.cartToast, visible: false },
    }));
  },

  // ── Wishlist toast ─────────────────────────────────────────────────────────
  showWishlistToast: (action, productTitle) => {
    if (wishlistToastTimer) {
      clearTimeout(wishlistToastTimer);
      wishlistToastTimer = null;
    }

    set({ wishlistToast: { visible: true, action, productTitle } });

    wishlistToastTimer = setTimeout(() => {
      set((state) => ({
        wishlistToast: { ...state.wishlistToast, visible: false },
      }));
      wishlistToastTimer = null;
    }, 2800);
  },

  hideWishlistToast: () => {
    if (wishlistToastTimer) {
      clearTimeout(wishlistToastTimer);
      wishlistToastTimer = null;
    }
    set((state) => ({
      wishlistToast: { ...state.wishlistToast, visible: false },
    }));
  },

  // ── Notification toast ─────────────────────────────────────────────────────
  showNotification: (message, type = 'success') => {
    if (notificationToastTimer) {
      clearTimeout(notificationToastTimer);
      notificationToastTimer = null;
    }

    set({ notificationToast: { visible: true, message, type } });

    notificationToastTimer = setTimeout(() => {
      set((state) => ({
        notificationToast: { ...state.notificationToast, visible: false },
      }));
      notificationToastTimer = null;
    }, 4000); // 4 seconds for readability
  },

  hideNotification: () => {
    if (notificationToastTimer) {
      clearTimeout(notificationToastTimer);
      notificationToastTimer = null;
    }
    set((state) => ({
      notificationToast: { ...state.notificationToast, visible: false },
    }));
  },
}));
