'use server';

import { auth } from '@/auth';
import prisma from '@/lib/prisma';
import bcryptjs from 'bcryptjs';

export const updateUserPassword = async (
  userId: string,
  currentPassword: string,
  newPassword: string
) => {
  try {
    const session = await auth();

    if (!session?.user) {
      return { ok: false, message: 'No autenticado' };
    }

    const serverUserId = (session.user as any).id as string | undefined;
    if (!serverUserId) {
      return { ok: false, message: 'Sesión inválida' };
    }

    const dbUser = await prisma.user.findUnique({ where: { id: serverUserId } });
    if (!dbUser) return { ok: false, message: 'Usuario no encontrado' };

    // Verify current password
    const isValid = bcryptjs.compareSync(currentPassword, dbUser.password);
    if (!isValid) return { ok: false, message: 'La contraseña actual es incorrecta' };

    // Hash y actualiza
    const hashed = bcryptjs.hashSync(newPassword, 12); // Security: salt rounds explícito (12)
    await prisma.user.update({
      where: { id: serverUserId },
      data: { password: hashed },
    });

    return { ok: true, message: 'Contraseña actualizada correctamente' };

  } catch (error) {
    console.error(error);
    return { ok: false, message: 'No se pudo actualizar la contraseña' };
  }
};
