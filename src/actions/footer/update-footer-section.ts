"use server";

import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guards";
import { footerSectionSchema } from "@/lib/schemas/footer.schema";
import { ensureFooterSections, revalidateFooter } from "./footer-helpers";

export const updateFooterSection = async (payload: unknown) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  const parsed = footerSectionSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.errors[0]?.message ?? "Datos inválidos",
    };
  }

  await ensureFooterSections();

  await prisma.footerSection.update({
    where: { id: parsed.data.id },
    data: {
      title: parsed.data.title,
      order: parsed.data.order,
      isActive: parsed.data.isActive,
    },
  });

  revalidateFooter();

  return { ok: true, message: `Sección "${parsed.data.title}" actualizada` };
};
