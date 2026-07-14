"use server";

import prisma from "@/lib/prisma";
import { FOOTER_SETTING_KEYS } from "@/lib/footer/footer-config";
import { mapFooterSettings } from "./footer-helpers";

export const getFooterData = async () => {
  const [settings, sections, socialLinks, contactSettings] = await Promise.all([
    prisma.footerSetting.findMany({
      where: {
        key: {
          in: Object.values(FOOTER_SETTING_KEYS),
        },
      },
    }),
    prisma.footerSection.findMany({
      where: { isActive: true },
      include: {
        links: {
          where: { isActive: true },
          orderBy: [{ order: "asc" }, { createdAt: "asc" }],
        },
      },
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    }),
    prisma.footerSocialLink.findMany({
      where: { isActive: true },
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    }),
    prisma.systemSetting.findMany({
      where: {
        key: {
          in: [
            "contact_email",
            "contact_whatsapp_phone",
            "contact_whatsapp_message",
          ],
        },
      },
    }),
  ]);

  const contactMap = new Map(
    contactSettings.map((setting) => [setting.key, setting.value]),
  );

  return {
    settings: mapFooterSettings(settings),
    sections,
    socialLinks,
    contactEmail: contactMap.get("contact_email") ?? "",
    contactWhatsappPhone: contactMap.get("contact_whatsapp_phone") ?? "",
  };
};

