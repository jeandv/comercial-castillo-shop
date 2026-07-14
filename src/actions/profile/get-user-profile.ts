'use server';

import { auth } from '@/auth';
import prisma from '@/lib/prisma';

export async function getUserProfile() {
  const session = await auth();

  if (!session?.user?.email) {
    return { ok: false, message: 'No autorizado' };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: {
        id: true,
        name: true,
        email: true,
        emailVerified: true,
        image: true,
        address: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            address: true,
            address2: true,
            city: true,
            countryId: true,
            phone: true,
            mrwOffice: true,
            cedula: true,
            postalCode: true,
          },
        },
      },
    });

    if (!user) {
      return { ok: false, message: 'Usuario no encontrado' };
    }

    return { ok: true, user };
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return { ok: false, message: 'Error al obtener el perfil' };
  }
}