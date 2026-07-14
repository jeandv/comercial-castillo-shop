import {
  CartDrawer,
  CartToast,
  Footer,
  Sidebar,
  TopMenu,
  ShopContainer,
  WishlistToast,
  NotificationToast,
  WelcomeCouponModal,
} from "@/components";
import { getSectionVisibility } from "@/actions/system-setting/get-section-visibility";
import { SYSTEM_SETTING_KEYS } from "@/lib/settings/system-settings";

export default async function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const footerVisible = await getSectionVisibility(SYSTEM_SETTING_KEYS.sectionFooterVisible);

  return (
    <main className="flex min-h-screen flex-col justify-between animate-fade-in">
      <TopMenu />
      <Sidebar />
      <CartDrawer />

      <ShopContainer>{children}</ShopContainer>

      {footerVisible && <Footer />}

      {/* Global cart feedback toast — fixed bottom-right */}
      <CartToast />

      {/* Global wishlist feedback toast — fixed bottom-right */}
      <WishlistToast />

      {/* Generic notification toast — fixed bottom-right */}
      <NotificationToast />

      {/* Global welcome modal for new users */}
      <WelcomeCouponModal />
    </main>
  );
}
