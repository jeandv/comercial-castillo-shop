'use server';

import { AuthError } from 'next-auth';
import { signIn } from '@/auth';
import { sleep } from '@/utils';
 
// ...
 
export async function authenticate(
  prevState: string | undefined,
  formData: FormData,
) {
  try {

    // await sleep(2);
    
    await signIn('credentials', {
      ...Object.fromEntries(formData),
      redirect: false,
    });

    return 'Success';


  } catch (error) {
    if (error instanceof AuthError) {
      if (error.type === 'CredentialsSignin') {
        return 'CredentialsSignin';
      }
      return 'Something went wrong.';
    }
    throw error;  }
}


export const login = async (email: string, password: string) => {
  try {
    await signIn('credentials', { 
      email: email.toLowerCase(), 
      password, 
      redirect: false 
    });

    return { ok: true };

  } catch (error) {
    if (error instanceof AuthError) {
      return {
        ok: false,
        message: 'Credenciales inválidas'
      }
    }

    // Registro del error en el servidor para depuración
    console.error('Login Error:', error);

    return {
      ok: false,
      message: 'Ocurrió un error inesperado al iniciar sesión'
    };
  }
}
