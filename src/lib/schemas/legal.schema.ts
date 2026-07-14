import { z } from "zod";
import { LEGAL_PAGE_SLUGS } from "@/lib/legal/legal-pages";

export const legalPageSchema = z.object({
  slug: z.enum(LEGAL_PAGE_SLUGS),
  title: z.string().trim().min(3, "El título es obligatorio").max(120),
  content: z.string().trim().max(50000, "El contenido es demasiado largo"),
  metaTitle: z.string().trim().max(160).optional().or(z.literal("")),
  metaDescription: z.string().trim().max(240).optional().or(z.literal("")),
  isPublished: z.boolean(),
});

export type LegalPageFormData = z.infer<typeof legalPageSchema>;

const faqItemSchema = z.object({
  id: z.string().optional(),
  question: z.string().trim().min(3, "La pregunta es obligatoria").max(240),
  answer: z.string().trim().min(3, "La respuesta es obligatoria").max(5000),
  order: z.coerce.number().int().min(0),
  isPublished: z.boolean(),
});

const faqCategorySchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(3, "El título de la categoría es obligatorio").max(120),
  order: z.coerce.number().int().min(0),
  isPublished: z.boolean(),
  items: z.array(faqItemSchema),
});

export const faqBulkSchema = z.object({
  categories: z.array(faqCategorySchema),
});

export type FaqBulkFormData = z.infer<typeof faqBulkSchema>;

export const contactSettingsSchema = z.object({
  contactEmail: z.string().trim().email("Correo inválido"),
  contactWhatsappPhone: z
    .string()
    .trim()
    .regex(/^\+?\d[\d\s().-]{7,20}$/, "Número de WhatsApp inválido"),
  contactWhatsappMessage: z
    .string()
    .trim()
    .min(5, "El mensaje predeterminado es obligatorio")
    .max(240),
});

export type ContactSettingsFormData = z.infer<typeof contactSettingsSchema>;

export const contactFormSchema = z.object({
  name: z.string().trim().min(3, "Escribe tu nombre completo").max(100),
  phone: z
    .string()
    .trim()
    .regex(/^\+?\d[\d\s().-]{7,20}$/, "Escribe un número de teléfono válido"),
  email: z.string().trim().email("Escribe un correo válido").max(160),
  message: z.string().trim().min(10, "El mensaje debe tener al menos 10 caracteres").max(3000),
  website: z.string().max(0).optional().or(z.literal("")),
});

export type ContactFormData = z.infer<typeof contactFormSchema>;
