"use server";

import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guards";
import { FOOTER_SETTING_KEYS } from "@/lib/footer/footer-config";
import { footerSettingsSchema } from "@/lib/schemas/footer.schema";
import { revalidateFooter } from "./footer-helpers";

export const saveFooterSettings = async (payload: unknown) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  const parsed = footerSettingsSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.errors[0]?.message ?? "Datos inválidos",
    };
  }

  const data = parsed.data;
  const entries = [
    [FOOTER_SETTING_KEYS.brandName, data.brandName],
    [FOOTER_SETTING_KEYS.brandDescription, data.brandDescription],
    [FOOTER_SETTING_KEYS.copyrightText, data.copyrightText],
    [FOOTER_SETTING_KEYS.developerCredit, data.developerCredit],
    [FOOTER_SETTING_KEYS.contactHeading, data.contactHeading],
    [FOOTER_SETTING_KEYS.contactAddress, data.contactAddress],
    [FOOTER_SETTING_KEYS.contactSchedule, data.contactSchedule],
  ] as const;

  await prisma.$transaction(
    entries.map(([key, value]) =>
      prisma.footerSetting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      }),
    ),
  );

  revalidateFooter();

  return { ok: true, message: "Configuracion general del footer actualizada" };
};
