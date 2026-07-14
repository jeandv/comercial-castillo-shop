"use server";

import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guards";
import { revalidateFooter } from "./footer-helpers";

export const deleteFooterLink = async (id: string) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  if (!id) return { ok: false, message: "Enlace inválido" };

  const link = await prisma.footerLink.delete({
    where: { id },
    select: { label: true },
  });
  revalidateFooter();

  return { ok: true, message: `Enlace "${link.label}" eliminado` };
};
