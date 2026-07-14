import { z } from "zod";

const checkboxSchema = z
  .union([z.boolean(), z.literal("on"), z.literal("true"), z.literal("false")])
  .optional()
  .transform((value) => value === true || value === "on" || value === "true");

const optionalText = z.string().trim();

export const footerSettingsSchema = z.object({
  brandName: z
    .string()
    .trim()
    .min(2, "El nombre de la tienda es obligatorio")
    .max(80, "El nombre no debe superar 80 caracteres"),
  brandDescription: z
    .string()
    .trim()
    .max(220, "La descripción no debe superar 220 caracteres"),
  copyrightText: z
    .string()
    .trim()
    .max(140, "El copyright no debe superar 140 caracteres"),
  developerCredit: z
    .string()
    .trim()
    .max(140, "El crédito no debe superar 140 caracteres"),
  contactHeading: z
    .string()
    .trim()
    .max(80, "El titulo de contacto no debe superar 80 caracteres"),
  contactAddress: optionalText,
  contactSchedule: optionalText,
});

export type FooterSettingsFormData = z.infer<typeof footerSettingsSchema>;

export const footerSectionSchema = z.object({
  id: z.string().min(1, "Sección inválida"),
  title: z
    .string()
    .trim()
    .min(2, "El título es obligatorio")
    .max(60, "El título no debe superar 60 caracteres"),
  order: z.coerce.number().int().min(0).default(0),
  isActive: checkboxSchema,
});

const hrefSchema = z
  .string()
  .trim()
  .optional()
  .default("")
  .transform((value) => value.trim());

export const footerLinkSchema = z.object({
  id: z.string().min(1).optional().nullable(),
  sectionId: z.string().min(1, "Selecciona una sección"),
  label: z
    .string()
    .trim()
    .min(2, "El texto del enlace es obligatorio")
    .max(80, "El texto no debe superar 80 caracteres"),
  type: z.enum(["INTERNAL", "EXTERNAL", "CATEGORY", "BRAND", "LEGAL_PAGE"]),
  href: hrefSchema,
  referenceId: hrefSchema,
  order: z.coerce.number().int().min(0).default(0),
  isActive: checkboxSchema,
  opensInNewTab: checkboxSchema,
});

export type FooterLinkFormData = z.infer<typeof footerLinkSchema>;

export const footerSocialLinkSchema = z.object({
  id: z.string().min(1).optional().nullable(),
  platform: z.enum([
    "INSTAGRAM",
    "FACEBOOK",
    "TIKTOK",
    "X",
    "YOUTUBE",
    "WHATSAPP",
    "TELEGRAM",
    "EMAIL",
    "LINKEDIN",
  ]),
  label: z
    .string()
    .trim()
    .min(2, "El nombre de la red es obligatorio")
    .max(60, "El nombre no debe superar 60 caracteres"),
  href: z
    .string()
    .trim()
    .min(1, "El enlace es obligatorio")
    .refine(
      (value) =>
        /^https?:\/\/\S+$/i.test(value) ||
        /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(value) ||
        /^tel:\+?\d[\d\s-]+$/i.test(value),
      "Usa https://, mailto:correo@dominio.com o tel:+584...",
    ),
  order: z.coerce.number().int().min(0).default(0),
  isActive: checkboxSchema,
  opensInNewTab: checkboxSchema,
});

export type FooterSocialLinkFormData = z.infer<typeof footerSocialLinkSchema>;

export const footerOrderSchema = z.array(
  z.object({
    id: z.string().min(1),
    order: z.number().int().min(0),
  }),
);
