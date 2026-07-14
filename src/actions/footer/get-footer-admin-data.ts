"use server";

import prisma from "@/lib/prisma";
import {
  FOOTER_SETTING_KEYS,
  FOOTER_SOCIAL_PLATFORM_LABELS,
} from "@/lib/footer/footer-config";
import { ensureFooterSections, mapFooterSettings } from "./footer-helpers";

export const getFooterAdminData = async () => {
  await ensureFooterSections();

  const [
    settings,
    sections,
    socialLinks,
    categories,
    brands,
    legalPages,
  ] = await Promise.all([
    prisma.footerSetting.findMany({
      where: {
        key: {
          in: Object.values(FOOTER_SETTING_KEYS),
        },
      },
    }),
    prisma.footerSection.findMany({
      include: {
        links: {
          orderBy: [{ order: "asc" }, { createdAt: "asc" }],
        },
      },
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    }),
    prisma.footerSocialLink.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    }),
    prisma.category.findMany({
      select: { id: true, name: true, isActive: true },
      orderBy: [{ order: "asc" }, { name: "asc" }],
    }),
    prisma.brand.findMany({
      select: { id: true, name: true, isActive: true },
      orderBy: [{ order: "asc" }, { name: "asc" }],
    }),
    prisma.legalPage.findMany({
      select: { slug: true, title: true, isPublished: true },
      orderBy: { title: "asc" },
    }),
  ]);

  return {
    settings: mapFooterSettings(settings),
    sections,
    socialLinks,
    categories,
    brands,
    legalPages,
    socialPlatformLabels: FOOTER_SOCIAL_PLATFORM_LABELS,
  };
};

