"use server";

import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guards";
import { footerSocialLinkSchema } from "@/lib/schemas/footer.schema";
import { revalidateFooter } from "./footer-helpers";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config(process.env.CLOUDINARY_URL ?? "");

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

      const buffer = await iconFile.arrayBuffer();
      const base64 = Buffer.from(buffer).toString("base64");
      const mime = iconFile.type || "image/png";

      const result = await cloudinary.uploader.upload(`data:${mime};base64,${base64}`, {
        folder: "footer-social-icons",
        resource_type: "image",
        transformation: [
          {
            width: 96,
            height: 96,
            crop: "fit",
            quality: "auto",
            fetch_format: "auto",
          },
        ],
      });

      iconUrl = result.secure_url;
      cloudinaryPublicId = result.public_id;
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
        await cloudinary.uploader.destroy(currentLink.cloudinaryPublicId).catch(() => {
          console.warn("No se pudo eliminar el icono anterior del footer");
        });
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
