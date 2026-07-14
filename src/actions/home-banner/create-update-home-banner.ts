'use server';

import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth-guards';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config(process.env.CLOUDINARY_URL ?? '');

const linkSchema = z
  .string()
  .trim()
  .min(1, 'La URL de destino es obligatoria')
  .refine(
    (value) => value.startsWith('/') || /^https?:\/\/\S+$/i.test(value),
    'Usa una ruta interna como /products o una URL completa con https://',
  );

const bannerSchema = z.object({
  id: z.string().uuid().optional().nullable(),
  linkUrl: linkSchema,
  altText: z
    .string()
    .trim()
    .min(5, 'El texto alternativo debe tener al menos 5 caracteres')
    .max(160, 'El texto alternativo no debe superar 160 caracteres'),
  isActive: z.enum(['on', 'true']).optional(),
});

export const createUpdateHomeBanner = async (formData: FormData) => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  const data = Object.fromEntries(formData);
  const parsed = bannerSchema.safeParse(data);

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.errors[0]?.message ?? 'Datos inválidos',
    };
  }

  const { id, linkUrl, altText, isActive } = parsed.data;
  const imageFile = formData.get('image') as File | null;
  const mobileImageFile = formData.get('mobileImage') as File | null;

  try {
    let imageUrl: string | undefined;
    let cloudinaryPublicId: string | undefined;
    let mobileImageUrl: string | undefined;
    let mobileCloudinaryPublicId: string | undefined;

    if (imageFile && imageFile.size > 0) {
      if (!imageFile.type.startsWith('image/')) {
        return { ok: false, message: 'El archivo debe ser una imagen' };
      }

      const buffer = await imageFile.arrayBuffer();
      const base64 = Buffer.from(buffer).toString('base64');
      const mime = imageFile.type || 'image/png';

      const result = await cloudinary.uploader.upload(`data:${mime};base64,${base64}`, {
        folder: 'home-banners',
        transformation: [
          {
            width: 1920,
            height: 640,
            crop: 'fill',
            gravity: 'center',
            quality: 'auto',
            fetch_format: 'auto',
          },
        ],
      });

      imageUrl = result.secure_url;
      cloudinaryPublicId = result.public_id;
    }

    if (mobileImageFile && mobileImageFile.size > 0) {
      if (!mobileImageFile.type.startsWith('image/')) {
        return { ok: false, message: 'La imagen mobile debe ser una imagen valida' };
      }

      const buffer = await mobileImageFile.arrayBuffer();
      const base64 = Buffer.from(buffer).toString('base64');
      const mime = mobileImageFile.type || 'image/png';

      const result = await cloudinary.uploader.upload(`data:${mime};base64,${base64}`, {
        folder: 'home-banners-mobile',
        transformation: [
          {
            width: 1080,
            height: 1200,
            crop: 'fill',
            gravity: 'center',
            quality: 'auto',
            fetch_format: 'auto',
          },
        ],
      });

      mobileImageUrl = result.secure_url;
      mobileCloudinaryPublicId = result.public_id;
    }

    if (id) {
      const currentBanner = await prisma.homeBanner.findUnique({ where: { id } });
      if (!currentBanner) {
        return { ok: false, message: 'Banner no encontrado' };
      }

      await prisma.homeBanner.update({
        where: { id },
        data: {
          linkUrl,
          altText,
          isActive: Boolean(isActive),
          ...(imageUrl && { imageUrl }),
          ...(cloudinaryPublicId && { cloudinaryPublicId }),
          ...(mobileImageUrl && { mobileImageUrl }),
          ...(mobileCloudinaryPublicId && { mobileCloudinaryPublicId }),
        },
      });

      if (cloudinaryPublicId && currentBanner.cloudinaryPublicId) {
        await cloudinary.uploader.destroy(currentBanner.cloudinaryPublicId).catch(() => {
          console.warn('No se pudo eliminar la imagen anterior del banner');
        });
      }

      if (mobileCloudinaryPublicId && currentBanner.mobileCloudinaryPublicId) {
        await cloudinary.uploader.destroy(currentBanner.mobileCloudinaryPublicId).catch(() => {
          console.warn('No se pudo eliminar la imagen mobile anterior del banner');
        });
      }
    } else {
      if (!imageUrl) {
        return { ok: false, message: 'La imagen es obligatoria para crear un banner' };
      }

      const lastBanner = await prisma.homeBanner.findFirst({
        orderBy: { order: 'desc' },
        select: { order: true },
      });

      await prisma.homeBanner.create({
        data: {
          imageUrl,
          cloudinaryPublicId,
          mobileImageUrl,
          mobileCloudinaryPublicId,
          linkUrl,
          altText,
          isActive: Boolean(isActive),
          order: (lastBanner?.order ?? -1) + 1,
        },
      });
    }

    revalidatePath('/admin/home-banners');
    revalidatePath('/');

    return { ok: true };
  } catch (error) {
    console.error('Home banner save error:', error);
    return { ok: false, message: 'No se pudo guardar el banner' };
  }
};
