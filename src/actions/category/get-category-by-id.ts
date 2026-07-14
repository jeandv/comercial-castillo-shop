'use server';

import prisma from '@/lib/prisma';

export const getCategoryById = async (id: string) => {
  try {
    const category = await prisma.category.findUnique({
      where: { id }
    });

    return category;
  } catch (error) {
    console.log(error);
    return null;
  }
};
