'use server';

import prisma from '@/lib/prisma';

export const getBrandById = async (id: string) => {
  const brand = await prisma.brand.findUnique({ where: { id } });
  return brand;
};
