"use server";

import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guards";

export const getContactMessages = async () => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message, messages: [] };

  const messages = await prisma.contactMessage.findMany({
    orderBy: [{ isRead: "asc" }, { createdAt: "desc" }],
  });

  return { ok: true, messages };
};

