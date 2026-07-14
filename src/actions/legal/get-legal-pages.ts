"use server";

import prisma from "@/lib/prisma";

export const getLegalPages = async () => {
  return prisma.legalPage.findMany({
    orderBy: { title: "asc" },
  });
};

export const getLegalPageBySlug = async (slug: string, onlyPublished = false) => {
  return prisma.legalPage.findFirst({
    where: {
      slug,
      ...(onlyPublished ? { isPublished: true } : {}),
    },
  });
};

