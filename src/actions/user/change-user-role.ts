'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth-guards';


export const changeUserRole = async( userId: string, role: string ) => {

  const guard = await requireAdmin();
  if ( !guard.ok ) {
    return {
      ok: false,
      message: guard.message
    }
  }

  try {
    const newRole = role === 'admin' ? 'admin' : role === 'employee' ? 'employee' : 'user';

    await prisma.user.update({
      where: {
        id: userId
      },
      data: {
        role: newRole
      }
    });

    revalidatePath('/admin/users');

    return {
      ok: true
    }
    
  } catch (error) {
    console.error('Error al cambiar el rol del usuario:', error);
    return {
      ok: false,
      message: 'No se pudo actualizar el rol, revisar logs del servidor'
    }
  }



}