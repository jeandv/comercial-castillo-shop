import type {
  FooterLinkType,
  FooterSectionKey,
  FooterSocialPlatform,
} from "@prisma/client";

export const FOOTER_SETTING_KEYS = {
  brandName: "brand_name",
  brandDescription: "brand_description",
  copyrightText: "copyright_text",
  developerCredit: "developer_credit",
  contactHeading: "contact_heading",
  contactAddress: "contact_address",
  contactSchedule: "contact_schedule",
} as const;

export const DEFAULT_FOOTER_SETTINGS = {
  brandName: "JEANDV Shop",
  brandDescription:
    "Tecnologia, estilo y productos seleccionados para comprar de forma simple y segura.",
  copyrightText:
    "Todos los derechos reservados. (Esto solo es una tienda demostrativa NO ES REAL)",
  developerCredit: "Construido por jeanrondon.dev",
  contactHeading: "Atención al cliente",
  contactAddress: "",
  contactSchedule: "",
};

export const FOOTER_SECTION_SEEDS: {
  key: FooterSectionKey;
  title: string;
  order: number;
}[] = [
  { key: "SHOP", title: "Tienda", order: 0 },
  { key: "CATEGORIES", title: "Categorías", order: 1 },
  { key: "BRANDS", title: "Marcas", order: 2 },
  { key: "HELP", title: "Ayuda", order: 3 },
  { key: "LEGAL", title: "Legal", order: 4 },
  { key: "CONTACT", title: "Contacto", order: 5 },
];

export const FOOTER_LINK_TYPE_LABELS: Record<FooterLinkType, string> = {
  INTERNAL: "Ruta interna",
  EXTERNAL: "URL externa",
  CATEGORY: "Categoría",
  BRAND: "Marca",
  LEGAL_PAGE: "Página legal",
};

export const FOOTER_SOCIAL_PLATFORM_LABELS: Record<
  FooterSocialPlatform,
  string
> = {
  INSTAGRAM: "Instagram",
  FACEBOOK: "Facebook",
  TIKTOK: "TikTok",
  X: "X",
  YOUTUBE: "YouTube",
  WHATSAPP: "WhatsApp",
  TELEGRAM: "Telegram",
  EMAIL: "Email",
  LINKEDIN: "LinkedIn",
};
