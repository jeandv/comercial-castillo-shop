'use server';

import prisma from '@/lib/prisma';

export const getSectionVisibility = async (key: string): Promise<boolean> => {
  try {
    const setting = await prisma.systemSetting.findUnique({ where: { key } });
    if (!setting) return true;
    return setting.value !== 'false';
  } catch {
    return true;
  }
};
