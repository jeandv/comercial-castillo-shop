'use server';

import prisma from '@/lib/prisma';

export const getProductsBySlugs = async (slugs: string[]) => {
  if (slugs.length === 0) return [];

  try {
    const products = await prisma.product.findMany({
      include: {
        ProductImage: {
          take: 2, // Only need first two images for hover effect
          select: {
            url: true
          }
        },
        brand: {
          select: {
            id: true,
            name: true,
          }
        }
      },
      where: {
        slug: {
          in: slugs
        },
        isActive: true, // Only active products
      }
    });

    // Map to the interface expected by the frontend
    const mappedProducts = products.map((product) => ({
      ...product,
      images: product.ProductImage.map((image) => image.url),
    }));

    // Return in the order they were requested (important for "Recently Viewed")
    return slugs
      .map(slug => mappedProducts.find(p => p.slug === slug))
      .filter(p => p !== undefined);

  } catch (error) {
    console.log(error);
    return [];
  }
};
