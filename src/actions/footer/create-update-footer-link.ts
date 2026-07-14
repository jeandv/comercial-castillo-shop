"use server";

import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guards";
import { footerLinkSchema } from "@/lib/schemas/footer.schema";
import { revalidateFooter, resolveFooterLinkTarget } from "./footer-helpers";

export const createUpdateFooterLink = async (payload: unknown) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  const parsed = footerLinkSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.errors[0]?.message ?? "Datos inválidos",
    };
  }

  const target = await resolveFooterLinkTarget(parsed.data);
  if (!target.ok) return { ok: false, message: target.message };

  const section = await prisma.footerSection.findUnique({
    where: { id: parsed.data.sectionId },
    select: { id: true },
  });

  if (!section) {
    return { ok: false, message: "Sección no encontrada" };
  }

  if (parsed.data.id) {
    await prisma.footerLink.update({
      where: { id: parsed.data.id },
      data: {
        sectionId: parsed.data.sectionId,
        label: parsed.data.label,
        href: target.href,
        type: parsed.data.type,
        referenceId: target.referenceId,
        order: parsed.data.order,
        isActive: parsed.data.isActive,
        opensInNewTab: target.opensInNewTab,
      },
    });
  } else {
    await prisma.footerLink.create({
      data: {
        sectionId: parsed.data.sectionId,
        label: parsed.data.label,
        href: target.href,
        type: parsed.data.type,
        referenceId: target.referenceId,
        order: parsed.data.order,
        isActive: parsed.data.isActive,
        opensInNewTab: target.opensInNewTab,
      },
    });
  }

  revalidateFooter();

  return { ok: true, message: `Enlace "${parsed.data.label}" guardado` };
};
