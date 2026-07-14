
export { setUserAddress } from './address/set-user-address';
export { deleteUserAddress } from './address/delete-user-address';
export { getUserAddress } from './address/get-user-address';

export { authenticate, login } from './auth/login';
export { logout } from './auth/logout';
export {
  registerUser,
  requestRegistrationOtp,
  resendRegistrationOtp,
  verifyRegistrationOtp,
} from './auth/register';

export { getBrands } from './brand/get-brands';
export { getBrandById } from './brand/get-brand-by-id';
export { getPaginatedBrands } from './brand/get-paginated-brands';
export { createUpdateBrand } from './brand/create-update-brand';
export { deleteBrand } from './brand/delete-brand';
export { updateBrandsOrder } from './brand/update-brand-order';

export { getHomeBanners, getActiveHomeBanners } from './home-banner/get-home-banners';
export { createUpdateHomeBanner } from './home-banner/create-update-home-banner';
export { deleteHomeBanner } from './home-banner/delete-home-banner';
export { updateHomeBannersOrder } from './home-banner/update-home-banner-order';
export { toggleHomeBannerStatus } from './home-banner/toggle-home-banner-status';

export { getCategories } from './category/get-categories';

export { getPaginatedCategories } from './category/get-paginated-categories';
export { getCategoryById } from './category/get-category-by-id';
export { createUpdateCategory } from './category/create-update-category';
export { deleteCategory } from './category/delete-category';

export { getCountries } from './country/get-countries';

export { createCoupon } from './coupon/create-coupon';
export { deleteCoupon } from './coupon/delete-coupon';
export { toggleCouponStatus } from './coupon/toggle-coupon-status';
export { getCouponByCode } from './coupon/get-coupon-by-code';
export { getAdminCoupons } from './coupon/get-admin-coupons';

export { getOrderById } from './order/get-order-by-id';
export { getCheckoutPricing } from './order/get-checkout-pricing';
export { getOrdersByUser } from './order/get-orders-by-user';
export { getPaginatedOrders } from './order/get-paginated-orders';
export { placeOrder } from './order/place-order';
export { updateOrderStatus } from './order/update-order-status';
export { 
  sendOrderConfirmationEmail, 
  sendOrderOnTheWayEmail, 
  sendAdminAlertEmail 
} from './order/send-order-email';

export { setTransactionId } from './payments/set-transaction-id';
export { paypalCheckPayment } from './payments/paypal-check-payment';
export { createPaidPayPalOrder } from './payments/create-paid-paypal-order';
export {
  checkBinancePayIntentStatus,
  createBinancePayIntent,
} from './payments/binance-pay';
export { chargeC2PPayment } from './payments/c2p';

export { createUpdateProduct } from './product/create-update-product';
export { deleteProductImage } from './product/delete-product-image';
export { deleteProduct } from './product/delete-product';
export { restoreProduct } from './product/restore-product';
export { getProductBySlug } from './product/get-product-by-slug';
export { getProductsBySlugs } from './product/get-products-by-slugs';
export { getStockBySlug } from './product/get-stock-by-slug';
export { getPaginatedProductsWithImages } from './product/product-pagination';
export { getProductFilterOptions } from './product/get-product-filter-options';
export type { ProductFilterOptions, ProductFilterOption } from './product/get-product-filter-options';
export { updateProductDiscount, bulkUpdateProductDiscount } from './product/update-product-discount';
export { getSearchSuggestions } from './product/get-search-suggestions';
export { getMostSearchedProducts } from './product/get-most-searched-products';
export { getProductsOnSale } from './product/get-products-on-sale';

export { changeUserRole } from './user/change-user-role';
export { getPaginatedUsers } from './user/get-paginated-users';
export { updateUserInfo } from './user/update-user-info';
export { updateUserPassword } from './user/update-user-password';

export { getUserProfile } from './profile/get-user-profile';
export { updateUserProfile } from './profile/update-user-profile';

export { toggleWishlist } from './wishlist/toggle-wishlist';
export { getWishlist } from './wishlist/get-wishlist';
export { getPaginatedWishlist } from './wishlist/get-paginated-wishlist';
export { removeFromWishlist } from './wishlist/remove-from-wishlist';
export { isInWishlist } from './wishlist/is-in-wishlist';

export { getNotifications } from './notification/get-notifications';
export { markNotificationAsRead, markAllNotificationsAsRead } from './notification/mark-as-read';
export { generateWishlistAlerts } from './notification/generate-wishlist-alerts';
export { deleteNotification, deleteAllNotifications } from './notification/delete-notification';

export { 
  getBulkDiscounts, 
  toggleBulkDiscountStatus, 
  deleteBulkDiscount 
} from './discount/bulk-discount';

export { getEarningsAnalytics } from './earnings/get-earnings-analytics';

export { getLegalPages, getLegalPageBySlug } from './legal/get-legal-pages';
export { updateLegalPage } from './legal/update-legal-page';

export { getFaqCategories } from './faq/get-faq';
export { saveFaq } from './faq/save-faq';

export { getContactSettings } from './contact/get-contact-settings';
export { updateContactSettings } from './contact/update-contact-settings';
export { submitContactForm } from './contact/submit-contact-form';
export { getContactMessages } from './contact/get-contact-messages';
export { markContactMessageRead } from './contact/mark-contact-message-read';

export { getFooterData } from './footer/get-footer-data';
export { getFooterAdminData } from './footer/get-footer-admin-data';
export { saveFooterSettings } from './footer/save-footer-settings';
export { updateFooterSection } from './footer/update-footer-section';
export { createUpdateFooterLink } from './footer/create-update-footer-link';
export { deleteFooterLink } from './footer/delete-footer-link';
export { createUpdateFooterSocialLink } from './footer/create-update-footer-social-link';
export { deleteFooterSocialLink } from './footer/delete-footer-social-link';
export {
  updateFooterSectionsOrder,
  updateFooterLinksOrder,
  updateFooterSocialLinksOrder,
} from './footer/update-footer-order';

export { getExchangeRateSettingsAction } from './exchange-rate/get-exchange-rate-settings';
export { updateExchangeRateSettings } from './exchange-rate/update-exchange-rate-settings';
export * from './category/update-category-order';
