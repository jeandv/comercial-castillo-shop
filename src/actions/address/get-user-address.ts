'use server';

import prisma from '@/lib/prisma';



export const getUserAddress = async( userId: string ) => {
  try {

    const address = await prisma.userAddress.findUnique({
      where: { userId }
    });

    if ( !address ) return null;

    const {  countryId, address2, mrwOffice, cedula, ...rest } = address;

    return {
      ...rest,
      country: countryId,
      address2: address2 ? address2 : '',
      mrwOffice: mrwOffice ?? undefined,
      cedula: cedula ?? undefined,
      lat: address.lat ?? undefined,
      lng: address.lng ?? undefined,
    };


  } catch (error) {
    console.log(error);
    return null;
  }
}




