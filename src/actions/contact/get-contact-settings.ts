"use server";

import prisma from "@/lib/prisma";
import {
  DEFAULT_CONTACT_SETTINGS,
  SYSTEM_SETTING_KEYS,
  buildWhatsappUrl,
} from "@/lib/settings/system-settings";

export const getContactSettings = async () => {
  const settings = await prisma.systemSetting.findMany({
    where: {
      key: {
        in: [
          SYSTEM_SETTING_KEYS.contactEmail,
          SYSTEM_SETTING_KEYS.contactWhatsappPhone,
          SYSTEM_SETTING_KEYS.contactWhatsappMessage,
        ],
      },
    },
  });

  const map = new Map(settings.map((setting) => [setting.key, setting.value]));
  const contactEmail =
    map.get(SYSTEM_SETTING_KEYS.contactEmail) ?? DEFAULT_CONTACT_SETTINGS.contactEmail;
  const contactWhatsappPhone =
    map.get(SYSTEM_SETTING_KEYS.contactWhatsappPhone) ??
    DEFAULT_CONTACT_SETTINGS.contactWhatsappPhone;
  const contactWhatsappMessage =
    map.get(SYSTEM_SETTING_KEYS.contactWhatsappMessage) ??
    DEFAULT_CONTACT_SETTINGS.contactWhatsappMessage;

  return {
    contactEmail,
    contactWhatsappPhone,
    contactWhatsappMessage,
    whatsappUrl: buildWhatsappUrl(contactWhatsappPhone, contactWhatsappMessage),
  };
};

