"use server";

import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guards";
import { footerSocialLinkSchema } from "@/lib/schemas/footer.schema";
import { revalidateFooter } from "./footer-helpers";
import { uploadImage, deleteImageByFileId } from "@/lib/imagekit";

export const createUpdateFooterSocialLink = async (payload: unknown) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  const formData = payload instanceof FormData ? payload : null;
  const rawPayload = formData ? Object.fromEntries(formData) : payload;
  const parsed = footerSocialLinkSchema.safeParse(rawPayload);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.errors[0]?.message ?? "Datos inválidos",
    };
  }

  const iconFile = formData?.get("icon") as File | null;

  try {
    let iconUrl: string | undefined;
    let cloudinaryPublicId: string | undefined;

    if (iconFile && iconFile.size > 0) {
      const allowedTypes = ["image/svg+xml", "image/webp", "image/png", "image/jpeg"];
      if (!allowedTypes.includes(iconFile.type)) {
        return {
          ok: false,
          message: "El ícono debe ser SVG, WEBP, PNG o JPG",
        };
      }

      const uploaded = await uploadImage(iconFile, {
        folder: "footer-social-icons",
        width: 96,
        height: 96,
        fit: "inside",
      });

      iconUrl = uploaded.url;
      cloudinaryPublicId = uploaded.fileId;
    }

    if (parsed.data.id) {
      const currentLink = await prisma.footerSocialLink.findUnique({
        where: { id: parsed.data.id },
        select: { cloudinaryPublicId: true },
      });

      if (!currentLink) {
        return { ok: false, message: "Red social no encontrada" };
      }

      await prisma.footerSocialLink.update({
        where: { id: parsed.data.id },
        data: {
          platform: parsed.data.platform,
          label: parsed.data.label,
          href: parsed.data.href,
          ...(iconUrl && { iconUrl }),
          ...(cloudinaryPublicId && { cloudinaryPublicId }),
          order: parsed.data.order,
          isActive: parsed.data.isActive,
          opensInNewTab: parsed.data.opensInNewTab,
        },
      });

      if (cloudinaryPublicId && currentLink.cloudinaryPublicId) {
        await deleteImageByFileId(currentLink.cloudinaryPublicId);
      }
    } else {
      await prisma.footerSocialLink.create({
        data: {
          platform: parsed.data.platform,
          label: parsed.data.label,
          href: parsed.data.href,
          iconUrl,
          cloudinaryPublicId,
          order: parsed.data.order,
          isActive: parsed.data.isActive,
          opensInNewTab: parsed.data.opensInNewTab,
        },
      });
    }

    revalidateFooter();

    return { ok: true, message: `Red social "${parsed.data.label}" guardada` };
  } catch (error) {
    console.error("Footer social save error:", error);
    return { ok: false, message: "No se pudo guardar la red social" };
  }
};
