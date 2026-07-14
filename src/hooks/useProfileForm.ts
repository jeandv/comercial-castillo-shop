import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { updateUserInfo } from '@/actions';

const schema = z.object({
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres').max(60),
});

type FormData = z.infer<typeof schema>;

export const useProfileForm = (initialName: string, userId: string) => {
  const { update } = useSession();
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const formMethods = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: initialName },
  });

  const { reset } = formMethods;

  const onSubmit = async (data: FormData) => {
    setSuccessMsg('');
    setErrorMsg('');
    const resp = await updateUserInfo(userId, data.name);
    if (resp.ok) {
      setSuccessMsg(resp.message);
      reset({ name: data.name });
      await update({ name: data.name });
    } else {
      setErrorMsg(resp.message);
    }
  };

  return {
    ...formMethods,
    onSubmit,
    successMsg,
    errorMsg
  };
};
