"use server";

import { revalidatePath } from "next/cache";

import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guards";

export const markContactMessageRead = async (id: string) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  await prisma.contactMessage.update({
    where: { id },
    data: { isRead: true },
  });

  revalidatePath("/admin/mensajes");

  return { ok: true, message: "Mensaje marcado como leido" };
};

