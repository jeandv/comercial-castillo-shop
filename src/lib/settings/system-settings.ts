export const SYSTEM_SETTING_KEYS = {
  contactEmail: "contact_email",
  contactWhatsappPhone: "contact_whatsapp_phone",
  contactWhatsappMessage: "contact_whatsapp_message",
  exchangeShowBolivares: "exchange_show_bolivares",
  exchangeRateMode: "exchange_rate_mode",
  sectionBannersVisible: "section_banners_visible",
  sectionFooterVisible: "section_footer_visible",
  sectionCategoriesVisible: "section_categories_visible",
  sectionBrandsVisible: "section_brands_visible",
  sectionRecentlyViewedVisible: "section_recently_viewed_visible",
  sectionLegalesVisible: "section_legales_visible",
} as const;

export type SystemSettingKey =
  (typeof SYSTEM_SETTING_KEYS)[keyof typeof SYSTEM_SETTING_KEYS];

export const DEFAULT_CONTACT_SETTINGS = {
  contactEmail: "contacto@jeandvshop.com",
  contactWhatsappPhone: "584120000000",
  contactWhatsappMessage: "Hola, quiero hacer una consulta sobre JeandvShop.",
};

export const DEFAULT_EXCHANGE_SETTINGS = {
  showBolivares: true,
  mode: "BCV_USD" as const,
};

export const buildWhatsappUrl = (phone: string, message: string) => {
  const normalizedPhone = phone.replace(/[^\d]/g, "");
  if (!normalizedPhone) return "";

  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
};
