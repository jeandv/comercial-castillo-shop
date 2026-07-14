"use server";

import { revalidatePath } from "next/cache";

import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guards";
import { faqBulkSchema, type FaqBulkFormData } from "@/lib/schemas/legal.schema";
import { sanitizeRichTextHtml } from "@/lib/security/sanitize-html";

export const saveFaq = async (payload: FaqBulkFormData) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  const parsed = faqBulkSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.errors[0]?.message ?? "Datos inválidos" };
  }

  await prisma.$transaction(async (tx) => {
    await tx.faqItem.deleteMany();
    await tx.faqCategory.deleteMany();

    for (let categoryIndex = 0; categoryIndex < parsed.data.categories.length; categoryIndex += 1) {
      const category = parsed.data.categories[categoryIndex];
      await tx.faqCategory.create({
        data: {
          title: category.title,
          order: category.order || categoryIndex,
          isPublished: category.isPublished,
          items: {
            create: category.items.map((item, itemIndex) => ({
              question: item.question,
              answer: sanitizeRichTextHtml(item.answer),
              order: item.order || itemIndex,
              isPublished: item.isPublished,
            })),
          },
        },
      });
    }
  });

  revalidatePath("/faq");
  revalidatePath("/admin/legales");

  return { ok: true, message: "FAQ actualizado" };
};
