import { revalidatePath } from "next/cache";
import type { FooterLinkFormData } from "@/lib/schemas/footer.schema";
import prisma from "@/lib/prisma";
import {
  DEFAULT_FOOTER_SETTINGS,
  FOOTER_SECTION_SEEDS,
  FOOTER_SETTING_KEYS,
} from "@/lib/footer/footer-config";

export const ensureFooterSections = async () => {
  await Promise.all(
    FOOTER_SECTION_SEEDS.map((section) =>
      prisma.footerSection.upsert({
        where: { key: section.key },
        update: {},
        create: {
          key: section.key,
          title: section.title,
          order: section.order,
          isActive: true,
        },
      }),
    ),
  );
};

export const mapFooterSettings = (
  settings: { key: string; value: string }[],
) => {
  const map = new Map(settings.map((setting) => [setting.key, setting.value]));

  return {
    brandName:
      map.get(FOOTER_SETTING_KEYS.brandName) ??
      DEFAULT_FOOTER_SETTINGS.brandName,
    brandDescription:
      map.get(FOOTER_SETTING_KEYS.brandDescription) ??
      DEFAULT_FOOTER_SETTINGS.brandDescription,
    copyrightText:
      map.get(FOOTER_SETTING_KEYS.copyrightText) ??
      DEFAULT_FOOTER_SETTINGS.copyrightText,
    developerCredit:
      map.get(FOOTER_SETTING_KEYS.developerCredit) ??
      DEFAULT_FOOTER_SETTINGS.developerCredit,
    contactHeading:
      map.get(FOOTER_SETTING_KEYS.contactHeading) ??
      DEFAULT_FOOTER_SETTINGS.contactHeading,
    contactAddress:
      map.get(FOOTER_SETTING_KEYS.contactAddress) ??
      DEFAULT_FOOTER_SETTINGS.contactAddress,
    contactSchedule:
      map.get(FOOTER_SETTING_KEYS.contactSchedule) ??
      DEFAULT_FOOTER_SETTINGS.contactSchedule,
  };
};

export const revalidateFooter = () => {
  revalidatePath("/", "layout");
  revalidatePath("/admin/footer");
};

export const resolveFooterLinkTarget = async (data: FooterLinkFormData) => {
  if (data.type === "INTERNAL") {
    if (!data.href.startsWith("/")) {
      return {
        ok: false as const,
        message: "Las rutas internas deben comenzar con /",
      };
    }

    return {
      ok: true as const,
      href: data.href,
      referenceId: null,
      opensInNewTab: Boolean(data.opensInNewTab),
    };
  }

  if (data.type === "EXTERNAL") {
    if (!/^https?:\/\/\S+$/i.test(data.href)) {
      return {
        ok: false as const,
        message: "Las URLs externas deben comenzar con https:// o http://",
      };
    }

    return {
      ok: true as const,
      href: data.href,
      referenceId: null,
      opensInNewTab: true,
    };
  }

  if (data.type === "CATEGORY") {
    if (!data.referenceId) {
      return { ok: false as const, message: "Selecciona una categoría" };
    }

    const category = await prisma.category.findUnique({
      where: { id: data.referenceId },
      select: { id: true },
    });

    if (!category) {
      return { ok: false as const, message: "Categoría no encontrada" };
    }

    return {
      ok: true as const,
      href: `/category/${category.id}`,
      referenceId: category.id,
      opensInNewTab: false,
    };
  }

  if (data.type === "BRAND") {
    if (!data.referenceId) {
      return { ok: false as const, message: "Selecciona una marca" };
    }

    const brand = await prisma.brand.findUnique({
      where: { id: data.referenceId },
      select: { id: true },
    });

    if (!brand) {
      return { ok: false as const, message: "Marca no encontrada" };
    }

    return {
      ok: true as const,
      href: `/brand/${brand.id}`,
      referenceId: brand.id,
      opensInNewTab: false,
    };
  }

  if (!data.referenceId) {
    return { ok: false as const, message: "Selecciona una página legal" };
  }

  const legalPage = await prisma.legalPage.findUnique({
    where: { slug: data.referenceId },
    select: { slug: true },
  });

  if (!legalPage) {
    return { ok: false as const, message: "Página legal no encontrada" };
  }

  return {
    ok: true as const,
    href: `/${legalPage.slug}`,
    referenceId: legalPage.slug,
    opensInNewTab: false,
  };
};
