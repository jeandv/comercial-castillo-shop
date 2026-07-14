"use client";

import { useEffect } from 'react';
import Link from "next/link";
import clsx from 'clsx';
import { IoInformationOutline } from 'react-icons/io5';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginFormData } from '@/lib/schemas/auth.schema';
import { login } from '@/actions';
import { useState } from 'react';

export const LoginForm = () => {
  const [errorMessage, setErrorMessage] = useState('');

  const { register, handleSubmit, formState: { errors, isValid, isSubmitting } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: 'onChange'
  });
  
  const onSubmit = async (data: LoginFormData) => {
    setErrorMessage('');
    const resp = await login(data.email, data.password);
    
    if ( !resp || !resp.ok ) {
      setErrorMessage( resp?.message || 'Credenciales no son correctas' );
      return;
    }

    window.location.replace('/');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col">
      <label htmlFor="email">Correo electrónico</label>
      <input
        className={clsx("px-5 py-2 border bg-gray-200 rounded mb-1", { 'border-red-500': errors.email })}
        type="email"
        {...register('email')}
      />
      {errors.email && <span className="text-red-500 text-xs mb-4">{errors.email.message}</span>}
      {!errors.email && <div className="mb-4" />}

      <label htmlFor="password">Contraseña</label>
      <input
        className={clsx("px-5 py-2 border bg-gray-200 rounded mb-1", { 'border-red-500': errors.password })}
        type="password"
        {...register('password')}
      />
      {errors.password && <span className="text-red-500 text-xs mb-4">{errors.password.message}</span>}
      {!errors.password && <div className="mb-4" />}

      <div
        className="flex h-8 items-end space-x-1 mb-2"
        aria-live="polite"
        aria-atomic="true"
      >
        {errorMessage && (
          <div className="flex flex-row mb-2 animate-fade-in">
            <IoInformationOutline className="h-5 w-5 text-red-500" />
            <p className="text-sm text-red-500 font-bold ml-2">
              {errorMessage}
            </p>
          </div>
        )}
      </div>

      <button 
        type="submit" 
        className={clsx({
          "btn-primary": isValid && !isSubmitting,
          "btn-disabled": !isValid || isSubmitting
        })}
        disabled={!isValid || isSubmitting}
      >
        {isSubmitting ? 'Ingresando...' : 'Ingresar'}
      </button>

      {/* divisor l ine */}
      <div className="flex items-center my-5">
        <div className="flex-1 border-t border-gray-500"></div>
        <div className="px-2 text-gray-800">O</div>
        <div className="flex-1 border-t border-gray-500"></div>
      </div>

      <Link href="/auth/new-account" className="btn-secondary text-center">
        Crear una nueva cuenta
      </Link>
    </form>
  );
};
