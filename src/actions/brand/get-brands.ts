'use server';

import prisma from '@/lib/prisma';

export const getBrands = async () => {
  const brands = await prisma.brand.findMany({
    where: { isActive: true },
    orderBy: { order: 'asc' },
  });
  return brands;
};
