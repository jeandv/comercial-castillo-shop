'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { Product } from '@prisma/client';
import { z } from 'zod';
import { uploadImage } from '@/lib/imagekit';
import { requireAdmin } from '@/lib/auth-guards';




const productSchema = z.object({
  id: z.string().uuid().optional().nullable(),
  title: z.string().min(3).max(255),
  slug: z.string().min(3).max(255),
  description: z.string(),
  price: z.coerce
    .number()
    .min(0)
    .transform(val => Number(val.toFixed(2))),
  costPrice: z.coerce
    .number()
    .min(0)
    .transform(val => Number(val.toFixed(2))),
  inStock: z.coerce
    .number()
    .min(0)
    .transform(val => Number(val.toFixed(0))),
  categoryId: z.string().uuid().optional().nullable().or(z.literal('').transform(() => null)),
  brandId: z.string().uuid().optional().nullable().or(z.literal('').transform(() => null)),
  discount: z.coerce.number().min(0).max(100).default(0).optional(),
  discountEndsAt: z.string().optional().nullable().or(z.literal('').transform(() => null)),
  tags: z.string(),
  attributes: z.string().transform((val, ctx) => {
    try {
      const parsed = JSON.parse(val);
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Attributes debe ser un objeto JSON' });
        return z.NEVER;
      }
      return parsed;
    } catch {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'JSON inválido en attributes' });
      return z.NEVER;
    }
  }),
});







export const createUpdateProduct = async (formData: FormData) => {
  // Security: doble verificación — middleware protege la UI, pero esta action
  // es un endpoint HTTP invocable directamente sin pasar por el middleware.
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  const data = Object.fromEntries(formData);

  const productParsed = productSchema.safeParse(data);

  if (!productParsed.success) {
    console.error('❌ Zod Validation Error:', productParsed.error.format());
    return { ok: false, message: 'Fallo en la validación de datos' }
  }

  const product = productParsed.data;
  product.slug = product.slug.toLowerCase().replace(/ /g, '-').trim();


  const { id, discountEndsAt, ...rest } = product;

  try {
    const prismaTx = await prisma.$transaction(async (tx) => {

      let product: Product;
      const tagsArray = rest.tags.split(',').map(tag => tag.trim().toLowerCase());

      if (id) {
        // Actualizar
        product = await tx.product.update({
          where: { id },
          data: {
            ...rest,
            discountEndsAt: discountEndsAt ? new Date(discountEndsAt) : null,
            tags: {
              set: tagsArray
            }
          }
        });

      } else {
        // Crear
        product = await tx.product.create({
          data: {
            ...rest,
            discountEndsAt: discountEndsAt ? new Date(discountEndsAt) : null,
            tags: {
              set: tagsArray
            }
          }
        })
      }


      // Proceso de carga y guardado de imagenes
      // Recorrer las imagenes y guardarlas
      const imagesFiles = formData.getAll('images') as File[];
      const hasValidImages = imagesFiles.length > 0 && imagesFiles.some(f => f.size > 0);

      if (hasValidImages) {
        const images = await uploadImages(imagesFiles);
        if (!images) {
          throw new Error('No se pudo cargar las imágenes, rollingback');
        }

        await tx.productImage.createMany({
          data: images.map(image => ({
            url: image!,
            productId: product.id,
          }))
        });
      }




      return {
        product
      }
    });


    // Todo: RevalidatePaths
    revalidatePath('/admin/products');
    revalidatePath(`/admin/product/${product.slug}`);
    revalidatePath(`/products/${product.slug}`);


    return {
      ok: true,
      product: prismaTx.product,
    }


  } catch (error: any) {
    console.error('❌ Error saving product:', error);

    // P2002 = violación de índice único. Sin esto el usuario sólo veía un
    // mensaje genérico y tenía que leer los logs para saber qué campo repitió.
    if (error?.code === 'P2002') {
      const target = error?.meta?.target;
      const field = Array.isArray(target) ? target[0] : target;

      if (field === 'slug') {
        return {
          ok: false,
          message: `Ya existe un producto con el slug "${product.slug}". Cambiá el slug para continuar.`
        }
      }

      return {
        ok: false,
        message: `Ya existe un producto con ese valor en "${field ?? 'un campo único'}".`
      }
    }

    return {
      ok: false,
      message: 'Revisar los logs, no se pudo actualizar/crear'
    }
  }

}



const uploadImages = async (images: File[]) => {

  try {

    const uploadPromises = images.map(async (image) => {

      try {
        // Optimiza a WebP (máx 1600px de ancho) antes de subir → el mismo espacio
        // gratis rinde decenas de miles de imágenes en vez de un par de miles.
        const uploaded = await uploadImage(image, {
          folder: 'products',
          width: 1600,
          fit: 'inside',
        });

        return uploaded.url;

      } catch (error) {
        console.log(error);
        return null;
      }
    })


    const uploadedImages = await Promise.all(uploadPromises);

    const validImages = uploadedImages.filter((image): image is string => image !== null);

    return validImages.length > 0 ? validImages : null;

  } catch (error) {

    console.error('❌ Error uploading to ImageKit:', error);
    return null;

  }


}
