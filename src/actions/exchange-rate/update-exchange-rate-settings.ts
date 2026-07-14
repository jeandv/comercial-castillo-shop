"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guards";
import { SYSTEM_SETTING_KEYS } from "@/lib/settings/system-settings";

const exchangeSettingsSchema = z.object({
  showBolivares: z.boolean(),
  mode: z.enum(["BCV_USD", "BCV_EUR", "PARALLEL_USD"]),
});

export type ExchangeRateSettingsFormData = z.infer<
  typeof exchangeSettingsSchema
>;

export const updateExchangeRateSettings = async (
  payload: ExchangeRateSettingsFormData,
) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  const parsed = exchangeSettingsSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.errors[0]?.message ?? "Datos inválidos",
    };
  }

  await prisma.$transaction([
    prisma.systemSetting.upsert({
      where: { key: SYSTEM_SETTING_KEYS.exchangeShowBolivares },
      update: { value: String(parsed.data.showBolivares) },
      create: {
        key: SYSTEM_SETTING_KEYS.exchangeShowBolivares,
        value: String(parsed.data.showBolivares),
      },
    }),
    prisma.systemSetting.upsert({
      where: { key: SYSTEM_SETTING_KEYS.exchangeRateMode },
      update: { value: parsed.data.mode },
      create: {
        key: SYSTEM_SETTING_KEYS.exchangeRateMode,
        value: parsed.data.mode,
      },
    }),
  ]);

  revalidatePath("/");
  revalidatePath("/admin/exchange-rate");
  revalidatePath("/admin/products");
  revalidatePath("/products");
  revalidatePath("/cart");
  revalidatePath("/checkout");

  return { ok: true, message: "Configuración de bolívares actualizada" };
};
