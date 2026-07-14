"use server";

import prisma from "@/lib/prisma";

export const getFaqCategories = async (onlyPublished = false) => {
  return prisma.faqCategory.findMany({
    where: onlyPublished ? { isPublished: true } : undefined,
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    include: {
      items: {
        where: onlyPublished ? { isPublished: true } : undefined,
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      },
    },
  });
};

