'use server';

import { auth } from '@/auth';
import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export const updateUserInfo = async (userId: string, name: string) => {
  try {
    const session = await auth();

    if (!session?.user) {
      return { ok: false, message: 'No autenticado' };
    }

    // Usamos el ID de la sesión del servidor (no el del cliente) para mayor seguridad
    const serverUserId = (session.user as any).id as string | undefined;
    if (!serverUserId) {
      return { ok: false, message: 'Sesión inválida: ID de usuario no encontrado' };
    }

    if (!name || name.trim().length < 2) {
      return { ok: false, message: 'El nombre debe tener al menos 2 caracteres' };
    }

    await prisma.user.update({
      where: { id: serverUserId },
      data: { name: name.trim() },
    });

    revalidatePath('/profile');

    return { ok: true, message: 'Nombre actualizado correctamente' };

  } catch (error) {
    console.error('[updateUserInfo]', error);
    return { ok: false, message: 'No se pudo actualizar la información' };
  }
};
