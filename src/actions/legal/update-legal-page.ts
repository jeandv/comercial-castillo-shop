"use server";

import { revalidatePath } from "next/cache";

import prisma from "@/lib/prisma";
import { LEGAL_PAGES } from "@/lib/legal/legal-pages";
import { legalPageSchema, type LegalPageFormData } from "@/lib/schemas/legal.schema";
import { sanitizeRichTextHtml } from "@/lib/security/sanitize-html";
import { requireAdmin } from "@/lib/auth-guards";

export const updateLegalPage = async (payload: LegalPageFormData) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  const parsed = legalPageSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.errors[0]?.message ?? "Datos inválidos" };
  }

  const defaultPage = LEGAL_PAGES.find((page) => page.slug === parsed.data.slug);

  await prisma.legalPage.upsert({
    where: { slug: parsed.data.slug },
    update: {
      title: parsed.data.title,
      content: sanitizeRichTextHtml(parsed.data.content),
      metaTitle: parsed.data.metaTitle || null,
      metaDescription: parsed.data.metaDescription || null,
      isPublished: parsed.data.isPublished,
    },
    create: {
      slug: parsed.data.slug,
      title: parsed.data.title || defaultPage?.title || parsed.data.slug,
      content: sanitizeRichTextHtml(parsed.data.content),
      metaTitle: parsed.data.metaTitle || defaultPage?.metaTitle || null,
      metaDescription: parsed.data.metaDescription || defaultPage?.metaDescription || null,
      isPublished: parsed.data.isPublished,
    },
  });

  revalidatePath(`/${parsed.data.slug}`);
  revalidatePath("/admin/legales");

  return { ok: true, message: "Política actualizada" };
};
