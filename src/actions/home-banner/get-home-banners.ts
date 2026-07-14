'use server';

import prisma from '@/lib/prisma';

export const getHomeBanners = async () => {
  const banners = await prisma.homeBanner.findMany({
    orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
  });

  return banners;
};

export const getActiveHomeBanners = async () => {
  const banners = await prisma.homeBanner.findMany({
    where: { isActive: true },
    orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
  });

  return banners;
};
