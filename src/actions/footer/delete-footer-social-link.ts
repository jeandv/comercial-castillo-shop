"use server";

import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guards";
import { revalidateFooter } from "./footer-helpers";

export const deleteFooterSocialLink = async (id: string) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  if (!id) return { ok: false, message: "Red social invalida" };

  const link = await prisma.footerSocialLink.delete({
    where: { id },
    select: { label: true },
  });
  revalidateFooter();

  return { ok: true, message: `Red social "${link.label}" eliminada` };
};
