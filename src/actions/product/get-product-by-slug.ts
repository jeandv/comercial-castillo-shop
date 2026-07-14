'use server';

import prisma from '@/lib/prisma';


export const getProductBySlug = async( slug: string ) => {


  try {

    const product = await prisma.product.findFirst({
      include: {
        ProductImage: true,
        _count: {
          select: {
            OrderItem: true,
          }
        },
        brand: {
          select: {
            id: true,
            name: true,
          }
        },
        category: {
          select: {
            id: true,
            name: true,
          }
        }
      },
      where: {
        slug: slug,
      }
    })


    if ( !product ) return null;

    return {
      ...product,
      images: product.ProductImage.map( image => image.url ),
      brand: product.brand,
    };

    
  } catch (error) {
    console.log(error);
    throw new Error('Error al obtener producto por slug');
  }



}