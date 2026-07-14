'use server';

import { revalidatePath } from 'next/cache';
import prisma from '@/lib/prisma';

export const deleteUserAddress = async( userId: string ) => {

  try {

    const deleted = await prisma.userAddress.delete({
      where: { userId }
    });

    revalidatePath('/profile');
    revalidatePath('/checkout');
    revalidatePath('/checkout/address');

    return { ok: true };
    
  } catch (error) {
    console.log(error);
  
    return {
      ok: false,
      message: 'No se pudo eliminar la dirección'
    }


}
}
