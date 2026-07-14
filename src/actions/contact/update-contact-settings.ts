"use server";

import { revalidatePath } from "next/cache";

import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guards";
import { contactSettingsSchema, type ContactSettingsFormData } from "@/lib/schemas/legal.schema";
import { SYSTEM_SETTING_KEYS } from "@/lib/settings/system-settings";

export const updateContactSettings = async (payload: ContactSettingsFormData) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  const parsed = contactSettingsSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.errors[0]?.message ?? "Datos inválidos" };
  }

  await prisma.$transaction([
    prisma.systemSetting.upsert({
      where: { key: SYSTEM_SETTING_KEYS.contactEmail },
      update: { value: parsed.data.contactEmail },
      create: { key: SYSTEM_SETTING_KEYS.contactEmail, value: parsed.data.contactEmail },
    }),
    prisma.systemSetting.upsert({
      where: { key: SYSTEM_SETTING_KEYS.contactWhatsappPhone },
      update: { value: parsed.data.contactWhatsappPhone },
      create: {
        key: SYSTEM_SETTING_KEYS.contactWhatsappPhone,
        value: parsed.data.contactWhatsappPhone,
      },
    }),
    prisma.systemSetting.upsert({
      where: { key: SYSTEM_SETTING_KEYS.contactWhatsappMessage },
      update: { value: parsed.data.contactWhatsappMessage },
      create: {
        key: SYSTEM_SETTING_KEYS.contactWhatsappMessage,
        value: parsed.data.contactWhatsappMessage,
      },
    }),
  ]);

  revalidatePath("/contact");
  revalidatePath("/admin/legales");

  return { ok: true, message: "Datos de contacto actualizados" };
};
