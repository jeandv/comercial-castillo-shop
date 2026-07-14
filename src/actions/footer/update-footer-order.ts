"use server";

import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guards";
import { footerOrderSchema } from "@/lib/schemas/footer.schema";
import { revalidateFooter } from "./footer-helpers";

export const updateFooterSectionsOrder = async (payload: unknown) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  const parsed = footerOrderSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, message: "Orden de secciones inválido" };
  }

  try {
    await prisma.$transaction(
      parsed.data.map((section) =>
        prisma.footerSection.update({
          where: { id: section.id },
          data: { order: section.order },
        }),
      ),
    );

    revalidateFooter();
    return { ok: true };
  } catch (error) {
    console.error("Footer sections order error:", error);
    return { ok: false, message: "No se pudo actualizar el orden de las secciones" };
  }
};

export const updateFooterLinksOrder = async (payload: unknown) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  const parsed = footerOrderSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, message: "Orden de enlaces inválido" };
  }

  try {
    await prisma.$transaction(
      parsed.data.map((link) =>
        prisma.footerLink.update({
          where: { id: link.id },
          data: { order: link.order },
        }),
      ),
    );

    revalidateFooter();
    return { ok: true };
  } catch (error) {
    console.error("Footer links order error:", error);
    return { ok: false, message: "No se pudo actualizar el orden de los enlaces" };
  }
};

export const updateFooterSocialLinksOrder = async (payload: unknown) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  const parsed = footerOrderSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, message: "Orden de redes inválido" };
  }

  try {
    await prisma.$transaction(
      parsed.data.map((link) =>
        prisma.footerSocialLink.update({
          where: { id: link.id },
          data: { order: link.order },
        }),
      ),
    );

    revalidateFooter();
    return { ok: true };
  } catch (error) {
    console.error("Footer social order error:", error);
    return { ok: false, message: "No se pudo actualizar el orden de las redes" };
  }
};
