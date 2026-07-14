'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { requireAdminOrEmployee } from '@/lib/auth-guards';

const REVALIDATE_MAP: Record<string, () => void> = {
  section_footer_visible: () => revalidatePath('/', 'layout'),
  section_legales_visible: () => {
    revalidatePath('/');
    revalidatePath('/terminos-condiciones');
    revalidatePath('/politica-privacidad');
    revalidatePath('/politicas-envio');
    revalidatePath('/politicas-devolucion');
  },
};

export const updateSectionVisibility = async (key: string, visible: boolean) => {
  const guard = await requireAdminOrEmployee();
  if (!guard.ok) return { ok: false, message: guard.message };

  try {
    await prisma.systemSetting.upsert({
      where: { key },
      update: { value: visible ? 'true' : 'false' },
      create: { key, value: visible ? 'true' : 'false' },
    });

    const revalidate = REVALIDATE_MAP[key];
    if (revalidate) {
      revalidate();
    } else {
      revalidatePath('/');
    }

    return { ok: true };
  } catch (error) {
    console.error('Error updating section visibility:', error);
    return { ok: false, message: 'No se pudo actualizar la visibilidad' };
  }
};
