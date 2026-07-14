import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { zodResolver } from '@hookform/resolvers/zod';

import type { Address } from '@/interfaces';
import { useAddressStore } from '@/store';
import { deleteUserAddress, setUserAddress } from '@/actions';
import { addressSchema, type AddressFormData, type AddressFormInput } from '@/lib/schemas/address.schema';
import { useInvalidateUserAddress } from './useUserAddressQuery';

export const useAddressForm = (userStoredAddress: Partial<Address> = {}) => {
  const router = useRouter();

  const { data: session } = useSession({ required: true });
  const invalidateUserAddress = useInvalidateUserAddress();

  const setAddress = useAddressStore(state => state.setAddress);
  const address = useAddressStore(state => state.address);

  const formMethods = useForm<AddressFormInput, any, AddressFormData>({
    resolver: zodResolver(addressSchema),
    mode: 'onChange',
    defaultValues: {
      ...userStoredAddress,
      rememberAddress: !!userStoredAddress?.firstName,
    }
  });

  const { reset } = formMethods;

  useEffect(() => {
    // Si NO vino data de DB, usamos la de Zustand (LocalStorage)
    if (!userStoredAddress?.firstName && address.firstName) {
      reset({
        ...address,
        rememberAddress: false,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const saveToDB = async () => {
    const isValid = await formMethods.trigger();
    if (!isValid) return false;

    const data = formMethods.getValues();
    const { rememberAddress, ...restAddress } = data;

    // Guardarlo en Zustand siempre
    setAddress(restAddress as Address);

    // Guardarlo en BD si quiere o borrarlo si lo desmarcó
    if (rememberAddress && session?.user?.id) {
      setIsSaving(true);
      const resp = await setUserAddress(restAddress as Address, session.user.id);
      setIsSaving(false);

      if (resp.ok) {
        invalidateUserAddress(session.user.id);
        setSuccessMsg('✅ Dirección guardada correctamente.');
        setTimeout(() => setSuccessMsg(''), 3000);
        return true;
      } else {
        setErrorMsg('Error al guardar dirección');
        setTimeout(() => setErrorMsg(''), 3000);
        return false;
      }
    } else if (session?.user?.id) {
      await deleteUserAddress(session.user.id);
      invalidateUserAddress(session.user.id);
    }
    return true;
  };

  const onSubmit = async (data: AddressFormData) => {
    await saveToDB();
    router.push('/checkout');
  }

  return {
    ...formMethods,
    onSubmit,
    saveToDB,
    isSaving,
    successMsg,
    errorMsg,
  };
};
