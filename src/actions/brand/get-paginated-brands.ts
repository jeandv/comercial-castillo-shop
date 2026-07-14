'use server';

import prisma from '@/lib/prisma';

interface PaginationOptions {
  page?: number;
  take?: number;
}

export const getPaginatedBrands = async ({ page = 1, take = 10 }: PaginationOptions = {}) => {
  const [brands, totalCount] = await Promise.all([
    prisma.brand.findMany({
      take,
      skip: (page - 1) * take,
      orderBy: { order: 'asc' },
      include: {
        _count: { select: { products: true } },
      },
    }),
    prisma.brand.count(),
  ]);

  const totalPages = Math.ceil(totalCount / take);

  return { brands, totalPages, currentPage: page };
};
